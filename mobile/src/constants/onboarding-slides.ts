export type OnboardingIconKind = "brand" | "scripture" | "heart" | "sharing";

export interface OnboardingSlide {
  id: string;
  icon: OnboardingIconKind;
  kicker: string;
  title: string;
  body: string;
  guideTip: string;
  verse: {
    bookId: string;
    chapter: number;
    verses: number[];
    reference: string;
    /** Trích nguyên văn từ bible_content.db (Bản Truyền Thống 1925) */
    text: string;
  };
}

/**
 * Nội dung màn hình chào đón & hướng dẫn người mới —
 * giữ trọn sắc thái ấm áp, gần gũi với Chúa và Hội Thánh như Landing Page,
 * tuyệt đối không dùng thuật ngữ kỹ thuật chuyên ngành.
 */
export const ONBOARDING_SLIDES: OnboardingSlide[] = [
  {
    id: "welcome",
    icon: "brand",
    kicker: "TRUNG TÍN • FAITHFUL",
    title: "Trung tín từng buổi sáng,\nbền đỗ trong ơn Chúa.",
    body: "Chào mừng bạn đến với mái nhà tĩnh lặng để gặp gỡ Đức Chúa Trời mỗi ngày — nơi tấm lòng học biết trông cậy và nương tựa trọn vẹn nơi Ngài.",
    guideTip: "Dành vài phút yên lặng đọc Lời Chúa để khởi đầu ngày mới bình an.",
    verse: {
      bookId: "ca",
      chapter: 3,
      verses: [22, 23],
      reference: "Ca Thương 3:22–23",
      text: "Ấy là nhờ sự nhân từ Đức Giê-hô-va mà chúng ta chưa tuyệt. Vì sự thương xót của Ngài chẳng dứt; Mỗi buổi sáng thì lại mới luôn, sự thành tín Ngài là lớn lắm.",
    },
  },
  {
    id: "scripture",
    icon: "scripture",
    kicker: "LỜI CHÚA DẪN DẮT",
    title: "Đọc Kinh Thánh bình an,\nmọi lúc mọi nơi.",
    body: "Trọn bộ 66 sách Kinh Thánh luôn ở ngay bên bạn, kể cả khi không có mạng. Chạm vào câu đang đánh động lòng mình để đánh dấu màu, lưu lại câu gốc yêu thích hoặc viết đôi dòng suy ngẫm.",
    guideTip: "Vào mục Kinh Thánh ở thanh dưới cùng và chạm trực tiếp lên từng câu bạn muốn lưu.",
    verse: {
      bookId: "thi",
      chapter: 119,
      verses: [105],
      reference: "Thi Thiên 119:105",
      text: "Lời Chúa là ngọn đèn cho chân tôi, Ánh sáng cho đường lối tôi.",
    },
  },
  {
    id: "heart",
    icon: "heart",
    kicker: "SỰ AN ỦI, TÂM VẤN & CHE CHỞ",
    title: "Thưa với Chúa lòng mình\nvà giữ trọn dấu ấn ơn Ngài.",
    body: "Mỗi ngày, hãy dừng lại một nhịp để gửi lên Chúa tâm trạng hôm nay và đón nhận lời an ủi, tâm vấn từ Kinh Thánh. Từng chương đã đọc, lời cảm tạ và bài giảng nghe nơi Hội Thánh đều được gìn giữ trọn vẹn theo từng ngày trong năm.",
    guideTip: "Chọn tâm trạng của bạn ngay tại Trang chủ và mở Lịch hành trình để nhìn lại từng tháng.",
    verse: {
      bookId: "es",
      chapter: 41,
      verses: [10],
      reference: "Ê-sai 41:10",
      text: "Đừng sợ, vì ta ở với ngươi; chớ kinh khiếp, vì ta là Đức Chúa Trời ngươi! Ta sẽ bổ sức cho ngươi; phải, ta sẽ giúp đỡ ngươi, lấy tay hữu công bình ta mà nâng đỡ ngươi.",
    },
  },
  {
    id: "sharing",
    icon: "sharing",
    kicker: "BỀN ĐỖ & SẺ CHIA TRONG HỘI THÁNH",
    title: "Bền đỗ từng bước nhỏ,\nsẻ chia Lời Chúa đến anh em.",
    body: "Giữ nhịp bước đọc Kinh Thánh nhẹ nhàng mỗi ngày dưới sự che chở của Chúa, đặt lời nhắc êm dịu sáng tối, và biến những câu Kinh Thánh khích lệ thành tấm thiệp trang nhã gửi tặng gia đình cùng anh em trong Hội Thánh.",
    guideTip: "Mọi ghi chép của bạn được giữ gìn riêng tư ngay trên thiết bị này.",
    verse: {
      bookId: "2te",
      chapter: 3,
      verses: [3],
      reference: "II Tê-sa-lô-ni-ca 3:3",
      text: "Chúa là thành tín, sẽ làm cho anh em bền vững và giữ cho khỏi Ác giả.",
    },
  },
];
