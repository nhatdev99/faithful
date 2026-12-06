import React from "react";
import {
  ActivityIndicator,
  StyleProp,
  StyleSheet,
  Text,
  ViewStyle,
} from "react-native";
import { FONT_FAMILY, TOUCH_TARGET } from "../../constants/theme";
import { AppPressable } from "./AppPressable";
import { useTheme } from "./ThemeContext";

export interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "soft" | "ghost" | "danger";
  size?: "sm" | "md";
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: StyleProp<ViewStyle>;
  accessibilityLabel?: string;
}

export function AppButton({
  label,
  onPress,
  variant = "primary",
  size = "md",
  icon,
  disabled = false,
  loading = false,
  style,
  accessibilityLabel,
}: AppButtonProps) {
  const { theme } = useTheme();
  const isDisabled = disabled || loading;

  const bgByVariant: Record<NonNullable<AppButtonProps["variant"]>, string> = {
    primary: theme.primary,
    secondary: theme.secondary,
    soft: theme.surfaceContainer,
    ghost: "transparent",
    danger: theme.destructiveSoft,
  };

  const textByVariant: Record<NonNullable<AppButtonProps["variant"]>, string> = {
    primary: theme.onPrimary,
    secondary: theme.onSecondary,
    soft: theme.primary,
    ghost: theme.primary,
    danger: theme.destructive,
  };

  const borderColor =
    variant === "soft"
      ? theme.borderSubtle
      : variant === "danger"
        ? theme.destructive
        : "transparent";

  return (
    <AppPressable
      onPress={onPress}
      disabled={isDisabled}
      haptic="light"
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled }}
      style={[
        styles.base,
        size === "sm" ? styles.sm : styles.md,
        {
          backgroundColor: bgByVariant[variant],
          borderWidth: variant === "soft" ? 1 : 0,
          borderColor,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={textByVariant[variant]} />
      ) : (
        icon
      )}
      <Text
        numberOfLines={1}
        maxFontSizeMultiplier={1.2}
        style={[
          styles.label,
          size === "sm" ? styles.labelSm : styles.labelMd,
          { color: textByVariant[variant] },
        ]}
      >
        {label}
      </Text>
    </AppPressable>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 14,
    gap: 8,
  },
  sm: {
    minHeight: TOUCH_TARGET.min,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  md: {
    minHeight: TOUCH_TARGET.comfortable,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  label: {
    fontFamily: FONT_FAMILY.sansSemiBold,
    flexShrink: 1,
  },
  labelSm: {
    fontSize: 13,
  },
  labelMd: {
    fontSize: 15,
  },
});
