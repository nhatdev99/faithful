import { Directory, File, Paths } from "expo-file-system";
import { getUserDb } from "../db/user-db";
import { LocalProfile } from "../types";
import {
  isWebBrowser,
  persistWebImageAsDataUri,
} from "../utils/web-file-helpers";

interface ProfileRow {
  name: string;
  bio: string;
  location: string;
  avatar_uri: string | null;
  created_at: string;
  updated_at: string;
}

const DEFAULT_PROFILE: LocalProfile = {
  name: "Bạn đọc Trung Tín",
  bio: "Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi.",
  location: "",
  avatarUri: null,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

export async function getLocalProfile(): Promise<LocalProfile> {
  const db = await getUserDb();
  const row = await db.getFirstAsync<ProfileRow>(
    "SELECT name, bio, location, avatar_uri, created_at, updated_at FROM local_profile WHERE id = 1"
  );

  if (!row) return DEFAULT_PROFILE;

  return {
    name: row.name || DEFAULT_PROFILE.name,
    bio: row.bio ?? DEFAULT_PROFILE.bio,
    location: row.location ?? "",
    avatarUri: row.avatar_uri,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Lưu bản sao ảnh đại diện vào thư mục bền vững của ứng dụng để không bị mất khi hệ điều hành dọn bộ nhớ tạm.
 */
export async function persistAvatarImage(sourceUri: string): Promise<string> {
  if (isWebBrowser()) {
    const persisted = await persistWebImageAsDataUri(sourceUri, {
      maxEdge: 320,
      quality: 0.84,
    });
    return persisted.uri;
  }
  try {
    const avatarDir = new Directory(Paths.document, "avatars");
    if (!avatarDir.exists) {
      avatarDir.create({ intermediates: true, idempotent: true });
    }

    const sourceFile = new File(sourceUri);
    const ext = sourceFile.extension || ".jpg";
    const destFile = new File(avatarDir, `avatar_${Date.now()}${ext}`);
    await sourceFile.copy(destFile, { overwrite: true });
    return destFile.uri;
  } catch {
    return sourceUri;
  }
}

export async function updateLocalProfile(updates: {
  name: string;
  bio: string;
  location: string;
  avatarUri: string | null;
}): Promise<LocalProfile> {
  const db = await getUserDb();
  const nowIso = new Date().toISOString();
  const safeName = updates.name.trim() || "Bạn đọc Trung Tín";
  const safeBio = updates.bio.trim();
  const safeLocation = updates.location.trim();

  await db.runAsync(
    `UPDATE local_profile
     SET name = ?, bio = ?, location = ?, avatar_uri = ?, updated_at = ?
     WHERE id = 1`,
    safeName,
    safeBio,
    safeLocation,
    updates.avatarUri,
    nowIso
  );

  return getLocalProfile();
}
