import React, { useEffect, useRef, useState } from "react";
import { Text, View } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import Svg, { Circle } from "react-native-svg";
import { FONT_FAMILY } from "../../constants/theme";
import { SANCTUARY_TIMING } from "../../utils/sanctuary-motion";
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
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Math.round(percent)));
  const [displayValue, setDisplayValue] = useState(() =>
    reducedMotion ? clamped : 0
  );
  const currentValRef = useRef(reducedMotion ? clamped : 0);

  useEffect(() => {
    if (reducedMotion || typeof requestAnimationFrame !== "function") {
      currentValRef.current = clamped;
      const timer = setTimeout(() => setDisplayValue(clamped), 0);
      return () => clearTimeout(timer);
    }

    const from = currentValRef.current;
    const to = clamped;
    if (Math.abs(to - from) < 0.1) return;

    let frameId = 0;
    const startTime = Date.now();
    const duration = SANCTUARY_TIMING.progress;

    const tick = () => {
      const elapsed = Date.now() - startTime;
      const raw = Math.min(1, elapsed / duration);
      // Cubic-out Sanctuary Calm easing
      const eased = 1 - Math.pow(1 - raw, 3);
      const next = from + (to - from) * eased;
      currentValRef.current = next;
      setDisplayValue(next);
      if (raw < 1) {
        frameId = requestAnimationFrame(tick);
      }
    };

    frameId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frameId);
    };
  }, [clamped, reducedMotion]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset =
    circumference - (Math.max(0, Math.min(100, displayValue)) / 100) * circumference;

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
          {Math.round(displayValue)}%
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
