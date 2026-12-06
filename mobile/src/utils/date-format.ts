import { ShareDateFormat } from "../types";

export const WEEK_LABELS_VI = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"] as const;

export const FULL_WEEKDAY_VI = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
] as const;

function pad2(n: number): string {
  return String(n).padStart(2, "0");
}

/**
 * Trả về khóa ngày YYYY-MM-DD theo đúng giờ địa phương trên thiết bị
 * (khắc phục lỗi lệch ngày UTC khi đọc lúc sáng sớm ở Việt Nam).
 */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

/**
 * Trả về khóa ngày lùi lại N ngày theo giờ địa phương.
 */
export function getLocalDateKeyOffset(
  daysOffset: number,
  baseDate: Date = new Date()
): string {
  const d = new Date(
    baseDate.getFullYear(),
    baseDate.getMonth(),
    baseDate.getDate() + daysOffset
  );
  return getLocalDateKey(d);
}

/**
 * Định dạng thời gian chia sẻ in trên ảnh câu Kinh Thánh:
 * - compact: "05/12/2026 • 18:45"
 * - full:    "Thứ Bảy, 05/12/2026 • 18:45"
 */
export function formatShareTimestamp(
  date: Date = new Date(),
  format: ShareDateFormat = "compact"
): string {
  const dd = pad2(date.getDate());
  const mm = pad2(date.getMonth() + 1);
  const yyyy = date.getFullYear();
  const hh = pad2(date.getHours());
  const min = pad2(date.getMinutes());

  const compact = `${dd}/${mm}/${yyyy} • ${hh}:${min}`;
  if (format === "full") {
    const weekday = FULL_WEEKDAY_VI[date.getDay()] ?? "";
    return `${weekday}, ${compact}`;
  }
  return compact;
}

/**
 * Chuyển đổi an toàn khóa ngày YYYY-MM-DD thành Date theo giờ địa phương (tránh lệch 1 ngày do UTC).
 */
export function parseLocalDateKey(dateKey: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (match) {
    return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
  }
  return new Date(dateKey);
}

/**
 * Định dạng ngày ngắn tiếng Việt cho ghi chú / bài giảng / lịch sử.
 */
export function formatShortDateVi(isoOrDate: string | Date): string {
  const date =
    typeof isoOrDate === "string" ? parseLocalDateKey(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "";
  return `${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/**
 * Định dạng ngày đầy đủ có thứ tiếng Việt (VD: "Chủ Nhật, 06/12/2026").
 */
export function formatDateKeyFullVi(dateKey: string): string {
  const date = parseLocalDateKey(dateKey);
  if (Number.isNaN(date.getTime())) return dateKey;
  const weekday = FULL_WEEKDAY_VI[date.getDay()] ?? "";
  return `${weekday}, ${pad2(date.getDate())}/${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/**
 * Định dạng ngày tham gia / bắt đầu (VD: "Tháng 12/2026").
 */
export function formatMonthYearVi(isoOrDate: string | Date | null | undefined): string {
  if (!isoOrDate) return "Hôm nay";
  const date = typeof isoOrDate === "string" ? new Date(isoOrDate) : isoOrDate;
  if (Number.isNaN(date.getTime())) return "Hôm nay";
  return `Tháng ${pad2(date.getMonth() + 1)}/${date.getFullYear()}`;
}

/**
 * Định dạng giờ nhắc nhở HH:mm.
 */
export function formatTimeHHmm(hour: number, minute: number): string {
  return `${pad2(hour)}:${pad2(minute)}`;
}
