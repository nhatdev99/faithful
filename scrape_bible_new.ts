import puppeteer from "puppeteer";
import fs from "fs-extra";

const BASE = "https://kinhthanh.httlvn.org";

// =========================
// 📚 BOOK DATA (EMBED)
// =========================
const BOOKS = [
    { bookId: "sa", name: "Sáng Thế Ký", chapters: 50 },
    { bookId: "xu", name: "Xuất Ê-díp-tô Ký", chapters: 40 },
    { bookId: "le", name: "Lê-vi Ký", chapters: 27 },
    { bookId: "dan", name: "Dân Số Ký", chapters: 36 },
    { bookId: "phu", name: "Phục Truyền Luật Lệ Ký", chapters: 34 },
    { bookId: "gios", name: "Giô-suê", chapters: 24 },
    { bookId: "cac", name: "Các Quan Xét", chapters: 21 },
    { bookId: "ru", name: "Ru-tơ", chapters: 4 },
    { bookId: "1sa", name: "I Sa-mu-ên", chapters: 31 },
    { bookId: "2sa", name: "II Sa-mu-ên", chapters: 24 },
    { bookId: "1vua", name: "I Các Vua", chapters: 22 },
    { bookId: "2vua", name: "II Các Vua", chapters: 25 },
    { bookId: "1su", name: "I Sử Ký", chapters: 29 },
    { bookId: "2su", name: "II Sử Ký", chapters: 36 },
    { bookId: "exo", name: "E-xơ-ra", chapters: 10 },
    { bookId: "ne", name: "Nê-hê-mi", chapters: 13 },
    { bookId: "et", name: "Ê-xơ-tê", chapters: 10 },
    { bookId: "giop", name: "Gióp", chapters: 42 },
    { bookId: "thi", name: "Thi Thiên", chapters: 150 },
    { bookId: "ch", name: "Châm Ngôn", chapters: 31 },
    { bookId: "tr", name: "Truyền Đạo", chapters: 12 },
    { bookId: "nha", name: "Nhã Ca", chapters: 8 },
    { bookId: "es", name: "Ê-sai", chapters: 66 },
    { bookId: "gie", name: "Giê-rê-mi", chapters: 52 },
    { bookId: "ca", name: "Ca Thương", chapters: 5 },
    { bookId: "exe", name: "Ê-xê-chi-ên", chapters: 48 },
    { bookId: "da", name: "Đa-ni-ên", chapters: 12 },
    { bookId: "os", name: "Ô-sê", chapters: 14 },
    { bookId: "gio", name: "Giô-ên", chapters: 3 },
    { bookId: "am", name: "A-mốt", chapters: 9 },
    { bookId: "ap", name: "Áp-đia", chapters: 1 },
    { bookId: "gion", name: "Giô-na", chapters: 4 },
    { bookId: "mi", name: "Mi-chê", chapters: 7 },
    { bookId: "na", name: "Na-hum", chapters: 3 },
    { bookId: "ha", name: "Ha-ba-cúc", chapters: 3 },
    { bookId: "so", name: "Sô-phô-ni", chapters: 3 },
    { bookId: "ag", name: "A-ghê", chapters: 2 },
    { bookId: "xa", name: "Xa-cha-ri", chapters: 14 },
    { bookId: "ma", name: "Ma-la-chi", chapters: 4 },
    { bookId: "mat", name: "Ma-thi-ơ", chapters: 28 },
    { bookId: "mac", name: "Mác", chapters: 16 },
    { bookId: "lu", name: "Lu-ca", chapters: 24 },
    { bookId: "gi", name: "Giăng", chapters: 21 },
    { bookId: "cong", name: "Công Vụ Các Sứ Đồ", chapters: 28 },
    { bookId: "ro", name: "Rô-ma", chapters: 16 },
    { bookId: "1co", name: "I Cô-rinh-tô", chapters: 16 },
    { bookId: "2co", name: "II Cô-rinh-tô", chapters: 13 },
    { bookId: "ga", name: "Ga-la-ti", chapters: 6 },
    { bookId: "eph", name: "Ê-phê-sô", chapters: 6 },
    { bookId: "phi", name: "Phi-líp", chapters: 4 },
    { bookId: "co", name: "Cô-lô-se", chapters: 4 },
    { bookId: "1te", name: "I Tê-sa-lô-ni-ca", chapters: 5 },
    { bookId: "2te", name: "II Tê-sa-lô-ni-ca", chapters: 3 },
    { bookId: "1ti", name: "I Ti-mô-thê", chapters: 6 },
    { bookId: "2ti", name: "II Ti-mô-thê", chapters: 4 },
    { bookId: "tit", name: "Tít", chapters: 3 },
    { bookId: "phil", name: "Phi-lê-môn", chapters: 1 },
    { bookId: "he", name: "Hê-bơ-rơ", chapters: 13 },
    { bookId: "gia", name: "Gia-cơ", chapters: 5 },
    { bookId: "1phi", name: "I Phi-e-rơ", chapters: 5 },
    { bookId: "2phi", name: "II Phi-e-rơ", chapters: 3 },
    { bookId: "1gi", name: "I Giăng", chapters: 5 },
    { bookId: "2gi", name: "II Giăng", chapters: 1 },
    { bookId: "3gi", name: "III Giăng", chapters: 1 },
    { bookId: "giu", name: "Giu-đe", chapters: 1 },
    { bookId: "kh", name: "Khải Huyền", chapters: 22 }
];

// =========================
// 🔥 CORE SCRAPER
// =========================
async function scrapeChapter(page: any, book: any, chapter: number) {
    const url = `${BASE}/doc-kinh-thanh/${book.bookId}/${chapter}?v=VI1934`;

    console.log(`👉 ${book.name} ${chapter}`);

    await page.goto(url, { waitUntil: "domcontentloaded" });

    await page.waitForSelector("body");

    const data = await page.evaluate(() => {
        const sections: any[] = [];
        let current: any = { title: null, verses: [] };

        const push = () => {
            if (current.verses.length) sections.push(current);
        };

        const nodes = Array.from(document.querySelectorAll("h3, span"));

        nodes.forEach((el: any) => {
            // section
            if (el.tagName === "H3") {
                push();
                current = { title: el.innerText.trim(), verses: [] };
                return;
            }

            // verse
            const sup = el.querySelector("sup");

            if (sup) {
                const verse = sup.innerText.trim();

                const clone = el.cloneNode(true);
                clone.querySelector("sup")?.remove();

                const text = clone.innerText.trim();

                if (verse && text) {
                    current.verses.push({
                        verse: Number(verse),
                        text
                    });
                }
            }
        });

        push();

        return sections;
    });

    return {
        bookId: book.bookId,
        bookName: book.name,
        chapter,
        sections: data
    };
}

// =========================
// 🔥 MAIN
// =========================
async function run() {
    const browser = await puppeteer.launch({
        headless: true
    });

    const page = await browser.newPage();

    await page.setUserAgent(
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    );

    await fs.ensureDir("./src/data/bible");

    for (const book of BOOKS) {
        const chapters = [];

        for (let i = 1; i <= book.chapters; i++) {
            try {
                const data = await scrapeChapter(page, book, i);
                chapters.push(data);

                console.log(`✅ ${book.name} ${i}`);
            } catch (err) {
                console.log(`❌ Error ${book.name} ${i}`);
            }
        }

        await fs.writeJson(
            `./src/data/bible/${book.bookId}.json`,
            chapters,
            { spaces: 2 }
        );

        console.log(`🎉 DONE ${book.name}`);
    }

    await browser.close();

    console.log("🔥 ALL DONE");
}

run();