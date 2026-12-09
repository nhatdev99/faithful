import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: sermons, error } = await db
      .from("sermons")
      .select("*")
      .eq("user_id", user.id)
      .order("updated_at", { ascending: false });

    if (error) {
      console.error("Error fetching sermons from Supabase:", error);
      return NextResponse.json([]);
    }

    return NextResponse.json(Array.isArray(sermons) ? sermons : []);
  } catch (error) {
    console.error("Error fetching sermons:", error);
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
    const { title, description, content, verseReferences, tags, visibility } = body;

    if (!title || !content) {
      return NextResponse.json(
        { error: "Missing required fields: title, content" },
        { status: 400 }
      );
    }

    const { data: sermon, error } = await db
      .from("sermons")
      .insert({
        user_id: user.id,
        title,
        description,
        content,
        verse_references: verseReferences,
        tags,
        visibility: visibility || "private",
      })
      .select()
      .single();

    if (error) {
      console.error("Error creating sermon:", error);
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json(sermon, { status: 201 });
  } catch (error) {
    console.error("Error creating sermon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}