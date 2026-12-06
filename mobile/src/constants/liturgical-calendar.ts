import { SeasonalThemeId } from "../types";

/**
 * Bảng tra ngày Mùng 1 Tết Nguyên Đán (Dương lịch) cho giai đoạn 2024–2050 (100% offline).
 * Format: [month (1-12), day (1-31)]
 */
const LUNAR_NEW_YEAR_TABLE: Record<number, [number, number]> = {
  2024: [2, 10],
  2025: [1, 29],
  2026: [2, 17],
  2027: [2, 6],
  2028: [1, 26],
  2029: [2, 13],
  2030: [2, 3],
  2031: [1, 23],
  2032: [2, 11],
  2033: [1, 31],
  2034: [2, 19],
  2035: [2, 8],
  2036: [1, 28],
  2037: [2, 15],
  2038: [2, 4],
  2039: [1, 24],
  2040: [2, 12],
  2041: [2, 1],
  2042: [1, 22],
  2043: [2, 10],
  2044: [1, 30],
  2045: [2, 17],
  2046: [2, 6],
  2047: [1, 26],
  2048: [2, 14],
  2049: [2, 2],
  2050: [1, 23],
};

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function isWithinInclusive(target: Date, start: Date, end: Date): boolean {
  const t = startOfDay(target).getTime();
  return t >= startOfDay(start).getTime() && t <= startOfDay(end).getTime();
}

/**
 * Thuật toán Meeus–Jones–Butcher Computus tính chính xác ngày Chúa Nhật Phục Sinh (lịch Dương/Tin Lành)
 * hoàn toàn offline cho mọi năm từ 1900 đến 2199.
 */
export function getEasterSunday(year: number): Date {
  const a = year % 19;
  const b = Math.floor(year / 100);
  const c = year % 100;
  const d = Math.floor(b / 4);
  const e = b % 4;
  const f = Math.floor((b + 8) / 25);
  const g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4);
  const k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31); // 3 = March, 4 = April
  const day = ((h + l - 7 * m + 114) % 31) + 1;
  return new Date(year, month - 1, day);
}

/**
 * Trả về ngày Thứ Sáu Thương Khó (Good Friday = Easter - 2 ngày).
 */
export function getGoodFriday(year: number): Date {
  return addDays(getEasterSunday(year), -2);
}

/**
 * Trả về ngày Lễ Thăng Thiên (Ascension Day = Easter + 39 ngày).
 */
export function getAscensionDay(year: number): Date {
  return addDays(getEasterSunday(year), 39);
}

/**
 * Trả về ngày Lễ Ngũ Tuần — Đức Thánh Linh Giáng Lâm (Pentecost = Easter + 49 ngày).
 */
export function getPentecostSunday(year: number): Date {
  return addDays(getEasterSunday(year), 49);
}

/**
 * Trả về ngày Mùng 1 Tết Nguyên Đán (nếu nằm trong bảng 2024–2050).
 */
export function getLunarNewYearDate(year: number): Date | null {
  const entry = LUNAR_NEW_YEAR_TABLE[year];
  if (!entry) return null;
  return new Date(year, entry[0] - 1, entry[1]);
}

export interface LiturgicalSeasonWindow {
  seasonId: Exclude<SeasonalThemeId, "default">;
  start: Date;
  end: Date;
}

/**
 * Trả về danh sách các khung thời gian kỳ lễ Tin Lành trong một năm dương lịch cụ thể.
 */
export function getLiturgicalWindowsForYear(year: number): LiturgicalSeasonWindow[] {
  const windows: LiturgicalSeasonWindow[] = [];

  // 1. Tân Niên Dương lịch (01/01 – 07/01)
  windows.push({
    seasonId: "new_year",
    start: new Date(year, 0, 1),
    end: new Date(year, 0, 7),
  });

  // 2. Xuân Cảm Tạ quanh Tết Nguyên Đán (25 tháng Chạp -> Mùng 10 tháng Giêng = Tet - 5 .. Tet + 9)
  const tet = getLunarNewYearDate(year);
  if (tet) {
    windows.push({
      seasonId: "new_year",
      start: addDays(tet, -5),
      end: addDays(tet, 9),
    });
  }

  // 3. Mùa Thương Khó (Tuần Thánh & 2 tuần suy gẫm thập tự giá: Easter - 14 .. Easter - 1)
  const easter = getEasterSunday(year);
  windows.push({
    seasonId: "passion",
    start: addDays(easter, -14),
    end: addDays(easter, -1),
  });

  // 4. Mùa Phục Sinh (Chúa Nhật Phục Sinh .. Easter + 14)
  windows.push({
    seasonId: "easter",
    start: easter,
    end: addDays(easter, 14),
  });

  // 5. Lễ Thăng Thiên & Lễ Ngũ Tuần (Easter + 39 .. Easter + 56, thường rơi trọn vào tháng 5)
  windows.push({
    seasonId: "pentecost",
    start: addDays(easter, 39),
    end: addDays(easter, 56),
  });

  // 6. Lễ Cảm Tạ & Mùa Gặt (01/10 – 14/11, gồm Kỷ niệm Cải Chánh 31/10)
  windows.push({
    seasonId: "thanksgiving",
    start: new Date(year, 9, 1),
    end: new Date(year, 10, 14),
  });

  // 7. Mùa Giáng Sinh (15/11 – 31/12)
  windows.push({
    seasonId: "christmas",
    start: new Date(year, 10, 15),
    end: new Date(year, 11, 31),
  });

  return windows;
}

export interface ActiveLiturgicalResolution {
  seasonId: SeasonalThemeId;
  activeWindow: LiturgicalSeasonWindow | null;
  nextWindow: LiturgicalSeasonWindow;
}

/**
 * Xác định kỳ lễ Tin Lành đang diễn ra cho ngày `now` và kỳ lễ kế tiếp gần nhất (100% offline).
 */
export function resolveActiveLiturgicalSeason(
  now: Date = new Date()
): ActiveLiturgicalResolution {
  const today = startOfDay(now);
  const year = today.getFullYear();

  const candidateWindows = [
    ...getLiturgicalWindowsForYear(year),
    ...getLiturgicalWindowsForYear(year + 1),
  ].sort((a, b) => a.start.getTime() - b.start.getTime());

  let activeWindow: LiturgicalSeasonWindow | null = null;
  for (const w of candidateWindows) {
    if (isWithinInclusive(today, w.start, w.end)) {
      activeWindow = w;
      break;
    }
  }

  const nextWindow =
    candidateWindows.find((w) => startOfDay(w.start).getTime() > today.getTime()) ??
    candidateWindows[0];

  return {
    seasonId: activeWindow ? activeWindow.seasonId : "default",
    activeWindow,
    nextWindow,
  };
}

export function formatDayMonthVi(date: Date): string {
  const d = String(date.getDate()).padStart(2, "0");
  const m = String(date.getMonth() + 1).padStart(2, "0");
  return `${d}/${m}`;
}
