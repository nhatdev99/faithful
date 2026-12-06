import { HighlightColorId, SeasonalThemeId, ThemeMode } from "../types";
import { SEASONAL_THEMES } from "./seasonal-themes";

export interface ThemePalette {
  mode: ThemeMode;
  seasonId: SeasonalThemeId;
  label: string;
  isDark: boolean;
  statusBarStyle: "dark" | "light";

  // Surfaces (Sacred Grace tonal layering — no harsh borders)
  background: string;
  surface: string;
  surfaceLow: string;
  surfaceContainer: string;
  surfaceHigh: string;
  surfaceHighest: string;
  card: string;

  // Brand & Accents (verified >= 4.5:1 AA against all paired surfaces)
  primary: string;
  primaryContainer: string;
  onPrimary: string;
  secondary: string;
  secondarySoft: string;
  onSecondary: string;
  tertiary: string;

  // Featured high-emphasis cards (e.g. "Tiếp tục đọc", "Đi thẳng tới đoạn")
  // Always guaranteed >= 7:1 AAA legibility across all 21 surface x season combinations
  featuredCard: string;
  onFeaturedCard: string;
  onFeaturedCardAccent: string;
  featuredActionBg: string;
  onFeaturedAction: string;

  // Text (verified >= 4.5:1 AA; body text >= 7:1 AAA)
  text: string;
  textMuted: string;
  textSubtle: string;

  // Borders, Controls & Semantic
  border: string;
  borderSubtle: string;
  switchThumb: string;
  destructive: string;
  destructiveSoft: string;
  scrim: string;

  // Highlight swatches adapted per theme so scripture text & verse numbers stay crisp
  highlights: Record<HighlightColorId, { bg: string; swatch: string; label: string }>;
}

export const THEME_PALETTES: Record<ThemeMode, ThemePalette> = {
  light: {
    mode: "light",
    seasonId: "default",
    label: "Sáng",
    isDark: false,
    statusBarStyle: "dark",

    background: "#f6f6ea",
    surface: "#fbfbe2",
    surfaceLow: "#f5f5dc",
    surfaceContainer: "#efefd7",
    surfaceHigh: "#eaead1",
    surfaceHighest: "#e4e4cc",
    card: "#ffffff",

    primary: "#00003c",
    primaryContainer: "#181d5c",
    onPrimary: "#ffffff",
    secondary: "#7d5912",
    secondarySoft: "#f3e6c8",
    onSecondary: "#ffffff",
    tertiary: "#3b6131",

    featuredCard: "#00003c",
    onFeaturedCard: "#ffffff",
    onFeaturedCardAccent: "#f2cf84",
    featuredActionBg: "#ffffff",
    onFeaturedAction: "#00003c",

    text: "#1b1d0e",
    textMuted: "#4a4b3f",
    textSubtle: "#626354",

    border: "rgba(130, 129, 148, 0.34)",
    borderSubtle: "rgba(130, 129, 148, 0.20)",
    switchThumb: "#ffffff",
    destructive: "#b3261e",
    destructiveSoft: "#fbe9e7",
    scrim: "rgba(27, 29, 14, 0.48)",

    highlights: {
      gold: { bg: "rgba(233, 193, 118, 0.38)", swatch: "#e9c176", label: "Vàng ấm" },
      sage: { bg: "rgba(143, 188, 134, 0.34)", swatch: "#8fbc86", label: "Xanh lá" },
      sky: { bg: "rgba(144, 185, 224, 0.34)", swatch: "#8eb8e0", label: "Xanh trời" },
      rose: { bg: "rgba(227, 162, 171, 0.34)", swatch: "#e3a2ab", label: "Hồng phấn" },
      amber: { bg: "rgba(235, 178, 128, 0.38)", swatch: "#ebb280", label: "Cam nhạt" },
    },
  },
  sepia: {
    mode: "sepia",
    seasonId: "default",
    label: "Giấy ấm",
    isDark: false,
    statusBarStyle: "dark",

    background: "#f1e6d2",
    surface: "#f6ecd9",
    surfaceLow: "#eadbc2",
    surfaceContainer: "#e3d2b5",
    surfaceHigh: "#dac6a6",
    surfaceHighest: "#d2bc98",
    card: "#faf2e4",

    primary: "#2e2014",
    primaryContainer: "#4a3320",
    onPrimary: "#faf2e4",
    secondary: "#754b0c",
    secondarySoft: "#e7d3b0",
    onSecondary: "#faf2e4",
    tertiary: "#3f5d32",

    featuredCard: "#2e2014",
    onFeaturedCard: "#faf2e4",
    onFeaturedCardAccent: "#f0cc85",
    featuredActionBg: "#faf2e4",
    onFeaturedAction: "#2e2014",

    text: "#2f2317",
    textMuted: "#574534",
    textSubtle: "#66523d",

    border: "rgba(117, 75, 12, 0.28)",
    borderSubtle: "rgba(117, 75, 12, 0.16)",
    switchThumb: "#ffffff",
    destructive: "#9e251d",
    destructiveSoft: "#f3dedb",
    scrim: "rgba(47, 35, 23, 0.50)",

    highlights: {
      gold: { bg: "rgba(224, 178, 86, 0.40)", swatch: "#dfb154", label: "Vàng ấm" },
      sage: { bg: "rgba(130, 173, 120, 0.35)", swatch: "#82ad78", label: "Xanh lá" },
      sky: { bg: "rgba(128, 168, 206, 0.35)", swatch: "#80a8ce", label: "Xanh trời" },
      rose: { bg: "rgba(216, 146, 155, 0.36)", swatch: "#d8929b", label: "Hồng phấn" },
      amber: { bg: "rgba(224, 159, 102, 0.38)", swatch: "#e09f66", label: "Cam nhạt" },
    },
  },
  dark: {
    mode: "dark",
    seasonId: "default",
    label: "Tối",
    isDark: true,
    statusBarStyle: "light",

    background: "#1c1e15",
    surface: "#23251a",
    surfaceLow: "#292c1f",
    surfaceContainer: "#303324",
    surfaceHigh: "#393d2b",
    surfaceHighest: "#434734",
    card: "#282b1e",

    primary: "#e8e6cf",
    primaryContainer: "#2b3054",
    onPrimary: "#1c1e15",
    secondary: "#e9c176",
    secondarySoft: "rgba(233, 193, 118, 0.18)",
    onSecondary: "#1c1e15",
    tertiary: "#97c687",

    featuredCard: "#2b3054",
    onFeaturedCard: "#efefd7",
    onFeaturedCardAccent: "#e9c176",
    featuredActionBg: "#e9c176",
    onFeaturedAction: "#1c1e15",

    text: "#efefd7",
    textMuted: "#c8c8b4",
    textSubtle: "#a6a792",

    border: "rgba(239, 239, 215, 0.20)",
    borderSubtle: "rgba(239, 239, 215, 0.12)",
    switchThumb: "#f6f6ea",
    destructive: "#f28b82",
    destructiveSoft: "rgba(242, 139, 130, 0.18)",
    scrim: "rgba(0, 0, 0, 0.72)",

    highlights: {
      gold: { bg: "rgba(233, 193, 118, 0.28)", swatch: "#e9c176", label: "Vàng ấm" },
      sage: { bg: "rgba(151, 198, 135, 0.26)", swatch: "#97c687", label: "Xanh lá" },
      sky: { bg: "rgba(147, 194, 240, 0.26)", swatch: "#93c2f0", label: "Xanh trời" },
      rose: { bg: "rgba(236, 168, 179, 0.28)", swatch: "#eca8b3", label: "Hồng phấn" },
      amber: { bg: "rgba(240, 180, 125, 0.28)", swatch: "#f0b47d", label: "Cam nhạt" },
    },
  },
};

/**
 * Kết hợp Trục 1 (Nền đọc Sáng/Giấy ấm/Tối) với Trục 2 (Sắc thái 7 Kỳ lễ Tin Lành)
 * thành 1 trong 21 bảng màu chuẩn Sacred Grace đạt tương phản WCAG AA/AAA.
 */
export function resolveThemePalette(
  mode: ThemeMode,
  seasonId: SeasonalThemeId = "default"
): ThemePalette {
  const base = THEME_PALETTES[mode] ?? THEME_PALETTES.light;
  const season = SEASONAL_THEMES[seasonId];
  if (!season || !season.overrides) {
    return base;
  }
  const overrides = season.overrides[mode] ?? season.overrides.light;
  return {
    ...base,
    seasonId,
    ...overrides,
  };
}

export const FONT_FAMILY = {
  serifRegular: "NotoSerif_400Regular",
  serifItalic: "NotoSerif_400Regular_Italic",
  serifBold: "NotoSerif_700Bold",
  serifBoldItalic: "NotoSerif_700Bold_Italic",
  sansRegular: "Manrope_400Regular",
  sansMedium: "Manrope_500Medium",
  sansSemiBold: "Manrope_600SemiBold",
  sansBold: "Manrope_700Bold",
} as const;

export const SPACE = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
} as const;

export const RADIUS = {
  sm: 10,
  md: 14,
  lg: 18,
  xl: 22,
  full: 999,
} as const;

export const TOUCH_TARGET = {
  min: 44,
  comfortable: 48,
  actionTile: 56,
  quickTile: 78,
} as const;

export const BUTTON_PADDING = {
  quickTile: {
    paddingVertical: 14,
    paddingHorizontal: 6,
    minHeight: TOUCH_TARGET.quickTile,
    borderRadius: 16,
    gap: 8,
  },
  selectionBar: {
    margin: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 22,
    gap: 12,
  },
  selectionAction: {
    minHeight: TOUCH_TARGET.actionTile,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 14,
    gap: 6,
  },
  cta: {
    minHeight: TOUCH_TARGET.comfortable,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    gap: 8,
  },
  compact: {
    minHeight: TOUCH_TARGET.min,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    gap: 6,
  },
  settingRow: {
    minHeight: TOUCH_TARGET.comfortable,
    paddingVertical: 8,
  },
} as const;

export const HIGHLIGHT_COLOR_LIST: HighlightColorId[] = [
  "gold",
  "sage",
  "sky",
  "rose",
  "amber",
];

export const THEME_MODE_LIST: ThemeMode[] = ["light", "sepia", "dark"];
