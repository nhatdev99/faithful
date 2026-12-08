/**
 * Máy trạng thái thuần (không phụ thuộc React Native) điều khiển ẩn/hiện
 * Header & Bottom Tabs theo hướng cuộn cho các màn đọc dài (Kinh Thánh & Bài giảng).
 *
 * - Tích lũy khoảng cách cuộn từ điểm đổi hướng (anchorY) để cuộn chậm vẫn nhạy
 *   mà không bị giật khi rung tay 1–3px.
 * - Bỏ qua vùng kéo nảy (overscroll / rubber-band) ở đỉnh và đáy trang trên iOS.
 * - Tự giữ hiện khi nội dung ngắn không đủ cuộn hoặc đang ở sát đầu trang.
 */

export interface ScrollChromeSnapshot {
  offsetY: number;
  contentHeight: number;
  viewportHeight: number;
}

export interface ScrollChromeTrackerState {
  lastY: number;
  anchorY: number;
  direction: "idle" | "down" | "up";
  hidden: boolean;
}

export interface ScrollChromeOptions {
  enabled: boolean;
  hideThreshold?: number;
  showThreshold?: number;
  topSafeZone?: number;
  bottomBounceGuard?: number;
  minScrollableDelta?: number;
}

export const DEFAULT_HIDE_THRESHOLD = 16;
export const DEFAULT_SHOW_THRESHOLD = 10;
export const DEFAULT_TOP_SAFE_ZONE = 48;
export const DEFAULT_BOTTOM_BOUNCE_GUARD = 12;
export const DEFAULT_MIN_SCROLLABLE_DELTA = 64;

export function createScrollChromeState(): ScrollChromeTrackerState {
  return {
    lastY: 0,
    anchorY: 0,
    direction: "idle",
    hidden: false,
  };
}

export function stepScrollChrome(
  prev: ScrollChromeTrackerState,
  snapshot: ScrollChromeSnapshot,
  options: ScrollChromeOptions
): { next: ScrollChromeTrackerState; changed: boolean } {
  const hideThreshold = options.hideThreshold ?? DEFAULT_HIDE_THRESHOLD;
  const showThreshold = options.showThreshold ?? DEFAULT_SHOW_THRESHOLD;
  const topSafeZone = options.topSafeZone ?? DEFAULT_TOP_SAFE_ZONE;
  const bottomBounceGuard =
    options.bottomBounceGuard ?? DEFAULT_BOTTOM_BOUNCE_GUARD;
  const minScrollableDelta =
    options.minScrollableDelta ?? DEFAULT_MIN_SCROLLABLE_DELTA;

  const rawY = Number.isFinite(snapshot.offsetY) ? snapshot.offsetY : 0;
  const y = Math.max(0, rawY);
  const contentH = Number.isFinite(snapshot.contentHeight)
    ? snapshot.contentHeight
    : 0;
  const viewportH = Number.isFinite(snapshot.viewportHeight)
    ? snapshot.viewportHeight
    : 0;

  // 1. Khi người dùng tắt tùy chọn tự ẩn trong cài đặt -> luôn hiện
  if (!options.enabled) {
    const next: ScrollChromeTrackerState = {
      lastY: y,
      anchorY: y,
      direction: "idle",
      hidden: false,
    };
    return { next, changed: prev.hidden !== false };
  }

  // 2. Nếu nội dung ngắn không đủ cuộn (vd: Thi Thiên 117) -> luôn hiện
  const maxScroll = Math.max(0, contentH - viewportH);
  if (contentH > 0 && viewportH > 0 && maxScroll < minScrollableDelta) {
    const next: ScrollChromeTrackerState = {
      lastY: y,
      anchorY: y,
      direction: "idle",
      hidden: false,
    };
    return { next, changed: prev.hidden !== false };
  }

  // 3. Ở sát đầu trang (hoặc kéo nảy vượt trên đỉnh) -> luôn hiện
  if (rawY <= topSafeZone) {
    const next: ScrollChromeTrackerState = {
      lastY: y,
      anchorY: y,
      direction: "idle",
      hidden: false,
    };
    return { next, changed: prev.hidden !== false };
  }

  // 4. Bỏ qua vùng nảy cuối trang (iOS rubber-band) để tránh nhấp nháy
  if (maxScroll > 0 && rawY >= maxScroll - bottomBounceGuard) {
    return {
      next: {
        ...prev,
        lastY: y,
      },
      changed: false,
    };
  }

  const dy = y - prev.lastY;
  if (Math.abs(dy) < 0.5) {
    return { next: prev, changed: false };
  }

  if (dy > 0) {
    // Đang lướt xuống
    const anchorY = prev.direction === "down" ? prev.anchorY : prev.lastY;
    const distanceDown = y - anchorY;
    const nextHidden = prev.hidden || distanceDown >= hideThreshold;
    const next: ScrollChromeTrackerState = {
      lastY: y,
      anchorY,
      direction: "down",
      hidden: nextHidden,
    };
    return { next, changed: nextHidden !== prev.hidden };
  }

  // Đang lướt lên (dy < 0)
  const anchorY = prev.direction === "up" ? prev.anchorY : prev.lastY;
  const distanceUp = anchorY - y;
  const nextHidden = prev.hidden ? distanceUp < showThreshold : false;
  const next: ScrollChromeTrackerState = {
    lastY: y,
    anchorY,
    direction: "up",
    hidden: nextHidden,
  };
  return { next, changed: nextHidden !== prev.hidden };
}
