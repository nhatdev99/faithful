import { BOOK_INDEX } from "../constants/book-index";
import { BookMeta, CitationMatch } from "../types";
import { formatBibleReference } from "./reference-formatter";
import { normalizeVietnamese } from "./vietnamese-normalize";

interface BookAlias {
  book: BookMeta;
  alias: string;
}

function romanPrefixToNumber(text: string): string {
  return text
    .replace(/^iii\s+/i, "3 ")
    .replace(/^ii\s+/i, "2 ")
    .replace(/^i\s+/i, "1 ");
}

/**
 * Tạo danh sách các bí danh chuẩn hóa (không dấu, không gạch nối) cho 66 sách Kinh Thánh.
 * Sắp xếp giảm dần theo độ dài để ưu tiên khớp chính xác nhất (vd "1 giang" trước "giang").
 */
const BOOK_ALIASES: BookAlias[] = (() => {
  const entries: BookAlias[] = [];
  const seen = new Set<string>();

  const add = (book: BookMeta, rawAlias: string) => {
    const normalized = normalizeVietnamese(rawAlias);
    if (!normalized) return;
    const key = `${book.bookId}::${normalized}`;
    if (seen.has(key)) return;
    seen.add(key);
    entries.push({ book, alias: normalized });

    // Thêm phiên bản không có dấu cách giữa số đầu và tên sách (vd: "1co", "1giang")
    const compactNumber = normalized.replace(/^([123])\s+/, "$1");
    if (compactNumber !== normalized) {
      const compactKey = `${book.bookId}::${compactNumber}`;
      if (!seen.has(compactKey)) {
        seen.add(compactKey);
        entries.push({ book, alias: compactNumber });
      }
    }
  };

  for (const book of BOOK_INDEX) {
    const normName = normalizeVietnamese(book.bookName);
    const normShort = normalizeVietnamese(book.shortName);
    const numName = romanPrefixToNumber(normName);

    add(book, book.bookName);
    add(book, normName);
    add(book, numName);
    add(book, book.shortName);
    add(book, normShort);
    add(book, book.bookId);

    // Không dấu cách (vd: "sotheky", "thithien", "mathio")
    const noSpaces = numName.replace(/\s+/g, "");
    if (noSpaces.length >= 3) {
      add(book, noSpaces);
    }

    // Các cách gọi ngắn phổ biến tại Việt Nam
    if (book.bookId === "sa") {
      add(book, "sang the");
      add(book, "stk");
    } else if (book.bookId === "xu") {
      add(book, "xuat e dip to");
      add(book, "xuat hanh");
    } else if (book.bookId === "phu") {
      add(book, "phuc truyen");
    } else if (book.bookId === "cong") {
      add(book, "cong vu");
      add(book, "cv");
    } else if (book.bookId === "thi") {
      add(book, "tv");
      add(book, "thanh vinh");
    } else if (book.bookId === "ch") {
      add(book, "cham ngon");
      add(book, "cn");
    } else if (book.bookId === "mat") {
      add(book, "mt");
      add(book, "mathio");
    } else if (book.bookId === "mac") {
      add(book, "mc");
    } else if (book.bookId === "lu") {
      add(book, "lc");
      add(book, "luca");
    } else if (book.bookId === "gi") {
      add(book, "gn");
      add(book, "giang");
    } else if (book.bookId === "kh") {
      add(book, "khai huyen");
    }
  }

  return entries.sort((a, b) => b.alias.length - a.alias.length);
})();

/**
 * Phân tích chuỗi trích dẫn Kinh Thánh tiếng Việt (có dấu hoặc không dấu):
 * - "Giăng 3:16" -> { bookId: "gi", chapter: 3, verse: 16 }
 * - "thi thien 23" -> { bookId: "thi", chapter: 23 }
 * - "1 co 13:4-7" -> { bookId: "1co", chapter: 13, verse: 4, endVerse: 7 }
 * - "sa 1 1" -> { bookId: "sa", chapter: 1, verse: 1 }
 */
export function parseBibleCitation(rawQuery: string): CitationMatch | null {
  const trimmed = rawQuery.trim();
  if (!trimmed) return null;

  // Tách phần tên sách và phần số chương[:câu[-đến câu]]
  const match = trimmed.match(
    /^([1-3IivV]{0,3}\s*[^\d:]+?)\s+(\d{1,3})(?:(?:\s*[:.,]\s*|\s+)(\d{1,3})(?:\s*[-–]\s*(\d{1,3}))?)?$/
  );

  if (!match) return null;

  const rawBook = match[1].trim();
  const chapter = Number(match[2]);
  const verse = match[3] ? Number(match[3]) : undefined;
  const endVerse = match[4] ? Number(match[4]) : undefined;

  if (!Number.isInteger(chapter) || chapter < 1) return null;

  const normalizedBook = romanPrefixToNumber(normalizeVietnamese(rawBook));
  if (!normalizedBook) return null;

  // 1. Ưu tiên khớp hoàn toàn bí danh
  let foundBook = BOOK_ALIASES.find((entry) => entry.alias === normalizedBook)?.book;

  // 2. Nếu không khớp hoàn toàn, tìm theo tiền tố đủ rõ (>= 2 ký tự)
  if (!foundBook && normalizedBook.length >= 2) {
    foundBook = BOOK_ALIASES.find(
      (entry) =>
        entry.alias.startsWith(normalizedBook) ||
        normalizedBook.startsWith(entry.alias + " ")
    )?.book;
  }

  if (!foundBook) return null;
  if (chapter > foundBook.totalChapters) return null;

  const validEndVerse =
    verse !== undefined && endVerse !== undefined && endVerse >= verse
      ? endVerse
      : undefined;

  const verseList =
    verse !== undefined
      ? validEndVerse !== undefined
        ? Array.from(
            { length: validEndVerse - verse + 1 },
            (_, idx) => verse + idx
          )
        : [verse]
      : undefined;

  return {
    bookId: foundBook.bookId,
    bookName: foundBook.bookName,
    chapter,
    verse,
    endVerse: validEndVerse,
    reference: formatBibleReference(foundBook.bookId, chapter, verseList),
  };
}
