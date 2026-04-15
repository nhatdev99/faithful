/**
 * Type definitions cho Bible data
 * Cấu trúc: Book > Chapter > Verse
 */

/** Một câu Kinh Thánh */
export interface Verse {
  /** Số thứ tự câu */
  verse: number;
  /** Nội dung câu Kinh Thánh */
  text: string;
}

/** Một đoạn trong chương (có thể có tiêu đề) */
export interface Section {
  /** Tiêu đề đoạn (nếu có, vd: "Lời chào thăm") */
  title: string | null;
  /** Danh sách các câu trong đoạn */
  verses: Verse[];
}

/** Một chương Kinh Thánh */
export interface Chapter {
  /** ID sách (redundant nhưng có trong JSON) */
  bookId: string;
  /** Tên sách (redundant nhưng có trong JSON) */
  bookName: string;
  /** Số thứ tự chương */
  chapter: number;
  /** Danh sách các đoạn trong chương */
  sections: Section[];
}

/** Một sách Kinh Thánh (raw JSON là mảng các chương) */
export type BookData = Chapter[];

/** Metadata của sách (không bao gồm nội dung) */
export interface BookMeta {
  /** ID duy nhất */
  bookId: string;
  /** Tên hiển thị */
  bookName: string;
  /** Tên viết tắt */
  shortName: string;
  /** Thuộc Cựu Ước hay Tân Ước */
  testament: "old" | "new";
  /** Tổng số chương */
  totalChapters: number;
  /** Thứ tự hiển thị */
  order: number;
}

/**
 * Kết quả tìm kiếm (flatten verse)
 * Dùng cho fuse.js search
 */
export interface SearchableVerse {
  /** ID sách */
  bookId: string;
  /** Tên sách */
  bookName: string;
  /** Số chương */
  chapter: number;
  /** Số câu */
  verse: number;
  /** Nội dung câu */
  text: string;
}

/** Kết quả trả về từ search */
export interface SearchResult {
  /** ID sách */
  bookId: string;
  /** Tên sách */
  bookName: string;
  /** Số chương */
  chapter: number;
  /** Số câu */
  verse: number;
  /** Nội dung câu */
  text: string;
  /** Điểm relevance (fuse.js score) */
  score?: number;
}

/** Vị trí đọc hiện tại */
export interface ReadingPosition {
  /** ID sách đang đọc */
  bookId: string;
  /** Chương đang đọc */
  chapter: number;
  /** Câu đang đọc (scroll position) */
  verse: number;
}

/** Một mục trong lịch sử đọc */
export interface ReadingHistoryEntry {
  /** ID sách */
  bookId: string;
  /** Tên sách */
  bookName: string;
  /** Chương đã đọc */
  chapter: number;
  /** Thời điểm đọc (ISO string) */
  timestamp: string;
}
