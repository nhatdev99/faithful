import { FlashList } from "@shopify/flash-list";
import { useFocusEffect, useRouter } from "expo-router";
import { Award, BookOpen, Check, X } from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AnimatedProgressBar } from "../components/ui/AnimatedProgressBar";
import { AppButton } from "../components/ui/AppButton";
import { AppPressable } from "../components/ui/AppPressable";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { useTheme } from "../components/ui/ThemeContext";
import { TOTAL_BIBLE_CHAPTERS } from "../constants/book-index";
import { FONT_FAMILY } from "../constants/theme";
import { getBookProgressList } from "../services/devotion-journal-service";
import { useBibleReaderStore } from "../store/bible-reader-store";
import { BookReadingProgress } from "../types";

type ProgressFilter = "all" | "old" | "new" | "reading" | "completed";

export default function BibleProgressScreen() {
  const { theme } = useTheme();
  const router = useRouter();
  const insets = useSafeAreaInsets();

  const goTo = useBibleReaderStore((s) => s.goTo);
  const streakRev = useBibleReaderStore((s) => s.revisions.streak);
  const journalRev = useBibleReaderStore((s) => s.revisions.journal);

  const [books, setBooks] = useState<BookReadingProgress[]>([]);
  const [filter, setFilter] = useState<ProgressFilter>("all");
  const [selectedBook, setSelectedBook] = useState<BookReadingProgress | null>(
    null
  );
  const [focusTick, setFocusTick] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setFocusTick((t) => t + 1);
    }, [])
  );

  useEffect(() => {
    let active = true;
    getBookProgressList()
      .then((list) => {
        if (active) setBooks(list);
      })
      .catch((error: unknown) => {
        console.error("Không thể tải tiến độ 66 sách:", error);
      });
    return () => {
      active = false;
    };
  }, [focusTick, streakRev, journalRev]);

  const stats = useMemo(() => {
    let completedBooks = 0;
    let otCompleted = 0;
    let ntCompleted = 0;
    let totalChaptersRead = 0;

    for (const b of books) {
      totalChaptersRead += b.completedCount;
      if (b.isCompleted) {
        completedBooks += 1;
        if (b.testament === "old") otCompleted += 1;
        else ntCompleted += 1;
      }
    }

    return {
      completedBooks,
      otCompleted,
      ntCompleted,
      totalChaptersRead,
      overallPercent: Math.min(
        100,
        Math.round((totalChaptersRead / TOTAL_BIBLE_CHAPTERS) * 100)
      ),
    };
  }, [books]);

  const filteredBooks = useMemo(() => {
    switch (filter) {
      case "old":
        return books.filter((b) => b.testament === "old");
      case "new":
        return books.filter((b) => b.testament === "new");
      case "reading":
        return books.filter((b) => b.completedCount > 0 && !b.isCompleted);
      case "completed":
        return books.filter((b) => b.isCompleted);
      default:
        return books;
    }
  }, [books, filter]);

  const handleOpenChapter = async (bookId: string, chapter: number) => {
    setSelectedBook(null);
    await goTo(bookId, chapter, 1);
    router.navigate("/(tabs)/bible");
  };

  const selectedBookReadSet = useMemo(
    () => new Set(selectedBook?.readChapters ?? []),
    [selectedBook]
  );

  const renderBookCard = useCallback(
    ({ item, index }: { item: BookReadingProgress; index: number }) => {
      const isLeftCol = index % 2 === 0;
      return (
        <View
          style={[
            styles.gridCell,
            isLeftCol ? styles.gridCellLeft : styles.gridCellRight,
          ]}
        >
          <AppPressable
            onPress={() => setSelectedBook(item)}
            haptic="selection"
            pressedScale={0.97}
            accessibilityRole="button"
            accessibilityLabel={`${item.bookName}: đã đọc ${item.completedCount} trên ${item.totalChapters} chương`}
            style={[
              styles.bookCard,
              {
                backgroundColor: theme.card,
                borderColor: item.isCompleted
                  ? theme.secondary
                  : theme.borderSubtle,
              },
            ]}
          >
            <View style={styles.bookCardTop}>
              <Text
                style={[
                  styles.testamentTag,
                  {
                    color: item.isCompleted
                      ? theme.secondary
                      : theme.textSubtle,
                  },
                ]}
              >
                {item.testament === "old" ? "Cựu Ước" : "Tân Ước"}
              </Text>
              {item.isCompleted ? (
                <View
                  style={[
                    styles.completedBadge,
                    { backgroundColor: theme.secondarySoft },
                  ]}
                >
                  <Award size={13} color={theme.secondary} strokeWidth={2.3} />
                </View>
              ) : null}
            </View>

            <Text
              numberOfLines={1}
              style={[styles.bookName, { color: theme.primary }]}
            >
              {item.bookName}
            </Text>

            <View style={styles.bookMetaRow}>
              <Text style={[styles.bookCount, { color: theme.textMuted }]}>
                {item.completedCount}/{item.totalChapters} chương
              </Text>
              <Text
                style={[
                  styles.bookPercent,
                  {
                    color:
                      item.completedCount > 0
                        ? theme.secondary
                        : theme.textSubtle,
                  },
                ]}
              >
                {item.percent}%
              </Text>
            </View>

            <AnimatedProgressBar
              percent={item.percent}
              trackColor={theme.surfaceHigh}
              fillColor={theme.secondary}
              height={6}
              borderRadius={3}
              delayMs={Math.min(index, 8) * 26}
            />
          </AppPressable>
        </View>
      );
    },
    [theme]
  );

  const listHeader = useMemo(
    () => (
      <View style={styles.headerBlock}>
        {/* Overview Banner */}
        <View
          style={[
            styles.overviewCard,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.overviewTop}>
            <View style={styles.overviewTitleCol}>
              <Text style={[styles.overviewKicker, { color: theme.secondary }]}>
                Bản đồ 66 sách Kinh Thánh
              </Text>
              <Text style={[styles.overviewHeadline, { color: theme.primary }]}>
                {stats.completedBooks} / 66 sách hoàn thành
              </Text>
              <Text style={[styles.overviewSub, { color: theme.textMuted }]}>
                {stats.totalChaptersRead} / {TOTAL_BIBLE_CHAPTERS} chương (
                {stats.overallPercent}%)
              </Text>
            </View>
            <View
              style={[
                styles.overviewIconBox,
                { backgroundColor: theme.secondarySoft },
              ]}
            >
              <BookOpen size={24} color={theme.secondary} strokeWidth={1.9} />
            </View>
          </View>

          <AnimatedProgressBar
            testID="bible-progress-overall-bar"
            percent={stats.overallPercent}
            trackColor={theme.surfaceHigh}
            fillColor={theme.secondary}
            height={7}
            borderRadius={4}
          />

          <View style={styles.testamentRow}>
            <View
              style={[
                styles.testamentCard,
                { backgroundColor: theme.surfaceLow },
              ]}
            >
              <Text style={[styles.testamentVal, { color: theme.primary }]}>
                {stats.otCompleted} / 39
              </Text>
              <Text
                style={[styles.testamentLbl, { color: theme.textSubtle }]}
              >
                Cựu Ước trọn sách
              </Text>
            </View>

            <View
              style={[
                styles.testamentCard,
                { backgroundColor: theme.surfaceLow },
              ]}
            >
              <Text style={[styles.testamentVal, { color: theme.primary }]}>
                {stats.ntCompleted} / 27
              </Text>
              <Text
                style={[styles.testamentLbl, { color: theme.textSubtle }]}
              >
                Tân Ước trọn sách
              </Text>
            </View>
          </View>
        </View>

        {/* Filter Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {(
            [
              { id: "all", label: "Tất cả (66)" },
              { id: "old", label: "Cựu Ước (39)" },
              { id: "new", label: "Tân Ước (27)" },
              { id: "reading", label: "Đang đọc" },
              { id: "completed", label: "Hoàn thành" },
            ] as const
          ).map((f) => {
            const active = filter === f.id;
            return (
              <AppPressable
                key={f.id}
                onPress={() => setFilter(f.id)}
                haptic="selection"
                accessibilityRole="button"
                accessibilityState={{ selected: active }}
                style={[
                  styles.filterChip,
                  {
                    backgroundColor: active
                      ? theme.primary
                      : theme.surfaceLow,
                    borderColor: active ? theme.primary : theme.borderSubtle,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.filterChipText,
                    { color: active ? theme.onPrimary : theme.textMuted },
                  ]}
                >
                  {f.label}
                </Text>
              </AppPressable>
            );
          })}
        </ScrollView>
      </View>
    ),
    [theme, stats, filter]
  );

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
      <ScreenHeader
        title="Tiến độ 66 sách"
        showDivider
        onBack={() => router.back()}
        helpTitle="Bản đồ 66 sách"
        helpItems={[
          {
            label: "Tự động đánh dấu",
            description:
              "Mỗi khi bạn đọc xong 1 chương Kinh Thánh, chương đó sẽ tự động sáng lên trong bản đồ của cuốn sách tương ứng.",
          },
          {
            label: "Đọc tiếp nhanh",
            description:
              "Chạm vào bất kỳ cuốn sách nào để xem các chương đã đọc và nhảy thẳng tới chương kế tiếp chưa đọc.",
          },
        ]}
      />

      <FlashList
        data={filteredBooks}
        keyExtractor={(item) => item.bookId}
        numColumns={2}
        renderItem={renderBookCard}
        ListHeaderComponent={listHeader}
        ListEmptyComponent={
          <View
            style={[
              styles.emptyCard,
              {
                backgroundColor: theme.surfaceLow,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Text style={[styles.emptyText, { color: theme.textMuted }]}>
              Chưa có sách nào thuộc nhóm lọc này.
            </Text>
          </View>
        }
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {/* Book Chapter Matrix Modal */}
      <Modal
        visible={Boolean(selectedBook)}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedBook(null)}
      >
        <View style={[styles.modalBackdrop, { backgroundColor: theme.scrim }]}>
          <Pressable
            style={styles.flex1}
            onPress={() => setSelectedBook(null)}
          />
          {selectedBook ? (
            <View
              style={[
                styles.sheet,
                {
                  backgroundColor: theme.card,
                  paddingBottom: Math.max(insets.bottom, 20),
                },
              ]}
            >
              <View style={styles.sheetHeader}>
                <View style={styles.sheetTitleCol}>
                  <Text
                    style={[styles.sheetKicker, { color: theme.secondary }]}
                  >
                    {selectedBook.testament === "old" ? "Cựu Ước" : "Tân Ước"}
                    {selectedBook.isCompleted ? " • Hoàn thành" : ""}
                  </Text>
                  <Text style={[styles.sheetTitle, { color: theme.primary }]}>
                    {selectedBook.bookName}
                  </Text>
                  <Text style={[styles.sheetSub, { color: theme.textMuted }]}>
                    Đã đọc {selectedBook.completedCount} /{" "}
                    {selectedBook.totalChapters} chương ({selectedBook.percent}%)
                  </Text>
                </View>

                <AppPressable
                  onPress={() => setSelectedBook(null)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  accessibilityRole="button"
                  accessibilityLabel="Đóng chi tiết sách"
                >
                  <X size={20} color={theme.textMuted} />
                </AppPressable>
              </View>

              <AppButton
                label={
                  selectedBook.isCompleted
                    ? "Đọc lại từ chương 1"
                    : `Đọc tiếp chương ${selectedBook.nextUnreadChapter}`
                }
                icon={<BookOpen size={17} color={theme.onPrimary} />}
                onPress={() =>
                  void handleOpenChapter(
                    selectedBook.bookId,
                    selectedBook.isCompleted
                      ? 1
                      : selectedBook.nextUnreadChapter
                  )
                }
              />

              <ScrollView
                style={styles.chaptersScroll}
                contentContainerStyle={styles.chaptersGrid}
                showsVerticalScrollIndicator={false}
              >
                {Array.from(
                  { length: selectedBook.totalChapters },
                  (_, idx) => idx + 1
                ).map((ch) => {
                  const isRead = selectedBookReadSet.has(ch);
                  const isNext =
                    !selectedBook.isCompleted &&
                    ch === selectedBook.nextUnreadChapter;
                  return (
                    <View key={ch} style={styles.chapterCellSlot}>
                      <AppPressable
                        onPress={() =>
                          void handleOpenChapter(selectedBook.bookId, ch)
                        }
                        haptic="selection"
                        accessibilityRole="button"
                        accessibilityLabel={`${selectedBook.bookName} chương ${ch}${isRead ? ", đã đọc" : ""}`}
                        style={[
                          styles.chapterBtn,
                          {
                            backgroundColor: isRead
                              ? theme.secondarySoft
                              : theme.surfaceLow,
                            borderColor: isRead
                              ? theme.secondary
                              : isNext
                                ? theme.primary
                                : theme.borderSubtle,
                            borderWidth: isRead || isNext ? 1.5 : 1,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.chapterBtnNum,
                            {
                              color: isRead ? theme.primary : theme.textMuted,
                            },
                          ]}
                        >
                          {ch}
                        </Text>
                        {isRead ? (
                          <View style={styles.chapterCheckCorner}>
                            <Check
                              size={10}
                              color={theme.secondary}
                              strokeWidth={3}
                            />
                          </View>
                        ) : null}
                      </AppPressable>
                    </View>
                  );
                })}
              </ScrollView>
            </View>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 40,
  },
  headerBlock: {
    gap: 14,
    marginBottom: 14,
  },
  overviewCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 18,
    gap: 14,
  },
  overviewTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  overviewTitleCol: {
    flex: 1,
    gap: 3,
  },
  overviewKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  overviewHeadline: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 20,
  },
  overviewSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13,
  },
  overviewIconBox: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  testamentRow: {
    flexDirection: "row",
    gap: 10,
  },
  testamentCard: {
    flex: 1,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 12,
    gap: 2,
  },
  testamentVal: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 16,
  },
  testamentLbl: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11.5,
  },
  filterScroll: {
    gap: 8,
    paddingVertical: 2,
  },
  filterChip: {
    paddingHorizontal: 13,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
  },
  filterChipText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12.5,
  },
  gridCell: {
    flex: 1,
    marginBottom: 10,
  },
  gridCellLeft: {
    paddingRight: 5,
  },
  gridCellRight: {
    paddingLeft: 5,
  },
  bookCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 13,
    gap: 7,
  },
  bookCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: 20,
  },
  testamentTag: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: "uppercase",
  },
  completedBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  bookName: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 15,
  },
  bookMetaRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  bookCount: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11.5,
  },
  bookPercent: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
  },
  progressTrack: {
    height: 5,
    borderRadius: 3,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 3,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 14,
  },
  modalBackdrop: {
    flex: 1,
    justifyContent: "flex-end",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 18,
    maxHeight: "78%",
    gap: 14,
  },
  sheetHeader: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  sheetTitleCol: {
    flex: 1,
    gap: 2,
  },
  sheetKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 0.9,
    textTransform: "uppercase",
  },
  sheetTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 21,
  },
  sheetSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13,
  },
  chaptersScroll: {
    maxHeight: 320,
  },
  chaptersGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingBottom: 12,
  },
  chapterCellSlot: {
    width: "20%",
    padding: 4,
  },
  chapterBtn: {
    height: 44,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
    position: "relative",
  },
  chapterBtnNum: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14,
  },
  chapterCheckCorner: {
    position: "absolute",
    top: 3,
    right: 4,
  },
});
