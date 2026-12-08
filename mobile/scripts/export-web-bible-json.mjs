#!/usr/bin/env node
/**
 * Xuất kho Kinh Thánh 66 sách (1.189 chương, 31.081 câu) từ bible_content.db
 * thành các tệp JSON siêu gọn theo từng sách để Expo Web lazy-load từng sách
 * + 1 tệp search-corpus.json cho tìm kiếm toàn văn + sao chép sql-wasm.wasm.
 */
import { copyFileSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import initSqlJs from "sql.js";

const __dirname = dirname(fileURLToPath(import.meta.url));
const mobileRoot = resolve(__dirname, "..");
const dbPath = resolve(mobileRoot, "assets/db/bible_content.db");
const bibleOutDir = resolve(mobileRoot, "public/bible-data");
const wasmOutDir = resolve(mobileRoot, "public/wasm");
const wasmSrcPath = resolve(
  mobileRoot,
  "node_modules/sql.js/dist/sql-wasm-browser.wasm"
);

async function main() {
  const SQL = await initSqlJs({
    locateFile: (file) =>
      resolve(mobileRoot, "node_modules/sql.js/dist", file),
  });

  const dbBuffer = readFileSync(dbPath);
  const db = new SQL.Database(new Uint8Array(dbBuffer));

  rmSync(bibleOutDir, { recursive: true, force: true });
  mkdirSync(bibleOutDir, { recursive: true });
  mkdirSync(wasmOutDir, { recursive: true });

  // 1. Copy SQLite browser WASM binary into mobile/public/wasm/sql-wasm.wasm
  copyFileSync(wasmSrcPath, resolve(wasmOutDir, "sql-wasm.wasm"));

  // 2. Load books ordered by book_order
  const booksRes = db.exec(
    "SELECT book_id, book_order FROM books ORDER BY book_order ASC"
  );
  const bookIds = (booksRes[0]?.values ?? []).map((row) => String(row[0]));

  // 3. Load all sections grouped by bookId -> chapter -> sectionId
  const sectionsByBook = new Map();
  const sectionsStmt = db.prepare(
    `SELECT id, book_id, chapter, section_order, title
     FROM sections
     ORDER BY book_id ASC, chapter ASC, section_order ASC`
  );
  while (sectionsStmt.step()) {
    const row = sectionsStmt.get();
    const id = Number(row[0]);
    const bookId = String(row[1]);
    const chapter = Number(row[2]);
    const order = Number(row[3]);
    const title = row[4] === null ? null : String(row[4]);

    if (!sectionsByBook.has(bookId)) {
      sectionsByBook.set(bookId, new Map());
    }
    const chMap = sectionsByBook.get(bookId);
    if (!chMap.has(chapter)) {
      chMap.set(chapter, []);
    }
    chMap.get(chapter).push([id, order, title, []]);
  }
  sectionsStmt.free();

  // Quick lookup map: `${bookId}:${chapter}:${sectionId}` -> verses array
  const sectionVerseList = new Map();
  for (const [bookId, chMap] of sectionsByBook.entries()) {
    for (const [chapter, sections] of chMap.entries()) {
      for (const sec of sections) {
        sectionVerseList.set(`${bookId}:${chapter}:${sec[0]}`, sec[3]);
      }
    }
  }

  // 4. Load all verses ordered by book_order, chapter, verse -> attach to sections & search corpus
  const searchCorpus = [];
  const versesStmt = db.prepare(
    `SELECT book_id, chapter, section_id, verse, text
     FROM verses
     ORDER BY book_order ASC, chapter ASC, verse ASC`
  );
  while (versesStmt.step()) {
    const row = versesStmt.get();
    const bookId = String(row[0]);
    const chapter = Number(row[1]);
    const sectionId = Number(row[2]);
    const verse = Number(row[3]);
    const text = String(row[4]);

    const target = sectionVerseList.get(`${bookId}:${chapter}:${sectionId}`);
    if (target) {
      target.push([verse, text]);
    }
    searchCorpus.push([bookId, chapter, verse, text]);
  }
  versesStmt.free();
  db.close();

  // 5. Write 66 per-book compact JSON files
  let totalChapters = 0;
  for (const bookId of bookIds) {
    const chMap = sectionsByBook.get(bookId) ?? new Map();
    const chaptersObj = {};
    for (const [chapter, sections] of chMap.entries()) {
      chaptersObj[String(chapter)] = sections;
      totalChapters += 1;
    }
    const payload = { b: bookId, c: chaptersObj };
    writeFileSync(
      resolve(bibleOutDir, `${bookId}.json`),
      JSON.stringify(payload)
    );
  }

  // 6. Write compact full-Bible search corpus
  writeFileSync(
    resolve(bibleOutDir, "search-corpus.json"),
    JSON.stringify(searchCorpus)
  );

  console.log(
    `✅ Exported ${bookIds.length} books (${totalChapters} chapters, ${searchCorpus.length} verses) + sql-wasm.wasm to mobile/public/`
  );
}

main().catch((err) => {
  console.error("❌ Failed to export web Bible JSON:", err);
  process.exit(1);
});
