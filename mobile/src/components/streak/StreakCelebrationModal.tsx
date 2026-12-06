import * as Haptics from "expo-haptics";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { Check, Share2, Sparkles, X } from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import { Modal, Pressable, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import Svg, { Line } from "react-native-svg";
import {
  ARMOR_STARTER_PROMPT,
  getArmorProgress,
} from "../../constants/streak-tiers";
import { BUTTON_PADDING, FONT_FAMILY } from "../../constants/theme";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { getLocalDateKeyOffset, WEEK_LABELS_VI } from "../../utils/date-format";
import { useTheme } from "../ui/ThemeContext";
import { ArmorBadge } from "./ArmorBadge";

interface ParticleSpec {
  id: number;
  startX: number; // -120..120
  endX: number;
  endY: number;
  size: number;
  delay: number;
  duration: number;
  isDiamond: boolean;
  isGold: boolean;
}

const CELEBRATION_PARTICLES: ParticleSpec[] = Array.from(
  { length: 22 },
  (_, i) => {
    const angle = (i / 22) * Math.PI * 2;
    const spread = 86 + (i % 4) * 24;
    return {
      id: i,
      startX: Math.cos(angle) * 14,
      endX: Math.cos(angle) * spread,
      endY: Math.sin(angle) * spread * 0.72 + (i % 3) * 18,
      size: 5 + (i % 3) * 2.5,
      delay: (i % 5) * 70,
      duration: 950 + (i % 4) * 180,
      isDiamond: i % 2 === 0,
      isGold: i % 3 !== 0,
    };
  }
);

function CelebrationParticle({
  spec,
  active,
  goldColor,
  creamColor,
}: {
  spec: ParticleSpec;
  active: boolean;
  goldColor: string;
  creamColor: string;
}) {
  const progress = useSharedValue(0);

  useEffect(() => {
    if (active) {
      progress.value = 0;
      progress.value = withDelay(
        spec.delay,
        withTiming(1, {
          duration: spec.duration,
          easing: Easing.out(Easing.cubic),
        })
      );
    } else {
      progress.value = 0;
    }
  }, [active, progress, spec.delay, spec.duration]);

  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const opacity = p < 0.15 ? p / 0.15 : Math.max(0, 1 - (p - 0.35) / 0.65);
    return {
      opacity,
      transform: [
        { translateX: spec.startX + (spec.endX - spec.startX) * p },
        { translateY: spec.endY * p },
        { scale: 0.4 + p * 0.8 },
        { rotate: `${spec.isDiamond ? 45 + p * 90 : p * 120}deg` },
      ],
    };
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: "absolute",
          width: spec.size,
          height: spec.size,
          borderRadius: spec.isDiamond ? 2 : spec.size / 2,
          backgroundColor: spec.isGold ? goldColor : creamColor,
        },
        style,
      ]}
    />
  );
}

/**
 * Modal chúc mừng chuỗi ngày đọc toàn cục (tối đa 1 lần/ngày):
 * - Mức 1 (Ngày thường): Gọn gàng, ấm áp, tích hoàn thành ô "Nay" & tiến độ tới món Khí giới tiếp theo.
 * - Mức 2 (Mở khóa Khí giới mới / Phá kỷ lục): Vòng hào quang xoay chậm, hạt sáng bay, trích dẫn Ê-phê-sô 6
 *   và nút "Chia sẻ thành quả" mở studio tạo ảnh câu gốc.
 */
export function StreakCelebrationModal() {
  const { theme } = useTheme();
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  const event = useBibleReaderStore((s) => s.pendingStreakCelebration);
  const blocked = useBibleReaderStore((s) => s.streakModalBlocked);
  const dismiss = useBibleReaderStore((s) => s.dismissStreakCelebration);
  const setShareDraft = useBibleReaderStore((s) => s.setShareDraft);

  const visible = Boolean(event) && !blocked;
  const isSpecial = Boolean(event?.unlockedTier || event?.isNewRecord);

  // Hiệu ứng số ngày nhảy mượt từ previousStreak -> currentStreak (async timer, không setState đồng bộ trong effect)
  const [counterState, setCounterState] = useState<{
    eventKey: string;
    value: number;
  }>({ eventKey: "", value: 0 });

  const eventKey = event
    ? `${event.previousStreak}->${event.currentStreak}`
    : "";

  const displayedCount = !event
    ? 0
    : reducedMotion
      ? event.currentStreak
      : counterState.eventKey === eventKey
        ? counterState.value
        : event.previousStreak;

  const cardScale = useSharedValue(0.92);
  const badgeScale = useSharedValue(0.6);
  const numberPop = useSharedValue(1);
  const haloRotate = useSharedValue(0);

  useEffect(() => {
    if (!visible || !event) return;

    void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    if (reducedMotion) {
      cardScale.value = 1;
      badgeScale.value = 1;
      numberPop.value = 1;
      haloRotate.value = 0;
      return;
    }

    cardScale.value = 0.9;
    cardScale.value = withSpring(1, { damping: 16, stiffness: 200 });

    badgeScale.value = 0.55;
    badgeScale.value = withDelay(
      80,
      withSpring(1, { damping: 11, stiffness: 180 })
    );

    if (isSpecial) {
      haloRotate.value = 0;
      haloRotate.value = withRepeat(
        withTiming(360, { duration: 16000, easing: Easing.linear }),
        -1,
        false
      );
    }

    const timer = setTimeout(() => {
      setCounterState({ eventKey, value: event.currentStreak });
      numberPop.value = withSequence(
        withTiming(1.18, { duration: 150, easing: Easing.out(Easing.quad) }),
        withSpring(1, { damping: 12, stiffness: 220 })
      );
      void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }, 280);

    return () => clearTimeout(timer);
  }, [
    visible,
    event,
    eventKey,
    isSpecial,
    reducedMotion,
    cardScale,
    badgeScale,
    numberPop,
    haloRotate,
  ]);

  const cardAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: cardScale.value }],
  }));

  const badgeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: badgeScale.value }],
  }));

  const numberAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: numberPop.value }],
  }));

  const haloAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ rotate: `${haloRotate.value}deg` }],
  }));

  const weeklyTiles = useMemo(() => {
    if (!event) return [];
    const streakCount = Math.max(0, Math.floor(event.currentStreak));
    const now = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const offset = 6 - index;
      const date = new Date(
        now.getFullYear(),
        now.getMonth(),
        now.getDate() - offset
      );
      return {
        key: getLocalDateKeyOffset(-offset, now),
        label: offset === 0 ? "Nay" : WEEK_LABELS_VI[date.getDay()],
        isToday: offset === 0,
        isCompleted: offset < streakCount,
      };
    });
  }, [event]);

  if (!event || !visible) return null;

  const progress = getArmorProgress(event.currentStreak);
  const activeTier = event.unlockedTier ?? progress.currentTier;

  const headingLabel = event.unlockedTier
    ? "Mở khóa Khí giới mới"
    : event.isNewRecord
      ? "Kỷ lục trung tín mới"
      : "Hoàn thành đọc hôm nay";

  const handleShareAchievement = () => {
    const shareTier = activeTier;
    if (shareTier) {
      setShareDraft({
        bookId: shareTier.bookId,
        bookName: "Ê-phê-sô",
        chapter: shareTier.chapter,
        verses: [
          {
            verse: shareTier.verse,
            text: `${shareTier.verseText}\n(${event.currentStreak} ngày trung tín — ${shareTier.name})`,
          },
        ],
      });
    }
    dismiss();
    router.push("/share-verse");
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={dismiss}
    >
      <Pressable
        onPress={dismiss}
        style={{
          flex: 1,
          backgroundColor: theme.scrim,
          justifyContent: "center",
          alignItems: "center",
          padding: 20,
        }}
      >
        <Animated.View
          style={[
            {
              width: "100%",
              maxWidth: 396,
              borderRadius: 24,
              overflow: "hidden",
              backgroundColor: theme.card,
              borderWidth: 1,
              borderColor: theme.border,
              shadowColor: "#1b1d0e",
              shadowOpacity: 0.24,
              shadowRadius: 28,
              shadowOffset: { width: 0, height: 12 },
              elevation: 14,
            },
            cardAnimatedStyle,
          ]}
        >
          <Pressable onPress={(e) => e.stopPropagation()}>
            {/* Header banner */}
            <LinearGradient
              colors={
                isSpecial
                  ? theme.isDark
                    ? ["#2b3054", "#24283f"]
                    : theme.mode === "sepia"
                      ? ["#3d2b1c", "#2e2014"]
                      : ["#0b144a", "#00003c"]
                  : theme.isDark
                    ? ["#2c2f21", "#23251a"]
                    : theme.mode === "sepia"
                      ? ["#faf2e4", "#eedec4"]
                      : ["#ffffff", "#f5f4de"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                paddingTop: 22,
                paddingBottom: 22,
                paddingHorizontal: 22,
                alignItems: "center",
                gap: 12,
              }}
            >
              {/* Close icon */}
              <Pressable
                onPress={dismiss}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Đóng thông báo chúc mừng"
                style={{
                  position: "absolute",
                  top: 14,
                  right: 14,
                  width: 36,
                  height: 36,
                  borderRadius: 18,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <X
                  size={18}
                  color={isSpecial ? theme.onFeaturedCard : theme.textMuted}
                />
              </Pressable>

              {/* Status pill */}
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 6,
                  backgroundColor: isSpecial
                    ? "rgba(233, 193, 118, 0.20)"
                    : theme.secondarySoft,
                  paddingHorizontal: 12,
                  paddingVertical: 6,
                  borderRadius: 999,
                }}
              >
                <Sparkles
                  size={13}
                  color={
                    isSpecial ? theme.onFeaturedCardAccent : theme.secondary
                  }
                />
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 11,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    color: isSpecial
                      ? theme.onFeaturedCardAccent
                      : theme.secondary,
                  }}
                >
                  {headingLabel}
                </Text>
              </View>

              {/* Emblem + rotating halo + particles */}
              <View
                style={{
                  width: 136,
                  height: 124,
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {isSpecial && !reducedMotion ? (
                  <Animated.View
                    pointerEvents="none"
                    style={[{ position: "absolute" }, haloAnimatedStyle]}
                  >
                    <Svg width={132} height={132} viewBox="0 0 132 132">
                      {Array.from({ length: 12 }, (_, idx) => {
                        const rad = (idx * 30 * Math.PI) / 180;
                        const x1 = 66 + Math.cos(rad) * 48;
                        const y1 = 66 + Math.sin(rad) * 48;
                        const x2 = 66 + Math.cos(rad) * 62;
                        const y2 = 66 + Math.sin(rad) * 62;
                        return (
                          <Line
                            key={idx}
                            x1={x1}
                            y1={y1}
                            x2={x2}
                            y2={y2}
                            stroke={theme.onFeaturedCardAccent}
                            strokeOpacity={idx % 2 === 0 ? 0.55 : 0.28}
                            strokeWidth={2}
                            strokeLinecap="round"
                          />
                        );
                      })}
                    </Svg>
                  </Animated.View>
                ) : null}

                {isSpecial && !reducedMotion
                  ? CELEBRATION_PARTICLES.map((spec) => (
                      <CelebrationParticle
                        key={spec.id}
                        spec={spec}
                        active={visible}
                        goldColor={theme.onFeaturedCardAccent}
                        creamColor={theme.onFeaturedCard}
                      />
                    ))
                  : null}

                <Animated.View style={badgeAnimatedStyle}>
                  <ArmorBadge
                    tierId={activeTier?.id ?? "strength"}
                    size={isSpecial ? "hero" : "lg"}
                    variant={isSpecial ? "featured" : "filled"}
                    glow={isSpecial}
                  />
                </Animated.View>
              </View>

              {/* Animated streak number */}
              <Animated.View
                style={[
                  {
                    flexDirection: "row",
                    alignItems: "baseline",
                    gap: 6,
                  },
                  numberAnimatedStyle,
                ]}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 40,
                    lineHeight: 46,
                    color: isSpecial ? theme.onFeaturedCard : theme.primary,
                  }}
                >
                  {displayedCount}
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 15,
                    color: isSpecial
                      ? theme.onFeaturedCardAccent
                      : theme.secondary,
                  }}
                >
                  ngày liên tiếp
                </Text>
              </Animated.View>

              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 19,
                  textAlign: "center",
                  color: isSpecial ? theme.onFeaturedCard : theme.primary,
                }}
              >
                {progress.displayTitle}
              </Text>
            </LinearGradient>

            {/* Body */}
            <View style={{ padding: 20, gap: 16 }}>
              {/* 7-day strip */}
              <View style={{ flexDirection: "row", gap: 6 }}>
                {weeklyTiles.map((tile) => (
                  <View
                    key={tile.key}
                    style={{
                      flex: 1,
                      paddingVertical: 8,
                      borderRadius: 12,
                      backgroundColor: tile.isToday
                        ? theme.secondarySoft
                        : theme.surfaceLow,
                      borderWidth: tile.isToday ? 1.5 : 0,
                      borderColor: tile.isToday
                        ? theme.secondary
                        : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                      gap: 4,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 10,
                        color: tile.isToday ? theme.primary : theme.textSubtle,
                      }}
                    >
                      {tile.label}
                    </Text>
                    {tile.isCompleted ? (
                      <View
                        style={{
                          width: 20,
                          height: 20,
                          borderRadius: 10,
                          backgroundColor: theme.secondary,
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <Check
                          size={12}
                          color={theme.onSecondary}
                          strokeWidth={3}
                        />
                      </View>
                    ) : (
                      <View
                        style={{
                          width: 6,
                          height: 6,
                          borderRadius: 3,
                          backgroundColor: theme.border,
                          marginVertical: 7,
                        }}
                      />
                    )}
                  </View>
                ))}
              </View>

              {/* Progress towards next Armor tier */}
              {progress.nextTier ? (
                <View
                  style={{
                    backgroundColor: theme.surfaceLow,
                    borderRadius: 14,
                    paddingHorizontal: 14,
                    paddingVertical: 12,
                    gap: 8,
                  }}
                >
                  <View
                    style={{
                      flexDirection: "row",
                      justifyContent: "space-between",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansSemiBold,
                        fontSize: 12,
                        color: theme.textMuted,
                        flex: 1,
                      }}
                    >
                      Khí giới tiếp theo:{" "}
                      <Text
                        style={{
                          fontFamily: FONT_FAMILY.sansBold,
                          color: theme.primary,
                        }}
                      >
                        {progress.nextTier.name}
                      </Text>
                    </Text>
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 12,
                        color: theme.secondary,
                      }}
                    >
                      Còn {progress.daysToNext} ngày
                    </Text>
                  </View>
                  <View
                    style={{
                      height: 7,
                      borderRadius: 4,
                      backgroundColor: theme.surfaceHigh,
                      overflow: "hidden",
                    }}
                  >
                    <View
                      style={{
                        width: `${Math.max(8, Math.round(progress.progressRatio * 100))}%`,
                        height: "100%",
                        borderRadius: 4,
                        backgroundColor: theme.secondary,
                      }}
                    />
                  </View>
                </View>
              ) : null}

              {/* Ephesians 6 theme quote */}
              <View
                style={{
                  borderLeftWidth: 3,
                  borderLeftColor: theme.secondary,
                  paddingLeft: 12,
                  gap: 4,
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
                  “{activeTier?.verseText ?? ARMOR_STARTER_PROMPT.verseText}”
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 12,
                    color: theme.secondary,
                  }}
                >
                  — {activeTier?.verseRef ?? ARMOR_STARTER_PROMPT.verseRef}
                </Text>
              </View>

              {/* Actions: Special gets Share + Continue; Daily gets Continue only */}
              <View style={{ gap: 10 }}>
                {isSpecial ? (
                  <Pressable
                    onPress={handleShareAchievement}
                    accessibilityRole="button"
                    accessibilityLabel="Chia sẻ thành quả chuỗi ngày đọc"
                    style={({ pressed }) => ({
                      ...BUTTON_PADDING.cta,
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: theme.secondarySoft,
                      borderWidth: 1,
                      borderColor: theme.border,
                      opacity: pressed ? 0.82 : 1,
                    })}
                  >
                    <Share2 size={17} color={theme.primary} />
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansSemiBold,
                        fontSize: 15,
                        color: theme.primary,
                      }}
                    >
                      Chia sẻ thành quả
                    </Text>
                  </Pressable>
                ) : null}

                <Pressable
                  onPress={dismiss}
                  accessibilityRole="button"
                  accessibilityLabel="Tiếp tục đọc Kinh Thánh"
                  style={({ pressed }) => ({
                    ...BUTTON_PADDING.cta,
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: theme.primary,
                    opacity: pressed ? 0.85 : 1,
                  })}
                >
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansSemiBold,
                      fontSize: 15,
                      color: theme.onPrimary,
                    }}
                  >
                    Tiếp tục đọc
                  </Text>
                </Pressable>
              </View>
            </View>
          </Pressable>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}
