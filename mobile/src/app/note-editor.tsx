import { useLocalSearchParams, useRouter } from "expo-router";
import { BookOpen, ChevronDown, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookChapterModal } from "../components/bible/BookChapterModal";
import { TextFormatToolbar } from "../components/study/TextFormatToolbar";
import { AppButton } from "../components/ui/AppButton";
import { AppPressable } from "../components/ui/AppPressable";
import { FormattedText } from "../components/ui/FormattedText";
import { ScreenHeader } from "../components/ui/ScreenHeader";
import { useTheme } from "../components/ui/ThemeContext";
import { useToast } from "../components/ui/ToastContext";
import { FONT_FAMILY } from "../constants/theme";
import {
  createNote,
  deleteNote,
  getNoteById,
  updateNote,
} from "../services/note-service";
import { useBibleReaderStore } from "../store/bible-reader-store";
import { formatBibleReference } from "../utils/reference-formatter";

export default function NoteEditorScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{
    id?: string;
    bookId?: string;
    chapter?: string;
    verse?: string;
    prefillTitle?: string;
    prefillContent?: string;
  }>();

  const currentPosition = useBibleReaderStore((s) => s.currentPosition);
  const bumpDomain = useBibleReaderStore((s) => s.bumpDomain);

  const isEditing = Boolean(params.id);
  const [bookId, setBookId] = useState(
    params.bookId || currentPosition.bookId || "sa"
  );
  const [chapter, setChapter] = useState(
    Number(params.chapter) || currentPosition.chapter || 1
  );
  const [verse, setVerse] = useState(
    Number(params.verse) || currentPosition.verse || 1
  );
  const [title, setTitle] = useState(params.prefillTitle || "");
  const [content, setContent] = useState(params.prefillContent || "");
  const [previewMode, setPreviewMode] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!params.id) return;
    void (async () => {
      const existing = await getNoteById(params.id!);
      if (!existing) return;
      setBookId(existing.bookId);
      setChapter(existing.chapter);
      setVerse(existing.verse);
      setTitle(existing.title);
      setContent(existing.content);
    })();
  }, [params.id]);

  const handleSave = async () => {
    if (!content.trim()) {
      showToast("Vui lòng nhập nội dung ghi chú", "error");
      return;
    }

    setSaving(true);
    try {
      const safeTitle =
        title.trim() || formatBibleReference(bookId, chapter, verse);
      if (isEditing && params.id) {
        await updateNote(params.id, {
          bookId,
          chapter,
          verse,
          title: safeTitle,
          content,
        });
        showToast("Đã cập nhật ghi chú");
      } else {
        await createNote({
          bookId,
          chapter,
          verse,
          title: safeTitle,
          content,
        });
        showToast("Đã lưu ghi chú");
      }
      // Chỉ bump miền notes — KHÔNG kích hoạt reload trình đọc Kinh Thánh!
      bumpDomain("notes");
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!params.id) return;
    Alert.alert("Xóa ghi chú này?", "Thao tác này không thể hoàn tác.", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          await deleteNote(params.id!);
          bumpDomain("notes");
          showToast("Đã xóa ghi chú", "info");
          router.back();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={[styles.screen, { backgroundColor: theme.background }]}
    >
      <ScreenHeader
        title={isEditing ? "Sửa ghi chú" : "Ghi chú mới"}
        presentation="modal"
        showDivider
        onBack={() => router.back()}
        right={
          isEditing ? (
            <AppPressable
              onPress={handleDelete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Xóa ghi chú"
              style={styles.deleteBtn}
            >
              <Trash2 size={19} color={theme.destructive} />
            </AppPressable>
          ) : null
        }
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.scrollContent}
      >
        {/* Visual Bible Reference Selector */}
        <AppPressable
          onPress={() => setPickerOpen(true)}
          haptic="selection"
          accessibilityRole="button"
          accessibilityLabel="Chọn câu Kinh Thánh gắn với ghi chú"
          style={[
            styles.refSelector,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
            },
          ]}
        >
          <View style={styles.refSelectorLeft}>
            <BookOpen size={18} color={theme.secondary} />
            <Text style={[styles.refSelectorText, { color: theme.primary }]}>
              {formatBibleReference(bookId, chapter, verse)}
            </Text>
          </View>
          <ChevronDown size={18} color={theme.textSubtle} />
        </AppPressable>

        {/* Title */}
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Tiêu đề ghi chú..."
          placeholderTextColor={theme.textSubtle}
          style={[
            styles.titleInput,
            {
              backgroundColor: theme.card,
              borderColor: theme.borderSubtle,
              color: theme.primary,
            },
          ]}
        />

        {/* Format Toolbar */}
        <TextFormatToolbar
          previewMode={previewMode}
          onTogglePreview={() => setPreviewMode((p) => !p)}
          onInsert={(snippet) => setContent((prev) => `${prev}${snippet}`)}
        />

        {/* Content Input or Preview */}
        {previewMode ? (
          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <FormattedText content={content || "Chưa có nội dung."} />
          </View>
        ) : (
          <TextInput
            value={content}
            onChangeText={setContent}
            placeholder="Viết điều bạn suy ngẫm..."
            placeholderTextColor={theme.textSubtle}
            multiline
            textAlignVertical="top"
            style={[
              styles.contentInput,
              {
                backgroundColor: theme.card,
                borderColor: theme.borderSubtle,
                color: theme.text,
              },
            ]}
          />
        )}
      </ScrollView>

      {/* Bottom Save Bar */}
      <View
        style={[
          styles.bottomBar,
          {
            paddingBottom: Math.max(insets.bottom, 16),
            backgroundColor: theme.card,
            borderTopColor: theme.borderSubtle,
          },
        ]}
      >
        <AppButton
          label={isEditing ? "Lưu thay đổi" : "Lưu ghi chú"}
          onPress={() => void handleSave()}
          loading={saving}
        />
      </View>

      <BookChapterModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        currentBookId={bookId}
        currentChapter={chapter}
        currentVerse={verse}
        selectVerse
        onSelect={(bId, ch, v) => {
          setBookId(bId);
          setChapter(ch);
          setVerse(v ?? 1);
        }}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  deleteBtn: {
    padding: 6,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 28,
    gap: 14,
  },
  refSelector: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  refSelectorLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  refSelectorText: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 16,
  },
  titleInput: {
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17,
  },
  previewBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 18,
    minHeight: 240,
  },
  contentInput: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    minHeight: 260,
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 15,
    lineHeight: 24,
  },
  bottomBar: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
});
