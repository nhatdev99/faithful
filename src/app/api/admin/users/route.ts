import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth";
import db from "@/lib/db";

/**
 * Lấy danh sách người dùng
 */
export async function GET(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const { data: users, error } = await db
      .from("users")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ data: users });
  } catch (error: any) {
    console.error("[ADMIN_USERS_GET] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}

/**
 * Cập nhật thông tin người dùng (ví dụ: Thay đổi Role)
 */
export async function PATCH(req: NextRequest) {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await req.json();
    const { userId, role } = body;

    if (!userId || !role) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    // Không cho phép tự hạ quyền của chính mình
    if (userId === user.id && role !== "admin") {
      return NextResponse.json(
        { error: "Bạn không thể tự hạ quyền quản trị của chính mình." },
        { status: 400 }
      );
    }

    const { data, error } = await db
      .from("users")
      .update({ role, updated_at: new Date().toISOString() })
      .eq("id", userId)
      .select()
      .single();

    if (error) throw error;

    return NextResponse.json({
      success: true,
      data,
      message: "Cập nhật quyền hạn thành công",
    });
  } catch (error: any) {
    console.error("[ADMIN_USERS_PATCH] Error:", error);
    return NextResponse.json(
      { error: error?.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
