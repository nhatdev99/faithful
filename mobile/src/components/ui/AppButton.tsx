import React from "react";
import { ActivityIndicator, Pressable, Text, ViewStyle } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { useTheme } from "./ThemeContext";

interface AppButtonProps {
  label: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "soft" | "ghost" | "danger";
  size?: "sm" | "md";
  icon?: React.ReactNode;
  disabled?: boolean;
  loading?: boolean;
  style?: ViewStyle;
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

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled: isDisabled }}
      style={({ pressed }) => [
        {
          minHeight: size === "sm" ? 44 : 48,
          paddingHorizontal: size === "sm" ? 16 : 20,
          paddingVertical: size === "sm" ? 10 : 12,
          borderRadius: 12,
          backgroundColor: bgByVariant[variant],
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 8,
          opacity: isDisabled ? 0.5 : pressed ? 0.82 : 1,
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
        style={{
          fontFamily: FONT_FAMILY.sansSemiBold,
          fontSize: size === "sm" ? 13 : 15,
          color: textByVariant[variant],
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}
