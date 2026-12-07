import { FlashList } from "@shopify/flash-list";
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
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SermonCoverBanner } from "../../components/sermon/SermonCoverBanner";
import { AppPressable } from "../../components/ui/AppPressable";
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
import {
  deleteSermon,
  getSermons,
  toggleSermonPin,
} from "../../services/sermon-service";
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
import {
  computeReadingMetrics,
  htmlToPlainText,
} from "../../utils/sermon-content";
import { normalizeVietnamese } from "../../utils/vietnamese-normalize";

type StudyTab = "verses" | "notes" | "sermons" | "highlights";
type SermonFilter = "all" | "published" | "draft" | "pinned";

const STUDY_TABS: { id: StudyTab; label: string }[] = [
  { id: "verses", label: "Câu gốc" },
  { id: "notes", label: "Ghi chú" },
  { id: "sermons", label: "Bài giảng" },
  { id: "highlights", label: "Đánh dấu" },
];

const SERMON_FILTERS: { id: SermonFilter; label: string }[] = [
  { id: "all", label: "Tất cả" },
  { id: "published", label: "Đã lưu" },
  { id: "draft", label: "Bản nháp" },
  { id: "pinned", label: "Đã ghim" },
];

export default function StudyScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const router = useRouter();
  const params = useLocalSearchParams<{ tab?: string }>();

  const goTo = useBibleReaderStore((s) => s.goTo);
  const setShareDraft = useBibleReaderStore((s) => s.setShareDraft);
  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);
  const versesRev = useBibleReaderStore((s) => s.revisions.verses);
  const notesRev = useBibleReaderStore((s) => s.revisions.notes);
  const sermonsRev = useBibleReaderStore((s) => s.revisions.sermons);
  const highlightsRev = useBibleReaderStore((s) => s.revisions.highlights);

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
  const [selectedCollection, setSelectedCollection] =
    useState<string>("Tất cả");
  const [selectedColor, setSelectedColor] = useState<HighlightColorId | "all">(
    "all"
  );
  const [sermonFilter, setSermonFilter] = useState<SermonFilter>("all");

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
  }, [focusTick, versesRev, notesRev, sermonsRev, highlightsRev]);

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
      if (
        selectedCollection !== "Tất cả" &&
        v.collectionName !== selectedCollection
      ) {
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
    return sermons.filter((s) => {
      if (sermonFilter === "published" && s.status !== "published") return false;
      if (sermonFilter === "draft" && s.status !== "draft") return false;
      if (sermonFilter === "pinned" && !s.isPinned) return false;
      if (!normalizedQuery) return true;
      const hay = normalizeVietnamese(
        `${s.title} ${s.description} ${s.speaker} ${htmlToPlainText(s.content)} ${s.tags.join(" ")}`
      );
      return hay.includes(normalizedQuery);
    });
  }, [sermons, sermonFilter, normalizedQuery]);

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
    bumpDomain("verses");
    showToast(pinned ? "Đã ghim lên đầu" : "Đã bỏ ghim", "info");
  };

  const handleToggleSermonPin = async (id: string) => {
    const pinned = await toggleSermonPin(id);
    bumpDomain("sermons");
    showToast(pinned ? "Đã ghim bài giảng lên đầu" : "Đã bỏ ghim bài giảng", "info");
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
      router.push("/sermon/edit");
    } else if (activeTab === "notes") {
      router.push("/note-editor");
    } else {
      router.navigate("/(tabs)/bible");
    }
  };

  const showAddButton = activeTab === "notes" || activeTab === "sermons";

  return (
    <View style={[styles.screen, { backgroundColor: theme.background }]}>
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
            label: "Lưu bài giảng",
            description:
              "Lưu giữ và trình bày bài giảng cá nhân với ảnh bìa, trích dẫn nhiều câu Kinh Thánh và giao diện đọc dạng blog dễ hiểu.",
          },
          {
            label: "Đánh dấu",
            description:
              "Xem lại tất cả những câu bạn đã tô màu trong trình đọc Kinh Thánh.",
          },
        ]}
        right={
          showAddButton ? (
            <AppPressable
              onPress={handleCreatePrimary}
              haptic="light"
              accessibilityRole="button"
              accessibilityLabel={
                activeTab === "sermons"
                  ? "Lưu bài giảng mới"
                  : "Tạo ghi chú mới"
              }
              style={[styles.addBtn, { backgroundColor: theme.primary }]}
            >
              <Plus size={16} color={theme.onPrimary} />
              <Text style={[styles.addBtnText, { color: theme.onPrimary }]}>
                {activeTab === "sermons" ? "Lưu bài" : "Thêm"}
              </Text>
            </AppPressable>
          ) : null
        }
      />

      {/* 4 Segmented Tabs */}
      <View style={styles.tabsWrap}>
        <View
          style={[
            styles.tabsTrack,
            { backgroundColor: theme.surfaceContainer },
          ]}
        >
          {STUDY_TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <AppPressable
                key={tab.id}
                onPress={() => {
                  setActiveTab(tab.id);
                  setSearchText("");
                }}
                haptic="selection"
                accessibilityRole="tab"
                accessibilityState={{ selected: active }}
                style={[
                  styles.tabBtn,
                  { backgroundColor: active ? theme.card : "transparent" },
                ]}
              >
                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.85}
                  maxFontSizeMultiplier={1.1}
                  style={[
                    styles.tabLabel,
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

      {/* Search bar */}
      <View style={styles.searchWrap}>
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <Search size={17} color={theme.textSubtle} />
          <TextInput
            value={searchText}
            onChangeText={setSearchText}
            placeholder="Tìm trong mục này..."
            placeholderTextColor={theme.textSubtle}
            style={[styles.searchInput, { color: theme.text }]}
          />
          {searchText.length > 0 ? (
            <AppPressable
              onPress={() => setSearchText("")}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Xóa từ khóa"
            >
              <X size={16} color={theme.textSubtle} />
            </AppPressable>
          ) : null}
        </View>
      </View>

      {/* Sub-filters */}
      {activeTab === "verses" && collectionNames.length > 2 ? (
        <View style={styles.filterWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {collectionNames.map((name) => {
              const active = selectedCollection === name;
              return (
                <AppPressable
                  key={name}
                  onPress={() => setSelectedCollection(name)}
                  haptic="selection"
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active
                        ? theme.primary
                        : theme.surfaceLow,
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.filterChipText,
                      { color: active ? theme.onPrimary : theme.textMuted },
                    ]}
                  >
                    {name}
                  </Text>
                </AppPressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {activeTab === "sermons" ? (
        <View style={styles.filterWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            {SERMON_FILTERS.map((f) => {
              const active = sermonFilter === f.id;
              return (
                <AppPressable
                  key={f.id}
                  onPress={() => setSermonFilter(f.id)}
                  haptic="selection"
                  style={[
                    styles.filterChip,
                    {
                      backgroundColor: active
                        ? theme.primary
                        : theme.surfaceLow,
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
      ) : null}

      {activeTab === "highlights" ? (
        <View style={styles.filterWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterScroll}
          >
            <AppPressable
              onPress={() => setSelectedColor("all")}
              haptic="selection"
              style={[
                styles.filterChip,
                {
                  backgroundColor:
                    selectedColor === "all" ? theme.primary : theme.surfaceLow,
                },
              ]}
            >
              <Text
                style={[
                  styles.filterChipText,
                  {
                    color:
                      selectedColor === "all"
                        ? theme.onPrimary
                        : theme.textMuted,
                  },
                ]}
              >
                Tất cả
              </Text>
            </AppPressable>
            {HIGHLIGHT_COLOR_LIST.map((cid) => {
              const active = selectedColor === cid;
              return (
                <AppPressable
                  key={cid}
                  onPress={() => setSelectedColor(cid)}
                  haptic="selection"
                  style={[
                    styles.colorFilterChip,
                    {
                      backgroundColor: active
                        ? theme.primary
                        : theme.surfaceLow,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.colorDot,
                      { backgroundColor: theme.highlights[cid].swatch },
                    ]}
                  />
                  <Text
                    style={[
                      styles.filterChipText,
                      { color: active ? theme.onPrimary : theme.textMuted },
                    ]}
                  >
                    {theme.highlights[cid].label}
                  </Text>
                </AppPressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      {/* Content Lists (FlashList v2 — 120fps) */}
      <View style={styles.listFlex}>
        {activeTab === "verses" ? (
          <FlashList
            data={filteredVerses}
            keyExtractor={(item) => item.id}
            extraData={theme}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState
                icon={<Bookmark size={24} color={theme.secondary} />}
                title="Chưa có câu gốc nào được lưu."
                actionLabel="Đọc Kinh Thánh"
                onAction={() => router.navigate("/(tabs)/bible")}
              />
            }
            renderItem={({ item }) => (
              <AppPressable
                pressedScale={0.985}
                onPress={() =>
                  void handleOpenInBible(item.bookId, item.chapter, item.verse)
                }
                style={[
                  styles.verseCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.borderSubtle,
                    borderLeftColor: item.pinned
                      ? theme.secondary
                      : theme.border,
                  },
                ]}
              >
                <Text style={[styles.verseQuote, { color: theme.primary }]}>
                  “{item.text}”
                </Text>

                <View style={styles.rowBetween}>
                  <View style={styles.refInline}>
                    <Text style={[styles.refBold, { color: theme.secondary }]}>
                      {formatBibleReference(
                        item.bookId,
                        item.chapter,
                        item.verse
                      )}
                    </Text>
                    <Text
                      style={[styles.collectionTag, { color: theme.textSubtle }]}
                    >
                      • {item.collectionName}
                    </Text>
                  </View>

                  <View style={styles.cardActions}>
                    <AppPressable
                      onPress={() => void handleTogglePin(item.id)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityRole="button"
                      accessibilityLabel={
                        item.pinned ? "Bỏ ghim" : "Ghim lên đầu"
                      }
                      style={styles.smallActionBtn}
                    >
                      <Pin
                        size={16}
                        color={item.pinned ? theme.secondary : theme.textSubtle}
                      />
                    </AppPressable>
                    <AppPressable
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
                      style={styles.smallActionBtn}
                    >
                      <ImageIcon size={16} color={theme.primary} />
                    </AppPressable>
                    <AppPressable
                      onPress={() =>
                        confirmDelete("Xóa câu gốc này?", async () => {
                          await deleteVerseCollection(item.id);
                          bumpDomain("verses");
                          showToast("Đã xóa câu gốc", "info");
                        })
                      }
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityRole="button"
                      accessibilityLabel="Xóa câu gốc"
                      style={styles.smallActionBtn}
                    >
                      <Trash2 size={16} color={theme.destructive} />
                    </AppPressable>
                  </View>
                </View>
              </AppPressable>
            )}
          />
        ) : activeTab === "notes" ? (
          <FlashList
            data={filteredNotes}
            keyExtractor={(item) => item.id}
            extraData={theme}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState
                icon={<PenLine size={24} color={theme.secondary} />}
                title="Bạn chưa có ghi chú nào."
                actionLabel="Viết ghi chú"
                onAction={() => router.push("/note-editor")}
              />
            }
            renderItem={({ item }) => (
              <AppPressable
                pressedScale={0.985}
                onPress={() =>
                  router.push({
                    pathname: "/note-editor",
                    params: { id: item.id },
                  })
                }
                style={[
                  styles.itemCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View style={styles.rowBetweenGap}>
                  <Text
                    numberOfLines={1}
                    style={[styles.cardHeading, { color: theme.primary }]}
                  >
                    {item.title ||
                      formatBibleReference(
                        item.bookId,
                        item.chapter,
                        item.verse
                      )}
                  </Text>

                  <AppPressable
                    onPress={() =>
                      confirmDelete("Xóa ghi chú này?", async () => {
                        await deleteNote(item.id);
                        bumpDomain("notes");
                        showToast("Đã xóa ghi chú", "info");
                      })
                    }
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                    accessibilityRole="button"
                    accessibilityLabel="Xóa ghi chú"
                    style={styles.trashBtn}
                  >
                    <Trash2 size={16} color={theme.destructive} />
                  </AppPressable>
                </View>

                <FormattedText content={item.content} maxLines={3} />

                <View style={styles.cardFooter}>
                  <AppPressable
                    onPress={() =>
                      void handleOpenInBible(
                        item.bookId,
                        item.chapter,
                        item.verse
                      )
                    }
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    <Text style={[styles.refBold, { color: theme.secondary }]}>
                      {formatBibleReference(
                        item.bookId,
                        item.chapter,
                        item.verse
                      )}
                    </Text>
                  </AppPressable>
                  <Text style={[styles.dateText, { color: theme.textSubtle }]}>
                    {formatShortDateVi(item.updatedAt)}
                  </Text>
                </View>
              </AppPressable>
            )}
          />
        ) : activeTab === "sermons" ? (
          <FlashList
            data={filteredSermons}
            keyExtractor={(item) => item.id}
            extraData={theme}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState
                icon={<ScrollText size={24} color={theme.secondary} />}
                title={
                  sermonFilter === "draft"
                    ? "Bạn chưa có bản nháp bài giảng nào."
                    : sermonFilter === "pinned"
                      ? "Bạn chưa ghim bài giảng nào."
                      : "Bạn chưa lưu bài giảng nào."
                }
                actionLabel="Lưu bài giảng"
                onAction={() => router.push("/sermon/edit")}
              />
            }
            renderItem={({ item }) => {
              const hasCover = Boolean(item.coverImageUri || item.coverPreset);
              const excerpt =
                item.description || htmlToPlainText(item.content);
              const metrics = computeReadingMetrics(item.content);
              return (
                <AppPressable
                  pressedScale={0.985}
                  onPress={() =>
                    router.push({
                      pathname: "/sermon/[id]",
                      params: { id: item.id },
                    })
                  }
                  style={[
                    styles.sermonCard,
                    {
                      backgroundColor: theme.card,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  {hasCover ? (
                    <SermonCoverBanner
                      coverImageUri={item.coverImageUri}
                      coverPreset={item.coverPreset}
                      height={138}
                      bottomScrim
                    >
                      <View style={styles.coverBadgesRow}>
                        {item.status === "draft" ? (
                          <View style={styles.coverDraftBadge}>
                            <Text style={styles.coverBadgeText}>Bản nháp</Text>
                          </View>
                        ) : null}
                        {item.isPinned ? (
                          <View style={styles.coverPinBadge}>
                            <Pin size={11} color="#00003c" />
                            <Text style={styles.coverPinBadgeText}>Đã ghim</Text>
                          </View>
                        ) : null}
                      </View>
                    </SermonCoverBanner>
                  ) : null}

                  <View style={styles.sermonCardBody}>
                    {!hasCover && (item.status === "draft" || item.isPinned) ? (
                      <View style={styles.inlineBadgesRow}>
                        {item.status === "draft" ? (
                          <View
                            style={[
                              styles.inlineBadge,
                              { backgroundColor: theme.surfaceContainer },
                            ]}
                          >
                            <Text
                              style={[
                                styles.inlineBadgeText,
                                { color: theme.primary },
                              ]}
                            >
                              Bản nháp
                            </Text>
                          </View>
                        ) : null}
                        {item.isPinned ? (
                          <View
                            style={[
                              styles.inlineBadge,
                              { backgroundColor: theme.secondarySoft },
                            ]}
                          >
                            <Pin size={11} color={theme.secondary} />
                            <Text
                              style={[
                                styles.inlineBadgeText,
                                { color: theme.secondary },
                              ]}
                            >
                              Đã ghim
                            </Text>
                          </View>
                        ) : null}
                      </View>
                    ) : null}

                    <Text
                      numberOfLines={2}
                      style={[styles.sermonHeading, { color: theme.primary }]}
                    >
                      {item.title}
                    </Text>

                    {excerpt ? (
                      <Text
                        numberOfLines={2}
                        style={[styles.sermonDesc, { color: theme.textMuted }]}
                      >
                        {excerpt}
                      </Text>
                    ) : null}

                    <View style={styles.sermonFooterRow}>
                      <View style={styles.sermonMetaCol}>
                        <Text
                          numberOfLines={1}
                          style={[styles.refBold, { color: theme.secondary }]}
                        >
                          {[
                            item.speaker || null,
                            item.verseReferences.length > 0
                              ? `${item.verseReferences.length} phân đoạn`
                              : null,
                            `~${metrics.readMinutes} phút đọc`,
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </Text>
                        <Text
                          style={[styles.dateText, { color: theme.textSubtle }]}
                        >
                          {item.sermonDate || formatShortDateVi(item.updatedAt)}
                        </Text>
                      </View>

                      <View style={styles.cardActions}>
                        <AppPressable
                          onPress={() => void handleToggleSermonPin(item.id)}
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          accessibilityRole="button"
                          accessibilityLabel={
                            item.isPinned ? "Bỏ ghim bài giảng" : "Ghim bài giảng"
                          }
                          style={styles.smallActionBtn}
                        >
                          <Pin
                            size={15}
                            color={
                              item.isPinned ? theme.secondary : theme.textSubtle
                            }
                          />
                        </AppPressable>
                        <AppPressable
                          onPress={() =>
                            router.push({
                              pathname: "/sermon/edit",
                              params: { id: item.id },
                            })
                          }
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          accessibilityRole="button"
                          accessibilityLabel="Chỉnh sửa bài giảng"
                          style={styles.smallActionBtn}
                        >
                          <PenLine size={15} color={theme.primary} />
                        </AppPressable>
                        <AppPressable
                          onPress={() =>
                            confirmDelete("Xóa bài giảng này?", async () => {
                              await deleteSermon(item.id);
                              bumpDomain("sermons");
                              showToast("Đã xóa bài giảng", "info");
                            })
                          }
                          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                          accessibilityRole="button"
                          accessibilityLabel="Xóa bài giảng"
                          style={styles.smallActionBtn}
                        >
                          <Trash2 size={15} color={theme.destructive} />
                        </AppPressable>
                      </View>
                    </View>
                  </View>
                </AppPressable>
              );
            }}
          />
        ) : (
          <FlashList
            data={filteredHighlights}
            keyExtractor={(item) => item.id}
            extraData={theme}
            contentContainerStyle={styles.listContent}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListEmptyComponent={
              <EmptyState
                icon={<Highlighter size={24} color={theme.secondary} />}
                title="Chưa có câu nào được đánh dấu màu."
                actionLabel="Đọc Kinh Thánh"
                onAction={() => router.navigate("/(tabs)/bible")}
              />
            }
            renderItem={({ item }) => (
              <AppPressable
                pressedScale={0.985}
                onPress={() =>
                  void handleOpenInBible(item.bookId, item.chapter, item.verse)
                }
                style={[
                  styles.highlightCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.borderSubtle,
                    borderLeftColor: theme.highlights[item.color].swatch,
                  },
                ]}
              >
                <Text style={[styles.highlightText, { color: theme.text }]}>
                  {item.selectionText}
                </Text>
                <View style={styles.rowBetween}>
                  <Text style={[styles.refBold, { color: theme.secondary }]}>
                    {formatBibleReference(
                      item.bookId,
                      item.chapter,
                      item.verse
                    )}
                  </Text>
                  <View style={styles.cardActions}>
                    <AppPressable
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
                      style={styles.smallActionBtn}
                    >
                      <ImageIcon size={16} color={theme.primary} />
                    </AppPressable>
                    <AppPressable
                      onPress={() =>
                        confirmDelete("Gỡ đánh dấu màu này?", async () => {
                          await removeHighlightById(item.id);
                          bumpDomain("highlights");
                          showToast("Đã gỡ đánh dấu", "info");
                        })
                      }
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityRole="button"
                      accessibilityLabel="Gỡ đánh dấu"
                      style={styles.smallActionBtn}
                    >
                      <Trash2 size={16} color={theme.destructive} />
                    </AppPressable>
                  </View>
                </View>
              </AppPressable>
            )}
          />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 10,
    minHeight: 44,
    borderRadius: 12,
  },
  addBtnText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
  },
  tabsWrap: {
    paddingHorizontal: 20,
    paddingBottom: 12,
  },
  tabsTrack: {
    flexDirection: "row",
    borderRadius: 14,
    padding: 4,
    gap: 4,
  },
  tabBtn: {
    flex: 1,
    minHeight: 40,
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  tabLabel: {
    fontSize: 12,
  },
  searchWrap: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    minHeight: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 14,
    paddingVertical: 8,
  },
  filterWrap: {
    paddingBottom: 10,
  },
  filterScroll: {
    paddingHorizontal: 20,
    gap: 8,
    alignItems: "center",
  },
  filterChip: {
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 999,
  },
  colorFilterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  colorDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  filterChipText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  listFlex: {
    flex: 1,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  separator: {
    height: 12,
  },
  verseCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderLeftWidth: 3,
    gap: 12,
  },
  verseQuote: {
    fontFamily: FONT_FAMILY.serifItalic,
    fontSize: 17,
    lineHeight: 27,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rowBetweenGap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  refInline: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexShrink: 1,
  },
  refBold: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  collectionTag: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11,
  },
  cardActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  smallActionBtn: {
    padding: 6,
  },
  itemCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    gap: 8,
  },
  cardHeading: {
    flex: 1,
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  trashBtn: {
    padding: 4,
  },
  cardFooter: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    gap: 8,
  },
  dateText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11,
  },
  sermonDesc: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13.5,
    lineHeight: 20,
  },
  sermonCard: {
    borderRadius: 18,
    borderWidth: 1,
    overflow: "hidden",
  },
  coverBadgesRow: {
    position: "absolute",
    top: 10,
    left: 10,
    flexDirection: "row",
    gap: 6,
  },
  coverDraftBadge: {
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "rgba(10, 14, 38, 0.72)",
  },
  coverBadgeText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    color: "#ffffff",
  },
  coverPinBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#f2d28b",
  },
  coverPinBadgeText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    color: "#00003c",
  },
  sermonCardBody: {
    padding: 16,
    gap: 7,
  },
  inlineBadgesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  inlineBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  inlineBadgeText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
  },
  sermonHeading: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
    lineHeight: 25,
  },
  sermonFooterRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 4,
    gap: 8,
  },
  sermonMetaCol: {
    flex: 1,
    gap: 2,
  },
  highlightCard: {
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    borderLeftWidth: 4,
    gap: 10,
  },
  highlightText: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 15,
    lineHeight: 24,
  },
});
