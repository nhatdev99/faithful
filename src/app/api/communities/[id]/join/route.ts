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
    const acceptedPolicy = body.acceptedPolicy === true;

    if (!acceptedPolicy) {
      return NextResponse.json({ error: "Ban can dong y chinh sach cong dong" }, { status: 400 });
    }

    const { data: community, error: communityError } = await db
      .from("communities")
      .select("id, creator_id, is_public")
      .eq("id", id)
      .maybeSingle();

    if (communityError) {
      return NextResponse.json({ error: communityError.message }, { status: 500 });
    }

    if (!community) {
      return NextResponse.json({ error: "Cong dong khong ton tai" }, { status: 404 });
    }

    const isOwner = community.creator_id === user.id;
    if (!community.is_public && !isOwner) {
      return NextResponse.json({ error: "Group private chi cho phep join qua loi moi cua quan tri vien" }, { status: 403 });
    }

    const { error } = await db
      .from("community_members")
      .upsert(
        {
          community_id: id,
          user_id: user.id,
          role: "member",
        },
        { onConflict: "community_id,user_id" }
      );

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error joining community:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
