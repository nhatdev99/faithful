import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  Heading1,
  Heading2,
  Heading3,
  Highlighter,
  Image as ImageIcon,
  Italic,
  List,
  ListChecks,
  ListOrdered,
  Palette,
  Plus,
  Quote,
  Redo2,
  Strikethrough,
  Underline,
  Undo2,
} from "lucide-react-native";
import React, { useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import type {
  EnrichedTextInputInstance,
  OnChangeStateEvent,
} from "react-native-enriched-html";
import {
  EDITOR_HIGHLIGHT_COLORS,
  EDITOR_TEXT_COLORS,
} from "../../constants/sermon-presets";
import { FONT_FAMILY } from "../../constants/theme";
import { AppPressable } from "../ui/AppPressable";
import { useTheme } from "../ui/ThemeContext";

interface SermonFixedToolbarProps {
  onRunCommand: (fn: (instance: EnrichedTextInputInstance) => void) => void;
  activeState: OnChangeStateEvent | null;
  canUndo: boolean;
  canRedo: boolean;
  keyboardVisible: boolean;
  bottomInset: number;
  onUndo: () => void;
  onRedo: () => void;
  onOpenQuickInsert: () => void;
  onInsertInlineImage: () => void;
  onDismissKeyboard: () => void;
}

type ColorPanelMode = "none" | "text" | "highlight";

/**
 * Thanh công cụ định dạng WYSIWYG cố định (Fixed Bar):
 * luôn bám sát phía trên bàn phím khi soạn bài và neo gọn ở đáy màn hình khi thu bàn phím.
 */
export function SermonFixedToolbar({
  onRunCommand,
  activeState,
  canUndo,
  canRedo,
  keyboardVisible,
  bottomInset,
  onUndo,
  onRedo,
  onOpenQuickInsert,
  onInsertInlineImage,
  onDismissKeyboard,
}: SermonFixedToolbarProps) {
  const { theme } = useTheme();
  const [colorPanel, setColorPanel] = useState<ColorPanelMode>("none");

  const exec = (fn: (instance: EnrichedTextInputInstance) => void) => {
    onRunCommand(fn);
  };

  const renderBtn = (opts: {
    key: string;
    label: string;
    active?: boolean;
    disabled?: boolean;
    onPress: () => void;
    icon: React.ReactNode;
  }) => {
    const bg = opts.active ? theme.primary : "transparent";
    return (
      <AppPressable
        key={opts.key}
        onPress={opts.onPress}
        disabled={opts.disabled}
        haptic="selection"
        accessibilityRole="button"
        accessibilityLabel={opts.label}
        accessibilityState={{ selected: Boolean(opts.active), disabled: Boolean(opts.disabled) }}
        style={[
          styles.iconBtn,
          {
            backgroundColor: bg,
            opacity: opts.disabled ? 0.35 : 1,
          },
        ]}
      >
        {opts.icon}
      </AppPressable>
    );
  };

  const iconColor = (active?: boolean) =>
    active ? theme.onPrimary : theme.primary;

  const currentAlignment = activeState?.alignment ?? "left";
  const currentFg = activeState?.customStyle?.foregroundColor ?? "";
  const currentBg = activeState?.customStyle?.backgroundColor ?? "";

  return (
    <View
      style={[
        styles.outer,
        {
          backgroundColor: theme.card,
          borderTopColor: theme.borderSubtle,
          paddingBottom: keyboardVisible ? 6 : Math.max(bottomInset, 10),
        },
      ]}
    >
      {/* Dải chọn màu chữ hoặc tô sáng (mở ngay phía trên Fixed Bar, không ẩn bàn phím) */}
      {colorPanel !== "none" ? (
        <View
          style={[
            styles.colorTray,
            {
              backgroundColor: theme.surfaceLow,
              borderBottomColor: theme.borderSubtle,
            },
          ]}
        >
          <Text style={[styles.colorTrayLabel, { color: theme.textMuted }]}>
            {colorPanel === "text" ? "Màu chữ" : "Tô sáng"}
          </Text>
          <ScrollView
            horizontal
            keyboardShouldPersistTaps="always"
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.colorSwatches}
          >
            {(colorPanel === "text"
              ? EDITOR_TEXT_COLORS
              : EDITOR_HIGHLIGHT_COLORS
            ).map((swatch) => {
              const isSelected =
                colorPanel === "text"
                  ? (swatch.value ?? "").toLowerCase() === currentFg.toLowerCase()
                  : (swatch.value ?? "").toLowerCase() === currentBg.toLowerCase();
              return (
                <AppPressable
                  key={swatch.id}
                  onPress={() => {
                    exec((inst) => {
                      if (colorPanel === "text") {
                        inst.setStyle({ foregroundColor: swatch.value });
                      } else {
                        inst.setStyle({ backgroundColor: swatch.value });
                      }
                    });
                    setColorPanel("none");
                  }}
                  haptic="selection"
                  accessibilityRole="button"
                  accessibilityLabel={swatch.label}
                  style={[
                    styles.swatchPill,
                    {
                      backgroundColor: theme.card,
                      borderColor: isSelected
                        ? theme.secondary
                        : theme.borderSubtle,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.swatchDot,
                      {
                        backgroundColor:
                          swatch.value === null
                            ? colorPanel === "text"
                              ? theme.text
                              : "transparent"
                            : swatch.preview,
                        borderColor: theme.border,
                      },
                    ]}
                  />
                  <Text style={[styles.swatchText, { color: theme.text }]}>
                    {swatch.label}
                  </Text>
                </AppPressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}

      <View style={styles.barRow}>
        {/* Nút cố định trái: + Chèn nhanh */}
        <AppPressable
          onPress={onOpenQuickInsert}
          haptic="light"
          accessibilityRole="button"
          accessibilityLabel="Chèn nhanh câu Kinh Thánh, mẫu bài hoặc nhập tệp"
          style={[styles.insertPill, { backgroundColor: theme.primary }]}
        >
          <Plus size={15} color={theme.onPrimary} strokeWidth={2.5} />
          <Text style={[styles.insertPillText, { color: theme.onPrimary }]}>
            Chèn
          </Text>
        </AppPressable>

        <View
          style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
        />

        {/* Dải công cụ định dạng cuộn ngang mượt */}
        <ScrollView
          horizontal
          keyboardShouldPersistTaps="always"
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.toolsScroll}
        >
          {renderBtn({
            key: "undo",
            label: "Hoàn tác",
            disabled: !canUndo,
            onPress: onUndo,
            icon: <Undo2 size={17} color={theme.primary} />,
          })}
          {renderBtn({
            key: "redo",
            label: "Làm lại",
            disabled: !canRedo,
            onPress: onRedo,
            icon: <Redo2 size={17} color={theme.primary} />,
          })}

          <View
            style={[styles.miniDivider, { backgroundColor: theme.borderSubtle }]}
          />

          {renderBtn({
            key: "h1",
            label: "Tiêu đề lớn",
            active: activeState?.h1.isActive,
            onPress: () => exec((i) => i.toggleH1()),
            icon: <Heading1 size={18} color={iconColor(activeState?.h1.isActive)} />,
          })}
          {renderBtn({
            key: "h2",
            label: "Tiêu đề mục",
            active: activeState?.h2.isActive,
            onPress: () => exec((i) => i.toggleH2()),
            icon: <Heading2 size={18} color={iconColor(activeState?.h2.isActive)} />,
          })}
          {renderBtn({
            key: "h3",
            label: "Tiêu đề phụ",
            active: activeState?.h3.isActive,
            onPress: () => exec((i) => i.toggleH3()),
            icon: <Heading3 size={18} color={iconColor(activeState?.h3.isActive)} />,
          })}

          <View
            style={[styles.miniDivider, { backgroundColor: theme.borderSubtle }]}
          />

          {renderBtn({
            key: "bold",
            label: "Chữ đậm",
            active: activeState?.bold.isActive,
            disabled: activeState?.bold.isBlocking,
            onPress: () => exec((i) => i.toggleBold()),
            icon: <Bold size={17} color={iconColor(activeState?.bold.isActive)} />,
          })}
          {renderBtn({
            key: "italic",
            label: "Chữ nghiêng",
            active: activeState?.italic.isActive,
            disabled: activeState?.italic.isBlocking,
            onPress: () => exec((i) => i.toggleItalic()),
            icon: <Italic size={17} color={iconColor(activeState?.italic.isActive)} />,
          })}
          {renderBtn({
            key: "underline",
            label: "Gạch chân",
            active: activeState?.underline.isActive,
            disabled: activeState?.underline.isBlocking,
            onPress: () => exec((i) => i.toggleUnderline()),
            icon: <Underline size={17} color={iconColor(activeState?.underline.isActive)} />,
          })}
          {renderBtn({
            key: "strike",
            label: "Gạch ngang",
            active: activeState?.strikeThrough.isActive,
            disabled: activeState?.strikeThrough.isBlocking,
            onPress: () => exec((i) => i.toggleStrikeThrough()),
            icon: (
              <Strikethrough
                size={17}
                color={iconColor(activeState?.strikeThrough.isActive)}
              />
            ),
          })}

          {renderBtn({
            key: "textColor",
            label: "Màu chữ",
            active: colorPanel === "text" || Boolean(currentFg),
            onPress: () =>
              setColorPanel((prev) => (prev === "text" ? "none" : "text")),
            icon: (
              <Palette
                size={17}
                color={iconColor(colorPanel === "text" || Boolean(currentFg))}
              />
            ),
          })}
          {renderBtn({
            key: "highlight",
            label: "Tô sáng",
            active: colorPanel === "highlight" || Boolean(currentBg),
            onPress: () =>
              setColorPanel((prev) =>
                prev === "highlight" ? "none" : "highlight"
              ),
            icon: (
              <Highlighter
                size={17}
                color={iconColor(
                  colorPanel === "highlight" || Boolean(currentBg)
                )}
              />
            ),
          })}

          <View
            style={[styles.miniDivider, { backgroundColor: theme.borderSubtle }]}
          />

          {renderBtn({
            key: "quote",
            label: "Khung trích dẫn",
            active: activeState?.blockQuote.isActive,
            onPress: () => exec((i) => i.toggleBlockQuote()),
            icon: (
              <Quote size={17} color={iconColor(activeState?.blockQuote.isActive)} />
            ),
          })}
          {renderBtn({
            key: "ul",
            label: "Danh sách dấu chấm",
            active: activeState?.unorderedList.isActive,
            onPress: () => exec((i) => i.toggleUnorderedList()),
            icon: (
              <List
                size={18}
                color={iconColor(activeState?.unorderedList.isActive)}
              />
            ),
          })}
          {renderBtn({
            key: "ol",
            label: "Danh sách đánh số",
            active: activeState?.orderedList.isActive,
            onPress: () => exec((i) => i.toggleOrderedList()),
            icon: (
              <ListOrdered
                size={18}
                color={iconColor(activeState?.orderedList.isActive)}
              />
            ),
          })}
          {renderBtn({
            key: "checkbox",
            label: "Danh sách việc ứng dụng",
            active: activeState?.checkboxList.isActive,
            onPress: () => exec((i) => i.toggleCheckboxList(false)),
            icon: (
              <ListChecks
                size={18}
                color={iconColor(activeState?.checkboxList.isActive)}
              />
            ),
          })}

          <View
            style={[styles.miniDivider, { backgroundColor: theme.borderSubtle }]}
          />

          {renderBtn({
            key: "alignLeft",
            label: "Căn trái",
            active: currentAlignment === "left",
            onPress: () => exec((i) => i.setTextAlignment("left")),
            icon: (
              <AlignLeft
                size={17}
                color={iconColor(currentAlignment === "left")}
              />
            ),
          })}
          {renderBtn({
            key: "alignCenter",
            label: "Căn giữa",
            active: currentAlignment === "center",
            onPress: () => exec((i) => i.setTextAlignment("center")),
            icon: (
              <AlignCenter
                size={17}
                color={iconColor(currentAlignment === "center")}
              />
            ),
          })}
          {renderBtn({
            key: "alignRight",
            label: "Căn phải",
            active: currentAlignment === "right",
            onPress: () => exec((i) => i.setTextAlignment("right")),
            icon: (
              <AlignRight
                size={17}
                color={iconColor(currentAlignment === "right")}
              />
            ),
          })}

          <View
            style={[styles.miniDivider, { backgroundColor: theme.borderSubtle }]}
          />

          {renderBtn({
            key: "inlineImage",
            label: "Chèn ảnh minh họa",
            onPress: onInsertInlineImage,
            icon: <ImageIcon size={17} color={theme.primary} />,
          })}
        </ScrollView>

        {keyboardVisible ? (
          <>
            <View
              style={[styles.divider, { backgroundColor: theme.borderSubtle }]}
            />
            <AppPressable
              onPress={onDismissKeyboard}
              haptic="selection"
              accessibilityRole="button"
              accessibilityLabel="Ẩn bàn phím"
              style={styles.dismissBtn}
            >
              <ChevronDown size={19} color={theme.textMuted} />
            </AppPressable>
          </>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  outer: {
    borderTopWidth: 1,
  },
  colorTray: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderBottomWidth: 1,
    gap: 10,
  },
  colorTrayLabel: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 11.5,
  },
  colorSwatches: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  swatchPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
  },
  swatchDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    borderWidth: 1,
  },
  swatchText: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 12,
  },
  barRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingTop: 7,
    gap: 6,
  },
  insertPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 11,
    height: 36,
    borderRadius: 10,
  },
  insertPillText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12.5,
  },
  divider: {
    width: 1,
    height: 22,
  },
  miniDivider: {
    width: 1,
    height: 18,
    marginHorizontal: 3,
  },
  toolsScroll: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    paddingRight: 8,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  dismissBtn: {
    width: 34,
    height: 36,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
});
