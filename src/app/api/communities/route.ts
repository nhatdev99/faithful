import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

export async function GET() {
  try {
    const currentUser = await getCurrentUser();

    const [{ data: communities, error: communitiesError }, { data: members, error: membersError }] = await Promise.all([
      db
        .from("communities")
        .select("id, name, description, image_url, icon, cover_image_url, creator_id, is_public, created_at")
        .order("created_at", { ascending: false }),
      db.from("community_members").select("community_id, user_id"),
    ]);

    if (communitiesError || membersError) {
      return NextResponse.json(
        { error: communitiesError?.message || membersError?.message || "Failed to fetch communities" },
        { status: 500 }
      );
    }

    const memberMap = new Map<string, Set<string>>();
    (members || []).forEach((m) => {
      if (!memberMap.has(m.community_id)) memberMap.set(m.community_id, new Set());
      memberMap.get(m.community_id)?.add(m.user_id);
    });

    const result = (communities || []).map((community) => {
      const users = memberMap.get(community.id) || new Set<string>();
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
        memberCount: users.size,
        joinedByMe: !!currentUser?.id && users.has(currentUser.id),
      };
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Error fetching communities:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description = typeof body.description === "string" ? body.description.trim() : null;
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl.trim() : null;
    const icon = typeof body.icon === "string" ? body.icon.trim() : "groups";
    const coverImageUrl = typeof body.coverImageUrl === "string" ? body.coverImageUrl.trim() : null;
    const visibility = body.visibility === "private" ? "private" : "public";
    const acceptedPolicy = body.acceptedPolicy === true;

    if (!name) {
      return NextResponse.json({ error: "Ten cong dong la bat buoc" }, { status: 400 });
    }
    if (!acceptedPolicy) {
      return NextResponse.json({ error: "Ban can dong y chinh sach cong dong" }, { status: 400 });
    }

    const { data: created, error: createError } = await db
      .from("communities")
      .insert({
        name,
        description,
        image_url: imageUrl,
        icon,
        cover_image_url: coverImageUrl,
        creator_id: user.id,
        is_public: visibility === "public",
      })
      .select("id, name, description, image_url, icon, cover_image_url, creator_id, is_public, created_at")
      .single();

    if (createError || !created) {
      return NextResponse.json({ error: createError?.message || "Khong the tao cong dong" }, { status: 500 });
    }

    await db.from("community_members").insert({
      community_id: created.id,
      user_id: user.id,
      role: "owner",
    });

    return NextResponse.json(
      {
        id: created.id,
        name: created.name,
        description: created.description,
        imageUrl: created.image_url,
        icon: created.icon || "groups",
        coverImageUrl: created.cover_image_url,
        creatorId: created.creator_id,
        isPublic: created.is_public,
        createdAt: created.created_at,
        memberCount: 1,
        joinedByMe: true,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error creating community:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
