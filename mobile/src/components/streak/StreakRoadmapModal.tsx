import { useRouter } from "expo-router";
import { BookOpen, Check, Lock, X } from "lucide-react-native";
import React from "react";
import { Modal, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ARMOR_STARTER_PROMPT,
  ARMOR_TIERS,
  getArmorProgress,
} from "../../constants/streak-tiers";
import { FONT_FAMILY } from "../../constants/theme";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { Streak } from "../../types";
import { AppButton } from "../ui/AppButton";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";
import { ArmorBadge } from "./ArmorBadge";

interface StreakRoadmapModalProps {
  visible: boolean;
  onClose: () => void;
  streak: Streak;
}

/**
 * Hộp thoại lộ trình 9 cấp "Mọi Khí Giới Của Đức Chúa Trời" (Ê-phê-sô 6:10–18).
 */
export function StreakRoadmapModal({
  visible,
  onClose,
  streak,
}: StreakRoadmapModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const goTo = useBibleReaderStore((s) => s.goTo);

  const progress = getArmorProgress(streak.currentStreak);

  const handleReadEphesians6 = async () => {
    onClose();
    await goTo("eph", 6, 10);
    router.navigate("/(tabs)/bible");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View style={[styles.sheet, { backgroundColor: theme.card }]}>
          {/* Sheet handle */}
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
          </View>

          {/* Header */}
          <View
            style={[
              styles.header,
              { borderBottomColor: theme.borderSubtle },
            ]}
          >
            <View style={styles.headerTextCol}>
              <Text style={[styles.headerTitle, { color: theme.primary }]}>
                Khí Giới Đức Chúa Trời
              </Text>
              <Text style={[styles.headerSub, { color: theme.textSubtle }]}>
                Ê-phê-sô 6:10–18 • Trang bị theo chuỗi ngày đọc liên tiếp
              </Text>
            </View>
            <AppPressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng lộ trình khí giới"
              style={[styles.closeBtn, { backgroundColor: theme.surfaceLow }]}
            >
              <X size={18} color={theme.primary} />
            </AppPressable>
          </View>

          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: 20,
              paddingTop: 18,
              paddingBottom: insets.bottom + 24,
              gap: 16,
            }}
          >
            {/* Current Equipped Armor Featured Card */}
            <View
              style={[
                styles.heroCard,
                { backgroundColor: theme.featuredCard },
              ]}
            >
              <View style={styles.heroTopRow}>
                <ArmorBadge
                  tierId={progress.currentTier?.id ?? "none"}
                  size="lg"
                  variant="featured"
                  glow={streak.todayReadCompleted}
                />
                <View style={styles.heroInfo}>
                  <Text
                    style={[
                      styles.heroKicker,
                      { color: theme.onFeaturedCardAccent },
                    ]}
                  >
                    {progress.currentTier
                      ? `Cấp ${progress.currentTier.level} / ${ARMOR_TIERS.length} đang mang`
                      : "Chưa trang bị hôm nay"}
                  </Text>
                  <Text
                    style={[styles.heroTitle, { color: theme.onFeaturedCard }]}
                  >
                    {progress.displayTitle}
                  </Text>
                  <Text
                    style={[styles.heroSub, { color: theme.onFeaturedCard }]}
                  >
                    {progress.nextTier
                      ? `Còn ${progress.daysToNext} ngày nữa đạt ${progress.nextTier.name}`
                      : "Bạn đã trang bị trọn bộ khí giới thiêng liêng!"}
                  </Text>
                </View>
              </View>

              <View style={styles.heroProgressTrack}>
                <View
                  style={{
                    width: `${Math.max(
                      streak.currentStreak > 0 ? 8 : 0,
                      Math.round(progress.progressRatio * 100)
                    )}%`,
                    height: "100%",
                    borderRadius: 4,
                    backgroundColor: theme.onFeaturedCardAccent,
                  }}
                />
              </View>

              <View style={styles.statsRow}>
                {[
                  { label: "Liên tiếp", value: `${streak.currentStreak} ngày` },
                  { label: "Kỷ lục", value: `${streak.longestStreak} ngày` },
                  { label: "Tổng cộng", value: `${streak.totalReadDays} ngày` },
                ].map((stat) => (
                  <View key={stat.label} style={styles.statBox}>
                    <Text
                      style={[
                        styles.statLabel,
                        { color: theme.onFeaturedCardAccent },
                      ]}
                    >
                      {stat.label}
                    </Text>
                    <Text
                      style={[
                        styles.statVal,
                        { color: theme.onFeaturedCard },
                      ]}
                    >
                      {stat.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Theme scripture banner */}
            <View
              style={[
                styles.scriptureCard,
                {
                  backgroundColor: theme.surfaceLow,
                  borderLeftColor: theme.secondary,
                },
              ]}
            >
              <Text style={[styles.scriptureText, { color: theme.text }]}>
                “{ARMOR_STARTER_PROMPT.verseText}”
              </Text>
              <View style={styles.scriptureFooter}>
                <Text
                  style={[styles.scriptureRef, { color: theme.secondary }]}
                >
                  — {ARMOR_STARTER_PROMPT.verseRef}
                </Text>
                <AppPressable
                  onPress={() => void handleReadEphesians6()}
                  haptic="light"
                  accessibilityRole="button"
                  accessibilityLabel="Đọc Ê-phê-sô chương 6"
                  style={[
                    styles.readEphBtn,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.border,
                    },
                  ]}
                >
                  <BookOpen size={14} color={theme.primary} />
                  <Text
                    style={[styles.readEphText, { color: theme.primary }]}
                  >
                    Đọc Ê-phê-sô 6
                  </Text>
                </AppPressable>
              </View>
            </View>

            {/* 9 Armor Tiers List */}
            <View style={styles.tiersCol}>
              {ARMOR_TIERS.map((tier) => {
                const isUnlocked = streak.currentStreak >= tier.minDays;
                const isCurrent = progress.currentTier?.id === tier.id;
                const isNext = progress.nextTier?.id === tier.id;

                return (
                  <View
                    key={tier.id}
                    style={[
                      styles.tierCard,
                      {
                        backgroundColor: isCurrent
                          ? theme.secondarySoft
                          : theme.surfaceLow,
                        borderWidth: isCurrent ? 1.5 : 1,
                        borderColor: isCurrent
                          ? theme.secondary
                          : theme.borderSubtle,
                      },
                    ]}
                  >
                    <View style={styles.tierTopRow}>
                      <ArmorBadge
                        tierId={tier.id}
                        size="md"
                        variant={isUnlocked ? "filled" : "locked"}
                      />

                      <View style={styles.tierTextCol}>
                        <View style={styles.tierTitleRow}>
                          <Text
                            style={[
                              styles.tierName,
                              {
                                color: isUnlocked
                                  ? theme.primary
                                  : theme.textMuted,
                              },
                            ]}
                          >
                            {tier.level}. {tier.name}
                          </Text>

                          <View
                            style={[
                              styles.daysBadge,
                              {
                                backgroundColor: isUnlocked
                                  ? theme.secondary
                                  : theme.surfaceContainer,
                              },
                            ]}
                          >
                            {isUnlocked ? (
                              <Check
                                size={11}
                                color={theme.onSecondary}
                                strokeWidth={3}
                              />
                            ) : (
                              <Lock size={11} color={theme.textSubtle} />
                            )}
                            <Text
                              style={[
                                styles.daysBadgeText,
                                {
                                  color: isUnlocked
                                    ? theme.onSecondary
                                    : theme.textSubtle,
                                },
                              ]}
                            >
                              {tier.minDays} ngày
                            </Text>
                          </View>
                        </View>

                        <Text
                          style={[
                            styles.tierSubtitle,
                            { color: theme.textMuted },
                          ]}
                        >
                          {tier.subtitle}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={[
                        styles.tierQuote,
                        {
                          color: isUnlocked ? theme.text : theme.textSubtle,
                        },
                      ]}
                    >
                      “{tier.verseText}” — {tier.verseRef}
                    </Text>

                    {isNext ? (
                      <View style={styles.nextGoalBox}>
                        <View
                          style={[
                            styles.nextGoalTrack,
                            { backgroundColor: theme.surfaceHigh },
                          ]}
                        >
                          <View
                            style={{
                              width: `${Math.max(
                                streak.currentStreak > 0 ? 8 : 0,
                                Math.round(progress.progressRatio * 100)
                              )}%`,
                              height: "100%",
                              borderRadius: 3,
                              backgroundColor: theme.secondary,
                            }}
                          />
                        </View>
                        <Text
                          style={[
                            styles.nextGoalText,
                            { color: theme.secondary },
                          ]}
                        >
                          Mục tiêu kế tiếp • {streak.currentStreak}/
                          {tier.minDays} ngày liên tiếp
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>

            <AppButton
              label="Đóng"
              variant="primary"
              onPress={onClose}
              style={styles.closeFooterBtn}
            />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  dismissArea: {
    flex: 0.14,
  },
  sheet: {
    flex: 0.86,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingTop: 12,
    overflow: "hidden",
  },
  handleRow: {
    alignItems: "center",
    marginBottom: 10,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 14,
    borderBottomWidth: 1,
  },
  headerTextCol: {
    flex: 1,
    paddingRight: 12,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 20,
  },
  headerSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
    marginTop: 2,
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
  },
  heroCard: {
    borderRadius: 20,
    padding: 18,
    gap: 14,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  heroInfo: {
    flex: 1,
    gap: 4,
  },
  heroKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 1.1,
    textTransform: "uppercase",
  },
  heroTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 20,
  },
  heroSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
    opacity: 0.84,
  },
  heroProgressTrack: {
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(255, 255, 255, 0.16)",
    overflow: "hidden",
  },
  statsRow: {
    flexDirection: "row",
    gap: 8,
  },
  statBox: {
    flex: 1,
    backgroundColor: "rgba(255, 255, 255, 0.10)",
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 10,
    gap: 2,
  },
  statLabel: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11,
  },
  statVal: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 15,
  },
  scriptureCard: {
    borderRadius: 16,
    padding: 16,
    borderLeftWidth: 3,
    gap: 8,
  },
  scriptureText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 14,
    lineHeight: 22,
  },
  scriptureFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  scriptureRef: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  readEphBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  readEphText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  tiersCol: {
    gap: 10,
  },
  tierCard: {
    borderRadius: 16,
    padding: 14,
    gap: 10,
  },
  tierTopRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  tierTextCol: {
    flex: 1,
    gap: 2,
  },
  tierTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  tierName: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 16,
    flexShrink: 1,
  },
  daysBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  daysBadgeText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
  },
  tierSubtitle: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
    lineHeight: 18,
  },
  tierQuote: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 13,
    lineHeight: 20,
  },
  nextGoalBox: {
    gap: 5,
  },
  nextGoalTrack: {
    height: 6,
    borderRadius: 3,
    overflow: "hidden",
  },
  nextGoalText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11,
  },
  closeFooterBtn: {
    marginTop: 4,
  },
});
