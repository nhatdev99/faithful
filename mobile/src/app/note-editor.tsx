import { useLocalSearchParams, useRouter } from "expo-router";
import { BookOpen, ChevronDown, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BookChapterModal } from "../components/bible/BookChapterModal";
import { TextFormatToolbar } from "../components/study/TextFormatToolbar";
import { AppButton } from "../components/ui/AppButton";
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
  const bumpDataRevision = useBibleReaderStore((s) => s.bumpDataRevision);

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
      bumpDataRevision();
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
          bumpDataRevision();
          showToast("Đã xóa ghi chú", "info");
          router.back();
        },
      },
    ]);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      style={{ flex: 1, backgroundColor: theme.background }}
    >
      <ScreenHeader
        title={isEditing ? "Sửa ghi chú" : "Ghi chú mới"}
        onBack={() => router.back()}
        right={
          isEditing ? (
            <Pressable
              onPress={handleDelete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Xóa ghi chú"
              style={{ padding: 6 }}
            >
              <Trash2 size={19} color={theme.destructive} />
            </Pressable>
          ) : null
        }
      />

      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingHorizontal: 20,
          paddingBottom: 28,
          gap: 14,
        }}
      >
        {/* Visual Bible Reference Selector */}
        <Pressable
          onPress={() => setPickerOpen(true)}
          accessibilityRole="button"
          accessibilityLabel="Chọn câu Kinh Thánh gắn với ghi chú"
          style={({ pressed }) => ({
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            backgroundColor: pressed ? theme.surfaceHigh : theme.card,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 14,
          })}
        >
          <View style={{ flexDirection: "row", alignItems: "center", gap: 10 }}>
            <BookOpen size={18} color={theme.secondary} />
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 16,
                color: theme.primary,
              }}
            >
              {formatBibleReference(bookId, chapter, verse)}
            </Text>
          </View>
          <ChevronDown size={18} color={theme.textSubtle} />
        </Pressable>

        {/* Title */}
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Tiêu đề ghi chú..."
          placeholderTextColor={theme.textSubtle}
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontFamily: FONT_FAMILY.serifBold,
            fontSize: 17,
            color: theme.primary,
          }}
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
            style={{
              backgroundColor: theme.card,
              borderRadius: 16,
              padding: 18,
              minHeight: 240,
            }}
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
            style={{
              backgroundColor: theme.card,
              borderRadius: 16,
              padding: 16,
              minHeight: 260,
              fontFamily: FONT_FAMILY.sansRegular,
              fontSize: 15,
              lineHeight: 24,
              color: theme.text,
            }}
          />
        )}
      </ScrollView>

      {/* Bottom Save Bar */}
      <View
        style={{
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: Math.max(insets.bottom, 16),
          backgroundColor: theme.card,
          borderTopWidth: 1,
          borderTopColor: theme.borderSubtle,
        }}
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
