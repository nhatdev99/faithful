import React, { useEffect, useRef, useState } from "react";
import {
  LayoutChangeEvent,
  StyleProp,
  StyleSheet,
  Text,
  View,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
} from "react-native-reanimated";
import { FONT_FAMILY } from "../../constants/theme";
import {
  computeSlidingPillBounds,
  SANCTUARY_SPRING,
} from "../../utils/sanctuary-motion";
import { AppPressable } from "./AppPressable";
import { useTheme } from "./ThemeContext";

export interface SegmentedOption<T extends string> {
  value: T;
  label: string;
  accessibilityLabel?: string;
}

interface SlidingSegmentedControlProps<T extends string> {
  options: readonly SegmentedOption<T>[];
  value: T;
  onChange: (next: T) => void;
  style?: StyleProp<ViewStyle>;
  trackBackgroundColor?: string;
  pillBackgroundColor?: string;
  padding?: number;
  borderRadius?: number;
  pillRadius?: number;
  fontSize?: number;
  verticalPadding?: number;
  role?: "tab" | "button";
  testID?: string;
  indicatorTestID?: string;
}

/**
 * Thanh chọn phân đoạn có viên nền trắng trượt mượt theo lò xo Sanctuary Calm.
 * Tự động đo chiều rộng khung chứa, căn chuẩn 100% ở lần render đầu và tôn trọng `useReducedMotion()`.
 */
export function SlidingSegmentedControl<T extends string>({
  options,
  value,
  onChange,
  style,
  trackBackgroundColor,
  pillBackgroundColor,
  padding = 3,
  borderRadius = 12,
  pillRadius = 9,
  fontSize = 13,
  verticalPadding = 8,
  role = "button",
  testID,
  indicatorTestID,
}: SlidingSegmentedControlProps<T>) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();

  const activeIndex = Math.max(
    0,
    options.findIndex((opt) => opt.value === value)
  );

  const [trackWidth, setTrackWidth] = useState(0);
  const hasMeasuredRef = useRef(false);

  const pillX = useSharedValue(0);
  const pillW = useSharedValue(0);

  const bounds = computeSlidingPillBounds(
    trackWidth,
    options.length,
    activeIndex,
    padding
  );

  useEffect(() => {
    if (bounds.width <= 0) return;

    pillW.set(bounds.width);

    if (!hasMeasuredRef.current || reducedMotion) {
      hasMeasuredRef.current = true;
      pillX.set(bounds.translateX);
      return;
    }

    pillX.set(withSpring(bounds.translateX, SANCTUARY_SPRING));
  }, [bounds.width, bounds.translateX, pillW, pillX, reducedMotion]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const measured = Math.round(e.nativeEvent.layout.width);
    if (measured > 0 && Math.abs(measured - trackWidth) > 1) {
      setTrackWidth(measured);
    }
  };

  const indicatorStyle = useAnimatedStyle(() => {
    return {
      width: pillW.get(),
      transform: [{ translateX: pillX.get() }],
      opacity: pillW.get() > 0 ? 1 : 0,
    };
  });

  return (
    <View
      testID={testID}
      onLayout={handleLayout}
      style={[
        styles.track,
        {
          backgroundColor: trackBackgroundColor ?? theme.surfaceContainer,
          padding,
          borderRadius,
        },
        style,
      ]}
    >
      <Animated.View
        testID={indicatorTestID}
        pointerEvents="none"
        style={[
          styles.slidingPill,
          {
            top: padding,
            bottom: padding,
            left: padding,
            borderRadius: pillRadius,
            backgroundColor: pillBackgroundColor ?? theme.card,
          },
          indicatorStyle,
        ]}
      />

      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <AppPressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            haptic="selection"
            pressedScale={0.985}
            accessibilityRole={role}
            accessibilityState={{ selected: active }}
            accessibilityLabel={opt.accessibilityLabel ?? opt.label}
            style={[
              styles.optionBtn,
              {
                paddingVertical: verticalPadding,
                borderRadius: pillRadius,
              },
            ]}
          >
            <Text
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.82}
              maxFontSizeMultiplier={1.15}
              style={[
                styles.optionText,
                {
                  fontSize,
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
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: "row",
    position: "relative",
    alignItems: "center",
  },
  slidingPill: {
    position: "absolute",
    shadowColor: "#1b1d0e",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  optionBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 6,
    zIndex: 1,
  },
  optionText: {
    textAlign: "center",
  },
});
