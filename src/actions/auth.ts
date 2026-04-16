"use server";

import { createClient } from "@/lib/supabase-server";
import db from "@/lib/db";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

/**
 * Đăng ký tài khoản mới (Email/Password)
 */
// register function removed as it is now handled via client-side signUp

/**
 * Đồng bộ profile người dùng bằng quyền Admin (Service Role)
 */
export async function syncProfile(data: { id: string; email: string; name: string }) {
  const { id, email, name } = data;
  
  try {
    const { error } = await db
      .from("users")
      .upsert(
        {
          id,
          email,
          name: name || "",
          created_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

    if (error) {
      console.error("[SYNC_PROFILE] Error:", error);
      return { error: "Không thể tạo hồ sơ người dùng." };
    }

    return { success: true };
  } catch (error: any) {
    console.error("[SYNC_PROFILE] Catch error:", error);
    return { error: `Lỗi đồng bộ: ${error?.message || error}` };
  }
}

/**
 * Đăng nhập với Email/Password
 */
export async function signInWithEmail(data: any) {
  const { email, password } = data;

  if (!email || !password) {
    return { error: "Vui lòng nhập đầy đủ email và mật khẩu" };
  }

  try {
    const supabase = await createClient();

    const { data: authData, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      console.error("[SIGN_IN] Error:", error);
      const message = error.message || "Email hoặc mật khẩu không chính xác";
      if (message.toLowerCase().includes("not confirmed") || message.toLowerCase().includes("email chưa được xác nhận") || message.toLowerCase().includes("email_confirmed")) {
        return { error: "Email chưa được xác nhận. Vui lòng kiểm tra email hoặc thử lại sau." };
      }
      return { error: message };
    }

    if (!authData.session) {
      console.error("[SIGN_IN] No session returned:", authData);
      return { error: "Không thể tạo phiên đăng nhập. Vui lòng thử lại." };
    }

    revalidatePath("/");

    return { success: true };
  } catch (error: any) {
    console.error("[SIGN_IN] Catch error:", error);
    return { error: `Đã xảy ra lỗi: ${error?.message || error}` };
  }
}

/**
 * Đăng nhập với Google
 */
export async function signInWithGoogle() {
  try {
    const supabase = await createClient();

    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/auth/callback`,
      },
    });

    if (error) {
      return { error: error.message };
    }

    if (data.url) {
      redirect(data.url);
    }

    return { error: "No redirect URL" };
  } catch (error: any) {
    console.error("[GOOGLE_SIGN_IN] Error:", error);
    return { error: error?.message || "An error occurred" };
  }
}

/**
 * Đăng xuất
 */
export async function logout() {
  try {
    const supabase = await createClient();
    await supabase.auth.signOut();

    revalidatePath("/", "layout");
    return { success: true };
  } catch (error: any) {
    console.error("[LOGOUT] Error:", error);
    return { error: error?.message || "An error occurred" };
  }
}

/**
 * Lấy session hiện tại
 */
export async function getSession() {
  try {
    const supabase = await createClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    return session;
  } catch (error) {
    console.error("[GET_SESSION] Error:", error);
    return null;
  }
}

/**
 * Lấy user hiện tại
 */
export async function getCurrentUser() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) return null;

    // Get user profile from database
    const { data: profile } = await supabase
      .from("users")
      .select("*")
      .eq("id", user.id)
      .single();

    return {
      id: user.id,
      email: user.email,
      name: profile?.name || user.user_metadata?.full_name || "",
      image: user.user_metadata?.image || profile?.image || null,
      ...profile,
    };
  } catch (error) {
    console.error("[GET_CURRENT_USER] Error:", error);
    return null;
  }
}

/**
 * Ràng buộc quyền Admin. Nếu không phải Admin sẽ redirect về trang chủ.
 */
export async function requireAdmin() {
  const user = await getCurrentUser();
  
  if (!user || user.role !== "admin") {
    redirect("/");
  }
  
  return user;
}
