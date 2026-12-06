import { ShareRatio } from "../types";

export type CropModeId = "1:1" | "4:5" | "9:16" | "3:4" | "16:9" | "free";
export type CropRotation = 0 | 90 | 180 | 270;
export type CropCorner = "tl" | "tr" | "bl" | "br";

export interface CropModeOption {
  id: CropModeId;
  label: string;
  shortLabel: string;
  /** Chiều rộng / Chiều cao; null đối với chế độ cắt tự do */
  aspectRatio: number | null;
  /** Tỷ lệ thẻ chia sẻ tương ứng nếu khớp trực tiếp */
  directShareRatio: ShareRatio | null;
}

export const CROP_MODE_OPTIONS: CropModeOption[] = [
  {
    id: "1:1",
    label: "Vuông 1:1",
    shortLabel: "1:1",
    aspectRatio: 1,
    directShareRatio: "1:1",
  },
  {
    id: "4:5",
    label: "Chân dung 4:5",
    shortLabel: "4:5",
    aspectRatio: 4 / 5,
    directShareRatio: "4:5",
  },
  {
    id: "9:16",
    label: "Toàn màn 9:16",
    shortLabel: "9:16",
    aspectRatio: 9 / 16,
    directShareRatio: "9:16",
  },
  {
    id: "3:4",
    label: "Dọc 3:4",
    shortLabel: "3:4",
    aspectRatio: 3 / 4,
    directShareRatio: null,
  },
  {
    id: "16:9",
    label: "Ngang 16:9",
    shortLabel: "16:9",
    aspectRatio: 16 / 9,
    directShareRatio: null,
  },
  {
    id: "free",
    label: "Tự do",
    shortLabel: "Tự do",
    aspectRatio: null,
    directShareRatio: null,
  },
];

export interface RectBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface NormalizedCropRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PixelCropRect {
  originX: number;
  originY: number;
  width: number;
  height: number;
}

export interface StageLayoutMetrics {
  /** Khung hiển thị gốc (scale = 1) của ảnh đã xoay trong tọa độ sân khấu */
  imageBox: RectBox;
  /** Khung cắt mặc định trong tọa độ sân khấu */
  cropBox: RectBox;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  if (min > max) return min;
  return Math.max(min, Math.min(max, value));
}

export function nextClockwiseRotation(rotation: CropRotation): CropRotation {
  switch (rotation) {
    case 0:
      return 90;
    case 90:
      return 180;
    case 180:
      return 270;
    case 270:
    default:
      return 0;
  }
}

export function getOrientedDimensions(
  rawWidth: number,
  rawHeight: number,
  rotation: CropRotation
): { width: number; height: number } {
  const safeW = Math.max(1, Math.round(rawWidth || 1000));
  const safeH = Math.max(1, Math.round(rawHeight || 1000));
  if (rotation === 90 || rotation === 270) {
    return { width: safeH, height: safeW };
  }
  return { width: safeW, height: safeH };
}

export function getCropModeOption(mode: CropModeId): CropModeOption {
  return (
    CROP_MODE_OPTIONS.find((item) => item.id === mode) ?? CROP_MODE_OPTIONS[0]
  );
}

/**
 * Tính toán bố cục khung cắt & kích thước hiển thị ảnh trên sân khấu cắt ảnh.
 * - Với chế độ cố định tỷ lệ (`1:1`, `4:5`, `9:16`, `3:4`, `16:9`):
 *   Khung cắt căn giữa lớn nhất có thể, và ảnh phủ kín khung cắt (cover) để không bao giờ lộ viền đen.
 * - Với chế độ `free` (Tự do):
 *   Ảnh hiển thị trọn vẹn (contain) trong sân khấu, khung cắt mặc định thu vào 88% để dễ kéo 4 góc.
 */
export function computeStageLayout(
  stageWidth: number,
  stageHeight: number,
  orientedWidth: number,
  orientedHeight: number,
  mode: CropModeId,
  padding = 22
): StageLayoutMetrics {
  const availW = Math.max(120, stageWidth - padding * 2);
  const availH = Math.max(120, stageHeight - padding * 2);
  const safeImgW = Math.max(1, orientedWidth);
  const safeImgH = Math.max(1, orientedHeight);
  const option = getCropModeOption(mode);

  if (option.aspectRatio === null) {
    // Freeform mode: fit entire image inside available stage area
    const containScale = Math.min(availW / safeImgW, availH / safeImgH);
    const dispW = safeImgW * containScale;
    const dispH = safeImgH * containScale;
    const imgX = (stageWidth - dispW) / 2;
    const imgY = (stageHeight - dispH) / 2;

    const insetW = Math.min(dispW, Math.max(64, dispW * 0.88));
    const insetH = Math.min(dispH, Math.max(64, dispH * 0.88));
    const cropX = imgX + (dispW - insetW) / 2;
    const cropY = imgY + (dispH - insetH) / 2;

    return {
      imageBox: { x: imgX, y: imgY, width: dispW, height: dispH },
      cropBox: { x: cropX, y: cropY, width: insetW, height: insetH },
    };
  }

  // Fixed-aspect mode: maximize centered crop box, then cover it with oriented image
  const targetAspect = option.aspectRatio;
  let cropW = availW;
  let cropH = cropW / targetAspect;
  if (cropH > availH) {
    cropH = availH;
    cropW = cropH * targetAspect;
  }

  const cropX = (stageWidth - cropW) / 2;
  const cropY = (stageHeight - cropH) / 2;

  const coverScale = Math.max(cropW / safeImgW, cropH / safeImgH);
  const dispW = safeImgW * coverScale;
  const dispH = safeImgH * coverScale;
  const imgX = (stageWidth - dispW) / 2;
  const imgY = (stageHeight - dispH) / 2;

  return {
    imageBox: { x: imgX, y: imgY, width: dispW, height: dispH },
    cropBox: { x: cropX, y: cropY, width: cropW, height: cropH },
  };
}

/**
 * Giới hạn tọa độ kéo ảnh (tx, ty) sao cho ảnh sau khi thu phóng luôn phủ kín khung cắt cố định.
 */
export function clampPanOffset(
  tx: number,
  ty: number,
  scale: number,
  imageWidth: number,
  imageHeight: number,
  cropWidth: number,
  cropHeight: number
): { tx: number; ty: number; maxTx: number; maxTy: number } {
  const safeScale = Math.max(1, scale);
  const maxTx = Math.max(0, (imageWidth * safeScale - cropWidth) / 2);
  const maxTy = Math.max(0, (imageHeight * safeScale - cropHeight) / 2);
  return {
    tx: clampNumber(tx, -maxTx, maxTx),
    ty: clampNumber(ty, -maxTy, maxTy),
    maxTx,
    maxTy,
  };
}

/**
 * Giới hạn khung cắt Tự do luôn nằm gọn bên trong vùng ảnh hiển thị.
 */
export function clampFreeCropBox(
  box: RectBox,
  imageBox: RectBox,
  minSize = 64
): RectBox {
  const effMinW = Math.min(minSize, imageBox.width);
  const effMinH = Math.min(minSize, imageBox.height);

  const width = clampNumber(box.width, effMinW, imageBox.width);
  const height = clampNumber(box.height, effMinH, imageBox.height);
  const x = clampNumber(
    box.x,
    imageBox.x,
    imageBox.x + imageBox.width - width
  );
  const y = clampNumber(
    box.y,
    imageBox.y,
    imageBox.y + imageBox.height - height
  );

  return { x, y, width, height };
}

/**
 * Thay đổi kích thước khung cắt Tự do khi kéo một trong 4 góc (tl / tr / bl / br).
 */
export function resizeFreeCropBoxByCorner(
  startBox: RectBox,
  corner: CropCorner,
  dx: number,
  dy: number,
  imageBox: RectBox,
  minSize = 64
): RectBox {
  const effMinW = Math.min(minSize, imageBox.width);
  const effMinH = Math.min(minSize, imageBox.height);

  const imgLeft = imageBox.x;
  const imgTop = imageBox.y;
  const imgRight = imageBox.x + imageBox.width;
  const imgBottom = imageBox.y + imageBox.height;

  let left = startBox.x;
  let top = startBox.y;
  let right = startBox.x + startBox.width;
  let bottom = startBox.y + startBox.height;

  if (corner === "tl" || corner === "bl") {
    left = clampNumber(startBox.x + dx, imgLeft, right - effMinW);
  }
  if (corner === "tr" || corner === "br") {
    right = clampNumber(
      startBox.x + startBox.width + dx,
      left + effMinW,
      imgRight
    );
  }
  if (corner === "tl" || corner === "tr") {
    top = clampNumber(startBox.y + dy, imgTop, bottom - effMinH);
  }
  if (corner === "bl" || corner === "br") {
    bottom = clampNumber(
      startBox.y + startBox.height + dy,
      top + effMinH,
      imgBottom
    );
  }

  return {
    x: left,
    y: top,
    width: Math.max(effMinW, right - left),
    height: Math.max(effMinH, bottom - top),
  };
}

/**
 * Quy đổi vị trí & độ phóng đại ảnh ở chế độ tỷ lệ cố định sang vùng cắt chuẩn hóa [0..1].
 */
export function computeNormalizedCropFromFixedMode(
  imageWidth: number,
  imageHeight: number,
  cropWidth: number,
  cropHeight: number,
  scale: number,
  tx: number,
  ty: number
): NormalizedCropRect {
  const safeScale = Math.max(1, scale);
  const scaledW = Math.max(1, imageWidth * safeScale);
  const scaledH = Math.max(1, imageHeight * safeScale);
  const clamped = clampPanOffset(
    tx,
    ty,
    safeScale,
    imageWidth,
    imageHeight,
    cropWidth,
    cropHeight
  );

  const relLeft = (scaledW - cropWidth) / 2 - clamped.tx;
  const relTop = (scaledH - cropHeight) / 2 - clamped.ty;

  const x = clampNumber(relLeft / scaledW, 0, 1);
  const y = clampNumber(relTop / scaledH, 0, 1);
  const width = clampNumber(cropWidth / scaledW, 0.01, 1 - x);
  const height = clampNumber(cropHeight / scaledH, 0.01, 1 - y);

  return { x, y, width, height };
}

/**
 * Quy đổi khung cắt Tự do trong sân khấu sang vùng cắt chuẩn hóa [0..1] theo vùng ảnh hiển thị.
 */
export function computeNormalizedCropFromFreeMode(
  cropBox: RectBox,
  imageBox: RectBox
): NormalizedCropRect {
  const safeImgW = Math.max(1, imageBox.width);
  const safeImgH = Math.max(1, imageBox.height);
  const clamped = clampFreeCropBox(cropBox, imageBox, 16);

  const x = clampNumber((clamped.x - imageBox.x) / safeImgW, 0, 1);
  const y = clampNumber((clamped.y - imageBox.y) / safeImgH, 0, 1);
  const width = clampNumber(clamped.width / safeImgW, 0.01, 1 - x);
  const height = clampNumber(clamped.height / safeImgH, 0.01, 1 - y);

  return { x, y, width, height };
}

/**
 * Chuyển vùng cắt chuẩn hóa [0..1] sang tọa độ pixel nguyên hợp lệ 100% cho expo-image-manipulator.
 */
export function normalizedCropToPixelRect(
  norm: NormalizedCropRect,
  pixelWidth: number,
  pixelHeight: number
): PixelCropRect {
  const safeW = Math.max(1, Math.round(pixelWidth));
  const safeH = Math.max(1, Math.round(pixelHeight));

  const originX = clampNumber(Math.round(norm.x * safeW), 0, safeW - 1);
  const originY = clampNumber(Math.round(norm.y * safeH), 0, safeH - 1);
  const width = clampNumber(
    Math.round(norm.width * safeW),
    1,
    safeW - originX
  );
  const height = clampNumber(
    Math.round(norm.height * safeH),
    1,
    safeH - originY
  );

  return { originX, originY, width, height };
}

/**
 * Giảm kích thước mượt nếu ảnh sau cắt vượt quá cạnh dài tối đa (tránh tràn RAM trên ảnh 48MP).
 */
export function computeExportResizeTarget(
  cropPixelWidth: number,
  cropPixelHeight: number,
  maxLongEdge = 2160
): { width?: number; height?: number } | null {
  const longEdge = Math.max(cropPixelWidth, cropPixelHeight);
  if (longEdge <= maxLongEdge) return null;
  if (cropPixelWidth >= cropPixelHeight) {
    return { width: maxLongEdge };
  }
  return { height: maxLongEdge };
}
