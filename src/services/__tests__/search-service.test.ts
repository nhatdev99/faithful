/**
 * Unit tests cho Search Service
 * Kiểm tra: index building, fuzzy search,
 * exact search, search trong sách, edge cases
 */

import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from "vitest";
import {
  buildSearchIndex,
  searchBible,
  searchExact,
  searchInBook,
  getIndexedVerseCount,
  isSearchReady,
  clearSearchCache,
} from "@/services/search-service";

// Build index 1 lần cho tất cả tests
beforeAll(async () => {
  await buildSearchIndex();
}, 30000); // Timeout 30s cho lần đầu

// Cleanup sau khi test xong
afterAll(() => {
  clearSearchCache();
});

// ═══════════════════════════════════
// Build Search Index
// ═══════════════════════════════════
describe("buildSearchIndex", () => {
  it("index đã sẵn sàng", () => {
    expect(isSearchReady()).toBe(true);
  });

  it(
    "đã index hơn 30000 câu",
    () => {
      // Kinh Thánh có ~31000 câu
      const count = getIndexedVerseCount();
      expect(count)
        .toBeGreaterThan(30000);
    }
  );

  it(
    "build lại không tạo instance mới",
    async () => {
      const countBefore =
        getIndexedVerseCount();
      await buildSearchIndex();
      const countAfter =
        getIndexedVerseCount();
      expect(countAfter)
        .toBe(countBefore);
    }
  );
});

// ═══════════════════════════════════
// searchBible (Fuzzy Search)
// ═══════════════════════════════════
describe("searchBible", () => {
  it(
    "tìm 'Đức Chúa Trời dựng nên'",
    async () => {
      const results = await searchBible(
        "Đức Chúa Trời dựng nên"
      );
      expect(results.length)
        .toBeGreaterThan(0);

      // Kết quả đầu tiên chứa text
      const first = results[0];
      expect(first.text.toLowerCase())
        .toContain("đức chúa trời");
    }
  );

  it(
    "tìm 'Ban đầu' có Sáng Thế Ký",
    async () => {
      const results = await searchBible(
        "Ban đầu Đức Chúa Trời"
      );
      expect(results.length)
        .toBeGreaterThan(0);

      // Phải có Sáng Thế Ký trong kết quả
      const hasSa = results.some(
        (r) => r.bookId === "sa"
      );
      expect(hasSa).toBe(true);
    }
  );

  it(
    "trả về đúng format SearchResult",
    async () => {
      const results = await searchBible(
        "tình yêu thương"
      );
      expect(results.length)
        .toBeGreaterThan(0);

      const first = results[0];
      expect(first).toHaveProperty("bookId");
      expect(first).toHaveProperty(
        "bookName"
      );
      expect(first).toHaveProperty("chapter");
      expect(first).toHaveProperty("verse");
      expect(first).toHaveProperty("text");
      expect(first).toHaveProperty("score");
    }
  );

  it(
    "giới hạn số kết quả",
    async () => {
      const results = await searchBible(
        "Đức Chúa Trời", 5
      );
      expect(results.length)
        .toBeLessThanOrEqual(5);
    }
  );

  it(
    "query rỗng trả về mảng rỗng",
    async () => {
      const results = await searchBible("");
      expect(results).toEqual([]);
    }
  );

  it(
    "query chỉ spaces trả về rỗng",
    async () => {
      const results = await searchBible(
        "   "
      );
      expect(results).toEqual([]);
    }
  );
});

// ═══════════════════════════════════
// searchExact
// ═══════════════════════════════════
describe("searchExact", () => {
  it(
    "tìm chính xác 'Ban đầu'",
    async () => {
      const results = await searchExact(
        "Ban đầu"
      );
      expect(results.length)
        .toBeGreaterThan(0);

      // Mỗi kết quả phải chứa chuỗi
      for (const r of results) {
        expect(
          r.text.toLowerCase()
        ).toContain("ban đầu");
      }
    }
  );

  it(
    "case insensitive",
    async () => {
      const lower = await searchExact(
        "ban đầu"
      );
      const upper = await searchExact(
        "Ban đầu"
      );
      expect(lower.length)
        .toBe(upper.length);
    }
  );

  it(
    "giới hạn kết quả",
    async () => {
      const results = await searchExact(
        "Đức Chúa Trời", 3
      );
      expect(results.length)
        .toBeLessThanOrEqual(3);
    }
  );

  it(
    "không tìm thấy trả về rỗng",
    async () => {
      const results = await searchExact(
        "xyzabcnotexist123"
      );
      expect(results).toEqual([]);
    }
  );
});

// ═══════════════════════════════════
// searchInBook
// ═══════════════════════════════════
describe("searchInBook", () => {
  it(
    "tìm trong sách Rô-ma",
    async () => {
      const results = await searchInBook(
        "ro", "đức tin"
      );
      expect(results.length)
        .toBeGreaterThan(0);

      // Tất cả kết quả thuộc sách Rô-ma
      for (const r of results) {
        expect(r.bookId).toBe("ro");
      }
    }
  );

  it(
    "tìm trong sách không tồn tại",
    async () => {
      const results = await searchInBook(
        "invalid_book", "test"
      );
      expect(results).toEqual([]);
    }
  );

  it(
    "giới hạn kết quả trong sách",
    async () => {
      const results = await searchInBook(
        "thi", "Đức Giê-hô-va", 5
      );
      expect(results.length)
        .toBeLessThanOrEqual(5);
    }
  );
});

// ═══════════════════════════════════
// Edge Cases
// ═══════════════════════════════════
describe("Edge Cases", () => {
  it(
    "Giăng 3:16 - câu nổi tiếng",
    async () => {
      const results = await searchExact(
        "yêu thương thế gian"
      );
      expect(results.length)
        .toBeGreaterThan(0);

      // Nên có Giăng trong kết quả
      const hasGi = results.some(
        (r) => r.bookId === "gi"
      );
      expect(hasGi).toBe(true);
    }
  );

  it(
    "Thi Thiên 23 - câu quen thuộc",
    async () => {
      const results = await searchExact(
        "Đức Giê-hô-va là Đấng chăn giữ"
      );
      expect(results.length)
        .toBeGreaterThan(0);
    }
  );

  it(
    "tìm với ký tự đặc biệt",
    async () => {
      //   xuất hiện trong data
      const results = await searchExact(" ");
      // Không crash
      expect(Array.isArray(results))
        .toBe(true);
    }
  );
});
