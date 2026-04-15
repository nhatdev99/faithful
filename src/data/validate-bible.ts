/**
 * Script validate dữ liệu Bible
 * Đảm bảo: không thiếu chapter, verse đúng
 * thứ tự, không có text rỗng
 *
 * Chạy: npx tsx src/data/validate-bible.ts
 */

import { BOOK_INDEX } from "./book-index";
import * as fs from "fs";
import * as path from "path";

interface ValidationError {
  bookId: string;
  type:
    | "missing_file"
    | "missing_chapter"
    | "wrong_verse_order"
    | "empty_text"
    | "chapter_mismatch";
  message: string;
}

/** Validate toàn bộ dữ liệu Bible */
const validateBible = (): ValidationError[] => {
  const errors: ValidationError[] = [];
  const bibleDir = path.join(
    __dirname, "bible"
  );

  for (const book of BOOK_INDEX) {
    const { bookId, bookName, totalChapters } =
      book;
    const filePath = path.join(
      bibleDir, `${bookId}.json`
    );

    // Kiểm tra file tồn tại
    if (!fs.existsSync(filePath)) {
      errors.push({
        bookId,
        type: "missing_file",
        message:
          `Không tìm thấy file: ` +
          `${bookId}.json (${bookName})`,
      });
      continue;
    }

    // Đọc và parse JSON
    const raw = fs.readFileSync(
      filePath, "utf-8"
    );
    const data = JSON.parse(raw);

    // Kiểm tra số chương
    const actualChapters =
      data.chapters?.length ?? 0;
    if (actualChapters !== totalChapters) {
      errors.push({
        bookId,
        type: "chapter_mismatch",
        message:
          `${bookName}: Kỳ vọng ` +
          `${totalChapters} chương, ` +
          `thực tế ${actualChapters}`,
      });
    }

    // Validate từng chương
    for (const chapter of data.chapters ?? []) {
      const chNum = chapter.chapter;

      // Kiểm tra verse order
      let prevVerse = 0;
      for (const verse of chapter.verses ?? []) {
        // Kiểm tra text rỗng
        if (!verse.text?.trim()) {
          errors.push({
            bookId,
            type: "empty_text",
            message:
              `${bookName} ${chNum}:` +
              `${verse.verse} - text rỗng`,
          });
        }

        // Kiểm tra thứ tự
        if (verse.verse <= prevVerse) {
          errors.push({
            bookId,
            type: "wrong_verse_order",
            message:
              `${bookName} ${chNum}: ` +
              `verse ${verse.verse} ` +
              `sau ${prevVerse}`,
          });
        }
        prevVerse = verse.verse;
      }
    }
  }

  return errors;
};

// Chạy validation
const errors = validateBible();

if (errors.length === 0) {
  console.log(
    "✅ Tất cả dữ liệu Bible hợp lệ!"
  );
  console.log(
    `📚 Đã kiểm tra ${BOOK_INDEX.length} sách`
  );
} else {
  console.log(
    `❌ Phát hiện ${errors.length} lỗi:\n`
  );
  for (const err of errors) {
    console.log(
      `  [${err.type}] ${err.message}`
    );
  }
}
