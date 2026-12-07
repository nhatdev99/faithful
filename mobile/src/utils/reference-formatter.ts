import { getBookName } from "../constants/book-index";

/**
 * Nén danh sách số câu thành chuỗi ngắn gọn tự nhiên:
 * - [16] => "16"
 * - [1, 2, 3] => "1–3"
 * - [28, 31] => "28, 31"
 * - [1, 2, 3, 5, 6] => "1–3, 5–6"
 */
export function formatVerseNumbers(verses: number[]): string {
  const uniqueSorted = Array.from(
    new Set(verses.filter((v) => Number.isFinite(v) && v > 0))
  ).sort((a, b) => a - b);

  if (uniqueSorted.length === 0) return "";

  const ranges: string[] = [];
  let start = uniqueSorted[0];
  let prev = uniqueSorted[0];

  for (let i = 1; i < uniqueSorted.length; i += 1) {
    const current = uniqueSorted[i];
    if (current === prev + 1) {
      prev = current;
    } else {
      ranges.push(start === prev ? `${start}` : `${start}–${prev}`);
      start = current;
      prev = current;
    }
  }
  ranges.push(start === prev ? `${start}` : `${start}–${prev}`);

  return ranges.join(", ");
}

/**
 * Định dạng địa chỉ Kinh Thánh chuẩn tiếng Việt:
 * - formatBibleReference("gi", 3, 16) => "Giăng 3:16"
 * - formatBibleReference("thi", 4, 1, 4) => "Thi Thiên 4:1–4"
 * - formatBibleReference("thi", 23, [1, 2, 3]) => "Thi Thiên 23:1–3"
 * - formatBibleReference("ro", 8, [28, 31]) => "Rô-ma 8:28, 31"
 * - formatBibleReference("thi", 23) => "Thi Thiên 23"
 */
export function formatBibleReference(
  bookId: string,
  chapter: number,
  verses?: number | number[],
  endVerse?: number
): string {
  const bookName = getBookName(bookId);

  if (verses === undefined) {
    return `${bookName} ${chapter}`;
  }

  if (typeof verses === "number") {
    if (verses <= 0) return `${bookName} ${chapter}`;
    if (endVerse && endVerse > verses) {
      return `${bookName} ${chapter}:${verses}–${endVerse}`;
    }
    return `${bookName} ${chapter}:${verses}`;
  }

  const versePart = formatVerseNumbers(verses);
  return versePart ? `${bookName} ${chapter}:${versePart}` : `${bookName} ${chapter}`;
}

export function formatVerseRef(ref: {
  bookId: string;
  chapter: number;
  verse: number;
  endVerse?: number;
}): string {
  return formatBibleReference(ref.bookId, ref.chapter, ref.verse, ref.endVerse);
}

/**
 * Tính khoảng câu tiếp theo khi người dùng chạm vào 1 số câu ở chế độ chọn nhiều câu:
 * - Chưa chọn gì: đặt [v, v]
 * - Đang chọn 1 câu (start === end): chạm câu khác tạo khoảng liên tiếp [min(start, v), max(start, v)]
 * - Đang chọn 1 khoảng nhiều câu (start < end): chạm câu mới bắt đầu lại khoảng [v, v]
 */
export function computeNextVerseRange(
  currentStart: number | null,
  currentEnd: number | null,
  tappedVerse: number
): { start: number; end: number } {
  if (currentStart === null || currentEnd === null) {
    return { start: tappedVerse, end: tappedVerse };
  }
  if (currentStart === currentEnd) {
    if (tappedVerse === currentStart) {
      return { start: tappedVerse, end: tappedVerse };
    }
    return {
      start: Math.min(currentStart, tappedVerse),
      end: Math.max(currentStart, tappedVerse),
    };
  }
  return { start: tappedVerse, end: tappedVerse };
}
