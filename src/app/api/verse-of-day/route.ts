import { NextResponse } from "next/server";
import { BOOK_INDEX } from "@/data/book-index";
import { getChapter } from "@/services/bible-service";

type CandidateVerse = {
  bookId: string;
  bookName: string;
  chapter: number;
  verse: number;
  text: string;
};

function getDateKeyInVietnam() {
  const now = new Date();
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Ho_Chi_Minh",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  });
  return formatter.format(now);
}

function toSeed(dateKey: string) {
  return Number(dateKey.replaceAll("-", ""));
}

function mulberry32(seed: number) {
  return function next() {
    let t = (seed += 0x6d2b79f5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

async function pickVerseForDate(dateKey: string): Promise<CandidateVerse | null> {
  const random = mulberry32(toSeed(dateKey));

  for (let i = 0; i < 20; i++) {
    const book = BOOK_INDEX[Math.floor(random() * BOOK_INDEX.length)];
    if (!book) continue;

    const chapterNum = Math.max(1, Math.ceil(random() * book.totalChapters));
    const chapter = await getChapter(book.bookId, chapterNum);
    if (!chapter) continue;

    const verses = chapter.sections.flatMap((section) => section.verses);
    if (verses.length === 0) continue;

    const verse = verses[Math.floor(random() * verses.length)];
    if (!verse?.text) continue;

    return {
      bookId: book.bookId,
      bookName: book.bookName,
      chapter: chapterNum,
      verse: verse.verse,
      text: verse.text,
    };
  }

  return null;
}

export async function GET() {
  try {
    const dateKey = getDateKeyInVietnam();
    const picked = await pickVerseForDate(dateKey);

    if (!picked) {
      return NextResponse.json(
        { error: "Cannot generate verse of the day" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      dateKey,
      ...picked,
      reference: `${picked.bookName} ${picked.chapter}:${picked.verse}`,
    });
  } catch (error) {
    console.error("Error generating verse of day:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

