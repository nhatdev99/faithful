export interface LandingVerseQuote {
  reference: string;
  bookId: string;
  chapter: number;
  verses: number[];
  /** Trích nguyên văn từ bible_content.db (Kinh Thánh Bản Truyền Thống 1925) */
  text: string;
}

export interface SpiritualThemeSection {
  id: string;
  keyword: string;
  subtitle: string;
  reflection: string;
  primaryVerse: LandingVerseQuote;
  supportingVerses: LandingVerseQuote[];
}

export const HERO_SCRIPTURES = {
  lead: {
    reference: "Ca Thương 3:22–23",
    bookId: "ca",
    chapter: 3,
    verses: [22, 23],
    text: "Ấy là nhờ sự nhân từ Đức Giê-hô-va mà chúng ta chưa tuyệt. Vì sự thương xót của Ngài chẳng dứt; Mỗi buổi sáng thì lại mới luôn, sự thành tín Ngài là lớn lắm.",
  } satisfies LandingVerseQuote,
  anchor: {
    reference: "II Tê-sa-lô-ni-ca 3:3",
    bookId: "2te",
    chapter: 3,
    verses: [3],
    text: "Chúa là thành tín, sẽ làm cho anh em bền vững và giữ cho khỏi Ác giả.",
  } satisfies LandingVerseQuote,
};

/**
 * 4 nền tảng bước đi cùng Chúa: Trung Tín · Bền Đỗ · Trông Cậy · Nương Tựa
 */
export const FAITH_WALK_PILLARS: SpiritualThemeSection[] = [
  {
    id: "trung-tin",
    keyword: "Sự Trung Tín",
    subtitle: "Vững bước mỗi ngày bởi sự thành tín đời đời của Đức Chúa Trời",
    reflection:
      "Trung tín không bắt đầu từ sức riêng của con người, nhưng nảy sinh từ việc nếm biết sự thành tín không hề đổi thay của Đức Chúa Trời qua từng buổi sáng mở Lời Ngài.",
    primaryVerse: {
      reference: "Phục Truyền Luật Lệ Ký 7:9",
      bookId: "phu",
      chapter: 7,
      verses: [9],
      text: "Vậy nên, phải nhận biết rằng Giê-hô-va Đức Chúa Trời ngươi, ấy là Đức Chúa Trời, tức Đức Chúa Trời thành tín, giữ sự giao ước và nhân từ đến ngàn đời cho những người yêu mến Ngài và vâng giữ các điều răn Ngài;",
    },
    supportingVerses: [
      {
        reference: "Thi Thiên 119:90",
        bookId: "thi",
        chapter: 119,
        verses: [90],
        text: "Sự thành tín Chúa còn đời nầy đến đời kia. Chúa đã lập trái đất, đất còn vững bền.",
      },
    ],
  },
  {
    id: "ben-do",
    keyword: "Sự Bền Đỗ",
    subtitle: "Kiên trì trong thử thách, không bỏ cuộc giữa hành trình đức tin",
    reflection:
      "Giữa những ngày bận rộn hay lúc đức tin bị rèn thử, sự bền đỗ đến từ thói quen nhỏ nhưng đều đặn: quay về với Lời Chúa mỗi ngày và ghi lại dấu ấn ơn Ngài.",
    primaryVerse: {
      reference: "Gia-cơ 1:12",
      bookId: "gia",
      chapter: 1,
      verses: [12],
      text: "Phước cho người bị cám dỗ; vì lúc đã chịu nổi sự thử thách rồi, thì sẽ lãnh mão triều thiên của sự sống mà Đức Chúa Trời đã hứa cho kẻ kính mến Ngài.",
    },
    supportingVerses: [
      {
        reference: "Rô-ma 5:3–4",
        bookId: "ro",
        chapter: 5,
        verses: [3, 4],
        text: "Nào những thế thôi, nhưng chúng ta cũng khoe mình trong hoạn nạn nữa, vì biết rằng hoạn nạn sanh sự nhịn nhục, sự nhịn nhục sanh sự rèn tập, sự rèn tập sanh sự trông cậy.",
      },
      {
        reference: "Ga-la-ti 6:9",
        bookId: "ga",
        chapter: 6,
        verses: [9],
        text: "Chớ mệt nhọc về sự làm lành, vì nếu chúng ta không trễ nải, thì đến kỳ, chúng ta sẽ gặt.",
      },
    ],
  },
  {
    id: "trong-cay",
    keyword: "Sự Trông Cậy",
    subtitle: "Được bổ sức mới và bình an khi đặt hy vọng trọn vẹn nơi Ngài",
    reflection:
      "Sự trông cậy của Cơ Đốc nhân không mơ hồ theo hoàn cảnh, nhưng neo chắc vào ý định bình an và lời hứa bất di bất dịch của Đức Giê-hô-va.",
    primaryVerse: {
      reference: "Ê-sai 40:31",
      bookId: "es",
      chapter: 40,
      verses: [31],
      text: "Nhưng ai trông đợi Đức Giê-hô-va thì chắc được sức mới, cất cánh bay cao như chim ưng; chạy mà không mệt nhọc, đi mà không mòn mỏi.",
    },
    supportingVerses: [
      {
        reference: "Giê-rê-mi 29:11",
        bookId: "gie",
        chapter: 29,
        verses: [11],
        text: "Đức Giê-hô-va phán: Vì ta biết ý tưởng ta nghĩ đối cùng các ngươi, là ý tưởng bình an, không phải tai họa, để cho các ngươi được sự trông cậy trong lúc cuối cùng của mình.",
      },
      {
        reference: "Thi Thiên 62:5",
        bookId: "thi",
        chapter: 62,
        verses: [5],
        text: "Hỡi linh hồn ta, hãy nghỉ an nơi Đức Chúa Trời; Vì sự trông cậy ta ở nơi Ngài.",
      },
    ],
  },
  {
    id: "nuong-tua",
    keyword: "Sự Nương Tựa Vào Chúa",
    subtitle: "Hết lòng tin cậy, buông xuống sự tự sức để ở dưới bóng Đấng Chí Cao",
    reflection:
      "Khi học biết nương tựa vào Chúa trong từng việc nhỏ, lòng thôi chao đảo trước những điều bất định và nhận biết bàn tay Ngài đang mở lối.",
    primaryVerse: {
      reference: "Thi Thiên 46:1",
      bookId: "thi",
      chapter: 46,
      verses: [1],
      text: "Đức Chúa Trời là nơi nương náu và sức lực của chúng tôi, Ngài sẵn giúp đỡ trong cơn gian truân,",
    },
    supportingVerses: [
      {
        reference: "Thi Thiên 91:1–2",
        bookId: "thi",
        chapter: 91,
        verses: [1, 2],
        text: "Người nào ở nơi kín đáo của Đấng Chí Cao, Sẽ được hằng ở dưới bóng của Đấng Toàn năng. Tôi nói về Đức Giê-hô-va rằng: Ngài là nơi nương náu tôi, và là đồn lũy tôi; Cũng là Đức Chúa Trời tôi, tôi tin cậy nơi Ngài.",
      },
      {
        reference: "Châm Ngôn 3:5–6",
        bookId: "ch",
        chapter: 3,
        verses: [5, 6],
        text: "Hãy hết lòng tin cậy Đức Giê-hô-va, Chớ nương cậy nơi sự thông sáng của con; Phàm trong các việc làm của con, khá nhận biết Ngài, Thì Ngài sẽ chỉ dẫn các nẻo của con.",
      },
    ],
  },
];

/**
 * 4 phước hạnh từ chính Đức Chúa Trời: Che Chở · Quyền Năng · An Ủi · Tâm Vấn & Hướng Dẫn
 */
export const GODS_CARE_PILLARS: SpiritualThemeSection[] = [
  {
    id: "che-cho",
    keyword: "Sự Che Chở Của Chúa",
    subtitle: "Gìn giữ linh hồn khi ra khi vào, dưới cánh Đấng Toàn Năng",
    reflection:
      "Sự chân thật của Chúa là cái khiên và cái can bảo vệ tâm linh bạn giữa thế giới nhiều biến động, để bạn bước đi mà không còn hãi hùng.",
    primaryVerse: {
      reference: "Thi Thiên 91:4",
      bookId: "thi",
      chapter: 91,
      verses: [4],
      text: "Ngài sẽ lấy lông Ngài mà che chở ngươi, Và dưới cánh Ngài, ngươi sẽ được nương náu mình; Sự chân thật Ngài là cái khiên và cái can của ngươi.",
    },
    supportingVerses: [
      {
        reference: "Thi Thiên 121:7–8",
        bookId: "thi",
        chapter: 121,
        verses: [7, 8],
        text: "Đức Giê-hô-va sẽ gìn giữ ngươi khỏi mọi tai họa; Ngài sẽ gìn giữ linh hồn ngươi. Đức Giê-hô-va sẽ gìn giữ ngươi khi ra khi vào, Từ nay cho đến đời đời.",
      },
      {
        reference: "Thi Thiên 27:1",
        bookId: "thi",
        chapter: 27,
        verses: [1],
        text: "Đức Giê-hô-va là ánh sáng và là sự cứu rỗi tôi: Tôi sẽ sợ ai? Đức Giê-hô-va là đồn lũy của mạng sống tôi: Tôi sẽ hãi hùng ai?",
      },
    ],
  },
  {
    id: "quyen-nang",
    keyword: "Quyền Năng Của Chúa",
    subtitle: "Tay hữu công bình nâng đỡ, ân điển trọn vẹn ngay trong sự yếu đuối",
    reflection:
      "Chúa không chờ chúng ta mạnh mẽ mới đến bên; quyền năng Ngài hành động trổi hơn vô cùng mọi điều ta cầu xin hoặc suy tưởng, nâng đỡ chính nơi ta yếu đuối nhất.",
    primaryVerse: {
      reference: "Ê-sai 41:10",
      bookId: "es",
      chapter: 41,
      verses: [10],
      text: "Đừng sợ, vì ta ở với ngươi; chớ kinh khiếp, vì ta là Đức Chúa Trời ngươi! Ta sẽ bổ sức cho ngươi; phải, ta sẽ giúp đỡ ngươi, lấy tay hữu công bình ta mà nâng đỡ ngươi.",
    },
    supportingVerses: [
      {
        reference: "Ê-phê-sô 3:20",
        bookId: "eph",
        chapter: 3,
        verses: [20],
        text: "Vả, Đức Chúa Trời, bởi quyền lực cảm động trong chúng ta, có thể làm trổi hơn vô cùng mọi việc chúng ta cầu xin hoặc suy tưởng,",
      },
      {
        reference: "II Cô-rinh-tô 12:9",
        bookId: "2co",
        chapter: 12,
        verses: [9],
        text: "Nhưng Chúa phán rằng: Ân điển ta đủ cho ngươi rồi, vì sức mạnh của ta nên trọn vẹn trong sự yếu đuối. Vậy tôi sẽ rất vui lòng khoe mình về sự yếu đuối tôi, hầu cho sức mạnh của Đấng Christ ở trong tôi.",
      },
    ],
  },
  {
    id: "an-ui",
    keyword: "Sự An Ủi Của Chúa",
    subtitle: "Chốn yên nghỉ cho những tâm hồn mệt mỏi, đau thương và nặng gánh",
    reflection:
      "Cha hay thương xót ở thật gần những tấm lòng tan vỡ, đổ đầy sự yên ủi dịu dàng để chúng ta chẳng những được chữa lành mà còn có thể an ủi anh em xung quanh.",
    primaryVerse: {
      reference: "II Cô-rinh-tô 1:3–4",
      bookId: "2co",
      chapter: 1,
      verses: [3, 4],
      text: "Chúc tạ Đức Chúa Trời, Cha Đức Chúa Jêsus Christ chúng ta, là Cha hay thương xót, là Đức Chúa Trời ban mọi sự yên ủi, Ngài yên ủi chúng tôi trong mọi sự khốn nạn, hầu cho nhân sự yên ủi mà Ngài đã yên ủi chúng tôi, thì chúng tôi cũng có thể yên ủi kẻ khác trong sự khốn nạn nào họ gặp!",
    },
    supportingVerses: [
      {
        reference: "Ma-thi-ơ 11:28",
        bookId: "mat",
        chapter: 11,
        verses: [28],
        text: "Hỡi những kẻ mệt mỏi và gánh nặng, hãy đến cùng ta, ta sẽ cho các ngươi được yên nghỉ.",
      },
      {
        reference: "Thi Thiên 23:4",
        bookId: "thi",
        chapter: 23,
        verses: [4],
        text: "Dầu khi tôi đi trong trũng bóng chết, Tôi sẽ chẳng sợ tai họa nào; vì Chúa ở cùng tôi: Cây trượng và cây gậy của Chúa an ủi tôi.",
      },
    ],
  },
  {
    id: "tam-van-huong-dan",
    keyword: "Tâm Vấn & Hướng Dẫn Của Chúa",
    subtitle: "Đấng Mưu Luận khuyên bảo và soi đèn trên từng bước đường mỗi ngày",
    reflection:
      "Đấng Christ là Đấng Mưu Luận lạ lùng, còn Đức Thánh Linh là Đấng Yên Ủi dẫn chúng ta vào mọi lẽ thật — Lời Chúa là ngọn đèn soi sáng khi ta đứng trước mọi ngã rẽ.",
    primaryVerse: {
      reference: "Ê-sai 9:5",
      bookId: "es",
      chapter: 9,
      verses: [5],
      text: "Vì có một con trẻ sanh cho chúng ta, tức là một con trai ban cho chúng ta; quyền cai trị sẽ nấy trên vai Ngài. Ngài sẽ được xưng là Đấng Lạ lùng, là Đấng Mưu luận, là Đức Chúa Trời Quyền năng, là Cha Đời đời, là Chúa Bình an.",
    },
    supportingVerses: [
      {
        reference: "Thi Thiên 32:8",
        bookId: "thi",
        chapter: 32,
        verses: [8],
        text: "Ta sẽ dạy dỗ ngươi, chỉ cho ngươi con đường phải đi; Mắt ta sẽ chăm chú ngươi mà khuyên dạy ngươi.",
      },
      {
        reference: "Thi Thiên 73:24",
        bookId: "thi",
        chapter: 73,
        verses: [24],
        text: "Chúa sẽ dùng sự khuyên dạy mà dẫn dắt tôi, Rồi sau tiếp rước tôi trong sự vinh hiển.",
      },
      {
        reference: "Thi Thiên 119:105",
        bookId: "thi",
        chapter: 119,
        verses: [105],
        text: "Lời Chúa là ngọn đèn cho chân tôi, Ánh sáng cho đường lối tôi.",
      },
      {
        reference: "Giăng 14:26",
        bookId: "gi",
        chapter: 14,
        verses: [26],
        text: "Nhưng Đấng Yên ủi, tức là Đức Thánh Linh mà Cha sẽ nhân danh ta sai xuống, Đấng ấy sẽ dạy dỗ các ngươi mọi sự, nhắc lại cho các ngươi nhớ mọi điều ta đã phán cùng các ngươi.",
      },
    ],
  },
];

export const CLOSING_BENEDICTION: LandingVerseQuote = {
  reference: "Rô-ma 15:13",
  bookId: "ro",
  chapter: 15,
  verses: [13],
  text: "Vậy xin Đức Chúa Trời của sự trông cậy, làm cho anh em đầy dẫy mọi điều vui vẻ và mọi điều bình an trong đức tin, hầu cho anh em nhờ quyền phép Đức Thánh Linh được dư dật sự trông cậy!",
};

export const GITHUB_REPO_URL = "https://github.com/nhatdev99/faithful";
export const GITHUB_RELEASES_URL =
  "https://github.com/nhatdev99/faithful/releases";
