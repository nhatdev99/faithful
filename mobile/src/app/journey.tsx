import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import {
  BookOpen,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CloudRain,
  Compass,
  Heart,
  Highlighter,
  PenLine,
  ScrollText,
  Shield,
  ShieldCheck,
  Sun,
  Wind,
} from "lucide-react-native";
import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { AppButton } from "../components/ui/AppButton";
import { AppPressable } from "../components/ui/AppPressable";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { SlidingSegmentedControl } from "../components/ui/SlidingSegmentedControl";
import { useTheme } from "../components/ui/ThemeContext";
import { DEVOTION_MOODS } from "../constants/mood-scriptures";
import { FONT_FAMILY } from "../constants/theme";
import {
  getDailyDiarySnapshot,
  getHeatmapActivity,
} from "../services/devotion-journal-service";
import { getGraceShieldStatus, getStreak } from "../services/streak-service";
import { useBibleReaderStore } from "../store/bible-reader-store";
import { useSettingsStore } from "../store/settings-store";
import {
  DailyDiarySnapshot,
  DevotionMoodId,
  GraceShieldStatus,
  HeatmapDayCell,
  Streak,
} from "../types";
import {
  formatDateKeyFullVi,
  formatShortDateVi,
  getLocalDateKey,
  parseLocalDateKey,
} from "../utils/date-format";
import { formatBibleReference } from "../utils/reference-formatter";
import {
  computeHeatmapColumnDelay,
  SANCTUARY_TIMING,
} from "../utils/sanctuary-motion";

type HeatmapRangeMode = "month" | "16w" | "year";

const RANGE_OPTIONS: readonly { value: HeatmapRangeMode; label: string }[] = [
  { value: "month", label: "Tháng này" },
  { value: "16w", label: "16 tuần" },
  { value: "year", label: "Cả năm" },
];

const MON_FIRST_HEADERS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"] as const;

interface AnimatedHeatmapColumnProps {
  colIndex: number;
  totalCols: number;
  children: React.ReactNode;
}

const AnimatedHeatmapColumn = memo(function AnimatedHeatmapColumn({
  colIndex,
  totalCols,
  children,
}: AnimatedHeatmapColumnProps) {
  const reducedMotion = useReducedMotion();
  const progress = useSharedValue(reducedMotion ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      progress.set(1);
      return;
    }
    const delayMs = computeHeatmapColumnDelay(colIndex, totalCols);
    progress.set(0);
    progress.set(
      withDelay(
        delayMs,
        withTiming(1, {
          duration: SANCTUARY_TIMING.normal,
          easing: Easing.out(Easing.cubic),
        })
      )
    );
  }, [colIndex, totalCols, reducedMotion, progress]);

  const animatedStyle = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: p,
      transform: [{ translateY: (1 - p) * 5 }, { scale: 0.95 + p * 0.05 }],
    };
  });

  return (
    <Animated.View style={[styles.weekCol, animatedStyle]}>
      {children}
    </Animated.View>
  );
});

const MOOD_ICONS: Record<DevotionMoodId, typeof Sun> = {
  peaceful: Sun,
  grateful: Heart,
  tired: CloudRain,
  anxious: Wind,
  seeking: Compass,
};

const EMPTY_STREAK: Streak = {
  currentStreak: 0,
  longestStreak: 0,
  totalReadDays: 0,
  lastReadDate: null,
  todayReadCompleted: false,
};

function getMondayBasedWeekday(date: Date): number {
  const day = date.getDay(); // 0=CN, 1=T2..6=T7
  return day === 0 ? 6 : day - 1;
}

interface MonthGridSlot {
  key: string;
  dateKey: string | null;
  dayNum: number | null;
  cell: HeatmapDayCell | null;
}

function buildMonthGrid(
  year: number,
  monthZeroBased: number,
  cellMap: Map<string, HeatmapDayCell>,
  todayKey: string
): MonthGridSlot[] {
  const firstDay = new Date(year, monthZeroBased, 1);
  const daysInMonth = new Date(year, monthZeroBased + 1, 0).getDate();
  const leadingBlanks = getMondayBasedWeekday(firstDay);

  const slots: MonthGridSlot[] = [];

  for (let i = 0; i < leadingBlanks; i += 1) {
    slots.push({ key: `blank-pre-${i}`, dateKey: null, dayNum: null, cell: null });
  }

  for (let d = 1; d <= daysInMonth; d += 1) {
    const dt = new Date(year, monthZeroBased, d);
    const dk = getLocalDateKey(dt);
    slots.push({
      key: dk,
      dateKey: dk,
      dayNum: d,
      cell: cellMap.get(dk) ?? {
        dateKey: dk,
        level: 0,
        chaptersCount: 0,
        hasCheckin: false,
        notesCount: 0,
        highlightsCount: 0,
        sermonsCount: 0,
        isGraceDay: false,
        isToday: dk === todayKey,
      },
    });
  }

  while (slots.length % 7 !== 0) {
    slots.push({
      key: `blank-post-${slots.length}`,
      dateKey: null,
      dayNum: null,
      cell: null,
    });
  }

  return slots;
}

function groupHeatmapWeeks(
  cells: HeatmapDayCell[]
): (HeatmapDayCell | null)[][] {
  if (cells.length === 0) return [];
  const firstDate = parseLocalDateKey(cells[0].dateKey);
  const leading = getMondayBasedWeekday(firstDate);
  const padded: (HeatmapDayCell | null)[] = [
    ...Array.from({ length: leading }, () => null),
    ...cells,
  ];
  while (padded.length % 7 !== 0) {
    padded.push(null);
  }
  const weeks: (HeatmapDayCell | null)[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }
  return weeks;
}

export default function JourneyScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const params = useLocalSearchParams<{ date?: string }>();

  const goTo = useBibleReaderStore((s) => s.goTo);
  const journalRev = useBibleReaderStore((s) => s.revisions.journal);
  const streakRev = useBibleReaderStore((s) => s.revisions.streak);
  const notesRev = useBibleReaderStore((s) => s.revisions.notes);
  const highlightsRev = useBibleReaderStore((s) => s.revisions.highlights);
  const graceShieldEnabled = useSettingsStore((s) => s.graceShieldEnabled);

  const todayKey = getLocalDateKey();
  const initialDateKey =
    typeof params.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(params.date)
      ? params.date
      : todayKey;

  const [selectedDateKey, setSelectedDateKey] = useState<string>(initialDateKey);
  const initialParsed = parseLocalDateKey(initialDateKey);
  const [viewYear, setViewYear] = useState<number>(initialParsed.getFullYear());
  const [viewMonth, setViewMonth] = useState<number>(initialParsed.getMonth());
  const [rangeMode, setRangeMode] = useState<HeatmapRangeMode>("month");

  const [streak, setStreak] = useState<Streak>(EMPTY_STREAK);
  const [shieldStatus, setShieldStatus] = useState<GraceShieldStatus | null>(
    null
  );
  const [heatmapCells, setHeatmapCells] = useState<HeatmapDayCell[]>([]);
  const [snapshot, setSnapshot] = useState<DailyDiarySnapshot | null>(null);
  const [focusTick, setFocusTick] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setFocusTick((t) => t + 1);
    }, [])
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      getStreak(),
      getGraceShieldStatus(graceShieldEnabled),
      getHeatmapActivity(365),
    ])
      .then(([streakData, shieldData, cells]) => {
        if (!active) return;
        setStreak(streakData);
        setShieldStatus(shieldData);
        setHeatmapCells(cells);
      })
      .catch((error: unknown) => {
        console.error("Không thể tải dữ liệu hành trình:", error);
      });

    return () => {
      active = false;
    };
  }, [focusTick, graceShieldEnabled, journalRev, streakRev, notesRev, highlightsRev]);

  useEffect(() => {
    let active = true;
    getDailyDiarySnapshot(selectedDateKey)
      .then((data) => {
        if (active) setSnapshot(data);
      })
      .catch((error: unknown) => {
        console.error("Không thể tải nhật ký ngày:", error);
      });

    return () => {
      active = false;
    };
  }, [selectedDateKey, focusTick, journalRev, streakRev, notesRev, highlightsRev]);

  const cellMap = useMemo(() => {
    const map = new Map<string, HeatmapDayCell>();
    for (const cell of heatmapCells) {
      map.set(cell.dateKey, cell);
    }
    return map;
  }, [heatmapCells]);

  const monthSlots = useMemo(
    () => buildMonthGrid(viewYear, viewMonth, cellMap, todayKey),
    [viewYear, viewMonth, cellMap, todayKey]
  );

  const visibleWeeks = useMemo(() => {
    const slice =
      rangeMode === "16w" ? heatmapCells.slice(-112) : heatmapCells;
    return groupHeatmapWeeks(slice);
  }, [heatmapCells, rangeMode]);

  const activeDaysInRange = useMemo(
    () => heatmapCells.filter((c) => c.level > 0).length,
    [heatmapCells]
  );

  const handleShiftMonth = (delta: number) => {
    const next = new Date(viewYear, viewMonth + delta, 1);
    setViewYear(next.getFullYear());
    setViewMonth(next.getMonth());
  };

  const handleSelectDate = (dk: string) => {
    setSelectedDateKey(dk);
    const parsed = parseLocalDateKey(dk);
    setViewYear(parsed.getFullYear());
    setViewMonth(parsed.getMonth());
  };

  const handleOpenBibleAt = async (
    bookId: string,
    chapter: number,
    verse = 1
  ) => {
    await goTo(bookId, chapter, verse);
    router.navigate("/(tabs)/bible");
  };

  const getCellFillStyle = (level: 0 | 1 | 2 | 3) => {
    if (level === 0) return { backgroundColor: theme.surfaceHigh, opacity: 1 };
    if (level === 1) return { backgroundColor: theme.secondarySoft, opacity: 1 };
    if (level === 2) return { backgroundColor: theme.secondary, opacity: 0.65 };
    return { backgroundColor: theme.secondary, opacity: 1 };
  };

  const hasAnyDiaryActivity = Boolean(
    snapshot &&
      (snapshot.checkin ||
        snapshot.chaptersRead.length > 0 ||
        snapshot.highlights.length > 0 ||
        snapshot.notes.length > 0 ||
        snapshot.sermons.length > 0 ||
        snapshot.hasGraceShield)
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="Hành trình thuộc linh"
        showDivider
        onBack={() => router.back()}
        helpTitle="Lịch nhiệt & Nhật ký ngày"
        helpItems={[
          {
            label: "Mật độ màu sắc",
            description:
              "Ô càng đậm thể hiện ngày hôm đó bạn càng sinh hoạt thuộc linh sôi nổi (đọc Kinh Thánh, check-in cảm tạ, đánh dấu, ghi chú hay chép bài giảng).",
          },
          {
            label: "Khiên Ân Điển",
            description:
              "Nếu lỡ bận rộn đúng 1 ngày khi đang có chuỗi từ 3 ngày trở lên, Khiên Ân Điển sẽ tự động nối cầu giữ chuỗi không đứt (hồi lại sau 14 ngày).",
          },
          {
            label: "Nhật ký theo ngày",
            description:
              "Chạm vào bất kỳ ô ngày nào trên lịch để xem lại trọn vẹn mọi dấu ấn với Chúa trong ngày đó.",
          },
        ]}
      />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Overview & Grace Shield */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.summaryRow}>
            {[
              { label: "Chuỗi hiện tại", value: `${streak.currentStreak} ngày` },
              { label: "Kỷ lục", value: `${streak.longestStreak} ngày` },
              { label: "Trong 1 năm", value: `${activeDaysInRange} ngày` },
            ].map((item) => (
              <View
                key={item.label}
                style={[
                  styles.summaryTile,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.summaryVal, { color: theme.primary }]}>
                  {item.value}
                </Text>
                <Text
                  style={[styles.summaryLabel, { color: theme.textSubtle }]}
                >
                  {item.label}
                </Text>
              </View>
            ))}
          </View>

          <View
            style={[
              styles.shieldRow,
              {
                backgroundColor:
                  shieldStatus && shieldStatus.totalAvailableShields > 0
                    ? theme.secondarySoft
                    : theme.surfaceLow,
                borderColor:
                  shieldStatus && shieldStatus.totalAvailableShields > 0
                    ? theme.secondary
                    : theme.borderSubtle,
              },
            ]}
          >
            {shieldStatus && shieldStatus.totalAvailableShields > 0 ? (
              <ShieldCheck size={20} color={theme.secondary} strokeWidth={2} />
            ) : (
              <Shield size={20} color={theme.textMuted} strokeWidth={2} />
            )}
            <View style={styles.shieldTextCol}>
              <Text style={[styles.shieldTitle, { color: theme.primary }]}>
                Khiên Ân Điển{" "}
                {shieldStatus?.enabled
                  ? shieldStatus.available
                    ? "• Sẵn sàng"
                    : `• Hồi sau ${shieldStatus.cooldownDaysRemaining} ngày`
                  : "• Đang tắt"}
                {shieldStatus && shieldStatus.bonusShields > 0
                  ? ` · +${shieldStatus.bonusShields} Khiên dự phòng`
                  : ""}
              </Text>
              <Text style={[styles.shieldDesc, { color: theme.textMuted }]}>
                {shieldStatus?.enabled
                  ? shieldStatus.bonusShields > 0
                    ? `Ưu tiên dùng Khiên 14 ngày trước; khi đang hồi chiêu hoặc chuỗi 1–2 ngày sẽ tự dùng Khiên dự phòng (hiện có ${shieldStatus.bonusShields}).`
                    : "Tự bảo vệ chuỗi 1 lần mỗi 14 ngày nếu bạn lỡ bận đột xuất 1 hôm (khi chuỗi từ 3 ngày trở lên)."
                  : "Bạn có thể bật lại Khiên Ân Điển trong mục Cá nhân."}
              </Text>
            </View>
          </View>
        </View>

        {/* Heatmap Card */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.titleIconRow}>
              <CalendarDays size={18} color={theme.secondary} />
              <Text style={[styles.sectionTitle, { color: theme.primary }]}>
                Lịch nhiệt trung tín
              </Text>
            </View>

            {selectedDateKey !== todayKey ? (
              <AppPressable
                onPress={() => handleSelectDate(todayKey)}
                haptic="selection"
                style={[
                  styles.todayPill,
                  { backgroundColor: theme.secondarySoft },
                ]}
              >
                <Text style={[styles.todayPillText, { color: theme.primary }]}>
                  Hôm nay
                </Text>
              </AppPressable>
            ) : null}
          </View>

          {/* Range Switcher (trượt viên nền lò xo Sanctuary Calm) */}
          <SlidingSegmentedControl
            testID="journey-range-segmented"
            indicatorTestID="journey-range-pill"
            options={RANGE_OPTIONS}
            value={rangeMode}
            onChange={setRangeMode}
            trackBackgroundColor={theme.surfaceLow}
            padding={3}
            borderRadius={12}
            pillRadius={9}
            fontSize={12.5}
            verticalPadding={8}
          />

          {/* Month Calendar View */}
          {rangeMode === "month" ? (
            <View style={styles.monthWrap}>
              <View style={styles.monthNavRow}>
                <AppPressable
                  onPress={() => handleShiftMonth(-1)}
                  haptic="selection"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Tháng trước"
                  style={[
                    styles.monthArrowBtn,
                    { backgroundColor: theme.surfaceLow },
                  ]}
                >
                  <ChevronLeft size={18} color={theme.primary} />
                </AppPressable>

                <Text style={[styles.monthTitle, { color: theme.primary }]}>
                  Tháng {viewMonth + 1} / {viewYear}
                </Text>

                <AppPressable
                  onPress={() => handleShiftMonth(1)}
                  haptic="selection"
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Tháng sau"
                  style={[
                    styles.monthArrowBtn,
                    { backgroundColor: theme.surfaceLow },
                  ]}
                >
                  <ChevronRight size={18} color={theme.primary} />
                </AppPressable>
              </View>

              <View style={styles.weekdayHeaderRow}>
                {MON_FIRST_HEADERS.map((wd) => (
                  <Text
                    key={wd}
                    style={[styles.weekdayHeaderText, { color: theme.textSubtle }]}
                  >
                    {wd}
                  </Text>
                ))}
              </View>

              <View style={styles.monthGrid}>
                {monthSlots.map((slot) => {
                  if (!slot.dateKey || !slot.cell) {
                    return <View key={slot.key} style={styles.monthCellSlot} />;
                  }
                  const isSelected = slot.dateKey === selectedDateKey;
                  const fill = getCellFillStyle(slot.cell.level);
                  const isHighFill = slot.cell.level >= 2;
                  return (
                    <View key={slot.key} style={styles.monthCellSlot}>
                      <AppPressable
                        onPress={() => handleSelectDate(slot.dateKey!)}
                        haptic="selection"
                        accessibilityRole="button"
                        accessibilityLabel={`Xem nhật ký ngày ${formatShortDateVi(slot.dateKey)}`}
                        style={[
                          styles.monthCellBtn,
                          {
                            borderColor: isSelected
                              ? theme.primary
                              : slot.cell.isToday
                                ? theme.secondary
                                : "transparent",
                            borderWidth: isSelected ? 2 : slot.cell.isToday ? 1.5 : 0,
                          },
                        ]}
                      >
                        <View
                          style={[
                            styles.monthCellFill,
                            fill,
                          ]}
                        />
                        <Text
                          style={[
                            styles.monthCellText,
                            {
                              color: isHighFill
                                ? theme.onSecondary
                                : theme.primary,
                            },
                          ]}
                        >
                          {slot.dayNum}
                        </Text>
                        {slot.cell.isGraceDay ? (
                          <View
                            style={[
                              styles.graceDot,
                              { backgroundColor: theme.primary },
                            ]}
                          />
                        ) : null}
                      </AppPressable>
                    </View>
                  );
                })}
              </View>
            </View>
          ) : (
            /* 16-Week or Full-Year GitHub-Style Matrix (hiệu ứng làn sóng cột dịu nhẹ) */
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.weeksScrollContent}
            >
              <View testID="journey-heatmap-matrix" style={styles.weeksRow}>
                {visibleWeeks.map((week, wIdx) => (
                  <AnimatedHeatmapColumn
                    key={`${rangeMode}-w-${wIdx}`}
                    colIndex={wIdx}
                    totalCols={visibleWeeks.length}
                  >
                    {week.map((cell, dIdx) => {
                      if (!cell) {
                        return (
                          <View
                            key={`e-${wIdx}-${dIdx}`}
                            style={styles.matrixCellEmpty}
                          />
                        );
                      }
                      const isSelected = cell.dateKey === selectedDateKey;
                      const fill = getCellFillStyle(cell.level);
                      return (
                        <AppPressable
                          key={cell.dateKey}
                          onPress={() => handleSelectDate(cell.dateKey)}
                          haptic="selection"
                          accessibilityRole="button"
                          accessibilityLabel={`Ngày ${formatShortDateVi(cell.dateKey)}`}
                          style={[
                            styles.matrixCell,
                            {
                              borderColor: isSelected
                                ? theme.primary
                                : cell.isGraceDay
                                  ? theme.secondary
                                  : "transparent",
                              borderWidth: isSelected || cell.isGraceDay ? 1.5 : 0,
                            },
                          ]}
                        >
                          <View style={[styles.matrixCellFill, fill]} />
                        </AppPressable>
                      );
                    })}
                  </AnimatedHeatmapColumn>
                ))}
              </View>
            </ScrollView>
          )}

          {/* Legend */}
          <View style={styles.legendRow}>
            <Text style={[styles.legendText, { color: theme.textSubtle }]}>
              Ít
            </Text>
            {([0, 1, 2, 3] as const).map((lvl) => (
              <View
                key={lvl}
                style={[styles.legendBox, getCellFillStyle(lvl)]}
              />
            ))}
            <Text style={[styles.legendText, { color: theme.textSubtle }]}>
              Nhiều
            </Text>
            <View style={styles.legendSpacer} />
            <Shield size={12} color={theme.secondary} />
            <Text style={[styles.legendText, { color: theme.textSubtle }]}>
              Khiên Ân Điển
            </Text>
          </View>
        </View>

        {/* Daily Diary Snapshot for Selected Date */}
        <View
          style={[
            styles.card,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.diaryHeaderCol}>
              <Text style={[styles.diaryKicker, { color: theme.secondary }]}>
                Nhật ký ngày
              </Text>
              <Text style={[styles.diaryDateTitle, { color: theme.primary }]}>
                {formatDateKeyFullVi(selectedDateKey)}
              </Text>
            </View>

            {snapshot?.hasGraceShield ? (
              <View
                style={[
                  styles.graceChip,
                  { backgroundColor: theme.secondarySoft },
                ]}
              >
                <ShieldCheck size={13} color={theme.secondary} />
                <Text style={[styles.graceChipText, { color: theme.primary }]}>
                  Khiên bảo vệ
                </Text>
              </View>
            ) : null}
          </View>

          {!hasAnyDiaryActivity ? (
            <View
              style={[
                styles.emptyDiaryBox,
                { backgroundColor: theme.surfaceLow },
              ]}
            >
              <Text style={[styles.emptyDiaryText, { color: theme.textMuted }]}>
                Chưa có dấu ấn nào được lưu trong ngày{" "}
                {formatShortDateVi(selectedDateKey)}.
              </Text>
              {selectedDateKey === todayKey ? (
                <AppButton
                  label="Mở Kinh Thánh đọc hôm nay"
                  size="sm"
                  onPress={() => router.navigate("/(tabs)/bible")}
                />
              ) : null}
            </View>
          ) : (
            <View style={styles.diarySections}>
              {/* 1. Check-in tâm trạng */}
              {snapshot?.checkin ? (
                <View
                  style={[
                    styles.diaryBlock,
                    {
                      backgroundColor: theme.surfaceLow,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  {(() => {
                    const MoodIcon = MOOD_ICONS[snapshot.checkin.mood];
                    const moodMeta = DEVOTION_MOODS[snapshot.checkin.mood];
                    return (
                      <>
                        <View style={styles.diaryBlockHeader}>
                          <MoodIcon size={16} color={theme.secondary} />
                          <Text
                            style={[
                              styles.diaryBlockTitle,
                              { color: theme.primary },
                            ]}
                          >
                            Tâm trạng: {moodMeta.label}
                          </Text>
                        </View>
                        {snapshot.checkin.gratitudeText ? (
                          <Text
                            style={[styles.diaryBodyText, { color: theme.text }]}
                          >
                            “{snapshot.checkin.gratitudeText}”
                          </Text>
                        ) : null}
                        {snapshot.checkin.verseText ? (
                          <Text
                            style={[
                              styles.diaryQuoteVerse,
                              { color: theme.textMuted },
                            ]}
                          >
                            {snapshot.checkin.verseText}
                          </Text>
                        ) : null}
                      </>
                    );
                  })()}
                </View>
              ) : null}

              {/* 2. Các chương đã đọc */}
              {snapshot && snapshot.chaptersRead.length > 0 ? (
                <View style={styles.diaryListGroup}>
                  <View style={styles.diaryBlockHeader}>
                    <BookOpen size={15} color={theme.secondary} />
                    <Text
                      style={[styles.diaryBlockTitle, { color: theme.primary }]}
                    >
                      Đã đọc ({snapshot.chaptersRead.length} chương)
                    </Text>
                  </View>
                  <View style={styles.chaptersWrap}>
                    {snapshot.chaptersRead.map((entry) => (
                      <AppPressable
                        key={entry.id}
                        onPress={() =>
                          void handleOpenBibleAt(entry.bookId, entry.chapter, 1)
                        }
                        haptic="selection"
                        style={[
                          styles.chapterPill,
                          {
                            backgroundColor: theme.surfaceLow,
                            borderColor: theme.borderSubtle,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.chapterPillText,
                            { color: theme.primary },
                          ]}
                        >
                          {entry.bookName} {entry.chapter}
                        </Text>
                      </AppPressable>
                    ))}
                  </View>
                </View>
              ) : null}

              {/* 3. Câu đánh dấu màu */}
              {snapshot && snapshot.highlights.length > 0 ? (
                <View style={styles.diaryListGroup}>
                  <View style={styles.diaryBlockHeader}>
                    <Highlighter size={15} color={theme.secondary} />
                    <Text
                      style={[styles.diaryBlockTitle, { color: theme.primary }]}
                    >
                      Câu đánh dấu ({snapshot.highlights.length})
                    </Text>
                  </View>
                  {snapshot.highlights.map((hl) => (
                    <AppPressable
                      key={hl.id}
                      onPress={() =>
                        void handleOpenBibleAt(hl.bookId, hl.chapter, hl.verse)
                      }
                      haptic="selection"
                      style={[
                        styles.diaryItemCard,
                        {
                          backgroundColor: theme.surfaceLow,
                          borderLeftColor:
                            theme.highlights[hl.color]?.swatch ?? theme.secondary,
                          borderColor: theme.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={3}
                        style={[styles.diaryQuoteVerse, { color: theme.primary }]}
                      >
                        “{hl.selectionText}”
                      </Text>
                      <Text
                        style={[styles.diaryItemMeta, { color: theme.textSubtle }]}
                      >
                        {formatBibleReference(hl.bookId, hl.chapter, hl.verse)}
                      </Text>
                    </AppPressable>
                  ))}
                </View>
              ) : null}

              {/* 4. Ghi chú */}
              {snapshot && snapshot.notes.length > 0 ? (
                <View style={styles.diaryListGroup}>
                  <View style={styles.diaryBlockHeader}>
                    <PenLine size={15} color={theme.secondary} />
                    <Text
                      style={[styles.diaryBlockTitle, { color: theme.primary }]}
                    >
                      Ghi chú suy ngẫm ({snapshot.notes.length})
                    </Text>
                  </View>
                  {snapshot.notes.map((note) => (
                    <AppPressable
                      key={note.id}
                      onPress={() =>
                        router.push({
                          pathname: "/note-editor",
                          params: { id: note.id },
                        })
                      }
                      haptic="selection"
                      style={[
                        styles.diaryItemCard,
                        {
                          backgroundColor: theme.surfaceLow,
                          borderLeftColor: theme.secondary,
                          borderColor: theme.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[styles.diaryItemTitle, { color: theme.primary }]}
                      >
                        {note.title ||
                          formatBibleReference(
                            note.bookId,
                            note.chapter,
                            note.verse
                          )}
                      </Text>
                      <Text
                        numberOfLines={2}
                        style={[styles.diaryBodyText, { color: theme.textMuted }]}
                      >
                        {note.content.replace(/[#>*_-]/g, "").trim()}
                      </Text>
                    </AppPressable>
                  ))}
                </View>
              ) : null}

              {/* 5. Bài giảng đã lưu */}
              {snapshot && snapshot.sermons.length > 0 ? (
                <View style={styles.diaryListGroup}>
                  <View style={styles.diaryBlockHeader}>
                    <ScrollText size={15} color={theme.secondary} />
                    <Text
                      style={[styles.diaryBlockTitle, { color: theme.primary }]}
                    >
                      Bài giảng đã lưu ({snapshot.sermons.length})
                    </Text>
                  </View>
                  {snapshot.sermons.map((sermon) => (
                    <AppPressable
                      key={sermon.id}
                      onPress={() =>
                        router.push({
                          pathname: "/sermon/[id]",
                          params: { id: sermon.id },
                        })
                      }
                      haptic="selection"
                      style={[
                        styles.diaryItemCard,
                        {
                          backgroundColor: theme.surfaceLow,
                          borderLeftColor: theme.primary,
                          borderColor: theme.borderSubtle,
                        },
                      ]}
                    >
                      <Text
                        numberOfLines={1}
                        style={[styles.diaryItemTitle, { color: theme.primary }]}
                      >
                        {sermon.title}
                      </Text>
                      {sermon.description ? (
                        <Text
                          numberOfLines={2}
                          style={[
                            styles.diaryBodyText,
                            { color: theme.textMuted },
                          ]}
                        >
                          {sermon.description}
                        </Text>
                      ) : null}
                    </AppPressable>
                  ))}
                </View>
              ) : null}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 40,
    gap: 16,
  },
  card: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  titleIconRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17.5,
  },
  summaryRow: {
    flexDirection: "row",
    gap: 8,
  },
  summaryTile: {
    flex: 1,
    borderRadius: 14,
    borderWidth: 1,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: "center",
    gap: 3,
  },
  summaryVal: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 16,
  },
  summaryLabel: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11,
  },
  shieldRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 12,
  },
  shieldTextCol: {
    flex: 1,
    gap: 3,
  },
  shieldTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13.5,
  },
  shieldDesc: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  todayPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 9,
  },
  todayPillText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  segmentedTrack: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 3,
    gap: 4,
  },
  segmentBtn: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 9,
    alignItems: "center",
  },
  segmentText: {
    fontSize: 12.5,
  },
  monthWrap: {
    gap: 10,
  },
  monthNavRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  monthArrowBtn: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  monthTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 15.5,
  },
  weekdayHeaderRow: {
    flexDirection: "row",
  },
  weekdayHeaderText: {
    flex: 1,
    textAlign: "center",
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
  },
  monthGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
  },
  monthCellSlot: {
    width: "14.285%",
    aspectRatio: 1,
    padding: 2.5,
  },
  monthCellBtn: {
    flex: 1,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    position: "relative",
  },
  monthCellFill: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  monthCellText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
    zIndex: 1,
  },
  graceDot: {
    position: "absolute",
    bottom: 3,
    width: 4,
    height: 4,
    borderRadius: 2,
    zIndex: 2,
  },
  weeksScrollContent: {
    paddingVertical: 4,
  },
  weeksRow: {
    flexDirection: "row",
    gap: 4,
  },
  weekCol: {
    gap: 4,
  },
  matrixCellEmpty: {
    width: 15,
    height: 15,
  },
  matrixCell: {
    width: 15,
    height: 15,
    borderRadius: 4,
    overflow: "hidden",
  },
  matrixCellFill: {
    position: "absolute",
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  legendRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingTop: 2,
  },
  legendBox: {
    width: 12,
    height: 12,
    borderRadius: 3,
  },
  legendText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11,
  },
  legendSpacer: {
    flex: 1,
  },
  diaryHeaderCol: {
    flex: 1,
    gap: 2,
  },
  diaryKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  diaryDateTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  graceChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 9,
  },
  graceChipText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
  },
  emptyDiaryBox: {
    borderRadius: 14,
    padding: 18,
    alignItems: "center",
    gap: 12,
  },
  emptyDiaryText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13.5,
    textAlign: "center",
    lineHeight: 20,
  },
  diarySections: {
    gap: 14,
  },
  diaryBlock: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    gap: 8,
  },
  diaryListGroup: {
    gap: 8,
  },
  diaryBlockHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  diaryBlockTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13.5,
  },
  diaryBodyText: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  diaryQuoteVerse: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 14,
    lineHeight: 21,
  },
  chaptersWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chapterPill: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
  },
  chapterPillText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12.5,
  },
  diaryItemCard: {
    borderRadius: 12,
    borderWidth: 1,
    borderLeftWidth: 3,
    padding: 12,
    gap: 4,
  },
  diaryItemTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14,
  },
  diaryItemMeta: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11.5,
  },
});
