import { getBookMeta, getBookName } from "../constants/book-index";
import { getNewlyUnlockedArmorTier } from "../constants/streak-tiers";
import { getUserDb } from "../db/user-db";
import {
  DailyReadingStat,
  GraceDayEntry,
  GraceShieldStatus,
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

export const GRACE_SHIELD_COOLDOWN_DAYS = 14;
export const GRACE_SHIELD_MIN_STREAK = 3;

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

interface GraceDayRow {
  id: string;
  grace_date: string;
  reason: string;
  created_at: string;
  updated_at: string;
  deleted_at?: string | null;
}

const DAY_MS = 86_400_000;

function parseDateKeyUTC(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
}

/**
 * Tính toán Streak hoàn toàn quyết định (deterministic) từ tập ngày đã đọc (YYYY-MM-DD)
 * và tập ngày được Khiên Ân Điển bảo vệ (graceDates).
 * - Ngày Khiên Ân Điển nối cầu để không đứt chuỗi `currentStreak`, nhưng KHÔNG cộng ảo vào `totalReadDays`.
 */
export function computeStreakFromReadDates(
  readDates: string[],
  now: Date = new Date(),
  graceDates: string[] = []
): Streak {
  const uniqueRead = Array.from(
    new Set(readDates.filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(d)))
  ).sort();

  if (uniqueRead.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      totalReadDays: 0,
      lastReadDate: null,
      todayReadCompleted: false,
    };
  }

  const readSet = new Set(uniqueRead);
  const validGrace = Array.from(
    new Set(
      graceDates.filter(
        (d) => /^\d{4}-\d{2}-\d{2}$/.test(d) && !readSet.has(d)
      )
    )
  );
  const combinedSorted = Array.from(
    new Set([...uniqueRead, ...validGrace])
  ).sort();

  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getLocalDateKeyOffset(-1, now);

  // Tính kỷ lục chuỗi dài nhất (đếm số ngày đọc thật trong mỗi dải liên tục có cầu grace)
  let longest = 0;
  let runReadCount = readSet.has(combinedSorted[0]) ? 1 : 0;
  if (runReadCount > longest) longest = runReadCount;

  for (let i = 1; i < combinedSorted.length; i += 1) {
    const diff =
      parseDateKeyUTC(combinedSorted[i]) -
      parseDateKeyUTC(combinedSorted[i - 1]);
    if (diff === DAY_MS) {
      if (readSet.has(combinedSorted[i])) {
        runReadCount += 1;
        if (runReadCount > longest) longest = runReadCount;
      }
    } else {
      runReadCount = readSet.has(combinedSorted[i]) ? 1 : 0;
      if (runReadCount > longest) longest = runReadCount;
    }
  }

  const lastReadDate = uniqueRead[uniqueRead.length - 1];
  const lastActiveDate = combinedSorted[combinedSorted.length - 1];
  const todayReadCompleted = lastReadDate === todayKey;
  const isAlive =
    todayReadCompleted ||
    lastReadDate === yesterdayKey ||
    lastActiveDate === yesterdayKey ||
    lastActiveDate === todayKey;

  let currentStreak = 0;
  if (isAlive) {
    // Bắt đầu từ ngày hoạt động cuối cùng <= todayKey
    let idx = combinedSorted.length - 1;
    while (idx >= 0 && combinedSorted[idx] > todayKey) {
      idx -= 1;
    }
    if (
      idx >= 0 &&
      (combinedSorted[idx] === todayKey ||
        combinedSorted[idx] === yesterdayKey)
    ) {
      if (readSet.has(combinedSorted[idx])) currentStreak = 1;
      for (let i = idx; i > 0; i -= 1) {
        const diff =
          parseDateKeyUTC(combinedSorted[i]) -
          parseDateKeyUTC(combinedSorted[i - 1]);
        if (diff === DAY_MS) {
          if (readSet.has(combinedSorted[i - 1])) {
            currentStreak += 1;
          }
        } else {
          break;
        }
      }
    }
  }

  return {
    currentStreak,
    longestStreak: Math.max(longest, currentStreak),
    totalReadDays: uniqueRead.length,
    lastReadDate,
    todayReadCompleted,
  };
}

export async function getGraceDays(): Promise<GraceDayEntry[]> {
  const db = await getUserDb();
  const rows = await db.getAllAsync<GraceDayRow>(
    `SELECT id, grace_date, reason, created_at, updated_at
     FROM grace_days
     WHERE deleted_at IS NULL
     ORDER BY grace_date DESC`
  );
  return rows.map((r) => ({
    id: r.id,
    graceDate: r.grace_date,
    reason: r.reason,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
  }));
}

export async function getGraceShieldStatus(
  enabled: boolean,
  now: Date = new Date()
): Promise<GraceShieldStatus> {
  const days = await getGraceDays();
  const lastUsedDate = days[0]?.graceDate ?? null;

  if (!lastUsedDate) {
    return {
      enabled,
      available: enabled,
      cooldownDaysRemaining: 0,
      lastUsedDate: null,
      totalUsed: 0,
    };
  }

  const todayMs = parseDateKeyUTC(getLocalDateKey(now));
  const lastMs = parseDateKeyUTC(lastUsedDate);
  const daysSince = Math.max(0, Math.floor((todayMs - lastMs) / DAY_MS));
  const remaining = Math.max(0, GRACE_SHIELD_COOLDOWN_DAYS - daysSince);

  return {
    enabled,
    available: enabled && remaining === 0,
    cooldownDaysRemaining: remaining,
    lastUsedDate,
    totalUsed: days.length,
  };
}

/**
 * Kiểm tra & tự động kích hoạt Khiên Ân Điển nếu người dùng lỡ đúng 1 ngày hôm qua
 * khi đang có chuỗi >= 3 ngày và khiên đã hết thời gian hồi 14 ngày.
 */
export async function evaluateAndApplyGraceShield(
  enabled: boolean,
  now: Date = new Date()
): Promise<{
  applied: boolean;
  protectedDate: string | null;
  streak: Streak;
}> {
  const db = await getUserDb();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getLocalDateKeyOffset(-1, now);
  const twoDaysAgoKey = getLocalDateKeyOffset(-2, now);

  const [readRows, graceEntries, shieldStatus] = await Promise.all([
    db.getAllAsync<{ read_date: string }>(
      `SELECT DISTINCT read_date FROM reading_history WHERE deleted_at IS NULL ORDER BY read_date ASC`
    ),
    getGraceDays(),
    getGraceShieldStatus(enabled, now),
  ]);

  const readDates = readRows.map((r) => r.read_date);
  const graceDates = graceEntries.map((g) => g.graceDate);
  const readSet = new Set(readDates);
  const graceSet = new Set(graceDates);

  // Chỉ kích hoạt khi: đã bật khiên, khiên sẵn sàng, hôm qua chưa đọc & chưa có khiên, và 2 ngày trước có đọc
  if (
    enabled &&
    shieldStatus.available &&
    !readSet.has(yesterdayKey) &&
    !graceSet.has(yesterdayKey) &&
    readSet.has(twoDaysAgoKey) &&
    !readSet.has(todayKey)
  ) {
    // Kiểm tra chuỗi tính tới 2 ngày trước có đạt tối thiểu 3 ngày hay không
    const refDate = new Date(
      now.getFullYear(),
      now.getMonth(),
      now.getDate() - 2
    );
    const priorStreak = computeStreakFromReadDates(
      readDates,
      refDate,
      graceDates
    );

    if (priorStreak.currentStreak >= GRACE_SHIELD_MIN_STREAK) {
      const nowIso = now.toISOString();
      await db.runAsync(
        `INSERT OR IGNORE INTO grace_days (id, grace_date, reason, created_at, updated_at, deleted_at)
         VALUES (?, ?, 'auto_shield', ?, ?, NULL)`,
        generateLocalId("grace"),
        yesterdayKey,
        nowIso,
        nowIso
      );

      const updatedStreak = await recalculateStreakFromHistory(now);
      return {
        applied: true,
        protectedDate: yesterdayKey,
        streak: updatedStreak,
      };
    }
  }

  const currentStreak = await getStreak(now);
  return {
    applied: false,
    protectedDate: null,
    streak: currentStreak,
  };
}

function mapStreak(
  row: StreakRow | null,
  todayKey: string,
  yesterdayKey: string,
  hasYesterdayGrace: boolean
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
  const isAlive =
    isToday || row.last_read_date === yesterdayKey || hasYesterdayGrace;

  return {
    currentStreak: isAlive ? row.current_streak : 0,
    longestStreak: row.longest_streak,
    totalReadDays: row.total_read_days,
    lastReadDate: row.last_read_date,
    todayReadCompleted: isToday && row.today_read_completed === 1,
  };
}

/**
 * Lấy trạng thái chuỗi ngày đọc theo giờ địa phương thiết bị (có xét Khiên Ân Điển).
 */
export async function getStreak(now: Date = new Date()): Promise<Streak> {
  const db = await getUserDb();
  const todayKey = getLocalDateKey(now);
  const yesterdayKey = getLocalDateKeyOffset(-1, now);

  const [row, graceYesterday] = await Promise.all([
    db.getFirstAsync<StreakRow>(
      "SELECT current_streak, longest_streak, total_read_days, last_read_date, today_read_completed FROM streak WHERE id = 1"
    ),
    db.getFirstAsync<{ id: string }>(
      "SELECT id FROM grace_days WHERE deleted_at IS NULL AND grace_date = ? LIMIT 1",
      yesterdayKey
    ),
  ]);

  if (row && row.last_read_date !== todayKey && row.today_read_completed === 1) {
    await db.runAsync(
      "UPDATE streak SET today_read_completed = 0 WHERE id = 1"
    );
    row.today_read_completed = 0;
  }

  return mapStreak(row, todayKey, yesterdayKey, Boolean(graceYesterday));
}

/**
 * Tính lại và đồng bộ bảng `streak` từ toàn bộ `reading_history` + `grace_days` hợp lệ.
 */
export async function recalculateStreakFromHistory(
  now: Date = new Date(),
  preservedLongest = 0
): Promise<Streak> {
  const db = await getUserDb();
  const [readRows, graceEntries] = await Promise.all([
    db.getAllAsync<{ read_date: string }>(
      `SELECT DISTINCT read_date
       FROM reading_history
       WHERE deleted_at IS NULL
       ORDER BY read_date ASC`
    ),
    getGraceDays(),
  ]);

  const computed = computeStreakFromReadDates(
    readRows.map((r) => r.read_date),
    now,
    graceEntries.map((g) => g.graceDate)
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
 * thông tin chi tiết để kích hoạt modal chúc mừng, Khí giới và chúc mừng đọc trọn sách.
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
  const bookMeta = getBookMeta(bookId);

  // Kiểm tra trước đó sách này đã đọc bao nhiêu chương khác nhau (để phát hiện khoảnh khắc đọc xong trọn sách!)
  const priorBookChaptersRow = await db.getFirstAsync<{ total: number }>(
    `SELECT COUNT(DISTINCT chapter) AS total
     FROM reading_history
     WHERE deleted_at IS NULL AND book_id = ?`,
    bookId
  );
  const priorDistinctChapters = priorBookChaptersRow?.total ?? 0;

  const existingToday = await db.getFirstAsync<{ id: string }>(
    `SELECT id FROM reading_history
     WHERE deleted_at IS NULL AND read_date = ? AND book_id = ? AND chapter = ?
     LIMIT 1`,
    todayKey,
    bookId,
    chapter
  );

  let didRecordNewChapter = false;
  let completedBookName: string | null = null;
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

    if (bookMeta && priorDistinctChapters < bookMeta.totalChapters) {
      const afterBookRow = await db.getFirstAsync<{ total: number }>(
        `SELECT COUNT(DISTINCT chapter) AS total
         FROM reading_history
         WHERE deleted_at IS NULL AND book_id = ?`,
        bookId
      );
      if ((afterBookRow?.total ?? 0) >= bookMeta.totalChapters) {
        completedBookName = bookName;
      }
    }
  }

  const [row, graceYesterday] = await Promise.all([
    db.getFirstAsync<StreakRow>(
      "SELECT current_streak, longest_streak, total_read_days, last_read_date, today_read_completed FROM streak WHERE id = 1"
    ),
    db.getFirstAsync<{ id: string }>(
      "SELECT id FROM grace_days WHERE deleted_at IS NULL AND grace_date = ? LIMIT 1",
      yesterdayKey
    ),
  ]);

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
      completedBookName,
    };
  }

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
      completedBookName,
    };
  }

  const isConsecutive =
    row.last_read_date === yesterdayKey || Boolean(graceYesterday);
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
    completedBookName,
  };
}

export async function recordReadingSession(
  bookId: string,
  chapter: number,
  now: Date = new Date()
): Promise<Streak> {
  const result = await recordReadingSessionWithOutcome(bookId, chapter, now);
  return result.streak;
}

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
