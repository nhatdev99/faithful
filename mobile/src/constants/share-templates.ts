import { ShareFontScale, ShareRatio, ShareTemplateId } from "../types";

export interface ShareTemplate {
  id: ShareTemplateId;
  label: string;
  gradientColors: [string, string];
  textColor: string;
  accentColor: string;
  metaColor: string;
  borderColor: string;
  swatchColor: string;
  hasLeftAccentBar?: boolean;
  hasInnerFrame?: boolean;
}

export const SHARE_TEMPLATES: ShareTemplate[] = [
  {
    id: "ivory",
    label: "Giấy ngà",
    gradientColors: ["#fbfbe8", "#f1f0d8"],
    textColor: "#00003c",
    accentColor: "#9c7424",
    metaColor: "#535446",
    borderColor: "rgba(156, 116, 36, 0.22)",
    swatchColor: "#f6f6ea",
    hasLeftAccentBar: true,
  },
  {
    id: "navy",
    label: "Đêm xanh",
    gradientColors: ["#00003c", "#14225c"],
    textColor: "#fbfbe8",
    accentColor: "#e9c176",
    metaColor: "rgba(251, 251, 232, 0.78)",
    borderColor: "rgba(233, 193, 118, 0.30)",
    swatchColor: "#0b144a",
    hasInnerFrame: true,
  },
  {
    id: "gold",
    label: "Hoàng hôn",
    gradientColors: ["#f9f0dc", "#e7c986"],
    textColor: "#241b0a",
    accentColor: "#7c5612",
    metaColor: "#584420",
    borderColor: "rgba(124, 86, 18, 0.25)",
    swatchColor: "#ebd299",
    hasLeftAccentBar: true,
  },
  {
    id: "olive",
    label: "Xanh ô-liu",
    gradientColors: ["#223124", "#394d3b"],
    textColor: "#f6f6ea",
    accentColor: "#e5c37a",
    metaColor: "rgba(246, 246, 234, 0.76)",
    borderColor: "rgba(229, 195, 122, 0.28)",
    swatchColor: "#2e4030",
    hasInnerFrame: true,
  },
  {
    id: "night",
    label: "Tĩnh nguyện",
    gradientColors: ["#1b1d14", "#2b2d20"],
    textColor: "#efefd7",
    accentColor: "#e9c176",
    metaColor: "rgba(239, 239, 215, 0.72)",
    borderColor: "rgba(233, 193, 118, 0.25)",
    swatchColor: "#23251a",
    hasInnerFrame: true,
  },
  {
    id: "photo",
    label: "Ảnh từ máy",
    gradientColors: ["#1d2028", "#2d323e"],
    textColor: "#ffffff",
    accentColor: "#f0cf88",
    metaColor: "rgba(255, 255, 255, 0.85)",
    borderColor: "rgba(255, 255, 255, 0.28)",
    swatchColor: "#3a4052",
  },
];

export const SHARE_RATIO_OPTIONS: {
  id: ShareRatio;
  label: string;
  aspectRatio: number;
  exportWidth: number;
  exportHeight: number;
}[] = [
  { id: "1:1", label: "Vuông 1:1", aspectRatio: 1, exportWidth: 1080, exportHeight: 1080 },
  { id: "4:5", label: "Chân dung 4:5", aspectRatio: 4 / 5, exportWidth: 1080, exportHeight: 1350 },
  { id: "9:16", label: "Toàn màn 9:16", aspectRatio: 9 / 16, exportWidth: 1080, exportHeight: 1920 },
];

/**
 * Tính cỡ chữ tự động theo độ dài văn bản tiếng Việt + tỷ lệ khung + tùy chọn của người dùng.
 * Đảm bảo dấu tiếng Việt không chồng chéo (lineHeight tối thiểu 1.55x).
 */
export function computeShareTypography(
  totalChars: number,
  ratio: ShareRatio,
  scale: ShareFontScale
): { fontSize: number; lineHeight: number } {
  let baseSize: number;
  if (totalChars <= 70) {
    baseSize = 24;
  } else if (totalChars <= 140) {
    baseSize = 20;
  } else if (totalChars <= 240) {
    baseSize = 17.5;
  } else if (totalChars <= 380) {
    baseSize = 15.5;
  } else {
    baseSize = 13.5;
  }

  // Khung cao (4:5, 9:16) cho phép chữ thoáng hơn một chút
  if (ratio === "9:16") {
    baseSize += 1.5;
  } else if (ratio === "4:5") {
    baseSize += 0.5;
  }

  const scaleDelta = scale === "small" ? -2 : scale === "large" ? 2.5 : 0;
  const fontSize = Math.max(12, Math.min(28, Math.round((baseSize + scaleDelta) * 2) / 2));
  const lineHeight = Math.ceil(fontSize * 1.58);

  return { fontSize, lineHeight };
}
