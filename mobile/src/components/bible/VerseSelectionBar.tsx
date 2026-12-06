import {
  Bookmark,
  Copy,
  Eraser,
  Image as ImageIcon,
  PenLine,
  X,
} from "lucide-react-native";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { BUTTON_PADDING, FONT_FAMILY, HIGHLIGHT_COLOR_LIST } from "../../constants/theme";
import { HighlightColorId } from "../../types";
import { HelpIconButton } from "../ui/HelpIconButton";
import { useTheme } from "../ui/ThemeContext";

interface VerseSelectionBarProps {
  selectedCount: number;
  hasHighlightedSelection: boolean;
  onHighlight: (color: HighlightColorId) => void;
  onClearHighlight: () => void;
  onSaveCollection: () => void;
  onCreateNote: () => void;
  onCopy: () => void;
  onShareImage: () => void;
  onClose: () => void;
}

export function VerseSelectionBar({
  selectedCount,
  hasHighlightedSelection,
  onHighlight,
  onClearHighlight,
  onSaveCollection,
  onCreateNote,
  onCopy,
  onShareImage,
  onClose,
}: VerseSelectionBarProps) {
  const { theme } = useTheme();

  return (
    <View
      style={{
        position: "absolute",
        left: BUTTON_PADDING.selectionBar.margin,
        right: BUTTON_PADDING.selectionBar.margin,
        bottom: BUTTON_PADDING.selectionBar.margin,
        backgroundColor: theme.card,
        borderRadius: BUTTON_PADDING.selectionBar.borderRadius,
        paddingHorizontal: BUTTON_PADDING.selectionBar.paddingHorizontal,
        paddingVertical: BUTTON_PADDING.selectionBar.paddingVertical,
        borderWidth: 1,
        borderColor: theme.border,
        shadowColor: "#1b1d0e",
        shadowOpacity: 0.18,
        shadowRadius: 22,
        shadowOffset: { width: 0, height: 8 },
        elevation: 10,
        gap: BUTTON_PADDING.selectionBar.gap,
      }}
    >
      {/* Top row: count + help + color swatches + close */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 8,
        }}
      >
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          <View
            style={{
              backgroundColor: theme.secondarySoft,
              paddingHorizontal: 12,
              paddingVertical: 6,
              borderRadius: 999,
            }}
          >
            <Text
              maxFontSizeMultiplier={1.2}
              style={{
                fontFamily: FONT_FAMILY.sansBold,
                fontSize: 12,
                color: theme.primary,
              }}
            >
              {selectedCount} câu
            </Text>
          </View>
          <HelpIconButton
            variant="question"
            size={16}
            title="Thao tác với câu đã chọn"
            items={[
              {
                label: "Chấm màu",
                description: "Đánh dấu màu nổi bật cho các câu đang chọn.",
              },
              {
                label: "Lưu",
                description: "Thêm các câu đang chọn vào mục Câu gốc yêu thích.",
              },
              {
                label: "Ghi chú",
                description: "Mở trang viết suy ngẫm gắn liền với câu Kinh Thánh này.",
              },
              {
                label: "Sao chép",
                description: "Chép nội dung và địa chỉ câu để dán vào ứng dụng khác.",
              },
              {
                label: "Chia sẻ",
                description:
                  "Tạo hình ảnh đẹp chứa câu gốc, địa chỉ Kinh Thánh và thời gian chia sẻ.",
              },
            ]}
          />
        </View>

        {/* Highlight swatches */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 10,
            paddingVertical: 2,
          }}
        >
          {HIGHLIGHT_COLOR_LIST.map((colorId) => (
            <Pressable
              key={colorId}
              onPress={() => onHighlight(colorId)}
              hitSlop={{ top: 8, bottom: 8, left: 5, right: 5 }}
              accessibilityRole="button"
              accessibilityLabel={`Đánh dấu màu ${theme.highlights[colorId].label}`}
              style={({ pressed }) => ({
                width: 30,
                height: 30,
                borderRadius: 15,
                backgroundColor: theme.highlights[colorId].swatch,
                borderWidth: 1.5,
                borderColor: theme.border,
                opacity: pressed ? 0.72 : 1,
              })}
            />
          ))}

          {hasHighlightedSelection ? (
            <Pressable
              onPress={onClearHighlight}
              hitSlop={{ top: 6, bottom: 6, left: 5, right: 5 }}
              accessibilityRole="button"
              accessibilityLabel="Gỡ màu đánh dấu"
              style={({ pressed }) => ({
                width: 34,
                height: 34,
                borderRadius: 17,
                backgroundColor: theme.surfaceContainer,
                borderWidth: 1,
                borderColor: theme.borderSubtle,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.72 : 1,
              })}
            >
              <Eraser size={15} color={theme.primary} />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={onClose}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Bỏ chọn"
          style={({ pressed }) => ({
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: pressed ? theme.surfaceContainer : "transparent",
            alignItems: "center",
            justifyContent: "center",
          })}
        >
          <X size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* Bottom row: 4 clean actions with comfortable touch padding */}
      <View style={{ flexDirection: "row", gap: 10 }}>
        {[
          { label: "Lưu", icon: Bookmark, onPress: onSaveCollection, accent: false },
          { label: "Ghi chú", icon: PenLine, onPress: onCreateNote, accent: false },
          { label: "Sao chép", icon: Copy, onPress: onCopy, accent: false },
          { label: "Chia sẻ", icon: ImageIcon, onPress: onShareImage, accent: true },
        ].map((action) => {
          const Icon = action.icon;
          return (
            <Pressable
              key={action.label}
              onPress={action.onPress}
              accessibilityRole="button"
              accessibilityLabel={action.label}
              style={({ pressed }) => ({
                flex: 1,
                ...BUTTON_PADDING.selectionAction,
                backgroundColor: action.accent
                  ? theme.primary
                  : pressed
                    ? theme.surfaceHigh
                    : theme.surfaceLow,
                borderWidth: action.accent ? 0 : 1,
                borderColor: theme.borderSubtle,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.84 : 1,
              })}
            >
              <Icon
                size={18}
                color={action.accent ? theme.onPrimary : theme.primary}
                strokeWidth={2}
              />
              <Text
                numberOfLines={1}
                maxFontSizeMultiplier={1.15}
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 12,
                  color: action.accent ? theme.onPrimary : theme.primary,
                }}
              >
                {action.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
