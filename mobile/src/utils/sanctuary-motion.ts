/**
 * Hệ thống hằng số và hàm toán học thuần (không phụ thuộc React Native) cho
 * chuyển động phong cách "Sanctuary Calm" của Trung Tín:
 * - Nhanh, điềm tĩnh (180–280ms), lò xo đầm êm (high-damping, không nảy lố).
 * - Tách thuần TS để dễ kiểm thử bằng Vitest trên Node và tái sử dụng trên cả
 *   iOS native lẫn Expo Web `/m`.
 */

import { getBookMeta } from "../constants/book-index";

export const SANCTUARY_TIMING = {
  fast: 180,
  normal: 230,
  calm: 280,
  progress: 640,
  pulseHalf: 320,
  pulseFade: 620,
  ripple: 640,
} as const;

export const SANCTUARY_SPRING = {
  damping: 26,
  stiffness: 280,
  mass: 0.9,
} as const;

export interface ChapterCoordinate {
  bookId: string;
  chapter: number;
}

/**
 * Xác định chiều chuyển chương Kinh Thánh theo thứ tự chuẩn 66 sách:
 * - `1`: tiến tới (trang mới trượt nhẹ từ phải sang trái)
 * - `-1`: lùi lại (trang mới trượt nhẹ từ trái sang phải)
 * - `0`: cùng vị trí hoặc lần mở đầu tiên
 */
export function computeChapterTransitionDirection(
  prev: ChapterCoordinate | null,
  next: ChapterCoordinate
): -1 | 0 | 1 {
  if (!prev) return 0;
  if (prev.bookId === next.bookId && prev.chapter === next.chapter) {
    return 0;
  }

  const prevOrder = getBookMeta(prev.bookId)?.order ?? 0;
  const nextOrder = getBookMeta(next.bookId)?.order ?? 0;

  if (nextOrder !== prevOrder) {
    return nextOrder > prevOrder ? 1 : -1;
  }

  return next.chapter > prev.chapter ? 1 : -1;
}

/**
 * Tính tọa độ và độ rộng cho viên nền trượt (Sliding Pill) hoặc vạch chỉ báo
 * bên trong thanh chia đều N mục.
 */
export function computeSlidingPillBounds(
  containerWidth: number,
  itemCount: number,
  activeIndex: number,
  insetPadding = 3
): { width: number; translateX: number } {
  if (
    !Number.isFinite(containerWidth) ||
    containerWidth <= insetPadding * 2 ||
    itemCount <= 0
  ) {
    return { width: 0, translateX: 0 };
  }

  const innerWidth = containerWidth - insetPadding * 2;
  const slotWidth = innerWidth / itemCount;
  const clampedIdx = Math.max(0, Math.min(itemCount - 1, activeIndex));

  return {
    width: slotWidth,
    translateX: clampedIdx * slotWidth,
  };
}

/**
 * Tính vị trí vạch vàng mảnh căn giữa ở đỉnh mỗi mục Bottom Tab.
 */
export function computeTabHairlineBounds(
  tabBarWidth: number,
  tabCount: number,
  activeIndex: number,
  widthRatio = 0.44
): { width: number; translateX: number } {
  if (!Number.isFinite(tabBarWidth) || tabBarWidth <= 0 || tabCount <= 0) {
    return { width: 0, translateX: 0 };
  }

  const slotWidth = tabBarWidth / tabCount;
  const indicatorWidth = Math.max(24, Math.min(52, slotWidth * widthRatio));
  const clampedIdx = Math.max(0, Math.min(tabCount - 1, activeIndex));
  const translateX = clampedIdx * slotWidth + (slotWidth - indicatorWidth) / 2;

  return {
    width: indicatorWidth,
    translateX,
  };
}

/**
 * Tính hiệu ứng Parallax (khi cuộn xuống) & Stretchy Header (khi kéo vượt đỉnh iOS)
 * cho ảnh bìa bài giảng `SermonCoverBanner`.
 */
export function computeCoverParallaxTransform(
  scrollY: number,
  bannerHeight: number
): { translateY: number; scale: number } {
  "worklet";
  const safeScroll = Number.isFinite(scrollY) ? scrollY : 0;
  const safeHeight = Math.max(120, Number.isFinite(bannerHeight) ? bannerHeight : 252);

  if (safeScroll < 0) {
    // Kéo vượt đỉnh trên iOS -> ảnh bìa phóng nhẹ tự nhiên (stretchy header)
    const pull = Math.abs(safeScroll);
    const scale = 1 + Math.min(0.32, pull / safeHeight);
    return {
      translateY: safeScroll * 0.45,
      scale,
    };
  }

  if (safeScroll > 0) {
    // Cuộn xuống đọc bài -> ảnh trượt chậm hơn chữ (0.4x) tạo chiều sâu tạp chí
    const maxShift = safeHeight * 0.45;
    return {
      translateY: Math.min(maxShift, safeScroll * 0.4),
      scale: 1,
    };
  }

  return { translateY: 0, scale: 1 };
}

/**
 * Tính độ trễ (ms) tạo làn sóng nhẹ theo cột cho lịch nhiệt 16 tuần / cả năm,
 * luôn tự nén trần tổng thời gian để lịch cả năm (53 cột) vẫn hoàn tất nhanh gọn.
 */
export function computeHeatmapColumnDelay(
  columnIndex: number,
  totalColumns: number,
  perColumnMs = 14,
  maxWaveMs = 240
): number {
  if (columnIndex <= 0 || totalColumns <= 1) return 0;
  const clampedIdx = Math.min(columnIndex, totalColumns - 1);
  const effectiveStep = Math.min(
    perColumnMs,
    maxWaveMs / Math.max(1, totalColumns - 1)
  );
  return Math.round(clampedIdx * effectiveStep);
}
