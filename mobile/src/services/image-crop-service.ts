import {
  FlipType,
  ImageManipulator,
  SaveFormat,
} from "expo-image-manipulator";
import { Image as RNImage, Platform } from "react-native";
import {
  computeExportResizeTarget,
  CropRotation,
  NormalizedCropRect,
  normalizedCropToPixelRect,
} from "../utils/image-crop-math";
import { loadHtmlImage } from "../utils/web-file-helpers";

export interface CropPhotoParams {
  uri: string;
  rotation: CropRotation;
  flipHorizontal: boolean;
  normalizedCrop: NormalizedCropRect;
  maxOutputEdge?: number;
}

export interface CroppedPhotoOutput {
  uri: string;
  width: number;
  height: number;
}

function safeRelease(ref: unknown): void {
  if (
    ref &&
    typeof ref === "object" &&
    "release" in ref &&
    typeof (ref as { release?: unknown }).release === "function"
  ) {
    try {
      (ref as { release: () => void }).release();
    } catch {
      // Bỏ qua nếu bộ nhớ gốc đã tự giải phóng
    }
  }
}

/**
 * Đọc kích thước thực của ảnh (ưu tiên metadata từ ImagePicker, fallback sang Image.getSize).
 */
export function resolveImageDimensions(
  uri: string,
  hintWidth?: number | null,
  hintHeight?: number | null
): Promise<{ width: number; height: number }> {
  if (hintWidth && hintHeight && hintWidth > 0 && hintHeight > 0) {
    return Promise.resolve({ width: hintWidth, height: hintHeight });
  }
  if (Platform.OS === "web" && typeof window !== "undefined") {
    return loadHtmlImage(uri)
      .then((img) => ({
        width: img.naturalWidth || img.width || 1080,
        height: img.naturalHeight || img.height || 1080,
      }))
      .catch(() => ({ width: 1080, height: 1080 }));
  }
  return new Promise((resolve) => {
    RNImage.getSize(
      uri,
      (width, height) => {
        resolve({
          width: width > 0 ? width : 1080,
          height: height > 0 ? height : 1080,
        });
      },
      () => {
        resolve({ width: 1080, height: 1080 });
      }
    );
  });
}

async function cropPhotoOnWeb({
  uri,
  rotation,
  flipHorizontal,
  normalizedCrop,
  maxOutputEdge = 1600,
}: CropPhotoParams): Promise<CroppedPhotoOutput> {
  const img = await loadHtmlImage(uri);
  const srcW = img.naturalWidth || img.width || 1080;
  const srcH = img.naturalHeight || img.height || 1080;

  // Bước 1: vẽ ảnh sau xoay & lật ngang lên canvas trung gian
  const swapped = rotation === 90 || rotation === 270;
  const orientedW = swapped ? srcH : srcW;
  const orientedH = swapped ? srcW : srcH;

  const orientedCanvas = document.createElement("canvas");
  orientedCanvas.width = orientedW;
  orientedCanvas.height = orientedH;
  const oCtx = orientedCanvas.getContext("2d");
  if (!oCtx) {
    return { uri, width: srcW, height: srcH };
  }

  oCtx.translate(orientedW / 2, orientedH / 2);
  if (flipHorizontal) {
    oCtx.scale(-1, 1);
  }
  if (rotation !== 0) {
    oCtx.rotate((rotation * Math.PI) / 180);
  }
  oCtx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);

  // Bước 2: cắt đúng khung pixel chuẩn hóa & thu gọn kích thước xuất
  const pixelRect = normalizedCropToPixelRect(
    normalizedCrop,
    orientedW,
    orientedH
  );
  const resizeTarget = computeExportResizeTarget(
    pixelRect.width,
    pixelRect.height,
    maxOutputEdge
  );
  const outW = resizeTarget?.width ?? pixelRect.width;
  const outH = resizeTarget?.height ?? pixelRect.height;

  const outCanvas = document.createElement("canvas");
  outCanvas.width = outW;
  outCanvas.height = outH;
  const outCtx = outCanvas.getContext("2d");
  if (!outCtx) {
    return { uri, width: outW, height: outH };
  }

  outCtx.drawImage(
    orientedCanvas,
    pixelRect.originX,
    pixelRect.originY,
    pixelRect.width,
    pixelRect.height,
    0,
    0,
    outW,
    outH
  );

  const dataUri = outCanvas.toDataURL("image/jpeg", 0.88);
  return {
    uri: dataUri,
    width: outW,
    height: outH,
  };
}

/**
 * Thực thi xoay → lật ngang → cắt pixel chuẩn xác bằng expo-image-manipulator (native)
 * hoặc HTML5 Canvas 2D (trình duyệt Web).
 */
export async function cropPhotoWithTransform({
  uri,
  rotation,
  flipHorizontal,
  normalizedCrop,
  maxOutputEdge = 2160,
}: CropPhotoParams): Promise<CroppedPhotoOutput> {
  if (Platform.OS === "web" && typeof document !== "undefined") {
    return cropPhotoOnWeb({
      uri,
      rotation,
      flipHorizontal,
      normalizedCrop,
      maxOutputEdge: Math.min(maxOutputEdge, 1600),
    });
  }

  const orientCtx = ImageManipulator.manipulate(uri);
  let orientedRef: Awaited<ReturnType<typeof orientCtx.renderAsync>> | null =
    null;
  let cropCtx: ReturnType<typeof ImageManipulator.manipulate> | null = null;
  let croppedRef: Awaited<ReturnType<typeof orientCtx.renderAsync>> | null =
    null;

  try {
    if (rotation !== 0) {
      orientCtx.rotate(rotation);
    }
    if (flipHorizontal) {
      orientCtx.flip(FlipType.Horizontal);
    }

    orientedRef = await orientCtx.renderAsync();
    const pixelRect = normalizedCropToPixelRect(
      normalizedCrop,
      orientedRef.width,
      orientedRef.height
    );

    cropCtx = ImageManipulator.manipulate(orientedRef);
    cropCtx.crop(pixelRect);

    const resizeTarget = computeExportResizeTarget(
      pixelRect.width,
      pixelRect.height,
      maxOutputEdge
    );
    if (resizeTarget) {
      cropCtx.resize(resizeTarget);
    }

    croppedRef = await cropCtx.renderAsync();
    const saved = await croppedRef.saveAsync({
      compress: 0.92,
      format: SaveFormat.JPEG,
    });

    return {
      uri: saved.uri,
      width: saved.width,
      height: saved.height,
    };
  } finally {
    safeRelease(croppedRef);
    safeRelease(cropCtx);
    safeRelease(orientedRef);
    safeRelease(orientCtx);
  }
}
