import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarDays,
  Check,
  ChevronRight,
  Clock,
  Image as ImageIcon,
  PenLine,
  Plus,
  ScrollText,
  Search,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { AppState, StyleSheet, Text, View } from "react-native";
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedScrollHandler,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BibleSearchModal } from "../../components/bible/BibleSearchModal";
import { DailyCheckinCard } from "../../components/home/DailyCheckinCard";
import { FaithfulMemoryCard } from "../../components/home/FaithfulMemoryCard";
import { ProgressRing } from "../../components/profile/ProgressRing";
import { SeasonalBannerCard } from "../../components/seasonal/SeasonalMotif";
import { SkiaCardSnowCap } from "../../components/seasonal/SkiaCardSnowCap";
import { SkiaSeasonalCornerArt } from "../../components/seasonal/SkiaSeasonalCornerArt";
import {
  SkiaSeasonalParticlesOverlay,
  SkiaSeasonalSkyBackdrop,
} from "../../components/seasonal/SkiaSeasonalStage";
import { ArmorBadge } from "../../components/streak/ArmorBadge";
import { StreakRoadmapModal } from "../../components/streak/StreakRoadmapModal";
import { AnimatedProgressBar } from "../../components/ui/AnimatedProgressBar";
import { AppPressable } from "../../components/ui/AppPressable";
import { BrandLogo } from "../../components/ui/BrandLogo";
import { HelpIconButton } from "../../components/ui/HelpIconButton";
import { RollingCounter } from "../../components/ui/RollingCounter";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import {
  getBookName,
  TOTAL_BIBLE_CHAPTERS,
} from "../../constants/book-index";
import { getArmorProgress } from "../../constants/streak-tiers";
import { BUTTON_PADDING, FONT_FAMILY, TOUCH_TARGET } from "../../constants/theme";
import {
  getFaithfulMemory,
  getTodayCheckin,
} from "../../services/devotion-journal-service";
import { getNotes } from "../../services/note-service";
import { syncSmartReminders } from "../../services/notification-service";
import {
  evaluateAndApplyGraceShield,
  getUniqueChaptersReadCount,
} from "../../services/streak-service";
import {
  getVerseCollections,
  saveVerseToCollection,
} from "../../services/verse-collection-service";
import {
  FALLBACK_VERSE_OF_DAY,
  getVerseOfDay,
} from "../../services/verse-of-day-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { useSettingsStore } from "../../store/settings-store";
import {
  DevotionCheckin,
  FaithfulMemory,
  Note,
  Streak,
  VerseCollection,
  VerseOfDay,
} from "../../types";
import {
  getLocalDateKey,
  getLocalDateKeyOffset,
  WEEK_LABELS_VI,
} from "../../utils/date-format";
import { formatBibleReference } from "../../utils/reference-formatter";

const EMPTY_STREAK: Streak = {
  currentStreak: 0,
  longestStreak: 0,
  totalReadDays: 0,
  lastReadDate: null,
  todayReadCompleted: false,
};

export default function HomeScreen() {
  const { theme, mode, activeSeason, seasonEffectIntensity } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const reducedMotion = Boolean(useReducedMotion());

  const currentPosition = useBibleReaderStore((s) => s.currentPosition);
  const storeStreak = useBibleReaderStore((s) => s.streak);
  const goTo = useBibleReaderStore((s) => s.goTo);
  const loadStreak = useBibleReaderStore((s) => s.loadStreak);
  const setShareDraft = useBibleReaderStore((s) => s.setShareDraft);
  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);
  const versesRev = useBibleReaderStore((s) => s.revisions.verses);
  const notesRev = useBibleReaderStore((s) => s.revisions.notes);
  const streakRev = useBibleReaderStore((s) => s.revisions.streak);
  const journalRev = useBibleReaderStore((s) => s.revisions.journal);
  const graceShieldEnabled = useSettingsStore((s) => s.graceShieldEnabled);

  const [verseOfDay, setVerseOfDay] = useState<VerseOfDay>(
    FALLBACK_VERSE_OF_DAY
  );
  const [localStreak, setLocalStreak] = useState<Streak>(EMPTY_STREAK);
  const [uniqueChapters, setUniqueChapters] = useState(0);
  const [favoriteVerses, setFavoriteVerses] = useState<VerseCollection[]>([]);
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [todayCheckin, setTodayCheckin] = useState<DevotionCheckin | null>(
    null
  );
  const [faithfulMemory, setFaithfulMemory] = useState<FaithfulMemory | null>(
    null
  );
  const [dismissedMemoryDate, setDismissedMemoryDate] = useState<string | null>(
    null
  );
  const [searchOpen, setSearchOpen] = useState(false);
  const [roadmapOpen, setRoadmapOpen] = useState(false);

  const [focusTick, setFocusTick] = useState(0);
  const [isScreenFocused, setIsScreenFocused] = useState(true);
  const [isAppActive, setIsAppActive] = useState(true);

  useFocusEffect(
    useCallback(() => {
      setFocusTick((t) => t + 1);
      setIsScreenFocused(true);
      return () => {
        setIsScreenFocused(false);
      };
    }, [])
  );

  useEffect(() => {
    const sub = AppState.addEventListener("change", (nextState) => {
      setIsAppActive(nextState === "active");
    });
    return () => sub.remove();
  }, []);

  const showSeasonalEffects =
    activeSeason !== "default" && seasonEffectIntensity !== "off";
  const showChristmasSnowCaps =
    showSeasonalEffects && activeSeason === "christmas";
  const shouldRunSkiaClock =
    showSeasonalEffects &&
    isScreenFocused &&
    isAppActive &&
    !reducedMotion &&
    activeSeason !== "passion";

  const skiaClock = useSharedValue(0);
  const scrollY = useSharedValue(0);

  useEffect(() => {
    if (shouldRunSkiaClock) {
      skiaClock.set(
        withRepeat(
          withTiming(3600, { duration: 3600_000, easing: Easing.linear }),
          -1,
          false
        )
      );
    } else {
      cancelAnimation(skiaClock);
    }
    return () => {
      cancelAnimation(skiaClock);
    };
  }, [shouldRunSkiaClock, skiaClock]);

  const handleHomeScroll = useAnimatedScrollHandler({
    onScroll: (event) => {
      scrollY.set(event.contentOffset.y);
    },
  });

  useEffect(() => {
    let active = true;
    Promise.all([
      getVerseOfDay(),
      evaluateAndApplyGraceShield(graceShieldEnabled),
      getUniqueChaptersReadCount(),
      getVerseCollections(2),
      getNotes(2),
      getTodayCheckin(),
      getFaithfulMemory(),
    ])
      .then(
        ([
          votd,
          shieldOutcome,
          readChapters,
          verses,
          notes,
          checkin,
          memory,
        ]) => {
          if (!active) return;
          setVerseOfDay(votd);
          setLocalStreak(shieldOutcome.streak);
          setUniqueChapters(readChapters);
          setFavoriteVerses(verses);
          setRecentNotes(notes);
          setTodayCheckin(checkin);
          setFaithfulMemory(memory);

          if (shieldOutcome.applied) {
            void loadStreak();
            showToast(
              shieldOutcome.usedShieldKind === "bonus_shield"
                ? "Khiên Ân Điển dự phòng đã bảo vệ chuỗi ngày đọc của bạn hôm qua!"
                : "Khiên Ân Điển đã bảo vệ chuỗi ngày đọc của bạn hôm qua!",
              "info"
            );
          }

          const settings = useSettingsStore.getState();
          if (settings.reminderEnabled || settings.eveningReminderEnabled) {
            void syncSmartReminders({
              morningEnabled: settings.reminderEnabled,
              morningHour: settings.reminderHour,
              morningMinute: settings.reminderMinute,
              eveningEnabled: settings.eveningReminderEnabled,
              eveningHour: settings.eveningReminderHour,
              eveningMinute: settings.eveningReminderMinute,
              streakWarningEnabled: settings.streakWarningEnabled,
              todayReadCompleted: shieldOutcome.streak.todayReadCompleted,
              currentStreak: shieldOutcome.streak.currentStreak,
            });
          }
        }
      )
      .catch((error: unknown) => {
        console.error("Không thể tải trang chủ:", error);
      });

    return () => {
      active = false;
    };
  }, [
    focusTick,
    versesRev,
    notesRev,
    streakRev,
    journalRev,
    graceShieldEnabled,
    loadStreak,
    showToast,
  ]);

  const streak = storeStreak ?? localStreak;

  const weeklyTiles = useMemo(() => {
    const completedOffsets = new Set<number>();
    const streakCount = Math.max(0, Math.floor(streak.currentStreak));
    const startOffset = streak.todayReadCompleted ? 0 : 1;

    for (let i = 0; i < streakCount; i += 1) {
      const offset = startOffset + i;
      if (offset <= 6) {
        completedOffsets.add(offset);
      }
    }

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
        isCompleted: completedOffsets.has(offset),
      };
    });
  }, [streak.currentStreak, streak.todayReadCompleted]);

  const armorProgress = useMemo(
    () => getArmorProgress(streak.currentStreak),
    [streak.currentStreak]
  );

  const progressPercent = Math.min(
    100,
    Math.round((uniqueChapters / TOTAL_BIBLE_CHAPTERS) * 100)
  );

  const handleShareVerseOfDay = () => {
    setShareDraft({
      bookId: verseOfDay.bookId,
      bookName: verseOfDay.bookName,
      chapter: verseOfDay.chapter,
      verses: [{ verse: verseOfDay.verse, text: verseOfDay.text }],
    });
    router.push("/share-verse");
  };

  const handleSaveVerseOfDay = async () => {
    const { alreadyExisted } = await saveVerseToCollection({
      bookId: verseOfDay.bookId,
      chapter: verseOfDay.chapter,
      verse: verseOfDay.verse,
      text: verseOfDay.text,
      collectionName: "Yêu thích",
    });
    bumpDomain("verses");
    showToast(
      alreadyExisted
        ? "Câu gốc này đã có trong danh sách"
        : "Đã lưu câu gốc",
      alreadyExisted ? "info" : "success"
    );
  };

  const handleOpenVerse = async (
    bookId: string,
    chapter: number,
    verse = 1
  ) => {
    await goTo(bookId, chapter, verse);
    router.navigate("/(tabs)/bible");
  };

  const handleShareSavedVerse = (v: VerseCollection) => {
    setShareDraft({
      bookId: v.bookId,
      bookName: getBookName(v.bookId),
      chapter: v.chapter,
      verses: [{ verse: v.verse, text: v.text }],
    });
    router.push("/share-verse");
  };

  const currentBookName = getBookName(currentPosition.bookId);

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {/* Layer 0: Ánh sáng khí quyển dịu nhẹ sau vùng đầu màn hình */}
      <SkiaSeasonalSkyBackdrop
        season={activeSeason}
        mode={mode}
        visible={showSeasonalEffects}
        clock={skiaClock}
        reducedMotion={reducedMotion}
      />

      {/* Fixed Safe-Area Top Bar (giữ thoáng sạch, không gắn trái châu che tiêu đề) */}
      <View
        style={[
          styles.topBar,
          {
            paddingTop: insets.top + 8,
            backgroundColor: showSeasonalEffects
              ? "transparent"
              : theme.background,
          },
        ]}
      >
        <View style={styles.brandRow}>
          <BrandLogo size={32} variant="medallion" />
          <Text style={[styles.brandTitle, { color: theme.primary }]}>
            Trung Tín
          </Text>
        </View>

        <AppPressable
          onPress={() => setSearchOpen(true)}
          haptic="selection"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Tìm kiếm Kinh Thánh"
          style={[
            styles.searchCircleBtn,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Search size={20} color={theme.primary} strokeWidth={2} />
        </AppPressable>
      </View>

      <Animated.ScrollView
        style={styles.scrollFlex}
        showsVerticalScrollIndicator={false}
        onScroll={handleHomeScroll}
        scrollEventThrottle={16}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Seasonal Holiday Banner (chỉ hiện tinh tế khi đang trong kỳ lễ Tin Lành) */}
        <SeasonalBannerCard
          onOpenSeasonVerse={(bId, ch, v) => void handleOpenVerse(bId, ch, v)}
        />

        {/* Hero: Verse of the Day + Tuyết phủ 3D ôm bo góc (Mùa Giáng Sinh) */}
        <View style={styles.snowCapAnchor}>
          <SkiaCardSnowCap
            visible={showChristmasSnowCaps}
            variant="lightCard"
            cornerRadius={20}
            mode={mode}
            clock={skiaClock}
            scrollY={scrollY}
            reducedMotion={reducedMotion}
          />
          <View
            style={[
              styles.votdOuter,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <LinearGradient
              colors={
                theme.isDark
                  ? ["#2c2f21", "#23251a"]
                  : theme.mode === "sepia"
                    ? ["#faf2e4", "#eedec4"]
                    : ["#ffffff", "#f5f4de"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.votdGradient}
            >
              {/* Signature Sacred Grace vertical accent bar */}
              <View
                style={[
                  styles.votdLeftBar,
                  { backgroundColor: theme.secondary },
                ]}
              />

              <View style={styles.rowBetween}>
                <Text style={[styles.votdKicker, { color: theme.secondary }]}>
                  Câu gốc hôm nay
                </Text>
                <HelpIconButton
                  title="Câu gốc hôm nay"
                  items={[
                    {
                      label: "Đổi mỗi ngày",
                      description:
                        "Mỗi ngày ứng dụng tự chọn một câu Kinh Thánh khích lệ ngay trên máy mà không cần mạng.",
                    },
                    {
                      label: "Chia sẻ",
                      description:
                        "Tạo hình ảnh đẹp có kèm địa chỉ Kinh Thánh và thời gian chia sẻ để gửi cho người thân.",
                    },
                    {
                      label: "Lưu",
                      description:
                        "Giữ lại câu gốc này trong mục Câu gốc của bạn.",
                    },
                  ]}
                />
              </View>

              <AppPressable
                pressedScale={0.99}
                onPress={() =>
                  void handleOpenVerse(
                    verseOfDay.bookId,
                    verseOfDay.chapter,
                    verseOfDay.verse
                  )
                }
              >
                <Text style={[styles.votdText, { color: theme.primary }]}>
                  “{verseOfDay.text}”
                </Text>
                <Text style={[styles.votdRef, { color: theme.textMuted }]}>
                  — {verseOfDay.reference}
                </Text>
              </AppPressable>

              <View style={styles.votdActions}>
                <AppPressable
                  onPress={handleShareVerseOfDay}
                  haptic="light"
                  accessibilityRole="button"
                  accessibilityLabel="Chia sẻ hình ảnh câu gốc hôm nay"
                  style={[
                    styles.ctaBtn,
                    { backgroundColor: theme.primary },
                  ]}
                >
                  <ImageIcon size={16} color={theme.onPrimary} />
                  <Text style={[styles.ctaBtnText, { color: theme.onPrimary }]}>
                    Chia sẻ
                  </Text>
                </AppPressable>

                <AppPressable
                  onPress={() => void handleSaveVerseOfDay()}
                  haptic="light"
                  accessibilityRole="button"
                  accessibilityLabel="Lưu câu gốc hôm nay"
                  style={[
                    styles.ctaBtn,
                    {
                      backgroundColor: theme.surfaceContainer,
                      borderWidth: 1,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Bookmark size={16} color={theme.primary} />
                  <Text style={[styles.ctaBtnText, { color: theme.primary }]}>
                    Lưu
                  </Text>
                </AppPressable>
              </View>
            </LinearGradient>
          </View>
        </View>

        {/* Continue Reading Featured Card + Tuyết phủ 3D + Cây thông Giáng Sinh phát sáng */}
        <View style={styles.snowCapAnchor}>
          <SkiaCardSnowCap
            visible={showChristmasSnowCaps}
            variant="darkCard"
            cornerRadius={18}
            mode={mode}
            clock={skiaClock}
            scrollY={scrollY}
            reducedMotion={reducedMotion}
          />
          <AppPressable
            onPress={() => router.navigate("/(tabs)/bible")}
            haptic="light"
            accessibilityRole="button"
            accessibilityLabel={`Tiếp tục đọc ${currentBookName} chương ${currentPosition.chapter}`}
            style={[
              styles.continueCard,
              { backgroundColor: theme.featuredCard },
            ]}
          >
            <View
              style={[
                styles.continueTextCol,
                showSeasonalEffects ? styles.continueTextColWithArt : null,
              ]}
            >
              <Text
                style={[
                  styles.continueKicker,
                  { color: theme.onFeaturedCardAccent },
                ]}
              >
                Tiếp tục đọc
              </Text>
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.84}
                style={[styles.continueTitle, { color: theme.onFeaturedCard }]}
              >
                {currentBookName} • Chương {currentPosition.chapter}
              </Text>
            </View>

            <SkiaSeasonalCornerArt
              season={activeSeason}
              visible={showSeasonalEffects}
              clock={skiaClock}
              reducedMotion={reducedMotion}
            />

            <View
              style={[
                styles.continueArrowBox,
                { backgroundColor: theme.featuredActionBg },
              ]}
            >
              <ArrowRight size={20} color={theme.onFeaturedAction} />
            </View>
          </AppPressable>
        </View>

        {/* 4 Quick Shortcuts (1 row, smart font scaling for 375px screens) */}
        <View style={styles.quickRow}>
          {[
            {
              label: "Kinh Thánh",
              icon: BookOpen,
              onPress: () => router.navigate("/(tabs)/bible"),
            },
            {
              label: "Câu gốc",
              icon: Bookmark,
              onPress: () =>
                router.push({
                  pathname: "/(tabs)/study",
                  params: { tab: "verses" },
                }),
            },
            {
              label: "Ghi chú",
              icon: PenLine,
              onPress: () =>
                router.push({
                  pathname: "/(tabs)/study",
                  params: { tab: "notes" },
                }),
            },
            {
              label: "Lưu bài giảng",
              icon: ScrollText,
              onPress: () =>
                router.push({
                  pathname: "/(tabs)/study",
                  params: { tab: "sermons" },
                }),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <AppPressable
                key={item.label}
                onPress={item.onPress}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel={item.label}
                style={[
                  styles.quickTile,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <Icon size={22} color={theme.primary} strokeWidth={1.9} />
                <Text
                  numberOfLines={2}
                  adjustsFontSizeToFit
                  minimumFontScale={0.82}
                  maxFontSizeMultiplier={1.1}
                  style={[styles.quickLabel, { color: theme.text }]}
                >
                  {item.label}
                </Text>
              </AppPressable>
            );
          })}
        </View>

        {/* Góc Check-in nhanh "Hôm nay với Chúa" */}
        <DailyCheckinCard
          checkin={todayCheckin}
          onSaved={(saved) => {
            setTodayCheckin(saved);
            bumpDomain("journal");
            showToast("Đã lưu check-in vào nhật ký hôm nay");
          }}
          onOpenVerse={(bId, ch, v) => void handleOpenVerse(bId, ch, v)}
          onShareVerse={(bId, bName, ch, v, txt) => {
            setShareDraft({
              bookId: bId,
              bookName: bName,
              chapter: ch,
              verses: [{ verse: v, text: txt }],
            });
            router.push("/share-verse");
          }}
        />

        {/* Ký ức Thành Tín ("Ngày này tháng trước / năm xưa") */}
        <FaithfulMemoryCard
          memory={
            dismissedMemoryDate === getLocalDateKey() ? null : faithfulMemory
          }
          onOpenDiary={(dateKey) =>
            router.push({ pathname: "/journey", params: { date: dateKey } })
          }
          onDismiss={() => setDismissedMemoryDate(getLocalDateKey())}
        />

        {/* Daily Reading Habit (Streak & Armor of God) + Progress */}
        <View
          style={[
            styles.habitCard,
            {
              backgroundColor: theme.surfaceLow,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.rowBetween}>
            <View style={styles.titleWithHelp}>
              <Text style={[styles.sectionTitle, { color: theme.primary }]}>
                Hành trình hằng ngày
              </Text>
              <HelpIconButton
                title="Chuỗi ngày & Khí giới"
                items={[
                  {
                    label: "Cách tính",
                    description:
                      "Đọc Kinh Thánh ít nhất 30 giây trong ngày hoặc chuyển sang chương mới sẽ được tính hoàn thành ngày hôm đó.",
                  },
                  {
                    label: "Khí giới Đức Chúa Trời",
                    description:
                      "Duy trì chuỗi ngày đọc liên tiếp để trang bị đủ 9 món Khí giới theo Ê-phê-sô 6:10–18. Chạm vào thẻ cấp bậc bên dưới để xem toàn bộ lộ trình.",
                  },
                  {
                    label: "Lịch nhiệt & Khiên Ân Điển",
                    description:
                      "Chạm Lịch & Nhật ký để xem bản đồ trung tín cả năm, xem lại dấu ấn từng ngày và trạng thái Khiên Ân Điển bảo vệ chuỗi.",
                  },
                ]}
              />
            </View>

            <View style={styles.streakCounter}>
              <RollingCounter
                testID="home-streak-counter"
                value={streak.currentStreak}
                style={[styles.streakNum, { color: theme.secondary }]}
              />
              <Text style={[styles.streakUnit, { color: theme.secondary }]}>
                ngày
              </Text>
            </View>
          </View>

          {/* Tappable Armor Tier Strip */}
          <AppPressable
            onPress={() => setRoadmapOpen(true)}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel={`Xem lộ trình Khí giới Đức Chúa Trời, hiện tại: ${armorProgress.displayTitle}`}
            style={[
              styles.innerStripCard,
              {
                backgroundColor: theme.card,
                borderColor: streak.todayReadCompleted
                  ? theme.secondary
                  : theme.borderSubtle,
              },
            ]}
          >
            <ArmorBadge
              tierId={armorProgress.currentTier?.id ?? "none"}
              size="md"
              variant={armorProgress.currentTier ? "filled" : "locked"}
              glow={streak.todayReadCompleted}
            />
            <View style={styles.armorInfo}>
              <View style={styles.armorTopRow}>
                <Text
                  numberOfLines={1}
                  style={[styles.armorTitle, { color: theme.primary }]}
                >
                  {armorProgress.displayTitle}
                </Text>
                <Text style={[styles.armorRemaining, { color: theme.secondary }]}>
                  {armorProgress.nextTier
                    ? `Còn ${armorProgress.daysToNext} ngày`
                    : "Trọn bộ"}
                </Text>
              </View>
              <AnimatedProgressBar
                testID="home-armor-progress"
                percent={Math.max(
                  streak.currentStreak > 0 ? 8 : 0,
                  Math.round(armorProgress.progressRatio * 100)
                )}
                trackColor={theme.surfaceHigh}
                fillColor={theme.secondary}
                height={6}
                borderRadius={3}
              />
              <Text
                numberOfLines={1}
                style={[styles.armorNext, { color: theme.textMuted }]}
              >
                {armorProgress.nextTier
                  ? `Tiếp theo: ${armorProgress.nextTier.name} (${armorProgress.nextTier.minDays} ngày)`
                  : "Ê-phê-sô 6:10–18 • Đứng vững vàng mỗi ngày"}
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textSubtle} />
          </AppPressable>

          {/* 7 day tiles */}
          <View style={styles.weekRow}>
            {weeklyTiles.map((tile) => {
              const needsTodayReminder =
                tile.isToday && !tile.isCompleted && streak.currentStreak > 0;
              return (
                <View
                  key={tile.key}
                  style={[
                    styles.weekTile,
                    {
                      backgroundColor: tile.isCompleted
                        ? theme.card
                        : tile.isToday
                          ? theme.secondarySoft
                          : theme.background,
                      borderWidth: needsTodayReminder
                        ? 1.5
                        : tile.isCompleted
                          ? 1
                          : 0,
                      borderStyle: needsTodayReminder ? "dashed" : "solid",
                      borderColor: needsTodayReminder
                        ? theme.secondary
                        : theme.borderSubtle,
                      opacity: tile.isCompleted || tile.isToday ? 1 : 0.72,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.weekTileLabel,
                      {
                        color: tile.isToday ? theme.primary : theme.textSubtle,
                      },
                    ]}
                  >
                    {tile.label}
                  </Text>
                  {tile.isCompleted ? (
                    <View
                      style={[
                        styles.checkCircle,
                        { backgroundColor: theme.secondary },
                      ]}
                    >
                      <Check
                        size={12}
                        color={theme.onSecondary}
                        strokeWidth={3}
                      />
                    </View>
                  ) : tile.isToday ? (
                    <Clock size={16} color={theme.secondary} />
                  ) : (
                    <View
                      style={[
                        styles.weekDot,
                        { backgroundColor: theme.border },
                      ]}
                    />
                  )}
                </View>
              );
            })}
          </View>

          {/* Quick link to Yearly Heatmap & Daily Diary */}
          <AppPressable
            onPress={() => router.push("/journey")}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Mở lịch nhiệt cả năm và nhật ký hành trình"
            style={[
              styles.journeyLinkStrip,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <View
              style={[
                styles.journeyIconBox,
                { backgroundColor: theme.secondarySoft },
              ]}
            >
              <CalendarDays size={18} color={theme.secondary} />
            </View>
            <View style={styles.progressTextCol}>
              <Text style={[styles.progressTitle, { color: theme.primary }]}>
                Lịch nhiệt & Nhật ký ngày
              </Text>
              <Text style={[styles.progressSub, { color: theme.textMuted }]}>
                Xem lại dấu ấn với Chúa cả năm & Khiên Ân Điển
              </Text>
            </View>
            <ChevronRight size={18} color={theme.textSubtle} />
          </AppPressable>

          {/* Compact progress strip -> 66-book progress map */}
          <AppPressable
            onPress={() => router.push("/bible-progress")}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Mở bản đồ tiến độ 66 sách Kinh Thánh"
            style={[
              styles.progressStrip,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <ProgressRing
              percent={progressPercent}
              size={72}
              strokeWidth={6}
              subtitle="đã đọc"
            />
            <View style={styles.progressTextCol}>
              <Text style={[styles.progressTitle, { color: theme.primary }]}>
                Bản đồ 66 sách Kinh Thánh
              </Text>
              <Text style={[styles.progressSub, { color: theme.textMuted }]}>
                {uniqueChapters} / {TOTAL_BIBLE_CHAPTERS} chương đã đọc
              </Text>
            </View>
            <ArrowRight size={18} color={theme.textSubtle} />
          </AppPressable>
        </View>

        {/* Favorite Verses Preview */}
        <View style={styles.sectionBlock}>
          <View style={styles.rowBetween}>
            <Text style={[styles.listHeading, { color: theme.primary }]}>
              Câu gốc yêu thích
            </Text>
            <AppPressable
              onPress={() =>
                router.push({
                  pathname: "/(tabs)/study",
                  params: { tab: "verses" },
                })
              }
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text style={[styles.seeAllText, { color: theme.secondary }]}>
                Xem tất cả
              </Text>
            </AppPressable>
          </View>

          {favoriteVerses.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surfaceLow },
              ]}
            >
              <Text style={[styles.emptyCardText, { color: theme.textSubtle }]}>
                Chưa có câu gốc đã lưu.
              </Text>
            </View>
          ) : (
            <View style={styles.previewList}>
              {favoriteVerses.map((v) => (
                <AppPressable
                  key={v.id}
                  pressedScale={0.985}
                  onPress={() => void handleOpenVerse(v.bookId, v.chapter, v.verse)}
                  style={[
                    styles.favVerseCard,
                    {
                      backgroundColor: theme.card,
                      borderLeftColor: theme.secondary,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={3}
                    style={[styles.favVerseText, { color: theme.primary }]}
                  >
                    “{v.text}”
                  </Text>
                  <View style={styles.rowBetween}>
                    <Text
                      style={[styles.favVerseRef, { color: theme.textSubtle }]}
                    >
                      {formatBibleReference(v.bookId, v.chapter, v.verse)}
                    </Text>
                    <AppPressable
                      onPress={() => handleShareSavedVerse(v)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityRole="button"
                      accessibilityLabel="Chia sẻ câu gốc thành ảnh"
                      style={styles.shareIconBtn}
                    >
                      <ImageIcon size={17} color={theme.secondary} />
                    </AppPressable>
                  </View>
                </AppPressable>
              ))}
            </View>
          )}
        </View>

        {/* Recent Notes Preview */}
        <View style={styles.sectionBlock}>
          <View style={styles.rowBetween}>
            <Text style={[styles.listHeading, { color: theme.primary }]}>
              Ghi chú gần đây
            </Text>
            <AppPressable
              onPress={() => router.push("/note-editor")}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Tạo ghi chú mới"
              style={[
                styles.addNoteBtn,
                { backgroundColor: theme.surfaceContainer },
              ]}
            >
              <Plus size={18} color={theme.primary} />
            </AppPressable>
          </View>

          {recentNotes.length === 0 ? (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.surfaceLow },
              ]}
            >
              <Text style={[styles.emptyCardText, { color: theme.textSubtle }]}>
                Chưa có ghi chú nào.
              </Text>
            </View>
          ) : (
            <View style={styles.previewList}>
              {recentNotes.map((note) => (
                <AppPressable
                  key={note.id}
                  pressedScale={0.985}
                  onPress={() =>
                    router.push({
                      pathname: "/note-editor",
                      params: { id: note.id },
                    })
                  }
                  style={[
                    styles.noteCard,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Text
                    numberOfLines={1}
                    style={[styles.noteTitle, { color: theme.primary }]}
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
                    style={[styles.noteBody, { color: theme.textMuted }]}
                  >
                    {note.content.replace(/[#>*_-]/g, "").trim()}
                  </Text>
                </AppPressable>
              ))}
            </View>
          )}
        </View>
      </Animated.ScrollView>

      {/* Layer 4: Tuyết rơi 3 tầng bokeh / Hạt nổi GPU toàn màn Trang chủ (pointerEvents="none") */}
      <SkiaSeasonalParticlesOverlay
        season={activeSeason}
        mode={mode}
        intensity={seasonEffectIntensity}
        active={shouldRunSkiaClock}
        clock={skiaClock}
        scrollY={scrollY}
        reducedMotion={reducedMotion}
      />

      <BibleSearchModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLocation={(bookId, chapter, verse) => {
          void handleOpenVerse(bookId, chapter, verse);
        }}
      />

      <StreakRoadmapModal
        visible={roadmapOpen}
        onClose={() => setRoadmapOpen(false)}
        streak={streak}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  scrollFlex: {
    flex: 1,
  },
  snowCapAnchor: {
    position: "relative",
    overflow: "visible",
  },
  topBar: {
    paddingHorizontal: 20,
    paddingBottom: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    zIndex: 2,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  brandTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 26,
    letterSpacing: -0.3,
  },
  searchCircleBtn: {
    width: TOUCH_TARGET.min,
    height: TOUCH_TARGET.min,
    borderRadius: 22,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 32,
    gap: 18,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  votdOuter: {
    borderRadius: 20,
    overflow: "hidden",
    borderWidth: 1,
    shadowColor: "#1b1d0e",
    shadowOpacity: 0.06,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
    elevation: 3,
  },
  votdGradient: {
    padding: 22,
    paddingLeft: 26,
    gap: 14,
  },
  votdLeftBar: {
    position: "absolute",
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  votdKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: "uppercase",
  },
  votdText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 21,
    lineHeight: 33,
  },
  votdRef: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
    marginTop: 10,
  },
  votdActions: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  ctaBtn: {
    minHeight: BUTTON_PADDING.cta.minHeight,
    paddingVertical: BUTTON_PADDING.cta.paddingVertical,
    paddingHorizontal: BUTTON_PADDING.cta.paddingHorizontal,
    borderRadius: BUTTON_PADDING.cta.borderRadius,
    gap: BUTTON_PADDING.cta.gap,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  ctaBtnText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 14,
  },
  continueCard: {
    borderRadius: 18,
    padding: 20,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    overflow: "hidden",
  },
  continueTextCol: {
    flex: 1,
    gap: 4,
    zIndex: 3,
  },
  continueTextColWithArt: {
    paddingRight: 54,
  },
  continueKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: "uppercase",
  },
  continueTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18.5,
  },
  continueArrowBox: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 3,
  },
  quickRow: {
    flexDirection: "row",
    gap: 8,
  },
  quickTile: {
    flex: 1,
    paddingVertical: BUTTON_PADDING.quickTile.paddingVertical,
    paddingHorizontal: 4,
    minHeight: BUTTON_PADDING.quickTile.minHeight,
    borderRadius: BUTTON_PADDING.quickTile.borderRadius,
    gap: BUTTON_PADDING.quickTile.gap,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  quickLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 11.5,
    lineHeight: 15,
    textAlign: "center",
  },
  habitCard: {
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    gap: 16,
  },
  titleWithHelp: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  sectionTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
  },
  streakCounter: {
    flexDirection: "row",
    alignItems: "baseline",
    gap: 4,
  },
  streakNum: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 28,
  },
  streakUnit: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    textTransform: "uppercase",
  },
  innerStripCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    gap: 12,
  },
  armorInfo: {
    flex: 1,
    gap: 4,
  },
  armorTopRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 6,
  },
  armorTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 15,
    flexShrink: 1,
  },
  armorRemaining: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
  },
  armorTrack: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
  },
  armorNext: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
  },
  weekRow: {
    flexDirection: "row",
    gap: 6,
  },
  weekTile: {
    flex: 1,
    aspectRatio: 0.92,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  weekTileLabel: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 10,
  },
  checkCircle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  weekDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  journeyLinkStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    borderWidth: 1,
    gap: 12,
  },
  journeyIconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  progressStrip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    gap: 16,
  },
  progressTextCol: {
    flex: 1,
    gap: 4,
  },
  progressTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14,
  },
  progressSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13,
  },
  sectionBlock: {
    gap: 12,
  },
  listHeading: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 19,
  },
  seeAllText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13,
  },
  emptyCard: {
    borderRadius: 16,
    padding: 18,
  },
  emptyCardText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 14,
  },
  previewList: {
    gap: 10,
  },
  favVerseCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderLeftWidth: 3,
    gap: 10,
  },
  favVerseText: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 16,
    lineHeight: 26,
  },
  favVerseRef: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  shareIconBtn: {
    padding: 4,
  },
  addNoteBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  noteCard: {
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    gap: 6,
  },
  noteTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 15,
  },
  noteBody: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13,
    lineHeight: 20,
  },
});
