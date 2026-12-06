import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import {
  Bookmark,
  Highlighter,
  Image as ImageIcon,
  PenLine,
  Pin,
  Plus,
  ScrollText,
  Search,
  Trash2,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { EmptyState } from "../../components/ui/EmptyState";
import { FormattedText } from "../../components/ui/FormattedText";
import { ScreenHeader } from "../../components/ui/ScreenHeader";
import { useTheme } from "../../components/ui/ThemeContext";
import { useToast } from "../../components/ui/ToastContext";
import { getBookName } from "../../constants/book-index";
import { FONT_FAMILY, HIGHLIGHT_COLOR_LIST } from "../../constants/theme";
import {
  getAllHighlights,
  removeHighlightById,
} from "../../services/highlight-service";
import { deleteNote, getNotes } from "../../services/note-service";
import { deleteSermon, getSermons } from "../../services/sermon-service";
import {
  deleteVerseCollection,
  getVerseCollections,
  toggleVersePin,
} from "../../services/verse-collection-service";
import { useBibleReaderStore } from "../../store/bible-reader-store";
import {
  Highlight,
  HighlightColorId,
  Note,
  Sermon,
  VerseCollection,
} from "../../types";
import { formatShortDateVi } from "../../utils/date-format";
import { formatBibleReference } from "../../utils/reference-formatter";
import { normalizeVietnamese } from "../../utils/vietnamese-normalize";

type StudyTab = "verses" | "notes" | "sermons" | "highlights";

const STUDY_TABS: { id: StudyTab; label: string }[] = [
  { id: "verses", label: "Câu gốc" },
  { id: "notes", label: "Ghi chú" },
  { id: "sermons", label: "Bài giảng" },
  { id: "highlights", label: "Đánh dấu" },
];

export default function StudyScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();

  const goTo = useBibleReaderStore((s) => s.goTo);
  const setShareDraft = useBibleReaderStore((s) => s.setShareDraft);
  const bumpDataRevision = useBibleReaderStore((s) => s.bumpDataRevision);
  const dataRevision = useBibleReaderStore((s) => s.dataRevision);

  const activeTab: StudyTab =
    params.tab === "verses" ||
    params.tab === "notes" ||
    params.tab === "sermons" ||
    params.tab === "highlights"
      ? params.tab
      : "verses";

  const setActiveTab = (tab: StudyTab) => {
    router.setParams({ tab });
  };

  const [searchText, setSearchText] = useState("");
  const [selectedCollection, setSelectedCollection] = useState<string>("Tất cả");
  const [selectedColor, setSelectedColor] = useState<HighlightColorId | "all">("all");

  const [verses, setVerses] = useState<VerseCollection[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [sermons, setSermons] = useState<Sermon[]>([]);
  const [highlights, setHighlights] = useState<Highlight[]>([]);

  const [focusTick, setFocusTick] = useState(0);

  useFocusEffect(
    useCallback(() => {
      setFocusTick((t) => t + 1);
    }, [])
  );

  useEffect(() => {
    let active = true;
    Promise.all([
      getVerseCollections(),
      getNotes(),
      getSermons(),
      getAllHighlights(),
    ])
      .then(([vcList, noteList, sermonList, hlList]) => {
        if (!active) return;
        setVerses(vcList);
        setNotes(noteList);
        setSermons(sermonList);
        setHighlights(hlList);
      })
      .catch((error: unknown) => {
        console.error("Không thể tải dữ liệu học tập:", error);
      });

    return () => {
      active = false;
    };
  }, [focusTick, dataRevision]);

  const collectionNames = useMemo(() => {
    const names = Array.from(new Set(verses.map((v) => v.collectionName)));
    return ["Tất cả", ...names];
  }, [verses]);

  const normalizedQuery = useMemo(
    () => normalizeVietnamese(searchText),
    [searchText]
  );

  const filteredVerses = useMemo(() => {
    return verses.filter((v) => {
      if (selectedCollection !== "Tất cả" && v.collectionName !== selectedCollection) {
        return false;
      }
      if (!normalizedQuery) return true;
      const hay = normalizeVietnamese(
        `${v.text} ${formatBibleReference(v.bookId, v.chapter, v.verse)} ${v.collectionName} ${v.tags.join(" ")}`
      );
      return hay.includes(normalizedQuery);
    });
  }, [verses, selectedCollection, normalizedQuery]);

  const filteredNotes = useMemo(() => {
    if (!normalizedQuery) return notes;
    return notes.filter((n) => {
      const hay = normalizeVietnamese(
        `${n.title} ${n.content} ${formatBibleReference(n.bookId, n.chapter, n.verse)}`
      );
      return hay.includes(normalizedQuery);
    });
  }, [notes, normalizedQuery]);

  const filteredSermons = useMemo(() => {
    if (!normalizedQuery) return sermons;
    return sermons.filter((s) => {
      const hay = normalizeVietnamese(
        `${s.title} ${s.description} ${s.content} ${s.tags.join(" ")}`
      );
      return hay.includes(normalizedQuery);
    });
  }, [sermons, normalizedQuery]);

  const filteredHighlights = useMemo(() => {
    return highlights.filter((h) => {
      if (selectedColor !== "all" && h.color !== selectedColor) return false;
      if (!normalizedQuery) return true;
      const hay = normalizeVietnamese(
        `${h.selectionText} ${formatBibleReference(h.bookId, h.chapter, h.verse)}`
      );
      return hay.includes(normalizedQuery);
    });
  }, [highlights, selectedColor, normalizedQuery]);

  const handleOpenInBible = async (
    bookId: string,
    chapter: number,
    verse: number
  ) => {
    await goTo(bookId, chapter, verse);
    router.navigate("/(tabs)/bible");
  };

  const handleShareVerse = (
    bookId: string,
    chapter: number,
    verse: number,
    text: string
  ) => {
    setShareDraft({
      bookId,
      bookName: getBookName(bookId),
      chapter,
      verses: [{ verse, text }],
    });
    router.push("/share-verse");
  };

  const handleTogglePin = async (id: string) => {
    const pinned = await toggleVersePin(id);
    bumpDataRevision();
    showToast(pinned ? "Đã ghim lên đầu" : "Đã bỏ ghim", "info");
  };

  const confirmDelete = (title: string, onConfirm: () => Promise<void>) => {
    Alert.alert(title, "Thao tác này không thể hoàn tác.", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: () => {
          void onConfirm();
        },
      },
    ]);
  };

  const handleCreatePrimary = () => {
    if (activeTab === "sermons") {
      router.push("/sermon-editor");
    } else if (activeTab === "notes") {
      router.push("/note-editor");
    } else {
      router.navigate("/(tabs)/bible");
    }
  };

  const showAddButton = activeTab === "notes" || activeTab === "sermons";

  return (
    <View style={{ flex: 1, backgroundColor: theme.background }}>
      <ScreenHeader
        title="Học Lời Chúa"
        helpTitle="Kho học tập cá nhân"
        helpItems={[
          {
            label: "Câu gốc",
            description:
              "Các câu yêu thích đã lưu. Có thể ghim lên đầu, chạm để đọc tiếp hoặc chia sẻ thành hình ảnh.",
          },
          {
            label: "Ghi chú",
            description:
              "Ghi lại suy ngẫm cá nhân gắn liền với từng câu Kinh Thánh.",
          },
          {
            label: "Bài giảng",
            description:
              "Sổ soạn và lưu trữ bài giảng cá nhân kèm danh sách câu Kinh Thánh liên quan.",
          },
          {
            label: "Đánh dấu",
            description:
              "Xem lại tất cả những câu bạn đã tô màu trong trình đọc Kinh Thánh.",
          },
        ]}
        right={
          showAddButton ? (
            <Pressable
              onPress={handleCreatePrimary}
              accessibilityRole="button"
              accessibilityLabel={
                activeTab === "sermons" ? "Tạo bài giảng mới" : "Tạo ghi chú mới"
              }
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                gap: 6,
                backgroundColor: theme.primary,
                paddingHorizontal: 16,
                paddingVertical: 10,
                minHeight: 44,
                borderRadius: 12,
                opacity: pressed ? 0.85 : 1,
              })}
            >
              <Plus size={16} color={theme.onPrimary} />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 13,
                  color: theme.onPrimary,
                }}
              >
                Thêm
              </Text>
            </Pressable>
          ) : null
        }
      />

      {/* 4 Segmented Tabs */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            backgroundColor: theme.surfaceContainer,
            borderRadius: 14,
            padding: 4,
            gap: 4,
          }}
        >
          {STUDY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <Pressable
                key={tab.id}
                onPress={() => {
                  setActiveTab(tab.id);
                  setSearchText("");
                }}
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={{
                  flex: 1,
                  minHeight: 40,
                  paddingVertical: 10,
                  paddingHorizontal: 6,
                  borderRadius: 10,
                  backgroundColor: active ? theme.card : "transparent",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  numberOfLines={1}
                  maxFontSizeMultiplier={1.15}
                  style={{
                    fontFamily: active
                      ? FONT_FAMILY.sansBold
                      : FONT_FAMILY.sansMedium,
                    fontSize: 12,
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

      {/* Search bar */}
      <View style={{ paddingHorizontal: 20, paddingBottom: 10 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: theme.card,
            borderRadius: 12,
            paddingHorizontal: 12,
            minHeight: 44,
            gap: 8,
          }}
        >
          <Search size={17} color={theme.textSubtle} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Tìm trong mục này..."
            placeholderTextColor={theme.textSubtle}
            style={{
              flex: 1,
              fontFamily: FONT_FAMILY.sansRegular,
              fontSize: 14,
              color: theme.text,
              paddingVertical: 8,
            }}
          />
          {searchText.length > 0 ? (
            <Pressable
              onPress={() => setSearchText("")}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Xóa từ khóa"
            >
              <X size={16} color={theme.textSubtle} />
            </Pressable>
          ) : null}
        </View>
      </View>

      {/* Sub-filters */}
      {activeTab === "verses" && collectionNames.length > 2 ? (
        <View style={{ paddingBottom: 10 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8 }}
          >
            {collectionNames.map((name) => {
              const active = selectedCollection === name;
              return (
                <Pressable
                  key={name}
                  onPress={() => setSelectedCollection(name)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 7,
                    borderRadius: 999,
                    backgroundColor: active ? theme.primary : theme.surfaceLow,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansSemiBold,
                      fontSize: 12,
                      color: active ? theme.onPrimary : theme.textMuted,
                    }}
                  >
                    {name}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {activeTab === "highlights" ? (
        <View style={{ paddingBottom: 10 }}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, gap: 8, alignItems: "center" }}
          >
            <Pressable
              onPress={() => setSelectedColor("all")}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 7,
                borderRadius: 999,
                backgroundColor:
                  selectedColor === "all" ? theme.primary : theme.surfaceLow,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 12,
                  color:
                    selectedColor === "all" ? theme.onPrimary : theme.textMuted,
                }}
              >
                Tất cả
              </Text>
            </Pressable>
            {HIGHLIGHT_COLOR_LIST.map((cid) => {
              const active = selectedColor === cid;
              return (
                <Pressable
                  key={cid}
                  onPress={() => setSelectedColor(cid)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 6,
                    paddingHorizontal: 12,
                    paddingVertical: 7,
                    borderRadius: 999,
                    backgroundColor: active ? theme.primary : theme.surfaceLow,
                  }}
                >
                  <View
                    style={{
                      width: 10,
                      height: 10,
                      borderRadius: 5,
                      backgroundColor: theme.highlights[cid].swatch,
                    }}
                  />
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansSemiBold,
                      fontSize: 12,
                      color: active ? theme.onPrimary : theme.textMuted,
                    }}
                  >
                    {theme.highlights[cid].label}
                  </Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Content Lists */}
      {activeTab === "verses" ? (
        <FlatList
          data={filteredVerses}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 12 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Bookmark size={24} color={theme.secondary} />}
              title="Chưa có câu gốc nào được lưu."
              actionLabel="Đọc Kinh Thánh"
              onAction={() => router.navigate("/(tabs)/bible")}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                void handleOpenInBible(item.bookId, item.chapter, item.verse)
              }
              style={{
                backgroundColor: theme.card,
                borderRadius: 16,
                padding: 18,
                borderLeftWidth: 3,
                borderLeftColor: item.pinned ? theme.secondary : theme.border,
                gap: 12,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.serifItalic,
                  fontSize: 17,
                  lineHeight: 27,
                  color: theme.primary,
                }}
              >
                “{item.text}”
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                }}
              >
                <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansBold,
                      fontSize: 12,
                      color: theme.secondary,
                    }}
                  >
                    {formatBibleReference(item.bookId, item.chapter, item.verse)}
                  </Text>
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansMedium,
                      fontSize: 11,
                      color: theme.textSubtle,
                    }}
                  >
                    • {item.collectionName}
                  </Text>
                </View>

                <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
                  <Pressable
                    onPress={() => void handleTogglePin(item.id)}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel={item.pinned ? "Bỏ ghim" : "Ghim lên đầu"}
                    style={{ padding: 6 }}
                  >
                    <Pin
                      size={16}
                      color={item.pinned ? theme.secondary : theme.textSubtle}
                    />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      handleShareVerse(
                        item.bookId,
                        item.chapter,
                        item.verse,
                        item.text
                      )
                    }
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Chia sẻ thành hình ảnh"
                    style={{ padding: 6 }}
                  >
                    <ImageIcon size={16} color={theme.primary} />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      confirmDelete("Xóa câu gốc này?", async () => {
                        await deleteVerseCollection(item.id);
                        bumpDataRevision();
                        showToast("Đã xóa câu gốc", "info");
                      })
                    }
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Xóa câu gốc"
                    style={{ padding: 6 }}
                  >
                    <Trash2 size={16} color={theme.destructive} />
                  </Pressable>
                </View>
              </View>
            </Pressable>
          )}
        />
      ) : activeTab === "notes" ? (
        <FlatList
          data={filteredNotes}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 12 }}
          ListEmptyComponent={
            <EmptyState
              icon={<PenLine size={24} color={theme.secondary} />}
              title="Bạn chưa có ghi chú nào."
              actionLabel="Viết ghi chú"
              onAction={() => router.push("/note-editor")}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push({ pathname: "/note-editor", params: { id: item.id } })
              }
              style={{
                backgroundColor: theme.card,
                borderRadius: 16,
                padding: 18,
                gap: 8,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 17,
                    color: theme.primary,
                  }}
                >
                  {item.title ||
                    formatBibleReference(item.bookId, item.chapter, item.verse)}
                </Text>

                <Pressable
                  onPress={() =>
                    confirmDelete("Xóa ghi chú này?", async () => {
                      await deleteNote(item.id);
                      bumpDataRevision();
                      showToast("Đã xóa ghi chú", "info");
                    })
                  }
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Xóa ghi chú"
                  style={{ padding: 4 }}
                >
                  <Trash2 size={16} color={theme.destructive} />
                </Pressable>
              </View>

              <FormattedText content={item.content} maxLines={3} />

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 4,
                }}
              >
                <Pressable
                  onPress={() =>
                    void handleOpenInBible(item.bookId, item.chapter, item.verse)
                  }
                  hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                >
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansBold,
                      fontSize: 12,
                      color: theme.secondary,
                    }}
                  >
                    {formatBibleReference(item.bookId, item.chapter, item.verse)}
                  </Text>
                </Pressable>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 11,
                    color: theme.textSubtle,
                  }}
                >
                  {formatShortDateVi(item.updatedAt)}
                </Text>
              </View>
            </Pressable>
          )}
        />
      ) : activeTab === "sermons" ? (
        <FlatList
          data={filteredSermons}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 12 }}
          ListEmptyComponent={
            <EmptyState
              icon={<ScrollText size={24} color={theme.secondary} />}
              title="Bạn chưa có bài giảng nào."
              actionLabel="Soạn bài giảng"
              onAction={() => router.push("/sermon-editor")}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                router.push({ pathname: "/sermon-editor", params: { id: item.id } })
              }
              style={{
                backgroundColor: theme.card,
                borderRadius: 16,
                padding: 18,
                gap: 8,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 8,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    flex: 1,
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 17,
                    color: theme.primary,
                  }}
                >
                  {item.title}
                </Text>
                <Pressable
                  onPress={() =>
                    confirmDelete("Xóa bài giảng này?", async () => {
                      await deleteSermon(item.id);
                      bumpDataRevision();
                      showToast("Đã xóa bài giảng", "info");
                    })
                  }
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  accessibilityRole="button"
                  accessibilityLabel="Xóa bài giảng"
                  style={{ padding: 4 }}
                >
                  <Trash2 size={16} color={theme.destructive} />
                </Pressable>
              </View>

              {item.description ? (
                <Text
                  numberOfLines={2}
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 13,
                    color: theme.textMuted,
                    lineHeight: 20,
                  }}
                >
                  {item.description}
                </Text>
              ) : (
                <FormattedText content={item.content} maxLines={2} />
              )}

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginTop: 4,
                  gap: 8,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 12,
                    color: theme.secondary,
                  }}
                >
                  {item.verseReferences.length > 0
                    ? `${item.verseReferences.length} câu Kinh Thánh`
                    : "Bài giảng cá nhân"}
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 11,
                    color: theme.textSubtle,
                  }}
                >
                  {formatShortDateVi(item.updatedAt)}
                </Text>
              </View>
            </Pressable>
          )}
        />
      ) : (
        <FlatList
          data={filteredHighlights}
          keyExtractor={(item) => item.id}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 32, gap: 12 }}
          ListEmptyComponent={
            <EmptyState
              icon={<Highlighter size={24} color={theme.secondary} />}
              title="Chưa có câu nào được đánh dấu màu."
              actionLabel="Đọc Kinh Thánh"
              onAction={() => router.navigate("/(tabs)/bible")}
            />
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() =>
                void handleOpenInBible(item.bookId, item.chapter, item.verse)
              }
              style={{
                backgroundColor: theme.card,
                borderRadius: 16,
                padding: 18,
                borderLeftWidth: 4,
                borderLeftColor: theme.highlights[item.color].swatch,
                gap: 10,
              }}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansRegular,
                  fontSize: 15,
                  lineHeight: 24,
                  color: theme.text,
                }}
              >
                {item.selectionText}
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
                    color: theme.secondary,
                  }}
                >
                  {formatBibleReference(item.bookId, item.chapter, item.verse)}
                </Text>
                <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
                  <Pressable
                    onPress={() =>
                      handleShareVerse(
                        item.bookId,
                        item.chapter,
                        item.verse,
                        item.selectionText
                      )
                    }
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Chia sẻ thành hình ảnh"
                    style={{ padding: 6 }}
                  >
                    <ImageIcon size={16} color={theme.primary} />
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      confirmDelete("Gỡ đánh dấu màu này?", async () => {
                        await removeHighlightById(item.id);
                        bumpDataRevision();
                        showToast("Đã gỡ đánh dấu", "info");
                      })
                    }
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Gỡ đánh dấu"
                    style={{ padding: 6 }}
                  >
                    <Trash2 size={16} color={theme.destructive} />
                  </Pressable>
                </View>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
}
