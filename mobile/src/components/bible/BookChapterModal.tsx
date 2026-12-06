import { ArrowLeft, Check, ChevronRight, X } from "lucide-react-native";
import React, { useState } from "react";
import {
  FlatList,
  Modal,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  getBookMeta,
  getBooksByTestament,
} from "../../constants/book-index";
import { FONT_FAMILY } from "../../constants/theme";
import { getVerseCountInChapter } from "../../services/bible-service";
import { BookMeta } from "../../types";
import { useTheme } from "../ui/ThemeContext";

interface BookChapterModalProps {
  visible: boolean;
  onClose: () => void;
  currentBookId: string;
  currentChapter: number;
  currentVerse?: number;
  /** Nếu bật true, sau khi chọn chương sẽ hiển thị thêm lưới chọn số câu (dùng cho Ghi chú & Bài giảng) */
  selectVerse?: boolean;
  onSelect: (bookId: string, chapter: number, verse?: number) => void;
}

type Step = "book" | "chapter" | "verse";

export function BookChapterModal({
  visible,
  onClose,
  currentBookId,
  currentChapter,
  currentVerse,
  selectVerse = false,
  onSelect,
}: BookChapterModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const currentMeta = getBookMeta(currentBookId);
  const [testament, setTestament] = useState<"old" | "new">(
    currentMeta?.testament ?? "old"
  );
  const [step, setStep] = useState<Step>("book");
  const [pickedBookId, setPickedBookId] = useState<string>(currentBookId);
  const [pickedChapter, setPickedChapter] = useState<number>(currentChapter);
  const [verseCount, setVerseCount] = useState<number>(30);

  const handleModalShow = () => {
    const meta = getBookMeta(currentBookId);
    setTestament(meta?.testament ?? "old");
    setPickedBookId(currentBookId);
    setPickedChapter(currentChapter);
    setStep("book");
  };

  const books = getBooksByTestament(testament);
  const pickedBook = getBookMeta(pickedBookId);

  const handlePickBook = (book: BookMeta) => {
    setPickedBookId(book.bookId);
    setStep("chapter");
  };

  const handlePickChapter = async (ch: number) => {
    if (!selectVerse) {
      onSelect(pickedBookId, ch);
      onClose();
      return;
    }

    setPickedChapter(ch);
    const maxV = await getVerseCountInChapter(pickedBookId, ch);
    setVerseCount(Math.max(1, maxV));
    setStep("verse");
  };

  const handlePickVerse = (v: number) => {
    onSelect(pickedBookId, pickedChapter, v);
    onClose();
  };

  const handleBack = () => {
    if (step === "verse") {
      setStep("chapter");
    } else if (step === "chapter") {
      setStep("book");
    }
  };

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
      <View
        style={{
          flex: 1,
          backgroundColor: theme.scrim,
          justifyContent: "flex-end",
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View
          style={{
            height: "82%",
            backgroundColor: theme.card,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingBottom: insets.bottom + 12,
            overflow: "hidden",
          }}
        >
          {/* Handle bar */}
          <View style={{ alignItems: "center", paddingTop: 10, paddingBottom: 4 }}>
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
              paddingHorizontal: 18,
              paddingVertical: 12,
              borderBottomWidth: 1,
              borderBottomColor: theme.borderSubtle,
            }}
          >
            {step !== "book" ? (
              <Pressable
                onPress={handleBack}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Quay lại"
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 4,
                  minWidth: 64,
                }}
              >
                <ArrowLeft size={18} color={theme.primary} />
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansSemiBold,
                    fontSize: 13,
                    color: theme.primary,
                  }}
                >
                  Trở lại
                </Text>
              </Pressable>
            ) : (
              <View style={{ minWidth: 64 }} />
            )}

            <Text
              numberOfLines={1}
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 18,
                color: theme.primary,
                flex: 1,
                textAlign: "center",
              }}
            >
              {headerTitle}
            </Text>

            <Pressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              style={{
                minWidth: 64,
                alignItems: "flex-end",
              }}
            >
              <X size={20} color={theme.textMuted} />
            </Pressable>
          </View>

          {step === "book" ? (
            <>
              {/* Testament switcher */}
              <View style={{ paddingHorizontal: 18, paddingTop: 14, paddingBottom: 8 }}>
                <View
                  style={{
                    flexDirection: "row",
                    backgroundColor: theme.surfaceContainer,
                    borderRadius: 12,
                    padding: 4,
                  }}
                >
                  {(
                    [
                      { id: "old", label: "Cựu Ước (39)" },
                      { id: "new", label: "Tân Ước (27)" },
                    ] as const
                  ).map((tab) => {
                    const active = testament === tab.id;
                    return (
                      <Pressable
                        key={tab.id}
                        onPress={() => setTestament(tab.id)}
                        style={{
                          flex: 1,
                          paddingVertical: 10,
                          borderRadius: 9,
                          alignItems: "center",
                          backgroundColor: active ? theme.card : "transparent",
                        }}
                      >
                        <Text
                          style={{
                            fontFamily: active
                              ? FONT_FAMILY.sansBold
                              : FONT_FAMILY.sansMedium,
                            fontSize: 14,
                            color: active ? theme.primary : theme.textMuted,
                          }}
                        >
                          {tab.label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              </View>

              <FlatList
                data={books}
                keyExtractor={(item) => item.bookId}
                contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 24 }}
                renderItem={({ item }) => {
                  const isCurrent = item.bookId === currentBookId;
                  return (
                    <Pressable
                      onPress={() => handlePickBook(item)}
                      style={({ pressed }) => ({
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "space-between",
                        paddingVertical: 14,
                        paddingHorizontal: 14,
                        borderRadius: 12,
                        marginVertical: 2,
                        backgroundColor: isCurrent
                          ? theme.secondarySoft
                          : pressed
                            ? theme.surfaceLow
                            : "transparent",
                      })}
                    >
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
                        <Text
                          style={{
                            fontFamily: isCurrent
                              ? FONT_FAMILY.sansBold
                              : FONT_FAMILY.sansSemiBold,
                            fontSize: 16,
                            color: isCurrent ? theme.primary : theme.text,
                          }}
                        >
                          {item.bookName}
                        </Text>
                        {isCurrent ? <Check size={16} color={theme.secondary} /> : null}
                      </View>
                      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                        <Text
                          style={{
                            fontFamily: FONT_FAMILY.sansMedium,
                            fontSize: 13,
                            color: theme.textSubtle,
                          }}
                        >
                          {item.totalChapters} chương
                        </Text>
                        <ChevronRight size={16} color={theme.textSubtle} />
                      </View>
                    </Pressable>
                  );
                }}
              />
            </>
          ) : step === "chapter" ? (
            <ScrollView
              contentContainerStyle={{
                padding: 18,
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              {Array.from(
                { length: pickedBook?.totalChapters ?? 1 },
                (_, idx) => idx + 1
              ).map((ch) => {
                const isCurrent =
                  pickedBookId === currentBookId && ch === currentChapter;
                return (
                  <Pressable
                    key={ch}
                    onPress={() => handlePickChapter(ch)}
                    style={({ pressed }) => ({
                      width: "18%",
                      minWidth: 54,
                      aspectRatio: 1,
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: isCurrent
                        ? theme.secondary
                        : pressed
                          ? theme.surfaceHigh
                          : theme.surfaceContainer,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 16,
                        color: isCurrent ? theme.onSecondary : theme.text,
                      }}
                    >
                      {ch}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          ) : (
            <ScrollView
              contentContainerStyle={{
                padding: 18,
                flexDirection: "row",
                flexWrap: "wrap",
                gap: 10,
              }}
            >
              {Array.from({ length: verseCount }, (_, idx) => idx + 1).map((v) => {
                const isCurrent =
                  pickedBookId === currentBookId &&
                  pickedChapter === currentChapter &&
                  v === currentVerse;
                return (
                  <Pressable
                    key={v}
                    onPress={() => handlePickVerse(v)}
                    style={({ pressed }) => ({
                      width: "18%",
                      minWidth: 54,
                      aspectRatio: 1,
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: isCurrent
                        ? theme.secondary
                        : pressed
                          ? theme.surfaceHigh
                          : theme.surfaceContainer,
                    })}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 16,
                        color: isCurrent ? theme.onSecondary : theme.text,
                      }}
                    >
                      {v}
                    </Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          )}
        </View>
      </View>
    </Modal>
  );
}
