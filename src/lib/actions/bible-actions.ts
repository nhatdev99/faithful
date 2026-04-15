'use server';

import db from "../db";
import { revalidatePath } from "next/cache";

if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
  console.error("Missing SUPABASE_SERVICE_ROLE_KEY in environment for verse collection save.");
}

const adminDb = db;

export const saveVerseToCollection = async ({
  userId,
  bookId,
  chapter,
  verse,
  text,
  collectionName = "Yêu thích"
}: {
  userId: string;
  bookId: string;
  chapter: number;
  verse: number;
  text: string;
  collectionName?: string;
}) => {
  try {
    const { data: entry, error } = await adminDb
      .from("verse_collections")
      .insert({
        user_id: userId,
        book_id: bookId,
        chapter,
        verse,
        text,
        collection_name: collectionName,
      })
      .select()
      .single();
    
    if (error) {
      console.error("[SAVE_VERSE] Supabase error:", error);
      return { success: false, error: error.message || "Không thể lưu câu Kinh Thánh" };
    }

    revalidatePath("/bible");
    return { success: true, data: entry };
  } catch (error: any) {
    console.error("Lỗi khi lưu câu Kinh Thánh:", error);
    return { success: false, error: error?.message || "Không thể lưu câu Kinh Thánh" };
  }
};

export const saveManyVersesToCollection = async ({
  userId,
  verses,
  collectionName = "Yêu thích"
}: {
  userId: string;
  verses: {
    bookId: string;
    chapter: number;
    verse: number;
    text: string;
  }[];
  collectionName?: string;
}) => {
  try {
    const entries = verses.map(v => ({
      user_id: userId,
      book_id: v.bookId,
      chapter: v.chapter,
      verse: v.verse,
      text: v.text,
      collection_name: collectionName,
    }));

    const { data, error } = await adminDb
      .from("verse_collections")
      .insert(entries)
      .select();

    if (error) {
      console.error("[SAVE_MANY_VERSES] Supabase error:", error);
      return { success: false, error: error.message || "Không thể lưu các câu Kinh Thánh" };
    }

    revalidatePath("/bible");
    return { success: true, count: data?.length ?? 0 };
  } catch (error: any) {
    console.error("Lỗi khi lưu nhiều câu Kinh Thánh:", error);
    return { success: false, error: error?.message || "Không thể lưu các câu Kinh Thánh" };
  }
};
