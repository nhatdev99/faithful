import { BookMeta } from "../types";

/**
 * Danh sách 66 sách Kinh Thánh theo thứ tự chuẩn (39 Cựu Ước, 27 Tân Ước)
 */
export const BOOK_INDEX: BookMeta[] = [
  // CỰU ƯỚC (39 sách)
  { bookId: "sa", bookName: "Sáng Thế Ký", shortName: "Sáng", testament: "old", totalChapters: 50, order: 1 },
  { bookId: "xu", bookName: "Xuất Ê-díp-tô Ký", shortName: "Xuất", testament: "old", totalChapters: 40, order: 2 },
  { bookId: "le", bookName: "Lê-vi Ký", shortName: "Lê", testament: "old", totalChapters: 27, order: 3 },
  { bookId: "dan", bookName: "Dân Số Ký", shortName: "Dân", testament: "old", totalChapters: 36, order: 4 },
  { bookId: "phu", bookName: "Phục Truyền Luật Lệ Ký", shortName: "Phục", testament: "old", totalChapters: 34, order: 5 },
  { bookId: "gios", bookName: "Giô-suê", shortName: "Giô-s", testament: "old", totalChapters: 24, order: 6 },
  { bookId: "cac", bookName: "Các Quan Xét", shortName: "Quán", testament: "old", totalChapters: 21, order: 7 },
  { bookId: "ru", bookName: "Ru-tơ", shortName: "Ru", testament: "old", totalChapters: 4, order: 8 },
  { bookId: "1sa", bookName: "I Sa-mu-ên", shortName: "1Sa", testament: "old", totalChapters: 31, order: 9 },
  { bookId: "2sa", bookName: "II Sa-mu-ên", shortName: "2Sa", testament: "old", totalChapters: 24, order: 10 },
  { bookId: "1vua", bookName: "I Các Vua", shortName: "1Vua", testament: "old", totalChapters: 22, order: 11 },
  { bookId: "2vua", bookName: "II Các Vua", shortName: "2Vua", testament: "old", totalChapters: 25, order: 12 },
  { bookId: "1su", bookName: "I Sử Ký", shortName: "1Sử", testament: "old", totalChapters: 29, order: 13 },
  { bookId: "2su", bookName: "II Sử Ký", shortName: "2Sử", testament: "old", totalChapters: 36, order: 14 },
  { bookId: "exo", bookName: "E-xơ-ra", shortName: "Exơ", testament: "old", totalChapters: 10, order: 15 },
  { bookId: "ne", bookName: "Nê-hê-mi", shortName: "Nê", testament: "old", totalChapters: 13, order: 16 },
  { bookId: "et", bookName: "Ê-xơ-tê", shortName: "Êxt", testament: "old", totalChapters: 10, order: 17 },
  { bookId: "giop", bookName: "Gióp", shortName: "Gióp", testament: "old", totalChapters: 42, order: 18 },
  { bookId: "thi", bookName: "Thi Thiên", shortName: "Thi", testament: "old", totalChapters: 150, order: 19 },
  { bookId: "ch", bookName: "Châm Ngôn", shortName: "Châm", testament: "old", totalChapters: 31, order: 20 },
  { bookId: "tr", bookName: "Truyền Đạo", shortName: "Truy", testament: "old", totalChapters: 12, order: 21 },
  { bookId: "nha", bookName: "Nhã Ca", shortName: "Nhã", testament: "old", totalChapters: 8, order: 22 },
  { bookId: "es", bookName: "Ê-sai", shortName: "Êsai", testament: "old", totalChapters: 66, order: 23 },
  { bookId: "gie", bookName: "Giê-rê-mi", shortName: "Giê", testament: "old", totalChapters: 52, order: 24 },
  { bookId: "ca", bookName: "Ca Thương", shortName: "CaTh", testament: "old", totalChapters: 5, order: 25 },
  { bookId: "exe", bookName: "Ê-xê-chi-ên", shortName: "Êxê", testament: "old", totalChapters: 48, order: 26 },
  { bookId: "da", bookName: "Đa-ni-ên", shortName: "Đa", testament: "old", totalChapters: 12, order: 27 },
  { bookId: "os", bookName: "Ô-sê", shortName: "Ôsê", testament: "old", totalChapters: 14, order: 28 },
  { bookId: "gio", bookName: "Giô-ên", shortName: "Giôê", testament: "old", totalChapters: 3, order: 29 },
  { bookId: "am", bookName: "A-mốt", shortName: "Amốt", testament: "old", totalChapters: 9, order: 30 },
  { bookId: "ap", bookName: "Áp-đia", shortName: "Ápđ", testament: "old", totalChapters: 1, order: 31 },
  { bookId: "gion", bookName: "Giô-na", shortName: "Giôn", testament: "old", totalChapters: 4, order: 32 },
  { bookId: "mi", bookName: "Mi-chê", shortName: "Michê", testament: "old", totalChapters: 7, order: 33 },
  { bookId: "na", bookName: "Na-hum", shortName: "Nahum", testament: "old", totalChapters: 3, order: 34 },
  { bookId: "ha", bookName: "Ha-ba-cúc", shortName: "Habac", testament: "old", totalChapters: 3, order: 35 },
  { bookId: "so", bookName: "Sô-phô-ni", shortName: "Sôph", testament: "old", totalChapters: 3, order: 36 },
  { bookId: "ag", bookName: "A-ghê", shortName: "Aghê", testament: "old", totalChapters: 2, order: 37 },
  { bookId: "xa", bookName: "Xa-cha-ri", shortName: "Xach", testament: "old", totalChapters: 14, order: 38 },
  { bookId: "ma", bookName: "Ma-la-chi", shortName: "Malac", testament: "old", totalChapters: 4, order: 39 },

  // TÂN ƯỚC (27 sách)
  { bookId: "mat", bookName: "Ma-thi-ơ", shortName: "Mat", testament: "new", totalChapters: 28, order: 40 },
  { bookId: "mac", bookName: "Mác", shortName: "Mác", testament: "new", totalChapters: 16, order: 41 },
  { bookId: "lu", bookName: "Lu-ca", shortName: "Lu", testament: "new", totalChapters: 24, order: 42 },
  { bookId: "gi", bookName: "Giăng", shortName: "Giăng", testament: "new", totalChapters: 21, order: 43 },
  { bookId: "cong", bookName: "Công Vụ Các Sứ Đồ", shortName: "Công", testament: "new", totalChapters: 28, order: 44 },
  { bookId: "ro", bookName: "Rô-ma", shortName: "Rôma", testament: "new", totalChapters: 16, order: 45 },
  { bookId: "1co", bookName: "I Cô-rinh-tô", shortName: "1Cô", testament: "new", totalChapters: 16, order: 46 },
  { bookId: "2co", bookName: "II Cô-rinh-tô", shortName: "2Cô", testament: "new", totalChapters: 13, order: 47 },
  { bookId: "ga", bookName: "Ga-la-ti", shortName: "Gala", testament: "new", totalChapters: 6, order: 48 },
  { bookId: "eph", bookName: "Ê-phê-sô", shortName: "Êph", testament: "new", totalChapters: 6, order: 49 },
  { bookId: "phi", bookName: "Phi-líp", shortName: "Phil", testament: "new", totalChapters: 4, order: 50 },
  { bookId: "co", bookName: "Cô-lô-se", shortName: "Côlô", testament: "new", totalChapters: 4, order: 51 },
  { bookId: "1te", bookName: "I Tê-sa-lô-ni-ca", shortName: "1Tê", testament: "new", totalChapters: 5, order: 52 },
  { bookId: "2te", bookName: "II Tê-sa-lô-ni-ca", shortName: "2Tê", testament: "new", totalChapters: 3, order: 53 },
  { bookId: "1ti", bookName: "I Ti-mô-thê", shortName: "1Ti", testament: "new", totalChapters: 6, order: 54 },
  { bookId: "2ti", bookName: "II Ti-mô-thê", shortName: "2Ti", testament: "new", totalChapters: 4, order: 55 },
  { bookId: "tit", bookName: "Tít", shortName: "Tít", testament: "new", totalChapters: 3, order: 56 },
  { bookId: "phil", bookName: "Phi-lê-môn", shortName: "Philm", testament: "new", totalChapters: 1, order: 57 },
  { bookId: "he", bookName: "Hê-bơ-rơ", shortName: "Hêbr", testament: "new", totalChapters: 13, order: 58 },
  { bookId: "gia", bookName: "Gia-cơ", shortName: "Giacơ", testament: "new", totalChapters: 5, order: 59 },
  { bookId: "1phi", bookName: "I Phi-e-rơ", shortName: "1Phi", testament: "new", totalChapters: 5, order: 60 },
  { bookId: "2phi", bookName: "II Phi-e-rơ", shortName: "2Phi", testament: "new", totalChapters: 3, order: 61 },
  { bookId: "1gi", bookName: "I Giăng", shortName: "1Gi", testament: "new", totalChapters: 5, order: 62 },
  { bookId: "2gi", bookName: "II Giăng", shortName: "2Gi", testament: "new", totalChapters: 1, order: 63 },
  { bookId: "3gi", bookName: "III Giăng", shortName: "3Gi", testament: "new", totalChapters: 1, order: 64 },
  { bookId: "giu", bookName: "Giu-đe", shortName: "Giuđ", testament: "new", totalChapters: 1, order: 65 },
  { bookId: "kh", bookName: "Khải Huyền", shortName: "Khải", testament: "new", totalChapters: 22, order: 66 },
];

export const BOOK_MAP = new Map<string, BookMeta>(
  BOOK_INDEX.map((book) => [book.bookId, book])
);

export const TOTAL_BIBLE_CHAPTERS = BOOK_INDEX.reduce(
  (sum, book) => sum + book.totalChapters,
  0
);

export function getBookMeta(bookId: string): BookMeta | undefined {
  return BOOK_MAP.get(bookId);
}

export function getBookName(bookId: string): string {
  return BOOK_MAP.get(bookId)?.bookName ?? bookId;
}

export function getBooksByTestament(testament: "old" | "new"): BookMeta[] {
  return BOOK_INDEX.filter((book) => book.testament === testament);
}

export function getNextChapterPosition(
  bookId: string,
  currentChapter: number
): { bookId: string; chapter: number } | null {
  const meta = BOOK_MAP.get(bookId);
  if (!meta) return null;

  if (currentChapter < meta.totalChapters) {
    return { bookId, chapter: currentChapter + 1 };
  }

  const nextBook = BOOK_INDEX.find((b) => b.order === meta.order + 1);
  return nextBook ? { bookId: nextBook.bookId, chapter: 1 } : null;
}

export function getPrevChapterPosition(
  bookId: string,
  currentChapter: number
): { bookId: string; chapter: number } | null {
  const meta = BOOK_MAP.get(bookId);
  if (!meta) return null;

  if (currentChapter > 1) {
    return { bookId, chapter: currentChapter - 1 };
  }

  const prevBook = BOOK_INDEX.find((b) => b.order === meta.order - 1);
  return prevBook
    ? { bookId: prevBook.bookId, chapter: prevBook.totalChapters }
    : null;
}
