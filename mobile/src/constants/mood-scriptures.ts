import { DevotionMoodId } from "../types";

export interface MoodScriptureItem {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  reference: string;
  /** Nguyên văn trích từ bible_content.db (bản Truyền Thống 1925) */
  text: string;
}

export interface DevotionMoodMeta {
  id: DevotionMoodId;
  label: string;
  promptPlaceholder: string;
  encouragementLead: string;
  verses: MoodScriptureItem[];
}

export const DEVOTION_MOOD_LIST: DevotionMoodId[] = [
  "peaceful",
  "grateful",
  "tired",
  "anxious",
  "seeking",
];

export const DEVOTION_MOODS: Record<DevotionMoodId, DevotionMoodMeta> = {
  peaceful: {
    id: "peaceful",
    label: "Bình an",
    promptPlaceholder: "Ghi lại một điều khiến lòng bạn bình an hôm nay...",
    encouragementLead: "Lời Chúa giữ gìn sự bình an trong lòng bạn",
    verses: [
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 23,
        verse: 1,
        reference: "Thi Thiên 23:1",
        text: "Đức Giê-hô-va là Đấng chăn giữ tôi; tôi sẽ chẳng thiếu thốn gì.",
      },
      {
        bookId: "gi",
        bookName: "Giăng",
        chapter: 14,
        verse: 27,
        reference: "Giăng 14:27",
        text: "Ta để sự bình an lại cho các ngươi; ta ban sự bình an ta cho các ngươi; ta cho các ngươi sự bình an chẳng phải như thế gian cho. Lòng các ngươi chớ bối rối và đừng sợ hãi.",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 62,
        verse: 5,
        reference: "Thi Thiên 62:5",
        text: "Hỡi linh hồn ta, hãy nghỉ an nơi Đức Chúa Trời; Vì sự trông cậy ta ở nơi Ngài.",
      },
    ],
  },
  grateful: {
    id: "grateful",
    label: "Biết ơn",
    promptPlaceholder: "Hôm nay bạn biết ơn Chúa về điều gì?",
    encouragementLead: "Cùng dâng lời cảm tạ về sự thành tín của Ngài",
    verses: [
      {
        bookId: "ca",
        bookName: "Ca Thương",
        chapter: 3,
        verse: 23,
        reference: "Ca Thương 3:23",
        text: "Mỗi buổi sáng thì lại mới luôn, sự thành tín Ngài là lớn lắm.",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 136,
        verse: 1,
        reference: "Thi Thiên 136:1",
        text: "Hãy cảm tạ Đức Giê-hô-va, vì Ngài là thiện; Sự nhân từ Ngài còn đến đời đời.",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 103,
        verse: 2,
        reference: "Thi Thiên 103:2",
        text: "Hỡi linh hồn ta, hãy ngợi khen Đức Giê-hô-va, Chớ quên các ân huệ của Ngài.",
      },
    ],
  },
  tired: {
    id: "tired",
    label: "Mệt mỏi",
    promptPlaceholder: "Điều gì đang làm bạn kiệt sức? Hãy trao gánh ấy cho Chúa...",
    encouragementLead: "Lời Chúa bổ sức mới cho tâm linh bạn",
    verses: [
      {
        bookId: "mat",
        bookName: "Ma-thi-ơ",
        chapter: 11,
        verse: 28,
        reference: "Ma-thi-ơ 11:28",
        text: "Hỡi những kẻ mệt mỏi và gánh nặng, hãy đến cùng ta, ta sẽ cho các ngươi được yên nghỉ.",
      },
      {
        bookId: "es",
        bookName: "Ê-sai",
        chapter: 40,
        verse: 31,
        reference: "Ê-sai 40:31",
        text: "Nhưng ai trông đợi Đức Giê-hô-va thì chắc được sức mới, cất cánh bay cao như chim ưng; chạy mà không mệt nhọc, đi mà không mòn mỏi.",
      },
      {
        bookId: "2co",
        bookName: "II Cô-rinh-tô",
        chapter: 12,
        verse: 9,
        reference: "II Cô-rinh-tô 12:9",
        text: "Nhưng Chúa phán rằng: Ân điển ta đủ cho ngươi rồi, vì sức mạnh của ta nên trọn vẹn trong sự yếu đuối. Vậy tôi sẽ rất vui lòng khoe mình về sự yếu đuối tôi, hầu cho sức mạnh của Đấng Christ ở trong tôi.",
      },
    ],
  },
  anxious: {
    id: "anxious",
    label: "Lo âu",
    promptPlaceholder: "Ghi xuống nỗi lo bạn muốn dâng lên trước Chúa hôm nay...",
    encouragementLead: "Đấng che chở và an ủi đang ở ngay bên bạn",
    verses: [
      {
        bookId: "es",
        bookName: "Ê-sai",
        chapter: 41,
        verse: 10,
        reference: "Ê-sai 41:10",
        text: "Đừng sợ, vì ta ở với ngươi; chớ kinh khiếp, vì ta là Đức Chúa Trời ngươi! Ta sẽ bổ sức cho ngươi; phải, ta sẽ giúp đỡ ngươi, lấy tay hữu công bình ta mà nâng đỡ ngươi.",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 46,
        verse: 1,
        reference: "Thi Thiên 46:1",
        text: "Đức Chúa Trời là nơi nương náu và sức lực của chúng tôi, Ngài sẵn giúp đỡ trong cơn gian truân,",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 91,
        verse: 4,
        reference: "Thi Thiên 91:4",
        text: "Ngài sẽ lấy lông Ngài mà che chở ngươi, Và dưới cánh Ngài, ngươi sẽ được nương náu mình; Sự chân thật Ngài là cái khiên và cái can của ngươi.",
      },
      {
        bookId: "phi",
        bookName: "Phi-líp",
        chapter: 4,
        verse: 6,
        reference: "Phi-líp 4:6",
        text: "Chớ lo phiền chi hết, nhưng trong mọi sự hãy dùng lời cầu nguyện, nài xin, và sự tạ ơn mà trình các sự cầu xin của mình cho Đức Chúa Trời.",
      },
    ],
  },
  seeking: {
    id: "seeking",
    label: "Cần soi sáng",
    promptPlaceholder: "Bạn đang cần Chúa dẫn dắt trong quyết định nào?",
    encouragementLead: "Đấng Mưu Luận hứa sẽ chỉ dẫn các nẻo đường bạn",
    verses: [
      {
        bookId: "ch",
        bookName: "Châm Ngôn",
        chapter: 3,
        verse: 5,
        reference: "Châm Ngôn 3:5",
        text: "Hãy hết lòng tin cậy Đức Giê-hô-va, Chớ nương cậy nơi sự thông sáng của con;",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 32,
        verse: 8,
        reference: "Thi Thiên 32:8",
        text: "Ta sẽ dạy dỗ ngươi, chỉ cho ngươi con đường phải đi; Mắt ta sẽ chăm chú ngươi mà khuyên dạy ngươi.",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 119,
        verse: 105,
        reference: "Thi Thiên 119:105",
        text: "Lời Chúa là ngọn đèn cho chân tôi, Ánh sáng cho đường lối tôi.",
      },
      {
        bookId: "thi",
        bookName: "Thi Thiên",
        chapter: 73,
        verse: 24,
        reference: "Thi Thiên 73:24",
        text: "Chúa sẽ dùng sự khuyên dạy mà dẫn dắt tôi, Rồi sau tiếp rước tôi trong sự vinh hiển.",
      },
    ],
  },
};

/**
 * Chọn câu Kinh Thánh khích lệ theo tâm trạng + ngày trong năm (ổn định trong ngày, đổi mới mỗi ngày).
 */
export function getMoodScriptureForDate(
  mood: DevotionMoodId,
  dateKey: string
): MoodScriptureItem {
  const list = DEVOTION_MOODS[mood]?.verses ?? DEVOTION_MOODS.peaceful.verses;
  let hash = 0;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash = (hash * 31 + dateKey.charCodeAt(i)) >>> 0;
  }
  return list[hash % list.length];
}
