import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const content = typeof body.content === "string" ? body.content.trim() : "";

    if (!content) {
      return NextResponse.json({ error: "Noi dung binh luan la bat buoc" }, { status: 400 });
    }

    const { data: comment, error } = await db
      .from("post_comments")
      .insert({
        post_id: id,
        user_id: user.id,
        content,
      })
      .select("id, post_id, user_id, content, created_at")
      .single();

    if (error || !comment) {
      return NextResponse.json({ error: error?.message || "Khong the tao binh luan" }, { status: 500 });
    }

    const { data: commentUser } = await db
      .from("users")
      .select("id, name, image")
      .eq("id", user.id)
      .single();

    return NextResponse.json(
      {
        id: comment.id,
        postId: comment.post_id,
        content: comment.content,
        createdAt: comment.created_at,
        user: {
          id: commentUser?.id || user.id,
          name: commentUser?.name || user.name || "Nguoi dung",
          image: commentUser?.image || null,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating comment:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
