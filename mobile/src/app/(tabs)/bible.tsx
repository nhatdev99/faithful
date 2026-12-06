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
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BibleSearchModal } from "../../components/bible/BibleSearchModal";
import { BookChapterModal } from "../../components/bible/BookChapterModal";
import { ReaderSettingsModal } from "../../components/bible/ReaderSettingsModal";
import { VerseSelectionBar } from "../../components/bible/VerseSelectionBar";
import { HelpIconButton } from "../../components/ui/HelpIconButton";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import {
  getBookName,
  getNextChapterPosition,
  getPrevChapterPosition,
} from "../../constants/book-index";
import { formatContinuousVerseText } from "../../constants/streak-tiers";
import { BUTTON_PADDING, FONT_FAMILY, TOUCH_TARGET } from "../../constants/theme";
import { saveManyVersesToCollection } from "../../services/verse-collection-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import { useSettingsStore } from "../../store/settings-store";
import { HighlightColorId, ShareVerseItem } from "../../types";
import { formatBibleReference } from "../../utils/reference-formatter";

const STREAK_MIN_READ_MS = 30_000;

export default function BibleReaderScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const currentPosition = useBibleReaderStore((s) => s.currentPosition);
  const currentChapterData = useBibleReaderStore((s) => s.currentChapterData);
  const chapterHighlights = useBibleReaderStore((s) => s.chapterHighlights);
  const isLoading = useBibleReaderStore((s) => s.isLoading);
  const loadChapterData = useBibleReaderStore((s) => s.loadChapterData);
  const goTo = useBibleReaderStore((s) => s.goTo);
  const nextChapter = useBibleReaderStore((s) => s.nextChapter);
  const prevChapter = useBibleReaderStore((s) => s.prevChapter);
  const highlightVerses = useBibleReaderStore((s) => s.highlightVerses);
  const clearVerseHighlights = useBibleReaderStore((s) => s.clearVerseHighlights);
  const recordReading = useBibleReaderStore((s) => s.recordReading);
  const setShareDraft = useBibleReaderStore((s) => s.setShareDraft);
  const setStreakModalBlocked = useBibleReaderStore(
    (s) => s.setStreakModalBlocked
  );
  const bumpDataRevision = useBibleReaderStore((s) => s.bumpDataRevision);
  const dataRevision = useBibleReaderStore((s) => s.dataRevision);

  const fontSize = useSettingsStore((s) => s.fontSize);
  const lineHeightMultiplier = useSettingsStore((s) => s.lineHeightMultiplier);
  const readingLayout = useSettingsStore((s) => s.readingLayout);

  const [selectorOpen, setSelectorOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [selectionState, setSelectionState] = useState<{
    chapterKey: string;
    verses: ShareVerseItem[];
  }>({ chapterKey: "", verses: [] });
  const [focusedVerse, setFocusedVerse] = useState<number | null>(null);

  const scrollRef = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const verseOffsetsRef = useRef<Record<number, number>>({});
  const sectionLayoutsRef = useRef<Record<number, { y: number; height: number }>>(
    {}
  );

  const chapterKey = `${currentPosition.bookId}:${currentPosition.chapter}`;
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

  // Tải dữ liệu chương mỗi khi mở hoặc vị trí/dữ liệu thay đổi
  useEffect(() => {
    verseOffsetsRef.current = {};
    sectionLayoutsRef.current = {};
    void loadChapterData();
  }, [loadChapterData, currentPosition.bookId, currentPosition.chapter, dataRevision]);

  // Cuộn tới đầu chương hoặc tới câu mục tiêu (hỗ trợ cả chế độ Từng câu & Liền mạch)
  useEffect(() => {
    if (isLoading || !currentChapterData) return;

    if (currentPosition.verse > 1) {
      const target = currentPosition.verse;
      const timer = setTimeout(() => {
        let targetY = verseOffsetsRef.current[target];

        if (targetY === undefined) {
          for (let sIdx = 0; sIdx < currentChapterData.sections.length; sIdx += 1) {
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
              targetY = layout.y + ratio * layout.height;
            }
            break;
          }
        }

        if (targetY !== undefined) {
          scrollRef.current?.scrollTo({
            y: Math.max(0, targetY - 90),
            animated: true,
          });
        }
        setFocusedVerse(target);
      }, 200);

      const clearFocusTimer = setTimeout(() => {
        setFocusedVerse(null);
      }, 2800);

      return () => {
        clearTimeout(timer);
        clearTimeout(clearFocusTimer);
      };
    } else {
      scrollRef.current?.scrollTo({ y: 0, animated: false });
    }
  }, [
    isLoading,
    currentChapterData,
    currentPosition.bookId,
    currentPosition.chapter,
    currentPosition.verse,
    readingLayout,
  ]);

  // Bộ đếm đọc đủ 30 giây trong ngày để tự động ghi nhận chuỗi ngày đọc (100% offline)
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => {
        void recordReading();
      }, STREAK_MIN_READ_MS);

      return () => clearTimeout(timer);
    }, [recordReading])
  );

  const selectedVerseNumbers = useMemo(
    () => new Set(selectedVerses.map((v) => v.verse)),
    [selectedVerses]
  );

  const hasHighlightedSelection = useMemo(
    () => selectedVerses.some((v) => Boolean(chapterHighlights[v.verse])),
    [selectedVerses, chapterHighlights]
  );

  const toggleVerseSelection = (verseNum: number, text: string) => {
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
  };

  const handleHighlight = async (color: HighlightColorId) => {
    if (selectedVerses.length === 0) return;
    await highlightVerses(selectedVerses, color);
    setSelectedVerses([]);
    showToast("Đã đánh dấu câu Kinh Thánh");
  };

  const handleClearHighlight = async () => {
    if (selectedVerses.length === 0) return;
    await clearVerseHighlights(selectedVerses.map((v) => v.verse));
    setSelectedVerses([]);
    showToast("Đã gỡ đánh dấu", "info");
  };

  const handleSaveCollection = async () => {
    if (selectedVerses.length === 0) return;
    const { addedCount, skippedCount } = await saveManyVersesToCollection(
      currentPosition.bookId,
      currentPosition.chapter,
      selectedVerses,
      "Yêu thích"
    );
    bumpDataRevision();
    setSelectedVerses([]);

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

    await Clipboard.setStringAsync(`${body}\n— ${citation}`);
    setSelectedVerses([]);
    showToast("Đã sao chép vào bộ nhớ tạm");
  };

  const handleShareImage = () => {
    if (selectedVerses.length === 0) return;
    setShareDraft({
      bookId: currentPosition.bookId,
      bookName,
      chapter: currentPosition.chapter,
      verses: selectedVerses,
    });
    setSelectedVerses([]);
    router.push("/share-verse");
  };

  const lineHeight = Math.ceil(fontSize * lineHeightMultiplier);
  const verseNumberSize = Math.max(11, Math.round(fontSize * 0.65));

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      {/* Clean Sticky Reader Header */}
      <View
        style={{
          paddingTop: insets.top + 8,
          paddingBottom: 10,
          paddingHorizontal: 16,
          backgroundColor: theme.background,
          borderBottomWidth: 1,
          borderBottomColor: theme.borderSubtle,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <Pressable
          onPress={() => setSelectorOpen(true)}
          accessibilityRole="button"
          accessibilityLabel={`Chọn sách và chương, đang đọc ${bookName} chương ${currentPosition.chapter}`}
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            gap: 8,
            backgroundColor: pressed ? theme.surfaceHigh : theme.surfaceContainer,
            paddingHorizontal: 14,
            paddingVertical: 8,
            minHeight: TOUCH_TARGET.min,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: theme.borderSubtle,
            maxWidth: "58%",
          })}
        >
          <Text
            numberOfLines={1}
            style={{
              fontFamily: FONT_FAMILY.serifBold,
              fontSize: 16,
              color: theme.primary,
              flexShrink: 1,
            }}
          >
            {bookName}
          </Text>
          <View
            style={{
              width: 1,
              height: 14,
              backgroundColor: theme.border,
            }}
          />
          <Text
            style={{
              fontFamily: FONT_FAMILY.sansBold,
              fontSize: 15,
              color: theme.secondary,
            }}
          >
            {currentPosition.chapter}
          </Text>
          <ChevronDown size={16} color={theme.textMuted} />
        </Pressable>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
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

          <Pressable
            onPress={() => setSearchOpen(true)}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel="Tìm kiếm Kinh Thánh"
            style={({ pressed }) => ({
              width: TOUCH_TARGET.min,
              height: TOUCH_TARGET.min,
              borderRadius: 22,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: pressed ? theme.surfaceContainer : "transparent",
            })}
          >
            <Search size={20} color={theme.primary} strokeWidth={2} />
          </Pressable>

          <Pressable
            onPress={() => setSettingsOpen(true)}
            hitSlop={{ top: 4, bottom: 4, left: 4, right: 4 }}
            accessibilityRole="button"
            accessibilityLabel="Tùy chỉnh hiển thị chữ"
            style={({ pressed }) => ({
              width: TOUCH_TARGET.min,
              height: TOUCH_TARGET.min,
              borderRadius: 22,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: pressed ? theme.surfaceContainer : "transparent",
            })}
          >
            <SlidersHorizontal size={20} color={theme.primary} strokeWidth={2} />
          </Pressable>
        </View>
      </View>

      {/* Chapter Content */}
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingHorizontal: 22,
          paddingTop: 26,
          paddingBottom: selectedVerses.length > 0 ? 180 : 48,
          maxWidth: 720,
          width: "100%",
          alignSelf: "center",
        }}
      >
        {/* Chapter Title */}
        <View style={{ marginBottom: 24, gap: 4 }}>
          <Text
            style={{
              fontFamily: FONT_FAMILY.sansBold,
              fontSize: 12,
              letterSpacing: 1.6,
              textTransform: "uppercase",
              color: theme.secondary,
            }}
          >
            {bookName}
          </Text>
          <Text
            style={{
              fontFamily: FONT_FAMILY.serifBold,
              fontSize: 34,
              color: theme.primary,
            }}
          >
            Chương {currentPosition.chapter}
          </Text>
        </View>

        {isLoading ? (
          <View style={{ paddingVertical: 64, alignItems: "center" }}>
            <ActivityIndicator size="large" color={theme.secondary} />
          </View>
        ) : !currentChapterData || currentChapterData.sections.length === 0 ? (
          <Text
            style={{
              fontFamily: FONT_FAMILY.sansRegular,
              fontSize: 15,
              color: theme.textSubtle,
              fontStyle: "italic",
            }}
          >
            Không tìm thấy nội dung chương này.
          </Text>
        ) : readingLayout === "continuous" ? (
          <>
            {currentChapterData.sections.map((section, sIdx) => (
              <View
                key={section.id ?? sIdx}
                onLayout={(e) => {
                  sectionLayoutsRef.current[sIdx] = {
                    y: e.nativeEvent.layout.y,
                    height: e.nativeEvent.layout.height,
                  };
                }}
                style={{
                  marginTop: sIdx === 0 ? 0 : section.title ? 26 : 16,
                }}
              >
                {section.title ? (
                  <Text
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
                    const trailingSpace =
                      vIdx < section.verses.length - 1 ? " " : "";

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
                        onPress={() => toggleVerseSelection(v.verse, cleaned)}
                        accessibilityRole="button"
                        accessibilityLabel={`Câu ${v.verse}: ${cleaned}`}
                        style={{
                          backgroundColor: spanBg,
                          textDecorationLine: isSelected ? "underline" : "none",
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
            ))}
          </>
        ) : (
          <>
            {currentChapterData.sections.map((section, sIdx) => (
              <React.Fragment key={section.id ?? sIdx}>
                {section.title ? (
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.serifBold,
                      fontSize: Math.min(26, fontSize + 3),
                      lineHeight: Math.ceil((fontSize + 3) * 1.45),
                      color: theme.secondary,
                      marginTop: sIdx === 0 ? 0 : 28,
                      marginBottom: 10,
                    }}
                  >
                    {section.title}
                  </Text>
                ) : sIdx > 0 ? (
                  <View style={{ height: 18 }} />
                ) : null}

                {section.verses.map((v) => {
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
                    <Pressable
                      key={v.verse}
                      onLayout={(e) => {
                        verseOffsetsRef.current[v.verse] = e.nativeEvent.layout.y;
                      }}
                      onPress={() => toggleVerseSelection(v.verse, cleaned)}
                      accessibilityRole="button"
                      accessibilityLabel={`Câu ${v.verse}: ${cleaned}`}
                      accessibilityState={{ selected: isSelected }}
                      style={{
                        backgroundColor: bgColor,
                        borderRadius: 10,
                        paddingHorizontal: 10,
                        paddingVertical: 6,
                        marginHorizontal: -10,
                        marginBottom: 6,
                        borderLeftWidth: isSelected ? 3 : 0,
                        borderLeftColor: theme.secondary,
                      }}
                    >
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
                    </Pressable>
                  );
                })}
              </React.Fragment>
            ))}
          </>
        )}

        {/* Chapter Footer Navigation */}
        <View
          style={{
            marginTop: 40,
            paddingTop: 20,
            borderTopWidth: 1,
            borderTopColor: theme.borderSubtle,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
          }}
        >
          <Pressable
            onPress={() => void prevChapter()}
            disabled={!hasPrev}
            accessibilityRole="button"
            accessibilityLabel="Chương trước"
            style={({ pressed }) => ({
              ...BUTTON_PADDING.cta,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.surfaceContainer,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              opacity: !hasPrev ? 0.35 : pressed ? 0.8 : 1,
            })}
          >
            <ChevronLeft size={18} color={theme.primary} />
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 14,
                color: theme.primary,
              }}
            >
              Chương trước
            </Text>
          </Pressable>

          <Pressable
            onPress={() => void nextChapter()}
            disabled={!hasNext}
            accessibilityRole="button"
            accessibilityLabel="Chương tiếp"
            style={({ pressed }) => ({
              ...BUTTON_PADDING.cta,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: theme.primary,
              opacity: !hasNext ? 0.35 : pressed ? 0.85 : 1,
            })}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 14,
                color: theme.onPrimary,
              }}
            >
              Chương tiếp
            </Text>
            <ChevronRight size={18} color={theme.onPrimary} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Floating Multi-Verse Selection Toolbar */}
      {selectedVerses.length > 0 ? (
        <VerseSelectionBar
          selectedCount={selectedVerses.length}
          hasHighlightedSelection={hasHighlightedSelection}
          onHighlight={(color) => void handleHighlight(color)}
          onClearHighlight={() => void handleClearHighlight()}
          onSaveCollection={() => void handleSaveCollection()}
          onCreateNote={handleCreateNote}
          onCopy={() => void handleCopy()}
          onShareImage={handleShareImage}
          onClose={() => setSelectedVerses([])}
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
