/// <reference types="node" />
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import {
  clampFreeCropBox,
  clampPanOffset,
  computeExportResizeTarget,
  computeNormalizedCropFromFixedMode,
  computeNormalizedCropFromFreeMode,
  computeStageLayout,
  CROP_MODE_OPTIONS,
  getOrientedDimensions,
  nextClockwiseRotation,
  normalizedCropToPixelRect,
  resizeFreeCropBoxByCorner,
} from "../utils/image-crop-math";

const MOBILE_ROOT = path.resolve(__dirname, "../..");

describe("Custom Photo Cropper Math & Guards", () => {
  it("disables system allowsEditing in share-verse.tsx and uses custom PhotoCropModal", () => {
    const src = fs.readFileSync(
      path.join(MOBILE_ROOT, "src", "app", "share-verse.tsx"),
      "utf8"
    );
    expect(src).toContain("allowsEditing: false");
    expect(src).not.toMatch(/allowsEditing:\s*true/);
    expect(src).toContain("PhotoCropModal");
  });

  it("rotates dimensions cleanly across 0/90/180/270 degrees", () => {
    expect(getOrientedDimensions(4000, 3000, 0)).toEqual({
      width: 4000,
      height: 3000,
    });
    expect(getOrientedDimensions(4000, 3000, 90)).toEqual({
      width: 3000,
      height: 4000,
    });
    expect(getOrientedDimensions(4000, 3000, 180)).toEqual({
      width: 4000,
      height: 3000,
    });
    expect(getOrientedDimensions(4000, 3000, 270)).toEqual({
      width: 3000,
      height: 4000,
    });
    expect(nextClockwiseRotation(0)).toBe(90);
    expect(nextClockwiseRotation(90)).toBe(180);
    expect(nextClockwiseRotation(180)).toBe(270);
    expect(nextClockwiseRotation(270)).toBe(0);
  });

  it("ensures oriented image always covers fixed-aspect cropBox across all preset ratios", () => {
    const fixedModes = CROP_MODE_OPTIONS.filter((m) => m.aspectRatio !== null);
    for (const mode of fixedModes) {
      for (const [imgW, imgH] of [
        [4032, 3024], // Landscape photo
        [3024, 4032], // Portrait photo
        [1080, 1080], // Square photo
        [1080, 2400], // Tall screenshot
      ]) {
        const { imageBox, cropBox } = computeStageLayout(
          393,
          500,
          imgW,
          imgH,
          mode.id
        );
        // Image must always fully cover the crop frame at scale=1 (zero black gaps)
        expect(imageBox.width + 0.01).toBeGreaterThanOrEqual(cropBox.width);
        expect(imageBox.height + 0.01).toBeGreaterThanOrEqual(cropBox.height);
        // Exact target aspect ratio
        expect(cropBox.width / cropBox.height).toBeCloseTo(
          mode.aspectRatio!,
          3
        );
      }
    }
  });

  it("clamps pan offsets and maps fixed-ratio crops strictly inside [0, 1] and valid integer pixel bounds", () => {
    const { imageBox, cropBox } = computeStageLayout(
      393,
      500,
      4000,
      3000,
      "9:16"
    );

    // Extreme pan attempts must be clamped cleanly
    const clamped = clampPanOffset(
      9999,
      -9999,
      2.5,
      imageBox.width,
      imageBox.height,
      cropBox.width,
      cropBox.height
    );
    expect(Math.abs(clamped.tx)).toBeLessThanOrEqual(clamped.maxTx + 0.001);
    expect(Math.abs(clamped.ty)).toBeLessThanOrEqual(clamped.maxTy + 0.001);

    const norm = computeNormalizedCropFromFixedMode(
      imageBox.width,
      imageBox.height,
      cropBox.width,
      cropBox.height,
      2.5,
      9999,
      -9999
    );
    expect(norm.x).toBeGreaterThanOrEqual(0);
    expect(norm.y).toBeGreaterThanOrEqual(0);
    expect(norm.x + norm.width).toBeLessThanOrEqual(1.0001);
    expect(norm.y + norm.height).toBeLessThanOrEqual(1.0001);

    const px = normalizedCropToPixelRect(norm, 4000, 3000);
    expect(px.originX).toBeGreaterThanOrEqual(0);
    expect(px.originY).toBeGreaterThanOrEqual(0);
    expect(px.width).toBeGreaterThanOrEqual(1);
    expect(px.height).toBeGreaterThanOrEqual(1);
    expect(px.originX + px.width).toBeLessThanOrEqual(4000);
    expect(px.originY + px.height).toBeLessThanOrEqual(3000);
  });

  it("clamps freeform crop box and corner drags strictly inside displayed image bounds", () => {
    const { imageBox, cropBox } = computeStageLayout(
      393,
      500,
      3000,
      4000,
      "free"
    );

    // Drag TL far outside top-left
    const resizedTL = resizeFreeCropBoxByCorner(
      cropBox,
      "tl",
      -500,
      -500,
      imageBox,
      72
    );
    expect(resizedTL.x).toBeCloseTo(imageBox.x, 2);
    expect(resizedTL.y).toBeCloseTo(imageBox.y, 2);

    // Drag BR far past TL (must respect minSize 72)
    const collapsed = resizeFreeCropBoxByCorner(
      cropBox,
      "br",
      -999,
      -999,
      imageBox,
      72
    );
    expect(collapsed.width).toBeGreaterThanOrEqual(72);
    expect(collapsed.height).toBeGreaterThanOrEqual(72);

    // Moving freeform box outside right edge must clamp inside imageBox
    const moved = clampFreeCropBox(
      { ...cropBox, x: imageBox.x + 9999, y: imageBox.y + 9999 },
      imageBox,
      72
    );
    expect(moved.x + moved.width).toBeLessThanOrEqual(
      imageBox.x + imageBox.width + 0.01
    );
    expect(moved.y + moved.height).toBeLessThanOrEqual(
      imageBox.y + imageBox.height + 0.01
    );

    const norm = computeNormalizedCropFromFreeMode(moved, imageBox);
    const px = normalizedCropToPixelRect(norm, 3000, 4000);
    expect(px.originX + px.width).toBeLessThanOrEqual(3000);
    expect(px.originY + px.height).toBeLessThanOrEqual(4000);
  });

  it("downscales ultra-high-res crops cleanly without touching normal sizes", () => {
    expect(computeExportResizeTarget(1080, 1920, 2160)).toBeNull();
    expect(computeExportResizeTarget(4000, 3000, 2160)).toEqual({
      width: 2160,
    });
    expect(computeExportResizeTarget(2700, 4800, 2160)).toEqual({
      height: 2160,
    });
  });
});
