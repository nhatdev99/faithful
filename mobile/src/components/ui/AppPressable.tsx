import * as Haptics from "expo-haptics";
import React, { useCallback } from "react";
import {
  GestureResponderEvent,
  Pressable,
  PressableProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import Animated, {
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export interface AppPressableProps extends Omit<PressableProps, "style"> {
  style?: StyleProp<ViewStyle>;
  /** Độ thu nhỏ khi chạm (mặc định 0.975, đặt 1 nếu không muốn co) */
  pressedScale?: number;
  /** Độ mờ khi chạm (mặc định 0.84) */
  pressedOpacity?: number;
  /** Phản hồi rung nhẹ khi nhấn */
  haptic?: "none" | "selection" | "light";
}

/**
 * Nút bấm nền tảng duy nhất cho toàn bộ ứng dụng Trung Tín:
 * - Chạy phản hồi chạm 120fps trên UI Thread bằng Reanimated (không dùng function style).
 * - Tôn trọng chế độ Giảm chuyển động (Reduce Motion) của hệ thống.
 */
export function AppPressable({
  style,
  pressedScale = 0.975,
  pressedOpacity = 0.84,
  haptic = "none",
  disabled,
  onPressIn,
  onPressOut,
  onPress,
  children,
  ...rest
}: AppPressableProps) {
  const reducedMotion = useReducedMotion();
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const handlePressIn = useCallback(
    (e: GestureResponderEvent) => {
      if (!disabled) {
        if (!reducedMotion && pressedScale !== 1) {
          scale.set(withTiming(pressedScale, { duration: 90 }));
        }
        opacity.set(withTiming(pressedOpacity, { duration: 90 }));
      }
      onPressIn?.(e);
    },
    [disabled, reducedMotion, pressedScale, pressedOpacity, scale, opacity, onPressIn]
  );

  const handlePressOut = useCallback(
    (e: GestureResponderEvent) => {
      if (!reducedMotion && pressedScale !== 1) {
        scale.set(withSpring(1, { damping: 18, stiffness: 320 }));
      } else {
        scale.set(1);
      }
      opacity.set(withTiming(1, { duration: 140 }));
      onPressOut?.(e);
    },
    [reducedMotion, pressedScale, scale, opacity, onPressOut]
  );

  const handlePress = useCallback(
    (e: GestureResponderEvent) => {
      if (disabled) return;
      if (haptic === "selection") {
        void Haptics.selectionAsync();
      } else if (haptic === "light") {
        void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
      onPress?.(e);
    },
    [disabled, haptic, onPress]
  );

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: disabled ? 0.45 : opacity.value,
    transform: [{ scale: scale.value }],
  }));

  return (
    <AnimatedPressable
      {...rest}
      disabled={disabled}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      onPress={handlePress}
      style={[style, animatedStyle]}
    >
      {children}
    </AnimatedPressable>
  );
}
