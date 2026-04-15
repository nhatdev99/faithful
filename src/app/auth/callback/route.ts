import { createClient } from "@/lib/supabase-server";
import db from "@/lib/db";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get("code");

  if (code) {
    const supabase = await createClient();
    await supabase.auth.exchangeCodeForSession(code);

    // Fallback: dam bao user profile ton tai voi luong OAuth.
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (user?.id) {
      const name = user.user_metadata?.full_name || user.user_metadata?.name || "";

      const { error } = await db.from("users").upsert(
        {
          id: user.id,
          email: user.email ?? null,
          name,
          image: user.user_metadata?.avatar_url ?? null,
          created_at: new Date().toISOString(),
        },
        { onConflict: "id" }
      );

      if (error) {
        console.error("[AUTH_CALLBACK] sync profile error:", error);
      }
    }
  }

  return NextResponse.redirect(new URL("/", request.url));
}
