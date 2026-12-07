import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase-server";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const publicRoutes = [
    "/",
    "/install",
    "/policies",
    "/privacy",
    "/terms",
    "/app",
    "/bible",
    "/hymns",
    "/search",
  ];

  const authRoutes = [
    "/login",
    "/register",
    "/auth/callback",
  ];

  const isPublicRoute = publicRoutes.some(
    (route) =>
      pathname === route || (route !== "/" && pathname.startsWith(`${route}/`))
  );
  const isAuthRoute = authRoutes.includes(pathname);

  if (isAuthRoute || isPublicRoute) {
    return await updateSession(request);
  }

  return await updateSession(request);
}

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|icon.png|apple-icon.png|faithful.png|manifest.webmanifest|sitemap.xml|robots.txt|.*(?:opengraph-image|twitter-image)).*)",
  ],
};
