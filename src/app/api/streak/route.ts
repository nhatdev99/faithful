import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

// Helper function to get date string in YYYY-MM-DD (Server local time)
function getDateString(date: Date) {
  return date.toISOString().split("T")[0];
}

export async function GET(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { data: streaks } = await db
      .from("streak")
      .select("*")
      .eq("user_id", user.id)
      .limit(1);

    let streak = streaks?.[0];

    if (!streak) {
      const { data: newStreak } = await db
        .from("streak")
        .insert({
          user_id: user.id,
          current_streak: 0,
          longest_streak: 0,
          total_read_days: 0,
          today_read_completed: false
        })
        .select()
        .single();
      streak = newStreak;
    } else {
      // Logic reset today_read_completed nếu đã sang ngày mới
      const today = getDateString(new Date());
      const lastRead = streak.last_read_date ? streak.last_read_date.split("T")[0] : null;

      if (lastRead !== today && streak.today_read_completed) {
        // Reset flag cho ngày mới
        const { data: resetStreak } = await db
          .from("streak")
          .update({ today_read_completed: false })
          .eq("user_id", user.id)
          .select()
          .single();
        streak = resetStreak;
      }
    }

    return NextResponse.json(streak);
  } catch (error) {
    console.error("Error fetching streak:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { action } = await request.json();
    if (action !== 'record_reading') {
      return NextResponse.json({ error: "Invalid action" }, { status: 400 });
    }

    const now = new Date();
    const todayStr = getDateString(now);

    const { data: streaks } = await db
      .from("streak")
      .select("*")
      .eq("user_id", user.id)
      .limit(1);

    let streakData = streaks?.[0];

    // 1. Nếu chưa bao giờ có streak
    if (!streakData) {
      const { data: newStreak } = await db
        .from("streak")
        .insert({
          user_id: user.id,
          current_streak: 1,
          longest_streak: 1,
          total_read_days: 1,
          last_read_date: now.toISOString(),
          today_read_completed: true,
        })
        .select()
        .single();
      return NextResponse.json(newStreak);
    }

    // 2. Nếu hôm nay đã đọc rồi
    const lastReadDateStr = streakData.last_read_date ? streakData.last_read_date.split("T")[0] : null;
    if (lastReadDateStr === todayStr) {
      return NextResponse.json(streakData);
    }

    // 3. Tính toán streak mới
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = getDateString(yesterday);

    let newCurrentStreak = streakData.current_streak;
    let newTotalReadDays = streakData.total_read_days + 1;

    if (lastReadDateStr === yesterdayStr) {
      // Đọc liên tiếp từ hôm qua
      newCurrentStreak += 1;
    } else {
      // Bị ngắt quãng, bắt đầu lại từ 1
      newCurrentStreak = 1;
    }

    const newLongestStreak = Math.max(streakData.longest_streak, newCurrentStreak);

    const { data: updatedStreak } = await db
      .from("streak")
      .update({
        current_streak: newCurrentStreak,
        longest_streak: newLongestStreak,
        total_read_days: newTotalReadDays,
        last_read_date: now.toISOString(),
        today_read_completed: true,
      })
      .eq("user_id", user.id)
      .select()
      .single();

    return NextResponse.json(updatedStreak);
  } catch (error) {
    console.error("Error recording reading:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
