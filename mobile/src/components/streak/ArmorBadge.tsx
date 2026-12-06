import React, { useEffect } from "react";
import { View } from "react-native";
import Animated, {
  Easing,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import Svg, { Circle, Line, Path, Polygon } from "react-native-svg";
import { ArmorTierId } from "../../types";
import { useTheme } from "../ui/ThemeContext";

export type ArmorBadgeSize = "sm" | "md" | "lg" | "hero";
export type ArmorBadgeVariant = "filled" | "soft" | "locked" | "featured";

interface ArmorBadgeProps {
  tierId: ArmorTierId;
  size?: ArmorBadgeSize;
  variant?: ArmorBadgeVariant;
  glow?: boolean;
}

const SIZE_MAP: Record<ArmorBadgeSize, { box: number; icon: number; radius: number }> = {
  sm: { box: 34, icon: 18, radius: 11 },
  md: { box: 46, icon: 24, radius: 14 },
  lg: { box: 64, icon: 34, radius: 20 },
  hero: { box: 92, icon: 48, radius: 28 },
};

function ArmorGlyph({
  tierId,
  size,
  color,
}: {
  tierId: ArmorTierId;
  size: number;
  color: string;
}) {
  const stroke = 1.9;

  switch (tierId) {
    case "strength":
      // Ngọn lửa mạnh dạn khởi đầu
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 2.5C12 2.5 17 7.2 17 12.6C17 16 14.8 19.5 12 21C9.2 19.5 7 16 7 12.6C7 10.6 8 8.8 9.2 7.5C9.2 9.2 10.2 10.2 11 10.4C10.5 7.7 11.2 5 12 2.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 13.5C13.3 14.6 13.8 16.3 12 18.2C10.2 16.3 10.7 14.6 12 13.5Z"
            fill={color}
          />
        </Svg>
      );
    case "belt":
      // Dây nịt lẽ thật
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M2.5 9.5H8.5M15.5 9.5H21.5M2.5 14.5H8.5M15.5 14.5H21.5"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Path
            d="M9.5 7.5H14.5C15.1 7.5 15.5 7.9 15.5 8.5V15.5C15.5 16.1 15.1 16.5 14.5 16.5H9.5C8.9 16.5 8.5 16.1 8.5 15.5V8.5C8.5 7.9 8.9 7.5 9.5 7.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
          <Line
            x1="12"
            y1="10"
            x2="12"
            y2="14"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Circle cx="5.5" cy="12" r="0.9" fill={color} />
          <Circle cx="18.5" cy="12" r="0.9" fill={color} />
        </Svg>
      );
    case "breastplate":
      // Giáp bằng sự công bình
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M7 4L9.5 5.8C11 6.8 13 6.8 14.5 5.8L17 4L20 7.2L17.8 10.4L17 19.5L12 21L7 19.5L6.2 10.4L4 7.2L7 4Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Line
            x1="12"
            y1="8.5"
            x2="12"
            y2="16.5"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Line
            x1="9"
            y1="12"
            x2="15"
            y2="12"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "shoes":
      // Giày Tin Lành bình an
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M4 17.5H20C20.6 17.5 21 17.1 21 16.5V15.2C21 14 20.1 13 18.9 12.8L14.8 12L12.5 8.5H8.5L7.5 11.5L5.2 12.2C4.2 12.5 3.5 13.4 3.5 14.4V17C3.5 17.3 3.7 17.5 4 17.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M4 7.5C6.2 7.5 7.8 6.4 9.2 5M3.5 10C5.3 10 6.6 9.3 7.6 8.3"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "shield":
      // Thuẫn đức tin
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3L19 6V11.8C19 16.4 16 19.8 12 21C8 19.8 5 16.4 5 11.8V6L12 3Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Line
            x1="12"
            y1="7.5"
            x2="12"
            y2="16.5"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Line
            x1="8.5"
            y1="11"
            x2="15.5"
            y2="11"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "helmet":
      // Mão trụ cứu chuộc
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M5 13C5 8.8 8.1 5.5 12 5.5C15.9 5.5 19 8.8 19 13V17.5L15 19.5V14.5H9V19.5L5 17.5V13Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 3V11.5M9.5 11.5H14.5"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "sword":
      // Gươm của Đức Thánh Linh (Lời Đức Chúa Trời)
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M19.5 4.5L18.5 8.5L10.5 16.5L7.5 13.5L15.5 5.5L19.5 4.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M6.5 12.5L11.5 17.5M8 16L4.5 19.5M4 18.5L5.5 20"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
    case "watchful":
      // Ngọn đèn tỉnh thức bền đỗ
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M9 17.5H15L16.5 12H7.5L9 17.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <Path
            d="M12 5.5C13.3 7 13.8 8.4 12 9.8C10.2 8.4 10.7 7 12 5.5Z"
            fill={color}
          />
          <Path
            d="M8.5 20H15.5M5 9.5L6.5 10M19 9.5L17.5 10M12 2.5V3.8"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "full_armor":
      // Trọn bộ khí giới — Khiên & Vương miện vinh hiển
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Polygon
            points="5,9 8,5 12,8 16,5 19,9"
            stroke={color}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
          <Path
            d="M6 10.5H18V14C18 17.6 15.4 20.1 12 21.2C8.6 20.1 6 17.6 6 14V10.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeLinejoin="round"
          />
          <Line
            x1="12"
            y1="12.8"
            x2="12"
            y2="18"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
          <Line
            x1="9.6"
            y1="15.2"
            x2="14.4"
            y2="15.2"
            stroke={color}
            strokeWidth={stroke}
            strokeLinecap="round"
          />
        </Svg>
      );
    case "none":
    default:
      // Khung khiên sẵn sàng trang bị
      return (
        <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
          <Path
            d="M12 3.5L18.5 6.2V11.8C18.5 16 15.7 19.2 12 20.4C8.3 19.2 5.5 16 5.5 11.8V6.2L12 3.5Z"
            stroke={color}
            strokeWidth={stroke}
            strokeDasharray="3 2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </Svg>
      );
  }
}

export function ArmorBadge({
  tierId,
  size = "md",
  variant = "soft",
  glow = false,
}: ArmorBadgeProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const metrics = SIZE_MAP[size];

  const pulse = useSharedValue(0);

  useEffect(() => {
    if (glow && !reducedMotion) {
      pulse.value = withRepeat(
        withSequence(
          withTiming(1, { duration: 1500, easing: Easing.inOut(Easing.ease) }),
          withTiming(0, { duration: 1500, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        false
      );
    } else {
      pulse.value = 0;
    }
  }, [glow, reducedMotion, pulse]);

  const haloStyle = useAnimatedStyle(() => ({
    opacity: glow && !reducedMotion ? 0.16 + pulse.value * 0.24 : 0,
    transform: [{ scale: glow && !reducedMotion ? 1 + pulse.value * 0.12 : 1 }],
  }));

  let bgColor: string;
  let fgColor: string;
  let borderColor: string;

  switch (variant) {
    case "filled":
      bgColor = theme.secondary;
      fgColor = theme.onSecondary;
      borderColor = theme.secondary;
      break;
    case "featured":
      bgColor = theme.featuredActionBg;
      fgColor = theme.onFeaturedAction;
      borderColor = theme.onFeaturedCardAccent;
      break;
    case "locked":
      bgColor = theme.surfaceContainer;
      fgColor = theme.textSubtle;
      borderColor = theme.border;
      break;
    case "soft":
    default:
      bgColor = theme.secondarySoft;
      fgColor = theme.secondary;
      borderColor = theme.border;
      break;
  }

  return (
    <View
      style={{
        width: metrics.box,
        height: metrics.box,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {glow && !reducedMotion ? (
        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              width: metrics.box + 8,
              height: metrics.box + 8,
              borderRadius: metrics.radius + 4,
              backgroundColor: theme.secondary,
            },
            haloStyle,
          ]}
        />
      ) : null}

      <View
        style={{
          width: metrics.box,
          height: metrics.box,
          borderRadius: metrics.radius,
          backgroundColor: bgColor,
          borderWidth: variant === "filled" ? 0 : 1,
          borderColor,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ArmorGlyph tierId={tierId} size={metrics.icon} color={fgColor} />
      </View>
    </View>
  );
}
