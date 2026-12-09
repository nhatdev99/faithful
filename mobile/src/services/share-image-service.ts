import { File } from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import { toPng } from "html-to-image";
import { ComponentRef, RefObject } from "react";
import { Platform, View } from "react-native";
import { captureRef } from "react-native-view-shot";
import { downloadBrowserFile } from "../utils/web-file-helpers";

const GALLERY_ALBUM_NAME = "Trung Tín";

async function dataUriToPngBlob(dataUri: string): Promise<Blob> {
  const res = await fetch(dataUri);
  return res.blob();
}

/**
 * Chụp thẻ câu Kinh Thánh thành ảnh PNG chất lượng cao lưu tạm trên thiết bị
 * (hoặc ảnh PNG data URI qua html-to-image trên trình duyệt Web).
 */
export async function captureVerseCardImage(
  cardRef: RefObject<ComponentRef<typeof View> | null>,
  options: { width: number; height: number }
): Promise<string> {
  if (!cardRef.current) {
    throw new Error("Không thể tạo hình ảnh lúc này.");
  }

  if (Platform.OS === "web") {
    const node = cardRef.current as unknown as HTMLElement;
    return toPng(node, {
      cacheBust: true,
      pixelRatio: 2,
      fetchRequestInit: { mode: "cors" },
    });
  }

  const uri = await captureRef(cardRef as RefObject<ComponentRef<typeof View>>, {
    format: "png",
    quality: 1,
    result: "tmpfile",
    width: options.width,
    height: options.height,
  });

  return uri;
}

/**
 * Mở bảng chia sẻ của thiết bị để gửi ảnh sang Zalo, Messenger, Facebook...
 * Trên Web ưu tiên Web Share API (file PNG) hoặc tải ảnh PNG về máy.
 */
export async function shareCapturedImage(imageUri: string): Promise<void> {
  if (Platform.OS === "web") {
    const blob = await dataUriToPngBlob(imageUri);
    const fileName = `trung-tin-loi-chua-${Date.now()}.png`;
    if (
      typeof navigator !== "undefined" &&
      typeof window !== "undefined" &&
      "File" in window &&
      typeof navigator.share === "function"
    ) {
      const pngFile = new window.File([blob], fileName, { type: "image/png" });
      if (navigator.canShare?.({ files: [pngFile] })) {
        await navigator.share({
          title: "Lời Chúa — Faithful Trung Tín",
          files: [pngFile],
        });
        return;
      }
    }
    downloadBrowserFile(blob, fileName, "image/png");
    return;
  }

  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error("Thiết bị không hỗ trợ chia sẻ hình ảnh.");
  }

  await Sharing.shareAsync(imageUri, {
    mimeType: "image/png",
    dialogTitle: "Chia sẻ Lời Chúa",
    UTI: "public.png",
  });
}

/**
 * Lưu hình ảnh câu Kinh Thánh vào thư viện ảnh thiết bị (album "Trung Tín")
 * hoặc tải tệp PNG trực tiếp trên Web.
 */
export async function saveCapturedImageToGallery(imageUri: string): Promise<void> {
  if (Platform.OS === "web") {
    const blob = await dataUriToPngBlob(imageUri);
    downloadBrowserFile(blob, `trung-tin-loi-chua-${Date.now()}.png`, "image/png");
    return;
  }

  const permission = await MediaLibrary.requestPermissionsAsync();
  if (!permission.granted) {
    throw new Error("Cần cấp quyền thư viện ảnh để lưu hình.");
  }

  const existingAlbum = await MediaLibrary.Album.get(GALLERY_ALBUM_NAME);
  if (existingAlbum) {
    await MediaLibrary.Asset.create(imageUri, existingAlbum);
  } else {
    const asset = await MediaLibrary.Asset.create(imageUri);
    try {
      await MediaLibrary.Album.create(GALLERY_ALBUM_NAME, [asset], false);
    } catch {
      // Nếu thiết bị hạn chế tạo album riêng, ảnh vẫn đã được lưu an toàn trong thư viện chính
    }
  }
}

/**
 * Xóa tệp ảnh tạm sau khi chia sẻ/lưu xong để tiết kiệm bộ nhớ thiết bị.
 */
export function cleanupTempImage(imageUri: string | null | undefined): void {
  if (!imageUri || Platform.OS === "web") return;
  try {
    const file = new File(imageUri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Bỏ qua nếu hệ điều hành đã tự dọn
  }
}
