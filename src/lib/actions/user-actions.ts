'use server';

import db from "@/lib/db";
import { revalidatePath } from "next/cache";
import dayjs from "dayjs";
import isBetween from "dayjs/plugin/isBetween";

dayjs.extend(isBetween);

export async function getUserProfileData(userId: string) {
  try {
    const { data: users } = await db
      .from("users")
      .select("id, name, email, image, created_at")
      .eq("id", userId)
      .limit(1);

    const user = users?.[0];
    if (!user) return { success: false, error: "Không tìm thấy người dùng" };

    const { data: streaks } = await db
      .from("streak")
      .select("*")
      .eq("user_id", userId)
      .limit(1);

    const { data: savedVerses } = await db
      .from("verse_collections")
      .select("id, text, book_id, chapter, verse")
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(3);

    const { count: totalSavedCount } = await db
      .from("verse_collections")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    const sevenDaysAgo = dayjs().subtract(6, 'day').startOf('day').toISOString();
    const { data: history } = await db
      .from("reading_history")
      .select("timestamp")
      .eq("user_id", userId)
      .gte("timestamp", sevenDaysAgo)
      .order("timestamp", { ascending: true });

    const chartData = Array.from({ length: 7 }).map((_, i) => {
      const date = dayjs().subtract(6 - i, 'day');
      const dateStr = date.format('YYYY-MM-DD');
      const count = history?.filter((h) => 
        dayjs(h.timestamp).format('YYYY-MM-DD') === dateStr
      ).length ?? 0;
      const dayLabels = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
      const dayLabel = dayLabels[date.day()];
      return { day: dayLabel, verses: count, isToday: i === 6 };
    });

    return {
      success: true,
      data: {
        user,
        streak: streaks?.[0],
        savedVerses,
        totalSavedCount: totalSavedCount ?? 0,
        chartData
      }
    };
  } catch (error) {
    console.error("Lỗi khi lấy dữ liệu profile:", error);
    return { success: false, error: "Đã xảy ra lỗi hệ thống" };
  }
}

export async function updateUserProfile(userId: string, data: { name?: string }) {
  try {
    const { data: updatedUser, error } = await db
      .from("users")
      .update(data)
      .eq("id", userId)
      .select()
      .single();

    if (error) {
      return { success: false, error: "Không thể cập nhật thông tin" };
    }

    revalidatePath("/profile");
    return { success: true, data: updatedUser };
  } catch (error) {
    console.error("Lỗi khi cập nhật profile:", error);
    return { success: false, error: "Không thể cập nhật thông tin" };
  }
}
