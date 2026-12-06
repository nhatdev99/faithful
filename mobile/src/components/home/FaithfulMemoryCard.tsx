import { ChevronRight, History, X } from "lucide-react-native";
import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { FaithfulMemory } from "../../types";
import { formatShortDateVi } from "../../utils/date-format";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

interface FaithfulMemoryCardProps {
  memory: FaithfulMemory | null;
  onOpenDiary: (dateKey: string) => void;
  onDismiss: () => void;
}

export function FaithfulMemoryCard({
  memory,
  onOpenDiary,
  onDismiss,
}: FaithfulMemoryCardProps) {
  const { theme } = useTheme();

  if (!memory) return null;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.surfaceLow,
          borderColor: theme.borderSubtle,
        },
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.kickerRow}>
          <History size={14} color={theme.secondary} strokeWidth={2.2} />
          <Text style={[styles.kicker, { color: theme.secondary }]}>
            Ký ức Thành Tín • {memory.relativeLabel}
          </Text>
        </View>

        <AppPressable
          onPress={onDismiss}
          haptic="selection"
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Ẩn thẻ ký ức hôm nay"
          style={styles.dismissBtn}
        >
          <X size={16} color={theme.textSubtle} />
        </AppPressable>
      </View>

      <AppPressable
        onPress={() => onOpenDiary(memory.dateKey)}
        haptic="selection"
        pressedScale={0.985}
        accessibilityRole="button"
        accessibilityLabel={`Xem lại nhật ký ngày ${formatShortDateVi(memory.dateKey)}`}
        style={styles.bodyPress}
      >
        <Text style={[styles.title, { color: theme.primary }]}>
          {memory.title}
        </Text>
        <Text
          numberOfLines={3}
          style={[styles.excerpt, { color: theme.textMuted }]}
        >
          {memory.excerpt}
        </Text>

        <View style={styles.footerRow}>
          <Text style={[styles.metaText, { color: theme.textSubtle }]}>
            {formatShortDateVi(memory.dateKey)}
            {memory.reference ? ` • ${memory.reference}` : ""}
          </Text>
          <View style={styles.ctaRow}>
            <Text style={[styles.ctaText, { color: theme.secondary }]}>
              Xem lại ngày đó
            </Text>
            <ChevronRight size={14} color={theme.secondary} />
          </View>
        </View>
      </AppPressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  kickerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  kicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 0.7,
    textTransform: "uppercase",
    flexShrink: 1,
  },
  dismissBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  bodyPress: {
    gap: 6,
  },
  title: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 15.5,
  },
  excerpt: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 14,
    lineHeight: 22,
  },
  footerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 4,
  },
  metaText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
    flexShrink: 1,
  },
  ctaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  ctaText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
});
