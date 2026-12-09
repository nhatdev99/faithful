import path from "node:path";
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SERMON_COVER_PRESETS, SERMON_TEMPLATES } from "../constants/sermon-presets";
import { setContentDbForTesting } from "../db/content-db";
import { runUserDbMigrations, USER_DB_SCHEMA_VERSION } from "../db/migrations";
import { setUserDbForTesting } from "../db/user-db";
import { getVersesRange } from "../services/bible-service";
import {
  applyBackupPayload,
  buildBackupPayload,
  parseAndValidateBackup,
} from "../services/backup-service";
import {
  createSermon,
  deleteSermon,
  duplicateSermon,
  getSermonById,
  getSermons,
  toggleSermonPin,
  updateSermon,
} from "../services/sermon-service";
import {
  computeNextVerseRange,
  formatBibleReference,
  formatVerseRef,
} from "../utils/reference-formatter";
import {
  appendHtmlSnippet,
  buildBibleQuoteHtml,
  buildStandaloneBlogHtml,
  computeReadingMetrics,
  ensureSermonHtml,
  extractSermonOutline,
  htmlToMarkdown,
  htmlToPlainText,
  legacyMarkdownToHtml,
  normalizeImportedContent,
  sanitizeSermonHtml,
} from "../utils/sermon-content";
import { createNodeSqliteAdapter } from "./sqlite-test-helper";

vi.mock("expo-sqlite", () => ({}));
vi.mock("expo-asset", () => ({}));
vi.mock("expo-file-system", () => ({
  File: class {},
  Directory: class {},
  Paths: { cache: "/tmp", document: "/tmp" },
}));
vi.mock("expo-sharing", () => ({
  isAvailableAsync: vi.fn(async () => false),
  shareAsync: vi.fn(),
}));
vi.mock("expo-document-picker", () => ({
  getDocumentAsync: vi.fn(async () => ({ canceled: true })),
}));

const CONTENT_DB_PATH = path.resolve(
  __dirname,
  "../../assets/db/bible_content.db"
);

describe("Nâng cấp Lưu bài giảng (WYSIWYG, trích dẫn nhiều câu, ảnh bìa, Blog & Schema v4)", () => {
  let userHandle: ReturnType<typeof createNodeSqliteAdapter> | null = null;
  const contentHandle = createNodeSqliteAdapter(CONTENT_DB_PATH);

  beforeEach(async () => {
    if (userHandle) {
      userHandle.close();
    }
    userHandle = createNodeSqliteAdapter(":memory:");
    await runUserDbMigrations(userHandle.adapter);
    setUserDbForTesting(userHandle.adapter);
    setContentDbForTesting(contentHandle.adapter);
  });

  afterAll(() => {
    setContentDbForTesting(null);
    setUserDbForTesting(null);
    userHandle?.close();
    contentHandle.close();
  });

  it("truy xuất & tạo khối trích dẫn nhiều câu thực tế từ bible_content.db (Thi Thiên 4:1–4)", async () => {
    const verses = await getVersesRange("thi", 4, 1, 4);
    expect(verses).toHaveLength(4);
    expect(verses.map((v) => v.verse)).toEqual([1, 2, 3, 4]);
    const quoteHtml = buildBibleQuoteHtml(
      { bookId: "thi", chapter: 4, verse: 1, endVerse: 4 },
      verses
    );
    expect(quoteHtml).toContain("<b>Thi Thiên 4:1–4</b>");
    expect(quoteHtml).toContain("<b>1</b>");
    expect(quoteHtml).toContain("<b>4</b>");
  });

  it("hỗ trợ định dạng & chọn khoảng nhiều câu Kinh Thánh (vd: Thi Thiên 4:1–4)", () => {
    expect(formatBibleReference("thi", 4, 1, 4)).toBe("Thi Thiên 4:1–4");
    expect(formatBibleReference("thi", 4, 1, 1)).toBe("Thi Thiên 4:1");
    expect(
      formatVerseRef({ bookId: "thi", chapter: 4, verse: 1, endVerse: 4 })
    ).toBe("Thi Thiên 4:1–4");

    // Chạm 1 -> [1, 1], chạm 4 -> [1, 4], chạm 2 (khi đang có khoảng 1..4) -> reset [2, 2], chạm 1 -> [1, 2]
    const s1 = computeNextVerseRange(null, null, 1);
    expect(s1).toEqual({ start: 1, end: 1 });
    const s2 = computeNextVerseRange(s1.start, s1.end, 4);
    expect(s2).toEqual({ start: 1, end: 4 });
    const s3 = computeNextVerseRange(s2.start, s2.end, 2);
    expect(s3).toEqual({ start: 2, end: 2 });
    const s4 = computeNextVerseRange(s3.start, s3.end, 1);
    expect(s4).toEqual({ start: 1, end: 2 });
  });

  it("tạo khối trích dẫn HTML chuẩn đẹp cho cả 1 câu và nhiều câu liên tiếp", () => {
    const htmlMulti = buildBibleQuoteHtml(
      { bookId: "thi", chapter: 4, verse: 1, endVerse: 4 },
      [
        { verse: 1, text: "Hỡi Đức Chúa Trời công bình của tôi ơi, khi tôi kêu cầu, xin hãy đáp lời tôi!" },
        { verse: 2, text: "Hỡi các con trai loài người, sự vinh hiển ta sẽ bị sỉ nhục cho đến chừng nào?" },
      ]
    );
    expect(htmlMulti).toContain("<blockquote>");
    expect(htmlMulti).toContain("<b>1</b>");
    expect(htmlMulti).toContain("<b>2</b>");
    expect(htmlMulti).toContain("<b>Thi Thiên 4:1–4</b>");

    const htmlSingle = buildBibleQuoteHtml(
      { bookId: "gi", chapter: 3, verse: 16 },
      [{ verse: 16, text: "Vì Đức Chúa Trời yêu thương thế gian..." }]
    );
    expect(htmlSingle).not.toContain("<b>16</b>");
    expect(htmlSingle).toContain("<b>Giăng 3:16</b>");
  });

  it("chuyển đổi Markdown bài giảng cũ sang HTML sạch, bảo toàn định dạng và trích xuất mục lục", () => {
    const legacyMd = [
      "# Sự Thành Tín Của Chúa",
      "",
      "## I. Nương tựa nơi Ngài",
      "Chúng ta sống bởi **đức tin** và *ân điển*.",
      "> Đức Giê-hô-va là Đấng chăn giữ tôi.",
      "- Tin cậy mỗi ngày",
      "- [x] Dành 15 phút cầu nguyện",
      "## II. Bền đỗ đến cùng",
      "1. Đọc Lời Chúa",
    ].join("\n");

    const html = legacyMarkdownToHtml(legacyMd);
    expect(html).toContain("<h1>Sự Thành Tín Của Chúa</h1>");
    expect(html).toContain("<h2>I. Nương tựa nơi Ngài</h2>");
    expect(html).toContain("<b>đức tin</b>");
    expect(html).toContain("<i>ân điển</i>");
    expect(html).toContain("<blockquote><p>Đức Giê-hô-va là Đấng chăn giữ tôi.</p></blockquote>");
    expect(html).toContain('<ul data-type="checkbox"><li checked>Dành 15 phút cầu nguyện</li></ul>');
    expect(html).toContain("<ol><li>Đọc Lời Chúa</li></ol>");

    const outline = extractSermonOutline(html, "html");
    expect(outline.map((o) => `${o.level}:${o.text}`)).toEqual([
      "1:Sự Thành Tín Của Chúa",
      "2:I. Nương tựa nơi Ngài",
      "2:II. Bền đỗ đến cùng",
    ]);

    const plain = htmlToPlainText(html);
    expect(plain).not.toContain("<h2>");
    expect(plain).toContain("Sự Thành Tín Của Chúa");
    expect(plain).toContain("đức tin");

    const backToMd = htmlToMarkdown(html);
    expect(backToMd).toContain("# Sự Thành Tín Của Chúa");
    expect(backToMd).toContain("## I. Nương tựa nơi Ngài");
    expect(backToMd).toContain("- [x] Dành 15 phút cầu nguyện");
  });

  it("làm sạch HTML độc hại khi import tệp và tính chính xác thời lượng đọc", () => {
    const dirtyHtml =
      '<!DOCTYPE html><html><head><style>body{}</style></head><body><h2>Bài học</h2><script>alert(1)</script><p onclick="bad()"><strong>An bình</strong> trong <em>Chúa</em></p></body></html>';
    const clean = sanitizeSermonHtml(dirtyHtml);
    expect(clean).not.toContain("<script>");
    expect(clean).not.toContain("onclick");
    expect(clean).toContain("<b>An bình</b>");
    expect(clean).toContain("<i>Chúa</i>");

    const importedTxt = normalizeImportedContent("Đoạn một.\n\nĐoạn hai.", "txt");
    expect(importedTxt).toBe("<p>Đoạn một.</p><p>Đoạn hai.</p>");

    const appended = appendHtmlSnippet("<p>Đoạn đầu</p>", "<h2>Phần tiếp</h2>");
    expect(appended).toBe("<p>Đoạn đầu</p><h2>Phần tiếp</h2>");

    const metrics = computeReadingMetrics(
      `<p>${Array.from({ length: 420 }, () => "Chúa").join(" ")}</p>`
    );
    expect(metrics.wordCount).toBe(420);
    expect(metrics.readMinutes).toBe(3);

    expect(SERMON_COVER_PRESETS.length).toBe(6);
    expect(SERMON_TEMPLATES.length).toBe(4);
  });

  it("lưu trữ đầy đủ Schema v4+ (ảnh bìa, mẫu bìa, diễn giả, nháp/đã lưu, ghim, khoảng nhiều câu), nhân bản & sao lưu v5 tương thích ngược", async () => {
    expect(USER_DB_SCHEMA_VERSION).toBe(5);

    const created = await createSermon({
      title: "Bình An Trong Đêm Tối",
      description: "Suy ngẫm Thi Thiên 4",
      content: "<h2>Sự đáp lời của Chúa</h2><p>Nằm xuống và ngủ bình an.</p>",
      contentFormat: "html",
      coverPreset: "midnight_sanctuary",
      speaker: "MS. Nguyễn Văn A",
      sermonDate: "2026-12-06",
      status: "published",
      isPinned: false,
      verseReferences: [{ bookId: "thi", chapter: 4, verse: 1, endVerse: 4 }],
      tags: ["Bình an", "Cầu nguyện"],
    });

    expect(created.coverPreset).toBe("midnight_sanctuary");
    expect(created.speaker).toBe("MS. Nguyễn Văn A");
    expect(created.status).toBe("published");
    expect(created.verseReferences[0]).toEqual({
      bookId: "thi",
      chapter: 4,
      verse: 1,
      endVerse: 4,
    });

    const pinned = await toggleSermonPin(created.id);
    expect(pinned).toBe(true);

    const updated = await updateSermon(created.id, {
      title: "Bình An Trong Đêm Tối (Mới)",
      description: created.description,
      content: created.content,
      coverImageUri: "file:///docs/sermon-covers/cover_1.jpg",
      status: "draft",
    });
    expect(updated?.coverImageUri).toBe("file:///docs/sermon-covers/cover_1.jpg");
    expect(updated?.coverPreset).toBeNull();
    expect(updated?.status).toBe("draft");
    expect(updated?.isPinned).toBe(true);

    const copy = await duplicateSermon(created.id);
    expect(copy).not.toBeNull();
    expect(copy?.title).toContain("(Bản sao)");
    expect(copy?.status).toBe("draft");
    expect(copy?.isPinned).toBe(false);

    const list = await getSermons();
    expect(list.length).toBe(2);
    // Bài ghim luôn đứng đầu
    expect(list[0].id).toBe(created.id);

    // Xuất Blog HTML độc lập
    const blogHtml = buildStandaloneBlogHtml(updated!, [
      { label: "Thi Thiên 4:1–4", text: "1 Hỡi Đức Chúa Trời công bình..." },
    ]);
    expect(blogHtml).toContain("Bình An Trong Đêm Tối (Mới)");
    expect(blogHtml).toContain("Thi Thiên 4:1–4");
    expect(blogHtml).toContain("MS. Nguyễn Văn A");

    // Sao lưu v5 và khôi phục nguyên vẹn
    const payload = await buildBackupPayload();
    expect(payload.version).toBe(5);
    const validated = parseAndValidateBackup(JSON.stringify(payload));
    expect(validated.data.sermons.length).toBe(2);

    await deleteSermon(created.id);
    expect(await getSermonById(created.id)).toBeNull();

    await applyBackupPayload(validated, "replace");
    const restored = await getSermonById(created.id);
    expect(restored?.speaker).toBe("MS. Nguyễn Văn A");
    expect(restored?.coverImageUri).toBe("file:///docs/sermon-covers/cover_1.jpg");
    expect(restored?.verseReferences[0]?.endVerse).toBe(4);
    expect(restored?.isPinned).toBe(true);

    // Đảm bảo hàm ensureSermonHtml xử lý an toàn bài cũ từ bản sao lưu v3
    const legacyV3 = parseAndValidateBackup(
      JSON.stringify({
        app: "trung-tin-offline",
        version: 3,
        exportedAt: "2026-01-01T00:00:00.000Z",
        data: {
          profile: null,
          streak: null,
          readingHistory: [],
          highlights: [],
          notes: [],
          verseCollections: [],
          sermons: [
            {
              id: "sermon_legacy_1",
              title: "Bài cũ v3",
              description: "",
              content: "## Ý chính\nChúa là Đấng **thành tín**.",
              verseReferences: [{ bookId: "gi", chapter: 3, verse: 16 }],
              tags: ["Đức tin"],
              createdAt: "2026-01-01T00:00:00.000Z",
              updatedAt: "2026-01-01T00:00:00.000Z",
            },
          ],
        },
      })
    );
    await applyBackupPayload(legacyV3, "merge");
    const restoredLegacy = await getSermonById("sermon_legacy_1");
    expect(restoredLegacy?.contentFormat).toBe("markdown");
    expect(
      ensureSermonHtml(restoredLegacy!.content, restoredLegacy!.contentFormat)
    ).toContain("<h2>Ý chính</h2>");
  });
});
