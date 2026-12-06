import { getBookName } from "../constants/book-index";
import { getNewlyUnlockedArmorTier } from "../constants/streak-tiers";
import { getUserDb } from "../db/user-db";
import {
  DailyReadingStat,
  ReadingHistoryEntry,
  RecordReadingResult,
  Streak,
} from "../types";
import {
  getLocalDateKey,
  getLocalDateKeyOffset,
  WEEK_LABELS_VI,
} from "../utils/date-format";
import { generateLocalId } from "../utils/id";

interface StreakRow {
  current_streak: number;
  longest_streak: number;
  total_read_days: number;
  last_read_date: string | null;
  today_read_completed: number;
}

interface HistoryRow {
  id: string;
  book_id: string;
  book_name: string;
  chapter: number;
  read_date: string;
  timestamp: string;
  updated_at?: string | null;
  deleted_at?: string | null;
}

function parseDateKeyUTC(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
}

/**
 * Tính toán Streak hoàn toàn quyết định (deterministic) từ tập ngày đã đọc (YYYY-MM-DD).
 * Đảm bảo khi khôi phục hoặc đồng bộ nhiều thiết bị trong tương lai, chuỗi ngày không bao giờ sai lệch.
 */
export function computeStreakFromReadDates(
  readDates: string[],
  now: Date = new Date()
): Streak {
  const uniqueSorted = Array.from(
    new Set(readDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))
  ).sort();

  if (uniqueSorted.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalReadDays: 0,
      lastReadDate: null,
      todayReadCompleted: false,
    };
  }

  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getLocalDateKeyOffset(-1, now);
  const DAY_MS = 86_400_000;

  let longest = 1;
  let running = 1;
  for (let i = 1; i < uniqueSorted.length; i += 1) {
    const diff =
      parseDateKeyUTC(uniqueSorted[i]) - parseDateKeyUTC(uniqueSorted[i - 1]);
    if (diff === DAY_MS) {
      running += 1;
      if (running > longest) longest = running;
    } else {
      running = 1;
    }
  }

  const lastReadDate = uniqueSorted[uniqueSorted.length - 1];
  const todayReadCompleted = lastReadDate === todayKey;
  const isAlive = todayReadCompleted || lastReadDate === yesterdayKey;

  let currentStreak = 0;
  if (isAlive) {
    currentStreak = 1;
    for (let i = uniqueSorted.length - 1; i > 0; i -= 1) {
      const diff =
        parseDateKeyUTC(uniqueSorted[i]) - parseDateKeyUTC(uniqueSorted[i - 1]);
      if (diff === DAY_MS) {
        currentStreak += 1;
      } else {
        break;
      }
    }
  }

  return {
    currentStreak,
    longestStreak: longest,
    totalReadDays: uniqueSorted.length,
    lastReadDate,
    todayReadCompleted,
  };
}

function mapStreak(
  row: StreakRow | null,
  todayKey: string,
  yesterdayKey: string
): Streak {
  if (!row) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalReadDays: 0,
      lastReadDate: null,
      todayReadCompleted: false,
    };
  }

  const isToday = row.last_read_date === todayKey;
  const isAlive = isToday || row.last_read_date === yesterdayKey;

  return {
    currentStreak: isAlive ? row.current_streak : 0,
    longestStreak: row.longest_streak,
    totalReadDays: row.total_read_days,
    lastReadDate: row.last_read_date,
    todayReadCompleted: isToday && row.today_read_completed === 1,
  };
}

/**
 * Lấy trạng thái chuỗi ngày đọc theo giờ địa phương thiết bị.
 */
export async function getStreak(now: Date = new Date()): Promise<Streak> {
  const db = await getUserDb();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getLocalDateKeyOffset(-1, now);

  const row = await db.getFirstAsync<StreakRow>(
    "SELECT current_streak, longest_streak, total_read_days, last_read_date, today_read_completed FROM streak WHERE id = 1"
  );

  // Nếu đã sang ngày mới mà cờ today_read_completed còn bật, tự cập nhật về 0
  if (row && row.last_read_date !== todayKey && row.today_read_completed === 1) {
    await db.runAsync(
      "UPDATE streak SET today_read_completed = 0 WHERE id = 1"
    );
    row.today_read_completed = 0;
  }

  return mapStreak(row, todayKey, yesterdayKey);
}

/**
 * Tính lại và đồng bộ bảng `streak` từ toàn bộ `reading_history` hợp lệ (dùng sau khôi phục / sync).
 */
export async function recalculateStreakFromHistory(
  now: Date = new Date(),
  preservedLongest = 0
): Promise<Streak> {
  const db = await getUserDb();
  const rows = await db.getAllAsync<{ read_date: string }>(
    `SELECT DISTINCT read_date
     FROM reading_history
     WHERE deleted_at IS NULL
     ORDER BY read_date ASC`
  );

  const computed = computeStreakFromReadDates(
    rows.map((r) => r.read_date),
    now
  );
  const finalStreak: Streak = {
    ...computed,
    longestStreak: Math.max(computed.longestStreak, preservedLongest),
  };

  await db.runAsync(
    `INSERT INTO streak (id, current_streak, longest_streak, total_read_days, last_read_date, today_read_completed)
     VALUES (1, ?, ?, ?, ?, ?)
     ON CONFLICT(id) DO UPDATE SET
       current_streak = excluded.current_streak,
       longest_streak = excluded.longest_streak,
       total_read_days = excluded.total_read_days,
       last_read_date = excluded.last_read_date,
       today_read_completed = excluded.today_read_completed`,
    finalStreak.currentStreak,
    finalStreak.longestStreak,
    finalStreak.totalReadDays,
    finalStreak.lastReadDate,
    finalStreak.todayReadCompleted ? 1 : 0
  );

  return finalStreak;
}

/**
 * Ghi nhận một phiên đọc hợp lệ (đọc >= 30 giây hoặc chuyển chương) và trả về
 * thông tin chi tiết để kích hoạt modal chúc mừng & mở khóa Khí giới (tối đa 1 lần/ngày).
 */
export async function recordReadingSessionWithOutcome(
  bookId: string,
  chapter: number,
  now: Date = new Date()
): Promise<RecordReadingResult> {
  const db = await getUserDb();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getLocalDateKeyOffset(-1, now);
  const nowIso = now.toISOString();
  const bookName = getBookName(bookId);

  // Ghi lịch sử đọc (tránh ghi trùng cùng sách & chương trong cùng ngày)
  const existingToday = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM reading_history
     WHERE deleted_at IS NULL AND read_date = ? AND book_id = ? AND chapter = ?
     LIMIT 1`,
    todayKey,
    bookId,
    chapter
  );

  let didRecordNewChapter = false;
  if (!existingToday) {
    await db.runAsync(
      `INSERT INTO reading_history (id, book_id, book_name, chapter, read_date, timestamp, updated_at, deleted_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, NULL)`,
      generateLocalId("hist"),
      bookId,
      bookName,
      chapter,
      todayKey,
      nowIso,
      nowIso
    );
    didRecordNewChapter = true;
  }

  const row = await db.getFirstAsync<StreakRow>(
    "SELECT current_streak, longest_streak, total_read_days, last_read_date, today_read_completed FROM streak WHERE id = 1"
  );

  if (!row) {
    await db.runAsync(
      `INSERT INTO streak (id, current_streak, longest_streak, total_read_days, last_read_date, today_read_completed)
       VALUES (1, 1, 1, 1, ?, 1)`,
      todayKey
    );
    const streak: Streak = {
      currentStreak: 1,
      longestStreak: 1,
      totalReadDays: 1,
      lastReadDate: todayKey,
      todayReadCompleted: true,
    };
    return {
      streak,
      didIncrementToday: true,
      didRecordNewChapter,
      previousStreak: 0,
      isNewRecord: true,
      unlockedTier: getNewlyUnlockedArmorTier(0, 1),
    };
  }

  // Hôm nay đã tính rồi → giữ nguyên chuỗi ngày, không bật lại modal chúc mừng
  if (row.last_read_date === todayKey) {
    if (row.today_read_completed !== 1) {
      await db.runAsync(
        "UPDATE streak SET today_read_completed = 1 WHERE id = 1"
      );
    }
    return {
      streak: {
        currentStreak: row.current_streak,
        longestStreak: row.longest_streak,
        totalReadDays: row.total_read_days,
        lastReadDate: todayKey,
        todayReadCompleted: true,
      },
      didIncrementToday: false,
      didRecordNewChapter,
      previousStreak: row.current_streak,
      isNewRecord: false,
      unlockedTier: null,
    };
  }

  const isConsecutive = row.last_read_date === yesterdayKey;
  const previousStreak = isConsecutive ? row.current_streak : 0;
  const nextStreak = previousStreak + 1;
  const isNewRecord = nextStreak > row.longest_streak;
  const nextLongest = Math.max(row.longest_streak, nextStreak);
  const nextTotalDays = row.total_read_days + 1;

  await db.runAsync(
    `UPDATE streak
     SET current_streak = ?,
         longest_streak = ?,
         total_read_days = ?,
         last_read_date = ?,
         today_read_completed = 1
     WHERE id = 1`,
    nextStreak,
    nextLongest,
    nextTotalDays,
    todayKey
  );

  return {
    streak: {
      currentStreak: nextStreak,
      longestStreak: nextLongest,
      totalReadDays: nextTotalDays,
      lastReadDate: todayKey,
      todayReadCompleted: true,
    },
    didIncrementToday: true,
    didRecordNewChapter,
    previousStreak,
    isNewRecord,
    unlockedTier: getNewlyUnlockedArmorTier(previousStreak, nextStreak),
  };
}

/**
 * Ghi nhận một phiên đọc hợp lệ và trả về trạng thái Streak.
 */
export async function recordReadingSession(
  bookId: string,
  chapter: number,
  now: Date = new Date()
): Promise<Streak> {
  const result = await recordReadingSessionWithOutcome(bookId, chapter, now);
  return result.streak;
}

/**
 * Thống kê số chương đọc trong 7 ngày gần nhất cho biểu đồ tại Trang cá nhân.
 */
export async function getLast7DaysStats(
  now: Date = new Date()
): Promise<DailyReadingStat[]> {
  const db = await getUserDb();
  const startKey = getLocalDateKeyOffset(-6, now);

  const rows = await db.getAllAsync<{ read_date: string; count: number }>(
    `SELECT read_date, COUNT(*) AS count
     FROM reading_history
     WHERE deleted_at IS NULL AND read_date >= ?
     GROUP BY read_date`,
    startKey
  );

  const countByDate = new Map<string, number>();
  for (const row of rows) {
    countByDate.set(row.read_date, Number(row.count));
  }

  const stats: DailyReadingStat[] = [];
  for (let offset = -6; offset <= 0; offset += 1) {
    const targetDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() + offset
    );
    const dateKey = getLocalDateKey(targetDate);
    const isToday = offset === 0;
    const label = isToday ? "Nay" : WEEK_LABELS_VI[targetDate.getDay()];

    stats.push({
      dateKey,
      label,
      chaptersCount: countByDate.get(dateKey) ?? 0,
      isToday,
    });
  }

  return stats;
}

/**
 * Đếm số chương Kinh Thánh khác nhau đã đọc (trên tổng 1.189 chương).
 */
export async function getUniqueChaptersReadCount(): Promise<number> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(*) AS total FROM (
       SELECT DISTINCT book_id, chapter
       FROM reading_history
       WHERE deleted_at IS NULL
     )`
  );
  return row?.total ?? 0;
}

/**
 * Lấy lịch sử đọc. Truyền `limit` để giới hạn, hoặc bỏ trống để lấy toàn bộ (dùng cho sao lưu/đồng bộ).
 */
export async function getReadingHistory(
  limit?: number
): Promise<ReadingHistoryEntry[]> {
  const db = await getUserDb();
  const rows =
    limit !== undefined
      ? await db.getAllAsync<HistoryRow>(
          `SELECT id, book_id, book_name, chapter, read_date, timestamp, updated_at
           FROM reading_history
           WHERE deleted_at IS NULL
           ORDER BY timestamp DESC
           LIMIT ?`,
          limit
        )
      : await db.getAllAsync<HistoryRow>(
          `SELECT id, book_id, book_name, chapter, read_date, timestamp, updated_at
           FROM reading_history
           WHERE deleted_at IS NULL
           ORDER BY timestamp DESC`
        );

  return rows.map((r) => ({
    id: r.id,
    bookId: r.book_id,
    bookName: r.book_name,
    chapter: r.chapter,
    readDate: r.read_date,
    timestamp: r.timestamp,
    updatedAt: r.updated_at ?? r.timestamp,
  }));
}
