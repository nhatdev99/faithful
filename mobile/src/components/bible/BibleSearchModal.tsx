import { FlashList } from "@shopify/flash-list";
import { ArrowRight, Search, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONT_FAMILY } from "../../constants/theme";
import { searchBible } from "../../services/search-service";
import { CitationMatch, SearchResult } from "../../types";
import { formatBibleReference } from "../../utils/reference-formatter";
import { AppPressable } from "../ui/AppPressable";
import { HelpIconButton } from "../ui/HelpIconButton";
import { useTheme } from "../ui/ThemeContext";

interface BibleSearchModalProps {
  visible: boolean;
  onClose: () => void;
  onSelectLocation: (bookId: string, chapter: number, verse?: number) => void;
}

export function BibleSearchModal({
  visible,
  onClose,
  onSelectLocation,
}: BibleSearchModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");
  const [citation, setCitation] = useState<CitationMatch | null>(null);
  const [results, setResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) return;

    let cancelled = false;
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await searchBible(trimmed, { limit: 60 });
        if (!cancelled) {
          setCitation(res.citation);
          setResults(res.results);
        }
      } finally {
        if (!cancelled) {
          setSearching(false);
        }
      }
    }, 220);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query]);

  const handleQueryChange = (next: string) => {
    setQuery(next);
    if (!next.trim()) {
      setCitation(null);
      setResults([]);
      setSearching(false);
    }
  };

  const handleClose = () => {
    setQuery("");
    setCitation(null);
    setResults([]);
    setSearching(false);
    onClose();
  };

  const handleSelect = (bookId: string, chapter: number, verse?: number) => {
    onSelectLocation(bookId, chapter, verse ?? 1);
    handleClose();
  };

  const topPadding = Platform.OS === "ios" ? 12 : insets.top + 8;

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View
        style={[
          styles.container,
          {
            backgroundColor: theme.background,
            paddingTop: topPadding,
          },
        ]}
      >
        {Platform.OS === "ios" ? (
          <View style={styles.grabberRow}>
            <View style={[styles.grabber, { backgroundColor: theme.border }]} />
          </View>
        ) : null}

        {/* Top bar */}
        <View style={styles.topBar}>
          <View style={styles.titleRow}>
            <Text style={[styles.title, { color: theme.primary }]}>
              Tìm kiếm Kinh Thánh
            </Text>
            <HelpIconButton
              variant="question"
              title="Cách tìm kiếm nhanh"
              items={[
                {
                  label: "Tìm theo địa chỉ",
                  description:
                    'Gõ tên sách và số chương/câu như "Giăng 3:16", "Thi Thiên 23" hoặc "1 Co 13:4".',
                },
                {
                  label: "Tìm theo lời câu",
                  description:
                    'Gõ cụm từ bất kỳ có dấu hoặc không dấu, ví dụ "chan giu toi" hay "yêu thương".',
                },
              ]}
            />
          </View>
          <AppPressable
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Đóng tìm kiếm"
            style={styles.closeBtn}
          >
            <X size={22} color={theme.textMuted} />
          </AppPressable>
        </View>

        {/* Search input */}
        <View style={styles.inputWrap}>
          <View
            style={[
              styles.inputBox,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Search size={19} color={theme.textSubtle} />
            <TextInput
              value={query}
              onChangeText={handleQueryChange}
              placeholder="Giăng 3:16 hoặc từ khóa..."
              placeholderTextColor={theme.textSubtle}
              autoFocus
              returnKeyType="search"
              style={[styles.input, { color: theme.text }]}
            />
            {searching ? (
              <ActivityIndicator size="small" color={theme.secondary} />
            ) : query.length > 0 ? (
              <AppPressable
                onPress={() => handleQueryChange("")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Xóa từ khóa"
              >
                <X size={18} color={theme.textSubtle} />
              </AppPressable>
            ) : null}
          </View>
        </View>

        {/* Direct citation shortcut */}
        {citation ? (
          <View style={styles.citationWrap}>
            <AppPressable
              onPress={() =>
                handleSelect(citation.bookId, citation.chapter, citation.verse)
              }
              haptic="light"
              style={[
                styles.citationCard,
                { backgroundColor: theme.featuredCard },
              ]}
            >
              <View style={styles.citationTextCol}>
                <Text
                  style={[
                    styles.citationKicker,
                    { color: theme.onFeaturedCardAccent },
                  ]}
                >
                  Đi thẳng tới đoạn
                </Text>
                <Text
                  style={[
                    styles.citationRef,
                    { color: theme.onFeaturedCard },
                  ]}
                >
                  {citation.reference}
                </Text>
              </View>
              <ArrowRight size={20} color={theme.onFeaturedCard} />
            </AppPressable>
          </View>
        ) : null}

        {/* Results */}
        <View style={styles.listContainer}>
          <FlashList
            data={results}
            keyExtractor={(item) =>
              `${item.bookId}-${item.chapter}-${item.verse}`
            }
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{
              paddingHorizontal: 18,
              paddingBottom: insets.bottom + 28,
            }}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListHeaderComponent={
              results.length > 0 ? (
                <Text
                  style={[styles.resultCount, { color: theme.textSubtle }]}
                >
                  {results.length} kết quả phù hợp
                </Text>
              ) : undefined
            }
            ListEmptyComponent={
              !searching && query.trim().length >= 2 && !citation ? (
                <View style={styles.emptyBox}>
                  <Text style={[styles.emptyText, { color: theme.textSubtle }]}>
                    Không tìm thấy câu Kinh Thánh phù hợp.
                  </Text>
                </View>
              ) : undefined
            }
            renderItem={({ item }) => (
              <AppPressable
                onPress={() =>
                  handleSelect(item.bookId, item.chapter, item.verse)
                }
                haptic="selection"
                style={[
                  styles.resultCard,
                  {
                    backgroundColor: theme.card,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <Text style={[styles.resultRef, { color: theme.secondary }]}>
                  {formatBibleReference(item.bookId, item.chapter, item.verse)}
                </Text>
                <Text style={[styles.resultText, { color: theme.text }]}>
                  {item.text}
                </Text>
              </AppPressable>
            )}
          />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  grabberRow: {
    alignItems: "center",
    marginBottom: 8,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  titleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  title: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 20,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  inputWrap: {
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  inputBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    minHeight: 50,
    gap: 10,
  },
  input: {
    flex: 1,
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 15,
    paddingVertical: 10,
  },
  citationWrap: {
    paddingHorizontal: 18,
    paddingBottom: 12,
  },
  citationCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 14,
    minHeight: 62,
  },
  citationTextCol: {
    flex: 1,
    paddingRight: 10,
  },
  citationKicker: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  citationRef: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
    marginTop: 2,
  },
  listContainer: {
    flex: 1,
  },
  separator: {
    height: 10,
  },
  resultCount: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
    marginBottom: 8,
  },
  emptyBox: {
    paddingTop: 48,
    alignItems: "center",
  },
  emptyText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 15,
  },
  resultCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 16,
    gap: 6,
  },
  resultRef: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  resultText: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 15,
    lineHeight: 24,
  },
});
