import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

type CommunityRow = {
  id: string;
  name: string;
  description: string | null;
  image_url: string | null;
  icon: string | null;
  cover_image_url: string | null;
  creator_id: string;
  is_public: boolean;
  created_at: string;
};

function mapCommunityResponse(community: CommunityRow, memberCount: number, joinedByMe: boolean) {
  return {
    id: community.id,
    name: community.name,
    description: community.description,
    imageUrl: community.image_url,
    icon: community.icon || "groups",
    coverImageUrl: community.cover_image_url,
    creatorId: community.creator_id,
    isPublic: community.is_public,
    createdAt: community.created_at,
    memberCount,
    joinedByMe,
  };
}

async function getCommunityById(id: string) {
  const { data, error } = await db
    .from("communities")
    .select("id, name, description, image_url, icon, cover_image_url, creator_id, is_public, created_at")
    .eq("id", id)
    .maybeSingle();

  return { data: data as CommunityRow | null, error };
}

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const currentUser = await getCurrentUser();

    const [{ data: community, error: communityError }, { data: members, error: membersError }] = await Promise.all([
      getCommunityById(id),
      db.from("community_members").select("user_id, role").eq("community_id", id),
    ]);

    if (communityError || membersError) {
      return NextResponse.json(
        { error: communityError?.message || membersError?.message || "Khong tai duoc cong dong" },
        { status: 500 }
      );
    }

    if (!community) {
      return NextResponse.json({ error: "Cong dong khong ton tai" }, { status: 404 });
    }

    const joinedByMe = !!currentUser?.id && (members || []).some((member) => member.user_id === currentUser.id);

    return NextResponse.json(mapCommunityResponse(community, members?.length || 0, joinedByMe));
  } catch (error) {
    console.error("Error fetching community detail:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: existing, error: existingError } = await db
      .from("communities")
      .select("id, creator_id")
      .eq("id", id)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json({ error: existingError.message }, { status: 500 });
    }

    if (!existing) {
      return NextResponse.json({ error: "Cong dong khong ton tai" }, { status: 404 });
    }

    if (existing.creator_id !== user.id) {
      return NextResponse.json({ error: "Ban khong co quyen chinh sua cong dong nay" }, { status: 403 });
    }

    const body = await request.json().catch(() => ({}));
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : null;
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : null;
    const icon = typeof body.icon === "string" ? body.icon.trim() : "groups";
    const coverImageUrl = typeof body.coverImageUrl === "string" ? body.coverImageUrl.trim() : null;
    const visibility = body.visibility === "private" ? "private" : "public";

    if (!name) {
      return NextResponse.json({ error: "Ten cong dong la bat buoc" }, { status: 400 });
    }

    const { data: updated, error: updateError } = await db
      .from("communities")
      .update({
        name,
        description,
        image_url: imageUrl,
        icon,
        cover_image_url: coverImageUrl,
        is_public: visibility === "public",
      })
      .eq("id", id)
      .select("id, name, description, image_url, icon, cover_image_url, creator_id, is_public, created_at")
      .single();

    if (updateError || !updated) {
      return NextResponse.json({ error: updateError?.message || "Khong the cap nhat cong dong" }, { status: 500 });
    }

    const { data: members, error: membersError } = await db.from("community_members").select("user_id").eq("community_id", id);

    if (membersError) {
      return NextResponse.json({ error: membersError.message }, { status: 500 });
    }

    const joinedByMe = (members || []).some((member) => member.user_id === user.id);
    return NextResponse.json(mapCommunityResponse(updated as CommunityRow, members?.length || 0, joinedByMe));
  } catch (error) {
    console.error("Error updating community:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: existing, error: existingError } = await db
      .from("communities")
      .select("id, creator_id")
      .eq("id", id)
      .maybeSingle();

    if (existingError) {
      return NextResponse.json({ error: existingError.message }, { status: 500 });
    }

    if (!existing) {
      return NextResponse.json({ error: "Cong dong khong ton tai" }, { status: 404 });
    }

    if (existing.creator_id !== user.id) {
      return NextResponse.json({ error: "Ban khong co quyen xoa cong dong nay" }, { status: 403 });
    }

    const { error: deleteError } = await db.from("communities").delete().eq("id", id);

    if (deleteError) {
      return NextResponse.json({ error: deleteError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting community:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
