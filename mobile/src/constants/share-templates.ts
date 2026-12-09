import {
  SeasonalThemeId,
  ShareFontScale,
  ShareRatio,
  ShareTemplateId,
} from "../types";
import { SEASONAL_THEMES } from "./seasonal-themes";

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
    accentColor: "#7d5912",
    metaColor: "#4a4b3f",
    borderColor: "rgba(125, 89, 18, 0.26)",
    swatchColor: "#f6f6ea",
    hasLeftAccentBar: true,
  },
  {
    id: "navy",
    label: "Đêm xanh",
    gradientColors: ["#00003c", "#14225c"],
    textColor: "#fbfbe8",
    accentColor: "#e9c176",
    metaColor: "rgba(251, 251, 232, 0.82)",
    borderColor: "rgba(233, 193, 118, 0.30)",
    swatchColor: "#0b144a",
    hasInnerFrame: true,
  },
  {
    id: "gold",
    label: "Hoàng hôn",
    gradientColors: ["#f9f0dc", "#e7c986"],
    textColor: "#241b0a",
    accentColor: "#634107",
    metaColor: "#493718",
    borderColor: "rgba(99, 65, 7, 0.28)",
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
    id: "unsplash",
    label: "Unsplash",
    gradientColors: ["#172236", "#2c3d59"],
    textColor: "#ffffff",
    accentColor: "#f2d28b",
    metaColor: "rgba(255, 255, 255, 0.88)",
    borderColor: "rgba(255, 255, 255, 0.28)",
    swatchColor: "#263a5c",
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

/**
 * Trả về danh sách mẫu nền chia sẻ ảnh; nếu đang trong kỳ lễ Tin Lành sẽ tự đặt thêm
 * mẫu nền độc quyền của kỳ lễ ở vị trí đầu tiên.
 */
export function getShareTemplatesForSeason(
  seasonId: SeasonalThemeId
): ShareTemplate[] {
  const seasonalTpl = SEASONAL_THEMES[seasonId]?.shareTemplate;
  if (!seasonalTpl) return SHARE_TEMPLATES;
  return [seasonalTpl, ...SHARE_TEMPLATES];
}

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
 * Tính cỡ chữ tự động theo độ dài văn bản tiếng Việt + tỷ lệ khung + chiều rộng thực tế của thẻ xem trước.
 * Đảm bảo tỷ lệ 9:16 (bề ngang hẹp hơn ~40% so với 1:1) co chữ cân đối, không bị tràn hay cắt chữ,
 * đồng thời giữ dấu tiếng Việt rõ nét (lineHeight tối thiểu 1.52x).
 */
export function computeShareTypography(
  totalChars: number,
  ratio: ShareRatio,
  scale: ShareFontScale,
  cardWidth = 320
): { fontSize: number; lineHeight: number } {
  let baseSize: number;
  if (totalChars <= 70) {
    baseSize = 23;
  } else if (totalChars <= 140) {
    baseSize = 19.5;
  } else if (totalChars <= 240) {
    baseSize = 17;
  } else if (totalChars <= 380) {
    baseSize = 15;
  } else {
    baseSize = 13.5;
  }

  // Co theo tỷ lệ chiều rộng thực tế của thẻ (chuẩn tham chiếu 320px) để 9:16 không bị quá khổ
  const widthFactor = Math.max(0.66, Math.min(1.06, cardWidth / 320));
  const ratioBoost = ratio === "4:5" ? 1.02 : ratio === "9:16" ? 1.04 : 1;

  const scaleDelta = scale === "small" ? -1.8 : scale === "large" ? 2.0 : 0;
  const rawSize = baseSize * widthFactor * ratioBoost + scaleDelta;

  const fontSize = Math.max(11, Math.min(26, Math.round(rawSize * 2) / 2));
  const lineHeight = Math.ceil(fontSize * 1.54);

  return { fontSize, lineHeight };
}
