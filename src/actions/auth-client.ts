import { createClient } from "@/lib/supabase-client";

export async function register(data: { name: string; email: string; password: string }) {
  try {
    const supabase = createClient();

    // Dang ky tai khoan qua Supabase Client SDK.
    // Profile se duoc tao tu dong boi DB trigger (auth.users -> public.users).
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

    return { success: true, user: authData.user };
  } catch (error: unknown) {
    console.error("[AUTH_CLIENT_V2] Register unexpected error:", error);
    const message = error instanceof Error ? error.message : "Khong the tao tai khoan. Vui long thu lai.";
    return { error: message };
  }
}
