import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  LinearGradient,
  Path,
  Shadow,
  Skia,
  vec,
} from "@shopify/react-native-skia";
import React, { useMemo, useState } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { SharedValue, useDerivedValue } from "react-native-reanimated";
import {
  buildFourPointStarPath,
  buildIciclePath,
  buildSnowCapPathString,
  buildSnowCrestHighlightPath,
  getSnowCapPalette,
} from "../../constants/seasonal-effects";
import { ThemeMode } from "../../types";

export interface SkiaCardSnowCapProps {
  visible: boolean;
  variant: "lightCard" | "darkCard";
  cornerRadius?: number;
  mode: ThemeMode;
  clock: SharedValue<number>;
  scrollY: SharedValue<number>;
  reducedMotion: boolean;
}

const CAP_HEIGHT = 34;

interface GlintDotProps {
  cx: number;
  cy: number;
  phase: number;
  color: string;
  clock: SharedValue<number>;
  scrollY: SharedValue<number>;
  reducedMotion: boolean;
}

function SnowCrystalGlint({
  cx,
  cy,
  phase,
  color,
  clock,
  scrollY,
  reducedMotion,
}: GlintDotProps) {
  const starPath = useMemo(() => {
    const d = buildFourPointStarPath(cx, cy, 3.2, 0.8);
    return Skia.Path.MakeFromSVGString(d) ?? Skia.Path.Make();
  }, [cx, cy]);

  const opacity = useDerivedValue(() => {
    if (reducedMotion) return 0.45;
    // Ánh băng lấp lánh nhẹ theo thời gian và đổi góc sáng khi cuộn màn hình
    const wave = Math.sin(clock.value * 2.1 + scrollY.value * 0.035 + phase);
    return Math.max(0, wave) * 0.85;
  }, [clock, scrollY, phase, reducedMotion]);

  return (
    <Group opacity={opacity}>
      <Circle cx={cx} cy={cy} r={4.2} color={color} opacity={0.35}>
        <BlurMask blur={2.4} style="normal" />
      </Circle>
      <Path path={starPath} color={color} />
    </Group>
  );
}

/**
 * Lớp tuyết phủ 3D xốp ôm sát bo góc trên của thẻ trên GPU Metal (Shopify Skia).
 * Sử dụng Outer Shadow + Inner Frost Shadow + Gradient băng + Tinh thể lấp lánh theo scrollY.
 */
export function SkiaCardSnowCap({
  visible,
  variant,
  cornerRadius = 18,
  mode,
  clock,
  scrollY,
  reducedMotion,
}: SkiaCardSnowCapProps) {
  const [width, setWidth] = useState(0);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextW = Math.round(event.nativeEvent.layout.width);
    if (nextW > 0 && Math.abs(nextW - width) > 2) {
      setWidth(nextW);
    }
  };

  const palette = useMemo(
    () => getSnowCapPalette(mode, variant),
    [mode, variant]
  );

  const geometry = useMemo(() => {
    if (width < 80) return null;

    const snowPath =
      Skia.Path.MakeFromSVGString(buildSnowCapPathString(width, cornerRadius)) ??
      Skia.Path.Make();
    const crestPath =
      Skia.Path.MakeFromSVGString(
        buildSnowCrestHighlightPath(width, cornerRadius)
      ) ?? Skia.Path.Make();

    // Giọt băng thủy tinh tinh tế dành riêng cho thẻ tối (Tiếp tục đọc)
    const icicles =
      variant === "darkCard"
        ? [
            {
              path:
                Skia.Path.MakeFromSVGString(
                  buildIciclePath(width * 0.27, 16.5, 2.1, 7.5)
                ) ?? Skia.Path.Make(),
              topY: 16.5,
              bottomY: 24,
            },
            {
              path:
                Skia.Path.MakeFromSVGString(
                  buildIciclePath(width * 0.62, 14.5, 2.4, 9.2)
                ) ?? Skia.Path.Make(),
              topY: 14.5,
              bottomY: 23.7,
            },
            {
              path:
                Skia.Path.MakeFromSVGString(
                  buildIciclePath(width * 0.81, 14.8, 1.8, 6.2)
                ) ?? Skia.Path.Make(),
              topY: 14.8,
              bottomY: 21,
            },
          ]
        : [];

    // Bụi tuyết mịn rải tự nhiên dọc sườn tuyết để tạo cảm giác xốp mềm
    const powderDots = [
      { cx: width * 0.14, cy: 10.5, r: 1.4 },
      { cx: width * 0.29, cy: 12.2, r: 1.7 },
      { cx: width * 0.45, cy: 9.8, r: 1.3 },
      { cx: width * 0.57, cy: 11.4, r: 1.6 },
      { cx: width * 0.72, cy: 10.2, r: 1.4 },
      { cx: width * 0.86, cy: 11.0, r: 1.5 },
    ];

    const glints = [
      { cx: width * 0.19, cy: 8.6, phase: 0.4 },
      { cx: width * 0.49, cy: 8.2, phase: 2.1 },
      { cx: width * 0.75, cy: 7.8, phase: 3.9 },
      { cx: width * 0.89, cy: 9.4, phase: 5.2 },
    ];

    return { snowPath, crestPath, icicles, powderDots, glints };
  }, [width, cornerRadius, variant]);

  if (!visible) return null;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      onLayout={handleLayout}
      style={styles.container}
    >
      {geometry && width > 0 ? (
        <Canvas style={{ width, height: CAP_HEIGHT }}>
          {/* 1. Giọt băng thủy tinh dưới rìa tuyết (chỉ thẻ tối) */}
          {geometry.icicles.map((icicle, idx) => (
            <Path key={idx} path={icicle.path}>
              <LinearGradient
                start={vec(0, icicle.topY)}
                end={vec(0, icicle.bottomY)}
                colors={[palette.icicleTop, palette.icicleBottom]}
              />
            </Path>
          ))}

          {/* 2. Lớp tuyết phủ chính ôm bo góc + Outer AO Shadow + Inner Frost Depth */}
          <Path path={geometry.snowPath}>
            <LinearGradient
              start={vec(0, 2)}
              end={vec(0, 20)}
              colors={[palette.gradTop, palette.gradMid, palette.gradBottom]}
            />
            <Shadow dx={0} dy={2.6} blur={4.5} color={palette.outerShadow} />
            <Shadow
              dx={0}
              dy={-2.0}
              blur={2.8}
              color={palette.innerFrost}
              inner
            />
          </Path>

          {/* 3. Sống sáng tuyết xốp trên đỉnh */}
          <Path
            path={geometry.crestPath}
            style="stroke"
            strokeWidth={2.0}
            strokeCap="round"
            color={palette.crestHighlight}
          >
            <BlurMask blur={1.1} style="normal" />
          </Path>

          {/* 4. Hạt tuyết mịn tăng cảm giác xốp hữu cơ */}
          {geometry.powderDots.map((dot, idx) => (
            <Circle
              key={idx}
              cx={dot.cx}
              cy={dot.cy}
              r={dot.r}
              color={palette.powderDotColor}
            >
              <BlurMask blur={0.8} style="normal" />
            </Circle>
          ))}

          {/* 5. Tinh thể băng lấp lánh tương tác nhẹ theo nhịp cuộn */}
          {geometry.glints.map((g, idx) => (
            <SnowCrystalGlint
              key={idx}
              cx={g.cx}
              cy={g.cy}
              phase={g.phase}
              color={palette.glintColor}
              clock={clock}
              scrollY={scrollY}
              reducedMotion={reducedMotion}
            />
          ))}
        </Canvas>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: -7,
    left: -1,
    right: -1,
    height: CAP_HEIGHT,
    zIndex: 12,
  },
});
