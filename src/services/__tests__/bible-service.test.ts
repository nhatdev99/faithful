/**
 * Unit tests cho Bible Data Service
 * Kiểm tra: getBooks, getBook, getChapter,
 * getVerse, navigation logic
 */

import { describe, it, expect, beforeEach } from "vitest";
import {
  getBooks,
  getBooksByTestament,
  getBookMeta,
  getBook,
  getChapter,
  getVerse,
  getTotalChapters,
  isValidChapter,
  getNextChapter,
  getPrevChapter,
  clearBookCache,
} from "@/services/bible-service";

// Reset cache trước mỗi test
beforeEach(() => {
  clearBookCache();
});

// ═══════════════════════════════════════
// getBooks()
// ═══════════════════════════════════════
describe("getBooks", () => {
  it("trả về đúng 66 sách", () => {
    const books = getBooks();
    expect(books).toHaveLength(66);
  });

  it(
    "sách đầu tiên là Sáng Thế Ký",
    () => {
      const books = getBooks();
      expect(books[0].bookId).toBe("sa");
      expect(books[0].bookName)
        .toBe("Sáng Thế Ký");
    }
  );

  it(
    "sách cuối cùng là Khải Huyền",
    () => {
      const books = getBooks();
      const last = books[books.length - 1];
      expect(last.bookId).toBe("kh");
      expect(last.bookName)
        .toBe("Khải Huyền");
    }
  );
});

// ═══════════════════════════════════════
// getBooksByTestament()
// ═══════════════════════════════════════
describe("getBooksByTestament", () => {
  it("Cựu Ước có 39 sách", () => {
    const old = getBooksByTestament("old");
    expect(old).toHaveLength(39);
  });

  it("Tân Ước có 27 sách", () => {
    const newT = getBooksByTestament("new");
    expect(newT).toHaveLength(27);
  });
});

// ═══════════════════════════════════════
// getBookMeta()
// ═══════════════════════════════════════
describe("getBookMeta", () => {
  it("trả về metadata đúng", () => {
    const meta = getBookMeta("ro");
    expect(meta).toBeDefined();
    expect(meta?.bookName).toBe("Rô-ma");
    expect(meta?.testament).toBe("new");
    expect(meta?.totalChapters).toBe(16);
  });

  it(
    "trả về undefined nếu bookId sai",
    () => {
      const meta = getBookMeta("invalid");
      expect(meta).toBeUndefined();
    }
  );
});

// ═══════════════════════════════════════
// getBook()
// ═══════════════════════════════════════
describe("getBook", () => {
  it("load sách Phi-lê-môn thành công", async () => {
    const book = await getBook("phil");
    expect(book).not.toBeNull();
    expect(book?.[0]?.bookId).toBe("phil");
    expect(book?.[0]?.bookName)
      .toBe("Phi-lê-môn");
    expect(book).toHaveLength(1);
  });

  it(
    "trả về null nếu bookId không hợp lệ",
    async () => {
      const book = await getBook("xyz");
      expect(book).toBeNull();
    }
  );

  it("sử dụng cache lần load thứ 2", async () => {
    // Load lần 1
    const book1 = await getBook("phil");
    // Load lần 2 (từ cache)
    const book2 = await getBook("phil");
    // Cùng reference
    expect(book1).toBe(book2);
  });
});

// ═══════════════════════════════════════
// getChapter()
// ═══════════════════════════════════════
describe("getChapter", () => {
  it("lấy chương 1 Rô-ma", async () => {
    const ch = await getChapter("ro", 1);
    expect(ch).not.toBeNull();
    expect(ch?.chapter).toBe(1);
    expect(ch?.sections[0].verses.length)
      .toBeGreaterThan(0);
  });

  it(
    "trả về null nếu chương không tồn tại",
    async () => {
      const ch = await getChapter("ro", 999);
      expect(ch).toBeNull();
    }
  );
});

// ═══════════════════════════════════════
// getVerse()
// ═══════════════════════════════════════
describe("getVerse", () => {
  it(
    "lấy Sáng Thế Ký 1:1",
    async () => {
      const verse = await getVerse(
        "sa", 1, 1
      );
      expect(verse).not.toBeNull();
      expect(verse?.verse).toBe(1);
      expect(verse?.text).toContain(
        "Ban đầu Đức Chúa Trời"
      );
    }
  );

  it(
    "trả về null nếu verse không tồn tại",
    async () => {
      const verse = await getVerse(
        "sa", 1, 999
      );
      expect(verse).toBeNull();
    }
  );
});

// ═══════════════════════════════════════
// getTotalChapters() & isValidChapter()
// ═══════════════════════════════════════
describe("getTotalChapters", () => {
  it("Sáng Thế Ký có 50 chương", () => {
    expect(getTotalChapters("sa")).toBe(50);
  });

  it(
    "bookId sai trả về 0",
    () => {
      expect(getTotalChapters("xxx"))
        .toBe(0);
    }
  );
});

describe("isValidChapter", () => {
  it("chương 1 hợp lệ", () => {
    expect(isValidChapter("sa", 1))
      .toBe(true);
  });

  it("chương 50 hợp lệ", () => {
    expect(isValidChapter("sa", 50))
      .toBe(true);
  });

  it("chương 51 không hợp lệ", () => {
    expect(isValidChapter("sa", 51))
      .toBe(false);
  });

  it("chương 0 không hợp lệ", () => {
    expect(isValidChapter("sa", 0))
      .toBe(false);
  });
});

// ═══════════════════════════════════════
// getNextChapter() & getPrevChapter()
// ═══════════════════════════════════════
describe("getNextChapter", () => {
  it(
    "chương tiếp trong cùng sách",
    () => {
      const next = getNextChapter("sa", 1);
      expect(next).toEqual({
        bookId: "sa",
        chapter: 2,
      });
    }
  );

  it(
    "chuyển sang sách tiếp theo",
    () => {
      // Sáng Thế Ký chương 50 → Xuất EDK 1
      const next = getNextChapter("sa", 50);
      expect(next).toEqual({
        bookId: "xu",
        chapter: 1,
      });
    }
  );

  it(
    "hết Khải Huyền trả về null",
    () => {
      const next = getNextChapter("kh", 22);
      expect(next).toBeNull();
    }
  );
});

describe("getPrevChapter", () => {
  it(
    "chương trước trong cùng sách",
    () => {
      const prev = getPrevChapter("sa", 5);
      expect(prev).toEqual({
        bookId: "sa",
        chapter: 4,
      });
    }
  );

  it(
    "quay về sách trước đó",
    () => {
      // Xuất EDK chương 1 → Sáng TK 50
      const prev = getPrevChapter("xu", 1);
      expect(prev).toEqual({
        bookId: "sa",
        chapter: 50,
      });
    }
  );

  it(
    "Sáng Thế Ký 1 trả về null",
    () => {
      const prev = getPrevChapter("sa", 1);
      expect(prev).toBeNull();
    }
  );
});
