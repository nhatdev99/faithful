import axios from "axios";
import * as cheerio from "cheerio";
import fs from "fs-extra";

const BASE = "https://kinhthanh.httlvn.org";

// delay
const sleep = (ms: number) =>
    new Promise((r) => setTimeout(r, ms));

/**
 * 🔥 STEP 1: Lấy danh sách sách (slug)
 */
async function getBooks() {
    const res = await axios.get(`${BASE}/?v=VI1934`);
    const $ = cheerio.load(res.data);

    const books: any[] = [];

    $("a").each((_, el) => {
        const href = $(el).attr("href") || "";

        if (href.includes("/doc-kinh-thanh/")) {
            const match = href.match(/doc-kinh-thanh\/([^/]+)\/1/);

            if (match) {
                const slug = match[1];

                const name = $(el).text().trim();

                // tránh duplicate
                if (!books.find((b) => b.slug === slug)) {
                    books.push({
                        slug,
                        name
                    });
                }
            }
        }
    });

    console.log("📚 Found books:", books.length);

    return books;
}

/**
 * 🔥 STEP 2: Detect số chapter của 1 sách
 */
async function getChapterCount(slug: string) {
    const url = `${BASE}/doc-kinh-thanh/${slug}/1?v=VI1934`;

    const res = await axios.get(url);
    const $ = cheerio.load(res.data);

    let maxChapter = 1;

    $("a").each((_, el) => {
        const href = $(el).attr("href") || "";

        const match = href.match(
            new RegExp(`doc-kinh-thanh/${slug}/(\\d+)`)
        );

        if (match) {
            const chap = Number(match[1]);
            if (chap > maxChapter) maxChapter = chap;
        }
    });

    return maxChapter;
}

/**
 * 🔥 STEP 3: Fetch 1 chapter
 */
async function fetchChapter(slug: string, chapter: number) {
    const url = `${BASE}/doc-kinh-thanh/${slug}/${chapter}?v=VI1934`;

    const res = await axios.get(url, {
        headers: {
            "User-Agent": "Mozilla/5.0"
        }
    });

    const $ = cheerio.load(res.data);

    const verses: any[] = [];

    $("span.verse").each((_, el) => {
        const sup = $(el).find("sup").text().trim();

        const clone = $(el).clone();
        clone.find("sup").remove();

        const text = clone
            .text()
            .replace(/\u00A0/g, " ")
            .replace(/\s+/g, " ")
            .trim();

        if (sup && text) {
            verses.push({
                verse: Number(sup),
                text
            });
        }
    });

    return verses;
}

/**
 * 🔥 MAIN PIPELINE
 */
async function scrapeBible() {
    const books = await getBooks();

    await fs.ensureDir("./data/bible");

    for (const book of books) {
        console.log(`\n📖 ${book.name} (${book.slug})`);

        const totalChapters = await getChapterCount(book.slug);

        console.log("→ Chapters:", totalChapters);

        const chapters = [];

        for (let c = 1; c <= totalChapters; c++) {
            try {
                const verses = await fetchChapter(book.slug, c);

                console.log(`  ✅ Chapter ${c}: ${verses.length}`);

                chapters.push({
                    chapter: c,
                    verses
                });

                await sleep(300);
            } catch (err) {
                console.log(`  ❌ Chapter ${c} lỗi`);
            }
        }

        const data = {
            bookId: book.slug,
            bookName: book.name,
            chapters
        };

        await fs.writeJson(`./data/bible/${book.slug}.json`, data, {
            spaces: 2
        });

        console.log("💾 Saved:", book.slug);
    }

    console.log("\n🎉 DONE ALL BIBLE");
}

scrapeBible();