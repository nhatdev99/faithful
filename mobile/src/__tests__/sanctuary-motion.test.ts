import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import {
  computeChapterTransitionDirection,
  computeCoverParallaxTransform,
  computeHeatmapColumnDelay,
  computeSlidingPillBounds,
  computeTabHairlineBounds,
} from "../utils/sanctuary-motion";

describe("Sanctuary Calm motion math helpers (sanctuary-motion.ts)", () => {
  it("computes canonical forward/backward chapter transition direction across chapters and books", () => {
    expect(
      computeChapterTransitionDirection(null, { bookId: "gi", chapter: 3 })
    ).toBe(0);

    expect(
      computeChapterTransitionDirection(
        { bookId: "gi", chapter: 3 },
        { bookId: "gi", chapter: 3 }
      )
    ).toBe(0);

    // Same book forward/backward
    expect(
      computeChapterTransitionDirection(
        { bookId: "gi", chapter: 3 },
        { bookId: "gi", chapter: 4 }
      )
    ).toBe(1);
    expect(
      computeChapterTransitionDirection(
        { bookId: "gi", chapter: 3 },
        { bookId: "gi", chapter: 2 }
      )
    ).toBe(-1);

    // Cross-book forward (Sáng Thế Ký -> Xuất Ê-díp-tô Ký) and backward (Khải Huyền -> Ma-thi-ơ)
    expect(
      computeChapterTransitionDirection(
        { bookId: "sa", chapter: 50 },
        { bookId: "xu", chapter: 1 }
      )
    ).toBe(1);
    expect(
      computeChapterTransitionDirection(
        { bookId: "kh", chapter: 22 },
        { bookId: "mat", chapter: 1 }
      )
    ).toBe(-1);
  });

  it("computes exact sliding pill and bottom-tab gold hairline geometry", () => {
    const pill = computeSlidingPillBounds(366, 4, 2, 3);
    expect(pill.width).toBe(90);
    expect(pill.translateX).toBe(180);

    // Clamps out-of-range indices safely
    expect(computeSlidingPillBounds(366, 4, 99, 3).translateX).toBe(270);
    expect(computeSlidingPillBounds(0, 4, 1, 3)).toEqual({
      width: 0,
      translateX: 0,
    });

    const hairline = computeTabHairlineBounds(400, 4, 1);
    expect(hairline.width).toBe(44);
    // Slot 1 spans [100, 200], centered 44px bar starts at 100 + (100 - 44)/2 = 128
    expect(hairline.translateX).toBe(128);
  });

  it("computes subtle 0.4x downward parallax and bounded iOS stretchy pull-down scale", () => {
    expect(computeCoverParallaxTransform(0, 252)).toEqual({
      translateY: 0,
      scale: 1,
    });

    const scrolledDown = computeCoverParallaxTransform(100, 252);
    expect(scrolledDown.translateY).toBe(40);
    expect(scrolledDown.scale).toBe(1);

    // Capped max shift prevents detaching artwork far off canvas
    const scrolledFar = computeCoverParallaxTransform(1000, 252);
    expect(scrolledFar.translateY).toBeCloseTo(252 * 0.45, 2);

    // Pull down overscroll stretches smoothly without exceeding 1.32x
    const pulled = computeCoverParallaxTransform(-63, 252);
    expect(pulled.scale).toBeCloseTo(1.25, 2);
    expect(pulled.translateY).toBeLessThan(0);

    const pulledExtreme = computeCoverParallaxTransform(-500, 252);
    expect(pulledExtreme.scale).toBeCloseTo(1.32, 2);
  });

  it("staggers 16-week heatmap wave cleanly and caps full-year wave duration", () => {
    expect(computeHeatmapColumnDelay(0, 16)).toBe(0);
    expect(computeHeatmapColumnDelay(5, 16)).toBe(70);
    expect(computeHeatmapColumnDelay(15, 16)).toBe(210);

    // 53-week full year stays smoothly capped <= 240ms
    expect(computeHeatmapColumnDelay(52, 53)).toBeLessThanOrEqual(240);
    expect(computeHeatmapColumnDelay(26, 53)).toBeGreaterThan(0);
  });

  it("guards against iOS Sermon tab crashes (worklet directive, FlashList keys, SVG absoluteFill)", () => {
    const motionSrc = readFileSync(
      resolve(__dirname, "../utils/sanctuary-motion.ts"),
      "utf8"
    );
    expect(motionSrc).toMatch(
      /function computeCoverParallaxTransform[\s\S]*?\{\s*"worklet";/
    );

    const bannerSrc = readFileSync(
      resolve(__dirname, "../components/sermon/SermonCoverBanner.tsx"),
      "utf8"
    );
    expect(bannerSrc).not.toMatch(/inset:\s*0/);
    expect(bannerSrc).toContain("ParallaxCoverLayer");

    const studySrc = readFileSync(
      resolve(__dirname, "../app/(tabs)/study.tsx"),
      "utf8"
    );
    expect(studySrc).toContain('key="study-verses"');
    expect(studySrc).toContain('key="study-notes"');
    expect(studySrc).toContain('key="study-sermons"');
    expect(studySrc).toContain('key="study-highlights"');
  });
});
