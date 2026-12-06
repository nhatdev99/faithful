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
}

function mapStreak(row: StreakRow | null, todayKey: string, yesterdayKey: string): Streak {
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
     WHERE read_date = ? AND book_id = ? AND chapter = ?
     LIMIT 1`,
    todayKey,
    bookId,
    chapter
  );

  if (!existingToday) {
    await db.runAsync(
      `INSERT INTO reading_history (id, book_id, book_name, chapter, read_date, timestamp)
       VALUES (?, ?, ?, ?, ?, ?)`,
      generateLocalId("hist"),
      bookId,
      bookName,
      chapter,
      todayKey,
      nowIso
    );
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
      previousStreak: 0,
      isNewRecord: true,
      unlockedTier: getNewlyUnlockedArmorTier(0, 1),
    };
  }

  // Hôm nay đã tính rồi → giữ nguyên chuỗi ngày, không bật lại modal chúc mừng
  if (row.last_read_date === todayKey) {
    if (row.today_read_completed !== 1) {
      await db.runAsync("UPDATE streak SET today_read_completed = 1 WHERE id = 1");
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
     WHERE read_date >= ?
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
       SELECT DISTINCT book_id, chapter FROM reading_history
     )`
  );
  return row?.total ?? 0;
}

export async function getReadingHistory(limit = 50): Promise<ReadingHistoryEntry[]> {
  const db = await getUserDb();
  const rows = await db.getAllAsync<HistoryRow>(
    `SELECT id, book_id, book_name, chapter, read_date, timestamp
     FROM reading_history
     ORDER BY timestamp DESC
     LIMIT ?`,
    limit
  );

  return rows.map((r) => ({
    id: r.id,
    bookId: r.book_id,
    bookName: r.book_name,
    chapter: r.chapter,
    readDate: r.read_date,
    timestamp: r.timestamp,
  }));
}
