import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

type UserLite = {
  id: string;
  name: string | null;
  image: string | null;
};

export async function GET(request: NextRequest) {
  try {
    const currentUser = await getCurrentUser();
    const communityId = request.nextUrl.searchParams.get("communityId");
    const joinedOnly = request.nextUrl.searchParams.get("joinedOnly") === "true";
    const scope = request.nextUrl.searchParams.get("scope");

    let query = db
      .from("posts")
      .select("id, user_id, community_id, content, image_url, created_at, updated_at")
      .order("created_at", { ascending: false });

    if (joinedOnly) {
      if (!currentUser?.id) {
        return NextResponse.json([]);
      }

      const { data: memberships, error: membershipsError } = await db
        .from("community_members")
        .select("community_id")
        .eq("user_id", currentUser.id);

      if (membershipsError) {
        return NextResponse.json({ error: membershipsError.message }, { status: 500 });
      }

      const joinedCommunityIds = [...new Set((memberships || []).map((m) => m.community_id))];
      if (joinedCommunityIds.length === 0) {
        return NextResponse.json([]);
      }

      query = query.in("community_id", joinedCommunityIds);
    }

    if (communityId) {
      query = query.eq("community_id", communityId);
    }

    const { data: posts, error: postsError } = await query;

    if (postsError) {
      return NextResponse.json({ error: postsError.message }, { status: 500 });
    }

    if (!posts || posts.length === 0) {
      return NextResponse.json([]);
    }

    const postIds = posts.map((post) => post.id);
    const userIds = [...new Set(posts.map((post) => post.user_id))];
    const communityIds = [...new Set(posts.map((post) => post.community_id).filter(Boolean))] as string[];

    const [usersRes, communitiesRes, likesRes, sharesRes, commentsRes] = await Promise.all([
      db.from("users").select("id, name, image").in("id", userIds),
      communityIds.length > 0
        ? db.from("communities").select("id, name, is_public").in("id", communityIds)
        : Promise.resolve({ data: [], error: null }),
      db.from("post_likes").select("post_id, user_id").in("post_id", postIds),
      db.from("post_shares").select("post_id, user_id").in("post_id", postIds),
      db
        .from("post_comments")
        .select("id, post_id, user_id, content, created_at")
        .in("post_id", postIds)
        .order("created_at", { ascending: true }),
    ]);

    if (usersRes.error || communitiesRes.error || likesRes.error || sharesRes.error || commentsRes.error) {
      return NextResponse.json(
        {
          error:
            usersRes.error?.message ||
            communitiesRes.error?.message ||
            likesRes.error?.message ||
            sharesRes.error?.message ||
            commentsRes.error?.message ||
            "Failed to fetch posts",
        },
        { status: 500 }
      );
    }

    const commentUsers = commentsRes.data?.map((comment) => comment.user_id) || [];
    const allUserIds = [...new Set([...userIds, ...commentUsers])];
    const { data: allUsers, error: allUsersError } = await db
      .from("users")
      .select("id, name, image")
      .in("id", allUserIds);

    if (allUsersError) {
      return NextResponse.json({ error: allUsersError.message }, { status: 500 });
    }

    const usersMap = new Map<string, UserLite>((allUsers || []).map((u) => [u.id, u]));
    const communityMap = new Map<string, { name: string; isPublic: boolean }>(
      (communitiesRes.data || []).map((c) => [c.id, { name: c.name, isPublic: c.is_public }])
    );

    const likesByPost = new Map<string, Set<string>>();
    (likesRes.data || []).forEach((like) => {
      if (!likesByPost.has(like.post_id)) likesByPost.set(like.post_id, new Set());
      likesByPost.get(like.post_id)?.add(like.user_id);
    });

    const sharesByPost = new Map<string, Set<string>>();
    (sharesRes.data || []).forEach((share) => {
      if (!sharesByPost.has(share.post_id)) sharesByPost.set(share.post_id, new Set());
      sharesByPost.get(share.post_id)?.add(share.user_id);
    });

    const commentsByPost = new Map<string, Array<{ id: string; content: string; createdAt: string; user: UserLite }>>();
    (commentsRes.data || []).forEach((comment) => {
      const user = usersMap.get(comment.user_id) || { id: comment.user_id, name: "Nguoi dung", image: null };
      if (!commentsByPost.has(comment.post_id)) commentsByPost.set(comment.post_id, []);
      commentsByPost.get(comment.post_id)?.push({
        id: comment.id,
        content: comment.content,
        createdAt: comment.created_at,
        user,
      });
    });

    const result = posts.map((post) => {
      const owner = usersMap.get(post.user_id) || { id: post.user_id, name: "Nguoi dung", image: null };
      const likes = likesByPost.get(post.id) || new Set<string>();
      const shares = sharesByPost.get(post.id) || new Set<string>();
      const comments = commentsByPost.get(post.id) || [];
      const community = post.community_id ? communityMap.get(post.community_id) : null;

      return {
        id: post.id,
        content: post.content,
        imageUrl: post.image_url,
        createdAt: post.created_at,
        updatedAt: post.updated_at,
        communityId: post.community_id,
        communityName: community?.name || null,
        communityIsPublic: community?.isPublic ?? null,
        user: {
          id: owner.id,
          name: owner.name || "Nguoi dung",
          image: owner.image,
        },
        likesCount: likes.size,
        commentsCount: comments.length,
        sharesCount: shares.size,
        likedByMe: !!currentUser?.id && likes.has(currentUser.id),
        sharedByMe: !!currentUser?.id && shares.has(currentUser.id),
        comments,
      };
    });

    let filtered = result;
    if (scope === "public") {
      filtered = result.filter((post) => !post.communityId || post.communityIsPublic === true);
    } else if (scope === "my-groups") {
      filtered = result.filter((post) => !!post.communityId);
    } else if (scope === "private-circles") {
      filtered = result.filter((post) => post.communityId && post.communityIsPublic === false);
    }

    return NextResponse.json(filtered);
  } catch (error) {
    console.error("Error fetching posts:", error);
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
    const content = typeof body.content === "string" ? body.content.trim() : "";
    const imageUrl = typeof body.imageUrl === "string" ? body.imageUrl : null;
    const communityId = typeof body.communityId === "string" && body.communityId ? body.communityId : null;

    if (!content) {
      return NextResponse.json(
        { error: "Content is required" },
        { status: 400 }
      );
    }

    if (communityId) {
      const { data: member, error: memberError } = await db
        .from("community_members")
        .select("id")
        .eq("community_id", communityId)
        .eq("user_id", user.id)
        .maybeSingle();

      if (memberError) {
        return NextResponse.json({ error: memberError.message }, { status: 500 });
      }

      if (!member) {
        return NextResponse.json({ error: "Ban chua tham gia cong dong nay" }, { status: 403 });
      }
    }

    const { data: post, error } = await db
      .from("posts")
      .insert({
        user_id: user.id,
        community_id: communityId,
        content,
        image_url: imageUrl,
      })
      .select("id")
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, id: post.id }, { status: 201 });
  } catch (error) {
    console.error("Error creating post:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
