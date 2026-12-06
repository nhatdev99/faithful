import { File } from "expo-file-system";
import * as MediaLibrary from "expo-media-library";
import * as Sharing from "expo-sharing";
import { ComponentRef, RefObject } from "react";
import { View } from "react-native";
import { captureRef } from "react-native-view-shot";

const GALLERY_ALBUM_NAME = "Trung Tín";

/**
 * Chụp thẻ câu Kinh Thánh thành ảnh PNG chất lượng cao lưu tạm trên thiết bị.
 */
export async function captureVerseCardImage(
  cardRef: RefObject<ComponentRef<typeof View> | null>,
  options: { width: number; height: number }
): Promise<string> {
  if (!cardRef.current) {
    throw new Error("Không thể tạo hình ảnh lúc này.");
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
 */
export async function shareCapturedImage(imageUri: string): Promise<void> {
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
 * Lưu hình ảnh câu Kinh Thánh vào thư viện ảnh thiết bị (album "Trung Tín").
 */
export async function saveCapturedImageToGallery(imageUri: string): Promise<void> {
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
  if (!imageUri) return;
  try {
    const file = new File(imageUri);
    if (file.exists) {
      file.delete();
    }
  } catch {
    // Bỏ qua nếu hệ điều hành đã tự dọn
  }
}
