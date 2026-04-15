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

    const body = await request.json().catch(() => ({}));
    const message = typeof body.message === "string" ? body.message.trim() : null;

    const { error } = await db
      .from("post_shares")
      .upsert(
        {
          post_id: id,
          user_id: user.id,
          message,
        },
        { onConflict: "post_id,user_id" }
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, shared: true });
  } catch (error) {
    console.error("Error sharing post:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
