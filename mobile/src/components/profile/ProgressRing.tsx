import React from "react";
import { Text, View } from "react-native";
import Svg, { Circle } from "react-native-svg";
import { FONT_FAMILY } from "../../constants/theme";
import { useTheme } from "../ui/ThemeContext";

interface ProgressRingProps {
  percent: number;
  size?: number;
  strokeWidth?: number;
  subtitle?: string;
}

export function ProgressRing({
  percent,
  size = 96,
  strokeWidth = 8,
  subtitle = "Hoàn tất",
}: ProgressRingProps) {
  const { theme } = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (clamped / 100) * circumference;

  return (
    <View
      style={{
        width: size,
        height: size,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Svg
        width={size}
        height={size}
        style={{ transform: [{ rotate: "-90deg" }] }}
      >
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.surfaceHigh}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={theme.secondary}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
        />
      </Svg>
      <View
        style={{
          position: "absolute",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: FONT_FAMILY.serifBold,
            fontSize: 20,
            color: theme.primary,
          }}
        >
          {clamped}%
        </Text>
        <Text
          style={{
            fontFamily: FONT_FAMILY.sansSemiBold,
            fontSize: 10,
            color: theme.textSubtle,
          }}
        >
          {subtitle}
        </Text>
      </View>
    </View>
  );
}
