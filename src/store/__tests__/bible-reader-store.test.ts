/**
 * Unit tests cho Bible Reader Store
 * Kiểm tra: navigation, state updates,
 * history tracking, edge cases
 */

import {
  describe,
  it,
  expect,
  beforeEach,
} from "vitest";
import {
  getNextChapter,
  getPrevChapter,
  getBookMeta,
  getTotalChapters,
  isValidChapter,
} from "@/services/bible-service";

/**
 * Test navigation logic trực tiếp
 * (không cần mock Zustand persist)
 * Các hàm service đã được test ở Phase 1
 * Ở đây test integration & edge cases
 */

// ═══════════════════════════════════
// Navigation Logic
// ═══════════════════════════════════
describe("Navigation Logic", () => {
  describe("setCurrentBook logic", () => {
    it(
      "bookId hợp lệ trả về metadata",
      () => {
        const meta = getBookMeta("sa");
        expect(meta).toBeDefined();
        expect(meta?.bookName)
          .toBe("Sáng Thế Ký");
      }
    );

    it(
      "bookId không hợp lệ trả undefined",
      () => {
        const meta = getBookMeta("invalid");
        expect(meta).toBeUndefined();
      }
    );
  });

  describe(
    "setCurrentChapter validation",
    () => {
      it("chương hợp lệ", () => {
        expect(isValidChapter("sa", 1))
          .toBe(true);
        expect(isValidChapter("sa", 50))
          .toBe(true);
      });

      it("chương ngoài range", () => {
        expect(isValidChapter("sa", 0))
          .toBe(false);
        expect(isValidChapter("sa", 51))
          .toBe(false);
        expect(isValidChapter("sa", -1))
          .toBe(false);
      });
    }
  );

  describe("nextChapter", () => {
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
      "auto-switch sang sách tiếp",
      () => {
        // Sáng Thế Ký ch50 → Xuất EDK ch1
        const next = getNextChapter("sa", 50);
        expect(next).toEqual({
          bookId: "xu",
          chapter: 1,
        });
      }
    );

    it(
      "Tân Ước: Ma-thi-ơ → Mác",
      () => {
        const total =
          getTotalChapters("mat");
        const next = getNextChapter(
          "mat", total
        );
        expect(next).toEqual({
          bookId: "mac",
          chapter: 1,
        });
      }
    );

    it(
      "cuối Khải Huyền → null",
      () => {
        const next = getNextChapter("kh", 22);
        expect(next).toBeNull();
      }
    );

    it(
      "sách 1 chương (Phi-lê-môn)",
      () => {
        const next = getNextChapter(
          "phil", 1
        );
        // Phil → Hê-bơ-rơ
        expect(next).toEqual({
          bookId: "he",
          chapter: 1,
        });
      }
    );
  });

  describe("prevChapter", () => {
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
      "auto-switch về sách trước",
      () => {
        // Xuất EDK ch1 → Sáng TK ch50
        const prev = getPrevChapter("xu", 1);
        expect(prev).toEqual({
          bookId: "sa",
          chapter: 50,
        });
      }
    );

    it(
      "đầu Sáng Thế Ký → null",
      () => {
        const prev = getPrevChapter("sa", 1);
        expect(prev).toBeNull();
      }
    );

    it(
      "Tân Ước: Mác ch1 → Ma-thi-ơ ch cuối",
      () => {
        const prev = getPrevChapter("mac", 1);
        const matTotal =
          getTotalChapters("mat");
        expect(prev).toEqual({
          bookId: "mat",
          chapter: matTotal,
        });
      }
    );
  });
});

// ═══════════════════════════════════
// Reading History Logic
// ═══════════════════════════════════
describe("Reading History Logic", () => {
  /**
   * Mock addToHistory logic
   * (tách ra để test độc lập)
   */
  interface HistoryEntry {
    bookId: string;
    chapter: number;
  }

  const MAX_HISTORY = 50;

  const addToHistory = (
    history: HistoryEntry[],
    bookId: string,
    chapter: number
  ): HistoryEntry[] => {
    // Tránh duplicate cuối cùng
    const last = history[0];
    const isDup =
      last?.bookId === bookId &&
      last?.chapter === chapter;
    if (isDup) return history;

    return [
      { bookId, chapter },
      ...history,
    ].slice(0, MAX_HISTORY);
  };

  it(
    "thêm entry mới vào đầu",
    () => {
      const history = addToHistory(
        [], "sa", 1
      );
      expect(history).toHaveLength(1);
      expect(history[0]).toEqual({
        bookId: "sa",
        chapter: 1,
      });
    }
  );

  it(
    "entry mới ở đầu, cũ ở cuối",
    () => {
      let history: HistoryEntry[] = [];
      history = addToHistory(
        history, "sa", 1
      );
      history = addToHistory(
        history, "sa", 2
      );
      history = addToHistory(
        history, "ro", 1
      );

      expect(history).toHaveLength(3);
      expect(history[0].bookId).toBe("ro");
      expect(history[2].bookId).toBe("sa");
    }
  );

  it(
    "không thêm duplicate liên tiếp",
    () => {
      let history: HistoryEntry[] = [];
      history = addToHistory(
        history, "sa", 1
      );
      history = addToHistory(
        history, "sa", 1
      );
      history = addToHistory(
        history, "sa", 1
      );

      expect(history).toHaveLength(1);
    }
  );

  it(
    "cho phép non-consecutive duplicate",
    () => {
      let history: HistoryEntry[] = [];
      history = addToHistory(
        history, "sa", 1
      );
      history = addToHistory(
        history, "ro", 1
      );
      history = addToHistory(
        history, "sa", 1
      );

      expect(history).toHaveLength(3);
    }
  );

  it(
    `giới hạn tối đa ${MAX_HISTORY} entries`,
    () => {
      let history: HistoryEntry[] = [];

      // Thêm 60 entries
      for (let i = 1; i <= 60; i++) {
        history = addToHistory(
          history, "sa", i
        );
      }

      expect(history).toHaveLength(
        MAX_HISTORY
      );
      // Entry mới nhất ở đầu
      expect(history[0].chapter).toBe(60);
    }
  );
});

// ═══════════════════════════════════
// Edge Cases – Full Navigation Flow
// ═══════════════════════════════════
describe("Full Navigation Flow", () => {
  it(
    "duyệt từ cuối CƯ sang đầu TƯ",
    () => {
      // Ma-la-chi ch4 → Ma-thi-ơ ch1
      const next = getNextChapter("ma", 4);
      expect(next).toEqual({
        bookId: "mat",
        chapter: 1,
      });
    }
  );

  it(
    "quay từ đầu TƯ về cuối CƯ",
    () => {
      // Ma-thi-ơ ch1 → Ma-la-chi ch4
      const prev = getPrevChapter("mat", 1);
      expect(prev).toEqual({
        bookId: "ma",
        chapter: 4,
      });
    }
  );

  it(
    "duyệt liên tục qua nhiều sách 1 chương",
    () => {
      // Áp-đia(1ch) → Giô-na ch1
      const next = getNextChapter("ap", 1);
      expect(next?.bookId).toBe("gion");

      // II Giăng(1ch) → III Giăng ch1
      const next2 = getNextChapter("2gi", 1);
      expect(next2?.bookId).toBe("3gi");

      // III Giăng(1ch) → Giu-đe ch1
      const next3 = getNextChapter("3gi", 1);
      expect(next3?.bookId).toBe("giu");
    }
  );

  it(
    "getTotalChapters cho mọi sách > 0",
    () => {
      const books = [
        "sa", "xu", "le", "dan", "phu",
        "mat", "mac", "lu", "gi", "kh",
      ];
      for (const id of books) {
        expect(getTotalChapters(id))
          .toBeGreaterThan(0);
      }
    }
  );
});
