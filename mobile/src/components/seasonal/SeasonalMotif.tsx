import { ArrowRight } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { FONT_FAMILY } from "../../constants/theme";
import { SeasonalMotifKind } from "../../types";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

interface SeasonalGlyphProps {
  motif: SeasonalMotifKind;
  size?: number;
  color: string;
}

/**
 * Biểu tượng nét mảnh tối giản theo chuẩn thẩm mỹ Sacred Grace cho 7 kỳ lễ Đạo Tin Lành.
 */
export function SeasonalGlyph({ motif, size = 20, color }: SeasonalGlyphProps) {
  const stroke = 1.85;

  switch (motif) {
    case "blossom":
      // Hoa mai 5 cánh Xuân Cảm Tạ
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="2.2" fill={color} />
          <Circle cx="12" cy="6.2" r="2.6" stroke={color} strokeWidth={stroke} />
          <Circle cx="17.5" cy="10.2" r="2.6" stroke={color} strokeWidth={stroke} />
          <Circle cx="15.4" cy="16.6" r="2.6" stroke={color} strokeWidth={stroke} />
          <Circle cx="8.6" cy="16.6" r="2.6" stroke={color} strokeWidth={stroke} />
          <Circle cx="6.5" cy="10.2" r="2.6" stroke={color} strokeWidth={stroke} />
        </Svg>
      );
    case "cross":
      // Thập tự giá trang nghiêm Mùa Thương Khó
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line
            x1="12"
            y1="3"
            x2="12"
            y2="21"
            stroke={color}
            strokeWidth={stroke + 0.3}
            strokeLinecap="round"
          />
          <Line
            x1="6.5"
            y1="8.8"
            x2="17.5"
            y2="8.8"
            stroke={color}
            strokeWidth={stroke + 0.3}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "sunrise":
      // Bình minh Phục Sinh (mặt trời rạng sáng trên đường chân trời)
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 17H20"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Path
            d="M7 17C7 14.2 9.2 12 12 12C14.8 12 17 14.2 17 17"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Line x1="12" y1="5" x2="12" y2="8.5" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
          <Line x1="6.8" y1="8.5" x2="8.8" y2="10.5" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
          <Line x1="17.2" y1="8.5" x2="15.2" y2="10.5" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
        </Svg>
      );
    case "flame":
      // Ngọn lửa Đức Thánh Linh Lễ Ngũ Tuần
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2.8C12 2.8 17.2 7.5 17.2 12.8C17.2 16.2 14.9 19.6 12 21C9.1 19.6 6.8 16.2 6.8 12.8C6.8 10.6 7.8 8.7 9.1 7.4C9.1 9.1 10.2 10.1 11 10.3C10.5 7.7 11.2 5.1 12 2.8Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 13.8C13.2 14.9 13.7 16.4 12 18.2C10.3 16.4 10.8 14.9 12 13.8Z"
            fill={color}
          />
        </Svg>
      );
    case "wheat":
      // Bông lúa Mùa Gặt & Lễ Cảm Tạ
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Line x1="12" y1="4" x2="12" y2="21" stroke={color} strokeWidth={stroke} strokeLinecap="round" />
          <Path d="M12 7C9.5 6.5 8 5.2 7.5 3.8C9.8 4 11.4 5.2 12 7Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
          <Path d="M12 7C14.5 6.5 16 5.2 16.5 3.8C14.2 4 12.6 5.2 12 7Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
          <Path d="M12 11.5C9.2 11 7.6 9.6 7 8C9.5 8.3 11.2 9.6 12 11.5Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
          <Path d="M12 11.5C14.8 11 16.4 9.6 17 8C14.5 8.3 12.8 9.6 12 11.5Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
          <Path d="M12 16C9.4 15.5 7.8 14.2 7.2 12.6C9.6 13 11.2 14.2 12 16Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
          <Path d="M12 16C14.6 15.5 16.2 14.2 16.8 12.6C14.4 13 12.8 14.2 12 16Z" stroke={color} strokeWidth={1.5} strokeLinejoin="round" />
        </Svg>
      );
    case "star_snow":
      // Ngôi sao Bết-lê-hem 4 cánh Mùa Giáng Sinh
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2.5L13.9 9.6L21 11.5L13.9 13.4L12 20.5L10.1 13.4L3 11.5L10.1 9.6L12 2.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
          <Circle cx="18.2" cy="5.5" r="1.1" fill={color} />
          <Circle cx="5.8" cy="17.5" r="0.9" fill={color} />
        </Svg>
      );
    case "none":
    default:
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Circle cx="12" cy="12" r="6.5" stroke={color} strokeWidth={stroke} />
          <Circle cx="12" cy="12" r="2" fill={color} />
        </Svg>
      );
  }
}

interface SeasonalBannerCardProps {
  onOpenSeasonVerse: (bookId: string, chapter: number, verse: number) => void;
}

/**
 * Biểu ngữ mùa lễ Tin Lành trang nhã trên Trang chủ.
 * Chỉ hiển thị khi đang trong kỳ lễ (hoặc người dùng chọn thủ công một mùa lễ khác `default`).
 */
export function SeasonalBannerCard({
  onOpenSeasonVerse,
}: SeasonalBannerCardProps) {
  const { theme, activeSeason, seasonMeta } = useTheme();

  if (activeSeason === "default") {
    return null;
  }

  return (
    <AppPressable
      onPress={() =>
        onOpenSeasonVerse(
          seasonMeta.bookId,
          seasonMeta.chapter,
          seasonMeta.verse
        )
      }
      accessibilityRole="button"
      accessibilityLabel={`${seasonMeta.badgeLabel}. Đọc ${seasonMeta.verseRef}`}
      style={[
        styles.banner,
        {
          backgroundColor: theme.surfaceLow,
          borderColor: theme.border,
        },
      ]}
    >

      <View
        style={[
          styles.iconBox,
          { backgroundColor: theme.secondarySoft },
        ]}
      >
        <SeasonalGlyph
          motif={seasonMeta.motif}
          size={20}
          color={theme.secondary}
        />
      </View>

      <View style={styles.content}>
        <Text
          numberOfLines={1}
          style={[styles.kicker, { color: theme.secondary }]}
        >
          {seasonMeta.badgeLabel}
        </Text>
        <Text
          numberOfLines={2}
          style={[styles.verseText, { color: theme.primary }]}
        >
          “{seasonMeta.verseText}”
        </Text>
        <Text style={[styles.verseRef, { color: theme.textMuted }]}>
          — {seasonMeta.verseRef}
        </Text>
      </View>

      <ArrowRight size={16} color={theme.textSubtle} />
    </AppPressable>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderWidth: 1,
    gap: 12,
    overflow: "hidden",
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 13,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    flex: 1,
    gap: 3,
  },
  kicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: "uppercase",
  },
  verseText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 13.5,
    lineHeight: 20,
  },
  verseRef: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11.5,
  },
});
