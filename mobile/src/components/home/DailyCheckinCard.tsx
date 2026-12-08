import * as Haptics from "expo-haptics";
import {
  BookOpen,
  Check,
  CloudRain,
  Compass,
  Heart,
  Image as ImageIcon,
  PenLine,
  Sun,
  Wind,
} from "lucide-react-native";
import React, { useEffect, useState } from "react";
import { Platform, StyleSheet, Text, TextInput, View } from "react-native";
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import {
  DEVOTION_MOOD_LIST,
  DEVOTION_MOODS,
  getMoodScriptureForDate,
} from "../../constants/mood-scriptures";
import { FONT_FAMILY } from "../../constants/theme";
import { upsertTodayCheckin } from "../../services/devotion-journal-service";
import { DevotionCheckin, DevotionMoodId } from "../../types";
import { getLocalDateKey } from "../../utils/date-format";
import {
  SANCTUARY_SPRING,
  SANCTUARY_TIMING,
} from "../../utils/sanctuary-motion";
import { AppButton } from "../ui/AppButton";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

interface DailyCheckinCardProps {
  checkin: DevotionCheckin | null;
  onSaved: (next: DevotionCheckin) => void;
  onOpenVerse: (bookId: string, chapter: number, verse: number) => void;
  onShareVerse: (
    bookId: string,
    bookName: string,
    chapter: number,
    verse: number,
    text: string
  ) => void;
}

const MOOD_ICONS: Record<DevotionMoodId, typeof Sun> = {
  peaceful: Sun,
  grateful: Heart,
  tired: CloudRain,
  anxious: Wind,
  seeking: Compass,
};

export function DailyCheckinCard({
  checkin,
  onSaved,
  onOpenVerse,
  onShareVerse,
}: DailyCheckinCardProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const todayKey = getLocalDateKey();

  const [isEditing, setIsEditing] = useState(false);
  const [selectedMood, setSelectedMood] = useState<DevotionMoodId | null>(null);
  const [gratitudeDraft, setGratitudeDraft] = useState("");
  const [saving, setSaving] = useState(false);
  const [celebrateTick, setCelebrateTick] = useState(0);

  const rippleProgress = useSharedValue(0);
  const checkPopScale = useSharedValue(1);

  useEffect(() => {
    if (celebrateTick === 0 || reducedMotion) return;

    rippleProgress.set(0);
    rippleProgress.set(
      withTiming(1, {
        duration: SANCTUARY_TIMING.ripple,
        easing: Easing.out(Easing.cubic),
      })
    );

    checkPopScale.set(0.74);
    checkPopScale.set(
      withSequence(
        withTiming(1.08, {
          duration: 150,
          easing: Easing.out(Easing.cubic),
        }),
        withSpring(1, SANCTUARY_SPRING)
      )
    );
  }, [celebrateTick, reducedMotion, rippleProgress, checkPopScale]);

  const rippleAnimatedStyle = useAnimatedStyle(() => {
    const p = rippleProgress.get();
    return {
      opacity: p > 0 && p < 1 ? (1 - p) * 0.55 : 0,
      transform: [{ scale: 0.9 + p * 1.55 }],
    };
  });

  const checkBadgeAnimatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: checkPopScale.get() }],
  }));

  const handleStartEdit = () => {
    setSelectedMood(checkin?.mood ?? "peaceful");
    setGratitudeDraft(checkin?.gratitudeText ?? "");
    setIsEditing(true);
  };

  const handleSelectMood = (mood: DevotionMoodId) => {
    setSelectedMood(mood);
    if (!isEditing) {
      setGratitudeDraft(checkin?.gratitudeText ?? "");
      setIsEditing(true);
    }
  };

  const activeMood: DevotionMoodId | null = isEditing
    ? (selectedMood ?? checkin?.mood ?? "peaceful")
    : selectedMood;

  const activeScripture = activeMood
    ? getMoodScriptureForDate(activeMood, todayKey)
    : null;

  const handleSave = async () => {
    if (!activeMood || saving) return;
    setSaving(true);
    try {
      const scripture = getMoodScriptureForDate(activeMood, todayKey);
      const saved = await upsertTodayCheckin({
        mood: activeMood,
        gratitudeText: gratitudeDraft,
        verseBookId: scripture.bookId,
        verseChapter: scripture.chapter,
        verseNumber: scripture.verse,
        verseText: scripture.text,
      });
      if (Platform.OS !== "web") {
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      setIsEditing(false);
      setSelectedMood(null);
      setCelebrateTick((n) => n + 1);
      onSaved(saved);
    } finally {
      setSaving(false);
    }
  };

  // Trạng thái đã check-in hôm nay (thu gọn tinh tế, hào quang vàng dịu khi vừa lưu)
  if (checkin && !isEditing) {
    const moodMeta = DEVOTION_MOODS[checkin.mood];
    const MoodIcon = MOOD_ICONS[checkin.mood];
    const savedScripture = getMoodScriptureForDate(
      checkin.mood,
      checkin.checkinDate
    );

    return (
      <Animated.View
        testID="daily-checkin-saved-card"
        entering={reducedMotion ? undefined : FadeIn.duration(SANCTUARY_TIMING.normal)}
        style={[
          styles.card,
          {
            backgroundColor: theme.card,
            borderColor: theme.borderSubtle,
          },
        ]}
      >
        <View style={styles.headerRow}>
          <View style={styles.titleRow}>
            <View style={styles.moodBadgeAnchor}>
              <Animated.View
                testID="checkin-golden-ripple"
                pointerEvents="none"
                style={[
                  styles.goldenRippleRing,
                  { borderColor: theme.secondary, backgroundColor: theme.secondarySoft },
                  rippleAnimatedStyle,
                ]}
              />
              <View
                style={[
                  styles.moodBadgeCircle,
                  { backgroundColor: theme.secondarySoft },
                ]}
              >
                <MoodIcon size={16} color={theme.secondary} strokeWidth={2.1} />
              </View>
            </View>
            <View style={styles.headerTextCol}>
              <Text style={[styles.kicker, { color: theme.secondary }]}>
                Hôm nay với Chúa
              </Text>
              <Text style={[styles.doneTitle, { color: theme.primary }]}>
                Tâm trạng: {moodMeta.label}
              </Text>
            </View>
          </View>

          <AppPressable
            onPress={handleStartEdit}
            haptic="selection"
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Chỉnh sửa check-in hôm nay"
            style={[
              styles.editPill,
              {
                backgroundColor: theme.surfaceContainer,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <PenLine size={13} color={theme.primary} />
            <Text style={[styles.editPillText, { color: theme.primary }]}>
              Sửa
            </Text>
          </AppPressable>
        </View>

        {checkin.gratitudeText ? (
          <View
            style={[
              styles.gratitudeQuoteBox,
              {
                backgroundColor: theme.surfaceLow,
                borderLeftColor: theme.secondary,
              },
            ]}
          >
            <Text style={[styles.gratitudeQuoteText, { color: theme.text }]}>
              “{checkin.gratitudeText}”
            </Text>
          </View>
        ) : null}

        <View style={styles.savedFooterRow}>
          <AppPressable
            onPress={() =>
              onOpenVerse(
                checkin.verseBookId ?? savedScripture.bookId,
                checkin.verseChapter ?? savedScripture.chapter,
                checkin.verseNumber ?? savedScripture.verse
              )
            }
            haptic="selection"
            style={styles.savedVerseLink}
          >
            <BookOpen size={14} color={theme.secondary} />
            <Text
              numberOfLines={1}
              style={[styles.savedVerseRef, { color: theme.textMuted }]}
            >
              Lời khích lệ: {savedScripture.reference}
            </Text>
          </AppPressable>

          <Animated.View
            style={[styles.doneCheckBadge, checkBadgeAnimatedStyle]}
          >
            <Check size={12} color={theme.secondary} strokeWidth={2.8} />
            <Text style={[styles.doneCheckText, { color: theme.secondary }]}>
              Đã lưu
            </Text>
          </Animated.View>
        </View>
      </Animated.View>
    );
  }

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.card,
          borderColor: theme.borderSubtle,
        },
      ]}
    >
      <View style={styles.headerRow}>
        <View style={styles.headerTextCol}>
          <Text style={[styles.kicker, { color: theme.secondary }]}>
            Hôm nay với Chúa
          </Text>
          <Text style={[styles.cardTitle, { color: theme.primary }]}>
            Lòng bạn hôm nay thế nào?
          </Text>
        </View>
        {isEditing && checkin ? (
          <AppPressable
            onPress={() => {
              setIsEditing(false);
              setSelectedMood(null);
            }}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            <Text style={[styles.cancelText, { color: theme.textSubtle }]}>
              Hủy
            </Text>
          </AppPressable>
        ) : null}
      </View>

      {/* 5 Mood Chips */}
      <View style={styles.moodGrid}>
        {DEVOTION_MOOD_LIST.map((moodId) => {
          const meta = DEVOTION_MOODS[moodId];
          const Icon = MOOD_ICONS[moodId];
          const isSelected = activeMood === moodId;
          return (
            <AppPressable
              key={moodId}
              onPress={() => handleSelectMood(moodId)}
              haptic="selection"
              accessibilityRole="button"
              accessibilityState={{ selected: isSelected }}
              accessibilityLabel={`Tâm trạng ${meta.label}`}
              style={[
                styles.moodChip,
                {
                  backgroundColor: isSelected
                    ? theme.secondarySoft
                    : theme.surfaceLow,
                  borderColor: isSelected
                    ? theme.secondary
                    : theme.borderSubtle,
                },
              ]}
            >
              <Icon
                size={15}
                color={isSelected ? theme.secondary : theme.textMuted}
                strokeWidth={2}
              />
              <Text
                style={[
                  styles.moodChipText,
                  {
                    fontFamily: isSelected
                      ? FONT_FAMILY.sansBold
                      : FONT_FAMILY.sansMedium,
                    color: isSelected ? theme.primary : theme.textMuted,
                  },
                ]}
              >
                {meta.label}
              </Text>
            </AppPressable>
          );
        })}
      </View>

      {/* Matched Scripture + 1-Line Gratitude Input */}
      {activeMood && activeScripture ? (
        <Animated.View
          entering={
            reducedMotion
              ? undefined
              : FadeInDown.duration(SANCTUARY_TIMING.normal)
          }
          exiting={
            reducedMotion ? undefined : FadeOut.duration(SANCTUARY_TIMING.fast)
          }
          style={styles.expandedBody}
        >
          <View
            style={[
              styles.scriptureBox,
              {
                backgroundColor: theme.surfaceLow,
                borderLeftColor: theme.secondary,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.scriptureLead, { color: theme.secondary }]}>
              {DEVOTION_MOODS[activeMood].encouragementLead}
            </Text>
            <Text style={[styles.scriptureText, { color: theme.primary }]}>
              “{activeScripture.text}”
            </Text>
            <View style={styles.scriptureFooter}>
              <Text style={[styles.scriptureRef, { color: theme.textMuted }]}>
                — {activeScripture.reference}
              </Text>
              <View style={styles.scriptureActions}>
                <AppPressable
                  onPress={() =>
                    onOpenVerse(
                      activeScripture.bookId,
                      activeScripture.chapter,
                      activeScripture.verse
                    )
                  }
                  haptic="selection"
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Đọc ${activeScripture.reference}`}
                  style={[
                    styles.miniActionBtn,
                    { backgroundColor: theme.card },
                  ]}
                >
                  <BookOpen size={13} color={theme.primary} />
                  <Text
                    style={[styles.miniActionText, { color: theme.primary }]}
                  >
                    Đọc
                  </Text>
                </AppPressable>
                <AppPressable
                  onPress={() =>
                    onShareVerse(
                      activeScripture.bookId,
                      activeScripture.bookName,
                      activeScripture.chapter,
                      activeScripture.verse,
                      activeScripture.text
                    )
                  }
                  haptic="selection"
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  accessibilityRole="button"
                  accessibilityLabel={`Chia sẻ ${activeScripture.reference}`}
                  style={[
                    styles.miniActionBtn,
                    { backgroundColor: theme.card },
                  ]}
                >
                  <ImageIcon size={13} color={theme.secondary} />
                </AppPressable>
              </View>
            </View>
          </View>

          <TextInput
            value={gratitudeDraft}
            onChangeText={setGratitudeDraft}
            placeholder={DEVOTION_MOODS[activeMood].promptPlaceholder}
            placeholderTextColor={theme.textSubtle}
            multiline
            maxLength={280}
            style={[
              styles.gratitudeInput,
              {
                backgroundColor: theme.surfaceLow,
                borderColor: theme.borderSubtle,
                color: theme.text,
              },
            ]}
          />

          <AppButton
            label={checkin ? "Cập nhật check-in" : "Lưu vào nhật ký hôm nay"}
            size="sm"
            loading={saving}
            onPress={() => void handleSave()}
          />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  headerTextCol: {
    flex: 1,
    gap: 2,
  },
  moodBadgeAnchor: {
    width: 36,
    height: 36,
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
    overflow: "visible",
  },
  goldenRippleRing: {
    position: "absolute",
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
  },
  moodBadgeCircle: {
    width: 36,
    height: 36,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  kicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 10.5,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  cardTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  doneTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 15.5,
  },
  cancelText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
  },
  editPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  editPillText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  moodGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  moodChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: 12,
    borderWidth: 1.5,
  },
  moodChipText: {
    fontSize: 13,
  },
  expandedBody: {
    gap: 12,
  },
  scriptureBox: {
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 3,
    padding: 14,
    gap: 8,
  },
  scriptureLead: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
  },
  scriptureText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 15,
    lineHeight: 24,
  },
  scriptureFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginTop: 2,
  },
  scriptureRef: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
    flex: 1,
  },
  scriptureActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  miniActionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 8,
  },
  miniActionText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11.5,
  },
  gratitudeInput: {
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 11,
    minHeight: 54,
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 14,
    lineHeight: 20,
    textAlignVertical: "top",
  },
  gratitudeQuoteBox: {
    borderRadius: 12,
    borderLeftWidth: 3,
    paddingHorizontal: 13,
    paddingVertical: 10,
  },
  gratitudeQuoteText: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  savedFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  savedVerseLink: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  savedVerseRef: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
    flexShrink: 1,
  },
  doneCheckBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  doneCheckText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
  },
});
