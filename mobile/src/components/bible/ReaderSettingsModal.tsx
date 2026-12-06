import { Minus, Plus, X } from "lucide-react-native";
import React from "react";
import { Modal, Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FONT_FAMILY,
  THEME_MODE_LIST,
  THEME_PALETTES,
} from "../../constants/theme";
import { useSettingsStore } from "../../store/settings-store";
import { ReadingLayoutMode } from "../../types";
import { useTheme } from "../ui/ThemeContext";

interface ReaderSettingsModalProps {
  visible: boolean;
  onClose: () => void;
}

const LINE_HEIGHT_OPTIONS = [
  { value: 1.55, label: "Gọn" },
  { value: 1.7, label: "Vừa" },
  { value: 1.9, label: "Thoáng" },
] as const;

const READING_LAYOUT_OPTIONS: { value: ReadingLayoutMode; label: string }[] = [
  { value: "continuous", label: "Liền mạch" },
  { value: "verse", label: "Từng câu" },
];

export function ReaderSettingsModal({
  visible,
  onClose,
}: ReaderSettingsModalProps) {
  const { theme, mode, setThemeMode } = useTheme();
  const insets = useSafeAreaInsets();
  const fontSize = useSettingsStore((s) => s.fontSize);
  const lineHeightMultiplier = useSettingsStore((s) => s.lineHeightMultiplier);
  const readingLayout = useSettingsStore((s) => s.readingLayout);
  const setFontSize = useSettingsStore((s) => s.setFontSize);
  const setLineHeightMultiplier = useSettingsStore(
    (s) => s.setLineHeightMultiplier
  );
  const setReadingLayout = useSettingsStore((s) => s.setReadingLayout);

  const previewLineHeight = Math.ceil(fontSize * lineHeightMultiplier);
  const previewVerseNumSize = Math.max(11, Math.round(fontSize * 0.65));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: theme.scrim,
          justifyContent: "flex-end",
        }}
      >
        <Pressable style={{ flex: 1 }} onPress={onClose} />
        <View
          style={{
            backgroundColor: theme.card,
            borderTopLeftRadius: 24,
            borderTopRightRadius: 24,
            paddingHorizontal: 20,
            paddingTop: 12,
            paddingBottom: insets.bottom + 24,
            gap: 18,
          }}
        >
          {/* Handle */}
          <View style={{ alignItems: "center" }}>
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 2,
                backgroundColor: theme.border,
              }}
            />
          </View>

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.serifBold,
                fontSize: 18,
                color: theme.primary,
              }}
            >
              Hiển thị chữ đọc
            </Text>
            <Pressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <X size={20} color={theme.textMuted} />
            </Pressable>
          </View>

          {/* Live 2-verse sample preview */}
          <View
            style={{
              backgroundColor: theme.background,
              borderRadius: 14,
              padding: 16,
              borderWidth: 1,
              borderColor: theme.borderSubtle,
              gap: readingLayout === "verse" ? 8 : 0,
            }}
          >
            {readingLayout === "continuous" ? (
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansRegular,
                  fontSize,
                  lineHeight: previewLineHeight,
                  color: theme.text,
                }}
              >
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: previewVerseNumSize,
                    color: theme.secondary,
                  }}
                >
                  1{" "}
                </Text>
                Đức Giê-hô-va là Đấng chăn giữ tôi; tôi sẽ chẳng thiếu thốn gì.{" "}
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: previewVerseNumSize,
                    color: theme.secondary,
                  }}
                >
                  2{" "}
                </Text>
                Ngài khiến tôi an nghỉ nơi đồng cỏ xanh tươi, dẫn tôi đến mé
                nước bình tịnh.
              </Text>
            ) : (
              <>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansRegular,
                    fontSize,
                    lineHeight: previewLineHeight,
                    color: theme.text,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansBold,
                      fontSize: previewVerseNumSize,
                      color: theme.secondary,
                    }}
                  >
                    1{" "}
                  </Text>
                  Đức Giê-hô-va là Đấng chăn giữ tôi; tôi sẽ chẳng thiếu thốn gì.
                </Text>
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansRegular,
                    fontSize,
                    lineHeight: previewLineHeight,
                    color: theme.text,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: FONT_FAMILY.sansBold,
                      fontSize: previewVerseNumSize,
                      color: theme.secondary,
                    }}
                  >
                    2{" "}
                  </Text>
                  Ngài khiến tôi an nghỉ nơi đồng cỏ xanh tươi, dẫn tôi đến mé
                  nước bình tịnh.
                </Text>
              </>
            )}
          </View>

          {/* Theme mode */}
          <View style={{ gap: 10 }}>
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 13,
                color: theme.textMuted,
              }}
            >
              Màu nền
            </Text>
            <View style={{ flexDirection: "row", gap: 10 }}>
              {THEME_MODE_LIST.map((m) => {
                const palette = THEME_PALETTES[m];
                const active = mode === m;
                return (
                  <Pressable
                    key={m}
                    onPress={() => setThemeMode(m)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={{
                      flex: 1,
                      minHeight: 44,
                      paddingVertical: 11,
                      paddingHorizontal: 10,
                      borderRadius: 12,
                      backgroundColor: palette.background,
                      borderWidth: 2,
                      borderColor: active ? theme.secondary : palette.border,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: FONT_FAMILY.sansBold,
                        fontSize: 13,
                        color: palette.text,
                      }}
                    >
                      {palette.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Reading layout (Continuous vs Verse-by-verse) */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 12,
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 13,
                color: theme.textMuted,
              }}
            >
              Kiểu hiển thị
            </Text>
            <View
              style={{
                flexDirection: "row",
                backgroundColor: theme.surfaceContainer,
                borderRadius: 12,
                padding: 4,
                gap: 4,
              }}
            >
              {READING_LAYOUT_OPTIONS.map((opt) => {
                const active = readingLayout === opt.value;
                return (
                  <Pressable
                    key={opt.value}
                    onPress={() => setReadingLayout(opt.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={{
                      minHeight: 38,
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      borderRadius: 9,
                      backgroundColor: active ? theme.card : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: active
                          ? FONT_FAMILY.sansBold
                          : FONT_FAMILY.sansMedium,
                        fontSize: 13,
                        color: active ? theme.primary : theme.textMuted,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          {/* Font size */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 13,
                color: theme.textMuted,
              }}
            >
              Cỡ chữ
            </Text>
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                backgroundColor: theme.surfaceContainer,
                borderRadius: 12,
                padding: 4,
              }}
            >
              <Pressable
                onPress={() => setFontSize(fontSize - 1)}
                disabled={fontSize <= 14}
                accessibilityRole="button"
                accessibilityLabel="Giảm cỡ chữ"
                style={{
                  width: 44,
                  height: 38,
                  borderRadius: 8,
                  backgroundColor: theme.card,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: fontSize <= 14 ? 0.4 : 1,
                }}
              >
                <Minus size={16} color={theme.primary} />
              </Pressable>
              <Text
                style={{
                  fontFamily: FONT_FAMILY.sansBold,
                  fontSize: 15,
                  color: theme.primary,
                  minWidth: 32,
                  textAlign: "center",
                }}
              >
                {fontSize}
              </Text>
              <Pressable
                onPress={() => setFontSize(fontSize + 1)}
                disabled={fontSize >= 26}
                accessibilityRole="button"
                accessibilityLabel="Tăng cỡ chữ"
                style={{
                  width: 44,
                  height: 38,
                  borderRadius: 8,
                  backgroundColor: theme.card,
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: fontSize >= 26 ? 0.4 : 1,
                }}
              >
                <Plus size={16} color={theme.primary} />
              </Pressable>
            </View>
          </View>

          {/* Line height */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 13,
                color: theme.textMuted,
              }}
            >
              Giãn dòng
            </Text>
            <View
              style={{
                flexDirection: "row",
                backgroundColor: theme.surfaceContainer,
                borderRadius: 12,
                padding: 4,
                gap: 4,
              }}
            >
              {LINE_HEIGHT_OPTIONS.map((opt) => {
                const active = Math.abs(lineHeightMultiplier - opt.value) < 0.05;
                return (
                  <Pressable
                    key={opt.label}
                    onPress={() => setLineHeightMultiplier(opt.value)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={{
                      minHeight: 38,
                      paddingHorizontal: 14,
                      paddingVertical: 9,
                      borderRadius: 9,
                      backgroundColor: active ? theme.card : "transparent",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: active
                          ? FONT_FAMILY.sansBold
                          : FONT_FAMILY.sansMedium,
                        fontSize: 13,
                        color: active ? theme.primary : theme.textMuted,
                      }}
                    >
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>
        </View>
      </View>
    </Modal>
  );
}
