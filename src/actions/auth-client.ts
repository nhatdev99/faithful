import { syncProfile } from "@/actions/auth";
import { createClient } from "@/lib/supabase-client";

export async function register(data: { name: string; email: string; password: string }) {
  try {
    const supabase = createClient();
    if (!supabase) {
      return { error: "Hệ thống đăng ký trực tuyến chưa được cấu hình." };
    }

    // Dang ky tai khoan qua Supabase Client SDK.
    const { data: authData, error } = await supabase.auth.signUp({
      email: data.email,
      password: data.password,
      options: {
        data: {
          name: data.name,
          full_name: data.name,
        },
      },
    });

    if (error) {
      console.error("[AUTH_CLIENT] signUp error:", error);
      return { error: error.message || "Khong the tao tai khoan. Vui long thu lai." };
    }

    if (!authData.user) {
      return { error: "Khong the tao tai khoan. Vui long thu lai." };
    }

    // Fallback: dam bao co row trong public.users ngay ca khi DB trigger chua duoc apply.
    const fallbackName =
      authData.user.user_metadata?.full_name ||
      authData.user.user_metadata?.name ||
      data.name;

    const { error: syncError } = await syncProfile({
      id: authData.user.id,
      email: authData.user.email ?? data.email,
      name: fallbackName,
    });

    if (syncError) {
      console.error("[AUTH_CLIENT] syncProfile fallback error:", syncError);
    }

    return { success: true, user: authData.user };
  } catch (error: unknown) {
    console.error("[AUTH_CLIENT_V2] Register unexpected error:", error);
    const message = error instanceof Error ? error.message : "Khong the tao tai khoan. Vui long thu lai.";
    return { error: message };
  }
}
