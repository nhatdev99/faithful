import {
  Bookmark,
  Check,
  Copy,
  Eraser,
  Image as ImageIcon,
  PenLine,
  X,
} from "lucide-react-native";
import React, { useEffect } from "react";
import { StyleSheet, Text, View } from "react-native";
import Animated, {
  Easing,
  FadeInDown,
  FadeOutDown,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import {
  BUTTON_PADDING,
  FONT_FAMILY,
  HIGHLIGHT_COLOR_LIST,
} from "../../constants/theme";
import { HighlightColorId } from "../../types";
import {
  SANCTUARY_SPRING,
  SANCTUARY_TIMING,
} from "../../utils/sanctuary-motion";
import { AppPressable } from "../ui/AppPressable";
import { HelpIconButton } from "../ui/HelpIconButton";
import { useTheme } from "../ui/ThemeContext";

interface HighlightSwatchDotProps {
  swatchColor: string;
  activeBorderColor: string;
  idleBorderColor: string;
  label: string;
  isActive: boolean;
  onPress: () => void;
}

function HighlightSwatchDot({
  swatchColor,
  activeBorderColor,
  idleBorderColor,
  label,
  isActive,
  onPress,
}: HighlightSwatchDotProps) {
  const reducedMotion = useReducedMotion();
  const activeProgress = useSharedValue(isActive ? 1 : 0);

  useEffect(() => {
    if (reducedMotion) {
      activeProgress.set(isActive ? 1 : 0);
      return;
    }
    activeProgress.set(
      isActive
        ? withSpring(1, SANCTUARY_SPRING)
        : withTiming(0, {
            duration: SANCTUARY_TIMING.fast,
            easing: Easing.out(Easing.cubic),
          })
    );
  }, [isActive, reducedMotion, activeProgress]);

  const outerStyle = useAnimatedStyle(() => {
    const p = activeProgress.get();
    return {
      transform: [{ scale: 1 + p * 0.11 }],
    };
  });

  const checkStyle = useAnimatedStyle(() => {
    const p = activeProgress.get();
    return {
      opacity: p,
      transform: [{ scale: 0.45 + p * 0.55 }],
    };
  });

  return (
    <Animated.View style={outerStyle}>
      <AppPressable
        onPress={onPress}
        haptic="selection"
        hitSlop={{ top: 6, bottom: 6, left: 4, right: 4 }}
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        accessibilityLabel={`Đánh dấu màu ${label}`}
        style={[
          styles.swatch,
          {
            backgroundColor: swatchColor,
            borderColor: isActive ? activeBorderColor : idleBorderColor,
            borderWidth: isActive ? 2.5 : 1.5,
          },
        ]}
      >
        <Animated.View pointerEvents="none" style={checkStyle}>
          <Check size={15} color="#1b1d0e" strokeWidth={2.8} />
        </Animated.View>
      </AppPressable>
    </Animated.View>
  );
}

interface VerseSelectionBarProps {
  /** Địa chỉ cụ thể của các câu đang chọn, vd: "Thi Thiên 119:22" hoặc "Thi Thiên 119:22–24" */
  selectionReference: string;
  selectedCount: number;
  hasHighlightedSelection: boolean;
  /** Màu đang dùng chung nếu tất cả câu đang chọn cùng 1 màu highlight */
  activeHighlightColor: HighlightColorId | null;
  onHighlight: (color: HighlightColorId) => void;
  onClearHighlight: () => void;
  onSaveCollection: () => void;
  onCreateNote: () => void;
  onCopy: () => void;
  onShareImage: () => void;
  onClose: () => void;
  bottomOffset?: number;
}

/**
 * Thanh chọn câu 3 tầng chuẩn Sacred Grace:
 * - Tầng 1: Địa chỉ câu đang chọn chính xác + nút Hướng dẫn (?) + nút Đóng (X).
 * - Tầng 2: 5 chấm màu đánh dấu lớn 32×32 (có vòng nhẫn nảy êm & dấu tick xác nhận) + nút Xóa màu — không bao giờ tràn trên màn 375px.
 * - Tầng 3: 4 nút hành động rộng đều (Lưu, Ghi chú, Sao chép, Chia sẻ) đạt chuẩn chạm >= 56pt.
 */
export function VerseSelectionBar({
  selectionReference,
  selectedCount,
  hasHighlightedSelection,
  activeHighlightColor,
  onHighlight,
  onClearHighlight,
  onSaveCollection,
  onCreateNote,
  onCopy,
  onShareImage,
  onClose,
  bottomOffset = BUTTON_PADDING.selectionBar.margin,
}: VerseSelectionBarProps) {
  const { theme } = useTheme();

  const actions = [
    { label: "Lưu", icon: Bookmark, onPress: onSaveCollection, accent: false },
    { label: "Ghi chú", icon: PenLine, onPress: onCreateNote, accent: false },
    { label: "Sao chép", icon: Copy, onPress: onCopy, accent: false },
    { label: "Chia sẻ", icon: ImageIcon, onPress: onShareImage, accent: true },
  ];

  return (
    <Animated.View
      testID="verse-selection-bar"
      entering={FadeInDown.duration(180)}
      exiting={FadeOutDown.duration(150)}
      style={[
        styles.container,
        {
          bottom: bottomOffset,
          backgroundColor: theme.card,
          borderColor: theme.border,
          zIndex: 30,
        },
      ]}
    >
      {/* Tầng 1: Địa chỉ câu đang chọn + ? + X */}
      <View style={styles.headerRow}>
        <View style={styles.refGroup}>
          <View
            style={[
              styles.refPill,
              { backgroundColor: theme.secondarySoft },
            ]}
          >
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.15}
              style={[styles.refText, { color: theme.primary }]}
            >
              {selectionReference}
            </Text>
          </View>
          {selectedCount > 1 ? (
            <Text style={[styles.countBadge, { color: theme.textSubtle }]}>
              ({selectedCount} câu)
            </Text>
          ) : null}
          <HelpIconButton
            variant="question"
            size={16}
            title="Thao tác với câu đã chọn"
            items={[
              {
                label: "Đánh dấu màu",
                description:
                  "Chạm vào 1 trong 5 chấm màu để tô nổi bật các câu đang chọn; chạm Xóa màu để gỡ.",
              },
              {
                label: "Lưu",
                description: "Thêm các câu đang chọn vào mục Câu gốc yêu thích.",
              },
              {
                label: "Ghi chú",
                description:
                  "Mở trang viết suy ngẫm gắn liền với câu Kinh Thánh này.",
              },
              {
                label: "Sao chép",
                description:
                  "Chép nội dung và địa chỉ câu để dán vào ứng dụng khác.",
              },
              {
                label: "Chia sẻ",
                description:
                  "Tạo hình ảnh đẹp chứa câu gốc, địa chỉ Kinh Thánh và thời gian chia sẻ.",
              },
            ]}
          />
        </View>

        <AppPressable
          onPress={onClose}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          accessibilityRole="button"
          accessibilityLabel="Bỏ chọn"
          style={[
            styles.closeBtn,
            { backgroundColor: theme.surfaceLow },
          ]}
        >
          <X size={17} color={theme.textMuted} />
        </AppPressable>
      </View>

      {/* Tầng 2: 5 chấm màu đánh dấu lớn + nút Xóa màu */}
      <View style={styles.paletteRow}>
        <View style={styles.swatchesGroup}>
          {HIGHLIGHT_COLOR_LIST.map((colorId) => {
            const isActive = activeHighlightColor === colorId;
            return (
              <HighlightSwatchDot
                key={colorId}
                swatchColor={theme.highlights[colorId].swatch}
                activeBorderColor={theme.primary}
                idleBorderColor={theme.border}
                label={theme.highlights[colorId].label}
                isActive={isActive}
                onPress={() => onHighlight(colorId)}
              />
            );
          })}
        </View>

        {hasHighlightedSelection ? (
          <AppPressable
            onPress={onClearHighlight}
            haptic="selection"
            accessibilityRole="button"
            accessibilityLabel="Gỡ màu đánh dấu"
            style={[
              styles.clearBtn,
              {
                backgroundColor: theme.surfaceContainer,
                borderColor: theme.borderSubtle,
              },
            ]}
          >
            <Eraser size={14} color={theme.primary} />
            <Text
              numberOfLines={1}
              maxFontSizeMultiplier={1.1}
              style={[styles.clearBtnLabel, { color: theme.primary }]}
            >
              Xóa màu
            </Text>
          </AppPressable>
        ) : null}
      </View>

      {/* Tầng 3: 4 nút hành động rộng đều */}
      <View style={styles.actionsRow}>
        {actions.map((action) => {
          const Icon = action.icon;
          return (
            <AppPressable
              key={action.label}
              onPress={action.onPress}
              haptic="light"
              accessibilityRole="button"
              accessibilityLabel={action.label}
              style={[
                styles.actionTile,
                {
                  backgroundColor: action.accent
                    ? theme.primary
                    : theme.surfaceLow,
                  borderWidth: action.accent ? 0 : 1,
                  borderColor: theme.borderSubtle,
                },
              ]}
            >
              <Icon
                size={18}
                color={action.accent ? theme.onPrimary : theme.primary}
                strokeWidth={2}
              />
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.85}
                maxFontSizeMultiplier={1.15}
                style={[
                  styles.actionLabel,
                  { color: action.accent ? theme.onPrimary : theme.primary },
                ]}
              >
                {action.label}
              </Text>
            </AppPressable>
          );
        })}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: BUTTON_PADDING.selectionBar.margin,
    right: BUTTON_PADDING.selectionBar.margin,
    bottom: BUTTON_PADDING.selectionBar.margin,
    borderRadius: BUTTON_PADDING.selectionBar.borderRadius,
    paddingHorizontal: BUTTON_PADDING.selectionBar.paddingHorizontal,
    paddingVertical: BUTTON_PADDING.selectionBar.paddingVertical,
    borderWidth: 1,
    shadowColor: "#1b1d0e",
    shadowOpacity: 0.18,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 8 },
    elevation: 10,
    gap: BUTTON_PADDING.selectionBar.gap,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  refGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flex: 1,
  },
  refPill: {
    paddingHorizontal: 11,
    paddingVertical: 5,
    borderRadius: 999,
    maxWidth: "74%",
  },
  refText: {
    fontFamily: FONT_FAMILY.sansBold,
    fontSize: 12,
  },
  countBadge: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11.5,
  },
  closeBtn: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
  },
  paletteRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  swatchesGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  clearBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
  },
  clearBtnLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
  actionsRow: {
    flexDirection: "row",
    gap: 8,
  },
  actionTile: {
    flex: 1,
    minHeight: BUTTON_PADDING.selectionAction.minHeight,
    paddingVertical: BUTTON_PADDING.selectionAction.paddingVertical,
    paddingHorizontal: BUTTON_PADDING.selectionAction.paddingHorizontal,
    borderRadius: BUTTON_PADDING.selectionAction.borderRadius,
    gap: BUTTON_PADDING.selectionAction.gap,
    alignItems: "center",
    justifyContent: "center",
  },
  actionLabel: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    fontSize: 12,
  },
});
