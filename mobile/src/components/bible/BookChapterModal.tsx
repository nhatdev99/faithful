import { FlashList } from "@shopify/flash-list";
import { ArrowLeft, Check, ChevronRight, X } from "lucide-react-native";
import React, { useEffect, useMemo, useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getBookMeta,
  getBooksByTestament,
} from "../../constants/book-index";
import { FONT_FAMILY } from "../../constants/theme";
import {
  getVerseCountInChapter,
  getVersesRange,
} from "../../services/bible-service";
import { BookMeta, Verse } from "../../types";
import {
  computeNextVerseRange,
  formatBibleReference,
} from "../../utils/reference-formatter";
import { AppButton } from "../ui/AppButton";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

export { computeNextVerseRange };

interface BookChapterModalProps {
  visible: boolean;
  onClose: () => void;
  currentBookId: string;
  currentChapter: number;
  currentVerse?: number;
  /** Nếu bật true, sau khi chọn chương sẽ hiển thị thêm lưới chọn số câu (dùng cho Ghi chú & Lưu bài giảng) */
  selectVerse?: boolean;
  /** Nếu bật true, cho phép chọn 1 câu hoặc cả khoảng nhiều câu liên tiếp (vd: Thi Thiên 4:1–4) */
  selectVerseRange?: boolean;
  /** Nhãn tùy chỉnh cho nút xác nhận khi ở chế độ chọn khoảng nhiều câu */
  confirmLabel?: string;
  onSelect: (
    bookId: string,
    chapter: number,
    verse?: number,
    endVerse?: number
  ) => void;
}

type Step = "book" | "chapter" | "verse";

const GRID_COLUMNS = 5;
const GRID_GAP = 10;
const GRID_PADDING = 18;

/**
 * Tính chính xác cạnh ô vuông cho lưới 5 cột theo chiều rộng màn hình thực tế,
 * đảm bảo không bao giờ bị rớt sang 4 cột lệch phải trên màn 375px.
 */
export function computeGridTileSize(screenWidth: number): number {
  const usable = Math.max(240, screenWidth - GRID_PADDING * 2);
  return Math.floor((usable - GRID_GAP * (GRID_COLUMNS - 1)) / GRID_COLUMNS);
}

export function BookChapterModal({
  visible,
  onClose,
  currentBookId,
  currentChapter,
  currentVerse,
  selectVerse = false,
  selectVerseRange = false,
  confirmLabel,
  onSelect,
}: BookChapterModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const { width: screenWidth } = useWindowDimensions();

  const shouldPickVerse = selectVerse || selectVerseRange;

  const currentMeta = getBookMeta(currentBookId);
  const [testament, setTestament] = useState<"old" | "new">(
    currentMeta?.testament ?? "old"
  );
  const [step, setStep] = useState<Step>("book");
  const [pickedBookId, setPickedBookId] = useState<string>(currentBookId);
  const [pickedChapter, setPickedChapter] = useState<number>(currentChapter);
  const [verseCount, setVerseCount] = useState<number>(30);

  // Trạng thái chọn 1 câu hoặc nhiều câu liên tiếp (vd: Thi Thiên 4:1–4)
  const [rangeStart, setRangeStart] = useState<number | null>(null);
  const [rangeEnd, setRangeEnd] = useState<number | null>(null);
  const [previewVerses, setPreviewVerses] = useState<Verse[]>([]);

  const tileSize = useMemo(() => computeGridTileSize(screenWidth), [screenWidth]);

  const handleModalShow = () => {
    const meta = getBookMeta(currentBookId);
    setTestament(meta?.testament ?? "old");
    setPickedBookId(currentBookId);
    setPickedChapter(currentChapter);
    setRangeStart(null);
    setRangeEnd(null);
    setPreviewVerses([]);
    setStep("book");
  };

  useEffect(() => {
    if (!visible || !selectVerseRange || step !== "verse" || rangeStart === null) {
      return;
    }

    let active = true;
    const upper = rangeEnd && rangeEnd >= rangeStart ? rangeEnd : rangeStart;
    void getVersesRange(pickedBookId, pickedChapter, rangeStart, upper).then(
      (rows) => {
        if (active) setPreviewVerses(rows);
      }
    );

    return () => {
      active = false;
    };
  }, [visible, selectVerseRange, step, pickedBookId, pickedChapter, rangeStart, rangeEnd]);

  const activePreviewVerses =
    visible && selectVerseRange && step === "verse" && rangeStart !== null
      ? previewVerses
      : [];

  const books = useMemo(() => getBooksByTestament(testament), [testament]);
  const pickedBook = getBookMeta(pickedBookId);

  const handlePickBook = (book: BookMeta) => {
    setPickedBookId(book.bookId);
    setRangeStart(null);
    setRangeEnd(null);
    setStep("chapter");
  };

  const handlePickChapter = async (ch: number) => {
    if (!shouldPickVerse) {
      onSelect(pickedBookId, ch);
      onClose();
      return;
    }

    setPickedChapter(ch);
    const maxV = await getVerseCountInChapter(pickedBookId, ch);
    setVerseCount(Math.max(1, maxV));
    setRangeStart(null);
    setRangeEnd(null);
    setStep("verse");
  };

  const handlePickVerse = (v: number) => {
    if (!selectVerseRange) {
      onSelect(pickedBookId, pickedChapter, v);
      onClose();
      return;
    }

    const next = computeNextVerseRange(rangeStart, rangeEnd, v);
    setRangeStart(next.start);
    setRangeEnd(next.end);
  };

  const handleConfirmRange = () => {
    if (rangeStart === null) return;
    const end = rangeEnd && rangeEnd > rangeStart ? rangeEnd : undefined;
    onSelect(pickedBookId, pickedChapter, rangeStart, end);
    onClose();
  };

  const handleBack = () => {
    if (step === "verse") {
      setRangeStart(null);
      setRangeEnd(null);
      setStep("chapter");
    } else if (step === "chapter") {
      setStep("book");
    }
  };

  const selectedRefLabel =
    rangeStart !== null
      ? formatBibleReference(
          pickedBookId,
          pickedChapter,
          rangeStart,
          rangeEnd && rangeEnd > rangeStart ? rangeEnd : undefined
        )
      : null;

  const headerTitle =
    step === "book"
      ? "Chọn sách"
      : step === "chapter"
        ? pickedBook?.bookName ?? "Chọn chương"
        : `${pickedBook?.bookName ?? ""} • Chương ${pickedChapter}`;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onShow={handleModalShow}
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.card,
              paddingBottom: insets.bottom + 12,
            },
          ]}
        >
          {/* Handle bar */}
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
            {step !== "book" ? (
              <AppPressable
                onPress={handleBack}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                style={styles.backBtn}
              >
                <ArrowLeft size={18} color={theme.primary} />
                <Text style={[styles.backLabel, { color: theme.primary }]}>
                  Trở lại
                </Text>
              </AppPressable>
            ) : (
              <View style={styles.sideSlot} />
            )}

            <Text
              numberOfLines={1}
              style={[styles.headerTitle, { color: theme.primary }]}
            >
              {headerTitle}
            </Text>

            <AppPressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              style={styles.closeBtn}
            >
              <X size={20} color={theme.textMuted} />
            </AppPressable>
          </View>

          {step === "book" ? (
            <>
              {/* Testament switcher */}
              <View style={styles.switcherWrap}>
                <View
                  style={[
                    styles.switcherTrack,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  {(
                    [
                      { id: "old", label: "Cựu Ước (39)" },
                      { id: "new", label: "Tân Ước (27)" },
                    ] as const
                  ).map((tab) => {
                    const active = testament === tab.id;
                    return (
                      <AppPressable
                        key={tab.id}
                        onPress={() => setTestament(tab.id)}
                        haptic="selection"
                        style={[
                          styles.switcherBtn,
                          {
                            backgroundColor: active ? theme.card : "transparent",
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.switcherText,
                            {
                              fontFamily: active
                                ? FONT_FAMILY.sansBold
                                : FONT_FAMILY.sansMedium,
                              color: active ? theme.primary : theme.textMuted,
                            },
                          ]}
                        >
                          {tab.label}
                        </Text>
                      </AppPressable>
                    );
                  })}
                </View>
              </View>

              <View style={styles.listContainer}>
                <FlashList
                  data={books}
                  keyExtractor={(item) => item.bookId}
                  extraData={currentBookId}
                  contentContainerStyle={styles.listContent}
                  renderItem={({ item }) => {
                    const isCurrent = item.bookId === currentBookId;
                    return (
                      <AppPressable
                        onPress={() => handlePickBook(item)}
                        haptic="selection"
                        style={[
                          styles.bookRow,
                          {
                            backgroundColor: isCurrent
                              ? theme.secondarySoft
                              : "transparent",
                            borderBottomColor: theme.borderSubtle,
                          },
                        ]}
                      >
                        <View style={styles.bookRowLeft}>
                          <Text
                            numberOfLines={1}
                            style={[
                              styles.bookName,
                              {
                                fontFamily: isCurrent
                                  ? FONT_FAMILY.sansBold
                                  : FONT_FAMILY.sansSemiBold,
                                color: isCurrent ? theme.primary : theme.text,
                              },
                            ]}
                          >
                            {item.bookName}
                          </Text>
                          {isCurrent ? (
                            <Check size={16} color={theme.secondary} />
                          ) : null}
                        </View>
                        <View style={styles.bookRowRight}>
                          <Text
                            style={[
                              styles.chapterCount,
                              { color: theme.textSubtle },
                            ]}
                          >
                            {item.totalChapters} chương
                          </Text>
                          <ChevronRight size={16} color={theme.textSubtle} />
                        </View>
                      </AppPressable>
                    );
                  }}
                />
              </View>
            </>
          ) : step === "chapter" ? (
            <ScrollView contentContainerStyle={styles.gridContent}>
              {Array.from(
                { length: pickedBook?.totalChapters ?? 1 },
                (_, idx) => idx + 1
              ).map((ch) => {
                const isCurrent =
                  pickedBookId === currentBookId && ch === currentChapter;
                return (
                  <AppPressable
                    key={ch}
                    onPress={() => void handlePickChapter(ch)}
                    haptic="selection"
                    style={[
                      styles.gridTile,
                      {
                        width: tileSize,
                        height: tileSize,
                        backgroundColor: isCurrent
                          ? theme.secondary
                          : theme.surfaceContainer,
                      },
                    ]}
                  >
                    <Text
                      style={[
                        styles.gridTileText,
                        { color: isCurrent ? theme.onSecondary : theme.text },
                      ]}
                    >
                      {ch}
                    </Text>
                  </AppPressable>
                );
              })}
            </ScrollView>
          ) : (
            <View style={styles.verseStepContainer}>
              {selectVerseRange ? (
                <View
                  style={[
                    styles.rangeHintBar,
                    {
                      backgroundColor: theme.surfaceLow,
                      borderBottomColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[styles.rangeHintText, { color: theme.textMuted }]}>
                    {rangeStart === null
                      ? "Chạm 1 câu để chọn câu đơn, hoặc chạm thêm câu cuối để chọn cả đoạn (vd: 1 → 4)."
                      : rangeEnd && rangeEnd > rangeStart
                        ? `Đang chọn ${rangeEnd - rangeStart + 1} câu liên tiếp (${selectedRefLabel}). Chạm câu khác để chọn lại.`
                        : `Đang chọn ${selectedRefLabel}. Chạm thêm câu kết thúc để chọn nhiều câu, hoặc bấm xác nhận.`}
                  </Text>
                </View>
              ) : null}

              <ScrollView
                style={styles.verseScroll}
                contentContainerStyle={styles.gridContent}
              >
                {Array.from({ length: verseCount }, (_, idx) => idx + 1).map(
                  (v) => {
                    const isEdge =
                      selectVerseRange &&
                      rangeStart !== null &&
                      (v === rangeStart || v === rangeEnd);
                    const isInRange =
                      selectVerseRange &&
                      rangeStart !== null &&
                      rangeEnd !== null &&
                      v > rangeStart &&
                      v < rangeEnd;
                    const isCurrentSingle =
                      !selectVerseRange &&
                      pickedBookId === currentBookId &&
                      pickedChapter === currentChapter &&
                      v === currentVerse;

                    const tileBg =
                      isEdge || isCurrentSingle
                        ? theme.primary
                        : isInRange
                          ? theme.secondarySoft
                          : theme.surfaceContainer;
                    const tileColor =
                      isEdge || isCurrentSingle
                        ? theme.onPrimary
                        : isInRange
                          ? theme.primary
                          : theme.text;

                    return (
                      <AppPressable
                        key={v}
                        onPress={() => handlePickVerse(v)}
                        haptic="selection"
                        accessibilityRole="button"
                        accessibilityLabel={`Câu ${v}`}
                        style={[
                          styles.gridTile,
                          {
                            width: tileSize,
                            height: tileSize,
                            backgroundColor: tileBg,
                            borderWidth: isInRange ? 1 : 0,
                            borderColor: theme.secondary,
                          },
                        ]}
                      >
                        <Text style={[styles.gridTileText, { color: tileColor }]}>
                          {v}
                        </Text>
                      </AppPressable>
                    );
                  }
                )}
              </ScrollView>

              {selectVerseRange ? (
                <View
                  style={[
                    styles.rangeFooter,
                    {
                      backgroundColor: theme.card,
                      borderTopColor: theme.borderSubtle,
                    },
                  ]}
                >
                  {activePreviewVerses.length > 0 ? (
                    <ScrollView
                      style={[
                        styles.previewStrip,
                        {
                          backgroundColor: theme.surfaceLow,
                          borderColor: theme.borderSubtle,
                        },
                      ]}
                      contentContainerStyle={styles.previewStripContent}
                    >
                      <Text
                        style={[
                          styles.previewRefLabel,
                          { color: theme.secondary },
                        ]}
                      >
                        {selectedRefLabel}
                      </Text>
                      <Text
                        style={[styles.previewBody, { color: theme.text }]}
                      >
                        {activePreviewVerses
                          .map((item) =>
                            activePreviewVerses.length > 1
                              ? `${item.verse} ${item.text.replace(/\s+/g, " ").trim()}`
                              : item.text.replace(/\s+/g, " ").trim()
                          )
                          .join(" ")}
                      </Text>
                    </ScrollView>
                  ) : null}

                  <View style={styles.rangeFooterActions}>
                    {rangeStart !== null ? (
                      <AppButton
                        label="Chọn lại"
                        variant="soft"
                        size="sm"
                        onPress={() => {
                          setRangeStart(null);
                          setRangeEnd(null);
                        }}
                        style={styles.resetBtn}
                      />
                    ) : null}
                    <AppButton
                      label={
                        selectedRefLabel
                          ? `${confirmLabel ?? "Chọn"} • ${selectedRefLabel}`
                          : "Hãy chọn ít nhất 1 câu"
                      }
                      size="sm"
                      disabled={rangeStart === null}
                      onPress={handleConfirmRange}
                      style={styles.confirmBtn}
                    />
                  </View>
                </View>
              ) : null}
            </View>
          )}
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
    flex: 1,
  },
  sheet: {
    height: "84%",
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    overflow: "hidden",
  },
  handleRow: {
    alignItems: "center",
    paddingTop: 10,
    paddingBottom: 4,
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
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  sideSlot: {
    minWidth: 64,
  },
  backBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    minWidth: 64,
  },
  backLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
  },
  headerTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
    flex: 1,
    textAlign: "center",
  },
  closeBtn: {
    minWidth: 64,
    alignItems: "flex-end",
    justifyContent: "center",
  },
  switcherWrap: {
    paddingHorizontal: 18,
    paddingTop: 14,
    paddingBottom: 8,
  },
  switcherTrack: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
  },
  switcherBtn: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 9,
    alignItems: "center",
  },
  switcherText: {
    fontSize: 14,
  },
  listContainer: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 18,
    paddingBottom: 24,
  },
  bookRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 12,
    marginVertical: 2,
    borderBottomWidth: StyleSheet.hairlineWidth,
  },
  bookRowLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
    paddingRight: 8,
  },
  bookName: {
    fontSize: 16,
    flexShrink: 1,
  },
  bookRowRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  chapterCount: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 13,
  },
  verseStepContainer: {
    flex: 1,
  },
  verseScroll: {
    flex: 1,
  },
  rangeHintBar: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  rangeHintText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12.5,
    lineHeight: 18,
  },
  gridContent: {
    padding: GRID_PADDING,
    flexDirection: "row",
    flexWrap: "wrap",
    gap: GRID_GAP,
  },
  gridTile: {
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  gridTileText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 16,
  },
  rangeFooter: {
    borderTopWidth: 1,
    paddingHorizontal: 18,
    paddingTop: 12,
    paddingBottom: 4,
    gap: 10,
  },
  previewStrip: {
    maxHeight: 108,
    borderRadius: 12,
    borderWidth: 1,
  },
  previewStripContent: {
    padding: 12,
    gap: 4,
  },
  previewRefLabel: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  previewBody: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 13.5,
    lineHeight: 20,
  },
  rangeFooterActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  resetBtn: {
    minWidth: 92,
  },
  confirmBtn: {
    flex: 1,
  },
});
