import {
  FlipType,
  ImageManipulator,
  SaveFormat,
} from "expo-image-manipulator";
import { Image as RNImage } from "react-native";
import {
  computeExportResizeTarget,
  CropRotation,
  NormalizedCropRect,
  normalizedCropToPixelRect,
} from "../utils/image-crop-math";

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

/**
 * Thực thi xoay → lật ngang → cắt pixel chuẩn xác bằng expo-image-manipulator (API hướng đối tượng SDK 58).
 * Bước 1 render ảnh đã xoay/lật để lấy kích thước pixel thật (tránh tuyệt đối lệch EXIF orientation trên iPhone).
 * Bước 2 cắt trực tiếp từ native ImageRef trong bộ nhớ, thu gọn nếu vượt quá 2160px và lưu JPEG chất lượng cao.
 */
export async function cropPhotoWithTransform({
  uri,
  rotation,
  flipHorizontal,
  normalizedCrop,
  maxOutputEdge = 2160,
}: CropPhotoParams): Promise<CroppedPhotoOutput> {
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
