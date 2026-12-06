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
import { FONT_FAMILY, HIGHLIGHT_COLOR_LIST } from "../../constants/theme";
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
        left: 14,
        right: 14,
        bottom: 14,
        backgroundColor: theme.card,
        borderRadius: 20,
        paddingHorizontal: 14,
        paddingVertical: 12,
        borderWidth: 1,
        borderColor: theme.border,
        shadowColor: "#1b1d0e",
        shadowOpacity: 0.16,
        shadowRadius: 20,
        shadowOffset: { width: 0, height: 8 },
        elevation: 10,
        gap: 12,
      }}
    >
      {/* Top row: count + color swatches + help + close */}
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
              paddingHorizontal: 10,
              paddingVertical: 4,
              borderRadius: 999,
            }}
          >
            <Text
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
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          {HIGHLIGHT_COLOR_LIST.map((colorId) => (
            <Pressable
              key={colorId}
              onPress={() => onHighlight(colorId)}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel={`Đánh dấu màu ${theme.highlights[colorId].label}`}
              style={({ pressed }) => ({
                width: 26,
                height: 26,
                borderRadius: 13,
                backgroundColor: theme.highlights[colorId].swatch,
                borderWidth: 1.5,
                borderColor: theme.border,
                opacity: pressed ? 0.7 : 1,
              })}
            />
          ))}

          {hasHighlightedSelection ? (
            <Pressable
              onPress={onClearHighlight}
              hitSlop={{ top: 8, bottom: 8, left: 4, right: 4 }}
              accessibilityRole="button"
              accessibilityLabel="Gỡ màu đánh dấu"
              style={({ pressed }) => ({
                width: 28,
                height: 28,
                borderRadius: 14,
                backgroundColor: theme.surfaceContainer,
                alignItems: "center",
                justifyContent: "center",
                opacity: pressed ? 0.7 : 1,
              })}
            >
              <Eraser size={14} color={theme.textMuted} />
            </Pressable>
          ) : null}
        </View>

        <Pressable
          onPress={onClose}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          accessibilityRole="button"
          accessibilityLabel="Bỏ chọn"
          style={{
            width: 32,
            height: 32,
            borderRadius: 16,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <X size={18} color={theme.textMuted} />
        </Pressable>
      </View>

      {/* Bottom row: 4 clean actions */}
      <View style={{ flexDirection: "row", gap: 8 }}>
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
                minHeight: 44,
                borderRadius: 12,
                backgroundColor: action.accent
                  ? theme.primary
                  : theme.surfaceLow,
                alignItems: "center",
                justifyContent: "center",
                gap: 4,
                paddingVertical: 6,
                opacity: pressed ? 0.8 : 1,
              })}
            >
              <Icon
                size={17}
                color={action.accent ? theme.onPrimary : theme.primary}
                strokeWidth={2}
              />
              <Text
                numberOfLines={1}
                style={{
                  fontFamily: FONT_FAMILY.sansSemiBold,
                  fontSize: 11,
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
