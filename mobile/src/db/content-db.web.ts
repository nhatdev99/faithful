import { SqlAdapter, SqlBindValue } from "./types";

/**
 * Web preview adapter cho bible_content.db (CHỈ dùng khi chạy `expo start --web` để kiểm tra thị giác UI;
 * Metro tự động dùng content-db.ts SQLite gốc trên iOS và Android).
 */
interface SampleChapter {
  sections: { id: number; title: string | null; verses: { verse: number; text: string }[] }[];
}

const SAMPLE_CHAPTERS: Record<string, SampleChapter> = {
  "sa:1": {
    sections: [
      {
        id: 1,
        title: "Đức Chúa Trời dựng nên trời và đất",
        verses: [
          { verse: 1, text: "Ban đầu Đức Chúa Trời dựng nên trời đất." },
          { verse: 2, text: "Vả, đất là vô hình và trống không, sự mờ tối ở trên mặt vực; Thần Đức Chúa Trời vận hành trên mặt nước." },
          { verse: 3, text: "Đức Chúa Trời phán rằng: Phải có sự sáng; thì có sự sáng." },
          { verse: 4, text: "Đức Chúa Trời thấy sự sáng là tốt lành, bèn phân sáng ra cùng tối." },
          { verse: 5, text: "Đức Chúa Trời đặt tên sự sáng là ngày; sự tối là đêm. Vậy, có buổi chiều và buổi mai; ấy là ngày thứ nhứt." },
        ],
      },
    ],
  },
  "thi:119": {
    sections: [
      {
        id: 10,
        title: "A-lép",
        verses: [
          { verse: 1, text: "Phước cho người nào trọn vẹn trong đường lối mình, đi theo luật pháp của Đức Giê-hô-va!" },
          { verse: 2, text: "Phước cho người nào giữ các chứng cớ Ngài, và hết lòng tìm cầu Ngài!" },
          { verse: 3, text: "Người cũng chẳng làm điều gian ác, bèn đi trong các đường lối Ngài." },
        ],
      },
      {
        id: 11,
        title: "Ghi-mên",
        verses: [
          { verse: 21, text: "Chúa đã quở trách kẻ kiêu ngạo đáng rủa sả, tức là kẻ lầm lạc khỏi các điều răn Chúa." },
          { verse: 22, text: "Xin cất khỏi tôi sự sỉ nhục và sự khinh dễ; vì tôi gìn giữ các chứng cớ của Chúa." },
          { verse: 23, text: "Dầu các quan trưởng ngồi nghị luận nghịch cùng tôi, kẻ tôi tớ Chúa vẫn suy gẫm các luật lệ Chúa." },
          { verse: 24, text: "Các chứng cớ Chúa cũng là sự vui thích tôi, và là mưu sĩ tôi." },
        ],
      },
      {
        id: 12,
        title: "Nun",
        verses: [
          { verse: 105, text: "Lời Chúa là ngọn đèn cho chân tôi, ánh sáng cho đường lối tôi." },
          { verse: 106, text: "Tôi đã thề, và sẽ làm theo, mà giữ các mạng lịnh công bình của Chúa." },
        ],
      },
    ],
  },
  "thi:4": {
    sections: [
      {
        id: 18,
        title: "Cầu nguyện buổi tối",
        verses: [
          {
            verse: 1,
            text: "Hỡi Đức Chúa Trời của sự công bình tôi, Khi tôi kêu cầu, xin hãy đáp lời tôi. Khi tôi bị gian truân Ngài để tôi trong nơi rộng rãi; Xin hãy thương xót tôi, và nghe lời cầu nguyện tôi.",
          },
          {
            verse: 2,
            text: "Hỡi các con loài người, sự vinh hiển ta sẽ bị sỉ nhục cho đến chừng nào? Các ngươi sẽ ưa mến điều hư không, Và tìm sự dối trá cho đến bao giờ? (Sê-la)",
          },
          {
            verse: 3,
            text: "Phải biết rằng Đức Giê-hô-va đã để riêng cho mình người nhân đức. Khi ta kêu cầu Đức Giê-hô-va, ắt Ngài sẽ nghe lời ta.",
          },
          {
            verse: 4,
            text: "Các ngươi khá e sợ, chớ phạm tội; Trên giường mình hãy suy gẫm trong lòng, và làm thinh.(Sê-la)",
          },
          {
            verse: 5,
            text: "Hãy dâng sự công bình làm của lễ, Và để lòng tin cậy nơi Đức Giê-hô-va.",
          },
          {
            verse: 6,
            text: "Nhiều người nói: Ai sẽ cho chúng ta thấy phước? Hỡi Đức Giê-hô-va, xin soi trên chúng tôi sự sáng mặt Ngài.",
          },
          {
            verse: 7,
            text: "Chúa khiến lòng tôi vui mừng nhiều hơn chúng nó, Dầu khi chúng nó có lúa mì và rượu nho dư dật.",
          },
          {
            verse: 8,
            text: "Hỡi Đức Giê-hô-va, tôi sẽ nằm và ngủ bình an; Vì chỉ một mình Ngài làm cho tôi được ở yên ổn",
          },
        ],
      },
    ],
  },
  "thi:23": {
    sections: [
      {
        id: 20,
        title: "Đức Giê-hô-va là Đấng chăn giữ tôi",
        verses: [
          { verse: 1, text: "Đức Giê-hô-va là Đấng chăn giữ tôi: tôi sẽ chẳng thiếu thốn gì." },
          { verse: 2, text: "Ngài khiến tôi an nghỉ nơi đồng cỏ xanh tươi, dẫn tôi đến mé nước bình tịnh." },
          { verse: 3, text: "Ngài bổ lại linh hồn tôi, dẫn tôi vào các lối công bình, vì cớ danh Ngài." },
        ],
      },
    ],
  },
  "es:9": {
    sections: [
      {
        id: 30,
        title: "Đấng Cứu Thế giáng sanh",
        verses: [
          { verse: 6, text: "Vì có một con trẻ sanh cho chúng ta, tức là một con trai ban cho chúng ta; quyền cai trị sẽ nấy trên vai Ngài. Ngài sẽ được xưng là Đấng Lạ lùng, là Đấng Mưu luận, là Đức Chúa Trời Quyền năng, là Cha Đời đời, là Chúa Bình an." },
        ],
      },
    ],
  },
  "eph:1": {
    sections: [
      {
        id: 40,
        title: "Lời cầu nguyện của Phao-lô",
        verses: [
          { verse: 17, text: "Tôi cầu Đức Chúa Trời của Đức Chúa Jêsus Christ chúng ta, là Cha vinh hiển, ban thần trí của sự khôn sáng và của sự tỏ ra cho anh em, để nhận biết Ngài," },
        ],
      },
    ],
  },
  "eph:6": {
    sections: [
      {
        id: 41,
        title: "Mọi khí giới của Đức Chúa Trời",
        verses: [
          { verse: 10, text: "Vả lại, anh em phải làm mạnh dạn trong Chúa, nhờ sức toàn năng của Ngài." },
          { verse: 11, text: "Hãy mang lấy mọi khí giới của Đức Chúa Trời, để được đứng vững mà địch cùng mưu kế của ma quỉ." },
        ],
      },
    ],
  },
};

function getSampleChapter(bookId: string, chapter: number): SampleChapter {
  return SAMPLE_CHAPTERS[`${bookId}:${chapter}`] ?? SAMPLE_CHAPTERS["thi:119"];
}

const webContentAdapter: SqlAdapter = {
  async execAsync() {},
  async runAsync() {
    return { changes: 0, lastInsertRowId: 0 };
  },
  async getFirstAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T | null> {
    if (source.includes("MAX(verse)")) {
      const ch = getSampleChapter(String(params[0]), Number(params[1]));
      const allV = ch.sections.flatMap((s) => s.verses);
      const maxV = allV.reduce((m, v) => Math.max(m, v.verse), 1);
      return { max_verse: maxV } as unknown as T;
    }
    return null;
  },
  async getAllAsync<T>(source: string, ...params: SqlBindValue[]): Promise<T[]> {
    if (source.includes("FROM sections")) {
      const ch = getSampleChapter(String(params[0]), Number(params[1]));
      return ch.sections.map((s, idx) => ({
        id: s.id,
        section_order: idx + 1,
        title: s.title,
      })) as unknown as T[];
    }
    if (source.includes("FROM verses")) {
      const ch = getSampleChapter(String(params[0]), Number(params[1]));
      const rows = ch.sections.flatMap((s) =>
        s.verses.map((v) => ({
          section_id: s.id,
          verse: v.verse,
          text: v.text,
        }))
      );
      if (params.length >= 4) {
        const start = Number(params[2]);
        const end = Number(params[3]);
        return rows.filter((r) => r.verse >= start && r.verse <= end) as unknown as T[];
      }
      return rows as unknown as T[];
    }
    return [];
  },
  async withTransactionAsync(task: () => Promise<void>) {
    await task();
  },
};

export function setContentDbForTesting(_adapter: SqlAdapter | null): void {}

export async function getContentDb(): Promise<SqlAdapter> {
  return webContentAdapter;
}
