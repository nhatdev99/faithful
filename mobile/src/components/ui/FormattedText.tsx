import React from "react";
import { Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { useTheme } from "./ThemeContext";

interface FormattedTextProps {
  content: string;
  maxLines?: number;
}

function renderInlineSpans(
  text: string,
  baseColor: string,
  accentColor: string,
  fontSize: number
) {
  // Phân tách **đậm** và *nghiêng* đơn giản, an toàn không cần DOM
  const tokens = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);

  return tokens.map((token, idx) => {
    if (token.startsWith("**") && token.endsWith("**") && token.length > 4) {
      return (
        <Text
          key={idx}
          style={{
            fontFamily: FONT_FAMILY.sansBold,
            color: accentColor,
            fontSize,
          }}
        >
          {token.slice(2, -2)}
        </Text>
      );
    }
    if (token.startsWith("*") && token.endsWith("*") && token.length > 2) {
      return (
        <Text
          key={idx}
          style={{
            fontFamily: FONT_FAMILY.serifItalic,
            color: baseColor,
            fontSize,
          }}
        >
          {token.slice(1, -1)}
        </Text>
      );
    }
    return (
      <Text key={idx} style={{ color: baseColor, fontSize }}>
        {token}
      </Text>
    );
  });
}

/**
 * Hiển thị nội dung ghi chú / bài giảng có định dạng (tiêu đề, in đậm, in nghiêng, trích dẫn, gạch đầu dòng)
 * hoàn toàn native, không cần HTML/DOM.
 */
export function FormattedText({ content, maxLines }: FormattedTextProps) {
  const { theme } = useTheme();

  if (maxLines !== undefined) {
    const plain = content
      .replace(/^#{1,3}\s+/gm, "")
      .replace(/^>\s+/gm, "")
      .replace(/^-\s+/gm, "• ")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\*([^*]+)\*/g, "$1")
      .replace(/\n+/g, " ")
      .trim();

    return (
      <Text
        numberOfLines={maxLines}
        style={{
          fontFamily: FONT_FAMILY.sansRegular,
          fontSize: 14,
          lineHeight: 22,
          color: theme.textMuted,
        }}
      >
        {plain}
      </Text>
    );
  }

  const lines = (content || "").split("\n");

  return (
    <View style={{ gap: 8 }}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) {
          return <View key={idx} style={{ height: 4 }} />;
        }

        if (line.startsWith("### ") || line.startsWith("## ") || line.startsWith("# ")) {
          const text = line.replace(/^#{1,3}\s+/, "");
          return (
            <Text
              key={idx}
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: line.startsWith("# ") ? 20 : 17,
                lineHeight: 28,
                color: theme.primary,
                marginTop: 4,
              }}
            >
              {text}
            </Text>
          );
        }

        if (line.startsWith("> ")) {
          return (
            <View
              key={idx}
              style={{
                borderLeftWidth: 3,
                borderLeftColor: theme.secondary,
                paddingLeft: 12,
                paddingVertical: 4,
                backgroundColor: theme.surfaceLow,
                borderRadius: 6,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifItalic,
                  fontSize: 15,
                  lineHeight: 24,
                  color: theme.text,
                }}
              >
                {line.slice(2)}
              </Text>
            </View>
          );
        }

        if (line.startsWith("- ")) {
          return (
            <View
              key={idx}
              style={{
                flexDirection: "row",
                alignItems: "flex-start",
                gap: 8,
                paddingLeft: 4,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 15,
                  color: theme.secondary,
                  lineHeight: 24,
                }}
              >
                •
              </Text>
              <Text
                style={{
                  flex: 1,
                  fontFamily: FONT_FAMILY.sansRegular,
                  fontSize: 15,
                  lineHeight: 24,
                  color: theme.text,
                }}
              >
                {renderInlineSpans(line.slice(2), theme.text, theme.primary, 15)}
              </Text>
            </View>
          );
        }

        return (
          <Text
            key={idx}
            style={{
              fontFamily: FONT_FAMILY.sansRegular,
              fontSize: 15,
              lineHeight: 24,
              color: theme.text,
            }}
          >
            {renderInlineSpans(line, theme.text, theme.primary, 15)}
          </Text>
        );
      })}
    </View>
  );
}
