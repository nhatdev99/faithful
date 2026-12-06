import {
  BlurMask,
  Canvas,
  Circle,
  Group,
  Line,
  LinearGradient,
  Path,
  RadialGradient,
  RoundedRect,
  Skia,
  vec,
} from "@shopify/react-native-skia";
import React, { useMemo } from "react";
import { StyleSheet, View } from "react-native";
import { SharedValue, useDerivedValue } from "react-native-reanimated";
import { buildFourPointStarPath } from "../../constants/seasonal-effects";
import { SeasonalThemeId } from "../../types";

export interface SkiaSeasonalCornerArtProps {
  season: SeasonalThemeId;
  visible: boolean;
  clock: SharedValue<number>;
  reducedMotion: boolean;
}

const ART_W = 88;
const ART_H = 82;

interface FairyLightSpec {
  x: number;
  y: number;
  coreColor: string;
  haloColor: string;
  phase: number;
}

const CHRISTMAS_LIGHTS: FairyLightSpec[] = [
  { x: 37, y: 33, coreColor: "#fff2bd", haloColor: "#ffd86b", phase: 0.2 },
  { x: 50, y: 31, coreColor: "#ffd1d7", haloColor: "#ff7a8a", phase: 1.5 },
  { x: 32, y: 48, coreColor: "#fff5cc", haloColor: "#ffdf78", phase: 2.7 },
  { x: 46, y: 45, coreColor: "#ffe89e", haloColor: "#ffbe4f", phase: 3.8 },
  { x: 57, y: 58, coreColor: "#ffd1d7", haloColor: "#ff7284", phase: 4.9 },
  { x: 34, y: 61, coreColor: "#fff2bd", haloColor: "#ffd86b", phase: 5.9 },
];

function TwinklingLight({
  spec,
  clock,
  reducedMotion,
}: {
  spec: FairyLightSpec;
  clock: SharedValue<number>;
  reducedMotion: boolean;
}) {
  const haloOpacity = useDerivedValue(() => {
    if (reducedMotion) return 0.65;
    return 0.42 + 0.52 * (0.5 + 0.5 * Math.sin(clock.value * 2.3 + spec.phase));
  }, [clock, spec.phase, reducedMotion]);

  const haloR = useDerivedValue(() => {
    if (reducedMotion) return 7;
    return 6 + 3.8 * (0.5 + 0.5 * Math.sin(clock.value * 2.3 + spec.phase));
  }, [clock, spec.phase, reducedMotion]);

  return (
    <Group>
      <Circle
        cx={spec.x}
        cy={spec.y}
        r={haloR}
        color={spec.haloColor}
        opacity={haloOpacity}
      >
        <BlurMask blur={4.5} style="normal" />
      </Circle>
      <Circle cx={spec.x} cy={spec.y} r={1.8} color={spec.coreColor} />
    </Group>
  );
}

function ChristmasTreeSkia({
  clock,
  reducedMotion,
}: {
  clock: SharedValue<number>;
  reducedMotion: boolean;
}) {
  const cx = 44;

  const paths = useMemo(() => {
    const tier1 =
      Skia.Path.MakeFromSVGString(
        `M ${cx} 35 Q ${cx - 13} 62 ${cx - 26} 69 Q ${cx} 74 ${cx + 26} 69 Q ${cx + 13} 62 ${cx} 35 Z`
      ) ?? Skia.Path.Make();
    const tier2 =
      Skia.Path.MakeFromSVGString(
        `M ${cx} 24 Q ${cx - 10} 47 ${cx - 21} 53 Q ${cx} 58 ${cx + 21} 53 Q ${cx + 10} 47 ${cx} 24 Z`
      ) ?? Skia.Path.Make();
    const tier3 =
      Skia.Path.MakeFromSVGString(
        `M ${cx} 15 Q ${cx - 7} 33 ${cx - 15} 39 Q ${cx} 43 ${cx + 15} 39 Q ${cx + 7} 33 ${cx} 15 Z`
      ) ?? Skia.Path.Make();

    const snowRim1 =
      Skia.Path.MakeFromSVGString(
        `M ${cx - 23} 68 Q ${cx - 10} 72 ${cx} 70 Q ${cx + 10} 72 ${cx + 23} 68`
      ) ?? Skia.Path.Make();
    const snowRim2 =
      Skia.Path.MakeFromSVGString(
        `M ${cx - 18} 52 Q ${cx - 8} 56 ${cx} 54 Q ${cx + 8} 56 ${cx + 18} 52`
      ) ?? Skia.Path.Make();
    const snowRim3 =
      Skia.Path.MakeFromSVGString(
        `M ${cx - 13} 38 Q ${cx - 5} 41 ${cx} 39.5 Q ${cx + 5} 41 ${cx + 13} 38`
      ) ?? Skia.Path.Make();

    const star =
      Skia.Path.MakeFromSVGString(buildFourPointStarPath(cx, 13, 8.2, 2.2)) ??
      Skia.Path.Make();

    return { tier1, tier2, tier3, snowRim1, snowRim2, snowRim3, star };
  }, []);

  const starHaloR = useDerivedValue(() => {
    if (reducedMotion) return 15;
    return 13.5 + 4.0 * (0.5 + 0.5 * Math.sin(clock.value * 2.0));
  }, [clock, reducedMotion]);

  const starHaloOpacity = useDerivedValue(() => {
    if (reducedMotion) return 0.72;
    return 0.58 + 0.32 * (0.5 + 0.5 * Math.sin(clock.value * 2.0));
  }, [clock, reducedMotion]);

  return (
    <Group>
      {/* Hào quang ấm sau thân cây thông */}
      <Circle cx={cx} cy={42} r={38}>
        <RadialGradient
          c={vec(cx, 42)}
          r={38}
          colors={[
            "rgba(247, 213, 116, 0.24)",
            "rgba(46, 148, 110, 0.14)",
            "rgba(0, 0, 0, 0)",
          ]}
        />
      </Circle>

      {/* Thân gỗ */}
      <RoundedRect x={cx - 3.5} y={67} width={7} height={13} r={1.8} color="#5e3a1e" />

      {/* 3 tầng tán lá chuyển sắc xanh thông đậm */}
      <Path path={paths.tier1}>
        <LinearGradient
          start={vec(cx, 35)}
          end={vec(cx, 72)}
          colors={["#2c8061", "#123f2f"]}
        />
      </Path>
      <Path
        path={paths.snowRim1}
        style="stroke"
        strokeWidth={1.6}
        strokeCap="round"
        color="rgba(232, 246, 252, 0.74)"
      />

      <Path path={paths.tier2}>
        <LinearGradient
          start={vec(cx, 24)}
          end={vec(cx, 56)}
          colors={["#369472", "#184f3b"]}
        />
      </Path>
      <Path
        path={paths.snowRim2}
        style="stroke"
        strokeWidth={1.5}
        strokeCap="round"
        color="rgba(238, 248, 254, 0.8)"
      />

      <Path path={paths.tier3}>
        <LinearGradient
          start={vec(cx, 15)}
          end={vec(cx, 42)}
          colors={["#42aa84", "#1f6149"]}
        />
      </Path>
      <Path
        path={paths.snowRim3}
        style="stroke"
        strokeWidth={1.4}
        strokeCap="round"
        color="rgba(242, 250, 255, 0.84)"
      />

      {/* Đèn dây bloom tỏa sáng (blendMode='plus') + Ngôi sao Bết-lê-hem */}
      <Group blendMode="plus">
        {CHRISTMAS_LIGHTS.map((light, idx) => (
          <TwinklingLight
            key={idx}
            spec={light}
            clock={clock}
            reducedMotion={reducedMotion}
          />
        ))}

        {/* Volumetric Star Halo */}
        <Circle
          cx={cx}
          cy={13}
          r={starHaloR}
          color="#f7d574"
          opacity={starHaloOpacity}
        >
          <BlurMask blur={7} style="normal" />
        </Circle>

        {/* Cross Flare Rays */}
        <Line
          p1={vec(cx - 12, 13)}
          p2={vec(cx + 12, 13)}
          strokeWidth={1}
          color="rgba(255, 248, 220, 0.65)"
        />
        <Line
          p1={vec(cx, 1)}
          p2={vec(cx, 25)}
          strokeWidth={1}
          color="rgba(255, 248, 220, 0.65)"
        />

        {/* Lõi sao 4 cánh */}
        <Path path={paths.star} color="#fff9df" />
      </Group>
    </Group>
  );
}

function BlossomBranchSkia({
  clock,
  reducedMotion,
}: {
  clock: SharedValue<number>;
  reducedMotion: boolean;
}) {
  const branch = useMemo(
    () =>
      Skia.Path.MakeFromSVGString(
        "M 84 78 Q 56 58 34 40 Q 22 30 14 18 M 48 52 Q 60 40 70 28"
      ) ?? Skia.Path.Make(),
    []
  );

  const glowOpacity = useDerivedValue(() => {
    if (reducedMotion) return 0.5;
    return 0.36 + 0.24 * (0.5 + 0.5 * Math.sin(clock.value * 1.8));
  }, [clock, reducedMotion]);

  const blossoms = [
    { x: 34, y: 40, r: 5.2 },
    { x: 64, y: 34, r: 4.4 },
    { x: 18, y: 23, r: 4.2 },
    { x: 54, y: 58, r: 4.5 },
  ];

  return (
    <Group>
      <Path
        path={branch}
        style="stroke"
        strokeWidth={2.4}
        strokeCap="round"
        color="#a66f3f"
      />
      {blossoms.map((b, idx) => (
        <Group key={idx}>
          <Circle
            cx={b.x}
            cy={b.y}
            r={12}
            color="#ffd966"
            opacity={glowOpacity}
          >
            <BlurMask blur={5} style="normal" />
          </Circle>
          <Circle cx={b.x} cy={b.y} r={b.r} color="#ffdc6b" />
          <Circle cx={b.x} cy={b.y} r={1.6} color="#a62219" />
        </Group>
      ))}
    </Group>
  );
}

function EasterSunriseSkia({
  clock,
  reducedMotion,
}: {
  clock: SharedValue<number>;
  reducedMotion: boolean;
}) {
  const pulseR = useDerivedValue(() => {
    if (reducedMotion) return 38;
    return 34 + 6 * (0.5 + 0.5 * Math.sin(clock.value * 1.4));
  }, [clock, reducedMotion]);

  return (
    <Group>
      <Circle cx={46} cy={62} r={pulseR}>
        <RadialGradient
          c={vec(46, 62)}
          r={42}
          colors={[
            "rgba(255, 246, 205, 0.85)",
            "rgba(245, 212, 132, 0.32)",
            "rgba(245, 212, 132, 0)",
          ]}
        />
      </Circle>
      <Line
        p1={vec(16, 62)}
        p2={vec(76, 62)}
        strokeWidth={1.4}
        strokeCap="round"
        color="rgba(245, 212, 132, 0.55)"
      />
      <Line
        p1={vec(46, 26)}
        p2={vec(46, 38)}
        strokeWidth={1.8}
        strokeCap="round"
        color="rgba(255, 240, 185, 0.85)"
      />
      <Line
        p1={vec(28, 36)}
        p2={vec(35, 44)}
        strokeWidth={1.6}
        strokeCap="round"
        color="rgba(255, 240, 185, 0.72)"
      />
      <Line
        p1={vec(64, 36)}
        p2={vec(57, 44)}
        strokeWidth={1.6}
        strokeCap="round"
        color="rgba(255, 240, 185, 0.72)"
      />
    </Group>
  );
}

function PentecostFlameSkia({
  clock,
  reducedMotion,
}: {
  clock: SharedValue<number>;
  reducedMotion: boolean;
}) {
  const outerFlame = useMemo(
    () =>
      Skia.Path.MakeFromSVGString(
        "M 46 18 C 46 18 62 34 62 50 C 62 61 55 71 46 74 C 37 71 30 61 30 50 C 30 42 34 36 39 31 C 39 37 42 40 44 41 C 42 33 44 25 46 18 Z"
      ) ?? Skia.Path.Make(),
    []
  );

  const glowOp = useDerivedValue(() => {
    if (reducedMotion) return 0.55;
    return 0.42 + 0.34 * (0.5 + 0.5 * Math.sin(clock.value * 2.2));
  }, [clock, reducedMotion]);

  return (
    <Group>
      <Circle cx={46} cy={48} r={28} color="#f5a858" opacity={glowOp}>
        <BlurMask blur={10} style="normal" />
      </Circle>
      <Path path={outerFlame}>
        <LinearGradient
          start={vec(46, 18)}
          end={vec(46, 74)}
          colors={["#ffe094", "#eb8c44", "#a8361c"]}
        />
      </Path>
      <Circle cx={46} cy={56} r={5.5} color="#fff2c2" opacity={0.85}>
        <BlurMask blur={2.2} style="normal" />
      </Circle>
    </Group>
  );
}

function ThanksgivingWheatSkia({
  clock,
  reducedMotion,
}: {
  clock: SharedValue<number>;
  reducedMotion: boolean;
}) {
  const stalk = useMemo(
    () =>
      Skia.Path.MakeFromSVGString(
        "M 48 74 Q 44 48 48 20 M 48 30 Q 37 28 34 21 M 48 30 Q 59 28 62 21 M 47 42 Q 36 40 33 33 M 47 42 Q 58 40 61 33 M 46 54 Q 36 52 33 45 M 46 54 Q 56 52 59 45"
      ) ?? Skia.Path.Make(),
    []
  );

  const glowOp = useDerivedValue(() => {
    if (reducedMotion) return 0.35;
    return 0.25 + 0.18 * (0.5 + 0.5 * Math.sin(clock.value * 1.4));
  }, [clock, reducedMotion]);

  return (
    <Group>
      <Circle cx={48} cy={44} r={28} color="#f2cd82" opacity={glowOp}>
        <BlurMask blur={10} style="normal" />
      </Circle>
      <Path
        path={stalk}
        style="stroke"
        strokeWidth={2.2}
        strokeCap="round"
        color="#f2cd82"
      />
    </Group>
  );
}

function PassionSilentCrossSkia() {
  return (
    <Group>
      <Circle cx={48} cy={40} r={24}>
        <RadialGradient
          c={vec(48, 40)}
          r={24}
          colors={["rgba(235, 208, 142, 0.20)", "rgba(0, 0, 0, 0)"]}
        />
      </Circle>
      <Line
        p1={vec(48, 18)}
        p2={vec(48, 66)}
        strokeWidth={2.2}
        strokeCap="round"
        color="rgba(235, 208, 142, 0.45)"
      />
      <Line
        p1={vec(34, 34)}
        p2={vec(62, 34)}
        strokeWidth={2.2}
        strokeCap="round"
        color="rgba(235, 208, 142, 0.45)"
      />
    </Group>
  );
}

/**
 * Họa tiết nổi GPU theo từng kỳ lễ gắn bên trong thẻ Tiếp tục đọc.
 * Mùa Giáng Sinh: Cây thông 3 tầng phủ tuyết + 6 đèn bloom tỏa sáng + Sao Bết-lê-hem.
 */
export function SkiaSeasonalCornerArt({
  season,
  visible,
  clock,
  reducedMotion,
}: SkiaSeasonalCornerArtProps) {
  if (!visible || season === "default") return null;

  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={styles.wrap}
    >
      <Canvas style={{ width: ART_W, height: ART_H }}>
        {season === "christmas" ? (
          <ChristmasTreeSkia clock={clock} reducedMotion={reducedMotion} />
        ) : season === "new_year" ? (
          <BlossomBranchSkia clock={clock} reducedMotion={reducedMotion} />
        ) : season === "easter" ? (
          <EasterSunriseSkia clock={clock} reducedMotion={reducedMotion} />
        ) : season === "pentecost" ? (
          <PentecostFlameSkia clock={clock} reducedMotion={reducedMotion} />
        ) : season === "thanksgiving" ? (
          <ThanksgivingWheatSkia clock={clock} reducedMotion={reducedMotion} />
        ) : (
          <PassionSilentCrossSkia />
        )}
      </Canvas>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: "absolute",
    right: 58,
    bottom: -2,
    width: ART_W,
    height: ART_H,
    zIndex: 2,
  },
});
