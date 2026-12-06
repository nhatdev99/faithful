import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Check,
  Clock,
  Image as ImageIcon,
  PenLine,
  Plus,
  ScrollText,
  Search,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BibleSearchModal } from "../../components/bible/BibleSearchModal";
import { ProgressRing } from "../../components/profile/ProgressRing";
import { HelpIconButton } from "../../components/ui/HelpIconButton";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import { getBookName, TOTAL_BIBLE_CHAPTERS } from "../../constants/book-index";
import { FONT_FAMILY } from "../../constants/theme";
import { getNotes } from "../../services/note-service";
import {
  getStreak,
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
import { Note, Streak, VerseCollection, VerseOfDay } from "../../types";
import { getLocalDateKeyOffset, WEEK_LABELS_VI } from "../../utils/date-format";
import { formatBibleReference } from "../../utils/reference-formatter";

export default function HomeScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();

  const currentPosition = useBibleReaderStore((s) => s.currentPosition);
  const goTo = useBibleReaderStore((s) => s.goTo);
  const setShareDraft = useBibleReaderStore((s) => s.setShareDraft);
  const bumpDataRevision = useBibleReaderStore((s) => s.bumpDataRevision);
  const dataRevision = useBibleReaderStore((s) => s.dataRevision);

  const [verseOfDay, setVerseOfDay] = useState<VerseOfDay>(FALLBACK_VERSE_OF_DAY);
  const [streak, setStreak] = useState<Streak>({
    currentStreak: 0,
    longestStreak: 0,
    totalReadDays: 0,
    lastReadDate: null,
    todayReadCompleted: false,
  });
  const [uniqueChapters, setUniqueChapters] = useState(0);
  const [favoriteVerses, setFavoriteVerses] = useState<VerseCollection[]>([]);
  const [recentNotes, setRecentNotes] = useState<Note[]>([]);
  const [searchOpen, setSearchOpen] = useState(false);

  const [focusTick, setFocusTick] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setFocusTick((t) => t + 1);
    }, [])
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      getVerseOfDay(),
      getStreak(),
      getUniqueChaptersReadCount(),
      getVerseCollections(2),
      getNotes(2),
    ])
      .then(([votd, streakData, readChapters, verses, notes]) => {
        if (!active) return;
        setVerseOfDay(votd);
        setStreak(streakData);
        setUniqueChapters(readChapters);
        setFavoriteVerses(verses);
        setRecentNotes(notes);
      })
      .catch((error: unknown) => {
        console.error("Không thể tải trang chủ:", error);
      });

    return () => {
      active = false;
    };
  }, [focusTick, dataRevision]);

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
    bumpDataRevision();
    showToast(
      alreadyExisted ? "Câu gốc này đã có trong danh sách" : "Đã lưu câu gốc",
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
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 20,
          paddingBottom: 32,
          gap: 20,
        }}
      >
        {/* Top Bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <Text
            style={{
              fontFamily: FONT_FAMILY.serifBold,
              fontSize: 26,
              color: theme.primary,
              letterSpacing: -0.3,
            }}
          >
            Trung Tín
          </Text>

          <Pressable
            onPress={() => setSearchOpen(true)}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
            accessibilityRole="button"
            accessibilityLabel="Tìm kiếm Kinh Thánh"
            style={({ pressed }) => ({
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: pressed ? theme.surfaceHigh : theme.card,
              alignItems: "center",
              justifyContent: "center",
            })}
          >
            <Search size={20} color={theme.primary} strokeWidth={2} />
          </Pressable>
        </View>

        {/* Hero: Verse of the Day */}
        <View
          style={{
            borderRadius: 20,
            overflow: "hidden",
            backgroundColor: theme.card,
            shadowColor: "#1b1d0e",
            shadowOpacity: 0.06,
            shadowRadius: 20,
            shadowOffset: { width: 0, height: 8 },
            elevation: 3,
          }}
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
            style={{
              padding: 22,
              paddingLeft: 26,
              gap: 14,
            }}
          >
            {/* Signature Sacred Grace vertical gold accent bar */}
            <View
              style={{
                position: "absolute",
                left: 0,
                top: 0,
                bottom: 0,
                width: 4,
                backgroundColor: theme.secondary,
              }}
            />

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 11,
                  letterSpacing: 1.4,
                  textTransform: "uppercase",
                  color: theme.secondary,
                }}
              >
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
                    description: "Giữ lại câu gốc này trong mục Câu gốc của bạn.",
                  },
                ]}
              />
            </View>

            <Pressable
              onPress={() =>
                handleOpenVerse(
                  verseOfDay.bookId,
                  verseOfDay.chapter,
                  verseOfDay.verse
                )
              }
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifItalic,
                  fontSize: 21,
                  lineHeight: 33,
                  color: theme.primary,
                }}
              >
                “{verseOfDay.text}”
              </Text>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 13,
                  color: theme.textMuted,
                  marginTop: 10,
                }}
              >
                — {verseOfDay.reference}
              </Text>
            </Pressable>

            <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
              <Pressable
                onPress={handleShareVerseOfDay}
                accessibilityRole="button"
                accessibilityLabel="Chia sẻ hình ảnh câu gốc hôm nay"
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  backgroundColor: theme.primary,
                  paddingHorizontal: 18,
                  minHeight: 44,
                  borderRadius: 12,
                  opacity: pressed ? 0.85 : 1,
                })}
              >
                <ImageIcon size={16} color={theme.onPrimary} />
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansSemiBold,
                    fontSize: 14,
                    color: theme.onPrimary,
                  }}
                >
                  Chia sẻ
                </Text>
              </Pressable>

              <Pressable
                onPress={handleSaveVerseOfDay}
                accessibilityRole="button"
                accessibilityLabel="Lưu câu gốc hôm nay"
                style={({ pressed }) => ({
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 8,
                  backgroundColor: theme.surfaceContainer,
                  paddingHorizontal: 18,
                  minHeight: 44,
                  borderRadius: 12,
                  opacity: pressed ? 0.8 : 1,
                })}
              >
                <Bookmark size={16} color={theme.primary} />
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansSemiBold,
                    fontSize: 14,
                    color: theme.primary,
                  }}
                >
                  Lưu
                </Text>
              </Pressable>
            </View>
          </LinearGradient>
        </View>

        {/* Continue Reading Card */}
        <Pressable
          onPress={() => router.navigate("/(tabs)/bible")}
          accessibilityRole="button"
          accessibilityLabel={`Tiếp tục đọc ${currentBookName} chương ${currentPosition.chapter}`}
          style={({ pressed }) => ({
            backgroundColor: theme.primary,
            borderRadius: 18,
            padding: 20,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 12,
            opacity: pressed ? 0.9 : 1,
          })}
        >
          <View style={{ flex: 1, gap: 4 }}>
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansBold,
                fontSize: 11,
                letterSpacing: 1.2,
                textTransform: "uppercase",
                color: theme.secondary,
              }}
            >
              Tiếp tục đọc
            </Text>
            <Text
              numberOfLines={1}
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 20,
                color: theme.onPrimary,
              }}
            >
              {currentBookName} • Chương {currentPosition.chapter}
            </Text>
          </View>

          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 14,
              backgroundColor: theme.surface,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ArrowRight size={20} color={theme.primary} />
          </View>
        </Pressable>

        {/* 4 Quick Shortcuts (clean icon + 2-word label, no extra copy) */}
        <View style={{ flexDirection: "row", gap: 10 }}>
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
                router.push({ pathname: "/(tabs)/study", params: { tab: "verses" } }),
            },
            {
              label: "Ghi chú",
              icon: PenLine,
              onPress: () =>
                router.push({ pathname: "/(tabs)/study", params: { tab: "notes" } }),
            },
            {
              label: "Bài giảng",
              icon: ScrollText,
              onPress: () =>
                router.push({ pathname: "/(tabs)/study", params: { tab: "sermons" } }),
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <Pressable
                key={item.label}
                onPress={item.onPress}
                accessibilityRole="button"
                accessibilityLabel={item.label}
                style={({ pressed }) => ({
                  flex: 1,
                  backgroundColor: pressed ? theme.surfaceHigh : theme.surfaceLow,
                  borderRadius: 16,
                  paddingVertical: 16,
                  paddingHorizontal: 6,
                  alignItems: "center",
                  gap: 8,
                })}
              >
                <Icon size={22} color={theme.primary} strokeWidth={1.9} />
                <Text
                  numberOfLines={1}
                  style={{
                    fontFamily: FONT_FAMILY.sansSemiBold,
                    fontSize: 12,
                    color: theme.text,
                  }}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        {/* Daily Reading Habit (Streak) + Progress */}
        <View
          style={{
            backgroundColor: theme.surfaceLow,
            borderRadius: 20,
            padding: 20,
            gap: 16,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 18,
                  color: theme.primary,
                }}
              >
                Hành trình hằng ngày
              </Text>
              <HelpIconButton
                title="Chuỗi ngày đọc"
                items={[
                  {
                    label: "Cách tính",
                    description:
                      "Đọc Kinh Thánh ít nhất 30 giây trong ngày hoặc chuyển sang chương mới sẽ được tính hoàn thành ngày hôm đó.",
                  },
                  {
                    label: "Mỗi ngày 1 lần",
                    description:
                      "Duy trì đọc đều đặn mỗi ngày theo giờ trên điện thoại để nối dài chuỗi ngày của bạn.",
                  },
                ]}
              />
            </View>

            <View style={{ flexDirection: "row", alignItems: "baseline", gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifBold,
                  fontSize: 28,
                  color: theme.secondary,
                }}
              >
                {streak.currentStreak}
              </Text>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 11,
                  textTransform: "uppercase",
                  color: theme.secondary,
                }}
              >
                ngày
              </Text>
            </View>
          </View>

          {/* 7 day tiles */}
          <View style={{ flexDirection: "row", gap: 6 }}>
            {weeklyTiles.map((tile) => (
              <View
                key={tile.key}
                style={{
                  flex: 1,
                  aspectRatio: 0.92,
                  borderRadius: 12,
                  backgroundColor: tile.isCompleted
                    ? theme.card
                    : tile.isToday
                      ? theme.secondarySoft
                      : theme.background,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 4,
                  opacity: tile.isCompleted || tile.isToday ? 1 : 0.6,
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
                    <Check size={12} color={theme.onSecondary} strokeWidth={3} />
                  </View>
                ) : tile.isToday ? (
                  <Clock size={16} color={theme.secondary} />
                ) : (
                  <View
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: theme.border,
                    }}
                  />
                )}
              </View>
            ))}
          </View>

          {/* Compact progress strip */}
          <Pressable
            onPress={() => router.navigate("/(tabs)/profile")}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: theme.card,
              borderRadius: 14,
              padding: 14,
              gap: 16,
            }}
          >
            <ProgressRing percent={progressPercent} size={72} strokeWidth={6} subtitle="đã đọc" />
            <View style={{ flex: 1, gap: 4 }}>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 14,
                  color: theme.primary,
                }}
              >
                Tiến độ Kinh Thánh
              </Text>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansMedium,
                  fontSize: 13,
                  color: theme.textMuted,
                }}
              >
                {uniqueChapters} / {TOTAL_BIBLE_CHAPTERS} chương
              </Text>
            </View>
            <ArrowRight size={18} color={theme.textSubtle} />
          </Pressable>
        </View>

        {/* Favorite Verses Preview */}
        <View style={{ gap: 12 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 19,
                color: theme.primary,
              }}
            >
              Câu gốc yêu thích
            </Text>
            <Pressable
              onPress={() =>
                router.push({ pathname: "/(tabs)/study", params: { tab: "verses" } })
              }
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 13,
                  color: theme.secondary,
                }}
              >
                Xem tất cả
              </Text>
            </Pressable>
          </View>

          {favoriteVerses.length === 0 ? (
            <View
              style={{
                backgroundColor: theme.surfaceLow,
                borderRadius: 16,
                padding: 18,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansMedium,
                  fontSize: 14,
                  color: theme.textSubtle,
                }}
              >
                Chưa có câu gốc đã lưu.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {favoriteVerses.map((v) => (
                <Pressable
                  key={v.id}
                  onPress={() => handleOpenVerse(v.bookId, v.chapter, v.verse)}
                  style={{
                    backgroundColor: theme.card,
                    borderRadius: 16,
                    padding: 16,
                    borderLeftWidth: 3,
                    borderLeftColor: theme.secondary,
                    gap: 10,
                  }}
                >
                  <Text
                    numberOfLines={3}
                    style={{
                      fontFamily: FONT_FAMILY.serifItalic,
                      fontSize: 16,
                      lineHeight: 26,
                      color: theme.primary,
                    }}
                  >
                    “{v.text}”
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 12,
                        color: theme.textSubtle,
                      }}
                    >
                      {formatBibleReference(v.bookId, v.chapter, v.verse)}
                    </Text>
                    <Pressable
                      onPress={() => handleShareSavedVerse(v)}
                      hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                      accessibilityRole="button"
                      accessibilityLabel="Chia sẻ câu gốc thành ảnh"
                      style={{ padding: 4 }}
                    >
                      <ImageIcon size={17} color={theme.secondary} />
                    </Pressable>
                  </View>
                </Pressable>
              ))}
            </View>
          )}
        </View>

        {/* Recent Notes Preview */}
        <View style={{ gap: 12 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 19,
                color: theme.primary,
              }}
            >
              Ghi chú gần đây
            </Text>
            <Pressable
              onPress={() => router.push("/note-editor")}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Tạo ghi chú mới"
              style={{
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: theme.surfaceContainer,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Plus size={18} color={theme.primary} />
            </Pressable>
          </View>

          {recentNotes.length === 0 ? (
            <View
              style={{
                backgroundColor: theme.surfaceLow,
                borderRadius: 16,
                padding: 18,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansMedium,
                  fontSize: 14,
                  color: theme.textSubtle,
                }}
              >
                Chưa có ghi chú nào.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {recentNotes.map((note) => (
                <Pressable
                  key={note.id}
                  onPress={() =>
                    router.push({ pathname: "/note-editor", params: { id: note.id } })
                  }
                  style={{
                    backgroundColor: theme.card,
                    borderRadius: 16,
                    padding: 16,
                    gap: 6,
                  }}
                >
                  <Text
                    numberOfLines={1}
                    style={{
                      fontFamily: FONT_FAMILY.sansBold,
                      fontSize: 15,
                      color: theme.primary,
                    }}
                  >
                    {note.title ||
                      formatBibleReference(note.bookId, note.chapter, note.verse)}
                  </Text>
                  <Text
                    numberOfLines={2}
                    style={{
                      fontFamily: FONT_FAMILY.sansRegular,
                      fontSize: 13,
                      lineHeight: 20,
                      color: theme.textMuted,
                    }}
                  >
                    {note.content.replace(/[#>*_-]/g, "").trim()}
                  </Text>
                </Pressable>
              ))}
            </View>
          )}
        </View>
      </ScrollView>

      <BibleSearchModal
        visible={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectLocation={(bookId, chapter, verse) => {
          void handleOpenVerse(bookId, chapter, verse);
        }}
      />
    </View>
  );
}
