/**
 * Bible Data Service
 * Cung cấp các hàm truy vấn dữ liệu Kinh Thánh
 * Lazy load JSON theo từng sách để tối ưu performance
 */

import {
  BookData,
  BookMeta,
  Chapter,
  Verse,
} from "@/types";
import {
  BOOK_INDEX,
  BOOK_MAP,
} from "@/data/book-index";

/**
 * Cache đã load
 * Tránh import lại JSON khi đã đọc
 */
const bookCache = new Map<string, BookData>();

/**
 * Lấy danh sách tất cả sách Kinh Thánh
 * @returns BookMeta[] - metadata 66 sách
 */
export const getBooks = (): BookMeta[] => {
  return BOOK_INDEX;
};

/**
 * Lấy danh sách sách theo giao ước
 * @param testament - "old" hoặc "new"
 */
export const getBooksByTestament = (
  testament: "old" | "new"
): BookMeta[] => {
  return BOOK_INDEX.filter(
    (book) => book.testament === testament
  );
};

/**
 * Lấy metadata của một sách
 * @param bookId - ID sách (vd: "sa", "ro")
 */
export const getBookMeta = (
  bookId: string
): BookMeta | undefined => {
  return BOOK_MAP.get(bookId);
};

/**
 * Load nội dung sách từ JSON (lazy load)
 * @param bookId - ID sách
 * @returns BookData hoặc null nếu không tìm thấy
 */
export const getBook = async (
  bookId: string
): Promise<BookData | null> => {
  // Kiểm tra cache
  const cached = bookCache.get(bookId);
  if (cached) return cached;

  // Kiểm tra bookId hợp lệ
  if (!BOOK_MAP.has(bookId)) return null;

  try {
    // Dynamic import JSON
    const data = await import(
      `@/data/bible/${bookId}.json`
    );

    const bookData: BookData = data.default ?? data;
    bookCache.set(bookId, bookData);
    return bookData;
  } catch {
    console.error(
      `Không tìm thấy sách: ${bookId}`
    );
    return null;
  }
};

/**
 * Lấy một chương cụ thể
 * @param bookId - ID sách
 * @param chapterNum - Số chương (bắt đầu từ 1)
 */
export const getChapter = async (
  bookId: string,
  chapterNum: number
): Promise<Chapter | null> => {
  const book = await getBook(bookId);
  if (!book) return null;

  // Dữ liệu mới là mảng Chapter[] bắt đầu từ Index 0
  const chapter = book[chapterNum - 1];

  return chapter ?? null;
};

/**
 * Lấy một câu cụ thể
 * @param bookId - ID sách
 * @param chapterNum - Số chương
 * @param verseNum - Số câu
 */
export const getVerse = async (
  bookId: string,
  chapterNum: number,
  verseNum: number
): Promise<Verse | null> => {
  const chapter = await getChapter(
    bookId,
    chapterNum
  );
  if (!chapter) return null;

  // Tìm trong từng section
  for (const section of chapter.sections) {
    const verse = section.verses.find(
      (v) => v.verse === verseNum
    );
    if (verse) return verse;
  }

  return null;
};

/**
 * Lấy tổng số chương của một sách
 * @param bookId - ID sách
 */
export const getTotalChapters = (
  bookId: string
): number => {
  const meta = BOOK_MAP.get(bookId);
  return meta?.totalChapters ?? 0;
};

/**
 * Kiểm tra chapter có tồn tại không
 * @param bookId - ID sách
 * @param chapterNum - Số chương
 */
export const isValidChapter = (
  bookId: string,
  chapterNum: number
): boolean => {
  const total = getTotalChapters(bookId);
  return chapterNum >= 1 && chapterNum <= total;
};

/**
 * Lấy thông tin chương kế tiếp
 * Tự động chuyển sách nếu hết chương
 */
export const getNextChapter = (
  bookId: string,
  currentChapter: number
): { bookId: string; chapter: number } | null => {
  const meta = BOOK_MAP.get(bookId);
  if (!meta) return null;

  // Còn chương tiếp trong sách
  if (currentChapter < meta.totalChapters) {
    return {
      bookId,
      chapter: currentChapter + 1,
    };
  }

  // Chuyển sang sách tiếp theo
  const nextBook = BOOK_INDEX.find(
    (b) => b.order === meta.order + 1
  );

  return nextBook
    ? { bookId: nextBook.bookId, chapter: 1 }
    : null;
};

/**
 * Lấy thông tin chương trước đó
 * Tự động chuyển sách nếu đang ở chương 1
 */
export const getPrevChapter = (
  bookId: string,
  currentChapter: number
): { bookId: string; chapter: number } | null => {
  const meta = BOOK_MAP.get(bookId);
  if (!meta) return null;

  // Còn chương trước trong sách
  if (currentChapter > 1) {
    return {
      bookId,
      chapter: currentChapter - 1,
    };
  }

  // Chuyển về sách trước
  const prevBook = BOOK_INDEX.find(
    (b) => b.order === meta.order - 1
  );

  return prevBook
    ? {
        bookId: prevBook.bookId,
        chapter: prevBook.totalChapters,
      }
    : null;
};

/**
 * Xóa cache (dùng cho testing)
 */
export const clearBookCache = (): void => {
  bookCache.clear();
};
