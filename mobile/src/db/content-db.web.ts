import { resolveWebAssetUrl } from "../utils/web-base-url";
import { normalizeVietnamese } from "../utils/vietnamese-normalize";
import { SqlAdapter, SqlBindValue } from "./types";

/**
 * Web content adapter đầy đủ trọn bộ 66 sách Kinh Thánh (1.189 chương, 31.081 câu)
 * lazy-load từng sách JSON từ `/bible-data/{bookId}.json` (có lưu Cache API offline)
 * và tìm kiếm toàn văn hỗ trợ tiếng Việt có dấu / không dấu.
 *
 * Metro tự động dùng content-db.ts (SQLite gốc) trên iOS & Android.
 */

type CompactVerseTuple = [number, string];
type CompactSectionTuple = [number, number, string | null, CompactVerseTuple[]];
interface CompactBookPayload {
  b: string;
  c: Record<string, CompactSectionTuple[]>;
}

type SearchCorpusTuple = [string, number, number, string];

interface IndexedSearchEntry {
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  plain: string;
  words: string[];
}

const BIBLE_CACHE_NAME = "trung-tin-bible-json-v1";
const bookMemoryCache = new Map<string, CompactBookPayload>();
const bookInflight = new Map<string, Promise<CompactBookPayload | null>>();

let searchIndexCache: IndexedSearchEntry[] | null = null;
let searchIndexInflight: Promise<IndexedSearchEntry[]> | null = null;
let testOverride: SqlAdapter | null = null;

async function fetchJsonWithCache<T>(relativePath: string): Promise<T | null> {
  const url = resolveWebAssetUrl(relativePath);

  if (typeof caches !== "undefined") {
    try {
      const cache = await caches.open(BIBLE_CACHE_NAME);
      const cachedRes = await cache.match(url);
      if (cachedRes && cachedRes.ok) {
        return (await cachedRes.json()) as T;
      }
      const networkRes = await fetch(url);
      if (!networkRes.ok) return null;
      void cache.put(url, networkRes.clone());
      return (await networkRes.json()) as T;
    } catch {
      // Fallback sang fetch thường nếu Cache API bị giới hạn
    }
  }

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

async function loadBook(bookId: string): Promise<CompactBookPayload | null> {
  const cached = bookMemoryCache.get(bookId);
  if (cached) return cached;

  const existing = bookInflight.get(bookId);
  if (existing) return existing;

  const task = fetchJsonWithCache<CompactBookPayload>(
    `/bible-data/${encodeURIComponent(bookId)}.json`
  )
    .then((payload) => {
      if (payload) {
        bookMemoryCache.set(bookId, payload);
      }
      return payload;
    })
    .finally(() => {
      bookInflight.delete(bookId);
    });

  bookInflight.set(bookId, task);
  return task;
}

function buildIndexedEntry(
  bookId: string,
  chapter: number,
  verse: number,
  text: string
): IndexedSearchEntry {
  const plain = normalizeVietnamese(text);
  const words = plain ? plain.split(" ") : [];
  return { bookId, chapter, verse, text, plain, words };
}

async function loadFullSearchIndex(): Promise<IndexedSearchEntry[]> {
  if (searchIndexCache) return searchIndexCache;
  if (searchIndexInflight) return searchIndexInflight;

  searchIndexInflight = fetchJsonWithCache<SearchCorpusTuple[]>(
    "/bible-data/search-corpus.json"
  )
    .then((tuples) => {
      const list = (tuples ?? []).map(([bookId, chapter, verse, text]) =>
        buildIndexedEntry(bookId, chapter, verse, text)
      );
      searchIndexCache = list;
      return list;
    })
    .finally(() => {
      searchIndexInflight = null;
    });

  return searchIndexInflight;
}

function extractFtsTokens(ftsQuery: string): string[] {
  const quoted = Array.from(ftsQuery.matchAll(/"([a-z0-9]+)"\*?/g), (m) => m[1]);
  if (quoted.length > 0) return quoted;
  return normalizeVietnamese(ftsQuery)
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
}

function scoreEntryMatch(
  entry: IndexedSearchEntry,
  tokens: string[],
  phrase: string
): number {
  for (const token of tokens) {
    if (!entry.words.some((w) => w.startsWith(token))) {
      return 0;
    }
  }
  let score = 1;
  if (phrase && entry.plain.includes(phrase)) {
    score += 10;
  }
  for (const token of tokens) {
    if (entry.words.includes(token)) {
      score += 2;
    }
  }
  return score;
}

interface SearchRowResult {
  book_id: string;
  chapter: number;
  verse: number;
  text: string;
}

async function runFullTextSearch(
  ftsQuery: string,
  bookId: string | null,
  limit: number
): Promise<SearchRowResult[]> {
  const tokens = extractFtsTokens(ftsQuery);
  if (tokens.length === 0) return [];
  const phrase = tokens.join(" ");

  if (bookId) {
    const book = await loadBook(bookId);
    if (!book) return [];
    const results: SearchRowResult[] = [];

    const chapterNums = Object.keys(book.c)
      .map(Number)
      .sort((a, b) => a - b);

    for (const chNum of chapterNums) {
      const sections = book.c[String(chNum)] ?? [];
      for (const sec of sections) {
        for (const [verseNum, text] of sec[3]) {
          const entry = buildIndexedEntry(bookId, chNum, verseNum, text);
          if (scoreEntryMatch(entry, tokens, phrase) > 0) {
            results.push({
              book_id: bookId,
              chapter: chNum,
              verse: verseNum,
              text,
            });
            if (results.length >= limit) {
              return results;
            }
          }
        }
      }
    }
    return results;
  }

  const index = await loadFullSearchIndex();
  const scored: { entry: IndexedSearchEntry; score: number }[] = [];

  for (const entry of index) {
    const score = scoreEntryMatch(entry, tokens, phrase);
    if (score > 0) {
      scored.push({ entry, score });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return scored.slice(0, limit).map(({ entry }) => ({
    book_id: entry.bookId,
    chapter: entry.chapter,
    verse: entry.verse,
    text: entry.text,
  }));
}

const webContentAdapter: SqlAdapter = {
  async execAsync() {},
  async runAsync() {
    return { changes: 0, lastInsertRowId: 0 };
  },
  async getFirstAsync<T>(
    source: string,
    ...params: SqlBindValue[]
  ): Promise<T | null> {
    if (source.includes("MAX(verse)")) {
      const bookId = String(params[0] ?? "");
      const chapterNum = String(params[1] ?? "");
      const book = await loadBook(bookId);
      const sections = book?.c[chapterNum] ?? [];
      let maxV = 0;
      for (const sec of sections) {
        for (const [verseNum] of sec[3]) {
          if (verseNum > maxV) maxV = verseNum;
        }
      }
      return { max_verse: maxV || 1 } as unknown as T;
    }
    return null;
  },
  async getAllAsync<T>(
    source: string,
    ...params: SqlBindValue[]
  ): Promise<T[]> {
    if (source.includes("FROM verses_fts")) {
      const ftsQuery = String(params[0] ?? "");
      const hasBookFilter = source.includes("v.book_id = ?");
      const bookId = hasBookFilter ? String(params[1] ?? "") : null;
      const limit = Number(hasBookFilter ? params[2] ?? 50 : params[1] ?? 50);
      return (await runFullTextSearch(ftsQuery, bookId, limit)) as unknown as T[];
    }

    if (source.includes("FROM sections")) {
      const bookId = String(params[0] ?? "");
      const chapterNum = String(params[1] ?? "");
      const book = await loadBook(bookId);
      const sections = book?.c[chapterNum] ?? [];
      return sections.map(([id, section_order, title]) => ({
        id,
        section_order,
        title,
      })) as unknown as T[];
    }

    if (source.includes("FROM verses")) {
      const bookId = String(params[0] ?? "");
      const chapterNum = String(params[1] ?? "");
      const book = await loadBook(bookId);
      const sections = book?.c[chapterNum] ?? [];
      const rows = sections.flatMap(([sectionId, , , verses]) =>
        verses.map(([verse, text]) => ({
          section_id: sectionId,
          verse,
          text,
        }))
      );

      if (params.length >= 4 && source.includes("verse >= ?")) {
        const start = Number(params[2]);
        const end = Number(params[3]);
        return rows.filter(
          (r) => r.verse >= start && r.verse <= end
        ) as unknown as T[];
      }
      return rows as unknown as T[];
    }

    return [];
  },
  async withTransactionAsync(task: () => Promise<void>) {
    await task();
  },
};

export function setContentDbForTesting(adapter: SqlAdapter | null): void {
  testOverride = adapter;
}

export async function getContentDb(): Promise<SqlAdapter> {
  return testOverride ?? webContentAdapter;
}
