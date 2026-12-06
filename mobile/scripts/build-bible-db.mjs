/**
 * Build-time script: chuyển toàn bộ 66 file JSON Kinh Thánh từ ../src/data/bible/*.json
 * thành cơ sở dữ liệu SQLite pre-built có sẵn chỉ mục tìm kiếm FTS5 tại:
 *   mobile/assets/db/bible_content.db
 *
 * Chạy: node scripts/build-bible-db.mjs
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { DatabaseSync } from "node:sqlite";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MOBILE_ROOT = path.resolve(__dirname, "..");
const REPO_ROOT = path.resolve(MOBILE_ROOT, "..");
const SOURCE_BIBLE_DIR = path.join(REPO_ROOT, "src", "data", "bible");
const OUTPUT_DB_DIR = path.join(MOBILE_ROOT, "assets", "db");
const OUTPUT_DB_PATH = path.join(OUTPUT_DB_DIR, "bible_content.db");

const CONTENT_VERSION = "1.0.0";

const BOOK_INDEX = [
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

function normalizeVietnamese(input) {
  return String(input || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .replace(/[-_.,;:!?()[\]"'“”‘’]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function main() {
  if (!fs.existsSync(SOURCE_BIBLE_DIR)) {
    throw new Error(`Không tìm thấy thư mục nguồn Kinh Thánh: ${SOURCE_BIBLE_DIR}`);
  }

  fs.mkdirSync(OUTPUT_DB_DIR, { recursive: true });
  if (fs.existsSync(OUTPUT_DB_PATH)) {
    fs.unlinkSync(OUTPUT_DB_PATH);
  }

  const db = new DatabaseSync(OUTPUT_DB_PATH);

  try {
    db.exec(`
      PRAGMA page_size = 4096;
      PRAGMA journal_mode = DELETE;
      PRAGMA synchronous = OFF;

      CREATE TABLE metadata (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );

      CREATE TABLE books (
        book_id TEXT PRIMARY KEY,
        book_name TEXT NOT NULL,
        short_name TEXT NOT NULL,
        name_plain TEXT NOT NULL,
        testament TEXT NOT NULL CHECK (testament IN ('old', 'new')),
        total_chapters INTEGER NOT NULL,
        book_order INTEGER NOT NULL
      );

      CREATE TABLE sections (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id TEXT NOT NULL,
        chapter INTEGER NOT NULL,
        section_order INTEGER NOT NULL,
        title TEXT,
        FOREIGN KEY (book_id) REFERENCES books(book_id)
      );

      CREATE TABLE verses (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        book_id TEXT NOT NULL,
        book_order INTEGER NOT NULL,
        chapter INTEGER NOT NULL,
        verse INTEGER NOT NULL,
        section_id INTEGER NOT NULL,
        text TEXT NOT NULL,
        text_plain TEXT NOT NULL,
        FOREIGN KEY (book_id) REFERENCES books(book_id),
        FOREIGN KEY (section_id) REFERENCES sections(id)
      );

      CREATE VIRTUAL TABLE verses_fts USING fts5(
        text_plain,
        content='verses',
        content_rowid='id',
        tokenize='unicode61'
      );

      CREATE INDEX idx_sections_book_chapter ON sections(book_id, chapter, section_order);
      CREATE INDEX idx_verses_book_chapter ON verses(book_id, chapter, verse);
      CREATE INDEX idx_verses_section ON verses(section_id, verse);
    `);

    const insertMeta = db.prepare("INSERT INTO metadata (key, value) VALUES (?, ?)");
    const insertBook = db.prepare(`
      INSERT INTO books (book_id, book_name, short_name, name_plain, testament, total_chapters, book_order)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    const insertSection = db.prepare(`
      INSERT INTO sections (book_id, chapter, section_order, title)
      VALUES (?, ?, ?, ?)
    `);
    const insertVerse = db.prepare(`
      INSERT INTO verses (book_id, book_order, chapter, verse, section_id, text, text_plain)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    let totalChapters = 0;
    let totalSections = 0;
    let totalVerses = 0;

    db.exec("BEGIN TRANSACTION");

    for (const book of BOOK_INDEX) {
      const jsonPath = path.join(SOURCE_BIBLE_DIR, `${book.bookId}.json`);
      if (!fs.existsSync(jsonPath)) {
        throw new Error(`Thiếu file JSON của sách: ${jsonPath}`);
      }

      const chapters = JSON.parse(fs.readFileSync(jsonPath, "utf8"));
      if (!Array.isArray(chapters) || chapters.length !== book.totalChapters) {
        throw new Error(
          `Số chương không khớp cho ${book.bookId}: mong đợi ${book.totalChapters}, thực tế ${Array.isArray(chapters) ? chapters.length : 0}`
        );
      }

      insertBook.run(
        book.bookId,
        book.bookName,
        book.shortName,
        normalizeVietnamese(book.bookName),
        book.testament,
        book.totalChapters,
        book.order
      );

      for (const ch of chapters) {
        totalChapters += 1;
        const sections = Array.isArray(ch.sections) ? ch.sections : [];

        for (let sIdx = 0; sIdx < sections.length; sIdx += 1) {
          const section = sections[sIdx];
          const secResult = insertSection.run(
            book.bookId,
            ch.chapter,
            sIdx,
            section.title ? String(section.title).trim() : null
          );
          const sectionId = Number(secResult.lastInsertRowid);
          totalSections += 1;

          const verses = Array.isArray(section.verses) ? section.verses : [];
          for (const v of verses) {
            const text = String(v.text || "").trim();
            if (!text) continue;
            insertVerse.run(
              book.bookId,
              book.order,
              ch.chapter,
              Number(v.verse),
              sectionId,
              text,
              normalizeVietnamese(text)
            );
            totalVerses += 1;
          }
        }
      }
    }

    // Build FTS5 index from content table
    db.exec("INSERT INTO verses_fts(verses_fts) VALUES('rebuild');");
    db.exec("INSERT INTO verses_fts(verses_fts) VALUES('optimize');");

    insertMeta.run("content_version", CONTENT_VERSION);
    insertMeta.run("built_at", new Date().toISOString());
    insertMeta.run("total_books", String(BOOK_INDEX.length));
    insertMeta.run("total_chapters", String(totalChapters));
    insertMeta.run("total_sections", String(totalSections));
    insertMeta.run("total_verses", String(totalVerses));

    db.exec("COMMIT");
    db.exec("ANALYZE;");
    db.exec("VACUUM;");

    // Quick verification query (accentless FTS5 search)
    const sample = db
      .prepare(
        `SELECT v.book_id, v.chapter, v.verse, v.text
         FROM verses_fts f
         JOIN verses v ON v.id = f.rowid
         WHERE verses_fts MATCH '"chan"* AND "giu"*'
         LIMIT 3`
      )
      .all();

    const fileStats = fs.statSync(OUTPUT_DB_PATH);
    const sizeMb = (fileStats.size / (1024 * 1024)).toFixed(2);

    console.log(
      `✅ Đã tạo ${OUTPUT_DB_PATH} (${sizeMb} MB): ${BOOK_INDEX.length} sách, ${totalChapters} chương, ${totalSections} phân đoạn, ${totalVerses} câu.`
    );
    console.log(`🔎 Kiểm thử FTS5 ("chan giu"): tìm thấy ${sample.length} kết quả mẫu.`);
    if (sample.length === 0) {
      throw new Error("Kiểm thử FTS5 thất bại: không trả về kết quả.");
    }
  } finally {
    db.close();
  }
}

main();
