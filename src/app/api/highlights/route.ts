import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: highlights } = await db
      .from("highlights")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    return NextResponse.json(highlights);
  } catch (error) {
    console.error("Error fetching highlights:", error);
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
    const { bookId, chapter, verse, selectionText, color } = body;

    if (!bookId || !chapter || !verse) {
      return NextResponse.json(
        { error: "Missing required fields: bookId, chapter, verse" },
        { status: 400 }
      );
    }

    const { data: highlight, error } = await db
      .from("highlights")
      .insert({
        user_id: user.id,
        book_id: bookId,
        chapter: parseInt(chapter),
        verse: parseInt(verse),
        selection_text: selectionText,
        color,
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating highlight:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(highlight, { status: 201 });
  } catch (error) {
    console.error("Error creating highlight:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}