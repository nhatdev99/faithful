import { useRouter } from "expo-router";
import { BookOpen, Check, Lock, X } from "lucide-react-native";
import React from "react";
import { Modal, Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ARMOR_STARTER_PROMPT,
  ARMOR_TIERS,
  getArmorProgress,
} from "../../constants/streak-tiers";
import { BUTTON_PADDING, FONT_FAMILY } from "../../constants/theme";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { Streak } from "../../types";
import { useTheme } from "../ui/ThemeContext";
import { ArmorBadge } from "./ArmorBadge";

interface StreakRoadmapModalProps {
  visible: boolean;
  onClose: () => void;
  streak: Streak;
}

/**
 * Hộp thoại lộ trình 9 cấp "Mọi Khí Giới Của Đức Chúa Trời" (Ê-phê-sô 6:10–18).
 * Mở khi người dùng chạm vào thẻ Chuỗi ngày đọc tại Trang chủ hoặc Trang cá nhân.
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
      <View
        style={{
          flex: 1,
          backgroundColor: theme.scrim,
          justifyContent: "flex-end",
        }}
      >
        <Pressable style={{ flex: 0.14 }} onPress={onClose} />
        <View
          style={{
            flex: 0.86,
            backgroundColor: theme.card,
            borderTopLeftRadius: 26,
            borderTopRightRadius: 26,
            paddingTop: 12,
            overflow: "hidden",
          }}
        >
          {/* Sheet handle */}
          <View style={{ alignItems: "center", marginBottom: 10 }}>
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: theme.border,
              }}
            />
          </View>

          {/* Header */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: 20,
              paddingBottom: 14,
              borderBottomWidth: 1,
              borderBottomColor: theme.borderSubtle,
            }}
          >
            <View style={{ flex: 1, paddingRight: 12 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 20,
                  color: theme.primary,
                }}
              >
                Khí Giới Đức Chúa Trời
              </Text>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansMedium,
                  fontSize: 12,
                  color: theme.textSubtle,
                  marginTop: 2,
                }}
              >
                Ê-phê-sô 6:10–18 • Trang bị theo chuỗi ngày đọc liên tiếp
              </Text>
            </View>
            <Pressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng lộ trình khí giới"
              style={({ pressed }) => ({
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: pressed
                  ? theme.surfaceContainer
                  : theme.surfaceLow,
                alignItems: "center",
                justifyContent: "center",
              })}
            >
              <X size={18} color={theme.primary} />
            </Pressable>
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
            {/* Current Equipped Armor Featured Card (AAA contrast across all 3 themes) */}
            <View
              style={{
                backgroundColor: theme.featuredCard,
                borderRadius: 20,
                padding: 18,
                gap: 14,
              }}
            >
              <View style={{ flexDirection: "row", alignItems: "center", gap: 14 }}>
                <ArmorBadge
                  tierId={progress.currentTier?.id ?? "none"}
                  size="lg"
                  variant="featured"
                  glow={streak.todayReadCompleted}
                />
                <View style={{ flex: 1, gap: 4 }}>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansBold,
                      fontSize: 11,
                      letterSpacing: 1.1,
                      textTransform: "uppercase",
                      color: theme.onFeaturedCardAccent,
                    }}
                  >
                    {progress.currentTier
                      ? `Cấp ${progress.currentTier.level} / ${ARMOR_TIERS.length} đang mang`
                      : "Chưa trang bị hôm nay"}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.serifBold,
                      fontSize: 20,
                      color: theme.onFeaturedCard,
                    }}
                  >
                    {progress.displayTitle}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansMedium,
                      fontSize: 12,
                      color: theme.onFeaturedCard,
                      opacity: 0.84,
                    }}
                  >
                    {progress.nextTier
                      ? `Còn ${progress.daysToNext} ngày nữa đạt ${progress.nextTier.name}`
                      : "Bạn đã trang bị trọn bộ khí giới thiêng liêng!"}
                  </Text>
                </View>
              </View>

              {/* Progress bar */}
              <View
                style={{
                  height: 7,
                  borderRadius: 4,
                  backgroundColor: "rgba(255, 255, 255, 0.16)",
                  overflow: "hidden",
                }}
              >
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

              {/* 3 quick stats */}
              <View style={{ flexDirection: "row", gap: 8 }}>
                {[
                  { label: "Liên tiếp", value: `${streak.currentStreak} ngày` },
                  { label: "Kỷ lục", value: `${streak.longestStreak} ngày` },
                  { label: "Tổng cộng", value: `${streak.totalReadDays} ngày` },
                ].map((stat) => (
                  <View
                    key={stat.label}
                    style={{
                      flex: 1,
                      backgroundColor: "rgba(255, 255, 255, 0.10)",
                      borderRadius: 12,
                      paddingVertical: 10,
                      paddingHorizontal: 10,
                      gap: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansMedium,
                        fontSize: 11,
                        color: theme.onFeaturedCardAccent,
                      }}
                    >
                      {stat.label}
                    </Text>
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.serifBold,
                        fontSize: 15,
                        color: theme.onFeaturedCard,
                      }}
                    >
                      {stat.value}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

            {/* Theme scripture banner */}
            <View
              style={{
                backgroundColor: theme.surfaceLow,
                borderRadius: 16,
                padding: 16,
                borderLeftWidth: 3,
                borderLeftColor: theme.secondary,
                gap: 6,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifItalic,
                  fontSize: 14,
                  lineHeight: 22,
                  color: theme.text,
                }}
              >
                “{ARMOR_STARTER_PROMPT.verseText}”
              </Text>
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 12,
                    color: theme.secondary,
                  }}
                >
                  — {ARMOR_STARTER_PROMPT.verseRef}
                </Text>
                <Pressable
                  onPress={() => void handleReadEphesians6()}
                  accessibilityRole="button"
                  accessibilityLabel="Đọc Ê-phê-sô chương 6"
                  style={({ pressed }) => ({
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    backgroundColor: theme.card,
                    borderWidth: 1,
                    borderColor: theme.border,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 10,
                    opacity: pressed ? 0.8 : 1,
                  })}
                >
                  <BookOpen size={14} color={theme.primary} />
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansSemiBold,
                      fontSize: 12,
                      color: theme.primary,
                    }}
                  >
                    Đọc Ê-phê-sô 6
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* 9 Armor Tiers List */}
            <View style={{ gap: 10 }}>
              {ARMOR_TIERS.map((tier) => {
                const isUnlocked = streak.currentStreak >= tier.minDays;
                const isCurrent = progress.currentTier?.id === tier.id;
                const isNext = progress.nextTier?.id === tier.id;

                return (
                  <View
                    key={tier.id}
                    style={{
                      backgroundColor: isCurrent
                        ? theme.secondarySoft
                        : theme.surfaceLow,
                      borderRadius: 16,
                      padding: 14,
                      borderWidth: isCurrent ? 1.5 : 1,
                      borderColor: isCurrent
                        ? theme.secondary
                        : theme.borderSubtle,
                      gap: 10,
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 12,
                      }}
                    >
                      <ArmorBadge
                        tierId={tier.id}
                        size="md"
                        variant={isUnlocked ? "filled" : "locked"}
                      />

                      <View style={{ flex: 1, gap: 2 }}>
                        <View
                          style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            gap: 8,
                          }}
                        >
                          <Text
                            style={{
                              fontFamily: FONT_FAMILY.serifBold,
                              fontSize: 16,
                              color: isUnlocked ? theme.primary : theme.textMuted,
                              flexShrink: 1,
                            }}
                          >
                            {tier.level}. {tier.name}
                          </Text>

                          <View
                            style={{
                              flexDirection: "row",
                              alignItems: "center",
                              gap: 4,
                              backgroundColor: isUnlocked
                                ? theme.secondary
                                : theme.surfaceContainer,
                              paddingHorizontal: 10,
                              paddingVertical: 4,
                              borderRadius: 999,
                            }}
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
                              style={{
                                fontFamily: FONT_FAMILY.sansBold,
                                fontSize: 11,
                                color: isUnlocked
                                  ? theme.onSecondary
                                  : theme.textSubtle,
                              }}
                            >
                              {tier.minDays} ngày
                            </Text>
                          </View>
                        </View>

                        <Text
                          style={{
                            fontFamily: FONT_FAMILY.sansMedium,
                            fontSize: 12,
                            lineHeight: 18,
                            color: theme.textMuted,
                          }}
                        >
                          {tier.subtitle}
                        </Text>
                      </View>
                    </View>

                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.serifItalic,
                        fontSize: 13,
                        lineHeight: 20,
                        color: isUnlocked ? theme.text : theme.textSubtle,
                      }}
                    >
                      “{tier.verseText}” — {tier.verseRef}
                    </Text>

                    {isNext ? (
                      <View style={{ gap: 5 }}>
                        <View
                          style={{
                            height: 6,
                            borderRadius: 3,
                            backgroundColor: theme.surfaceHigh,
                            overflow: "hidden",
                          }}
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
                          style={{
                            fontFamily: FONT_FAMILY.sansSemiBold,
                            fontSize: 11,
                            color: theme.secondary,
                          }}
                        >
                          Mục tiêu kế tiếp • {streak.currentStreak}/{tier.minDays}{" "}
                          ngày liên tiếp
                        </Text>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>

            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              style={({ pressed }) => ({
                ...BUTTON_PADDING.cta,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: theme.primary,
                opacity: pressed ? 0.85 : 1,
                marginTop: 4,
              })}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 15,
                  color: theme.onPrimary,
                }}
              >
                Đóng
              </Text>
            </Pressable>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
