import React, { useEffect, useRef, useState } from "react";
import { StyleProp, StyleSheet, TextStyle, View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { SANCTUARY_TIMING } from "../../utils/sanctuary-motion";

interface RollingCounterProps {
  value: number;
  style?: StyleProp<TextStyle>;
  testID?: string;
}

/**
 * Con số cuộn lăn dọc nhẹ nhàng kiểu đồng hồ cơ khi giá trị thay đổi (vd: chuỗi ngày tăng +1).
 * Đứng yên không giật ở lần nạp đầu tiên và tự tắt chuyển động khi bật Reduced Motion.
 */
export function RollingCounter({ value, style, testID }: RollingCounterProps) {
  const reducedMotion = useReducedMotion();
  const [pair, setPair] = useState<{ prev: number | null; curr: number }>({
    prev: null,
    curr: value,
  });

  if (pair.curr !== value) {
    setPair({ prev: pair.curr, curr: value });
  }

  const progress = useSharedValue(1);
  const direction = useSharedValue(1);
  const lastAnimatedRef = useRef<string>(`${pair.prev ?? "init"}->${pair.curr}`);

  useEffect(() => {
    const sig = `${pair.prev ?? "init"}->${pair.curr}`;
    if (pair.prev === null || sig === lastAnimatedRef.current) return;
    lastAnimatedRef.current = sig;

    if (reducedMotion) {
      progress.set(1);
      return;
    }

    direction.set(pair.curr > pair.prev ? 1 : -1);
    progress.set(0);
    progress.set(
      withTiming(1, {
        duration: SANCTUARY_TIMING.calm,
        easing: Easing.out(Easing.cubic),
      })
    );
  }, [pair.prev, pair.curr, reducedMotion, progress, direction]);

  const incomingStyle = useAnimatedStyle(() => {
    const p = progress.get();
    const d = direction.get();
    return {
      opacity: p,
      transform: [{ translateY: (1 - p) * 10 * d }],
    };
  });

  const outgoingStyle = useAnimatedStyle(() => {
    const p = progress.get();
    const d = direction.get();
    return {
      opacity: 1 - p,
      transform: [{ translateY: -p * 10 * d }],
    };
  });

  return (
    <View style={styles.clip} testID={testID}>
      {pair.prev !== null ? (
        <Animated.Text
          pointerEvents="none"
          accessibilityElementsHidden
          style={[style, styles.outgoing, outgoingStyle]}
        >
          {pair.prev}
        </Animated.Text>
      ) : null}
      <Animated.Text style={[style, incomingStyle]}>
        {pair.curr}
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  clip: {
    overflow: "hidden",
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  outgoing: {
    position: "absolute",
  },
});
