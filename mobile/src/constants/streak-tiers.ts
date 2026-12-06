import { ArmorTier } from "../types";

/**
 * Hệ thống 9 cấp "Mọi Khí Giới Của Đức Chúa Trời" bám sát nguyên văn
 * Ê-phê-sô 6:10–18 (Kinh Thánh bản Truyền Thống 1926).
 *
 * Quy tắc kỷ luật: Cấp khí giới phản ánh đúng chuỗi ngày đọc liên tiếp hiện tại.
 * Nếu gián đoạn 1 ngày, chuỗi về 0 và người đọc bắt đầu trang bị lại từ đầu.
 */
export const ARMOR_TIERS: ArmorTier[] = [
  {
    id: "strength",
    level: 1,
    minDays: 1,
    name: "Mạnh Dạn Trong Chúa",
    shortName: "Mạnh Dạn",
    subtitle: "Khởi đầu bước đi mỗi ngày nhờ sức toàn năng của Ngài",
    verseRef: "Ê-phê-sô 6:10",
    bookId: "eph",
    chapter: 6,
    verse: 10,
    verseText:
      "Vả lại, anh em phải làm mạnh dạn trong Chúa, nhờ sức toàn năng của Ngài.",
  },
  {
    id: "belt",
    level: 2,
    minDays: 3,
    name: "Dây Nịt Lẽ Thật",
    shortName: "Dây Nịt",
    subtitle: "Lấy Lời chân thật làm nền tảng vững vàng",
    verseRef: "Ê-phê-sô 6:14",
    bookId: "eph",
    chapter: 6,
    verse: 14,
    verseText:
      "Vậy, hãy đứng vững, lấy lẽ thật làm dây nịt lưng, mặc lấy giáp bằng sự công bình.",
  },
  {
    id: "breastplate",
    level: 3,
    minDays: 7,
    name: "Giáp Công Bình",
    shortName: "Giáp Công Bình",
    subtitle: "Tròn 1 tuần gìn giữ tấm lòng trong sự công bình của Chúa",
    verseRef: "Ê-phê-sô 6:14",
    bookId: "eph",
    chapter: 6,
    verse: 14,
    verseText:
      "Vậy, hãy đứng vững, lấy lẽ thật làm dây nịt lưng, mặc lấy giáp bằng sự công bình.",
  },
  {
    id: "shoes",
    level: 4,
    minDays: 14,
    name: "Giày Tin Lành Bình An",
    shortName: "Giày Bình An",
    subtitle: "Tròn 2 tuần sẵn sàng bước đi trong bình an của Tin Lành",
    verseRef: "Ê-phê-sô 6:15",
    bookId: "eph",
    chapter: 6,
    verse: 15,
    verseText: "Dùng sự sẵn sàng của Tin lành bình an mà làm giày dép.",
  },
  {
    id: "shield",
    level: 5,
    minDays: 30,
    name: "Thuẫn Đức Tin",
    shortName: "Thuẫn Đức Tin",
    subtitle: "Trọn 1 tháng bền lòng, dập tắt mọi tên lửa của kẻ dữ",
    verseRef: "Ê-phê-sô 6:16",
    bookId: "eph",
    chapter: 6,
    verse: 16,
    verseText:
      "Lại phải lấy thêm đức tin làm thuẫn, nhờ đó anh em có thể dập tắt được các tên lửa của kẻ dữ.",
  },
  {
    id: "helmet",
    level: 6,
    minDays: 60,
    name: "Mão Trụ Cứu Chuộc",
    shortName: "Mão Trụ",
    subtitle: "2 tháng bảo vệ tâm trí trong ân điển cứu chuộc",
    verseRef: "Ê-phê-sô 6:17",
    bookId: "eph",
    chapter: 6,
    verse: 17,
    verseText:
      "Cũng hãy lấy sự cứu chuộc làm mão trụ, và cầm gươm của Đức Thánh Linh, là lời Đức Chúa Trời.",
  },
  {
    id: "sword",
    level: 7,
    minDays: 90,
    name: "Gươm Của Đức Thánh Linh",
    shortName: "Gươm Lời Chúa",
    subtitle: "Trọn 1 quý nhuần nhuyễn Lời Đức Chúa Trời hằng ngày",
    verseRef: "Ê-phê-sô 6:17",
    bookId: "eph",
    chapter: 6,
    verse: 17,
    verseText:
      "Cũng hãy lấy sự cứu chuộc làm mão trụ, và cầm gươm của Đức Thánh Linh, là lời Đức Chúa Trời.",
  },
  {
    id: "watchful",
    level: 8,
    minDays: 180,
    name: "Tỉnh Thức Bền Đỗ",
    shortName: "Tỉnh Thức",
    subtitle: "Nửa năm bền đỗ trọn vẹn trong Lời Chúa và sự cầu nguyện",
    verseRef: "Ê-phê-sô 6:18",
    bookId: "eph",
    chapter: 6,
    verse: 18,
    verseText:
      "Hãy nhờ Đức Thánh Linh, thường thường làm đủ mọi thứ cầu nguyện và nài xin. Hãy dùng sự bền đỗ trọn vẹn mà tỉnh thức về điều đó, và cầu nguyện cho hết thảy các thánh đồ.",
  },
  {
    id: "full_armor",
    level: 9,
    minDays: 365,
    name: "Trọn Bộ Khí Giới",
    shortName: "Trọn Khí Giới",
    subtitle: "Trọn 1 năm trung tín, đứng vững vàng trong mọi khí giới",
    verseRef: "Ê-phê-sô 6:13",
    bookId: "eph",
    chapter: 6,
    verse: 13,
    verseText:
      "Vậy nên, hãy lấy mọi khí giới của Đức Chúa Trời, hầu cho trong ngày khốn nạn, anh em có thể cự địch lại, và khi thắng hơn mọi sự rồi, anh em được đứng vững vàng.",
  },
];

export const ARMOR_STARTER_PROMPT = {
  title: "Sẵn sàng trang bị",
  subtitle: "Đọc Kinh Thánh hôm nay để nhận món khí giới đầu tiên",
  verseRef: "Ê-phê-sô 6:11",
  verseText:
    "Hãy mang lấy mọi khí giới của Đức Chúa Trời, để được đứng vững mà địch cùng mưu kế của ma quỉ.",
} as const;

export interface ArmorProgressSummary {
  currentTier: ArmorTier | null;
  nextTier: ArmorTier | null;
  daysToNext: number;
  progressRatio: number; // 0..1 towards nextTier (1 when maxed)
  masteryYear: number; // >= 2 when streak >= 730 days
  displayTitle: string;
}

/**
 * Tính trạng thái Khí giới hiện tại dựa trên chuỗi ngày đọc liên tiếp.
 */
export function getArmorProgress(currentStreak: number): ArmorProgressSummary {
  const days = Math.max(0, Math.floor(currentStreak));

  let currentTier: ArmorTier | null = null;
  for (const tier of ARMOR_TIERS) {
    if (days >= tier.minDays) {
      currentTier = tier;
    } else {
      break;
    }
  }

  const nextTier = ARMOR_TIERS.find((t) => t.minDays > days) ?? null;

  if (!currentTier) {
    return {
      currentTier: null,
      nextTier: ARMOR_TIERS[0],
      daysToNext: Math.max(1, ARMOR_TIERS[0].minDays - days),
      progressRatio: 0,
      masteryYear: 0,
      displayTitle: ARMOR_STARTER_PROMPT.title,
    };
  }

  if (!nextTier) {
    const masteryYear = Math.floor(days / 365);
    const displayTitle =
      masteryYear >= 2
        ? `${currentTier.name} • Năm ${masteryYear}`
        : currentTier.name;

    return {
      currentTier,
      nextTier: null,
      daysToNext: 0,
      progressRatio: 1,
      masteryYear,
      displayTitle,
    };
  }

  const span = Math.max(1, nextTier.minDays - currentTier.minDays);
  const progressRatio = Math.max(
    0,
    Math.min(1, (days - currentTier.minDays) / span)
  );

  return {
    currentTier,
    nextTier,
    daysToNext: nextTier.minDays - days,
    progressRatio,
    masteryYear: 0,
    displayTitle: currentTier.name,
  };
}

/**
 * Kiểm tra xem bước nhảy từ previousStreak -> nextStreak có vừa mở khóa món Khí giới mới không.
 */
export function getNewlyUnlockedArmorTier(
  previousStreak: number,
  nextStreak: number
): ArmorTier | null {
  if (nextStreak <= previousStreak) return null;
  const prevTier = getArmorProgress(previousStreak).currentTier;
  const nextTier = getArmorProgress(nextStreak).currentTier;
  if (!nextTier) return null;
  if (!prevTier || nextTier.level > prevTier.level) {
    return nextTier;
  }
  return null;
}

/**
 * Chuẩn hóa nội dung câu Kinh Thánh khi hiển thị liền mạch:
 * loại bỏ khoảng trắng thừa đầu/cuối và gom nhiều khoảng trắng liên tiếp thành 1 khoảng trắng gọn.
 */
export function formatContinuousVerseText(text: string): string {
  return text.replace(/[\u2003\t]+/g, " ").replace(/\s+/g, " ").trim();
}
