import { describe, expect, it } from "vitest";
import { computeShareTypography } from "../constants/share-templates";
import { parseBibleCitation } from "../utils/citation-parser";
import {
  formatShareTimestamp,
  getLocalDateKey,
  getLocalDateKeyOffset,
} from "../utils/date-format";
import {
  formatBibleReference,
  formatVerseNumbers,
} from "../utils/reference-formatter";
import {
  buildFtsQuery,
  normalizeVietnamese,
} from "../utils/vietnamese-normalize";

describe("Vietnamese normalization & FTS5 query", () => {
  it("strips accents and converts đ/Đ cleanly", () => {
    expect(normalizeVietnamese("Đức Giê-hô-va là Đấng chăn giữ tôi!")).toBe(
      "duc gie ho va la dang chan giu toi"
    );
  });

  it("builds safe FTS5 prefix query", () => {
    expect(buildFtsQuery("Chúa là Đấng chăn giữ")).toBe(
      '"chua"* AND "la"* AND "dang"* AND "chan"* AND "giu"*'
    );
    expect(buildFtsQuery("   ")).toBe("");
  });
});

describe("Bible reference formatter", () => {
  it("formats single, contiguous, and disjoint verse numbers", () => {
    expect(formatVerseNumbers([16])).toBe("16");
    expect(formatVerseNumbers([1, 2, 3])).toBe("1–3");
    expect(formatVerseNumbers([28, 31])).toBe("28, 31");
    expect(formatVerseNumbers([3, 1, 2, 6, 5, 2])).toBe("1–3, 5–6");
  });

  it("formats canonical Vietnamese Bible references", () => {
    expect(formatBibleReference("gi", 3, 16)).toBe("Giăng 3:16");
    expect(formatBibleReference("thi", 23, [1, 2, 3])).toBe("Thi Thiên 23:1–3");
    expect(formatBibleReference("ro", 8, [28, 31])).toBe("Rô-ma 8:28, 31");
    expect(formatBibleReference("sa", 1)).toBe("Sáng Thế Ký 1");
  });
});

describe("Vietnamese citation parser", () => {
  it("parses accented and unaccented full citations", () => {
    expect(parseBibleCitation("Giăng 3:16")).toEqual({
      bookId: "gi",
      bookName: "Giăng",
      chapter: 3,
      verse: 16,
      endVerse: undefined,
      reference: "Giăng 3:16",
    });

    expect(parseBibleCitation("thi thien 23")).toEqual({
      bookId: "thi",
      bookName: "Thi Thiên",
      chapter: 23,
      verse: undefined,
      endVerse: undefined,
      reference: "Thi Thiên 23",
    });
  });

  it("parses numbered books, abbreviations, and verse ranges", () => {
    expect(parseBibleCitation("1 co 13:4-7")).toEqual({
      bookId: "1co",
      bookName: "I Cô-rinh-tô",
      chapter: 13,
      verse: 4,
      endVerse: 7,
      reference: "I Cô-rinh-tô 13:4–7",
    });

    expect(parseBibleCitation("I Giăng 4:8")?.bookId).toBe("1gi");
    expect(parseBibleCitation("3 gi 1:2")?.bookId).toBe("3gi");
    expect(parseBibleCitation("Công vụ 1:8")?.bookId).toBe("cong");
    expect(parseBibleCitation("sa 1 1")?.bookId).toBe("sa");
    expect(parseBibleCitation("Giăng 99:1")).toBeNull(); // Giăng chỉ có 21 chương
  });
});

describe("Book & chapter boundary navigation", () => {
  it("transitions cleanly across book and testament boundaries", async () => {
    const {
      getNextChapterPosition,
      getPrevChapterPosition,
      TOTAL_BIBLE_CHAPTERS,
    } = await import("../constants/book-index");

    expect(TOTAL_BIBLE_CHAPTERS).toBe(1189);
    expect(getPrevChapterPosition("sa", 1)).toBeNull();
    expect(getNextChapterPosition("kh", 22)).toBeNull();
    expect(getNextChapterPosition("sa", 50)).toEqual({ bookId: "xu", chapter: 1 });
    expect(getNextChapterPosition("ma", 4)).toEqual({ bookId: "mat", chapter: 1 });
    expect(getPrevChapterPosition("mat", 1)).toEqual({ bookId: "ma", chapter: 4 });
  });
});

describe("Date formatting & share card typography", () => {
  it("formats local dates and share timestamps in Vietnamese", () => {
    const sample = new Date(2026, 11, 5, 18, 45, 0); // 05/12/2026 18:45 (Saturday)
    expect(getLocalDateKey(sample)).toBe("2026-12-05");
    expect(getLocalDateKeyOffset(-1, sample)).toBe("2026-12-04");
    expect(formatShareTimestamp(sample, "compact")).toBe("05/12/2026 • 18:45");
    expect(formatShareTimestamp(sample, "full")).toBe(
      "Thứ Bảy, 05/12/2026 • 18:45"
    );
  });

  it("auto-scales share typography with Vietnamese-safe lineHeight >= 1.55x", () => {
    const short = computeShareTypography(50, "1:1", "medium");
    const long = computeShareTypography(350, "1:1", "medium");
    expect(short.fontSize).toBeGreaterThan(long.fontSize);
    expect(short.lineHeight / short.fontSize).toBeGreaterThanOrEqual(1.55);
    expect(long.lineHeight / long.fontSize).toBeGreaterThanOrEqual(1.55);
  });
});
