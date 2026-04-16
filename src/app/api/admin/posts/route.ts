import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth";
import db from "@/lib/db";

/**
 * Lấy danh sách bài viết cộng đồng
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Lấy bài viết kèm thông tin cơ bản của tác giả
    const { data: posts, error } = await db
      .from("posts")
      .select(`
        *,
        author:users(id, name, email, image)
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ data: posts });
  } catch (error: any) {
    console.error("[ADMIN_POSTS_GET] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/**
 * Xóa bài viết (Admin được quyền xóa bài bất kỳ)
 */
export async function DELETE(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const postId = searchParams.get("postId");

    if (!postId) {
      return NextResponse.json(
        { error: "Missing postId" },
        { status: 400 }
      );
    }

    const { error } = await db
      .from("posts")
      .delete()
      .eq("id", postId);

    if (error) throw error;

    return NextResponse.json({
      success: true,
      message: "Đã xóa bài viết thành công",
    });
  } catch (error: any) {
    console.error("[ADMIN_POSTS_DELETE] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
