import { NextResponse } from "next/server";
import { getCurrentUser } from "@/actions/auth";
import db from "@/lib/db";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user || user.role !== "admin") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    // Lấy số lượng từ các bảng
    const [
      { count: userCount },
      { count: postCount },
      { count: communityCount },
      { count: hymnCount },
    ] = await Promise.all([
      db.from("users").select("*", { count: "exact", head: true }),
      db.from("posts").select("*", { count: "exact", head: true }),
      db.from("communities").select("*", { count: "exact", head: true }),
      db.from("hymns").select("*", { count: "exact", head: true }),
    ]);

    return NextResponse.json({
      data: {
        users: userCount || 0,
        posts: postCount || 0,
        communities: communityCount || 0,
        hymns: hymnCount || 0,
      },
    });
  } catch (error: any) {
    console.error("[ADMIN_STATS_API] Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 }
    );
  }
}
