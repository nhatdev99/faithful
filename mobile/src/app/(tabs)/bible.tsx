import { FlashList, FlashListRef } from "@shopify/flash-list";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Search,
  SlidersHorizontal,
} from "lucide-react-native";
import React, {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  ActivityIndicator,
  LayoutChangeEvent,
  NativeScrollEvent,
  NativeSyntheticEvent,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import Animated, {
  Easing,
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BibleSearchModal } from "../../components/bible/BibleSearchModal";
import { BookChapterModal } from "../../components/bible/BookChapterModal";
import { ReaderSettingsModal } from "../../components/bible/ReaderSettingsModal";
import { VerseSelectionBar } from "../../components/bible/VerseSelectionBar";
import { AppPressable } from "../../components/ui/AppPressable";
import { HelpIconButton } from "../../components/ui/HelpIconButton";
import { useReaderChrome } from "../../components/ui/ReaderChromeContext";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import {
  getBookName,
  getNextChapterPosition,
  getPrevChapterPosition,
} from "../../constants/book-index";
import { formatContinuousVerseText } from "../../constants/streak-tiers";
import {
  BUTTON_PADDING,
  FONT_FAMILY,
  ThemePalette,
  TOUCH_TARGET,
} from "../../constants/theme";
import { saveManyVersesToCollection } from "../../services/verse-collection-service";
import {
  makeChapterKey,
  useBibleReaderStore,
} from "../../store/bible-reader-store";
import { useSettingsStore } from "../../store/settings-store";
import {
  Highlight,
  HighlightColorId,
  Section,
  ShareVerseItem,
  Verse,
} from "../../types";
import { formatBibleReference } from "../../utils/reference-formatter";
import {
  computeChapterTransitionDirection,
  SANCTUARY_TIMING,
} from "../../utils/sanctuary-motion";
import {
  createScrollChromeState,
  stepScrollChrome,
} from "../../utils/scroll-chrome";

const STREAK_MIN_READ_MS = 30_000;
/** Đệm đáy ổn định giúp đóng/mở VerseSelectionBar KHÔNG bao giờ làm giật ScrollView ở cuối chương */
const STABLE_BOTTOM_PADDING = 200;

type VerseListRow =
  | { type: "title"; key: string }
  | { type: "section_heading"; key: string; title: string; isFirst: boolean }
  | { type: "section_spacer"; key: string }
  | { type: "verse"; key: string; verse: Verse }
  | { type: "footer"; key: string };

interface FocusedPulseOverlayProps {
  pulse: SharedValue<number>;
  color: string;
}

const FocusedPulseOverlay = memo(function FocusedPulseOverlay({
  pulse,
  color,
}: FocusedPulseOverlayProps) {
  const animatedStyle = useAnimatedStyle(() => {
    const p = pulse.get();
    return {
      opacity: p * 0.3,
    };
  });

  return (
    <Animated.View
      testID="verse-focus-pulse"
      pointerEvents="none"
      style={[
        StyleSheet.absoluteFill,
        {
          backgroundColor: color,
          borderRadius: 10,
          borderLeftWidth: 3,
          borderLeftColor: color,
        },
        animatedStyle,
      ]}
    />
  );
});

interface ContinuousSectionProps {
  section: Section;
  sectionIndex: number;
  fontSize: number;
  lineHeight: number;
  verseNumberSize: number;
  theme: ThemePalette;
  selectedVerseNumbers: Set<number>;
  chapterHighlights: Record<number, Highlight>;
  focusedVerse: number | null;
  focusPulse: SharedValue<number>;
  onToggleVerse: (verseNum: number, text: string) => void;
  onLayoutSection: (
    sectionIdx: number,
    layout: { y: number; height: number; headingHeight: number }
  ) => void;
}

const ContinuousSectionBlock = memo(function ContinuousSectionBlock({
  section,
  sectionIndex,
  fontSize,
  lineHeight,
  verseNumberSize,
  theme,
  selectedVerseNumbers,
  chapterHighlights,
  focusedVerse,
  focusPulse,
  onToggleVerse,
  onLayoutSection,
}: ContinuousSectionProps) {
  const headingHeightRef = useRef(0);
  const blockLayoutRef = useRef<{ y: number; height: number }>({
    y: 0,
    height: 0,
  });

  const hasFocusedVerse =
    focusedVerse !== null && section.verses.some((v) => v.verse === focusedVerse);

  const focusBarStyle = useAnimatedStyle(() => {
    const p = focusPulse.get();
    return {
      opacity: hasFocusedVerse ? p * 0.9 : 0,
      transform: [{ scaleY: hasFocusedVerse ? 0.85 + p * 0.15 : 0.85 }],
    };
  }, [hasFocusedVerse]);

  const emitLayout = () => {
    onLayoutSection(sectionIndex, {
      y: blockLayoutRef.current.y,
      height: blockLayoutRef.current.height,
      headingHeight: headingHeightRef.current,
    });
  };

  return (
    <View
      onLayout={(e) => {
        blockLayoutRef.current = {
          y: e.nativeEvent.layout.y,
          height: e.nativeEvent.layout.height,
        };
        emitLayout();
      }}
      style={{
        marginTop: sectionIndex === 0 ? 0 : section.title ? 26 : 16,
        position: "relative",
      }}
    >
      {section.title ? (
        <Text
          onLayout={(e) => {
            headingHeightRef.current = e.nativeEvent.layout.height + 10;
            emitLayout();
          }}
          style={{
            fontFamily: FONT_FAMILY.serifBold,
            fontSize: Math.min(26, fontSize + 3),
            lineHeight: Math.ceil((fontSize + 3) * 1.45),
            color: theme.secondary,
            marginBottom: 10,
          }}
        >
          {section.title}
        </Text>
      ) : null}

      <View style={{ position: "relative" }}>
        {hasFocusedVerse ? (
          <Animated.View
            testID="verse-focus-pulse"
            pointerEvents="none"
            style={[
              {
                position: "absolute",
                left: -10,
                top: 2,
                bottom: 2,
                width: 3,
                borderRadius: 2,
                backgroundColor: theme.secondary,
              },
              focusBarStyle,
            ]}
          />
        ) : null}

        <Text
          style={{
            fontFamily: FONT_FAMILY.sansRegular,
            fontSize,
            lineHeight,
            color: theme.text,
          }}
        >
          {section.verses.map((v, vIdx) => {
            const isSelected = selectedVerseNumbers.has(v.verse);
            const highlight = chapterHighlights[v.verse];
            const isFocused = focusedVerse === v.verse;
            const cleaned = formatContinuousVerseText(v.text);
            const trailingSpace = vIdx < section.verses.length - 1 ? " " : "";

            const spanBg = isSelected
              ? theme.secondarySoft
              : highlight
                ? theme.highlights[highlight.color].bg
                : isFocused
                  ? theme.secondarySoft
                  : undefined;

            return (
              <Text
                key={v.verse}
                onPress={() => onToggleVerse(v.verse, cleaned)}
                accessibilityLabel={`Câu ${v.verse}: ${cleaned}`}
                style={{
                  backgroundColor: spanBg,
                  textDecorationLine: isSelected ? "underline" : undefined,
                  textDecorationColor: theme.secondary,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: verseNumberSize,
                    color: isSelected ? theme.primary : theme.secondary,
                  }}
                >
                  {v.verse}
                  {"\u00A0"}
                </Text>
                {cleaned}
                {trailingSpace}
              </Text>
            );
          })}
        </Text>
      </View>
    </View>
  );
});

export default function BibleReaderScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const currentPosition = useBibleReaderStore((s) => s.currentPosition);
  const currentChapterData = useBibleReaderStore((s) => s.currentChapterData);
  const chapterHighlights = useBibleReaderStore((s) => s.chapterHighlights);
  const isLoading = useBibleReaderStore((s) => s.isLoading);
  const pendingScrollTarget = useBibleReaderStore((s) => s.pendingScrollTarget);
  const highlightsRevision = useBibleReaderStore((s) => s.revisions.highlights);

  const ensureChapterLoaded = useBibleReaderStore((s) => s.ensureChapterLoaded);
  const refreshChapterHighlights = useBibleReaderStore(
    (s) => s.refreshChapterHighlights
  );
  const goTo = useBibleReaderStore((s) => s.goTo);
  const consumePendingScroll = useBibleReaderStore(
    (s) => s.consumePendingScroll
  );
  const setChapterScrollOffset = useBibleReaderStore(
    (s) => s.setChapterScrollOffset
  );
  const nextChapter = useBibleReaderStore((s) => s.nextChapter);
  const prevChapter = useBibleReaderStore((s) => s.prevChapter);
  const highlightVerses = useBibleReaderStore((s) => s.highlightVerses);
  const clearVerseHighlights = useBibleReaderStore(
    (s) => s.clearVerseHighlights
  );
  const recordReading = useBibleReaderStore((s) => s.recordReading);
  const pendingCompletedBook = useBibleReaderStore(
    (s) => s.pendingCompletedBook
  );
  const clearPendingCompletedBook = useBibleReaderStore(
    (s) => s.clearPendingCompletedBook
  );
  const setShareDraft = useBibleReaderStore((s) => s.setShareDraft);
  const setStreakModalBlocked = useBibleReaderStore(
    (s) => s.setStreakModalBlocked
  );
  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);

  const fontSize = useSettingsStore((s) => s.fontSize);
  const lineHeightMultiplier = useSettingsStore((s) => s.lineHeightMultiplier);
  const readingLayout = useSettingsStore((s) => s.readingLayout);
  const autoHideReaderChrome = useSettingsStore((s) => s.autoHideReaderChrome);

  const {
    headerProgress,
    headerHidden,
    tabBarHeight,
    setScrollHidden,
    setSelectionBarActive,
    resetChrome,
  } = useReaderChrome();

  const [headerHeight, setHeaderHeight] = useState(() => insets.top + 64);
  const [selectorOpen, setSelectorOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectionState, setSelectionState] = useState<{
    chapterKey: string;
    verses: ShareVerseItem[];
  }>({ chapterKey: "", verses: [] });
  const [focusedVerse, setFocusedVerse] = useState<number | null>(null);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const flashListRef = useRef<FlashListRef<VerseListRow> | null>(null);
  const scrollChromeRef = useRef(createScrollChromeState());
  const sectionLayoutsRef = useRef<
    Record<number, { y: number; height: number; headingHeight: number }>
  >({});

  const chapterKey = makeChapterKey(
    currentPosition.bookId,
    currentPosition.chapter
  );

  const selectedVerses = useMemo(
    () =>
      selectionState.chapterKey === chapterKey ? selectionState.verses : [],
    [selectionState, chapterKey]
  );

  const setSelectedVerses = useCallback(
    (
      updater:
        | ShareVerseItem[]
        | ((prev: ShareVerseItem[]) => ShareVerseItem[])
    ) => {
      setSelectionState((prev) => {
        const current = prev.chapterKey === chapterKey ? prev.verses : [];
        const next =
          typeof updater === "function" ? updater(current) : updater;
        return { chapterKey, verses: next };
      });
    },
    [chapterKey]
  );

  // Tự hiện lại thanh điều hướng mỗi khi đổi chương hoặc người dùng tắt chế độ tự ẩn
  useEffect(() => {
    scrollChromeRef.current = createScrollChromeState();
    resetChrome();
  }, [chapterKey, autoHideReaderChrome, resetChrome]);

  // Ẩn mượt Bottom Tabs khi mở thanh chọn câu Kinh Thánh để không bao giờ đè nhau
  useEffect(() => {
    setSelectionBarActive(selectedVerses.length > 0);
    return () => {
      setSelectionBarActive(false);
    };
  }, [selectedVerses.length, setSelectionBarActive]);

  const handleHeaderLayout = useCallback((e: LayoutChangeEvent) => {
    const measured = Math.ceil(e.nativeEvent.layout.height);
    if (measured > 0) {
      setHeaderHeight((prev) => (Math.abs(prev - measured) > 1 ? measured : prev));
    }
  }, []);

  const handleReaderScroll = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
      const { next, changed } = stepScrollChrome(
        scrollChromeRef.current,
        {
          offsetY: contentOffset.y,
          contentHeight: contentSize.height,
          viewportHeight: layoutMeasurement.height,
        },
        { enabled: autoHideReaderChrome }
      );
      scrollChromeRef.current = next;
      if (changed) {
        setScrollHidden(next.hidden);
      }
    },
    [autoHideReaderChrome, setScrollHidden]
  );

  const reducedMotion = useReducedMotion();
  const chapterOpacity = useSharedValue(1);
  const chapterTranslateX = useSharedValue(0);
  const focusPulse = useSharedValue(0);
  const lastAnimatedChapterRef = useRef<{
    bookId: string;
    chapter: number;
  } | null>(null);

  // Chuyển chương kiểu lật trang nhẹ đúng chiều tới/lui (chỉ khi đổi chương qua nút hoặc mục lục)
  useEffect(() => {
    if (!currentChapterData) return;
    const nextPos = {
      bookId: currentChapterData.bookId,
      chapter: currentChapterData.chapter,
    };
    const dir = computeChapterTransitionDirection(
      lastAnimatedChapterRef.current,
      nextPos
    );
    lastAnimatedChapterRef.current = nextPos;

    if (dir === 0 || reducedMotion) {
      chapterOpacity.set(1);
      chapterTranslateX.set(0);
      return;
    }

    chapterOpacity.set(0.32);
    chapterTranslateX.set(dir * 18);
    chapterOpacity.set(
      withTiming(1, {
        duration: SANCTUARY_TIMING.normal,
        easing: Easing.out(Easing.cubic),
      })
    );
    chapterTranslateX.set(
      withTiming(0, {
        duration: SANCTUARY_TIMING.normal,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [
    currentChapterData,
    reducedMotion,
    chapterOpacity,
    chapterTranslateX,
  ]);

  // Ánh sáng định vị câu 2 nhịp dịu khi nhảy từ Tìm kiếm / Trích dẫn bài giảng
  useEffect(() => {
    if (focusedVerse === null) {
      focusPulse.set(0);
      return;
    }
    if (reducedMotion) {
      focusPulse.set(0.65);
      return;
    }
    focusPulse.set(0);
    focusPulse.set(
      withSequence(
        withTiming(1, {
          duration: SANCTUARY_TIMING.pulseHalf,
          easing: Easing.out(Easing.cubic),
        }),
        withTiming(0.28, {
          duration: SANCTUARY_TIMING.pulseHalf,
          easing: Easing.inOut(Easing.cubic),
        }),
        withTiming(1, {
          duration: SANCTUARY_TIMING.pulseHalf,
          easing: Easing.out(Easing.cubic),
        }),
        withTiming(0, {
          duration: SANCTUARY_TIMING.pulseFade,
          easing: Easing.out(Easing.cubic),
        })
      )
    );
  }, [focusedVerse, reducedMotion, focusPulse]);

  const headerAnimatedStyle = useAnimatedStyle(() => {
    const p = headerProgress.get();
    return {
      transform: [{ translateY: -p * (headerHeight + 6) }],
      opacity: 1 - p * 0.15,
    };
  }, [headerHeight]);

  const chapterStageAnimatedStyle = useAnimatedStyle(() => ({
    opacity: chapterOpacity.get(),
    transform: [{ translateX: chapterTranslateX.get() }],
  }));

  // Tạm trì hoãn modal chúc mừng chuỗi ngày khi người dùng đang chọn câu hoặc mở hộp thoại đọc
  useEffect(() => {
    const blocked =
      selectedVerses.length > 0 || selectorOpen || searchOpen || settingsOpen;
    setStreakModalBlocked(blocked);
    return () => {
      setStreakModalBlocked(false);
    };
  }, [
    selectedVerses.length,
    selectorOpen,
    searchOpen,
    settingsOpen,
    setStreakModalBlocked,
  ]);

  const bookName = getBookName(currentPosition.bookId);
  const hasPrev = Boolean(
    getPrevChapterPosition(currentPosition.bookId, currentPosition.chapter)
  );
  const hasNext = Boolean(
    getNextChapterPosition(currentPosition.bookId, currentPosition.chapter)
  );

  // 1. Chỉ tải dữ liệu chương khi Sách hoặc Chương thực sự thay đổi (TUYỆT ĐỐI không nghe dataRevision!)
  useEffect(() => {
    sectionLayoutsRef.current = {};
    void ensureChapterLoaded();
  }, [ensureChapterLoaded, currentPosition.bookId, currentPosition.chapter]);

  // 2. Chỉ đồng bộ màu đánh dấu tại chỗ khi miền `highlights` thay đổi (vd xóa từ tab Học Lời Chúa)
  // KHÔNG đặt isLoading, KHÔNG unmount, KHÔNG chạm vị trí cuộn!
  useEffect(() => {
    if (highlightsRevision === 0) return;
    void refreshChapterHighlights();
  }, [highlightsRevision, refreshChapterHighlights]);

  // Dữ liệu dạng danh sách phẳng cho chế độ Từng câu (FlashList v2)
  const verseRows = useMemo<VerseListRow[]>(() => {
    if (!currentChapterData) return [];
    const rows: VerseListRow[] = [{ type: "title", key: "title" }];
    currentChapterData.sections.forEach((section, sIdx) => {
      if (section.title) {
        rows.push({
          type: "section_heading",
          key: `h-${sIdx}`,
          title: section.title,
          isFirst: sIdx === 0,
        });
      } else if (sIdx > 0) {
        rows.push({ type: "section_spacer", key: `sp-${sIdx}` });
      }
      section.verses.forEach((v) => {
        rows.push({ type: "verse", key: `v-${v.verse}`, verse: v });
      });
    });
    rows.push({ type: "footer", key: "footer" });
    return rows;
  }, [currentChapterData]);

  // 3. Xử lý duy nhất lệnh cuộn 1 lần (`pendingScrollTarget`), rồi lập tức tiêu hủy lệnh!
  // Nhờ đó Lưu / Ghi chú / Sao chép / Chia sẻ / Đánh dấu / timer 30s KHÔNG BAO GIỜ gây nhảy câu.
  useEffect(() => {
    if (
      isLoading ||
      !currentChapterData ||
      !pendingScrollTarget ||
      currentChapterData.bookId !== pendingScrollTarget.bookId ||
      currentChapterData.chapter !== pendingScrollTarget.chapter
    ) {
      return;
    }

    const { verse: target, requestId } = pendingScrollTarget;

    if (target <= 1) {
      if (readingLayout === "verse") {
        flashListRef.current?.scrollToOffset({ offset: 0, animated: false });
      } else {
        scrollRef.current?.scrollTo({ y: 0, animated: false });
      }
      consumePendingScroll(requestId);
      return;
    }

    const timer = setTimeout(() => {
      if (readingLayout === "verse") {
        const rowIndex = verseRows.findIndex(
          (r) => r.type === "verse" && r.verse.verse === target
        );
        if (rowIndex >= 0) {
          flashListRef.current?.scrollToIndex({
            index: rowIndex,
            animated: true,
            viewOffset: headerHeight + 16,
          });
        }
      } else {
        let targetY: number | undefined;
        for (
          let sIdx = 0;
          sIdx < currentChapterData.sections.length;
          sIdx += 1
        ) {
          const section = currentChapterData.sections[sIdx];
          const foundIdx = section.verses.findIndex((v) => v.verse === target);
          if (foundIdx === -1) continue;

          const layout = sectionLayoutsRef.current[sIdx];
          if (layout) {
            let charsBefore = 0;
            let totalChars = 0;
            for (let i = 0; i < section.verses.length; i += 1) {
              const len = section.verses[i].text.length + 4;
              if (i < foundIdx) charsBefore += len;
              totalChars += len;
            }
            const ratio = totalChars > 0 ? charsBefore / totalChars : 0;
            const textBodyHeight = Math.max(
              0,
              layout.height - layout.headingHeight
            );
            targetY =
              layout.y + layout.headingHeight + ratio * textBodyHeight;
          }
          break;
        }

        if (targetY !== undefined) {
          scrollRef.current?.scrollTo({
            y: Math.max(0, targetY - (headerHeight + 24)),
            animated: true,
          });
        }
      }

      setFocusedVerse(target);
      consumePendingScroll(requestId);
    }, 180);

    const clearFocusTimer = setTimeout(() => {
      setFocusedVerse(null);
    }, 2800);

    return () => {
      clearTimeout(timer);
      clearTimeout(clearFocusTimer);
    };
  }, [
    isLoading,
    currentChapterData,
    pendingScrollTarget,
    readingLayout,
    verseRows,
    headerHeight,
    consumePendingScroll,
  ]);

  // 4. Khôi phục vị trí cuộn của chương hiện tại nếu đổi giữa Liền mạch <-> Từng câu (không có pendingScrollTarget)
  const prevLayoutRef = useRef(readingLayout);
  useEffect(() => {
    if (prevLayoutRef.current === readingLayout) return;
    prevLayoutRef.current = readingLayout;
    if (pendingScrollTarget) return;

    const savedY =
      useBibleReaderStore.getState().scrollOffsetByChapter[chapterKey] ?? 0;
    if (savedY > 0) {
      const t = setTimeout(() => {
        if (readingLayout === "verse") {
          flashListRef.current?.scrollToOffset({
            offset: savedY,
            animated: false,
          });
        } else {
          scrollRef.current?.scrollTo({ y: savedY, animated: false });
        }
      }, 60);
      return () => clearTimeout(t);
    }
  }, [readingLayout, chapterKey, pendingScrollTarget]);

  // Bộ đếm đọc đủ 30 giây trong ngày để tự động ghi nhận chuỗi ngày đọc (100% offline, KHÔNG reload chương)
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        void recordReading();
      }, STREAK_MIN_READ_MS);

      return () => clearTimeout(timer);
    }, [recordReading])
  );

  // Hiện thông báo chúc mừng nhẹ nhàng khi người dùng vừa hoàn thành trọn 1 cuốn sách Kinh Thánh
  useEffect(() => {
    if (!pendingCompletedBook) return;
    showToast(
      `Chúc mừng bạn đã đọc trọn sách ${pendingCompletedBook}!`,
      "success"
    );
    clearPendingCompletedBook();
  }, [pendingCompletedBook, clearPendingCompletedBook, showToast]);

  const handleScrollEnd = useCallback(
    (e: NativeSyntheticEvent<NativeScrollEvent>) => {
      setChapterScrollOffset(
        currentPosition.bookId,
        currentPosition.chapter,
        e.nativeEvent.contentOffset.y
      );
    },
    [currentPosition.bookId, currentPosition.chapter, setChapterScrollOffset]
  );

  const selectedVerseNumbers = useMemo(
    () => new Set(selectedVerses.map((v) => v.verse)),
    [selectedVerses]
  );

  const hasHighlightedSelection = useMemo(
    () => selectedVerses.some((v) => Boolean(chapterHighlights[v.verse])),
    [selectedVerses, chapterHighlights]
  );

  const activeHighlightColor = useMemo<HighlightColorId | null>(() => {
    if (selectedVerses.length === 0) return null;
    const first = chapterHighlights[selectedVerses[0].verse]?.color;
    if (!first) return null;
    const allSame = selectedVerses.every(
      (v) => chapterHighlights[v.verse]?.color === first
    );
    return allSame ? first : null;
  }, [selectedVerses, chapterHighlights]);

  const selectionReference = useMemo(() => {
    if (selectedVerses.length === 0) return "";
    return formatBibleReference(
      currentPosition.bookId,
      currentPosition.chapter,
      selectedVerses.map((v) => v.verse)
    );
  }, [currentPosition.bookId, currentPosition.chapter, selectedVerses]);

  const toggleVerseSelection = useCallback(
    (verseNum: number, text: string) => {
      void Haptics.selectionAsync();
      const cleanedText = formatContinuousVerseText(text);
      setSelectedVerses((prev) => {
        const exists = prev.some((v) => v.verse === verseNum);
        if (exists) {
          return prev.filter((v) => v.verse !== verseNum);
        }
        return [...prev, { verse: verseNum, text: cleanedText }].sort(
          (a, b) => a.verse - b.verse
        );
      });
    },
    [setSelectedVerses]
  );

  const handleLayoutSection = useCallback(
    (
      sIdx: number,
      layout: { y: number; height: number; headingHeight: number }
    ) => {
      sectionLayoutsRef.current[sIdx] = layout;
    },
    []
  );

  const handleHighlight = async (color: HighlightColorId) => {
    if (selectedVerses.length === 0) return;
    const targetVerses = [...selectedVerses];
    setSelectedVerses([]);
    await highlightVerses(targetVerses, color);
    showToast("Đã đánh dấu câu Kinh Thánh");
  };

  const handleClearHighlight = async () => {
    if (selectedVerses.length === 0) return;
    const nums = selectedVerses.map((v) => v.verse);
    setSelectedVerses([]);
    await clearVerseHighlights(nums);
    showToast("Đã gỡ màu đánh dấu", "info");
  };

  const handleSaveCollection = async () => {
    if (selectedVerses.length === 0) return;
    const targetVerses = [...selectedVerses];
    setSelectedVerses([]);
    const { addedCount, skippedCount } = await saveManyVersesToCollection(
      currentPosition.bookId,
      currentPosition.chapter,
      targetVerses,
      "Yêu thích"
    );
    bumpDomain("verses");

    if (addedCount > 0) {
      showToast(`Đã lưu ${addedCount} câu vào Câu gốc`);
    } else if (skippedCount > 0) {
      showToast("Các câu này đã được lưu trước đó", "info");
    }
  };

  const handleCreateNote = () => {
    if (selectedVerses.length === 0) return;
    const refText = formatBibleReference(
      currentPosition.bookId,
      currentPosition.chapter,
      selectedVerses.map((v) => v.verse)
    );
    const quoteLines = selectedVerses
      .map((v) => `> ${v.verse}. ${v.text}`)
      .join("\n");

    const firstVerse = selectedVerses[0].verse;
    setSelectedVerses([]);

    router.push({
      pathname: "/note-editor",
      params: {
        bookId: currentPosition.bookId,
        chapter: String(currentPosition.chapter),
        verse: String(firstVerse),
        prefillTitle: refText,
        prefillContent: `${quoteLines}\n\n`,
      },
    });
  };

  const handleCopy = async () => {
    if (selectedVerses.length === 0) return;
    const citation = formatBibleReference(
      currentPosition.bookId,
      currentPosition.chapter,
      selectedVerses.map((v) => v.verse)
    );
    const body =
      selectedVerses.length === 1
        ? selectedVerses[0].text
        : selectedVerses.map((v) => `${v.verse}. ${v.text}`).join("\n");

    setSelectedVerses([]);
    await Clipboard.setStringAsync(`${body}\n— ${citation}`);
    showToast("Đã sao chép vào bộ nhớ tạm");
  };

  const handleShareImage = () => {
    if (selectedVerses.length === 0) return;
    const versesCopy = [...selectedVerses];
    setShareDraft({
      bookId: currentPosition.bookId,
      bookName,
      chapter: currentPosition.chapter,
      verses: versesCopy,
    });
    setSelectedVerses([]);
    router.push("/share-verse");
  };

  const lineHeight = Math.ceil(fontSize * lineHeightMultiplier);
  const verseNumberSize = Math.max(11, Math.round(fontSize * 0.65));

  const renderChapterFooter = () => (
    <View
      style={[
        styles.footerNav,
        { borderTopColor: theme.borderSubtle },
      ]}
    >
      <AppPressable
        onPress={() => void prevChapter()}
        disabled={!hasPrev}
        haptic="light"
        accessibilityRole="button"
        accessibilityLabel="Chương trước"
        style={[
          styles.navBtn,
          {
            backgroundColor: theme.surfaceContainer,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
          },
        ]}
      >
        <ChevronLeft size={18} color={theme.primary} />
        <Text style={[styles.navBtnText, { color: theme.primary }]}>
          Chương trước
        </Text>
      </AppPressable>

      <AppPressable
        onPress={() => void nextChapter()}
        disabled={!hasNext}
        haptic="light"
        accessibilityRole="button"
        accessibilityLabel="Chương tiếp"
        style={[styles.navBtn, { backgroundColor: theme.primary }]}
      >
        <Text style={[styles.navBtnText, { color: theme.onPrimary }]}>
          Chương tiếp
        </Text>
        <ChevronRight size={18} color={theme.onPrimary} />
      </AppPressable>
    </View>
  );

  const renderChapterTitle = () => (
    <View style={styles.chapterHeader}>
      <Text style={[styles.bookKicker, { color: theme.secondary }]}>
        {bookName}
      </Text>
      <Text style={[styles.chapterHeading, { color: theme.primary }]}>
        Chương {currentPosition.chapter}
      </Text>
    </View>
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      {/* Status bar scrim giữ chữ cuộn không chạm đồng hồ/pin iOS khi Header ẩn */}
      {insets.top > 0 ? (
        <View
          pointerEvents="none"
          style={[
            styles.statusBarScrim,
            { height: insets.top, backgroundColor: theme.background },
          ]}
        />
      ) : null}

      {/* Floating Auto-Hide Reader Header */}
      <Animated.View
        testID="bible-reader-header"
        pointerEvents={headerHidden ? "none" : "auto"}
        onLayout={handleHeaderLayout}
        style={[
          styles.topBar,
          styles.topBarFloating,
          {
            paddingTop: insets.top + 8,
            backgroundColor: theme.background,
            borderBottomColor: theme.borderSubtle,
          },
          headerAnimatedStyle,
        ]}
      >
        <AppPressable
          onPress={() => setSelectorOpen(true)}
          haptic="selection"
          accessibilityRole="button"
          accessibilityLabel={`Chọn sách và chương, đang đọc ${bookName} chương ${currentPosition.chapter}`}
          style={[
            styles.pickerPill,
            {
              backgroundColor: theme.surfaceContainer,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Text
            numberOfLines={1}
            style={[styles.pickerBook, { color: theme.primary }]}
          >
            {bookName}
          </Text>
          <View
            style={[styles.pickerDivider, { backgroundColor: theme.border }]}
          />
          <Text style={[styles.pickerChapter, { color: theme.secondary }]}>
            {currentPosition.chapter}
          </Text>
          <ChevronDown size={16} color={theme.textMuted} />
        </AppPressable>

        <View style={styles.topActions}>
          <HelpIconButton
            variant="question"
            title="Cách đọc và đánh dấu"
            items={[
              {
                label: "Chọn câu",
                description:
                  "Chạm vào một hoặc nhiều câu để đánh dấu màu, lưu câu gốc, viết ghi chú, sao chép hoặc tạo ảnh chia sẻ.",
              },
              {
                label: "Tìm kiếm",
                description:
                  "Chạm biểu tượng kính lúp để nhảy nhanh tới địa chỉ (vd: Giăng 3:16) hoặc tìm từ khóa không cần dấu.",
              },
              {
                label: "Hiển thị chữ",
                description:
                  "Chạm biểu tượng thanh trượt để chuyển giữa đọc Liền mạch và Từng câu, đổi cỡ chữ, giãn dòng và màu nền.",
              },
            ]}
          />

          <AppPressable
            onPress={() => setSearchOpen(true)}
            haptic="selection"
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel="Tìm kiếm Kinh Thánh"
            style={styles.iconBtn}
          >
            <Search size={20} color={theme.primary} strokeWidth={2} />
          </AppPressable>

          <AppPressable
            onPress={() => setSettingsOpen(true)}
            haptic="selection"
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel="Tùy chỉnh hiển thị chữ"
            style={styles.iconBtn}
          >
            <SlidersHorizontal
              size={20}
              color={theme.primary}
              strokeWidth={2}
            />
          </AppPressable>
        </View>
      </Animated.View>

      {/* Chapter Content */}
      {isLoading ? (
        <View style={[styles.loadingWrap, { paddingTop: headerHeight + 48 }]}>
          <ActivityIndicator size="large" color={theme.secondary} />
        </View>
      ) : !currentChapterData || currentChapterData.sections.length === 0 ? (
        <View style={[styles.emptyWrap, { paddingTop: headerHeight + 24 }]}>
          {renderChapterTitle()}
          <Text style={[styles.emptyText, { color: theme.textSubtle }]}>
            Không tìm thấy nội dung chương này.
          </Text>
        </View>
      ) : readingLayout === "verse" ? (
        <Animated.View
          testID="bible-chapter-stage"
          style={[styles.listFlex, chapterStageAnimatedStyle]}
        >
          <FlashList
            ref={flashListRef}
            data={verseRows}
            keyExtractor={(item) => item.key}
            getItemType={(item) => item.type}
            extraData={{
              selectedVerseNumbers,
              chapterHighlights,
              focusedVerse,
              fontSize,
              lineHeight,
              theme,
            }}
            showsVerticalScrollIndicator={false}
            onScroll={handleReaderScroll}
            scrollEventThrottle={16}
            onScrollEndDrag={handleScrollEnd}
            onMomentumScrollEnd={handleScrollEnd}
            contentContainerStyle={{
              ...styles.flashContent,
              paddingTop: headerHeight + 22,
              paddingBottom: STABLE_BOTTOM_PADDING + tabBarHeight,
            }}
            renderItem={({ item }) => {
              if (item.type === "title") {
                return renderChapterTitle();
              }
              if (item.type === "section_heading") {
                return (
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.serifBold,
                      fontSize: Math.min(26, fontSize + 3),
                      lineHeight: Math.ceil((fontSize + 3) * 1.45),
                      color: theme.secondary,
                      marginTop: item.isFirst ? 0 : 26,
                      marginBottom: 10,
                    }}
                  >
                    {item.title}
                  </Text>
                );
              }
              if (item.type === "section_spacer") {
                return <View style={styles.sectionSpacer} />;
              }
              if (item.type === "footer") {
                return renderChapterFooter();
              }

              const v = item.verse;
              const isSelected = selectedVerseNumbers.has(v.verse);
              const highlight = chapterHighlights[v.verse];
              const isFocused = focusedVerse === v.verse;
              const cleaned = formatContinuousVerseText(v.text);

              const bgColor = isSelected
                ? theme.secondarySoft
                : highlight
                  ? theme.highlights[highlight.color].bg
                  : isFocused
                    ? theme.secondarySoft
                    : "transparent";

              return (
                <AppPressable
                  onPress={() => toggleVerseSelection(v.verse, cleaned)}
                  pressedScale={0.992}
                  accessibilityRole="button"
                  accessibilityLabel={`Câu ${v.verse}: ${cleaned}`}
                  accessibilityState={{ selected: isSelected }}
                  style={[
                    styles.verseRow,
                    {
                      backgroundColor: bgColor,
                      borderLeftWidth: isSelected ? 3 : 0,
                      borderLeftColor: theme.secondary,
                      position: "relative",
                      overflow: "hidden",
                    },
                  ]}
                >
                  {isFocused ? (
                    <FocusedPulseOverlay
                      pulse={focusPulse}
                      color={theme.secondary}
                    />
                  ) : null}
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansRegular,
                      fontSize,
                      lineHeight,
                      color: theme.text,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: verseNumberSize,
                        color: isSelected ? theme.primary : theme.secondary,
                      }}
                    >
                      {v.verse}{" "}
                    </Text>
                    {cleaned}
                  </Text>
                </AppPressable>
              );
            }}
          />
        </Animated.View>
      ) : (
        <Animated.View
          testID="bible-chapter-stage"
          style={[styles.listFlex, chapterStageAnimatedStyle]}
        >
          <ScrollView
            ref={scrollRef}
            showsVerticalScrollIndicator={false}
            onScroll={handleReaderScroll}
            scrollEventThrottle={16}
            onScrollEndDrag={handleScrollEnd}
            onMomentumScrollEnd={handleScrollEnd}
            contentContainerStyle={[
              styles.scrollContent,
              {
                paddingTop: headerHeight + 22,
                paddingBottom: STABLE_BOTTOM_PADDING + tabBarHeight,
              },
            ]}
          >
            {renderChapterTitle()}

            {currentChapterData.sections.map((section, sIdx) => (
              <ContinuousSectionBlock
                key={section.id ?? sIdx}
                section={section}
                sectionIndex={sIdx}
                fontSize={fontSize}
                lineHeight={lineHeight}
                verseNumberSize={verseNumberSize}
                theme={theme}
                selectedVerseNumbers={selectedVerseNumbers}
                chapterHighlights={chapterHighlights}
                focusedVerse={focusedVerse}
                focusPulse={focusPulse}
                onToggleVerse={toggleVerseSelection}
                onLayoutSection={handleLayoutSection}
              />
            ))}

            {renderChapterFooter()}
          </ScrollView>
        </Animated.View>
      )}

      {/* Floating Multi-Verse Selection Toolbar (3 tầng chống tràn) */}
      {selectedVerses.length > 0 ? (
        <VerseSelectionBar
          selectionReference={selectionReference}
          selectedCount={selectedVerses.length}
          hasHighlightedSelection={hasHighlightedSelection}
          activeHighlightColor={activeHighlightColor}
          onHighlight={(color) => void handleHighlight(color)}
          onClearHighlight={() => void handleClearHighlight()}
          onSaveCollection={() => void handleSaveCollection()}
          onCreateNote={handleCreateNote}
          onCopy={() => void handleCopy()}
          onShareImage={handleShareImage}
          onClose={() => setSelectedVerses([])}
          bottomOffset={Math.max(
            insets.bottom + 6,
            BUTTON_PADDING.selectionBar.margin
          )}
        />
      ) : null}

      {/* Modals */}
      <BookChapterModal
        visible={selectorOpen}
        onClose={() => setSelectorOpen(false)}
        currentBookId={currentPosition.bookId}
        currentChapter={currentPosition.chapter}
        onSelect={(bookId, chapter) => {
          void goTo(bookId, chapter, 1);
        }}
      />

      <BibleSearchModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLocation={(bookId, chapter, verse) => {
          void goTo(bookId, chapter, verse ?? 1);
        }}
      />

      <ReaderSettingsModal
        visible={settingsOpen}
        onClose={() => setSettingsOpen(false)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  statusBarScrim: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 26,
  },
  topBar: {
    paddingBottom: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  topBarFloating: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    zIndex: 25,
  },
  pickerPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minHeight: TOUCH_TARGET.min,
    borderRadius: 12,
    borderWidth: 1,
    maxWidth: "58%",
  },
  pickerBook: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 16,
    flexShrink: 1,
  },
  pickerDivider: {
    width: 1,
    height: 14,
  },
  pickerChapter: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 15,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  iconBtn: {
    width: TOUCH_TARGET.min,
    height: TOUCH_TARGET.min,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  loadingWrap: {
    flex: 1,
    paddingVertical: 64,
    alignItems: "center",
    justifyContent: "center",
  },
  emptyWrap: {
    paddingHorizontal: 22,
    paddingTop: 26,
  },
  emptyText: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 15,
    fontStyle: "italic",
  },
  listFlex: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: STABLE_BOTTOM_PADDING,
    maxWidth: 720,
    width: "100%",
    alignSelf: "center",
  },
  flashContent: {
    paddingHorizontal: 22,
    paddingTop: 26,
    paddingBottom: STABLE_BOTTOM_PADDING,
  },
  chapterHeader: {
    marginBottom: 24,
    gap: 4,
  },
  bookKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
    letterSpacing: 1.6,
    textTransform: "uppercase",
  },
  chapterHeading: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 34,
  },
  sectionSpacer: {
    height: 18,
  },
  verseRow: {
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginHorizontal: -10,
    marginBottom: 6,
  },
  footerNav: {
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  navBtn: {
    minHeight: BUTTON_PADDING.cta.minHeight,
    paddingVertical: BUTTON_PADDING.cta.paddingVertical,
    paddingHorizontal: BUTTON_PADDING.cta.paddingHorizontal,
    borderRadius: BUTTON_PADDING.cta.borderRadius,
    gap: BUTTON_PADDING.cta.gap,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  navBtnText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 14,
  },
});
