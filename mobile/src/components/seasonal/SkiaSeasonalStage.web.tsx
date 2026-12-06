import React, { useEffect, useMemo, useRef } from "react";
import { StyleSheet, useWindowDimensions, View } from "react-native";
import { SharedValue } from "react-native-reanimated";
import {
  buildSnowflakeCrystalPath,
  generateSeasonalParticles,
  getSeasonalParticleKind,
  getSeasonalSkyAura,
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

export function SkiaSeasonalSkyBackdrop({
  season,
  mode,
  visible,
  reducedMotion,
}: SkiaSeasonalSkyProps) {
  const { width } = useWindowDimensions();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const aura = useMemo(() => getSeasonalSkyAura(season, mode), [season, mode]);

  useEffect(() => {
    if (!visible || !aura || width <= 0) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(SKY_H * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const draw = (now: number) => {
      const t = now / 1000;
      const alpha = reducedMotion || season === "passion" ? 0.9 : 0.8 + 0.2 * Math.sin(t * 0.85);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, SKY_H);
      ctx.save();
      ctx.globalAlpha = alpha;
      const cx = width * aura.centerXRatio;
      const g = ctx.createRadialGradient(cx, 32, 6, cx, 32, width * 0.82);
      g.addColorStop(0, aura.innerColor);
      g.addColorStop(0.55, aura.midColor);
      g.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, width, SKY_H);
      ctx.restore();
      if (!reducedMotion && season !== "passion") {
        rafId = requestAnimationFrame(draw);
      }
    };
    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [visible, aura, width, reducedMotion, season]);

  if (!visible || !aura || width <= 0) return null;

  return (
    <View pointerEvents="none" style={styles.skyContainer}>
      <canvas
        ref={canvasRef}
        style={{ width, height: SKY_H, display: "block", pointerEvents: "none" }}
      />
    </View>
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

export function SkiaSeasonalParticlesOverlay({
  season,
  mode,
  intensity,
  active,
  reducedMotion,
}: SkiaSeasonalParticlesProps) {
  const { width, height } = useWindowDimensions();
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const kind = getSeasonalParticleKind(season);
  const particles = useMemo(
    () => generateSeasonalParticles(season, intensity),
    [season, intensity]
  );

  useEffect(() => {
    if (!active || reducedMotion || kind === "none" || particles.length === 0 || width <= 0 || height <= 0) {
      return;
    }
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const crystalPath = new Path2D(buildSnowflakeCrystalPath(6.5));
    const isDark = mode === "dark";
    const isRising = kind === "light_rise" || kind === "ember_rise";
    const spanH = height + 40;

    let rafId = 0;
    const draw = (now: number) => {
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        const rawTravel = (p.yPhase * spanH + t * p.speed) % spanH;
        const y = isRising ? height + 20 - rawTravel : rawTravel - 20;
        const x = p.xRatio * width + Math.sin(t * p.driftFreq + p.phase) * p.driftAmp;

        ctx.save();
        ctx.translate(x, y);

        if (kind === "snow") {
          if (p.layer === 0) {
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.45);
            g.addColorStop(0, isDark ? "rgba(230,245,255,0.48)" : "rgba(124,168,186,0.34)");
            g.addColorStop(1, "rgba(230,245,255,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.45, 0, Math.PI * 2);
            ctx.fill();
          } else if (p.layer === 1) {
            const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.6);
            g.addColorStop(0, isDark ? "rgba(255,255,255,0.88)" : "rgba(255,255,255,0.92)");
            g.addColorStop(0.55, isDark ? "rgba(215,238,255,0.36)" : "rgba(96,144,162,0.3)");
            g.addColorStop(1, "rgba(215,238,255,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, p.size * 1.6, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.rotate(t * p.rotSpeed + p.phase);
            const scale = p.size / 6.5;
            ctx.scale(scale, scale);
            ctx.globalAlpha = 0.68 + 0.3 * Math.sin(t * 2.6 + p.phase);
            ctx.strokeStyle = isDark ? "#f5fbff" : "#517c8e";
            ctx.lineWidth = 1.15;
            ctx.lineCap = "round";
            ctx.stroke(crystalPath);
            ctx.fillStyle = "#ffffff";
            ctx.beginPath();
            ctx.arc(0, 0, 1.3, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (kind === "blossom" || kind === "leaf") {
          ctx.rotate(t * p.rotSpeed + p.phase);
          ctx.globalAlpha = p.layer === 0 ? 0.36 : 0.78;
          ctx.fillStyle =
            kind === "blossom"
              ? p.altTone
                ? "#ffd659"
                : "#e86a5c"
              : p.altTone
                ? "#df9e3e"
                : "#b8682b";
          ctx.beginPath();
          ctx.ellipse(0, 0, p.size, p.size * 0.52, 0, 0, Math.PI * 2);
          ctx.fill();
        } else {
          const g = ctx.createRadialGradient(0, 0, 0, 0, 0, p.size * 1.8);
          g.addColorStop(
            0,
            kind === "ember_rise"
              ? "rgba(255, 174, 92, 0.8)"
              : "rgba(255, 240, 182, 0.85)"
          );
          g.addColorStop(1, "rgba(255, 224, 130, 0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(0, 0, p.size * 1.8, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      });

      rafId = requestAnimationFrame(draw);
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [active, reducedMotion, kind, particles, width, height, mode]);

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

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      <canvas
        ref={canvasRef}
        style={{ width, height, display: "block", pointerEvents: "none" }}
      />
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
