import { ArrowLeft } from "lucide-react-native";
import React from "react";
import { Platform, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONT_FAMILY, TOUCH_TARGET } from "../../constants/theme";
import { AppPressable } from "./AppPressable";
import { HelpIconButton, HelpItem } from "./HelpIconButton";
import { useTheme } from "./ThemeContext";

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  /** "modal" bỏ insets.top thừa bên trong iOS pageSheet và thêm thanh kéo mảnh */
  presentation?: "screen" | "modal";
  showDivider?: boolean;
  helpTitle?: string;
  helpItems?: HelpItem[];
  helpVariant?: "info" | "question";
  right?: React.ReactNode;
}

export function ScreenHeader({
  title,
  onBack,
  presentation = "screen",
  showDivider = false,
  helpTitle,
  helpItems,
  helpVariant = "info",
  right,
}: ScreenHeaderProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  const isIosModal = presentation === "modal" && Platform.OS === "ios";
  const topPadding = isIosModal ? 10 : insets.top + 8;

  return (
    <View
      style={[
        styles.wrapper,
        {
          paddingTop: topPadding,
          backgroundColor: theme.background,
          borderBottomWidth: showDivider ? 1 : 0,
          borderBottomColor: theme.borderSubtle,
        },
      ]}
    >
      {isIosModal ? (
        <View style={styles.grabberRow}>
          <View style={[styles.grabber, { backgroundColor: theme.border }]} />
        </View>
      ) : null}

      <View style={styles.bar}>
        <View style={styles.leftGroup}>
          {onBack ? (
            <AppPressable
              onPress={onBack}
              hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
              accessibilityRole="button"
              accessibilityLabel="Quay lại"
              style={styles.backBtn}
            >
              <ArrowLeft size={22} color={theme.primary} strokeWidth={2} />
            </AppPressable>
          ) : null}

          <Text
            numberOfLines={1}
            style={[
              styles.title,
              {
                fontSize: onBack ? 20 : 24,
                color: theme.primary,
              },
            ]}
          >
            {title}
          </Text>

          {helpItems && helpItems.length > 0 ? (
            <HelpIconButton
              title={helpTitle ?? title}
              items={helpItems}
              variant={helpVariant}
            />
          ) : null}
        </View>

        {right ? <View style={styles.rightGroup}>{right}</View> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  grabberRow: {
    alignItems: "center",
    marginBottom: 8,
  },
  grabber: {
    width: 38,
    height: 4,
    borderRadius: 2,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    minHeight: TOUCH_TARGET.min,
    gap: 12,
  },
  leftGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flex: 1,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -8,
  },
  title: {
    fontFamily: FONT_FAMILY.serifBold,
    flexShrink: 1,
  },
  rightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
});
