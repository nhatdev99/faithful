import { BOOK_INDEX, getBookName } from "../constants/book-index";
import { DEVOTION_MOODS } from "../constants/mood-scriptures";
import { getUserDb } from "../db/user-db";
import {
  BookReadingProgress,
  DailyDiarySnapshot,
  DevotionCheckin,
  DevotionMoodId,
  FaithfulMemory,
  HeatmapDayCell,
  Highlight,
  HighlightColorId,
  Note,
  ReadingHistoryEntry,
  Sermon,
} from "../types";
import { getLocalDateKey, getLocalDateKeyOffset } from "../utils/date-format";
import { generateLocalId } from "../utils/id";
import { formatBibleReference } from "../utils/reference-formatter";
import { htmlToPlainText } from "../utils/sermon-content";
import { getAllHighlights } from "./highlight-service";
import { getNotes } from "./note-service";
import { getSermons } from "./sermon-service";
import { getGraceDays, getReadingHistory } from "./streak-service";

interface CheckinRow {
  id: string;
  checkin_date: string;
  mood: string;
  gratitude_text: string;
  verse_book_id: string | null;
  verse_chapter: number | null;
  verse_number: number | null;
  verse_text: string | null;
  created_at: string;
  updated_at: string;
}

const VALID_MOODS = new Set<DevotionMoodId>([
  "peaceful",
  "grateful",
  "tired",
  "anxious",
  "seeking",
]);

function normalizeMood(raw: string): DevotionMoodId {
  return VALID_MOODS.has(raw as DevotionMoodId)
    ? (raw as DevotionMoodId)
    : "peaceful";
}

function mapCheckinRow(row: CheckinRow): DevotionCheckin {
  return {
    id: row.id,
    checkinDate: row.checkin_date,
    mood: normalizeMood(row.mood),
    gratitudeText: row.gratitude_text ?? "",
    verseBookId: row.verse_book_id,
    verseChapter: row.verse_chapter,
    verseNumber: row.verse_number,
    verseText: row.verse_text,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

function isoToLocalDateKey(iso: string | undefined | null): string | null {
  if (!iso) return null;
  if (/^\d{4}-\d{2}-\d{2}$/.test(iso)) return iso;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return null;
  return getLocalDateKey(d);
}

function parseDateKeyUTC(key: string): number {
  const [y, m, d] = key.split("-").map(Number);
  return Date.UTC(y || 1970, (m || 1) - 1, d || 1);
}

const DAY_MS = 86_400_000;

export async function getAllDevotionCheckins(): Promise<DevotionCheckin[]> {
  const db = await getUserDb();
  const rows = await db.getAllAsync<CheckinRow>(
    `SELECT id, checkin_date, mood, gratitude_text, verse_book_id, verse_chapter, verse_number, verse_text, created_at, updated_at
     FROM devotion_checkins
     WHERE deleted_at IS NULL
     ORDER BY checkin_date DESC`
  );
  return rows.map(mapCheckinRow);
}

export async function getTodayCheckin(
  now: Date = new Date()
): Promise<DevotionCheckin | null> {
  const db = await getUserDb();
  const todayKey = getLocalDateKey(now);
  const row = await db.getFirstAsync<CheckinRow>(
    `SELECT id, checkin_date, mood, gratitude_text, verse_book_id, verse_chapter, verse_number, verse_text, created_at, updated_at
     FROM devotion_checkins
     WHERE deleted_at IS NULL AND checkin_date = ?
     LIMIT 1`,
    todayKey
  );
  return row ? mapCheckinRow(row) : null;
}

export async function upsertTodayCheckin(
  input: {
    mood: DevotionMoodId;
    gratitudeText: string;
    verseBookId?: string | null;
    verseChapter?: number | null;
    verseNumber?: number | null;
    verseText?: string | null;
  },
  now: Date = new Date()
): Promise<DevotionCheckin> {
  const db = await getUserDb();
  const todayKey = getLocalDateKey(now);
  const nowIso = now.toISOString();
  const trimmedText = input.gratitudeText.trim();

  const existing = await db.getFirstAsync<CheckinRow>(
    `SELECT id, checkin_date, mood, gratitude_text, verse_book_id, verse_chapter, verse_number, verse_text, created_at, updated_at
     FROM devotion_checkins
     WHERE checkin_date = ?
     LIMIT 1`,
    todayKey
  );

  if (existing) {
    await db.runAsync(
      `UPDATE devotion_checkins
       SET mood = ?,
           gratitude_text = ?,
           verse_book_id = ?,
           verse_chapter = ?,
           verse_number = ?,
           verse_text = ?,
           updated_at = ?,
           deleted_at = NULL
       WHERE id = ?`,
      input.mood,
      trimmedText,
      input.verseBookId ?? null,
      input.verseChapter ?? null,
      input.verseNumber ?? null,
      input.verseText ?? null,
      nowIso,
      existing.id
    );
    return {
      id: existing.id,
      checkinDate: todayKey,
      mood: input.mood,
      gratitudeText: trimmedText,
      verseBookId: input.verseBookId ?? null,
      verseChapter: input.verseChapter ?? null,
      verseNumber: input.verseNumber ?? null,
      verseText: input.verseText ?? null,
      createdAt: existing.created_at,
      updatedAt: nowIso,
    };
  }

  const id = generateLocalId("chk");
  await db.runAsync(
    `INSERT INTO devotion_checkins (
       id, checkin_date, mood, gratitude_text,
       verse_book_id, verse_chapter, verse_number, verse_text,
       created_at, updated_at, deleted_at
     )
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NULL)`,
    id,
    todayKey,
    input.mood,
    trimmedText,
    input.verseBookId ?? null,
    input.verseChapter ?? null,
    input.verseNumber ?? null,
    input.verseText ?? null,
    nowIso,
    nowIso
  );

  return {
    id,
    checkinDate: todayKey,
    mood: input.mood,
    gratitudeText: trimmedText,
    verseBookId: input.verseBookId ?? null,
    verseChapter: input.verseChapter ?? null,
    verseNumber: input.verseNumber ?? null,
    verseText: input.verseText ?? null,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
}

/**
 * Tổng hợp mật độ sinh hoạt thuộc linh theo từng ngày cho Lịch Nhiệt (Heatmap).
 */
export async function getHeatmapActivity(
  daysBack = 140,
  now: Date = new Date()
): Promise<HeatmapDayCell[]> {
  const [history, checkins, notes, highlights, sermons, graceDays] =
    await Promise.all([
      getReadingHistory(),
      getAllDevotionCheckins(),
      getNotes(),
      getAllHighlights(),
      getSermons(),
      getGraceDays(),
    ]);

  const chaptersByDay = new Map<string, number>();
  for (const h of history) {
    chaptersByDay.set(h.readDate, (chaptersByDay.get(h.readDate) ?? 0) + 1);
  }

  const checkinDays = new Set<string>(checkins.map((c) => c.checkinDate));
  const graceSet = new Set<string>(graceDays.map((g) => g.graceDate));

  const notesByDay = new Map<string, number>();
  for (const n of notes) {
    const key = isoToLocalDateKey(n.createdAt) ?? isoToLocalDateKey(n.updatedAt);
    if (key) notesByDay.set(key, (notesByDay.get(key) ?? 0) + 1);
  }

  const highlightsByDay = new Map<string, number>();
  for (const hl of highlights) {
    const key = isoToLocalDateKey(hl.createdAt);
    if (key) highlightsByDay.set(key, (highlightsByDay.get(key) ?? 0) + 1);
  }

  const sermonsByDay = new Map<string, number>();
  for (const s of sermons) {
    const key = isoToLocalDateKey(s.createdAt);
    if (key) sermonsByDay.set(key, (sermonsByDay.get(key) ?? 0) + 1);
  }

  const todayKey = getLocalDateKey(now);
  const cells: HeatmapDayCell[] = [];
  const totalDays = Math.max(7, daysBack);

  for (let offset = -(totalDays - 1); offset <= 0; offset += 1) {
    const dateKey = getLocalDateKeyOffset(offset, now);
    const chaptersCount = chaptersByDay.get(dateKey) ?? 0;
    const hasCheckin = checkinDays.has(dateKey);
    const notesCount = notesByDay.get(dateKey) ?? 0;
    const highlightsCount = highlightsByDay.get(dateKey) ?? 0;
    const sermonsCount = sermonsByDay.get(dateKey) ?? 0;
    const isGraceDay = graceSet.has(dateKey);

    const score =
      chaptersCount +
      (hasCheckin ? 1 : 0) +
      notesCount +
      sermonsCount +
      (highlightsCount > 0 ? 1 : 0);

    const level: 0 | 1 | 2 | 3 =
      score === 0 ? 0 : score === 1 ? 1 : score <= 3 ? 2 : 3;

    cells.push({
      dateKey,
      level,
      chaptersCount,
      hasCheckin,
      notesCount,
      highlightsCount,
      sermonsCount,
      isGraceDay,
      isToday: dateKey === todayKey,
    });
  }

  return cells;
}

/**
 * Gom toàn bộ dấu ấn thuộc linh của một ngày cụ thể (YYYY-MM-DD) thành Trang Nhật Ký Ngày.
 */
export async function getDailyDiarySnapshot(
  dateKey: string
): Promise<DailyDiarySnapshot> {
  const [history, checkins, notes, highlights, sermons, graceDays] =
    await Promise.all([
      getReadingHistory(),
      getAllDevotionCheckins(),
      getNotes(),
      getAllHighlights(),
      getSermons(),
      getGraceDays(),
    ]);

  const checkin = checkins.find((c) => c.checkinDate === dateKey) ?? null;
  const chaptersRead: ReadingHistoryEntry[] = history.filter(
    (h) => h.readDate === dateKey
  );
  const dayHighlights: Highlight[] = highlights.filter(
    (hl) => isoToLocalDateKey(hl.createdAt) === dateKey
  );
  const dayNotes: Note[] = notes.filter(
    (n) =>
      isoToLocalDateKey(n.createdAt) === dateKey ||
      isoToLocalDateKey(n.updatedAt) === dateKey
  );
  const daySermons: Sermon[] = sermons.filter(
    (s) =>
      isoToLocalDateKey(s.createdAt) === dateKey ||
      isoToLocalDateKey(s.updatedAt) === dateKey
  );
  const hasGraceShield = graceDays.some((g) => g.graceDate === dateKey);

  return {
    dateKey,
    checkin,
    chaptersRead,
    highlights: dayHighlights,
    notes: dayNotes,
    sermons: daySermons,
    hasGraceShield,
  };
}

/**
 * Tính toán bản đồ tiến độ chi tiết của trọn bộ 66 sách Kinh Thánh (1.189 chương).
 */
export async function getBookProgressList(): Promise<BookReadingProgress[]> {
  const history = await getReadingHistory();
  const chaptersByBook = new Map<string, Set<number>>();

  for (const entry of history) {
    let set = chaptersByBook.get(entry.bookId);
    if (!set) {
      set = new Set<number>();
      chaptersByBook.set(entry.bookId, set);
    }
    set.add(entry.chapter);
  }

  return BOOK_INDEX.map((book) => {
    const readSet = chaptersByBook.get(book.bookId) ?? new Set<number>();
    const readChapters = Array.from(readSet)
      .filter((ch) => ch >= 1 && ch <= book.totalChapters)
      .sort((a, b) => a - b);

    const completedCount = readChapters.length;
    const isCompleted = completedCount >= book.totalChapters;
    const percent = Math.min(
      100,
      Math.round((completedCount / book.totalChapters) * 100)
    );

    let nextUnreadChapter = 1;
    for (let ch = 1; ch <= book.totalChapters; ch += 1) {
      if (!readSet.has(ch)) {
        nextUnreadChapter = ch;
        break;
      }
    }

    return {
      bookId: book.bookId,
      bookName: book.bookName,
      shortName: book.shortName,
      testament: book.testament,
      order: book.order,
      totalChapters: book.totalChapters,
      readChapters,
      completedCount,
      percent,
      isCompleted,
      nextUnreadChapter,
    };
  });
}

function formatRelativeAgeLabel(daysAgo: number): string {
  if (daysAgo >= 355 && daysAgo <= 375) return "Ngày này năm xưa";
  if (daysAgo >= 376) {
    const years = Math.round(daysAgo / 365);
    return `${years} năm trước`;
  }
  if (daysAgo >= 84 && daysAgo <= 96) return "3 tháng trước";
  if (daysAgo >= 26 && daysAgo <= 35) return "1 tháng trước";
  if (daysAgo >= 6 && daysAgo <= 8) return "Tuần trước";
  return `${daysAgo} ngày trước`;
}

/**
 * Tìm một Ký ức Thành Tín đáng trân trọng từ nhật ký, ghi chú, câu đánh dấu hoặc bài giảng cũ.
 * Ưu tiên mốc 1 năm → 3 tháng → 1 tháng → 1 tuần → ký ức sâu sắc đầu tiên cách ít nhất 3 ngày.
 */
export async function getFaithfulMemory(
  now: Date = new Date()
): Promise<FaithfulMemory | null> {
  const [checkins, notes, highlights, sermons] = await Promise.all([
    getAllDevotionCheckins(),
    getNotes(),
    getAllHighlights(),
    getSermons(),
  ]);

  const todayMs = parseDateKeyUTC(getLocalDateKey(now));

  interface Candidate {
    memory: FaithfulMemory;
    daysAgo: number;
    richness: number; // check-in/note có chữ viết ưu tiên hơn highlight đơn thuần
  }

  const candidates: Candidate[] = [];

  for (const c of checkins) {
    const daysAgo = Math.floor((todayMs - parseDateKeyUTC(c.checkinDate)) / DAY_MS);
    if (daysAgo < 3) continue;
    const moodMeta = DEVOTION_MOODS[c.mood];
    const excerpt =
      c.gratitudeText.trim() ||
      (c.verseText ? `“${c.verseText}”` : `Tâm trạng hôm đó: ${moodMeta.label}`);
    const ref =
      c.verseBookId && c.verseChapter && c.verseNumber
        ? formatBibleReference(c.verseBookId, c.verseChapter, c.verseNumber)
        : null;
    candidates.push({
      daysAgo,
      richness: c.gratitudeText.trim().length > 0 ? 4 : 2,
      memory: {
        id: c.id,
        kind: "checkin",
        dateKey: c.checkinDate,
        relativeLabel: formatRelativeAgeLabel(daysAgo),
        title: `Bạn từng ghi khi thấy ${moodMeta.label.toLowerCase()}`,
        excerpt,
        reference: ref,
        bookId: c.verseBookId ?? null,
        chapter: c.verseChapter ?? null,
        verse: c.verseNumber ?? null,
      },
    });
  }

  for (const n of notes) {
    const dateKey = isoToLocalDateKey(n.createdAt);
    if (!dateKey) continue;
    const daysAgo = Math.floor((todayMs - parseDateKeyUTC(dateKey)) / DAY_MS);
    if (daysAgo < 3) continue;
    const cleanBody = n.content.replace(/[#>*_-]/g, "").trim();
    if (!cleanBody && !n.title.trim()) continue;
    candidates.push({
      daysAgo,
      richness: 3,
      memory: {
        id: n.id,
        kind: "note",
        dateKey,
        relativeLabel: formatRelativeAgeLabel(daysAgo),
        title: n.title.trim() || "Ghi chú suy ngẫm cũ",
        excerpt: cleanBody || n.title.trim(),
        reference: formatBibleReference(n.bookId, n.chapter, n.verse),
        bookId: n.bookId,
        chapter: n.chapter,
        verse: n.verse,
      },
    });
  }

  for (const s of sermons) {
    const dateKey = isoToLocalDateKey(s.createdAt);
    if (!dateKey) continue;
    const daysAgo = Math.floor((todayMs - parseDateKeyUTC(dateKey)) / DAY_MS);
    if (daysAgo < 3) continue;
    const cleanBody = htmlToPlainText(s.description || s.content);
    candidates.push({
      daysAgo,
      richness: 3,
      memory: {
        id: s.id,
        kind: "sermon",
        dateKey,
        relativeLabel: formatRelativeAgeLabel(daysAgo),
        title: s.title || "Bài giảng đã lưu",
        excerpt: cleanBody || s.title,
        reference: null,
      },
    });
  }

  for (const hl of highlights) {
    const dateKey = isoToLocalDateKey(hl.createdAt);
    if (!dateKey) continue;
    const daysAgo = Math.floor((todayMs - parseDateKeyUTC(dateKey)) / DAY_MS);
    if (daysAgo < 3) continue;
    candidates.push({
      daysAgo,
      richness: 1,
      memory: {
        id: hl.id,
        kind: "highlight",
        dateKey,
        relativeLabel: formatRelativeAgeLabel(daysAgo),
        title: `Câu Kinh Thánh bạn từng đánh dấu (${getBookName(hl.bookId)})`,
        excerpt: `“${hl.selectionText}”`,
        reference: formatBibleReference(hl.bookId, hl.chapter, hl.verse),
        bookId: hl.bookId,
        chapter: hl.chapter,
        verse: hl.verse,
      },
    });
  }

  if (candidates.length === 0) return null;

  // Chọn ứng viên ưu tiên đúng các mốc ký ức đẹp
  const milestoneWindows: [number, number][] = [
    [360, 370], // 1 năm
    [87, 93],   // 3 tháng
    [28, 33],   // 1 tháng
    [6, 8],     // 1 tuần
  ];

  for (const [minD, maxD] of milestoneWindows) {
    const matched = candidates
      .filter((c) => c.daysAgo >= minD && c.daysAgo <= maxD)
      .sort((a, b) => b.richness - a.richness);
    if (matched.length > 0) {
      return matched[0].memory;
    }
  }

  // Fallback: chọn kỷ niệm giàu cảm xúc nhất cách ít nhất 3 ngày (xoay nhẹ theo ngày)
  candidates.sort((a, b) => b.richness - a.richness || b.daysAgo - a.daysAgo);
  const topRich = candidates.filter((c) => c.richness === candidates[0].richness);
  const daySeed = now.getDate() + now.getMonth() * 31;
  return topRich[daySeed % topRich.length].memory;
}

export function isValidHighlightColor(c: string): c is HighlightColorId {
  return ["gold", "sage", "sky", "rose", "amber"].includes(c);
}
