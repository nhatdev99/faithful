import {
  BOOK_INDEX,
  getBookMeta,
  getBookName,
  getBooksByTestament,
  getNextChapterPosition,
  getPrevChapterPosition,
} from "../constants/book-index";
import { getContentDb } from "../db/content-db";
import { BookMeta, Chapter, Section, Verse } from "../types";

interface SectionRow {
  id: number;
  section_order: number;
  title: string | null;
}

interface VerseRow {
  section_id: number;
  verse: number;
  text: string;
}

const MAX_CACHE_ENTRIES = 20;
const chapterCache = new Map<string, Chapter>();

function cacheKey(bookId: string, chapter: number): string {
  return `${bookId}:${chapter}`;
}

export function clearBibleCache(): void {
  chapterCache.clear();
}

export function getBooks(): BookMeta[] {
  return BOOK_INDEX;
}

export {
  getBookMeta,
  getBookName,
  getBooksByTestament,
  getNextChapterPosition,
  getPrevChapterPosition,
};

/**
 * Đọc toàn bộ 1 chương (bao gồm các phân đoạn và danh sách câu) từ bible_content.db.
 */
export async function getChapter(
  bookId: string,
  chapterNum: number
): Promise<Chapter | null> {
  const meta = getBookMeta(bookId);
  if (!meta || chapterNum < 1 || chapterNum > meta.totalChapters) {
    return null;
  }

  const key = cacheKey(bookId, chapterNum);
  const cached = chapterCache.get(key);
  if (cached) return cached;

  const db = await getContentDb();

  const [sectionRows, verseRows] = await Promise.all([
    db.getAllAsync<SectionRow>(
      `SELECT id, section_order, title
       FROM sections
       WHERE book_id = ? AND chapter = ?
       ORDER BY section_order ASC`,
      bookId,
      chapterNum
    ),
    db.getAllAsync<VerseRow>(
      `SELECT section_id, verse, text
       FROM verses
       WHERE book_id = ? AND chapter = ?
       ORDER BY verse ASC`,
      bookId,
      chapterNum
    ),
  ]);

  if (sectionRows.length === 0 && verseRows.length === 0) {
    return null;
  }

  const versesBySection = new Map<number, Verse[]>();
  for (const row of verseRows) {
    const list = versesBySection.get(row.section_id) ?? [];
    list.push({ verse: row.verse, text: row.text });
    versesBySection.set(row.section_id, list);
  }

  const sections: Section[] = sectionRows
    .map((sec) => ({
      id: sec.id,
      title: sec.title,
      verses: versesBySection.get(sec.id) ?? [],
    }))
    .filter((sec) => sec.verses.length > 0);

  const chapter: Chapter = {
    bookId,
    bookName: meta.bookName,
    chapter: chapterNum,
    sections,
  };

  if (chapterCache.size >= MAX_CACHE_ENTRIES) {
    const firstKey = chapterCache.keys().next().value;
    if (firstKey) chapterCache.delete(firstKey);
  }
  chapterCache.set(key, chapter);

  return chapter;
}

/**
 * Lấy 1 câu hoặc 1 khoảng câu (vd Giăng 3:16–18) từ bible_content.db.
 */
export async function getVersesRange(
  bookId: string,
  chapterNum: number,
  startVerse: number,
  endVerse?: number
): Promise<Verse[]> {
  const db = await getContentDb();
  const upper = endVerse && endVerse >= startVerse ? endVerse : startVerse;

  const rows = await db.getAllAsync<{ verse: number; text: string }>(
    `SELECT verse, text
     FROM verses
     WHERE book_id = ? AND chapter = ? AND verse >= ? AND verse <= ?
     ORDER BY verse ASC`,
    bookId,
    chapterNum,
    startVerse,
    upper
  );

  return rows.map((r) => ({ verse: r.verse, text: r.text }));
}

export async function getVerse(
  bookId: string,
  chapterNum: number,
  verseNum: number
): Promise<Verse | null> {
  const rows = await getVersesRange(bookId, chapterNum, verseNum, verseNum);
  return rows[0] ?? null;
}

export async function getVerseCountInChapter(
  bookId: string,
  chapterNum: number
): Promise<number> {
  const db = await getContentDb();
  const row = await db.getFirstAsync<{ max_verse: number | null }>(
    `SELECT MAX(verse) AS max_verse
     FROM verses
     WHERE book_id = ? AND chapter = ?`,
    bookId,
    chapterNum
  );
  return row?.max_verse ?? 1;
}
