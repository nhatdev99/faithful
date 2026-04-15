/**
 * Bible Search Service
 * Dùng fuse.js cho fuzzy search
 *
 * Workflow:
 * 1. Flatten toàn bộ Bible → SearchableVerse[]
 * 2. Build Fuse index (lazy, chỉ build 1 lần)
 * 3. Search trả về SearchResult[]
 */

import Fuse from "fuse.js";
import {
  SearchableVerse,
  SearchResult,
} from "@/types";
import { BOOK_INDEX } from "@/data/book-index";

// ═══════════════════════════════
// Constants
// ═══════════════════════════════

/** Số kết quả tối đa trả về */
const MAX_RESULTS = 50;

/** Ngưỡng fuzzy matching (0 = exact) */
const FUSE_THRESHOLD = 0.3;

// ═══════════════════════════════
// Cache
// ═══════════════════════════════

/** Cache flatten data */
let flattenedData: SearchableVerse[] | null =
  null;

/** Cache Fuse instance */
let fuseInstance: Fuse<SearchableVerse> | null =
  null;

/** Trạng thái đang build */
let isBuilding = false;

/** Promise đang build (để await) */
let buildPromise: Promise<void> | null = null;

// ═══════════════════════════════
// Flatten Bible Data
// ═══════════════════════════════

/**
 * Flatten toàn bộ Bible thành mảng phẳng
 * Mỗi câu = 1 entry với đầy đủ context
 *
 * @returns SearchableVerse[]
 */
const flattenBible = async (): Promise<
  SearchableVerse[]
> => {
  const allVerses: SearchableVerse[] = [];

  // Load từng sách song song
  const loadPromises = BOOK_INDEX.map(
    async ({ bookId, bookName }) => {
      try {
        const data = await import(
          `@/data/bible/${bookId}.json`
        );
        const bookData = data.default ?? data;

        // Flatten book (mảng chapters) → sections → verses
        for (const ch of bookData) {
          for (const section of ch.sections) {
            for (const v of section.verses) {
              allVerses.push({
                bookId,
                bookName,
                chapter: ch.chapter,
                verse: v.verse,
                text: v.text,
              });
            }
          }
        }
      } catch {
        console.error(
          `Lỗi load sách: ${bookId}`
        );
      }
    }
  );

  await Promise.all(loadPromises);

  // Sắp xếp theo thứ tự sách
  const orderMap = new Map(
    BOOK_INDEX.map((b) => [b.bookId, b.order])
  );

  allVerses.sort((a, b) => {
    const orderA = orderMap.get(a.bookId) ?? 0;
    const orderB = orderMap.get(b.bookId) ?? 0;

    // So sánh: sách → chương → câu
    return orderA !== orderB
      ? orderA - orderB
      : a.chapter !== b.chapter
        ? a.chapter - b.chapter
        : a.verse - b.verse;
  });

  return allVerses;
};

// ═══════════════════════════════
// Build Search Index
// ═══════════════════════════════

/**
 * Build Fuse.js index
 * Lazy: chỉ build lần đầu gọi search
 * Thread-safe: tránh build nhiều lần
 */
export const buildSearchIndex =
  async (): Promise<void> => {
    // Đã build rồi
    if (fuseInstance) return;

    // Đang build → chờ
    if (isBuilding && buildPromise) {
      await buildPromise;
      return;
    }

    isBuilding = true;

    buildPromise = (async () => {
      try {
        // Flatten data
        flattenedData = await flattenBible();

        // Tạo Fuse instance
        fuseInstance = new Fuse(
          flattenedData,
          {
            // Search trong field text
            keys: ["text"],
            // Fuzzy threshold
            threshold: FUSE_THRESHOLD,
            // Include score & matches
            includeScore: true,
            includeMatches: true,
            // Giới hạn kết quả
            // Tối ưu performance
            minMatchCharLength: 2,
            // Tìm trong toàn bộ text
            ignoreLocation: true,
            // Dùng extended search
            useExtendedSearch: false,
          }
        );

        console.log(
          `✅ Search index: ` +
          `${flattenedData.length} verses`
        );
      } catch (err) {
        console.error(
          "❌ Lỗi build search index:",
          err
        );
      } finally {
        isBuilding = false;
      }
    })();

    await buildPromise;
  };

// ═══════════════════════════════
// Search Functions
// ═══════════════════════════════

/**
 * Tìm kiếm trong toàn bộ Kinh Thánh
 *
 * @param query - Từ khóa tìm kiếm
 * @param limit - Số kết quả tối đa
 * @returns SearchResult[]
 */
export const searchBible = async (
  query: string,
  limit = MAX_RESULTS
): Promise<SearchResult[]> => {
  // Query rỗng → trả rỗng
  const trimmed = query.trim();
  if (!trimmed) return [];

  // Đảm bảo index đã sẵn sàng
  await buildSearchIndex();
  if (!fuseInstance) return [];

  // Thực hiện search
  const results = fuseInstance.search(
    trimmed,
    { limit }
  );

  // Map sang SearchResult format
  return results.map(({ item, score }) => ({
    bookId: item.bookId,
    bookName: item.bookName,
    chapter: item.chapter,
    verse: item.verse,
    text: item.text,
    score: score ?? 0,
  }));
};

/**
 * Tìm chính xác (exact match)
 * Nhanh hơn fuzzy, dùng filter thay Fuse
 *
 * @param query - Chuỗi tìm chính xác
 * @param limit - Số kết quả tối đa
 */
export const searchExact = async (
  query: string,
  limit = MAX_RESULTS
): Promise<SearchResult[]> => {
  const trimmed = query.trim().toLowerCase();
  if (!trimmed) return [];

  // Đảm bảo data đã flatten
  if (!flattenedData) {
    await buildSearchIndex();
  }
  if (!flattenedData) return [];

  // Filter trực tiếp
  const results: SearchResult[] = [];
  for (const item of flattenedData) {
    if (results.length >= limit) break;

    const hasMatch = item.text
      .toLowerCase()
      .includes(trimmed);

    if (hasMatch) {
      results.push({
        bookId: item.bookId,
        bookName: item.bookName,
        chapter: item.chapter,
        verse: item.verse,
        text: item.text,
        score: 0,
      });
    }
  }

  return results;
};

/**
 * Tìm kiếm trong một sách cụ thể
 *
 * @param bookId - ID sách cần tìm
 * @param query - Từ khóa
 * @param limit - Số kết quả tối đa
 */
export const searchInBook = async (
  bookId: string,
  query: string,
  limit = MAX_RESULTS
): Promise<SearchResult[]> => {
  const allResults = await searchBible(
    query, limit * 3
  );

  return allResults
    .filter((r) => r.bookId === bookId)
    .slice(0, limit);
};

/**
 * Lấy tổng số câu đã index
 * Hữu ích cho thống kê / UI
 */
export const getIndexedVerseCount =
  (): number => {
    return flattenedData?.length ?? 0;
  };

/**
 * Kiểm tra index đã sẵn sàng chưa
 */
export const isSearchReady =
  (): boolean => {
    return fuseInstance !== null;
  };

/**
 * Xóa cache (dùng cho testing)
 */
export const clearSearchCache =
  (): void => {
    flattenedData = null;
    fuseInstance = null;
    isBuilding = false;
    buildPromise = null;
  };

