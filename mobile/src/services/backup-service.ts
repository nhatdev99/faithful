import * as DocumentPicker from "expo-document-picker";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { getUserDb } from "../db/user-db";
import { BackupPayload } from "../types";
import { getLocalDateKey } from "../utils/date-format";
import { getAllHighlights } from "./highlight-service";
import { getNotes } from "./note-service";
import { getLocalProfile } from "./profile-service";
import { getSermons } from "./sermon-service";
import { getReadingHistory, getStreak } from "./streak-service";
import { getVerseCollections } from "./verse-collection-service";

export type RestoreMode = "merge" | "replace";

export interface RestoreSummary {
  notes: number;
  collections: number;
  sermons: number;
  highlights: number;
}

/**
 * Thu thập toàn bộ dữ liệu cá nhân trong user_data.db thành gói sao lưu có cấu trúc.
 */
export async function buildBackupPayload(): Promise<BackupPayload> {
  const [
    profile,
    streak,
    readingHistory,
    highlights,
    notes,
    verseCollections,
    sermons,
  ] = await Promise.all([
    getLocalProfile(),
    getStreak(),
    getReadingHistory(500),
    getAllHighlights(),
    getNotes(),
    getVerseCollections(),
    getSermons(),
  ]);

  return {
    app: "trung-tin-offline",
    version: 1,
    exportedAt: new Date().toISOString(),
    data: {
      profile,
      streak,
      readingHistory,
      highlights,
      notes,
      verseCollections,
      sermons,
    },
  };
}

/**
 * Kiểm tra tính hợp lệ của dữ liệu đọc từ tệp sao lưu.
 */
export function parseAndValidateBackup(rawText: string): BackupPayload {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawText);
  } catch {
    throw new Error("Tệp sao lưu không đúng định dạng.");
  }

  if (
    !parsed ||
    typeof parsed !== "object" ||
    (parsed as BackupPayload).app !== "trung-tin-offline" ||
    (parsed as BackupPayload).version !== 1 ||
    !(parsed as BackupPayload).data
  ) {
    throw new Error("Tệp này không phải bản sao lưu của ứng dụng Trung Tín.");
  }

  const payload = parsed as BackupPayload;
  const data = payload.data;

  return {
    app: "trung-tin-offline",
    version: 1,
    exportedAt: String(payload.exportedAt || new Date().toISOString()),
    data: {
      profile: data.profile ?? null,
      streak: data.streak ?? null,
      readingHistory: Array.isArray(data.readingHistory) ? data.readingHistory : [],
      highlights: Array.isArray(data.highlights) ? data.highlights : [],
      notes: Array.isArray(data.notes) ? data.notes : [],
      verseCollections: Array.isArray(data.verseCollections) ? data.verseCollections : [],
      sermons: Array.isArray(data.sermons) ? data.sermons : [],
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

  await db.withTransactionAsync(async () => {
    if (mode === "replace") {
      await db.execAsync(`
        DELETE FROM reading_history;
        DELETE FROM highlights;
        DELETE FROM notes;
        DELETE FROM verse_collections;
        DELETE FROM sermons;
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
        new Date().toISOString()
      );
    }

    if (data.streak) {
      if (mode === "replace") {
        await db.runAsync(
          `UPDATE streak
           SET current_streak = ?, longest_streak = ?, total_read_days = ?, last_read_date = ?, today_read_completed = ?
           WHERE id = 1`,
          data.streak.currentStreak,
          data.streak.longestStreak,
          data.streak.totalReadDays,
          data.streak.lastReadDate,
          data.streak.todayReadCompleted ? 1 : 0
        );
      } else {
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
    }

    for (const h of data.readingHistory) {
      await db.runAsync(
        `INSERT OR IGNORE INTO reading_history (id, book_id, book_name, chapter, read_date, timestamp)
         VALUES (?, ?, ?, ?, ?, ?)`,
        h.id,
        h.bookId,
        h.bookName,
        h.chapter,
        h.readDate,
        h.timestamp
      );
    }

    for (const hl of data.highlights) {
      await db.runAsync(
        `INSERT OR REPLACE INTO highlights (id, book_id, chapter, verse, selection_text, color, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        hl.id,
        hl.bookId,
        hl.chapter,
        hl.verse,
        hl.selectionText,
        hl.color,
        hl.createdAt
      );
    }

    for (const note of data.notes) {
      await db.runAsync(
        `INSERT OR REPLACE INTO notes (id, book_id, chapter, verse, title, content, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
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
        `INSERT OR REPLACE INTO verse_collections (id, book_id, chapter, verse, text, collection_name, pinned, tags_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        vc.id,
        vc.bookId,
        vc.chapter,
        vc.verse,
        vc.text,
        vc.collectionName,
        vc.pinned ? 1 : 0,
        JSON.stringify(vc.tags ?? []),
        vc.createdAt
      );
    }

    for (const sermon of data.sermons) {
      await db.runAsync(
        `INSERT OR REPLACE INTO sermons (id, title, description, content, verse_references_json, tags_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        sermon.id,
        sermon.title,
        sermon.description,
        sermon.content,
        JSON.stringify(sermon.verseReferences ?? []),
        JSON.stringify(sermon.tags ?? []),
        sermon.createdAt,
        sermon.updatedAt
      );
    }
  });

  return {
    notes: data.notes.length,
    collections: data.verseCollections.length,
    sermons: data.sermons.length,
    highlights: data.highlights.length,
  };
}

/**
 * Xuất toàn bộ dữ liệu cá nhân ra tệp và mở hộp thoại chia sẻ/lưu tệp hệ thống.
 */
export async function exportBackupFile(): Promise<{ fileName: string }> {
  const payload = await buildBackupPayload();
  const dateCompact = getLocalDateKey().replace(/-/g, "");
  const fileName = `trung-tin-sao-luu-${dateCompact}.json`;

  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(JSON.stringify(payload, null, 2));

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

/**
 * Mở trình chọn tệp của thiết bị để đọc và kiểm tra bản sao lưu trước khi khôi phục.
 */
export async function pickBackupFile(): Promise<{
  fileName: string;
  payload: BackupPayload;
} | null> {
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
