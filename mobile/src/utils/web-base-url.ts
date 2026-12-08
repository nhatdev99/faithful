/**
 * Xác định đường dẫn gốc (baseUrl) khi ứng dụng chạy dưới dạng Expo Web.
 * - Khi host trong Next.js tại `/m`: trả về `"/m"`
 * - Khi chạy độc lập qua `expo start --web` ở root `/`: trả về `""`
 */
export function getWebBasePath(): string {
  const configured = (process.env.EXPO_PUBLIC_WEB_BASE_URL ?? "")
    .trim()
    .replace(/\/+$/, "");

  if (configured) {
    return configured.startsWith("/") ? configured : `/${configured}`;
  }

  if (typeof window !== "undefined" && window.location?.pathname) {
    const path = window.location.pathname;
    if (path === "/m" || path.startsWith("/m/")) {
      return "/m";
    }
  }

  return "";
}

/**
 * Tạo URL đầy đủ tới tài nguyên tĩnh trong `public/` (vd `/wasm/sql-wasm.wasm` -> `/m/wasm/sql-wasm.wasm`).
 */
export function resolveWebAssetUrl(assetPath: string): string {
  const normalized = assetPath.startsWith("/") ? assetPath : `/${assetPath}`;
  const base = getWebBasePath();
  if (!base) return normalized;
  if (normalized === base || normalized.startsWith(`${base}/`)) {
    return normalized;
  }
  return `${base}${normalized}`;
}

/**
 * Điều hướng trình duyệt rời khỏi SPA `/m` sang một trang Next.js cùng tên miền
 * (vd `/app?mode=web`, `/`, `/install`, `/policies`).
 */
export function navigateToMainSite(targetPath: string): void {
  if (typeof window === "undefined") return;
  const normalized = targetPath.startsWith("/") ? targetPath : `/${targetPath}`;
  window.location.assign(normalized);
}
