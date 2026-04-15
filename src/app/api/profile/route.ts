import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

export async function GET() {
  try {
    const authUser = await getCurrentUser();
    if (!authUser) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = authUser.id;

    // Fetch user data
    const { data: users } = await db
      .from("users")
      .select("id, name, email, image, bio, location, created_at")
      .eq("id", userId)
      .limit(1);

    const userData = users?.[0];

    if (!userData) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    // Fetch streak data
    const { data: streaks } = await db
      .from("streak")
      .select("*")
      .eq("user_id", userId)
      .limit(1);

    let streak = streaks?.[0];
    if (!streak) {
      const { data: newStreak } = await db
        .from("streak")
        .insert({ user_id: userId })
        .select()
        .single();
      streak = newStreak;
    }

    // Fetch reading history for chart (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const { data: readingHistory } = await db
      .from("reading_history")
      .select("timestamp")
      .eq("user_id", userId)
      .gte("timestamp", sevenDaysAgo.toISOString())
      .order("timestamp", { ascending: true });

    // Group by day
    const dayMap = new Map<string, number>();
    const dayNames = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const dayKey = d.toISOString().split("T")[0];
      dayMap.set(dayKey, 0);
    }

    readingHistory?.forEach((entry) => {
      const dayKey = entry.timestamp.split("T")[0];
      dayMap.set(dayKey, (dayMap.get(dayKey) || 0) + 1);
    });

    const chartData = Array.from(dayMap.entries()).map(([date, count]) => {
      const d = new Date(date);
      return {
        day: dayNames[d.getDay()],
        verses: count,
      };
    });

    // Fetch saved verses (limit 5)
    const { data: savedVerses } = await db
      .from("verse_collections")
      .select("id, text, book_id, chapter, verse")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(5);

    // Total saved count
    const { count: totalSavedCount } = await db
      .from("verse_collections")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Notes count
    const { count: notesCount } = await db
      .from("notes")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Highlights count
    const { count: highlightsCount } = await db
      .from("highlights")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    const { data: memberships } = await db
      .from("community_members")
      .select("community_id")
      .eq("user_id", userId);

    const communityIds = [...new Set((memberships || []).map((m) => m.community_id))];
    const { data: communities } = communityIds.length
      ? await db
          .from("communities")
          .select("id, name, description, image_url")
          .in("id", communityIds)
      : { data: [] as Array<{ id: string; name: string; description: string | null; image_url: string | null }> };

    const { count: sharedPostsCount } = await db
      .from("post_shares")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    const data = {
      user: {
        id: userData.id,
        name: userData.name,
        image: userData.image,
        bio: userData.bio,
        location: userData.location,
        createdAt: userData.created_at,
      },
      streak: {
        currentStreak: streak?.current_streak ?? 0,
        longestStreak: streak?.longest_streak ?? 0,
        totalReadDays: streak?.total_read_days ?? 0,
        lastReadDate: streak?.last_read_date,
        todayReadCompleted: streak?.today_read_completed ?? false,
      },
      chartData,
      savedVerses: savedVerses?.map((v) => ({
        id: v.id,
        text: v.text,
        reference: `${v.book_id} ${v.chapter}:${v.verse}`,
        bookId: v.book_id,
        chapter: v.chapter,
        verse: v.verse,
      })) ?? [],
      totalSavedCount: totalSavedCount ?? 0,
      notesCount: notesCount ?? 0,
      highlightsCount: highlightsCount ?? 0,
      sharedPostsCount: sharedPostsCount ?? 0,
      groups:
        communities?.map((group) => ({
          id: group.id,
          name: group.name,
          description: group.description,
          imageUrl: group.image_url,
        })) ?? [],
    };

    return NextResponse.json({ success: true, data });
  } catch (error) {
    console.error("Error fetching profile:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
