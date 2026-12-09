import { Image } from "expo-image";
import { LinearGradient } from "expo-linear-gradient";
import React, { useState } from "react";
import { StyleProp, StyleSheet, Text, View, ViewStyle } from "react-native";
import Animated, {
  SharedValue,
  useAnimatedStyle,
  useReducedMotion,
} from "react-native-reanimated";
import Svg, { Circle, Line, Path } from "react-native-svg";
import { getSermonCoverPreset } from "../../constants/sermon-presets";
import { FONT_FAMILY } from "../../constants/theme";
import { SermonCoverPresetId } from "../../types";
import { computeCoverParallaxTransform } from "../../utils/sanctuary-motion";

interface SermonCoverBannerProps {
  coverImageUri: string | null;
  coverPreset: SermonCoverPresetId | null;
  height?: number;
  borderRadius?: number;
  showPresetLabel?: boolean;
  bottomScrim?: boolean;
  /** SharedValue cuộn dọc từ màn đọc Blog để tạo hiệu ứng Parallax 0.4x & Stretchy Header */
  scrollY?: SharedValue<number>;
  style?: StyleProp<ViewStyle>;
  children?: React.ReactNode;
}

interface ParallaxCoverLayerProps {
  scrollY: SharedValue<number>;
  height: number;
  children: React.ReactNode;
}

/**
 * Tầng Parallax chỉ gắn Reanimated `useAnimatedStyle` khi màn hình đọc Blog
 * thực sự truyền `scrollY`, giúp các thẻ danh sách trong `FlashList` chạy tĩnh nhẹ 100%.
 */
function ParallaxCoverLayer({
  scrollY,
  height,
  children,
}: ParallaxCoverLayerProps) {
  const reducedMotion = useReducedMotion();

  const parallaxStyle = useAnimatedStyle(() => {
    if (reducedMotion) {
      return {
        transform: [{ translateY: 0 }, { scale: 1 }],
      };
    }
    const { translateY, scale } = computeCoverParallaxTransform(
      scrollY.get(),
      height
    );
    return {
      transform: [{ translateY }, { scale }],
    };
  }, [scrollY, height, reducedMotion]);

  return (
    <Animated.View
      testID="sermon-cover-parallax"
      style={[StyleSheet.absoluteFill, parallaxStyle]}
    >
      {children}
    </Animated.View>
  );
}

/**
 * Hiển thị ảnh bìa bài giảng (ảnh người dùng cắt 16:9 hoặc 1 trong 6 bìa nghệ thuật Sacred Grace).
 * Tự động fallback mượt mà nếu ảnh cục bộ không tải được và hỗ trợ hiệu ứng Parallax nhẹ.
 */
export function SermonCoverBanner({
  coverImageUri,
  coverPreset,
  height = 190,
  borderRadius = 0,
  showPresetLabel = false,
  bottomScrim = false,
  scrollY,
  style,
  children,
}: SermonCoverBannerProps) {
  const [failedUri, setFailedUri] = useState<string | null>(null);

  const preset = getSermonCoverPreset(coverPreset);
  const imageFailed = Boolean(coverImageUri && failedUri === coverImageUri);
  const showImage = Boolean(coverImageUri) && !imageFailed;

  if (!showImage && !preset) {
    return null;
  }

  const coverArtwork = showImage ? (
    <Image
      source={{ uri: coverImageUri! }}
      style={StyleSheet.absoluteFill}
      contentFit="cover"
      transition={220}
      onError={() => setFailedUri(coverImageUri)}
    />
  ) : preset ? (
    <LinearGradient
      colors={[...preset.colors]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={StyleSheet.absoluteFill}
    >
      {/* Họa tiết vòm ánh sáng & thập tự giá mảnh rất nhẹ tạo nét tĩnh nguyện */}
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 360 200"
        preserveAspectRatio="xMidYMid slice"
        style={StyleSheet.absoluteFill}
      >
        <Circle
          cx="296"
          cy="44"
          r="78"
          fill={preset.accentColor}
          fillOpacity={0.11}
        />
        <Circle
          cx="296"
          cy="44"
          r="42"
          fill={preset.accentColor}
          fillOpacity={0.12}
        />
        <Path
          d="M250 185 Q296 105 342 185"
          stroke={preset.accentColor}
          strokeOpacity={0.22}
          strokeWidth={1.5}
          fill="none"
        />
        <Line
          x1="296"
          y1="26"
          x2="296"
          y2="64"
          stroke={preset.accentColor}
          strokeOpacity={0.35}
          strokeWidth={2}
          strokeLinecap="round"
        />
        <Line
          x1="283"
          y1="40"
          x2="309"
          y2="40"
          stroke={preset.accentColor}
          strokeOpacity={0.35}
          strokeWidth={2}
          strokeLinecap="round"
        />
      </Svg>

      {showPresetLabel ? (
        <View style={styles.presetLabelWrap}>
          <Text style={[styles.presetName, { color: preset.accentColor }]}>
            {preset.name}
          </Text>
          <Text style={[styles.presetSub, { color: preset.textColor }]}>
            {preset.subtitle}
          </Text>
        </View>
      ) : null}
    </LinearGradient>
  ) : null;

  return (
    <View
      style={[
        styles.container,
        { height, borderRadius },
        style,
      ]}
    >
      {scrollY ? (
        <ParallaxCoverLayer scrollY={scrollY} height={height}>
          {coverArtwork}
        </ParallaxCoverLayer>
      ) : (
        <View style={StyleSheet.absoluteFill}>{coverArtwork}</View>
      )}

      {bottomScrim ? (
        <LinearGradient
          colors={["rgba(0,0,0,0.28)", "rgba(0,0,0,0.02)", "rgba(0,0,0,0.42)"]}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
      ) : null}

      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    overflow: "hidden",
    position: "relative",
  },
  presetLabelWrap: {
    position: "absolute",
    left: 16,
    bottom: 14,
    gap: 2,
  },
  presetName: {
    fontFamily: FONT_FAMILY.serifBold,
    fontSize: 15,
  },
  presetSub: {
    fontFamily: FONT_FAMILY.sansMedium,
    fontSize: 11.5,
    opacity: 0.85,
  },
});
