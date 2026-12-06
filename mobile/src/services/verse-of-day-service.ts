import { BOOK_INDEX } from "../constants/book-index";
import { VerseOfDay } from "../types";
import { getLocalDateKey } from "../utils/date-format";
import { formatBibleReference } from "../utils/reference-formatter";
import { getChapter } from "./bible-service";

export const FALLBACK_VERSE_OF_DAY: VerseOfDay = {
  dateKey: "default",
  bookId: "thi",
  bookName: "Thi Thiên",
  chapter: 23,
  verse: 1,
  text: "Đức Giê-hô-va là Đấng chăn giữ tôi: tôi sẽ chẳng thiếu thốn gì.",
  reference: "Thi Thiên 23:1",
};

function toSeed(dateKey: string): number {
  return Number(dateKey.replace(/-/g, "")) || 20260101;
}

function mulberry32(seed: number): () => number {
  let state = seed;
  return () => {
    let t = (state += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Sinh Câu Gốc Trong Ngày hoàn toàn offline và cố định trong suốt một ngày
 * theo thuật toán mulberry32 từ bản web gốc.
 */
export async function getVerseOfDay(
  date: Date = new Date()
): Promise<VerseOfDay> {
  const dateKey = getLocalDateKey(date);
  const random = mulberry32(toSeed(dateKey));

  for (let attempt = 0; attempt < 20; attempt += 1) {
    const book = BOOK_INDEX[Math.floor(random() * BOOK_INDEX.length)];
    if (!book) continue;

    const chapterNum = Math.max(1, Math.ceil(random() * book.totalChapters));
    const chapter = await getChapter(book.bookId, chapterNum);
    if (!chapter) continue;

    const verses = chapter.sections.flatMap((section) => section.verses);
    if (verses.length === 0) continue;

    const picked = verses[Math.floor(random() * verses.length)];
    if (!picked?.text) continue;

    return {
      dateKey,
      bookId: book.bookId,
      bookName: book.bookName,
      chapter: chapterNum,
      verse: picked.verse,
      text: picked.text,
      reference: formatBibleReference(book.bookId, chapterNum, picked.verse),
    };
  }

  return {
    ...FALLBACK_VERSE_OF_DAY,
    dateKey,
  };
}
