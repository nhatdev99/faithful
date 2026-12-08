import * as DocumentPicker from "expo-document-picker";
import { Directory, File, Paths } from "expo-file-system";
import * as ImageManipulator from "expo-image-manipulator";
import * as Sharing from "expo-sharing";
import { Platform } from "react-native";
import { Sermon } from "../types";
import { resolveImageDimensions } from "./image-crop-service";
import {
  buildStandaloneBlogHtml,
  htmlToMarkdown,
  htmlToPlainText,
} from "../utils/sermon-content";
import { formatVerseRef } from "../utils/reference-formatter";
import { persistWebImageAsDataUri } from "../utils/web-file-helpers";

function sanitizeFileSlug(title: string): string {
  const normalized = title
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  return normalized.slice(0, 48) || "bai-giang";
}

/**
 * Lưu bản sao ảnh bìa bài giảng vào thư mục bền vững Paths.document/sermon-covers
 * (hoặc mã hóa JPEG data URI gọn nhẹ trên Web để bền vững qua các lần tải lại trang).
 */
export async function persistSermonCoverImage(sourceUri: string): Promise<string> {
  if (Platform.OS === "web") {
    const persisted = await persistWebImageAsDataUri(sourceUri, {
      maxEdge: 1200,
      quality: 0.82,
    });
    return persisted.uri;
  }
  try {
    const dir = new Directory(Paths.document, "sermon-covers");
    if (!dir.exists) {
      dir.create({ intermediates: true, idempotent: true });
    }
    const sourceFile = new File(sourceUri);
    const ext = sourceFile.extension || ".jpg";
    const destFile = new File(dir, `cover_${Date.now()}${ext}`);
    await sourceFile.copy(destFile, { overwrite: true });
    return destFile.uri;
  } catch {
    return sourceUri;
  }
}

/**
 * Thu gọn và lưu ảnh minh họa chèn trong thân bài giảng vào Paths.document/sermon-media,
 * trả về URI bền vững cùng kích thước hiển thị cân đối cho EnrichedTextInput.setImage().
 */
export async function persistSermonInlineImage(
  sourceUri: string,
  knownWidth?: number,
  knownHeight?: number
): Promise<{ uri: string; width: number; height: number }> {
  let naturalW = knownWidth ?? 0;
  let naturalH = knownHeight ?? 0;

  if (Platform.OS === "web") {
    const persisted = await persistWebImageAsDataUri(sourceUri, {
      maxEdge: 1000,
      quality: 0.8,
    });
    const w = persisted.width || naturalW || 900;
    const h = persisted.height || naturalH || 600;
    const displayWidth = Math.min(300, Math.max(180, Math.round(w)));
    const ratio = w > 0 ? h / w : 0.625;
    const displayHeight = Math.max(
      110,
      Math.min(360, Math.round(displayWidth * ratio))
    );
    return {
      uri: persisted.uri,
      width: displayWidth,
      height: displayHeight,
    };
  }

  if (naturalW <= 0 || naturalH <= 0) {
    try {
      const dims = await resolveImageDimensions(sourceUri);
      naturalW = dims.width;
      naturalH = dims.height;
    } catch {
      naturalW = 900;
      naturalH = 600;
    }
  }

  let processedUri = sourceUri;
  if (naturalW > 1200) {
    try {
      const resized = await ImageManipulator.manipulateAsync(
        sourceUri,
        [{ resize: { width: 1200 } }],
        { compress: 0.86, format: ImageManipulator.SaveFormat.JPEG }
      );
      processedUri = resized.uri;
      naturalW = resized.width;
      naturalH = resized.height;
    } catch {
      // Giữ ảnh gốc nếu resize thất bại
    }
  }

  let finalUri = processedUri;
  try {
    const dir = new Directory(Paths.document, "sermon-media");
    if (!dir.exists) {
      dir.create({ intermediates: true, idempotent: true });
    }
    const sourceFile = new File(processedUri);
    const ext = sourceFile.extension || ".jpg";
    const destFile = new File(dir, `media_${Date.now()}${ext}`);
    await sourceFile.copy(destFile, { overwrite: true });
    finalUri = destFile.uri;
  } catch {
    finalUri = processedUri;
  }

  // Tính kích thước hiển thị vừa đẹp với cột đọc trên điện thoại (rộng tối đa 300px)
  const displayWidth = Math.min(300, Math.max(180, Math.round(naturalW)));
  const ratio = naturalW > 0 ? naturalH / naturalW : 0.625;
  const displayHeight = Math.max(110, Math.min(360, Math.round(displayWidth * ratio)));

  return {
    uri: finalUri,
    width: displayWidth,
    height: displayHeight,
  };
}

/**
 * Mở trình chọn tệp để nhập nhanh nội dung bài giảng (.txt, .md, .html).
 */
export async function pickSermonImportFile(): Promise<{
  fileName: string;
  format: "txt" | "md" | "html";
  rawText: string;
} | null> {
  const result = await DocumentPicker.getDocumentAsync({
    type: ["text/plain", "text/markdown", "text/html", "*/*"],
    copyToCacheDirectory: true,
    multiple: false,
  });

  if (result.canceled || !result.assets?.[0]) {
    return null;
  }

  const asset = result.assets[0];
  const lowerName = (asset.name || "").toLowerCase();
  const format: "txt" | "md" | "html" =
    lowerName.endsWith(".html") || lowerName.endsWith(".htm")
      ? "html"
      : lowerName.endsWith(".md") || lowerName.endsWith(".markdown")
        ? "md"
        : "txt";

  let rawText = "";
  if (Platform.OS === "web") {
    if (asset.file) {
      rawText = await asset.file.text();
    } else {
      const resp = await fetch(asset.uri);
      rawText = await resp.text();
    }
  } else {
    const file = new File(asset.uri);
    rawText = await file.text();
  }

  return {
    fileName: asset.name,
    format,
    rawText,
  };
}

/**
 * Dựng văn bản chia sẻ gọn gàng để sao chép hoặc gửi nhanh qua tin nhắn.
 */
export function buildSermonPlainShareText(
  sermon: Sermon,
  verseQuotes: { label: string; text: string }[]
): string {
  const lines: string[] = [];
  lines.push(sermon.title);
  if (sermon.speaker) {
    lines.push(`Diễn giả: ${sermon.speaker}`);
  }
  if (sermon.description) {
    lines.push(sermon.description);
  }
  if (verseQuotes.length > 0) {
    lines.push("");
    lines.push("Kinh Thánh nền tảng:");
    for (const q of verseQuotes) {
      lines.push(`• ${q.label}: “${q.text}”`);
    }
  } else if (sermon.verseReferences.length > 0) {
    lines.push(
      `Kinh Thánh: ${sermon.verseReferences.map((r) => formatVerseRef(r)).join(", ")}`
    );
  }
  lines.push("");
  lines.push(htmlToPlainText(sermon.content));
  lines.push("");
  lines.push("— Lưu từ ứng dụng Kinh Thánh Trung Tín");
  return lines.join("\n").trim();
}

/**
 * Xuất bài giảng thành tệp .html (trang blog hoàn chỉnh), .md hoặc .txt để lưu hoặc chia sẻ.
 */
export async function exportSermonAsFile(
  sermon: Sermon,
  format: "html" | "md" | "txt",
  verseQuotes: { label: string; text: string }[]
): Promise<{ fileName: string }> {
  const slug = sanitizeFileSlug(sermon.title);
  const fileName = `${slug}.${format}`;

  let fileContent = "";
  let mimeType = "text/plain";

  if (format === "html") {
    fileContent = buildStandaloneBlogHtml(sermon, verseQuotes);
    mimeType = "text/html";
  } else if (format === "md") {
    const parts: string[] = [`# ${sermon.title}`];
    if (sermon.speaker) parts.push(`*Diễn giả: ${sermon.speaker}*`);
    if (sermon.description) parts.push(`> ${sermon.description}`);
    if (verseQuotes.length > 0) {
      parts.push(
        "## Kinh Thánh nền tảng\n" +
          verseQuotes.map((q) => `- **${q.label}**: “${q.text}”`).join("\n")
      );
    }
    parts.push(htmlToMarkdown(sermon.content));
    fileContent = parts.join("\n\n");
    mimeType = "text/markdown";
  } else {
    fileContent = buildSermonPlainShareText(sermon, verseQuotes);
    mimeType = "text/plain";
  }

  if (Platform.OS === "web" && typeof document !== "undefined") {
    const blob = new Blob([fileContent], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    a.click();
    URL.revokeObjectURL(url);
    return { fileName };
  }

  const file = new File(Paths.cache, fileName);
  file.create({ overwrite: true });
  await file.write(fileContent);

  const canShare = await Sharing.isAvailableAsync();
  if (!canShare) {
    throw new Error("Thiết bị không hỗ trợ chia sẻ tệp.");
  }

  await Sharing.shareAsync(file.uri, {
    mimeType,
    dialogTitle: `Xuất bài giảng (${format.toUpperCase()})`,
  });

  return { fileName };
}
