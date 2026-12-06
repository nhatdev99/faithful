import React, { useEffect, useRef } from "react";
import { StyleSheet, View } from "react-native";
import { SharedValue } from "react-native-reanimated";
import { SeasonalThemeId } from "../../types";

export interface SkiaSeasonalCornerArtProps {
  season: SeasonalThemeId;
  visible: boolean;
  clock: SharedValue<number>;
  reducedMotion: boolean;
}

const ART_W = 88;
const ART_H = 82;

const CHRISTMAS_LIGHTS = [
  { x: 37, y: 33, core: "#fff2bd", glow: "rgba(255, 216, 107, 0.9)", p: 0.2 },
  { x: 50, y: 31, core: "#ffd1d7", glow: "rgba(255, 122, 138, 0.85)", p: 1.5 },
  { x: 32, y: 48, core: "#fff5cc", glow: "rgba(255, 223, 120, 0.9)", p: 2.7 },
  { x: 46, y: 45, core: "#ffe89e", glow: "rgba(255, 190, 79, 0.9)", p: 3.8 },
  { x: 57, y: 58, core: "#ffd1d7", glow: "rgba(255, 114, 132, 0.85)", p: 4.9 },
  { x: 34, y: 61, core: "#fff2bd", glow: "rgba(255, 216, 107, 0.9)", p: 5.9 },
];

/**
 * Web preview adapter (HTML5 Canvas2D) cho SkiaSeasonalCornerArt.
 */
export function SkiaSeasonalCornerArt({
  season,
  visible,
  reducedMotion,
}: SkiaSeasonalCornerArtProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!visible || season === "default") return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(ART_W * dpr);
    canvas.height = Math.round(ART_H * dpr);
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let rafId = 0;
    const draw = (now: number) => {
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, ART_W, ART_H);

      const cx = 44;

      if (season === "christmas") {
        const bgGlow = ctx.createRadialGradient(cx, 42, 4, cx, 42, 38);
        bgGlow.addColorStop(0, "rgba(247, 213, 116, 0.24)");
        bgGlow.addColorStop(0.6, "rgba(46, 148, 110, 0.14)");
        bgGlow.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = bgGlow;
        ctx.fillRect(0, 0, ART_W, ART_H);

        ctx.fillStyle = "#5e3a1e";
        ctx.fillRect(cx - 3.5, 67, 7, 13);

        const tiers = [
          { topY: 35, botY: 69, halfW: 26, cTop: "#2c8061", cBot: "#123f2f" },
          { topY: 24, botY: 53, halfW: 21, cTop: "#369472", cBot: "#184f3b" },
          { topY: 15, botY: 39, halfW: 15, cTop: "#42aa84", cBot: "#1f6149" },
        ];
        tiers.forEach((tier) => {
          const g = ctx.createLinearGradient(cx, tier.topY, cx, tier.botY);
          g.addColorStop(0, tier.cTop);
          g.addColorStop(1, tier.cBot);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.moveTo(cx, tier.topY);
          ctx.quadraticCurveTo(cx - tier.halfW * 0.5, tier.botY - 6, cx - tier.halfW, tier.botY);
          ctx.quadraticCurveTo(cx, tier.botY + 5, cx + tier.halfW, tier.botY);
          ctx.quadraticCurveTo(cx + tier.halfW * 0.5, tier.botY - 6, cx, tier.topY);
          ctx.closePath();
          ctx.fill();

          ctx.strokeStyle = "rgba(236, 248, 254, 0.78)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx - tier.halfW + 3, tier.botY - 1);
          ctx.quadraticCurveTo(cx - tier.halfW * 0.35, tier.botY + 3, cx, tier.botY + 1);
          ctx.quadraticCurveTo(cx + tier.halfW * 0.35, tier.botY + 3, cx + tier.halfW - 3, tier.botY - 1);
          ctx.stroke();
        });

        ctx.save();
        ctx.globalCompositeOperation = "lighter";
        CHRISTMAS_LIGHTS.forEach((l) => {
          const pulse = reducedMotion ? 0.65 : 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(t * 2.3 + l.p));
          const r = 6 + pulse * 4;
          const lg = ctx.createRadialGradient(l.x, l.y, 0.5, l.x, l.y, r);
          lg.addColorStop(0, l.glow);
          lg.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = lg;
          ctx.beginPath();
          ctx.arc(l.x, l.y, r, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = l.core;
          ctx.beginPath();
          ctx.arc(l.x, l.y, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });

        const sy = 13;
        const haloR = reducedMotion ? 15 : 13.5 + 4 * (0.5 + 0.5 * Math.sin(t * 2.0));
        const sg = ctx.createRadialGradient(cx, sy, 1, cx, sy, haloR);
        sg.addColorStop(0, "rgba(255, 250, 224, 1)");
        sg.addColorStop(0.35, "rgba(247, 213, 116, 0.72)");
        sg.addColorStop(1, "rgba(247, 213, 116, 0)");
        ctx.fillStyle = sg;
        ctx.beginPath();
        ctx.arc(cx, sy, haloR, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#fff9df";
        ctx.beginPath();
        ctx.moveTo(cx, sy - 8.2);
        ctx.lineTo(cx + 2.2, sy - 2.2);
        ctx.lineTo(cx + 8.2, sy);
        ctx.lineTo(cx + 2.2, sy + 2.2);
        ctx.lineTo(cx, sy + 8.2);
        ctx.lineTo(cx - 2.2, sy + 2.2);
        ctx.lineTo(cx - 8.2, sy);
        ctx.lineTo(cx - 2.2, sy - 2.2);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      } else if (season === "new_year") {
        ctx.strokeStyle = "#a66f3f";
        ctx.lineWidth = 2.4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(84, 78);
        ctx.quadraticCurveTo(56, 58, 34, 40);
        ctx.quadraticCurveTo(22, 30, 14, 18);
        ctx.stroke();
        [
          { x: 34, y: 40, r: 5 },
          { x: 64, y: 34, r: 4.4 },
          { x: 18, y: 23, r: 4.2 },
          { x: 54, y: 58, r: 4.5 },
        ].forEach((b) => {
          const g = ctx.createRadialGradient(b.x, b.y, 1, b.x, b.y, 12);
          g.addColorStop(0, "rgba(255, 220, 107, 0.5)");
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(b.x, b.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#ffdc6b";
          ctx.beginPath();
          ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = "#a62219";
          ctx.beginPath();
          ctx.arc(b.x, b.y, 1.5, 0, Math.PI * 2);
          ctx.fill();
        });
      } else if (season === "easter") {
        const g = ctx.createRadialGradient(46, 62, 4, 46, 62, 38);
        g.addColorStop(0, "rgba(255, 246, 205, 0.85)");
        g.addColorStop(0.4, "rgba(245, 212, 132, 0.32)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, ART_W, ART_H);
      } else if (season === "passion") {
        ctx.strokeStyle = "rgba(235, 208, 142, 0.45)";
        ctx.lineWidth = 2.2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(48, 18);
        ctx.lineTo(48, 66);
        ctx.moveTo(34, 34);
        ctx.lineTo(62, 34);
        ctx.stroke();
      } else {
        const g = ctx.createRadialGradient(46, 46, 4, 46, 46, 28);
        g.addColorStop(0, "rgba(245, 195, 110, 0.5)");
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, ART_W, ART_H);
      }

      if (!reducedMotion && season !== "passion") {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [season, visible, reducedMotion]);

  if (!visible || season === "default") return null;

  return (
    <View pointerEvents="none" style={styles.wrap}>
      <canvas
        ref={canvasRef}
        style={{
          width: ART_W,
          height: ART_H,
          display: "block",
          pointerEvents: "none",
        }}
      />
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
