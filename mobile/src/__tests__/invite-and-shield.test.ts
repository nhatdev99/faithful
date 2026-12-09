import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import initSqlJs from "sql.js";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SHARE_TEMPLATES } from "../constants/share-templates";
import {
  pickRandomUnsplashPhoto,
  UNSPLASH_SANCTUARY_PHOTOS,
} from "../constants/unsplash-backgrounds";
import { runUserDbMigrations } from "../db/migrations";
import { SqlAdapter } from "../db/types";
import {
  applyBackupPayload,
  buildBackupPayload,
  parseAndValidateBackup,
} from "../services/backup-service";
import {
  getBonusShieldCount,
  getInviteRewardState,
  getOrCreateMyInviteCode,
  redeemInviteCode,
} from "../services/invite-service";
import {
  evaluateAndApplyGraceShield,
  getGraceShieldStatus,
  recordReadingSession,
} from "../services/streak-service";
import {
  buildInviteShareUrl,
  extractInviteCodeFromInput,
  generateInviteCode,
  isValidInviteCode,
  normalizeInviteCode,
} from "../utils/invite-code";

let activeTestDb: SqlAdapter;

vi.mock("../db/user-db", () => ({
  getUserDb: async () => activeTestDb,
}));

vi.mock("expo-document-picker", () => ({}));
vi.mock("expo-file-system", () => ({ File: class {}, Paths: { cache: "" } }));
vi.mock("expo-sharing", () => ({}));

async function createMemorySqlAdapter(): Promise<SqlAdapter> {
  const SQL = await initSqlJs();
  const db = new SQL.Database();

  const adapter: SqlAdapter = {
    async execAsync(sql: string) {
      db.run(sql);
    },
    async runAsync(sql: string, ...params: unknown[]) {
      db.run(sql, params as (string | number | null | Uint8Array)[]);
      return { changes: db.getRowsModified(), lastInsertRowId: 0 };
    },
    async getFirstAsync<T>(sql: string, ...params: unknown[]) {
      const stmt = db.prepare(sql);
      stmt.bind(params as (string | number | null | Uint8Array)[]);
      const row = stmt.step() ? (stmt.getAsObject() as T) : null;
      stmt.free();
      return row;
    },
    async getAllAsync<T>(sql: string, ...params: unknown[]) {
      const stmt = db.prepare(sql);
      stmt.bind(params as (string | number | null | Uint8Array)[]);
      const rows: T[] = [];
      while (stmt.step()) {
        rows.push(stmt.getAsObject() as T);
      }
      stmt.free();
      return rows;
    },
    async withTransactionAsync(task: () => Promise<void>) {
      db.run("BEGIN");
      try {
        await task();
        db.run("COMMIT");
      } catch (error) {
        db.run("ROLLBACK");
        throw error;
      }
    },
  };

  await runUserDbMigrations(adapter);
  return adapter;
}

describe("Offline Invite Code & Bonus Grace Shield system", () => {
  beforeEach(async () => {
    activeTestDb = await createMemorySqlAdapter();
  });

  it("generates deterministic checksum-valid codes and rejects typos or invalid characters", () => {
    const codeA = generateInviteCode("device-alpha-001");
    const codeB = generateInviteCode("device-alpha-001");
    const codeC = generateInviteCode("device-beta-002");

    expect(codeA).toBe(codeB);
    expect(codeA).not.toBe(codeC);
    expect(codeA).toMatch(/^TT-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{2}$/);
    expect(isValidInviteCode(codeA)).toBe(true);

    // Mutating a single checksum char must invalidate the code
    const lastChar = codeA[codeA.length - 1];
    const tampered = `${codeA.slice(0, -1)}${lastChar === "2" ? "3" : "2"}`;
    expect(isValidInviteCode(tampered)).toBe(false);

    // Ambiguous characters (0, O, 1, I, L) are rejected
    expect(normalizeInviteCode("TT-0O1I-LL")).toBeNull();
    expect(isValidInviteCode("TT-0O1I-LL")).toBe(false);
  });

  it("extracts invite codes cleanly from raw input, landing URLs, deep links, and share messages", () => {
    const code = generateInviteCode("friend-device-123");
    const url = buildInviteShareUrl(code);
    expect(url).toBe(`https://faithful.rondev.io.vn/invite/${code}`);

    expect(extractInviteCodeFromInput(code.toLowerCase().replace(/-/g, ""))).toBe(
      code
    );
    expect(extractInviteCodeFromInput(url)).toBe(code);
    expect(extractInviteCodeFromInput(`${url}?ref=zalo`)).toBe(code);
    expect(extractInviteCodeFromInput(`trungtin://invite/${code}`)).toBe(code);
    expect(
      extractInviteCodeFromInput(
        `Mời bạn tải Trung Tín: ${url}\nNhập mã ${code} nhận +1 Khiên!`
      )
    ).toBe(code);
    expect(extractInviteCodeFromInput("https://faithful.rondev.io.vn/install")).toBeNull();
  });

  it("redeems valid friend invite once for +1 bonus shield, blocking self-invite and duplicate redemption", async () => {
    const myCode = await getOrCreateMyInviteCode();
    expect(isValidInviteCode(myCode)).toBe(true);
    expect(await getBonusShieldCount()).toBe(0);

    // Block self invite
    const selfRes = await redeemInviteCode(myCode);
    expect(selfRes.ok).toBe(false);
    if (!selfRes.ok) expect(selfRes.reason).toBe("self_invite");

    // Block invalid code
    const badRes = await redeemInviteCode("TT-ZZZZ-22");
    expect(badRes.ok).toBe(false);
    if (!badRes.ok) expect(badRes.reason).toBe("invalid_code");

    // Redeem a valid friend's QR URL
    const friendCode = generateInviteCode("other-friend-device-999");
    expect(friendCode).not.toBe(myCode);

    const okRes = await redeemInviteCode(buildInviteShareUrl(friendCode));
    expect(okRes.ok).toBe(true);
    if (okRes.ok) {
      expect(okRes.code).toBe(friendCode);
      expect(okRes.bonusShields).toBe(1);
    }

    const state = await getInviteRewardState();
    expect(state.redeemedInviteCode).toBe(friendCode);
    expect(state.bonusShields).toBe(1);

    // Second redemption attempt must be blocked
    const friendCode2 = generateInviteCode("another-friend-777");
    const dupRes = await redeemInviteCode(friendCode2);
    expect(dupRes.ok).toBe(false);
    if (!dupRes.ok) expect(dupRes.reason).toBe("already_redeemed");
    expect(await getBonusShieldCount()).toBe(1);
  });

  it("prioritizes 14-day auto shield first, then falls back to bonus shield on cooldown without resetting auto cooldown", async () => {
    const friendCode = generateInviteCode("shield-priority-friend");
    const redeem = await redeemInviteCode(friendCode);
    expect(redeem.ok).toBe(true);

    // Read 3 consecutive days: Dec 2, 3, 4
    await recordReadingSession("gi", 1, new Date(2026, 11, 2, 8, 0));
    await recordReadingSession("gi", 2, new Date(2026, 11, 3, 8, 0));
    await recordReadingSession("gi", 3, new Date(2026, 11, 4, 8, 0));

    // Miss Dec 5, open on Dec 6 -> MUST use 14-day auto_shield first and preserve bonusShields = 1
    const dec6 = new Date(2026, 11, 6, 9, 0);
    const firstShield = await evaluateAndApplyGraceShield(true, dec6);
    expect(firstShield.applied).toBe(true);
    expect(firstShield.usedShieldKind).toBe("auto_shield");
    expect(firstShield.protectedDate).toBe("2026-12-05");
    expect(firstShield.streak.currentStreak).toBe(3);
    expect(await getBonusShieldCount()).toBe(1);

    // Read on Dec 6, miss Dec 7, open on Dec 8 -> Auto shield is on 14-day cooldown, MUST consume bonus_shield!
    await recordReadingSession("gi", 4, new Date(2026, 11, 6, 10, 0));
    const dec8 = new Date(2026, 11, 8, 9, 0);
    const secondShield = await evaluateAndApplyGraceShield(true, dec8);
    expect(secondShield.applied).toBe(true);
    expect(secondShield.usedShieldKind).toBe("bonus_shield");
    expect(secondShield.protectedDate).toBe("2026-12-07");
    expect(secondShield.streak.currentStreak).toBe(4);
    expect(await getBonusShieldCount()).toBe(0);

    // Auto shield cooldown must still count from Dec 5 (14 - 3 = 11 days remaining on Dec 8), NOT reset to Dec 7!
    const statusDec8 = await getGraceShieldStatus(true, dec8);
    expect(statusDec8.available).toBe(false);
    expect(statusDec8.cooldownDaysRemaining).toBe(11);
    expect(statusDec8.bonusShields).toBe(0);
    expect(statusDec8.totalAvailableShields).toBe(0);
  });

  it("allows bonus shield to protect an early 1-day or 2-day streak before 14-day auto shield unlocks", async () => {
    const friendCode = generateInviteCode("early-streak-friend");
    await redeemInviteCode(friendCode);

    // Only 1 day read (Dec 10), miss Dec 11, open Dec 12 -> auto_shield needs >= 3 days, so bonus_shield protects!
    await recordReadingSession("thi", 23, new Date(2026, 11, 10, 8, 0));
    const dec12 = new Date(2026, 11, 12, 9, 0);
    const outcome = await evaluateAndApplyGraceShield(true, dec12);

    expect(outcome.applied).toBe(true);
    expect(outcome.usedShieldKind).toBe("bonus_shield");
    expect(outcome.protectedDate).toBe("2026-12-11");
    expect(outcome.streak.currentStreak).toBe(1);
    expect(await getBonusShieldCount()).toBe(0);

    // Auto shield must remain fully available!
    const status = await getGraceShieldStatus(true, dec12);
    expect(status.available).toBe(true);
    expect(status.bonusShields).toBe(0);
    expect(status.totalAvailableShields).toBe(1);
  });

  it("preserves invite code, redeemed status, and bonusShields through Backup/Restore JSON v5", async () => {
    const friendCode = generateInviteCode("backup-friend-888");
    await redeemInviteCode(friendCode);

    const payload = await buildBackupPayload();
    expect(payload.version).toBe(5);
    expect(payload.data.inviteState?.redeemedInviteCode).toBe(friendCode);
    expect(payload.data.inviteState?.bonusShields).toBe(1);

    const parsed = parseAndValidateBackup(JSON.stringify(payload));
    expect(parsed.version).toBe(5);

    // Restore onto a brand-new fresh device DB
    activeTestDb = await createMemorySqlAdapter();
    expect(await getBonusShieldCount()).toBe(0);

    await applyBackupPayload(parsed, "replace");
    const restored = await getInviteRewardState();
    expect(restored.redeemedInviteCode).toBe(friendCode);
    expect(restored.bonusShields).toBe(1);
    expect(restored.myInviteCode).toBe(payload.data.inviteState?.myInviteCode);
  });

  it("picks valid random Unsplash CDN backgrounds excluding previous photo and updates Share Verse watermark & mood", () => {
    expect(UNSPLASH_SANCTUARY_PHOTOS.length).toBeGreaterThanOrEqual(12);
    for (const photo of UNSPLASH_SANCTUARY_PHOTOS) {
      expect(photo.url).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);
      expect(photo.url).not.toContain("source.unsplash.com");
      expect(photo.labelVi.length).toBeGreaterThan(2);
    }

    const first = pickRandomUnsplashPhoto([], () => 0);
    const second = pickRandomUnsplashPhoto([first.id], () => 0);
    expect(second.id).not.toBe(first.id);

    // Falls back gracefully even if all IDs were excluded
    const allIds = UNSPLASH_SANCTUARY_PHOTOS.map((p) => p.id);
    const fallback = pickRandomUnsplashPhoto(allIds, () => 0.5);
    expect(fallback.url).toMatch(/^https:\/\/images\.unsplash\.com\/photo-/);

    expect(SHARE_TEMPLATES.some((t) => t.id === "unsplash")).toBe(true);

    const cardSrc = readFileSync(
      resolve(__dirname, "../components/share/VerseShareCard.tsx"),
      "utf8"
    );
    expect(cardSrc).toContain("Chia sẻ từ Trung Tín");
    expect(cardSrc).not.toContain(">TRUNG TÍN<");
    expect(cardSrc).toContain("Hôm nay với Chúa");
  });
});
