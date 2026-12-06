import React, { useEffect, useMemo, useRef, useState } from "react";
import { LayoutChangeEvent, StyleSheet, View } from "react-native";
import { SharedValue } from "react-native-reanimated";
import {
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

/**
 * Web preview adapter (HTML5 Canvas2D) cho SkiaCardSnowCap.
 * Trên iOS/Android native, Metro luôn đóng gói SkiaCardSnowCap.tsx dùng @shopify/react-native-skia GPU Metal/Vulkan.
 */
export function SkiaCardSnowCap({
  visible,
  variant,
  cornerRadius = 18,
  mode,
  reducedMotion,
}: SkiaCardSnowCapProps) {
  const [width, setWidth] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const palette = useMemo(
    () => getSnowCapPalette(mode, variant),
    [mode, variant]
  );

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextW = Math.round(event.nativeEvent.layout.width);
    if (nextW > 0 && Math.abs(nextW - width) > 2) {
      setWidth(nextW);
    }
  };

  useEffect(() => {
    if (!visible || width < 80) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(CAP_HEIGHT * dpr);

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const snowPath = new Path2D(buildSnowCapPathString(width, cornerRadius));
    const crestPath = new Path2D(buildSnowCrestHighlightPath(width, cornerRadius));
    const icicles =
      variant === "darkCard"
        ? [
            new Path2D(buildIciclePath(width * 0.27, 16.5, 2.1, 7.5)),
            new Path2D(buildIciclePath(width * 0.62, 14.5, 2.4, 9.2)),
            new Path2D(buildIciclePath(width * 0.81, 14.8, 1.8, 6.2)),
          ]
        : [];
    const glints = [
      { cx: width * 0.19, cy: 8.6, phase: 0.4 },
      { cx: width * 0.49, cy: 8.2, phase: 2.1 },
      { cx: width * 0.75, cy: 7.8, phase: 3.9 },
      { cx: width * 0.89, cy: 9.4, phase: 5.2 },
    ];

    let rafId = 0;
    const draw = (now: number) => {
      const t = now / 1000;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, CAP_HEIGHT);

      // Icicles
      if (icicles.length > 0) {
        const icGrad = ctx.createLinearGradient(0, 14, 0, 24);
        icGrad.addColorStop(0, palette.icicleTop);
        icGrad.addColorStop(1, palette.icicleBottom);
        ctx.fillStyle = icGrad;
        icicles.forEach((p) => ctx.fill(p));
      }

      // Main corner-hugging snowdrift with outer AO shadow
      ctx.save();
      ctx.shadowColor = palette.outerShadow;
      ctx.shadowBlur = 5.5;
      ctx.shadowOffsetY = 2.6;
      const grad = ctx.createLinearGradient(0, 2, 0, 20);
      grad.addColorStop(0, palette.gradTop);
      grad.addColorStop(0.55, palette.gradMid);
      grad.addColorStop(1, palette.gradBottom);
      ctx.fillStyle = grad;
      ctx.fill(snowPath);
      ctx.restore();

      // Crest highlight
      ctx.save();
      ctx.strokeStyle = palette.crestHighlight;
      ctx.lineWidth = 1.8;
      ctx.lineCap = "round";
      ctx.stroke(crestPath);
      ctx.restore();

      // Glints
      glints.forEach((g) => {
        const op = reducedMotion
          ? 0.45
          : Math.max(0, Math.sin(t * 2.1 + g.phase)) * 0.85;
        if (op <= 0.05) return;
        ctx.save();
        ctx.globalAlpha = op;
        ctx.strokeStyle = palette.glintColor;
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(g.cx - 3.2, g.cy);
        ctx.lineTo(g.cx + 3.2, g.cy);
        ctx.moveTo(g.cx, g.cy - 3.2);
        ctx.lineTo(g.cx, g.cy + 3.2);
        ctx.stroke();
        ctx.restore();
      });

      if (!reducedMotion) {
        rafId = requestAnimationFrame(draw);
      }
    };

    rafId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(rafId);
  }, [visible, width, cornerRadius, variant, palette, reducedMotion]);

  if (!visible) return null;

  return (
    <View
      pointerEvents="none"
      onLayout={handleLayout}
      style={styles.container}
    >
      {width > 0 ? (
        <canvas
          ref={canvasRef}
          style={{
            width,
            height: CAP_HEIGHT,
            display: "block",
            pointerEvents: "none",
          }}
        />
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
