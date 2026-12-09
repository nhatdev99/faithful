import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { getSyncMetaValue, setSyncMetaValue } from "../db/migrations";
import { getUserDb } from "../db/user-db";
import { BackupPayload } from "../types";
import { getLocalDateKey } from "../utils/date-format";
import {
  downloadBrowserFile,
  isWebBrowser,
  pickBrowserTextFile,
} from "../utils/web-file-helpers";
import { getAllDevotionCheckins } from "./devotion-journal-service";
import { getAllHighlights } from "./highlight-service";
import { getInviteRewardState, SYNC_META_KEYS } from "./invite-service";
import { getNotes } from "./note-service";
import { getLocalProfile } from "./profile-service";
import { getSermons } from "./sermon-service";
import {
  getGraceDays,
  getReadingHistory,
  getStreak,
  recalculateStreakFromHistory,
} from "./streak-service";
import { getVerseCollections } from "./verse-collection-service";

export type RestoreMode = "merge" | "replace";

export interface RestoreSummary {
  notes: number;
  collections: number;
  sermons: number;
  highlights: number;
  checkins: number;
}

/**
 * Thu thập toàn bộ dữ liệu cá nhân trong user_data.db thành gói sao lưu v5
 * (bao gồm nhật ký check-in hằng ngày, lịch sử Khiên Ân Điển và kho Khiên dự phòng / mã mời).
 */
export async function buildBackupPayload(): Promise<BackupPayload> {
  const db = await getUserDb();
  const [
    deviceId,
    profile,
    streak,
    readingHistory,
    highlights,
    notes,
    verseCollections,
    sermons,
    devotionCheckins,
    graceDays,
    inviteState,
  ] = await Promise.all([
    getSyncMetaValue(db, "device_id"),
    getLocalProfile(),
    getStreak(),
    getReadingHistory(),
    getAllHighlights(),
    getNotes(),
    getVerseCollections(),
    getSermons(),
    getAllDevotionCheckins(),
    getGraceDays(),
    getInviteRewardState(),
  ]);

  return {
    app: "trung-tin-offline",
    version: 5,
    exportedAt: new Date().toISOString(),
    deviceId: deviceId ?? undefined,
    data: {
      profile,
      streak,
      readingHistory,
      highlights,
      notes,
      verseCollections,
      sermons,
      devotionCheckins,
      graceDays,
      inviteState,
    },
  };
}

/**
 * Kiểm tra tính hợp lệ của dữ liệu đọc từ tệp sao lưu (tương thích ngược v1, v2, v3, v4 và v5).
 */
export function parseAndValidateBackup(rawText: string): BackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Tệp sao lưu không đúng định dạng.");
  }

  const candidate = parsed as Partial<BackupPayload> | null;
  if (
    !candidate ||
    typeof candidate !== "object" ||
    candidate.app !== "trung-tin-offline" ||
    (candidate.version !== 1 &&
      candidate.version !== 2 &&
      candidate.version !== 3 &&
      candidate.version !== 4 &&
      candidate.version !== 5) ||
    !candidate.data
  ) {
    throw new Error("Tệp này không phải bản sao lưu của ứng dụng Trung Tín.");
  }

  const data = candidate.data;

  return {
    app: "trung-tin-offline",
    version: candidate.version,
    exportedAt: String(candidate.exportedAt || new Date().toISOString()),
    deviceId: candidate.deviceId,
    data: {
      profile: data.profile ?? null,
      streak: data.streak ?? null,
      readingHistory: Array.isArray(data.readingHistory)
        ? data.readingHistory
        : [],
      highlights: Array.isArray(data.highlights) ? data.highlights : [],
      notes: Array.isArray(data.notes) ? data.notes : [],
      verseCollections: Array.isArray(data.verseCollections)
        ? data.verseCollections
        : [],
      sermons: Array.isArray(data.sermons) ? data.sermons : [],
      devotionCheckins: Array.isArray(data.devotionCheckins)
        ? data.devotionCheckins
        : [],
      graceDays: Array.isArray(data.graceDays) ? data.graceDays : [],
      inviteState:
        data.inviteState && typeof data.inviteState === "object"
          ? {
              myInviteCode: String(data.inviteState.myInviteCode ?? ""),
              redeemedInviteCode: data.inviteState.redeemedInviteCode ?? null,
              redeemedAt: data.inviteState.redeemedAt ?? null,
              bonusShields: Math.max(
                0,
                Math.floor(Number(data.inviteState.bonusShields ?? 0) || 0)
              ),
            }
          : undefined,
    },
  };
}

/**
 * Áp dụng gói sao lưu vào user_data.db theo chế độ Gộp thêm (merge) hoặc Thay thế toàn bộ (replace).
 */
export async function applyBackupPayload(
  payload: BackupPayload,
  mode: RestoreMode
): Promise<RestoreSummary> {
  const db = await getUserDb();
  const { data } = payload;
  const nowIso = new Date().toISOString();
  const checkins = data.devotionCheckins ?? [];
  const graceDays = data.graceDays ?? [];

  await db.withTransactionAsync(async () => {
    if (mode === "replace") {
      await db.execAsync(`
        DELETE FROM reading_history;
        DELETE FROM highlights;
        DELETE FROM notes;
        DELETE FROM verse_collections;
        DELETE FROM sermons;
        DELETE FROM devotion_checkins;
        DELETE FROM grace_days;
      `);
    }

    if (data.profile && mode === "replace") {
      await db.runAsync(
        `UPDATE local_profile
         SET name = ?, bio = ?, location = ?, updated_at = ?
         WHERE id = 1`,
        data.profile.name || "Bạn đọc Trung Tín",
        data.profile.bio || "",
        data.profile.location || "",
        nowIso
      );
    }

    for (const h of data.readingHistory) {
      await db.runAsync(
        `INSERT OR IGNORE INTO reading_history (id, book_id, book_name, chapter, read_date, timestamp, updated_at, deleted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`,
        h.id,
        h.bookId,
        h.bookName,
        h.chapter,
        h.readDate,
        h.timestamp,
        h.updatedAt ?? h.timestamp
      );
    }

    for (const hl of data.highlights) {
      await db.runAsync(
        `INSERT INTO highlights (id, book_id, chapter, verse, selection_text, color, created_at, updated_at, deleted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)
         ON CONFLICT(book_id, chapter, verse)
         DO UPDATE SET
           color = excluded.color,
           selection_text = excluded.selection_text,
           updated_at = excluded.updated_at,
           deleted_at = NULL`,
        hl.id,
        hl.bookId,
        hl.chapter,
        hl.verse,
        hl.selectionText,
        hl.color,
        hl.createdAt,
        hl.updatedAt ?? hl.createdAt
      );
    }

    for (const note of data.notes) {
      await db.runAsync(
        `INSERT OR REPLACE INTO notes (id, book_id, chapter, verse, title, content, created_at, updated_at, deleted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
        note.id,
        note.bookId,
        note.chapter,
        note.verse,
        note.title,
        note.content,
        note.createdAt,
        note.updatedAt
      );
    }

    for (const vc of data.verseCollections) {
      await db.runAsync(
        `INSERT OR REPLACE INTO verse_collections (id, book_id, chapter, verse, text, collection_name, pinned, tags_json, created_at, updated_at, deleted_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
        vc.id,
        vc.bookId,
        vc.chapter,
        vc.verse,
        vc.text,
        vc.collectionName,
        vc.pinned ? 1 : 0,
        JSON.stringify(vc.tags ?? []),
        vc.createdAt,
        vc.updatedAt ?? vc.createdAt
      );
    }

    for (const sermon of data.sermons) {
      await db.runAsync(
        `INSERT OR REPLACE INTO sermons (
           id, title, description, content, content_format,
           cover_image_uri, cover_preset, speaker, sermon_date,
           status, is_pinned, verse_references_json, tags_json,
           created_at, updated_at, deleted_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
        sermon.id,
        sermon.title,
        sermon.description ?? "",
        sermon.content ?? "",
        sermon.contentFormat ?? "markdown",
        sermon.coverImageUri ?? null,
        sermon.coverPreset ?? null,
        sermon.speaker ?? "",
        sermon.sermonDate ?? null,
        sermon.status ?? "published",
        sermon.isPinned ? 1 : 0,
        JSON.stringify(sermon.verseReferences ?? []),
        JSON.stringify(sermon.tags ?? []),
        sermon.createdAt,
        sermon.updatedAt
      );
    }

    for (const chk of checkins) {
      await db.runAsync(
        `INSERT INTO devotion_checkins (
           id, checkin_date, mood, gratitude_text,
           verse_book_id, verse_chapter, verse_number, verse_text,
           created_at, updated_at, deleted_at
         )
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)
         ON CONFLICT(checkin_date) DO UPDATE SET
           mood = excluded.mood,
           gratitude_text = excluded.gratitude_text,
           verse_book_id = excluded.verse_book_id,
           verse_chapter = excluded.verse_chapter,
           verse_number = excluded.verse_number,
           verse_text = excluded.verse_text,
           updated_at = excluded.updated_at,
           deleted_at = NULL`,
        chk.id,
        chk.checkinDate,
        chk.mood,
        chk.gratitudeText ?? "",
        chk.verseBookId ?? null,
        chk.verseChapter ?? null,
        chk.verseNumber ?? null,
        chk.verseText ?? null,
        chk.createdAt,
        chk.updatedAt ?? chk.createdAt
      );
    }

    for (const gd of graceDays) {
      await db.runAsync(
        `INSERT OR IGNORE INTO grace_days (id, grace_date, reason, created_at, updated_at, deleted_at)
         VALUES (?, ?, ?, ?, ?, NULL)`,
        gd.id,
        gd.graceDate,
        gd.reason || "auto_shield",
        gd.createdAt,
        gd.updatedAt ?? gd.createdAt
      );
    }

    if (data.inviteState) {
      const incomingBonus = Math.max(
        0,
        Math.floor(Number(data.inviteState.bonusShields ?? 0) || 0)
      );
      if (mode === "replace") {
        if (data.inviteState.myInviteCode) {
          await setSyncMetaValue(
            db,
            SYNC_META_KEYS.myInviteCode,
            data.inviteState.myInviteCode
          );
        }
        if (data.inviteState.redeemedInviteCode) {
          await setSyncMetaValue(
            db,
            SYNC_META_KEYS.redeemedInviteCode,
            data.inviteState.redeemedInviteCode
          );
        } else {
          await db.runAsync(
            `DELETE FROM sync_meta WHERE key = ?`,
            SYNC_META_KEYS.redeemedInviteCode
          );
        }
        if (data.inviteState.redeemedAt) {
          await setSyncMetaValue(
            db,
            SYNC_META_KEYS.redeemedAt,
            data.inviteState.redeemedAt
          );
        } else {
          await db.runAsync(
            `DELETE FROM sync_meta WHERE key = ?`,
            SYNC_META_KEYS.redeemedAt
          );
        }
        await setSyncMetaValue(
          db,
          SYNC_META_KEYS.bonusShields,
          String(incomingBonus)
        );
      } else {
        const existingBonusRaw = await getSyncMetaValue(
          db,
          SYNC_META_KEYS.bonusShields
        );
        const existingBonus = Math.max(
          0,
          Number.parseInt(existingBonusRaw ?? "0", 10) || 0
        );
        await setSyncMetaValue(
          db,
          SYNC_META_KEYS.bonusShields,
          String(Math.max(existingBonus, incomingBonus))
        );
        const existingRedeemed = await getSyncMetaValue(
          db,
          SYNC_META_KEYS.redeemedInviteCode
        );
        if (!existingRedeemed && data.inviteState.redeemedInviteCode) {
          await setSyncMetaValue(
            db,
            SYNC_META_KEYS.redeemedInviteCode,
            data.inviteState.redeemedInviteCode
          );
          if (data.inviteState.redeemedAt) {
            await setSyncMetaValue(
              db,
              SYNC_META_KEYS.redeemedAt,
              data.inviteState.redeemedAt
            );
          }
        }
      }
    }
  });

  if (data.readingHistory.length > 0 || mode === "replace") {
    const preservedLongest =
      mode === "merge"
        ? Math.max(
            (await getStreak()).longestStreak,
            data.streak?.longestStreak ?? 0
          )
        : (data.streak?.longestStreak ?? 0);
    await recalculateStreakFromHistory(new Date(), preservedLongest);
  } else if (data.streak) {
    await db.runAsync(
      `UPDATE streak
       SET longest_streak = MAX(longest_streak, ?),
           total_read_days = MAX(total_read_days, ?),
           current_streak = MAX(current_streak, ?)
       WHERE id = 1`,
      data.streak.longestStreak,
      data.streak.totalReadDays,
      data.streak.currentStreak
    );
  }

  return {
    notes: data.notes.length,
    collections: data.verseCollections.length,
    sermons: data.sermons.length,
    highlights: data.highlights.length,
    checkins: checkins.length,
  };
}

export async function exportBackupFile(): Promise<{ fileName: string }> {
  const payload = await buildBackupPayload();
  const dateCompact = getLocalDateKey().replace(/-/g, "");
  const fileName = `trung-tin-sao-luu-${dateCompact}.json`;
  const serialized = JSON.stringify(payload, null, 2);

  if (isWebBrowser()) {
    downloadBrowserFile(serialized, fileName, "application/json;charset=utf-8");
    return { fileName };
  }

  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(serialized);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error("Thiết bị không hỗ trợ chia sẻ tệp.");
  }

  await Sharing.shareAsync(file.uri, {
    mimeType: "application/json",
    dialogTitle: "Lưu bản sao dữ liệu Trung Tín",
  });

  return { fileName };
}

export async function pickBackupFile(): Promise<{
  fileName: string;
  payload: BackupPayload;
} | null> {
  if (isWebBrowser()) {
    const picked = await pickBrowserTextFile(".json,application/json,text/plain");
    if (!picked) return null;
    const payload = parseAndValidateBackup(picked.content);
    return {
      fileName: picked.fileName,
      payload,
    };
  }

  const result = await DocumentPicker.getDocumentAsync({
    type: ["application/json", "text/plain", "*/*"],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.[0]) {
    return null;
  }

  const asset = result.assets[0];
  const file = new File(asset.uri);
  const content = await file.text();
  const payload = parseAndValidateBackup(content);

  return {
    fileName: asset.name,
    payload,
  };
}
