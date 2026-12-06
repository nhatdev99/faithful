import {
  SeasonalThemeId,
  SeasonEffectIntensity,
  ThemeMode,
} from "../types";

export type SeasonalParticleKind =
  | "none"
  | "snow"
  | "blossom"
  | "light_rise"
  | "ember_rise"
  | "leaf";

export type ParticleDepthLayer = 0 | 1 | 2; // 0: far bokeh, 1: mid soft, 2: near crisp

export interface SeasonalParticleSpec {
  id: number;
  layer: ParticleDepthLayer;
  /** Horizontal anchor ratio in [0.04, 0.96] */
  xRatio: number;
  /** Initial vertical offset ratio in [0, 1] */
  yPhase: number;
  /** Vertical speed in px/sec */
  speed: number;
  /** Sinusoidal horizontal drift amplitude in px */
  driftAmp: number;
  /** Drift angular frequency */
  driftFreq: number;
  /** Phase offset in radians */
  phase: number;
  /** Base radius in px */
  size: number;
  /** Rotation speed in rad/sec */
  rotSpeed: number;
  /** Secondary color variant */
  altTone: boolean;
}

export interface SnowCapVisualPalette {
  gradTop: string;
  gradMid: string;
  gradBottom: string;
  outerShadow: string;
  innerFrost: string;
  crestHighlight: string;
  icicleTop: string;
  icicleBottom: string;
  glintColor: string;
  powderDotColor: string;
}

export interface SeasonalSkyAura {
  innerColor: string;
  midColor: string;
  centerXRatio: number;
}

/**
 * Xác định loại hạt nổi theo kỳ lễ.
 * Mùa Thương Khó (`passion`) và Mặc định (`default`) luôn là `none` để giữ sự tĩnh lặng.
 */
export function getSeasonalParticleKind(
  season: SeasonalThemeId
): SeasonalParticleKind {
  switch (season) {
    case "christmas":
      return "snow";
    case "new_year":
      return "blossom";
    case "easter":
      return "light_rise";
    case "pentecost":
      return "ember_rise";
    case "thanksgiving":
      return "leaf";
    case "passion":
    case "default":
    default:
      return "none";
  }
}

export function getParticleCountForIntensity(
  season: SeasonalThemeId,
  intensity: SeasonEffectIntensity
): number {
  if (intensity === "off") return 0;
  const kind = getSeasonalParticleKind(season);
  if (kind === "none") return 0;
  if (kind === "snow") {
    return intensity === "festive" ? 30 : 14;
  }
  return intensity === "festive" ? 20 : 10;
}

/**
 * Bộ tạo số giả ngẫu nhiên cố định (mulberry32) để layout hạt nhất quán và test được.
 */
function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function generateSeasonalParticles(
  season: SeasonalThemeId,
  intensity: SeasonEffectIntensity
): SeasonalParticleSpec[] {
  const count = getParticleCountForIntensity(season, intensity);
  if (count === 0) return [];

  const kind = getSeasonalParticleKind(season);
  const seedBase =
    season === "christmas"
      ? 1225
      : season === "new_year"
        ? 101
        : season === "easter"
          ? 412
          : season === "pentecost"
            ? 520
            : 1031;

  const rng = createSeededRng(seedBase + (intensity === "festive" ? 77 : 19));
  const farCutoff = Math.floor(count * 0.36);
  const midCutoff = Math.floor(count * 0.76);

  return Array.from({ length: count }, (_, id) => {
    const layer: ParticleDepthLayer =
      id < farCutoff ? 0 : id < midCutoff ? 1 : 2;

    const isRising = kind === "light_rise" || kind === "ember_rise";
    const speedBase =
      layer === 0
        ? isRising
          ? 14
          : 17
        : layer === 1
          ? isRising
            ? 22
            : 28
          : isRising
            ? 30
            : 43;

    const sizeBase =
      kind === "snow"
        ? layer === 0
          ? 4.6 + rng() * 3.2
          : layer === 1
            ? 2.4 + rng() * 2.0
            : 5.2 + rng() * 2.6
        : layer === 0
          ? 3.2 + rng() * 2.4
          : layer === 1
            ? 3.4 + rng() * 2.0
            : 4.8 + rng() * 2.2;

    return {
      id,
      layer,
      xRatio: 0.04 + rng() * 0.92,
      yPhase: rng(),
      speed: speedBase + rng() * (layer === 2 ? 14 : 9),
      driftAmp: layer === 0 ? 8 + rng() * 5 : layer === 1 ? 14 + rng() * 7 : 20 + rng() * 8,
      driftFreq: 0.55 + layer * 0.25 + rng() * 0.3,
      phase: rng() * Math.PI * 2,
      size: sizeBase,
      rotSpeed: (rng() - 0.5) * (layer === 2 ? 1.5 : 0.7),
      altTone: rng() > 0.52,
    };
  });
}

/**
 * Bảng chất liệu tuyết phủ 3D cho từng nền Sáng / Giấy ấm / Tối
 * Đảm bảo nổi khối rõ trên nền Sáng (#f6f6ea) & lung linh trên nền Tối (#1c1e15).
 */
export function getSnowCapPalette(
  mode: ThemeMode,
  variant: "lightCard" | "darkCard"
): SnowCapVisualPalette {
  if (variant === "darkCard") {
    return {
      gradTop: "#ffffff",
      gradMid: "#eaf6fc",
      gradBottom: "#bedae8",
      outerShadow: "rgba(3, 18, 12, 0.42)",
      innerFrost: "rgba(116, 169, 194, 0.48)",
      crestHighlight: "rgba(255, 255, 255, 0.96)",
      icicleTop: "rgba(232, 247, 255, 0.88)",
      icicleBottom: "rgba(182, 224, 244, 0.22)",
      glintColor: "#fffef5",
      powderDotColor: "rgba(236, 248, 255, 0.85)",
    };
  }

  if (mode === "dark") {
    return {
      gradTop: "#ffffff",
      gradMid: "#e1f0f8",
      gradBottom: "#b1cfe0",
      outerShadow: "rgba(0, 0, 0, 0.55)",
      innerFrost: "rgba(96, 146, 173, 0.45)",
      crestHighlight: "rgba(255, 255, 255, 0.92)",
      icicleTop: "rgba(220, 240, 252, 0.82)",
      icicleBottom: "rgba(170, 210, 232, 0.18)",
      glintColor: "#ffffff",
      powderDotColor: "rgba(226, 242, 252, 0.75)",
    };
  }

  if (mode === "sepia") {
    return {
      gradTop: "#ffffff",
      gradMid: "#f3f8fb",
      gradBottom: "#cfe2ec",
      outerShadow: "rgba(26, 48, 38, 0.22)",
      innerFrost: "rgba(130, 174, 196, 0.42)",
      crestHighlight: "rgba(255, 255, 255, 0.98)",
      icicleTop: "rgba(232, 246, 252, 0.85)",
      icicleBottom: "rgba(182, 218, 234, 0.2)",
      glintColor: "#fffdf0",
      powderDotColor: "rgba(255, 255, 255, 0.9)",
    };
  }

  // Light parchment surface (#f6f6ea) & white card (#ffffff)
  return {
    gradTop: "#ffffff",
    gradMid: "#edf6fb",
    gradBottom: "#c4dce8",
    outerShadow: "rgba(16, 54, 41, 0.24)",
    innerFrost: "rgba(118, 166, 189, 0.44)",
    crestHighlight: "rgba(255, 255, 255, 0.98)",
    icicleTop: "rgba(226, 244, 252, 0.84)",
    icicleBottom: "rgba(165, 208, 228, 0.2)",
    glintColor: "#fffef2",
    powderDotColor: "rgba(222, 240, 248, 0.9)",
  };
}

export function getSeasonalSkyAura(
  season: SeasonalThemeId,
  mode: ThemeMode
): SeasonalSkyAura | null {
  if (season === "default") return null;
  const isDark = mode === "dark";

  switch (season) {
    case "christmas":
      return {
        innerColor: isDark
          ? "rgba(244, 210, 132, 0.20)"
          : "rgba(176, 216, 232, 0.34)",
        midColor: isDark
          ? "rgba(24, 84, 62, 0.18)"
          : "rgba(244, 210, 132, 0.12)",
        centerXRatio: 0.65,
      };
    case "new_year":
      return {
        innerColor: isDark
          ? "rgba(247, 198, 104, 0.18)"
          : "rgba(245, 198, 102, 0.22)",
        midColor: isDark
          ? "rgba(138, 34, 29, 0.14)"
          : "rgba(196, 62, 48, 0.06)",
        centerXRatio: 0.52,
      };
    case "easter":
      return {
        innerColor: isDark
          ? "rgba(245, 212, 132, 0.22)"
          : "rgba(245, 212, 132, 0.28)",
        midColor: "rgba(245, 212, 132, 0.05)",
        centerXRatio: 0.5,
      };
    case "pentecost":
      return {
        innerColor: isDark
          ? "rgba(247, 178, 114, 0.18)"
          : "rgba(232, 138, 79, 0.16)",
        midColor: "rgba(133, 54, 18, 0.05)",
        centerXRatio: 0.55,
      };
    case "thanksgiving":
      return {
        innerColor: isDark
          ? "rgba(235, 183, 106, 0.16)"
          : "rgba(217, 154, 66, 0.18)",
        midColor: "rgba(125, 73, 13, 0.05)",
        centerXRatio: 0.48,
      };
    case "passion":
      return {
        innerColor: isDark
          ? "rgba(164, 120, 218, 0.14)"
          : "rgba(75, 40, 104, 0.07)",
        midColor: "rgba(46, 22, 71, 0.02)",
        centerXRatio: 0.5,
      };
  }
}

/**
 * Tạo đường cong SVG tuyết phủ ôm sát 2 góc bo tròn (`borderRadius`) phía trên của thẻ.
 * Độ cao gọn (~14-18px) để nổi khối xốp đẹp mắt mà tuyệt đối không che nội dung thẻ.
 */
export function buildSnowCapPathString(
  width: number,
  cornerRadius = 18
): string {
  const w = Math.max(120, width);
  const r = Math.min(cornerRadius, w * 0.12);
  // Mép trái ôm cong xuống góc bo tròn ~19px, lên đỉnh xốp lượn 3 nhịp, rồi ôm cong góc phải
  return [
    `M 1.5 ${(r + 5).toFixed(1)}`,
    `Q 1.5 6.5 ${(r + 2).toFixed(1)} 5.5`,
    `C ${(w * 0.16).toFixed(1)} 1.2, ${(w * 0.24).toFixed(1)} 2.8, ${(w * 0.32).toFixed(1)} 6.8`,
    `C ${(w * 0.41).toFixed(1)} 10.6, ${(w * 0.49).toFixed(1)} 2.2, ${(w * 0.60).toFixed(1)} 5.8`,
    `C ${(w * 0.71).toFixed(1)} 9.4, ${(w * 0.80).toFixed(1)} 1.6, ${(w - r - 2).toFixed(1)} 5.5`,
    `Q ${(w - 1.5).toFixed(1)} 6.5 ${(w - 1.5).toFixed(1)} ${(r + 5).toFixed(1)}`,
    // Đường gờ tuyết mặt dưới mềm mại, tạo 2-3 giọt rủ nhẹ tự nhiên
    `C ${(w - 4).toFixed(1)} ${(r + 7.5).toFixed(1)}, ${(w - r * 0.65).toFixed(1)} 14.5, ${(w * 0.86).toFixed(1)} 14.2`,
    `C ${(w * 0.79).toFixed(1)} 19.2, ${(w * 0.73).toFixed(1)} 12.6, ${(w * 0.64).toFixed(1)} 15.2`,
    `C ${(w * 0.55).toFixed(1)} 17.8, ${(w * 0.46).toFixed(1)} 12.2, ${(w * 0.36).toFixed(1)} 16.4`,
    `C ${(w * 0.27).toFixed(1)} 20.2, ${(w * 0.20).toFixed(1)} 13.0, ${(w * 0.12).toFixed(1)} 15.0`,
    `C ${(r * 0.65).toFixed(1)} 15.6, 4.0 ${(r + 7.5).toFixed(1)}, 1.5 ${(r + 5).toFixed(1)}`,
    "Z",
  ].join(" ");
}

/**
 * Đường sáng phản chiếu đỉnh tuyết xốp (chạy theo sống đỉnh trên của lớp tuyết phủ).
 */
export function buildSnowCrestHighlightPath(
  width: number,
  cornerRadius = 18
): string {
  const w = Math.max(120, width);
  const r = Math.min(cornerRadius, w * 0.12);
  return [
    `M ${(r * 0.85).toFixed(1)} 8.0`,
    `C ${(w * 0.17).toFixed(1)} 3.2, ${(w * 0.25).toFixed(1)} 4.6, ${(w * 0.32).toFixed(1)} 8.2`,
    `C ${(w * 0.41).toFixed(1)} 11.4, ${(w * 0.49).toFixed(1)} 4.0, ${(w * 0.60).toFixed(1)} 7.2`,
    `C ${(w * 0.71).toFixed(1)} 10.4, ${(w * 0.80).toFixed(1)} 3.4, ${(w - r * 0.85).toFixed(1)} 8.0`,
  ].join(" ");
}

/**
 * Giọt băng thủy tinh mảnh treo dưới rìa tuyết (chỉ dùng cho thẻ tối `Tiếp tục đọc`).
 */
export function buildIciclePath(
  cx: number,
  topY: number,
  halfWidth: number,
  length: number
): string {
  return [
    `M ${(cx - halfWidth).toFixed(1)} ${topY.toFixed(1)}`,
    `Q ${(cx - halfWidth * 0.4).toFixed(1)} ${(topY + length * 0.55).toFixed(1)}, ${cx.toFixed(1)} ${(topY + length).toFixed(1)}`,
    `Q ${(cx + halfWidth * 0.4).toFixed(1)} ${(topY + length * 0.55).toFixed(1)}, ${(cx + halfWidth).toFixed(1)} ${topY.toFixed(1)}`,
    "Z",
  ].join(" ");
}

/**
 * Bông tuyết tinh thể 6 nhánh đặt tại tâm (0, 0).
 */
export function buildSnowflakeCrystalPath(radius: number): string {
  const parts: string[] = [];
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const px = -sin;
    const py = cos;

    const x1 = -radius * cos;
    const y1 = -radius * sin;
    const x2 = radius * cos;
    const y2 = radius * sin;
    parts.push(`M ${x1.toFixed(2)} ${y1.toFixed(2)} L ${x2.toFixed(2)} ${y2.toFixed(2)}`);

    // Nhánh tinh thể phụ hai đầu
    for (const dir of [-1, 1]) {
      const bx = dir * radius * 0.56 * cos;
      const by = dir * radius * 0.56 * sin;
      const tipX = dir * radius * 0.82 * cos;
      const tipY = dir * radius * 0.82 * sin;
      const wing = radius * 0.25;
      parts.push(
        `M ${bx.toFixed(2)} ${by.toFixed(2)} L ${(tipX + px * wing).toFixed(2)} ${(tipY + py * wing).toFixed(2)}`
      );
      parts.push(
        `M ${bx.toFixed(2)} ${by.toFixed(2)} L ${(tipX - px * wing).toFixed(2)} ${(tipY - py * wing).toFixed(2)}`
      );
    }
  }
  return parts.join(" ");
}

/**
 * Ngôi sao 4 cánh Bết-lê-hem đặt tại tâm (cx, cy).
 */
export function buildFourPointStarPath(
  cx: number,
  cy: number,
  outerR: number,
  innerR: number
): string {
  return [
    `M ${cx.toFixed(2)} ${(cy - outerR).toFixed(2)}`,
    `L ${(cx + innerR).toFixed(2)} ${(cy - innerR).toFixed(2)}`,
    `L ${(cx + outerR).toFixed(2)} ${cy.toFixed(2)}`,
    `L ${(cx + innerR).toFixed(2)} ${(cy + innerR).toFixed(2)}`,
    `L ${cx.toFixed(2)} ${(cy + outerR).toFixed(2)}`,
    `L ${(cx - innerR).toFixed(2)} ${(cy + innerR).toFixed(2)}`,
    `L ${(cx - outerR).toFixed(2)} ${cy.toFixed(2)}`,
    `L ${(cx - innerR).toFixed(2)} ${(cy - innerR).toFixed(2)}`,
    "Z",
  ].join(" ");
}
