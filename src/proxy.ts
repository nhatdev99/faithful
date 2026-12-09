import { NextResponse, type NextRequest } from "next/server";
import {
  resolveAppRoutingDecision,
  UI_MODE_COOKIE,
  UI_MODE_MAX_AGE,
} from "@/lib/device-mode";
import { updateSession } from "@/lib/supabase-server";

export async function proxy(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const routingDecision = resolveAppRoutingDecision({
    pathname,
    modeParam: searchParams.get("mode"),
    modeCookie: request.cookies.get(UI_MODE_COOKIE)?.value ?? null,
    userAgent: request.headers.get("user-agent") ?? "",
    secChUaMobile: request.headers.get("sec-ch-ua-mobile"),
  });

  if (routingDecision.action === "redirect_mobile") {
    const targetUrl = new URL(routingDecision.targetPath, request.url);
    const response = NextResponse.redirect(targetUrl);
    response.headers.set("Vary", "User-Agent, Sec-CH-UA-Mobile");
    if (routingDecision.setCookie) {
      response.cookies.set(UI_MODE_COOKIE, routingDecision.setCookie, {
        path: "/",
        maxAge: UI_MODE_MAX_AGE,
        sameSite: "lax",
      });
    }
    return response;
  }

  if (routingDecision.action === "clean_web_url") {
    const cleanUrl = request.nextUrl.clone();
    cleanUrl.searchParams.delete("mode");
    const response = NextResponse.redirect(cleanUrl);
    response.cookies.set(UI_MODE_COOKIE, routingDecision.setCookie, {
      path: "/",
      maxAge: UI_MODE_MAX_AGE,
      sameSite: "lax",
    });
    return response;
  }

  const publicRoutes = [
    "/",
    "/invite",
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
    "/((?!api|_next/static|_next/image|m(?:/|$)|favicon.ico|icon.png|apple-icon.png|faithful.png|manifest.webmanifest|sitemap.xml|robots.txt|.*(?:opengraph-image|twitter-image)).*)",
  ],
};
