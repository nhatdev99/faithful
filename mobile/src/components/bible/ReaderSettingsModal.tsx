import { Minus, Plus, X } from "lucide-react-native";
import React from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FONT_FAMILY,
  THEME_MODE_LIST,
  THEME_PALETTES,
} from "../../constants/theme";
import { useSettingsStore } from "../../store/settings-store";
import { ReadingLayoutMode } from "../../types";
import { AppPressable } from "../ui/AppPressable";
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
  const autoHideReaderChrome = useSettingsStore((s) => s.autoHideReaderChrome);
  const setFontSize = useSettingsStore((s) => s.setFontSize);
  const setLineHeightMultiplier = useSettingsStore(
    (s) => s.setLineHeightMultiplier
  );
  const setReadingLayout = useSettingsStore((s) => s.setReadingLayout);
  const setAutoHideReaderChrome = useSettingsStore(
    (s) => s.setAutoHideReaderChrome
  );

  const previewLineHeight = Math.ceil(fontSize * lineHeightMultiplier);
  const previewVerseNumSize = Math.max(11, Math.round(fontSize * 0.65));

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <View style={[styles.backdrop, { backgroundColor: theme.scrim }]}>
        <Pressable style={styles.dismissArea} onPress={onClose} />
        <View
          style={[
            styles.sheet,
            {
              backgroundColor: theme.card,
              paddingBottom: insets.bottom + 24,
            },
          ]}
        >
          {/* Handle */}
          <View style={styles.handleRow}>
            <View style={[styles.handle, { backgroundColor: theme.border }]} />
          </View>

          <View style={styles.headerRow}>
            <Text style={[styles.title, { color: theme.primary }]}>
              Hiển thị chữ đọc
            </Text>
            <AppPressable
              onPress={onClose}
              hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              accessibilityRole="button"
              accessibilityLabel="Đóng"
              style={styles.closeBtn}
            >
              <X size={20} color={theme.textMuted} />
            </AppPressable>
          </View>

          {/* Live 2-verse sample preview */}
          <View
            style={[
              styles.previewBox,
              {
                backgroundColor: theme.background,
                borderColor: theme.borderSubtle,
                gap: readingLayout === "verse" ? 8 : 0,
              },
            ]}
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
                  1{"\u00A0"}
                </Text>
                Đức Giê-hô-va là Đấng chăn giữ tôi; tôi sẽ chẳng thiếu thốn gì.{" "}
                <Text
                  style={{
                    fontFamily: FONT_FAMILY.sansBold,
                    fontSize: previewVerseNumSize,
                    color: theme.secondary,
                  }}
                >
                  2{"\u00A0"}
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
                  Đức Giê-hô-va là Đấng chăn giữ tôi; tôi sẽ chẳng thiếu thốn
                  gì.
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
          <View style={styles.blockGap10}>
            <Text style={[styles.label, { color: theme.textMuted }]}>
              Màu nền
            </Text>
            <View style={styles.themeRow}>
              {THEME_MODE_LIST.map((m) => {
                const palette = THEME_PALETTES[m];
                const active = mode === m;
                return (
                  <AppPressable
                    key={m}
                    onPress={() => setThemeMode(m)}
                    haptic="selection"
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.themeBtn,
                      {
                        backgroundColor: palette.background,
                        borderColor: active ? theme.secondary : palette.border,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.themeBtnText, { color: palette.text }]}
                    >
                      {palette.label}
                    </Text>
                  </AppPressable>
                );
              })}
            </View>
          </View>

          {/* Reading layout (Continuous vs Verse-by-verse) */}
          <View style={styles.optionRow}>
            <Text style={[styles.label, { color: theme.textMuted }]}>
              Kiểu hiển thị
            </Text>
            <View
              style={[
                styles.segmentedTrack,
                { backgroundColor: theme.surfaceContainer },
              ]}
            >
              {READING_LAYOUT_OPTIONS.map((opt) => {
                const active = readingLayout === opt.value;
                return (
                  <AppPressable
                    key={opt.value}
                    onPress={() => setReadingLayout(opt.value)}
                    haptic="selection"
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.segmentBtn,
                      { backgroundColor: active ? theme.card : "transparent" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          fontFamily: active
                            ? FONT_FAMILY.sansBold
                            : FONT_FAMILY.sansMedium,
                          color: active ? theme.primary : theme.textMuted,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </AppPressable>
                );
              })}
            </View>
          </View>

          {/* Font size */}
          <View style={styles.optionRow}>
            <Text style={[styles.label, { color: theme.textMuted }]}>
              Cỡ chữ
            </Text>
            <View
              style={[
                styles.stepperTrack,
                { backgroundColor: theme.surfaceContainer },
              ]}
            >
              <AppPressable
                onPress={() => setFontSize(fontSize - 1)}
                disabled={fontSize <= 14}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Giảm cỡ chữ"
                style={[styles.stepBtn, { backgroundColor: theme.card }]}
              >
                <Minus size={16} color={theme.primary} />
              </AppPressable>
              <Text style={[styles.fontSizeVal, { color: theme.primary }]}>
                {fontSize}
              </Text>
              <AppPressable
                onPress={() => setFontSize(fontSize + 1)}
                disabled={fontSize >= 26}
                haptic="selection"
                accessibilityRole="button"
                accessibilityLabel="Tăng cỡ chữ"
                style={[styles.stepBtn, { backgroundColor: theme.card }]}
              >
                <Plus size={16} color={theme.primary} />
              </AppPressable>
            </View>
          </View>

          {/* Line height */}
          <View style={styles.optionRow}>
            <Text style={[styles.label, { color: theme.textMuted }]}>
              Giãn dòng
            </Text>
            <View
              style={[
                styles.segmentedTrack,
                { backgroundColor: theme.surfaceContainer },
              ]}
            >
              {LINE_HEIGHT_OPTIONS.map((opt) => {
                const active =
                  Math.abs(lineHeightMultiplier - opt.value) < 0.05;
                return (
                  <AppPressable
                    key={opt.label}
                    onPress={() => setLineHeightMultiplier(opt.value)}
                    haptic="selection"
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    style={[
                      styles.segmentBtn,
                      { backgroundColor: active ? theme.card : "transparent" },
                    ]}
                  >
                    <Text
                      style={[
                        styles.segmentText,
                        {
                          fontFamily: active
                            ? FONT_FAMILY.sansBold
                            : FONT_FAMILY.sansMedium,
                          color: active ? theme.primary : theme.textMuted,
                        },
                      ]}
                    >
                      {opt.label}
                    </Text>
                  </AppPressable>
                );
              })}
            </View>
          </View>

          {/* Auto-hide Header & Bottom Tabs while scrolling */}
          <View
            style={[
              styles.autoHideRow,
              { borderTopColor: theme.borderSubtle },
            ]}
          >
            <View style={styles.autoHideTextCol}>
              <Text style={[styles.label, { color: theme.text }]}>
                Tự ẩn thanh khi cuộn
              </Text>
              <Text style={[styles.autoHideHint, { color: theme.textMuted }]}>
                Ẩn thanh trên &amp; dưới khi lướt đọc, hiện lại khi vuốt lên
              </Text>
            </View>
            <Switch
              value={autoHideReaderChrome}
              onValueChange={setAutoHideReaderChrome}
              accessibilityLabel="Tự ẩn thanh khi cuộn"
              trackColor={{
                false: theme.surfaceHigh,
                true: theme.secondary,
              }}
              thumbColor={theme.switchThumb}
              {...(Platform.OS === "web"
                ? ({ activeThumbColor: theme.switchThumb } as Record<
                    string,
                    string
                  >)
                : {})}
            />
          </View>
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
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 20,
    paddingTop: 12,
    gap: 18,
  },
  handleRow: {
    alignItems: "center",
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 18,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: "center",
    justifyContent: "center",
  },
  previewBox: {
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
  },
  blockGap10: {
    gap: 10,
  },
  label: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 13,
  },
  themeRow: {
    flexDirection: "row",
    gap: 10,
  },
  themeBtn: {
    flex: 1,
    minHeight: 44,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 12,
    borderWidth: 2,
    alignItems: "center",
    justifyContent: "center",
  },
  themeBtnText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 13,
  },
  optionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
  },
  autoHideRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    borderTopWidth: 1,
    paddingTop: 14,
  },
  autoHideTextCol: {
    flex: 1,
    gap: 2,
  },
  autoHideHint: {
    fontFamily: FONT_FAMILY.sansRegular,
    fontSize: 12,
    lineHeight: 17,
  },
  segmentedTrack: {
    flexDirection: "row",
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  segmentBtn: {
    minHeight: 38,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    alignItems: "center",
    justifyContent: "center",
  },
  segmentText: {
    fontSize: 13,
  },
  stepperTrack: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderRadius: 12,
    padding: 4,
  },
  stepBtn: {
    width: 44,
    height: 38,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  fontSizeVal: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 15,
    minWidth: 32,
    textAlign: "center",
  },
});
