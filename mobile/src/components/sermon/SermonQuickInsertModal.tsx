import {
  ArrowLeft,
  BookOpen,
  ChevronRight,
  ClipboardPaste,
  FileUp,
  ImagePlus,
  LayoutTemplate,
  X,
} from "lucide-react-native";
import React, { useState } from "react";
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  SERMON_TEMPLATES,
  SermonTemplate,
} from "../../constants/sermon-presets";
import { FONT_FAMILY } from "../../constants/theme";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

interface SermonQuickInsertModalProps {
  visible: boolean;
  onClose: () => void;
  onInsertBibleQuote: () => void;
  onSelectTemplate: (template: SermonTemplate) => void;
  onImportFromFile: () => void;
  onPasteFromClipboard: () => void;
  onInsertInlineImage: () => void;
}

/**
 * Ngăn Import & Chèn nhanh cho màn hình Lưu bài giảng:
 * Chèn trích dẫn 1 hoặc nhiều câu Kinh Thánh, chọn mẫu dàn ý, nhập tệp có sẵn,
 * dán sạch từ bộ nhớ tạm hoặc chèn ảnh minh họa.
 */
export function SermonQuickInsertModal({
  visible,
  onClose,
  onInsertBibleQuote,
  onSelectTemplate,
  onImportFromFile,
  onPasteFromClipboard,
  onInsertInlineImage,
}: SermonQuickInsertModalProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();
  const [step, setStep] = useState<"menu" | "templates">("menu");

  const handleClose = () => {
    setStep("menu");
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
        <Pressable style={styles.dismissArea} onPress={handleClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.card,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
            },
          ]}
        >
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
          </View>

          <View
            style={[
              styles.header,
              { borderBottomColor: theme.borderSubtle },
            ]}
          >
            {step === "templates" ? (
              <AppPressable
                onPress={() => setStep("menu")}
                hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                style={styles.backBtn}
              >
                <ArrowLeft size={18} color={theme.primary} />
                <Text style={[styles.backText, { color: theme.primary }]}>
                  Trở lại
                </Text>
              </AppPressable>
            ) : (
              <View style={styles.sideSlot} />
            )}

            <Text style={[styles.title, { color: theme.primary }]}>
              {step === "templates"
                ? "Mẫu bố cục bài giảng"
                : "Chèn & Nhập nhanh"}
            </Text>

            <AppPressable
              onPress={handleClose}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              style={styles.closeBtn}
            >
              <X size={20} color={theme.textMuted} />
            </AppPressable>
          </View>

          {step === "menu" ? (
            <ScrollView contentContainerStyle={styles.menuList}>
              <AppPressable
                onPress={() => {
                  handleClose();
                  onInsertBibleQuote();
                }}
                haptic="selection"
                style={[
                  styles.actionRow,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.secondarySoft },
                  ]}
                >
                  <BookOpen size={20} color={theme.secondary} />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={[styles.actionTitle, { color: theme.primary }]}>
                    Trích dẫn Kinh Thánh (1 hoặc nhiều câu)
                  </Text>
                  <Text
                    style={[styles.actionDesc, { color: theme.textMuted }]}
                  >
                    Chọn 1 câu hoặc cả phân đoạn liên tiếp (vd: Thi Thiên 4:1–4) để chèn nguyên văn.
                  </Text>
                </View>
                <ChevronRight size={17} color={theme.textSubtle} />
              </AppPressable>

              <AppPressable
                onPress={() => setStep("templates")}
                haptic="selection"
                style={[
                  styles.actionRow,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <LayoutTemplate size={20} color={theme.primary} />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={[styles.actionTitle, { color: theme.primary }]}>
                    Chọn mẫu bố cục bài giảng
                  </Text>
                  <Text
                    style={[styles.actionDesc, { color: theme.textMuted }]}
                  >
                    Ghi chép Chúa Nhật, suy ngẫm S.O.A.P, dàn ý 3 luận điểm hoặc giải kinh.
                  </Text>
                </View>
                <ChevronRight size={17} color={theme.textSubtle} />
              </AppPressable>

              <AppPressable
                onPress={() => {
                  handleClose();
                  onImportFromFile();
                }}
                haptic="selection"
                style={[
                  styles.actionRow,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <FileUp size={20} color={theme.primary} />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={[styles.actionTitle, { color: theme.primary }]}>
                    Nhập nhanh từ tệp trên máy
                  </Text>
                  <Text
                    style={[styles.actionDesc, { color: theme.textMuted }]}
                  >
                    Đọc nhanh tệp .txt, .md hoặc .html rồi tự động trình bày đẹp mắt.
                  </Text>
                </View>
                <ChevronRight size={17} color={theme.textSubtle} />
              </AppPressable>

              <AppPressable
                onPress={() => {
                  handleClose();
                  onPasteFromClipboard();
                }}
                haptic="selection"
                style={[
                  styles.actionRow,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <ClipboardPaste size={20} color={theme.primary} />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={[styles.actionTitle, { color: theme.primary }]}>
                    Dán nhanh từ Bộ nhớ tạm
                  </Text>
                  <Text
                    style={[styles.actionDesc, { color: theme.textMuted }]}
                  >
                    Chèn gọn nội dung vừa sao chép từ ghi chú, tin nhắn hoặc bài đọc khác.
                  </Text>
                </View>
                <ChevronRight size={17} color={theme.textSubtle} />
              </AppPressable>

              <AppPressable
                onPress={() => {
                  handleClose();
                  onInsertInlineImage();
                }}
                haptic="selection"
                style={[
                  styles.actionRow,
                  {
                    backgroundColor: theme.surfaceLow,
                    borderColor: theme.borderSubtle,
                  },
                ]}
              >
                <View
                  style={[
                    styles.iconBox,
                    { backgroundColor: theme.surfaceContainer },
                  ]}
                >
                  <ImagePlus size={20} color={theme.primary} />
                </View>
                <View style={styles.actionTextWrap}>
                  <Text style={[styles.actionTitle, { color: theme.primary }]}>
                    Chèn ảnh minh họa trong bài
                  </Text>
                  <Text
                    style={[styles.actionDesc, { color: theme.textMuted }]}
                  >
                    Thêm hình ảnh bảng trình chiếu, sơ đồ hoặc khoảnh khắc nơi Hội Thánh.
                  </Text>
                </View>
                <ChevronRight size={17} color={theme.textSubtle} />
              </AppPressable>
            </ScrollView>
          ) : (
            <ScrollView contentContainerStyle={styles.menuList}>
              {SERMON_TEMPLATES.map((tpl) => (
                <AppPressable
                  key={tpl.id}
                  onPress={() => {
                    handleClose();
                    onSelectTemplate(tpl);
                  }}
                  haptic="selection"
                  style={[
                    styles.templateCard,
                    {
                      backgroundColor: theme.surfaceLow,
                      borderColor: theme.borderSubtle,
                    },
                  ]}
                >
                  <Text style={[styles.templateTitle, { color: theme.primary }]}>
                    {tpl.name}
                  </Text>
                  <Text
                    style={[styles.templateDesc, { color: theme.textMuted }]}
                  >
                    {tpl.description}
                  </Text>
                </AppPressable>
              ))}
            </ScrollView>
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
    maxHeight: "78%",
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
  backText: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
  },
  title: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 17.5,
    flex: 1,
    textAlign: "center",
  },
  closeBtn: {
    minWidth: 64,
    alignItems: "flex-end",
  },
  menuList: {
    padding: 16,
    gap: 10,
  },
  actionRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 16,
    borderWidth: 1,
    padding: 14,
    gap: 12,
  },
  iconBox: {
    width: 42,
    height: 42,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  actionTextWrap: {
    flex: 1,
    gap: 3,
  },
  actionTitle: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 14.5,
  },
  actionDesc: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 12.5,
    lineHeight: 18,
  },
  templateCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 15,
    gap: 5,
  },
  templateTitle: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 16,
  },
  templateDesc: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 13,
    lineHeight: 19,
  },
});
