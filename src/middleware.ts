import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase-server";

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const publicRoutes = [
    "/",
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
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );
  const isAuthRoute = authRoutes.includes(pathname);

  // Allow auth routes and public routes
  if (isAuthRoute || isPublicRoute) {
    return await updateSession(request);
  }

  // For protected routes, updateSession will handle redirecting to login if needed
  return await updateSession(request);
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};

