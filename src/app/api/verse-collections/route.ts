import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: collections } = await db
      .from("verse_collections")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    return NextResponse.json(collections);
  } catch (error) {
    console.error("Error fetching verse collections:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { bookId, chapter, verse, text, collectionName, pinned, tags } = body;

    if (!bookId || !chapter || !verse || !text) {
      return NextResponse.json(
        { error: "Missing required fields: bookId, chapter, verse, text" },
        { status: 400 }
      );
    }

    const { data: collection, error } = await db
      .from("verse_collections")
      .insert({
        user_id: user.id,
        book_id: bookId,
        chapter: parseInt(chapter),
        verse: parseInt(verse),
        text,
        collection_name: collectionName || "Yêu thích",
        pinned: pinned || false,
        tags: tags || [],
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating verse collection:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(collection, { status: 201 });
  } catch (error) {
    console.error("Error creating verse collection:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}