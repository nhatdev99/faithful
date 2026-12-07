import { Sermon, Verse, VerseReference } from "../types";
import { formatVerseRef } from "./reference-formatter";

export interface SermonOutlineItem {
  id: string;
  level: 1 | 2 | 3;
  text: string;
}

export interface ReadingMetrics {
  wordCount: number;
  readMinutes: number;
}

export function escapeHtml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#(\d+);/g, (_, num) => String.fromCharCode(Number(num)));
}

/**
 * Nhận diện xem chuỗi nội dung đã là HTML hay vẫn là Markdown/văn bản thuần cũ.
 */
export function isLikelyHtml(content: string): boolean {
  const trimmed = (content || "").trim();
  if (!trimmed) return false;
  return /<(?:html|p|h[1-6]|ul|ol|li|blockquote|b|strong|i|em|u|s|br|div|span|img|a|mention|codeblock)\b/i.test(
    trimmed
  );
}

function convertInlineMarkdownToHtml(rawLine: string): string {
  let out = escapeHtml(rawLine);
  // **bold**
  out = out.replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>");
  // ~~strike~~
  out = out.replace(/~~([^~]+)~~/g, "<s>$1</s>");
  // *italic*
  out = out.replace(/\*([^*]+)\*/g, "<i>$1</i>");
  // `code`
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  return out;
}

/**
 * Chuyển đổi an toàn nội dung Markdown / văn bản thuần cũ sang HTML chuẩn của react-native-enriched-html.
 */
export function legacyMarkdownToHtml(raw: string): string {
  const text = (raw || "").replace(/\r\n/g, "\n").trim();
  if (!text) return "";

  const lines = text.split("\n");
  const blocks: string[] = [];
  let listType: "ul" | "ol" | "checkbox" | null = null;
  let listItems: string[] = [];

  const flushList = () => {
    if (!listType || listItems.length === 0) {
      listType = null;
      listItems = [];
      return;
    }
    if (listType === "checkbox") {
      blocks.push(`<ul data-type="checkbox">${listItems.join("")}</ul>`);
    } else {
      blocks.push(`<${listType}>${listItems.join("")}</${listType}>`);
    }
    listType = null;
    listItems = [];
  };

  for (const rawLine of lines) {
    const trimmed = rawLine.trim();

    if (!trimmed) {
      flushList();
      continue;
    }

    // Checkbox list: - [ ] / - [x]
    const checkboxMatch = trimmed.match(/^[-*]\s+\[([ xX])\]\s+(.+)$/);
    if (checkboxMatch) {
      if (listType !== "checkbox") flushList();
      listType = "checkbox";
      const checked = checkboxMatch[1].toLowerCase() === "x";
      listItems.push(
        `<li${checked ? " checked" : ""}>${convertInlineMarkdownToHtml(checkboxMatch[2])}</li>`
      );
      continue;
    }

    // Unordered list: - item / • item
    const ulMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (ulMatch) {
      if (listType !== "ul") flushList();
      listType = "ul";
      listItems.push(`<li>${convertInlineMarkdownToHtml(ulMatch[1])}</li>`);
      continue;
    }

    // Ordered list: 1. item
    const olMatch = trimmed.match(/^\d+[.)]\s+(.+)$/);
    if (olMatch) {
      if (listType !== "ol") flushList();
      listType = "ol";
      listItems.push(`<li>${convertInlineMarkdownToHtml(olMatch[1])}</li>`);
      continue;
    }

    flushList();

    // Headings H1 - H3
    if (trimmed.startsWith("### ")) {
      blocks.push(`<h3>${convertInlineMarkdownToHtml(trimmed.slice(4))}</h3>`);
      continue;
    }
    if (trimmed.startsWith("## ")) {
      blocks.push(`<h2>${convertInlineMarkdownToHtml(trimmed.slice(3))}</h2>`);
      continue;
    }
    if (trimmed.startsWith("# ")) {
      blocks.push(`<h1>${convertInlineMarkdownToHtml(trimmed.slice(2))}</h1>`);
      continue;
    }

    // Blockquote
    if (trimmed.startsWith("> ")) {
      blocks.push(
        `<blockquote><p>${convertInlineMarkdownToHtml(trimmed.slice(2))}</p></blockquote>`
      );
      continue;
    }

    blocks.push(`<p>${convertInlineMarkdownToHtml(trimmed)}</p>`);
  }

  flushList();
  return blocks.join("");
}

/**
 * Đảm bảo nội dung bài giảng (dù cũ là Markdown hay mới là HTML) luôn ở dạng HTML sạch để hiển thị/chỉnh sửa.
 */
export function ensureSermonHtml(
  content: string,
  contentFormat?: "markdown" | "html"
): string {
  const trimmed = (content || "").trim();
  if (!trimmed) return "";
  if (contentFormat === "html" || isLikelyHtml(trimmed)) {
    return sanitizeSermonHtml(trimmed);
  }
  return legacyMarkdownToHtml(trimmed);
}

/**
 * Làm sạch HTML nhập vào (gỡ script, style, iframe, event handlers, vỏ <html>/<body> thừa).
 */
export function sanitizeSermonHtml(rawHtml: string): string {
  let clean = (rawHtml || "")
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, "")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, "")
    .replace(/<head\b[^<]*(?:(?!<\/head>)<[^<]*)*<\/head>/gi, "")
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, "")
    .replace(/\son[a-z]+\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/javascript:/gi, "");

  // Gỡ vỏ <!DOCTYPE>, <html>, <body> nếu là tài liệu HTML đầy đủ
  const bodyMatch = clean.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
  if (bodyMatch) {
    clean = bodyMatch[1];
  } else {
    clean = clean
      .replace(/<!DOCTYPE[^>]*>/gi, "")
      .replace(/<\/?html[^>]*>/gi, "")
      .replace(/<\/?body[^>]*>/gi, "");
  }

  // Chuẩn hóa <strong> -> <b>, <em> -> <i> để khớp tuyệt đối thẻ của react-native-enriched-html
  clean = clean
    .replace(/<strong(\s|>)/gi, "<b$1")
    .replace(/<\/strong>/gi, "</b>")
    .replace(/<em(\s|>)/gi, "<i$1")
    .replace(/<\/em>/gi, "</i>");

  return clean.trim();
}

/**
 * Chuẩn hóa nội dung import nhanh từ tệp (.txt, .md, .html) hoặc Clipboard.
 */
export function normalizeImportedContent(
  raw: string,
  format: "txt" | "md" | "html" | "auto" = "auto"
): string {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";

  if (format === "html" || (format === "auto" && isLikelyHtml(trimmed))) {
    return sanitizeSermonHtml(trimmed);
  }
  if (format === "md" || format === "auto") {
    return legacyMarkdownToHtml(trimmed);
  }

  // Plain text (.txt): tách theo dòng trống thành từng đoạn <p>
  const paragraphs = trimmed
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return paragraphs
    .map((p) => `<p>${escapeHtml(p).replace(/\n/g, "<br/>")}</p>`)
    .join("");
}

/**
 * Trích xuất văn bản thuần sạch từ HTML hoặc Markdown (phục vụ tìm kiếm, tóm tắt, sao chép, Ký ức Thành Tín).
 */
export function htmlToPlainText(input: string): string {
  if (!input) return "";

  if (!isLikelyHtml(input)) {
    return input
      .replace(/^#{1,6}\s+/gm, "")
      .replace(/^>\s+/gm, "")
      .replace(/^[-*]\s+\[[ xX]\]\s+/gm, "")
      .replace(/^[-*]\s+/gm, "• ")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/~~([^~]+)~~/g, "$1")
      .replace(/\s+/g, " ")
      .trim();
  }

  const withBreaks = input
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, " ")
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, " ")
    .replace(/<(?:br|\/p|\/div|\/h[1-6]|\/li|\/blockquote)\s*\/?>/gi, "\n")
    .replace(/<li[^>]*>/gi, "• ")
    .replace(/<[^>]+>/g, "");

  return decodeHtmlEntities(withBreaks)
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Chuyển đổi nội dung HTML bài giảng sang Markdown sạch để xuất tệp .md.
 */
export function htmlToMarkdown(html: string): string {
  const clean = ensureSermonHtml(html);
  if (!clean) return "";

  let md = clean;
  md = md.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, (_, inner) => `# ${htmlToPlainText(inner)}\n\n`);
  md = md.replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, (_, inner) => `## ${htmlToPlainText(inner)}\n\n`);
  md = md.replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, (_, inner) => `### ${htmlToPlainText(inner)}\n\n`);
  md = md.replace(/<blockquote[^>]*>([\s\S]*?)<\/blockquote>/gi, (_, inner) => {
    const lines = htmlToPlainText(inner)
      .split("\n")
      .map((l) => l.trim())
      .filter(Boolean)
      .map((l) => `> ${l}`)
      .join("\n");
    return `${lines}\n\n`;
  });
  md = md.replace(/<ul[^>]*data-type="checkbox"[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner) => {
    const items = inner.replace(
      /<li([^>]*)>([\s\S]*?)<\/li>/gi,
      (_m: string, attrs: string, content: string) => {
        const checked = /\bchecked\b/i.test(attrs);
        return `- [${checked ? "x" : " "}] ${htmlToPlainText(content)}\n`;
      }
    );
    return `${items}\n`;
  });
  md = md.replace(/<ul[^>]*>([\s\S]*?)<\/ul>/gi, (_, inner) => {
    const items = inner.replace(
      /<li[^>]*>([\s\S]*?)<\/li>/gi,
      (_m: string, content: string) => `- ${htmlToPlainText(content)}\n`
    );
    return `${items}\n`;
  });
  md = md.replace(/<ol[^>]*>([\s\S]*?)<\/ol>/gi, (_, inner) => {
    let idx = 0;
    const items = inner.replace(
      /<li[^>]*>([\s\S]*?)<\/li>/gi,
      (_m: string, content: string) => {
        idx += 1;
        return `${idx}. ${htmlToPlainText(content)}\n`;
      }
    );
    return `${items}\n`;
  });
  md = md.replace(/<b[^>]*>([\s\S]*?)<\/b>/gi, "**$1**");
  md = md.replace(/<i[^>]*>([\s\S]*?)<\/i>/gi, "*$1*");
  md = md.replace(/<s[^>]*>([\s\S]*?)<\/s>/gi, "~~$1~~");
  md = md.replace(/<u[^>]*>([\s\S]*?)<\/u>/gi, "$1");
  md = md.replace(/<p[^>]*>([\s\S]*?)<\/p>/gi, "$1\n\n");
  md = md.replace(/<br\s*\/?>/gi, "\n");
  md = md.replace(/<[^>]+>/g, "");

  return decodeHtmlEntities(md)
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/**
 * Trích xuất Mục lục nhanh (TOC) từ các tiêu đề H1–H3 trong nội dung bài giảng.
 */
export function extractSermonOutline(
  content: string,
  contentFormat?: "markdown" | "html"
): SermonOutlineItem[] {
  const html = ensureSermonHtml(content, contentFormat);
  if (!html) return [];

  const items: SermonOutlineItem[] = [];
  const regex = /<h([1-3])[^>]*>([\s\S]*?)<\/h\1>/gi;
  let match: RegExpExecArray | null = regex.exec(html);
  let index = 0;

  while (match) {
    const level = Number(match[1]) as 1 | 2 | 3;
    const text = htmlToPlainText(match[2]).trim();
    if (text) {
      index += 1;
      items.push({ id: `toc-${index}`, level, text });
    }
    match = regex.exec(html);
  }

  return items;
}

/**
 * Đếm số từ và ước lượng thời gian đọc bài giảng (tốc độ đọc trầm tĩnh ~200 từ/phút).
 */
export function computeReadingMetrics(content: string): ReadingMetrics {
  const plain = htmlToPlainText(content);
  if (!plain) {
    return { wordCount: 0, readMinutes: 1 };
  }
  const words = plain.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  const readMinutes = Math.max(1, Math.ceil(wordCount / 200));
  return { wordCount, readMinutes };
}

/**
 * Tạo khối HTML trích dẫn 1 câu hoặc nhiều câu Kinh Thánh liên tiếp (vd: Thi Thiên 4:1–4)
 * để chèn trực tiếp vào trình soạn WYSIWYG.
 */
export function buildBibleQuoteHtml(
  ref: VerseReference,
  verses: Verse[]
): string {
  const refLabel = formatVerseRef(ref);
  const sorted = [...verses].sort((a, b) => a.verse - b.verse);
  const isMulti = sorted.length > 1;

  const bodyText = sorted
    .map((v) => {
      const cleanText = v.text.replace(/\s+/g, " ").trim();
      return isMulti ? `<b>${v.verse}</b> ${escapeHtml(cleanText)}` : escapeHtml(cleanText);
    })
    .join(" ");

  return (
    `<blockquote><p>“${bodyText}” — <b>${escapeHtml(refLabel)}</b></p></blockquote>` +
    "<p><br/></p>"
  );
}

/**
 * Nối thêm một đoạn HTML mới vào cuối nội dung HTML hiện có một cách gọn gàng.
 */
export function appendHtmlSnippet(currentHtml: string, snippetHtml: string): string {
  const current = sanitizeSermonHtml(currentHtml);
  const snippet = sanitizeSermonHtml(snippetHtml);
  if (!current || htmlToPlainText(current).length === 0) {
    return snippet;
  }
  return `${current}${snippet}`;
}

/**
 * Đóng gói trọn vẹn bài giảng thành một trang HTML độc lập mang phong cách Sacred Grace
 * để xuất chia sẻ, in ấn hoặc đọc trên máy tính.
 */
export function buildStandaloneBlogHtml(
  sermon: Sermon,
  verseQuotes: { label: string; text: string }[]
): string {
  const bodyHtml = ensureSermonHtml(sermon.content, sermon.contentFormat);
  const metrics = computeReadingMetrics(sermon.content);
  const metaParts = [
    sermon.speaker ? `Diễn giả: ${escapeHtml(sermon.speaker)}` : null,
    sermon.sermonDate ? `Ngày: ${escapeHtml(sermon.sermonDate)}` : null,
    `${metrics.wordCount} từ • ~${metrics.readMinutes} phút đọc`,
  ].filter(Boolean);

  const tagsHtml =
    sermon.tags.length > 0
      ? `<div class="tags">${sermon.tags
          .map((t) => `<span class="tag">${escapeHtml(t)}</span>`)
          .join("")}</div>`
      : "";

  const refsHtml =
    verseQuotes.length > 0
      ? `<section class="scriptures"><h3>Kinh Thánh nền tảng</h3>${verseQuotes
          .map(
            (q) =>
              `<div class="verse-card"><div class="verse-ref">${escapeHtml(q.label)}</div><div class="verse-body">“${escapeHtml(q.text)}”</div></div>`
          )
          .join("")}</section>`
      : "";

  return `<!DOCTYPE html>
<html lang="vi">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${escapeHtml(sermon.title)} — Trung Tín</title>
<style>
  body { font-family: Georgia, "Noto Serif", serif; background: #f6f6ea; color: #1b1d0e; margin: 0; padding: 32px 18px 64px; line-height: 1.75; }
  article { max-width: 720px; margin: 0 auto; background: #ffffff; border-radius: 20px; padding: 36px 32px; box-shadow: 0 12px 32px rgba(0, 0, 60, 0.06); }
  h1.title { font-size: 2rem; color: #00003c; margin: 0 0 10px; line-height: 1.3; }
  .lead { font-size: 1.1rem; color: #4a4b3f; font-style: italic; margin: 0 0 14px; }
  .meta { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 0.9rem; color: #626354; margin-bottom: 18px; }
  .tags { display: flex; flex-wrap: wrap; gap: 8px; margin-bottom: 20px; }
  .tag { font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-size: 0.8rem; background: #f3e6c8; color: #7d5912; padding: 4px 10px; border-radius: 999px; font-weight: 600; }
  .scriptures { background: #fbfbe2; border: 1px solid rgba(125, 89, 18, 0.2); border-radius: 14px; padding: 18px 20px; margin: 22px 0 28px; }
  .scriptures h3 { margin: 0 0 12px; color: #00003c; font-size: 1rem; font-family: -apple-system, BlinkMacSystemFont, sans-serif; }
  .verse-card { margin-bottom: 12px; }
  .verse-card:last-child { margin-bottom: 0; }
  .verse-ref { font-family: -apple-system, BlinkMacSystemFont, sans-serif; font-weight: 700; color: #7d5912; font-size: 0.88rem; margin-bottom: 4px; }
  .verse-body { font-style: italic; color: #1b1d0e; }
  .content { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; font-size: 1.05rem; }
  .content h1, .content h2, .content h3 { font-family: Georgia, "Noto Serif", serif; color: #00003c; margin-top: 1.5em; }
  .content blockquote { border-left: 4px solid #7d5912; background: #f5f5dc; margin: 1.2em 0; padding: 12px 16px; border-radius: 8px; font-family: Georgia, serif; font-style: italic; }
  footer { margin-top: 36px; padding-top: 16px; border-top: 1px solid rgba(0, 0, 60, 0.1); font-family: -apple-system, sans-serif; font-size: 0.85rem; color: #626354; text-align: center; }
</style>
</head>
<body>
  <article>
    ${tagsHtml}
    <h1 class="title">${escapeHtml(sermon.title)}</h1>
    ${sermon.description ? `<p class="lead">${escapeHtml(sermon.description)}</p>` : ""}
    <div class="meta">${metaParts.join(" · ")}</div>
    ${refsHtml}
    <div class="content">${bodyHtml}</div>
    <footer>Lưu giữ bằng ứng dụng Kinh Thánh Trung Tín</footer>
  </article>
</body>
</html>`;
}
