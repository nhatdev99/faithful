import { useLocalSearchParams, useRouter } from "expo-router";
import { BookOpen, Plus, Trash2, X } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Modal,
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
import { getVerse } from "../services/bible-service";
import {
  createSermon,
  deleteSermon,
  getSermonById,
  updateSermon,
} from "../services/sermon-service";
import { useBibleReaderStore } from "../store/bible-reader-store";
import { VerseReference } from "../types";
import { formatBibleReference } from "../utils/reference-formatter";

export default function SermonEditorScreen() {
  const { theme } = useTheme();
  const { showToast } = useToast();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();

  const bumpDataRevision = useBibleReaderStore((s) => s.bumpDataRevision);
  const goTo = useBibleReaderStore((s) => s.goTo);

  const isEditing = Boolean(params.id);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tagsInput, setTagsInput] = useState("");
  const [content, setContent] = useState("");
  const [verseRefs, setVerseRefs] = useState<VerseReference[]>([]);
  const [previewMode, setPreviewMode] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const [saving, setSaving] = useState(false);

  // Popup xem nhanh nội dung câu Kinh Thánh khi chạm vào thẻ trích dẫn
  const [versePopup, setVersePopup] = useState<{
    ref: VerseReference;
    label: string;
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!params.id) return;
    void (async () => {
      const existing = await getSermonById(params.id!);
      if (!existing) return;
      setTitle(existing.title);
      setDescription(existing.description);
      setContent(existing.content);
      setVerseRefs(existing.verseReferences);
      setTagsInput(existing.tags.join(", "));
    })();
  }, [params.id]);

  const handleAddVerseRef = (bookId: string, chapter: number, verse?: number) => {
    const v = verse ?? 1;
    setVerseRefs((prev) => {
      const exists = prev.some(
        (r) => r.bookId === bookId && r.chapter === chapter && r.verse === v
      );
      if (exists) return prev;
      return [...prev, { bookId, chapter, verse: v }];
    });
  };

  const handleInspectRef = async (ref: VerseReference) => {
    const found = await getVerse(ref.bookId, ref.chapter, ref.verse);
    setVersePopup({
      ref,
      label: formatBibleReference(ref.bookId, ref.chapter, ref.verse),
      text: found?.text ?? "Không tìm thấy nội dung câu này.",
    });
  };

  const handleSave = async () => {
    if (!title.trim()) {
      showToast("Vui lòng nhập tiêu đề bài giảng", "error");
      return;
    }
    if (!content.trim()) {
      showToast("Vui lòng nhập nội dung bài giảng", "error");
      return;
    }

    const tags = tagsInput
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    setSaving(true);
    try {
      if (isEditing && params.id) {
        await updateSermon(params.id, {
          title,
          description,
          content,
          verseReferences: verseRefs,
          tags,
        });
        showToast("Đã cập nhật bài giảng");
      } else {
        await createSermon({
          title,
          description,
          content,
          verseReferences: verseRefs,
          tags,
        });
        showToast("Đã lưu bài giảng");
      }
      bumpDataRevision();
      router.back();
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = () => {
    if (!params.id) return;
    Alert.alert("Xóa bài giảng này?", "Thao tác này không thể hoàn tác.", [
      { text: "Hủy", style: "cancel" },
      {
        text: "Xóa",
        style: "destructive",
        onPress: async () => {
          await deleteSermon(params.id!);
          bumpDataRevision();
          showToast("Đã xóa bài giảng", "info");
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
        title={isEditing ? "Sửa bài giảng" : "Bài giảng mới"}
        onBack={() => router.back()}
        helpVariant="question"
        helpTitle="Soạn bài giảng"
        helpItems={[
          {
            label: "Câu Kinh Thánh đính kèm",
            description:
              "Thêm các câu Kinh Thánh liên quan; chạm trực tiếp vào từng thẻ để đọc ngay nội dung câu mà không cần thoát trang.",
          },
          {
            label: "Chủ đề",
            description:
              "Nhập các chủ đề cách nhau bằng dấu phẩy (vd: Đức tin, Gia đình) để dễ tìm lại sau này.",
          },
        ]}
        right={
          isEditing ? (
            <Pressable
              onPress={handleDelete}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Xóa bài giảng"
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
        <TextInput
          value={title}
          onChangeText={setTitle}
          placeholder="Tiêu đề bài giảng..."
          placeholderTextColor={theme.textSubtle}
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 14,
            fontFamily: FONT_FAMILY.serifBold,
            fontSize: 18,
            color: theme.primary,
          }}
        />

        <TextInput
          value={description}
          onChangeText={setDescription}
          placeholder="Tóm tắt ngắn (không bắt buộc)..."
          placeholderTextColor={theme.textSubtle}
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontFamily: FONT_FAMILY.sansRegular,
            fontSize: 14,
            color: theme.text,
          }}
        />

        {/* Attached Bible References */}
        <View
          style={{
            backgroundColor: theme.surfaceLow,
            borderRadius: 16,
            padding: 14,
            gap: 10,
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
              <BookOpen size={16} color={theme.secondary} />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 13,
                  color: theme.primary,
                }}
              >
                Câu Kinh Thánh liên quan
              </Text>
            </View>
            <Pressable
              onPress={() => setPickerOpen(true)}
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 4,
                backgroundColor: theme.card,
                paddingHorizontal: 10,
                paddingVertical: 6,
                borderRadius: 10,
              }}
            >
              <Plus size={14} color={theme.primary} />
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 12,
                  color: theme.primary,
                }}
              >
                Thêm câu
              </Text>
            </Pressable>
          </View>

          {verseRefs.length > 0 ? (
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {verseRefs.map((ref, idx) => (
                <View
                  key={`${ref.bookId}-${ref.chapter}-${ref.verse}-${idx}`}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: theme.card,
                    borderRadius: 10,
                    paddingLeft: 10,
                    paddingRight: 6,
                    paddingVertical: 6,
                    gap: 6,
                  }}
                >
                  <Pressable onPress={() => void handleInspectRef(ref)}>
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 12,
                        color: theme.secondary,
                      }}
                    >
                      {formatBibleReference(ref.bookId, ref.chapter, ref.verse)}
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={() =>
                      setVerseRefs((prev) => prev.filter((_, i) => i !== idx))
                    }
                    hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                  >
                    <X size={13} color={theme.textSubtle} />
                  </Pressable>
                </View>
              ))}
            </View>
          ) : null}
        </View>

        <TextInput
          value={tagsInput}
          onChangeText={setTagsInput}
          placeholder="Chủ đề (vd: Đức tin, Hy vọng)..."
          placeholderTextColor={theme.textSubtle}
          style={{
            backgroundColor: theme.card,
            borderRadius: 14,
            paddingHorizontal: 16,
            paddingVertical: 12,
            fontFamily: FONT_FAMILY.sansRegular,
            fontSize: 14,
            color: theme.text,
          }}
        />

        <TextFormatToolbar
          previewMode={previewMode}
          onTogglePreview={() => setPreviewMode((p) => !p)}
          onInsert={(snippet) => setContent((prev) => `${prev}${snippet}`)}
        />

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
            placeholder="Nội dung dàn ý và bài giảng..."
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
          label={isEditing ? "Lưu thay đổi" : "Lưu bài giảng"}
          onPress={() => void handleSave()}
          loading={saving}
        />
      </View>

      <BookChapterModal
        visible={pickerOpen}
        onClose={() => setPickerOpen(false)}
        currentBookId="gi"
        currentChapter={3}
        selectVerse
        onSelect={handleAddVerseRef}
      />

      {/* Instant Offline Scripture Popup */}
      <Modal
        visible={Boolean(versePopup)}
        transparent
        animationType="fade"
        onRequestClose={() => setVersePopup(null)}
      >
        <Pressable
          onPress={() => setVersePopup(null)}
          style={{
            flex: 1,
            backgroundColor: theme.scrim,
            justifyContent: "center",
            alignItems: "center",
            padding: 24,
          }}
        >
          <Pressable
            onPress={(e) => e.stopPropagation()}
            style={{
              width: "100%",
              maxWidth: 400,
              backgroundColor: theme.card,
              borderRadius: 20,
              padding: 22,
              gap: 14,
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansBold,
                fontSize: 13,
                color: theme.secondary,
              }}
            >
              {versePopup?.label}
            </Text>
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifItalic,
                fontSize: 18,
                lineHeight: 29,
                color: theme.primary,
              }}
            >
              “{versePopup?.text}”
            </Text>
            <View style={{ flexDirection: "row", gap: 10, marginTop: 4 }}>
              <AppButton
                label="Đóng"
                variant="soft"
                size="sm"
                onPress={() => setVersePopup(null)}
                style={{ flex: 1 }}
              />
              <AppButton
                label="Mở chương"
                size="sm"
                onPress={async () => {
                  if (!versePopup) return;
                  const target = versePopup.ref;
                  setVersePopup(null);
                  await goTo(target.bookId, target.chapter, target.verse);
                  router.navigate("/(tabs)/bible");
                }}
                style={{ flex: 1 }}
              />
            </View>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
  );
}
