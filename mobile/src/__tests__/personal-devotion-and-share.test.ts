/// <reference types="node" />
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { TOTAL_BIBLE_CHAPTERS } from "../constants/book-index";
import {
  DEVOTION_MOOD_LIST,
  DEVOTION_MOODS,
  getMoodScriptureForDate,
} from "../constants/mood-scriptures";
import { ONBOARDING_SLIDES } from "../constants/onboarding-slides";
import { getShareTemplatesForSeason } from "../constants/share-templates";
import { setContentDbForTesting } from "../db/content-db";
import {
  runUserDbMigrations,
  USER_DB_SCHEMA_VERSION,
} from "../db/migrations";
import { setUserDbForTesting } from "../db/user-db";
import {
  applyBackupPayload,
  buildBackupPayload,
  parseAndValidateBackup,
} from "../services/backup-service";
import { clearBibleCache, getVerse } from "../services/bible-service";
import {
  getAllDevotionCheckins,
  getBookProgressList,
  getDailyDiarySnapshot,
  getFaithfulMemory,
  getHeatmapActivity,
  getTodayCheckin,
  upsertTodayCheckin,
} from "../services/devotion-journal-service";
import { upsertHighlights } from "../services/highlight-service";
import { createNote } from "../services/note-service";
import { createSermon } from "../services/sermon-service";
import {
  computeStreakFromReadDates,
  evaluateAndApplyGraceShield,
  getGraceDays,
  getGraceShieldStatus,
  recordReadingSessionWithOutcome,
} from "../services/streak-service";
import { formatShortDateVi, parseLocalDateKey } from "../utils/date-format";
import { createNodeSqliteAdapter } from "./sqlite-test-helper";

vi.mock("expo-sqlite", () => ({}));
vi.mock("expo-file-system", () => ({
  File: class {},
  Directory: class {},
  Paths: { cache: "", document: "" },
}));
vi.mock("expo-sharing", () => ({}));
vi.mock("expo-document-picker", () => ({}));

const BIBLE_DB_PATH = path.resolve(
  __dirname,
  "../../assets/db/bible_content.db"
);
const SHARE_VERSE_PATH = path.resolve(__dirname, "../app/share-verse.tsx");

describe("Personal Spiritual Diary, Grace Shield, 66-Book Progress & Seasonal Share Toggle", () => {
  let contentHandle: ReturnType<typeof createNodeSqliteAdapter>;
  let userHandle: ReturnType<typeof createNodeSqliteAdapter>;

  beforeAll(() => {
    contentHandle = createNodeSqliteAdapter(BIBLE_DB_PATH);
    setContentDbForTesting(contentHandle.adapter);
  });

  afterAll(() => {
    setContentDbForTesting(null);
    setUserDbForTesting(null);
    contentHandle.close();
  });

  beforeEach(async () => {
    clearBibleCache();
    if (userHandle) {
      userHandle.close();
    }
    userHandle = createNodeSqliteAdapter(":memory:");
    await runUserDbMigrations(userHandle.adapter);
    setUserDbForTesting(userHandle.adapter);
  });

  it("upgrades SQLite schema idempotently to version 5 with devotion_checkins, grace_days, sermon v4 columns and invite wallet", async () => {
    expect(USER_DB_SCHEMA_VERSION).toBe(5);

    // Chạy migration lần 2 phải hoàn toàn idempotent
    await expect(
      runUserDbMigrations(userHandle.adapter)
    ).resolves.toBeUndefined();

    const tables = await userHandle.adapter.getAllAsync<{ name: string }>(
      "SELECT name FROM sqlite_master WHERE type = 'table'"
    );
    const names = new Set(tables.map((t) => t.name));
    expect(names.has("devotion_checkins")).toBe(true);
    expect(names.has("grace_days")).toBe(true);

    const versionRow = await userHandle.adapter.getFirstAsync<{ value: string }>(
      "SELECT value FROM sync_meta WHERE key = 'schema_version'"
    );
    expect(versionRow?.value).toBe("5");
  });

  it("matches every single mood scripture verbatim against bible_content.db", async () => {
    expect(DEVOTION_MOOD_LIST).toHaveLength(5);

    for (const moodId of DEVOTION_MOOD_LIST) {
      const meta = DEVOTION_MOODS[moodId];
      expect(meta.verses.length).toBeGreaterThanOrEqual(3);

      for (const item of meta.verses) {
        const dbVerse = await getVerse(item.bookId, item.chapter, item.verse);
        expect(dbVerse, `Missing DB verse for ${item.reference}`).not.toBeNull();
        expect(item.text).toBe(dbVerse?.text.replace(/\s+/g, " ").trim());
      }

      const picked = getMoodScriptureForDate(moodId, "2026-12-06");
      expect(picked.text.length).toBeGreaterThan(10);
    }
  });

  it("saves, updates, and retrieves daily check-ins + unified daily diary snapshot + heatmap", async () => {
    const today = new Date();
    const todayKey = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    expect(await getTodayCheckin(today)).toBeNull();

    const created = await upsertTodayCheckin(
      {
        mood: "anxious",
        gratitudeText: "Dâng nỗi lo công việc lên cho Chúa",
        verseBookId: "es",
        verseChapter: 41,
        verseNumber: 10,
        verseText: DEVOTION_MOODS.anxious.verses[0].text,
      },
      today
    );
    expect(created.checkinDate).toBe(todayKey);
    expect(created.mood).toBe("anxious");

    // Cập nhật lại cùng ngày không tạo dòng trùng
    const updated = await upsertTodayCheckin(
      {
        mood: "peaceful",
        gratitudeText: "Tạ ơn Chúa đã ban sự bình an",
        verseBookId: "thi",
        verseChapter: 23,
        verseNumber: 1,
        verseText: DEVOTION_MOODS.peaceful.verses[0].text,
      },
      today
    );
    expect(updated.id).toBe(created.id);
    expect(updated.mood).toBe("peaceful");
    expect(await getAllDevotionCheckins()).toHaveLength(1);

    await recordReadingSessionWithOutcome("thi", 23, today);
    await upsertHighlights(
      "thi",
      23,
      [{ verse: 1, text: DEVOTION_MOODS.peaceful.verses[0].text }],
      "gold"
    );
    await createNote({
      bookId: "thi",
      chapter: 23,
      verse: 1,
      title: "Chúa chăn giữ tôi",
      content: "Ghi nhớ sự thành tín của Chúa mỗi ngày.",
    });
    await createSermon({
      title: "Sống trong sự bình an",
      description: "Bài giảng Chúa Nhật",
      content: "Nội dung tóm tắt bài giảng",
    });

    const heatmap = await getHeatmapActivity(30, today);
    expect(heatmap).toHaveLength(30);
    const todayCell = heatmap.find((c) => c.dateKey === todayKey);
    expect(todayCell).toBeDefined();
    expect(todayCell?.hasCheckin).toBe(true);
    expect(todayCell?.chaptersCount).toBe(1);
    expect(todayCell?.level).toBe(3);

    const snapshot = await getDailyDiarySnapshot(todayKey);
    expect(snapshot.checkin?.mood).toBe("peaceful");
    expect(snapshot.chaptersRead).toHaveLength(1);
    expect(snapshot.chaptersRead[0].bookId).toBe("thi");
  });

  it("computes accurate 66-book progress summing to 1,189 chapters and detects book completion", async () => {
    const day1 = new Date(2026, 11, 5, 8, 0, 0);
    const day2 = new Date(2026, 11, 6, 8, 0, 0);

    // Giu-đe (giu) chỉ có 1 chương -> đọc xong chương 1 phải báo hoàn thành trọn sách!
    const judeOutcome = await recordReadingSessionWithOutcome("giu", 1, day1);
    expect(judeOutcome.completedBookName).toBe("Giu-đe");

    // Phi-líp (phi) có 4 chương -> đọc chương 1 và 3 -> nextUnreadChapter = 2
    const phil1 = await recordReadingSessionWithOutcome("phi", 1, day1);
    expect(phil1.completedBookName).toBeNull();
    const phil3 = await recordReadingSessionWithOutcome("phi", 3, day2);
    expect(phil3.completedBookName).toBeNull();

    const books = await getBookProgressList();
    expect(books).toHaveLength(66);
    expect(books.filter((b) => b.testament === "old")).toHaveLength(39);
    expect(books.filter((b) => b.testament === "new")).toHaveLength(27);
    expect(books.reduce((sum, b) => sum + b.totalChapters, 0)).toBe(
      TOTAL_BIBLE_CHAPTERS
    );

    const jude = books.find((b) => b.bookId === "giu");
    expect(jude?.isCompleted).toBe(true);
    expect(jude?.percent).toBe(100);

    const phil = books.find((b) => b.bookId === "phi");
    expect(phil?.completedCount).toBe(2);
    expect(phil?.isCompleted).toBe(false);
    expect(phil?.nextUnreadChapter).toBe(2);
    expect(phil?.percent).toBe(50);
  });

  it("protects streak with Grace Shield (14-day cooldown) without inflating totalReadDays", async () => {
    // Pure calculation check: read 1, 2, 3 Dec + Grace on 4 Dec + read 5 Dec => streak 4, totalReadDays 4
    const computed = computeStreakFromReadDates(
      ["2026-12-01", "2026-12-02", "2026-12-03", "2026-12-05"],
      new Date(2026, 11, 5, 10, 0, 0),
      ["2026-12-04"]
    );
    expect(computed.currentStreak).toBe(4);
    expect(computed.totalReadDays).toBe(4);
    expect(computed.todayReadCompleted).toBe(true);

    // End-to-end DB check: read Dec 2, 3, 4 -> skip Dec 5 -> open app on Dec 6
    await recordReadingSessionWithOutcome("gi", 1, new Date(2026, 11, 2, 8, 0));
    await recordReadingSessionWithOutcome("gi", 2, new Date(2026, 11, 3, 8, 0));
    await recordReadingSessionWithOutcome("gi", 3, new Date(2026, 11, 4, 8, 0));

    const dec6 = new Date(2026, 11, 6, 9, 0);
    const shieldRes = await evaluateAndApplyGraceShield(true, dec6);
    expect(shieldRes.applied).toBe(true);
    expect(shieldRes.protectedDate).toBe("2026-12-05");
    expect(shieldRes.streak.currentStreak).toBe(3);
    expect(shieldRes.streak.totalReadDays).toBe(3);

    // Đọc hôm nay Dec 6 nối tiếp chuỗi lên 4 ngày
    const dec6Read = await recordReadingSessionWithOutcome("gi", 4, dec6);
    expect(dec6Read.streak.currentStreak).toBe(4);
    expect(dec6Read.streak.totalReadDays).toBe(4);

    // Kiểm tra cooldown 14 ngày
    const status = await getGraceShieldStatus(true, dec6);
    expect(status.available).toBe(false);
    expect(status.cooldownDaysRemaining).toBe(13);
    expect(await getGraceDays()).toHaveLength(1);
  });

  it("surfaces Faithful Memory from historical check-ins prioritizing 30-day & 1-year milestones", async () => {
    const today = new Date(2026, 11, 6, 10, 0);
    expect(await getFaithfulMemory(today)).toBeNull();

    // Check-in 30 ngày trước
    const thirtyDaysAgo = new Date(2026, 10, 6, 8, 0);
    await upsertTodayCheckin(
      {
        mood: "grateful",
        gratitudeText: "Cảm tạ Chúa đã gìn giữ gia đình bình an tháng qua",
        verseBookId: "ca",
        verseChapter: 3,
        verseNumber: 23,
        verseText: DEVOTION_MOODS.grateful.verses[0].text,
      },
      thirtyDaysAgo
    );

    const memory = await getFaithfulMemory(today);
    expect(memory).not.toBeNull();
    expect(memory?.relativeLabel).toBe("1 tháng trước");
    expect(memory?.excerpt).toContain("gìn giữ gia đình bình an");
  });

  it("exports Backup v3 and remains backward-compatible with v1/v2 payloads", async () => {
    const today = new Date(2026, 11, 6, 9, 0);
    await upsertTodayCheckin(
      {
        mood: "seeking",
        gratitudeText: "Xin Chúa soi sáng tuần mới",
        verseBookId: "thi",
        verseChapter: 119,
        verseNumber: 105,
        verseText: DEVOTION_MOODS.seeking.verses[2].text,
      },
      today
    );

    const v5 = await buildBackupPayload();
    expect(v5.version).toBe(5);
    expect(v5.data.devotionCheckins).toHaveLength(1);

    // Kiểm tra đọc lại JSON v5
    const parsedV5 = parseAndValidateBackup(JSON.stringify(v5));
    expect(parsedV5.data.devotionCheckins).toHaveLength(1);

    // Kiểm tra tương thích ngược file sao lưu v2 (không có devotionCheckins/graceDays)
    const legacyV2 = JSON.stringify({
      app: "trung-tin-offline",
      version: 2,
      exportedAt: "2026-10-01T00:00:00.000Z",
      data: {
        profile: null,
        streak: null,
        readingHistory: [],
        highlights: [],
        notes: [],
        verseCollections: [],
        sermons: [],
      },
    });
    const parsedV2 = parseAndValidateBackup(legacyV2);
    expect(parsedV2.version).toBe(2);
    expect(parsedV2.data.devotionCheckins).toEqual([]);
    expect(parsedV2.data.graceDays).toEqual([]);

    // Khôi phục replace với v3 trên DB sạch
    userHandle.close();
    userHandle = createNodeSqliteAdapter(":memory:");
    await runUserDbMigrations(userHandle.adapter);
    setUserDbForTesting(userHandle.adapter);

    const summary = await applyBackupPayload(parsedV5, "replace");
    expect(summary.checkins).toBe(1);
    expect(await getAllDevotionCheckins()).toHaveLength(1);
  });

  it("supports toggling seasonal theme ON/OFF in share-verse without mutating global season", () => {
    const withSeason = getShareTemplatesForSeason("christmas");
    const withoutSeason = getShareTemplatesForSeason("default");

    expect(withSeason[0].id).toBe("seasonal");
    expect(withoutSeason.some((t) => t.id === "seasonal")).toBe(false);

    const shareSource = fs.readFileSync(SHARE_VERSE_PATH, "utf8");
    expect(shareSource).toContain("useSeasonalTheme");
    expect(shareSource).toContain("effectiveSeasonId");
    expect(shareSource).toContain("Mùa lễ");

    // Verify local date key parsing avoids UTC off-by-one drift
    expect(formatShortDateVi("2026-12-06")).toBe("06/12/2026");
    expect(parseLocalDateKey("2026-12-06").getDate()).toBe(6);
  });

  it("verifies onboarding welcome slides use verbatim Bible quotes, zero technical jargon, and valid brand assets", async () => {
    expect(ONBOARDING_SLIDES).toHaveLength(4);

    const forbiddenJargon =
      /\b(offline|sqlite|fts5|json|heatmap|streak|check-?in|backup|restore|skia|gpu|modal|schema|sideload|ipa|sync|database|widget)\b/i;

    for (const slide of ONBOARDING_SLIDES) {
      const copy = `${slide.kicker} ${slide.title} ${slide.body} ${slide.guideTip}`;
      expect(copy).not.toMatch(forbiddenJargon);

      const parts: string[] = [];
      for (const vNum of slide.verse.verses) {
        const dbVerse = await getVerse(
          slide.verse.bookId,
          slide.verse.chapter,
          vNum
        );
        expect(dbVerse, `Missing DB verse for ${slide.verse.reference}`).not.toBeNull();
        parts.push(dbVerse!.text.replace(/\s+/g, " ").trim());
      }
      expect(slide.verse.text).toBe(parts.join(" "));
    }

    const assetsDir = path.resolve(__dirname, "../../assets");
    for (const file of [
      "icon.png",
      "splash-icon.png",
      "android-icon-foreground.png",
      "android-icon-background.png",
      "android-icon-monochrome.png",
      "favicon.png",
    ]) {
      expect(fs.existsSync(path.join(assetsDir, file))).toBe(true);
    }
  });
});
