import { HighlightColorId, ThemeMode } from "../types";

export interface ThemePalette {
  mode: ThemeMode;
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

  // Brand & Accents
  primary: string;
  primaryContainer: string;
  onPrimary: string;
  secondary: string;
  secondarySoft: string;
  onSecondary: string;
  tertiary: string;

  // Text (verified >= 4.5:1 contrast against surfaces)
  text: string;
  textMuted: string;
  textSubtle: string;

  // Borders & Semantic
  border: string;
  borderSubtle: string;
  destructive: string;
  destructiveSoft: string;
  scrim: string;

  // Highlight swatches adapted per theme so scripture text stays crisp
  highlights: Record<HighlightColorId, { bg: string; swatch: string; label: string }>;
}

export const THEME_PALETTES: Record<ThemeMode, ThemePalette> = {
  light: {
    mode: "light",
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
    secondary: "#8c671c",
    secondarySoft: "#f3e6c8",
    onSecondary: "#ffffff",
    tertiary: "#436b38",

    text: "#1b1d0e",
    textMuted: "#4a4b3f",
    textSubtle: "#6a6b5c",

    border: "rgba(198, 197, 213, 0.45)",
    borderSubtle: "rgba(198, 197, 213, 0.24)",
    destructive: "#b3261e",
    destructiveSoft: "#fbe9e7",
    scrim: "rgba(27, 29, 14, 0.45)",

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
    secondary: "#8f611b",
    secondarySoft: "#e7d3b0",
    onSecondary: "#faf2e4",
    tertiary: "#48683a",

    text: "#2f2317",
    textMuted: "#5c4a38",
    textSubtle: "#77634d",

    border: "rgba(143, 97, 27, 0.24)",
    borderSubtle: "rgba(143, 97, 27, 0.14)",
    destructive: "#a52a22",
    destructiveSoft: "#f3dedb",
    scrim: "rgba(47, 35, 23, 0.48)",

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
    primaryContainer: "#3b3f66",
    onPrimary: "#1c1e15",
    secondary: "#e9c176",
    secondarySoft: "rgba(233, 193, 118, 0.18)",
    onSecondary: "#1c1e15",
    tertiary: "#97c687",

    text: "#efefd7",
    textMuted: "#c5c5b0",
    textSubtle: "#9e9f8b",

    border: "rgba(239, 239, 215, 0.16)",
    borderSubtle: "rgba(239, 239, 215, 0.09)",
    destructive: "#f28b82",
    destructiveSoft: "rgba(242, 139, 130, 0.16)",
    scrim: "rgba(0, 0, 0, 0.68)",

    highlights: {
      gold: { bg: "rgba(233, 193, 118, 0.28)", swatch: "#e9c176", label: "Vàng ấm" },
      sage: { bg: "rgba(151, 198, 135, 0.26)", swatch: "#97c687", label: "Xanh lá" },
      sky: { bg: "rgba(147, 194, 240, 0.26)", swatch: "#93c2f0", label: "Xanh trời" },
      rose: { bg: "rgba(236, 168, 179, 0.28)", swatch: "#eca8b3", label: "Hồng phấn" },
      amber: { bg: "rgba(240, 180, 125, 0.28)", swatch: "#f0b47d", label: "Cam nhạt" },
    },
  },
};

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

export const HIGHLIGHT_COLOR_LIST: HighlightColorId[] = [
  "gold",
  "sage",
  "sky",
  "rose",
  "amber",
];

export const THEME_MODE_LIST: ThemeMode[] = ["light", "sepia", "dark"];
