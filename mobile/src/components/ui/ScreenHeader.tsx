import { ArrowLeft } from "lucide-react-native";
import React from "react";
import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { FONT_FAMILY } from "../../constants/theme";
import { HelpIconButton, HelpItem } from "./HelpIconButton";
import { useTheme } from "./ThemeContext";

interface ScreenHeaderProps {
  title: string;
  onBack?: () => void;
  helpTitle?: string;
  helpItems?: HelpItem[];
  helpVariant?: "info" | "question";
  right?: React.ReactNode;
}

export function ScreenHeader({
  title,
  onBack,
  helpTitle,
  helpItems,
  helpVariant = "info",
  right,
}: ScreenHeaderProps) {
  const { theme } = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <View
      style={{
        paddingTop: insets.top + 8,
        paddingBottom: 12,
        paddingHorizontal: 20,
        backgroundColor: theme.background,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 12,
      }}
    >
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8, flex: 1 }}>
        {onBack ? (
          <Pressable
            onPress={onBack}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
            accessibilityRole="button"
            accessibilityLabel="Quay lại"
            style={({ pressed }) => ({
              width: 40,
              height: 40,
              borderRadius: 20,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: pressed ? theme.surfaceContainer : "transparent",
              marginLeft: -8,
            })}
          >
            <ArrowLeft size={22} color={theme.primary} strokeWidth={2} />
          </Pressable>
        ) : null}

        <Text
          numberOfLines={1}
          style={{
            fontFamily: FONT_FAMILY.serifBold,
            fontSize: onBack ? 20 : 24,
            color: theme.primary,
            flexShrink: 1,
          }}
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

      {right ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 6 }}>
          {right}
        </View>
      ) : null}
    </View>
  );
}
