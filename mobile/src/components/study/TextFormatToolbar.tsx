import { Bold, Eye, Heading2, Italic, List, PenLine, Quote } from "lucide-react-native";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { HelpIconButton } from "../ui/HelpIconButton";
import { useTheme } from "../ui/ThemeContext";

interface TextFormatToolbarProps {
  previewMode: boolean;
  onTogglePreview: () => void;
  onInsert: (snippet: string) => void;
}

/**
 * Thanh công cụ định dạng văn bản gọn gàng, dùng từ ngữ đời thường (không dùng thuật ngữ chuyên ngành).
 */
export function TextFormatToolbar({
  previewMode,
  onTogglePreview,
  onInsert,
}: TextFormatToolbarProps) {
  const { theme } = useTheme();

  const tools = [
    { icon: Heading2, label: "Tiêu đề", snippet: "\n## " },
    { icon: Bold, label: "Chữ đậm", snippet: "**chữ đậm**" },
    { icon: Italic, label: "Chữ nghiêng", snippet: "*chữ nghiêng*" },
    { icon: Quote, label: "Trích dẫn", snippet: "\n> " },
    { icon: List, label: "Gạch đầu dòng", snippet: "\n- " },
  ];

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        backgroundColor: theme.surfaceContainer,
        borderRadius: 12,
        paddingHorizontal: 8,
        paddingVertical: 6,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 4 }}>
        {!previewMode
          ? tools.map((tool) => {
              const Icon = tool.icon;
              return (
                <Pressable
                  key={tool.label}
                  onPress={() => onInsert(tool.snippet)}
                  accessibilityRole="button"
                  accessibilityLabel={tool.label}
                  style={({ pressed }) => ({
                    width: 36,
                    height: 36,
                    borderRadius: 8,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: pressed ? theme.surfaceHighest : "transparent",
                  })}
                >
                  <Icon size={17} color={theme.primary} strokeWidth={2} />
                </Pressable>
              );
            })
          : null}

        <HelpIconButton
          variant="question"
          size={16}
          title="Trình bày chữ"
          items={[
            { label: "Tiêu đề", description: "Thêm dòng tiêu đề lớn cho đoạn viết." },
            { label: "Chữ đậm", description: "Làm nổi bật từ hoặc cụm từ quan trọng." },
            { label: "Chữ nghiêng", description: "Tạo chữ nghiêng cho lời nhấn mạnh." },
            { label: "Trích dẫn", description: "Đặt một câu trong khung trích dẫn có vạch vàng." },
            { label: "Danh sách", description: "Thêm từng ý gạch đầu dòng rõ ràng." },
          ]}
        />
      </View>

      <Pressable
        onPress={onTogglePreview}
        accessibilityRole="button"
        accessibilityLabel={previewMode ? "Quay lại viết" : "Xem trình bày"}
        style={({ pressed }) => ({
          flexDirection: "row",
          alignItems: "center",
          gap: 6,
          paddingHorizontal: 10,
          paddingVertical: 6,
          borderRadius: 8,
          backgroundColor: previewMode ? theme.primary : theme.card,
          opacity: pressed ? 0.85 : 1,
        })}
      >
        {previewMode ? (
          <PenLine size={14} color={theme.onPrimary} />
        ) : (
          <Eye size={14} color={theme.primary} />
        )}
        <Text
          style={{
            fontFamily: FONT_FAMILY.sansSemiBold,
            fontSize: 12,
            color: previewMode ? theme.onPrimary : theme.primary,
          }}
        >
          {previewMode ? "Sửa" : "Xem trước"}
        </Text>
      </Pressable>
    </View>
  );
}
