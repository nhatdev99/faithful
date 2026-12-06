import React from "react";
import { Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { AppButton } from "./AppButton";
import { useTheme } from "./ThemeContext";

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({
  icon,
  title,
  actionLabel,
  onAction,
}: EmptyStateProps) {
  const { theme } = useTheme();

  return (
    <View
      style={{
        alignItems: "center",
        justifyContent: "center",
        paddingVertical: 48,
        paddingHorizontal: 24,
        backgroundColor: theme.surfaceLow,
        borderRadius: 20,
        gap: 14,
      }}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: 26,
          backgroundColor: theme.surfaceContainer,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        {icon}
      </View>
      <Text
        style={{
          fontFamily: FONT_FAMILY.sansMedium,
          fontSize: 15,
          color: theme.textMuted,
          textAlign: "center",
          lineHeight: 22,
        }}
      >
        {title}
      </Text>
      {actionLabel && onAction ? (
        <AppButton label={actionLabel} onPress={onAction} size="sm" />
      ) : null}
    </View>
  );
}
