import React from "react";
import { Text, View } from "react-native";
import { FONT_FAMILY } from "../../constants/theme";
import { DailyReadingStat } from "../../types";
import { useTheme } from "../ui/ThemeContext";

interface WeeklyReadingChartProps {
  stats: DailyReadingStat[];
}

export function WeeklyReadingChart({ stats }: WeeklyReadingChartProps) {
  const { theme } = useTheme();
  const maxVal = Math.max(...stats.map((s) => s.chaptersCount), 1);

  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "flex-end",
        justifyContent: "space-between",
        height: 150,
        paddingTop: 16,
        gap: 8,
      }}
    >
      {stats.map((item) => {
        const ratio = item.chaptersCount / maxVal;
        const barHeight =
          item.chaptersCount === 0 ? 10 : Math.max(20, Math.round(ratio * 102));

        return (
          <View
            key={item.dateKey}
            style={{ flex: 1, alignItems: "center", gap: 6 }}
          >
            <Text
              style={{
                fontFamily: FONT_FAMILY.sansSemiBold,
                fontSize: 11,
                color: item.chaptersCount > 0 ? theme.primary : theme.textSubtle,
              }}
            >
              {item.chaptersCount > 0 ? item.chaptersCount : ""}
            </Text>
            <View
              style={{
                width: "100%",
                maxWidth: 28,
                height: barHeight,
                borderRadius: 8,
                backgroundColor: item.isToday
                  ? theme.secondary
                  : item.chaptersCount > 0
                    ? theme.primary
                    : theme.surfaceHigh,
                opacity: item.chaptersCount === 0 && !item.isToday ? 0.65 : 1,
              }}
            />
            <Text
              style={{
                fontFamily: item.isToday
                  ? FONT_FAMILY.sansBold
                  : FONT_FAMILY.sansMedium,
                fontSize: 11,
                color: item.isToday ? theme.primary : theme.textSubtle,
              }}
            >
              {item.label}
            </Text>
          </View>
        );
      })}
    </View>
  );
}
