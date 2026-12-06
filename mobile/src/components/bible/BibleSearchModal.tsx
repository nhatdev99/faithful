import { ArrowRight, Search, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONT_FAMILY } from "../../constants/theme";
import { searchBible } from "../../services/search-service";
import { CitationMatch, SearchResult } from "../../types";
import { formatBibleReference } from "../../utils/reference-formatter";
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

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: theme.background,
          paddingTop: insets.top + 8,
        }}
      >
        {/* Top bar */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: 18,
            paddingBottom: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 20,
                color: theme.primary,
              }}
            >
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
          <Pressable
            onPress={handleClose}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Đóng tìm kiếm"
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <X size={22} color={theme.textMuted} />
          </Pressable>
        </View>

        {/* Search input */}
        <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: theme.card,
              borderRadius: 14,
              paddingHorizontal: 14,
              minHeight: 50,
              gap: 10,
            }}
          >
            <Search size={19} color={theme.textSubtle} />
            <TextInput
              value={query}
              onChangeText={handleQueryChange}
              placeholder="Giăng 3:16 hoặc từ khóa..."
              placeholderTextColor={theme.textSubtle}
              autoFocus
              returnKeyType="search"
              style={{
                flex: 1,
                fontFamily: FONT_FAMILY.sansMedium,
                fontSize: 15,
                color: theme.text,
                paddingVertical: 10,
              }}
            />
            {searching ? (
              <ActivityIndicator size="small" color={theme.secondary} />
            ) : query.length > 0 ? (
              <Pressable
                onPress={() => handleQueryChange("")}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel="Xóa từ khóa"
              >
                <X size={18} color={theme.textSubtle} />
              </Pressable>
            ) : null}
          </View>
        </View>

        {/* Direct citation shortcut */}
        {citation ? (
          <View style={{ paddingHorizontal: 18, paddingBottom: 12 }}>
            <Pressable
              onPress={() =>
                handleSelect(citation.bookId, citation.chapter, citation.verse)
              }
              style={({ pressed }) => ({
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
                backgroundColor: theme.featuredCard,
                borderRadius: 16,
                paddingHorizontal: 18,
                paddingVertical: 14,
                minHeight: 62,
                opacity: pressed ? 0.88 : 1,
              })}
            >
              <View>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: 11,
                    letterSpacing: 1,
                    textTransform: "uppercase",
                    color: theme.onFeaturedCardAccent,
                  }}
                >
                  Đi thẳng tới đoạn
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.serifBold,
                    fontSize: 17,
                    color: theme.onFeaturedCard,
                    marginTop: 2,
                  }}
                >
                  {citation.reference}
                </Text>
              </View>
              <ArrowRight size={20} color={theme.onFeaturedCard} />
            </Pressable>
          </View>
        ) : null}

        {/* Results */}
        <FlatList
          data={results}
          keyExtractor={(item) => `${item.bookId}-${item.chapter}-${item.verse}`}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            paddingHorizontal: 18,
            paddingBottom: insets.bottom + 28,
            gap: 10,
          }}
          ListHeaderComponent={
            results.length > 0 ? (
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 12,
                  color: theme.textSubtle,
                  marginBottom: 4,
                }}
              >
                {results.length} kết quả phù hợp
              </Text>
            ) : undefined
          }
          ListEmptyComponent={
            !searching && query.trim().length >= 2 && !citation ? (
              <View style={{ paddingTop: 48, alignItems: "center" }}>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansMedium,
                    fontSize: 15,
                    color: theme.textSubtle,
                  }}
                >
                  Không tìm thấy câu Kinh Thánh phù hợp.
                </Text>
              </View>
            ) : undefined
          }
          renderItem={({ item }) => (
            <Pressable
              onPress={() => handleSelect(item.bookId, item.chapter, item.verse)}
              style={({ pressed }) => ({
                backgroundColor: pressed ? theme.surfaceContainer : theme.card,
                borderRadius: 14,
                padding: 16,
                gap: 6,
              })}
            >
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 12,
                  color: theme.secondary,
                  letterSpacing: 0.4,
                }}
              >
                {formatBibleReference(item.bookId, item.chapter, item.verse)}
              </Text>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansRegular,
                  fontSize: 15,
                  lineHeight: 24,
                  color: theme.text,
                }}
              >
                {item.text}
              </Text>
            </Pressable>
          )}
        />
      </View>
    </Modal>
  );
}
