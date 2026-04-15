import EPub from "epub2";
import * as cheerio from "cheerio";
import fs from "fs-extra";
import path from "path";

const outputDir = "./data/bible";

const bookMap: Record<string, string> = {
    "Sáng thế": "genesis",
    "Giăng": "john",
    "Ma-thi-ơ": "matthew",
    "Mác": "mark",
    "Lu-ca": "luke"
    // 👉 thêm dần nếu cần
};

function cleanText(text: string) {
    return text
        .replace(/\s+/g, " ")
        .replace(/\n/g, " ")
        .trim();
}

// 👉 detect title linh hoạt hơn
function parseChapterTitle(title: string) {
    const match = title.match(/(.+?)\s*(\d+)/);

    if (!match) return null;

    return {
        bookName: match[1].trim(),
        chapter: Number(match[2])
    };
}

// 👉 parser verse thông minh hơn
function parseVerses($: cheerio.CheerioAPI) {
    const verses: any[] = [];

    $("p").each((_, el) => {
        const text = $(el).text();

        // match dạng: "16 Vì Đức Chúa Trời..."
        const matches = text.match(/(\d+)\s+([^\d]+)/g);

        if (matches) {
            matches.forEach((line) => {
                const m = line.match(/(\d+)\s+(.+)/);
                if (m) {
                    verses.push({
                        verse: Number(m[1]),
                        text: cleanText(m[2])
                    });
                }
            });
        }
    });

    return verses;
}

async function run() {
    await fs.ensureDir(outputDir);

    const epub = new EPub("./bible.epub");

    epub.on("end", async () => {
        console.log("📦 EPUB LOADED");

        const books: Record<string, any> = {};

        console.log("FLOW LENGTH:", epub.flow.length);

        for (const item of epub.flow) {
            await new Promise<void>((resolve) => {
                epub.getChapter(item.id as string, async (err, text) => {
                    if (err || !text) return resolve();

                    const $ = cheerio.load(text);

                    const title = $("h1, h2, h3").first().text().trim();

                    console.log("TITLE:", title);

                    const parsed = parseChapterTitle(title);

                    if (!parsed) {
                        console.log("❌ Cannot parse title:", title);
                        return resolve();
                    }

                    const { bookName, chapter } = parsed;

                    const bookId = bookMap[bookName];

                    if (!bookId) {
                        console.log("⚠️ Unknown book:", bookName);
                        return resolve();
                    }

                    const verses = parseVerses($);

                    if (verses.length === 0) {
                        console.log("⚠️ No verses found in:", title);
                        return resolve();
                    }

                    if (!books[bookId]) {
                        books[bookId] = {
                            bookId,
                            bookName,
                            chapters: []
                        };
                    }

                    books[bookId].chapters.push({
                        chapter,
                        verses
                    });

                    resolve();
                });
            });
        }

        // SORT CHAPTER
        for (const bookId in books) {
            books[bookId].chapters.sort(
                (a: any, b: any) => a.chapter - b.chapter
            );

            const filePath = path.join(outputDir, `${bookId}.json`);

            await fs.writeJson(filePath, books[bookId], {
                spaces: 2
            });

            console.log("✅ Saved:", filePath);
        }

        console.log("🎉 DONE");
    });

    epub.parse();
}

run();