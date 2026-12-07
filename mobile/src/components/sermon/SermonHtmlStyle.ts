import type {
  EnrichedTextHtmlStyle,
  HtmlStyle,
  TextShortcut,
} from "react-native-enriched-html";
import { ThemePalette } from "../../constants/theme";

/**
 * Phím gõ tắt kiểu Notion: gõ ở đầu dòng là tự biến thành định dạng trực quan ngay lập tức,
 * không bao giờ phải nhìn ký tự Markdown thô.
 */
export const SERMON_TEXT_SHORTCUTS: TextShortcut[] = [
  { trigger: "# ", style: "h1" },
  { trigger: "## ", style: "h2" },
  { trigger: "### ", style: "h3" },
  { trigger: "- ", style: "unordered_list" },
  { trigger: "* ", style: "unordered_list" },
  { trigger: "1. ", style: "ordered_list" },
  { trigger: "[] ", style: "checkbox_list" },
  { trigger: "> ", style: "blockquote" },
];

export function buildSermonEditorHtmlStyle(
  theme: ThemePalette,
  baseFontSize = 16
): HtmlStyle {
  return {
    h1: {
      fontSize: Math.round(baseFontSize * 1.48),
      bold: true,
    },
    h2: {
      fontSize: Math.round(baseFontSize * 1.28),
      bold: true,
    },
    h3: {
      fontSize: Math.round(baseFontSize * 1.14),
      bold: true,
    },
    blockquote: {
      borderColor: theme.secondary,
      borderWidth: 3.5,
      gapWidth: 14,
      color: theme.textMuted,
    },
    ul: {
      bulletColor: theme.secondary,
      bulletSize: 6,
      marginLeft: 14,
      gapWidth: 10,
    },
    ol: {
      markerColor: theme.secondary,
      markerFontWeight: "700",
      marginLeft: 14,
      gapWidth: 10,
    },
    ulCheckbox: {
      boxSize: 18,
      gapWidth: 10,
      marginLeft: 10,
      boxColor: theme.secondary,
    },
    a: {
      color: theme.primary,
      textDecorationLine: "underline",
    },
    code: {
      color: theme.primary,
      backgroundColor: theme.surfaceContainer,
    },
    codeblock: {
      color: theme.text,
      backgroundColor: theme.surfaceLow,
      borderRadius: 10,
    },
    mention: {
      color: theme.secondary,
      backgroundColor: theme.secondarySoft,
      textDecorationLine: "none",
      borderRadius: 6,
    },
  };
}

export function buildSermonReaderHtmlStyle(
  theme: ThemePalette,
  baseFontSize = 17
): EnrichedTextHtmlStyle {
  const base = buildSermonEditorHtmlStyle(theme, baseFontSize);
  return {
    ...base,
    a: {
      color: theme.primary,
      textDecorationLine: "underline",
      pressColor: theme.secondary,
    },
    mention: {
      color: theme.secondary,
      backgroundColor: theme.secondarySoft,
      textDecorationLine: "none",
      borderRadius: 6,
      pressColor: theme.onSecondary,
      pressBackgroundColor: theme.secondary,
    },
  };
}
