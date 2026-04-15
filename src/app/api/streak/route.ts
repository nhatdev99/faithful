import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import db from "@/lib/db";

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
        .insert({ user_id: user.id })
        .select()
        .single();
      streak = newStreak;
    }

    return NextResponse.json(streak);
  } catch (error) {
    console.error("Error fetching streak:", error);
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
    const { action } = body;

    if (action !== 'record_reading') {
      return NextResponse.json(
        { error: "Invalid action. Use 'record_reading'" },
        { status: 400 }
      );
    }

    const today = new Date().toISOString();

    const { data: streaks } = await db
      .from("streak")
      .select("*")
      .eq("user_id", user.id)
      .limit(1);

    let streakData = streaks?.[0];

    if (!streakData) {
      const { data: newStreak } = await db
        .from("streak")
        .insert({
          user_id: user.id,
          current_streak: 1,
          longest_streak: 1,
          total_read_days: 1,
          last_read_date: today,
          today_read_completed: true,
        })
        .select()
        .single();
      return NextResponse.json(newStreak);
    }

    if (streakData.today_read_completed) {
      return NextResponse.json(streakData);
    }

    const lastReadDate = streakData.last_read_date?.split("T")[0];
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = yesterday.toISOString().split("T")[0];

    let newCurrentStreak = streakData.current_streak;
    let newLongestStreak = streakData.longest_streak;
    let newTotalReadDays = streakData.total_read_days;

    if (lastReadDate === yesterdayStr) {
      newCurrentStreak += 1;
    } else {
      newCurrentStreak = 1;
    }
    newTotalReadDays += 1;
    if (newCurrentStreak > newLongestStreak) {
      newLongestStreak = newCurrentStreak;
    }

    const { data: updatedStreak } = await db
      .from("streak")
      .update({
        current_streak: newCurrentStreak,
        longest_streak: newLongestStreak,
        total_read_days: newTotalReadDays,
        last_read_date: today,
        today_read_completed: true,
      })
      .eq("user_id", user.id)
      .select()
      .single();

    return NextResponse.json(updatedStreak);
  } catch (error) {
    console.error("Error recording reading:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}