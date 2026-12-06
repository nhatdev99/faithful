import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  Oval,
  Path,
  RadialGradient,
  Rect,
  Skia,
  vec,
} from "@shopify/react-native-skia";
import React, { useMemo } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { SharedValue, useDerivedValue } from "react-native-reanimated";
import {
  buildSnowflakeCrystalPath,
  generateSeasonalParticles,
  getSeasonalParticleKind,
  getSeasonalSkyAura,
  SeasonalParticleKind,
  SeasonalParticleSpec,
} from "../../constants/seasonal-effects";
import {
  SeasonalThemeId,
  SeasonEffectIntensity,
  ThemeMode,
} from "../../types";

export interface SkiaSeasonalSkyProps {
  season: SeasonalThemeId;
  mode: ThemeMode;
  visible: boolean;
  clock: SharedValue<number>;
  reducedMotion: boolean;
}

const SKY_H = 220;

/**
 * Layer 0: Ánh sáng khí quyển dịu nhẹ sau vùng đỉnh màn hình Trang chủ.
 */
export function SkiaSeasonalSkyBackdrop({
  season,
  mode,
  visible,
  clock,
  reducedMotion,
}: SkiaSeasonalSkyProps) {
  const { width } = useWindowDimensions();
  const aura = useMemo(() => getSeasonalSkyAura(season, mode), [season, mode]);

  const opacity = useDerivedValue(() => {
    if (reducedMotion || season === "passion") return 0.9;
    return 0.8 + 0.2 * Math.sin(clock.value * 0.85);
  }, [clock, reducedMotion, season]);

  if (!visible || !aura || width <= 0) return null;

  const cx = width * aura.centerXRatio;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.skyContainer}
    >
      <Canvas style={{ width, height: SKY_H }}>
        <Group opacity={opacity}>
          <Rect x={0} y={0} width={width} height={SKY_H}>
            <RadialGradient
              c={vec(cx, 32)}
              r={width * 0.82}
              colors={[aura.innerColor, aura.midColor, "rgba(0, 0, 0, 0)"]}
            />
          </Rect>
        </Group>
      </Canvas>
    </View>
  );
}

interface ParticleNodeProps {
  spec: SeasonalParticleSpec;
  kind: SeasonalParticleKind;
  isDark: boolean;
  screenW: number;
  screenH: number;
  clock: SharedValue<number>;
  scrollY: SharedValue<number>;
  crystalPath: ReturnType<typeof Skia.Path.Make>;
}

function SkiaParticleNode({
  spec,
  kind,
  isDark,
  screenW,
  screenH,
  clock,
  scrollY,
  crystalPath,
}: ParticleNodeProps) {
  const isRising = kind === "light_rise" || kind === "ember_rise";
  const spanH = screenH + 40;

  const transform = useDerivedValue(() => {
    const t = clock.value;
    const rawTravel = (spec.yPhase * spanH + t * spec.speed) % spanH;
    const baseY = isRising ? screenH + 20 - rawTravel : rawTravel - 20;
    // Parallax siêu nhẹ theo tầng chiều sâu khi cuộn Trang chủ
    const parallaxY =
      spec.layer === 2 ? -scrollY.value * 0.08 : spec.layer === 1 ? -scrollY.value * 0.03 : 0;
    let y = baseY + parallaxY;
    y = ((y + 20) % spanH + spanH) % spanH - 20;

    const x =
      spec.xRatio * screenW +
      Math.sin(t * spec.driftFreq + spec.phase) * spec.driftAmp;

    if (spec.layer === 2 || kind === "blossom" || kind === "leaf") {
      const rot = t * spec.rotSpeed + spec.phase;
      return [{ translateX: x }, { translateY: y }, { rotate: rot }];
    }
    return [{ translateX: x }, { translateY: y }];
  }, [clock, scrollY, screenW, screenH, spec, isRising, kind, spanH]);

  const twinkleOpacity = useDerivedValue(() => {
    if (spec.layer === 0) return isDark ? 0.5 : 0.36;
    if (spec.layer === 1) return isDark ? 0.72 : 0.56;
    return 0.68 + 0.3 * Math.sin(clock.value * 2.6 + spec.phase);
  }, [clock, spec.layer, spec.phase, isDark]);

  if (kind === "snow") {
    if (spec.layer === 0) {
      // Tầng xa: Bokeh mờ mềm bằng BlurMask
      return (
        <Group transform={transform} opacity={twinkleOpacity}>
          <Circle
            cx={0}
            cy={0}
            r={spec.size}
            color={isDark ? "#e6f5ff" : "#7ca8ba"}
          >
            <BlurMask blur={3.8} style="normal" />
          </Circle>
        </Group>
      );
    }

    if (spec.layer === 1) {
      // Tầng giữa: Hạt tuyết mềm phát sáng dịu
      return (
        <Group transform={transform} opacity={twinkleOpacity}>
          <Circle
            cx={0}
            cy={0}
            r={spec.size * 1.45}
            color={isDark ? "rgba(220, 240, 255, 0.45)" : "rgba(96, 144, 162, 0.34)"}
          >
            <BlurMask blur={2.2} style="normal" />
          </Circle>
          <Circle
            cx={0}
            cy={0}
            r={spec.size * 0.78}
            color={isDark ? "#ffffff" : "#f4fbff"}
          />
        </Group>
      );
    }

    // Tầng gần: Bông tuyết tinh thể 6 nhánh xoay nhẹ
    const scale = spec.size / 6.5;
    return (
      <Group transform={transform} opacity={twinkleOpacity}>
        <Group transform={[{ scale }]}>
          <Path
            path={crystalPath}
            style="stroke"
            strokeWidth={1.15}
            strokeCap="round"
            color={isDark ? "#f5fbff" : "#517c8e"}
          />
          <Circle cx={0} cy={0} r={1.3} color="#ffffff" />
        </Group>
      </Group>
    );
  }

  if (kind === "blossom") {
    const color = spec.altTone ? "#ffd659" : "#e86a5c";
    return (
      <Group transform={transform} opacity={twinkleOpacity}>
        <Oval
          x={-spec.size}
          y={-spec.size * 0.55}
          width={spec.size * 2}
          height={spec.size * 1.1}
          color={color}
        >
          {spec.layer === 0 ? <BlurMask blur={2.2} style="normal" /> : null}
        </Oval>
      </Group>
    );
  }

  if (kind === "leaf") {
    const color = spec.altTone ? "#df9e3e" : "#b8682b";
    return (
      <Group transform={transform} opacity={twinkleOpacity}>
        <Oval
          x={-spec.size}
          y={-spec.size * 0.48}
          width={spec.size * 2}
          height={spec.size * 0.96}
          color={color}
        >
          {spec.layer === 0 ? <BlurMask blur={2.0} style="normal" /> : null}
        </Oval>
      </Group>
    );
  }

  // Easter `light_rise` & Pentecost `ember_rise`
  const glowColor =
    kind === "ember_rise"
      ? spec.altTone
        ? "#ffae5c"
        : "#f26b44"
      : "#fae296";

  return (
    <Group transform={transform} opacity={twinkleOpacity}>
      <Circle cx={0} cy={0} r={spec.size * 1.6} color={glowColor} opacity={0.45}>
        <BlurMask blur={3.2} style="normal" />
      </Circle>
      <Circle cx={0} cy={0} r={spec.size * 0.65} color="#fff7db" />
    </Group>
  );
}

export interface SkiaSeasonalParticlesProps {
  season: SeasonalThemeId;
  mode: ThemeMode;
  intensity: SeasonEffectIntensity;
  active: boolean;
  clock: SharedValue<number>;
  scrollY: SharedValue<number>;
  reducedMotion: boolean;
}

/**
 * Layer 4: Toàn màn hình hạt nổi GPU (Tuyết rơi 3 tầng bokeh, cánh hoa mai, ánh sáng Phục Sinh...).
 * Một GPU Canvas duy nhất, pointerEvents="none", tự ngưng khi rời Trang chủ hoặc bật Reduce Motion.
 */
export function SkiaSeasonalParticlesOverlay({
  season,
  mode,
  intensity,
  active,
  clock,
  scrollY,
  reducedMotion,
}: SkiaSeasonalParticlesProps) {
  const { width, height } = useWindowDimensions();
  const kind = getSeasonalParticleKind(season);
  const particles = useMemo(
    () => generateSeasonalParticles(season, intensity),
    [season, intensity]
  );

  const crystalPath = useMemo(() => {
    const d = buildSnowflakeCrystalPath(6.5);
    return Skia.Path.MakeFromSVGString(d) ?? Skia.Path.Make();
  }, []);

  if (
    !active ||
    reducedMotion ||
    kind === "none" ||
    particles.length === 0 ||
    width <= 0 ||
    height <= 0
  ) {
    return null;
  }

  const isDark = mode === "dark";

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}
    >
      <Canvas style={{ width, height }}>
        {particles.map((spec) => (
          <SkiaParticleNode
            key={`${season}-${intensity}-${spec.id}`}
            spec={spec}
            kind={kind}
            isDark={isDark}
            screenW={width}
            screenH={height}
            clock={clock}
            scrollY={scrollY}
            crystalPath={crystalPath}
          />
        ))}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  skyContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: SKY_H,
    zIndex: 0,
  },
});
