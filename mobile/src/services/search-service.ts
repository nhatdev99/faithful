import { getBookName } from "../constants/book-index";
import { getContentDb } from "../db/content-db";
import { CitationMatch, SearchResult } from "../types";
import { parseBibleCitation } from "../utils/citation-parser";
import { buildFtsQuery } from "../utils/vietnamese-normalize";

export interface BibleSearchResponse {
  citation: CitationMatch | null;
  results: SearchResult[];
}

interface FtsRow {
  book_id: string;
  chapter: number;
  verse: number;
  text: string;
}

/**
 * Tìm kiếm Kinh Thánh 100% offline:
 * 1. Nhận diện trích dẫn trực tiếp (vd: "Giăng 3:16", "thi 23", "1 co 13:4-7")
 * 2. Tìm kiếm toàn văn siêu nhanh qua SQLite FTS5 (hỗ trợ cả tiếng Việt có dấu & không dấu)
 */
export async function searchBible(
  rawQuery: string,
  options?: { bookId?: string; limit?: number }
): Promise<BibleSearchResponse> {
  const trimmed = rawQuery.trim();
  if (!trimmed) {
    return { citation: null, results: [] };
  }

  const citation = parseBibleCitation(trimmed);
  const ftsQuery = buildFtsQuery(trimmed);
  const limit = options?.limit ?? 50;

  if (!ftsQuery || trimmed.length < 2) {
    return { citation, results: [] };
  }

  const db = await getContentDb();

  try {
    let rows: FtsRow[];

    if (options?.bookId) {
      rows = await db.getAllAsync<FtsRow>(
        `SELECT v.book_id, v.chapter, v.verse, v.text
         FROM verses_fts f
         JOIN verses v ON v.id = f.rowid
         WHERE verses_fts MATCH ? AND v.book_id = ?
         ORDER BY v.book_order ASC, v.chapter ASC, v.verse ASC
         LIMIT ?`,
        ftsQuery,
        options.bookId,
        limit
      );
    } else {
      rows = await db.getAllAsync<FtsRow>(
        `SELECT v.book_id, v.chapter, v.verse, v.text
         FROM verses_fts f
         JOIN verses v ON v.id = f.rowid
         WHERE verses_fts MATCH ?
         ORDER BY bm25(verses_fts), v.book_order ASC, v.chapter ASC, v.verse ASC
         LIMIT ?`,
        ftsQuery,
        limit
      );
    }

    const results: SearchResult[] = rows.map((row) => ({
      bookId: row.book_id,
      bookName: getBookName(row.book_id),
      chapter: row.chapter,
      verse: row.verse,
      text: row.text,
    }));

    return { citation, results };
  } catch (error) {
    console.error("Search FTS error:", error);
    return { citation, results: [] };
  }
}
