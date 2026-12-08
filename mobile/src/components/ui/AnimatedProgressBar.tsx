import React, { useEffect, useState } from "react";
import { LayoutChangeEvent, StyleProp, StyleSheet, View, ViewStyle } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
} from "react-native-reanimated";
import { SANCTUARY_TIMING } from "../../utils/sanctuary-motion";

interface AnimatedProgressBarProps {
  /** Giá trị phần trăm từ 0 đến 100 */
  percent: number;
  trackColor: string;
  fillColor: string;
  height?: number;
  borderRadius?: number;
  delayMs?: number;
  durationMs?: number;
  style?: StyleProp<ViewStyle>;
  testID?: string;
}

/**
 * Thanh tiến độ chạy mượt 100% trên GPU (`translateX` của lớp nền đã đo),
 * giúp hiển thị phần trăm 66 sách và thanh Khí giới êm ái trên cả iOS lẫn Web `/m`.
 */
export function AnimatedProgressBar({
  percent,
  trackColor,
  fillColor,
  height = 6,
  borderRadius = 3,
  delayMs = 0,
  durationMs = SANCTUARY_TIMING.progress,
  style,
  testID,
}: AnimatedProgressBarProps) {
  const reducedMotion = useReducedMotion();
  const clamped = Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0));
  const [trackWidth, setTrackWidth] = useState(0);
  const ratio = useSharedValue(reducedMotion ? clamped / 100 : 0);

  useEffect(() => {
    const target = clamped / 100;
    if (reducedMotion) {
      ratio.set(target);
      return;
    }
    const anim = withTiming(target, {
      duration: durationMs,
      easing: Easing.out(Easing.cubic),
    });
    ratio.set(delayMs > 0 ? withDelay(delayMs, anim) : anim);
  }, [clamped, delayMs, durationMs, ratio, reducedMotion]);

  const handleLayout = (e: LayoutChangeEvent) => {
    const w = e.nativeEvent.layout.width;
    if (w > 0 && Math.abs(w - trackWidth) > 1) {
      setTrackWidth(w);
    }
  };

  const fillStyle = useAnimatedStyle(() => {
    const r = ratio.get();
    if (trackWidth <= 0) {
      return {
        width: `${Math.round(r * 100)}%`,
        opacity: r > 0 ? 1 : 0,
      };
    }
    return {
      width: trackWidth,
      transform: [{ translateX: -trackWidth * (1 - r) }],
      opacity: r > 0.002 ? 1 : 0,
    };
  }, [trackWidth]);

  return (
    <View
      testID={testID}
      onLayout={handleLayout}
      style={[
        styles.track,
        { height, borderRadius, backgroundColor: trackColor },
        style,
      ]}
    >
      <Animated.View
        style={[
          styles.fill,
          { height, borderRadius, backgroundColor: fillColor },
          fillStyle,
        ]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: "100%",
    overflow: "hidden",
  },
  fill: {
    position: "absolute",
    left: 0,
    top: 0,
  },
});
