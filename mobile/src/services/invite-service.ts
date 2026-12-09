import { getSyncMetaValue, setSyncMetaValue } from "../db/migrations";
import { getUserDb } from "../db/user-db";
import { InviteRewardState } from "../types";
import { generateLocalId } from "../utils/id";
import {
  extractInviteCodeFromInput,
  generateInviteCode,
  isValidInviteCode,
  normalizeInviteCode,
} from "../utils/invite-code";

export const SYNC_META_KEYS = {
  myInviteCode: "my_invite_code",
  redeemedInviteCode: "redeemed_invite_code",
  redeemedAt: "redeemed_invite_at",
  bonusShields: "bonus_shields",
} as const;

export type RedeemInviteResult =
  | {
      ok: true;
      code: string;
      bonusShields: number;
      message: string;
    }
  | {
      ok: false;
      reason: "invalid_code" | "self_invite" | "already_redeemed";
      message: string;
    };

function parseBonusCount(raw: string | null): number {
  if (!raw) return 0;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

/**
 * Trả về mã mời 100% offline của thiết bị hiện tại (tự sinh & lưu bền nếu chưa có).
 */
export async function getOrCreateMyInviteCode(): Promise<string> {
  const db = await getUserDb();
  const existing = await getSyncMetaValue(db, SYNC_META_KEYS.myInviteCode);
  const normalized = normalizeInviteCode(existing);
  if (normalized && isValidInviteCode(normalized)) {
    return normalized;
  }

  let deviceId = await getSyncMetaValue(db, "device_id");
  if (!deviceId) {
    deviceId = generateLocalId("dev");
    await setSyncMetaValue(db, "device_id", deviceId);
  }

  const freshCode = generateInviteCode(deviceId);
  await setSyncMetaValue(db, SYNC_META_KEYS.myInviteCode, freshCode);
  return freshCode;
}

/**
 * Số lượng Khiên Ân Điển dự phòng hiện có trong ví thiết bị.
 */
export async function getBonusShieldCount(): Promise<number> {
  const db = await getUserDb();
  const raw = await getSyncMetaValue(db, SYNC_META_KEYS.bonusShields);
  return parseBonusCount(raw);
}

/**
 * Đặt lại số Khiên dự phòng (dùng khi khôi phục dữ liệu hoặc kiểm thử).
 */
export async function setBonusShieldCount(count: number): Promise<number> {
  const db = await getUserDb();
  const safe = Math.max(0, Math.floor(Number.isFinite(count) ? count : 0));
  await setSyncMetaValue(db, SYNC_META_KEYS.bonusShields, String(safe));
  return safe;
}

/**
 * Tiêu thụ 1 Khiên Ân Điển dự phòng nếu còn (trả về true nếu đã trừ thành công).
 */
export async function consumeOneBonusShield(): Promise<boolean> {
  const db = await getUserDb();
  let consumed = false;
  await db.withTransactionAsync(async () => {
    const current = parseBonusCount(
      await getSyncMetaValue(db, SYNC_META_KEYS.bonusShields)
    );
    if (current > 0) {
      await setSyncMetaValue(
        db,
        SYNC_META_KEYS.bonusShields,
        String(current - 1)
      );
      consumed = true;
    }
  });
  return consumed;
}

/**
 * Đọc toàn bộ trạng thái mã mời & phần thưởng Khiên dự phòng của thiết bị.
 */
export async function getInviteRewardState(): Promise<InviteRewardState> {
  const db = await getUserDb();
  const [myInviteCode, redeemedRaw, redeemedAt, bonusRaw] = await Promise.all([
    getOrCreateMyInviteCode(),
    getSyncMetaValue(db, SYNC_META_KEYS.redeemedInviteCode),
    getSyncMetaValue(db, SYNC_META_KEYS.redeemedAt),
    getSyncMetaValue(db, SYNC_META_KEYS.bonusShields),
  ]);

  return {
    myInviteCode,
    redeemedInviteCode: redeemedRaw ? normalizeInviteCode(redeemedRaw) ?? redeemedRaw : null,
    redeemedAt: redeemedAt ?? null,
    bonusShields: parseBonusCount(bonusRaw),
  };
}

/**
 * Xác thực & đổi mã mời 100% offline (chấp nhận cả mã thô lẫn URL quét từ QR).
 * - Chặn mã sai checksum, tự nhập mã của chính mình, và nhập lại lần 2.
 * - Khi hợp lệ: cộng ngay +1 Khiên Ân Điển dự phòng vào SQLite.
 */
export async function redeemInviteCode(
  rawInput: string,
  now: Date = new Date()
): Promise<RedeemInviteResult> {
  const extracted = extractInviteCodeFromInput(rawInput);
  if (!extracted || !isValidInviteCode(extracted)) {
    return {
      ok: false,
      reason: "invalid_code",
      message:
        "Mã mời chưa hợp lệ. Hãy kiểm tra lại định dạng TT-XXXX-YY hoặc quét lại mã QR.",
    };
  }

  const db = await getUserDb();
  const myInviteCode = await getOrCreateMyInviteCode();

  if (extracted === myInviteCode) {
    return {
      ok: false,
      reason: "self_invite",
      message: "Bạn không thể nhập mã mời của chính thiết bị này.",
    };
  }

  const existingRedeemed = await getSyncMetaValue(
    db,
    SYNC_META_KEYS.redeemedInviteCode
  );
  if (existingRedeemed) {
    return {
      ok: false,
      reason: "already_redeemed",
      message: `Thiết bị này đã nhận thưởng từ mã mời ${existingRedeemed} trước đó.`,
    };
  }

  let nextBonus = 1;
  const nowIso = now.toISOString();

  await db.withTransactionAsync(async () => {
    const currentBonus = parseBonusCount(
      await getSyncMetaValue(db, SYNC_META_KEYS.bonusShields)
    );
    nextBonus = currentBonus + 1;
    await setSyncMetaValue(db, SYNC_META_KEYS.redeemedInviteCode, extracted);
    await setSyncMetaValue(db, SYNC_META_KEYS.redeemedAt, nowIso);
    await setSyncMetaValue(db, SYNC_META_KEYS.bonusShields, String(nextBonus));
  });

  return {
    ok: true,
    code: extracted,
    bonusShields: nextBonus,
    message: "Đã nhận +1 Khiên Ân Điển dự phòng bảo vệ chuỗi đọc Kinh Thánh!",
  };
}
