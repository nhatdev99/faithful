import { describe, expect, it } from "vitest";
import {
  isAppRedirectablePath,
  isCrawlerUserAgent,
  isMobilePhoneUserAgent,
  mapNextAppPathToMobileWeb,
  resolveAppRoutingDecision,
} from "@/lib/device-mode";

const IPHONE_UA =
  "Mozilla/5.0 (iPhone; CPU iPhone OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1";
const ANDROID_PHONE_UA =
  "Mozilla/5.0 (Linux; Android 15; Pixel 9) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Mobile Safari/537.36";
const IPAD_UA =
  "Mozilla/5.0 (iPad; CPU OS 18_3 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.3 Mobile/15E148 Safari/604.1";
const DESKTOP_UA =
  "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Safari/537.36";
const GOOGLEBOT_MOBILE_UA =
  "Mozilla/5.0 (Linux; Android 6.0.1; Nexus 5X Build/MMB29P) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/133.0.0.0 Mobile Safari/537.36 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)";
const ZALO_BOT_UA =
  "Mozilla/5.0 (compatible; ZaloPC/1.0; +https://zalo.me)";

describe("Mobile Device Detection & Dual-Experience Routing", () => {
  it("detects iPhones, Android phones, and Sec-CH-UA-Mobile while excluding desktops, tablets, and SEO crawlers", () => {
    expect(isMobilePhoneUserAgent(IPHONE_UA)).toBe(true);
    expect(isMobilePhoneUserAgent(ANDROID_PHONE_UA)).toBe(true);
    expect(isMobilePhoneUserAgent(DESKTOP_UA, "?1")).toBe(true);

    expect(isMobilePhoneUserAgent(DESKTOP_UA)).toBe(false);
    expect(isMobilePhoneUserAgent(IPAD_UA)).toBe(false);
    expect(isMobilePhoneUserAgent(GOOGLEBOT_MOBILE_UA, "?1")).toBe(false);
    expect(isCrawlerUserAgent(GOOGLEBOT_MOBILE_UA)).toBe(true);
    expect(isCrawlerUserAgent(ZALO_BOT_UA)).toBe(true);
  });

  it("only targets Next.js Web App routes and preserves SEO Landing / Policies / Install pages", () => {
    expect(isAppRedirectablePath("/app")).toBe(true);
    expect(isAppRedirectablePath("/bible")).toBe(true);
    expect(isAppRedirectablePath("/notes")).toBe(true);
    expect(isAppRedirectablePath("/sermons")).toBe(true);
    expect(isAppRedirectablePath("/verse-collections")).toBe(true);

    expect(isAppRedirectablePath("/")).toBe(false);
    expect(isAppRedirectablePath("/install")).toBe(false);
    expect(isAppRedirectablePath("/policies")).toBe(false);
    expect(isAppRedirectablePath("/privacy")).toBe(false);
    expect(isAppRedirectablePath("/terms")).toBe(false);
    expect(isAppRedirectablePath("/m")).toBe(false);
    expect(isAppRedirectablePath("/hymns")).toBe(false);
  });

  it("maps Next.js app routes to matching Expo Web /m routes", () => {
    expect(mapNextAppPathToMobileWeb("/app")).toBe("/m");
    expect(mapNextAppPathToMobileWeb("/bible")).toBe("/m/bible");
    expect(mapNextAppPathToMobileWeb("/notes")).toBe("/m/study");
    expect(mapNextAppPathToMobileWeb("/sermons")).toBe("/m/study");
    expect(mapNextAppPathToMobileWeb("/verse-collections")).toBe("/m/study");
  });

  it("auto-redirects phones to /m, lets ?mode=web override and set cookie, and respects cookie preferences", () => {
    // 1. iPhone opening /app -> redirects to /m
    expect(
      resolveAppRoutingDecision({
        pathname: "/app",
        modeParam: null,
        modeCookie: null,
        userAgent: IPHONE_UA,
      })
    ).toEqual({ action: "redirect_mobile", targetPath: "/m" });

    // 2. Android phone opening /bible -> redirects to /m/bible
    expect(
      resolveAppRoutingDecision({
        pathname: "/bible",
        modeParam: null,
        modeCookie: null,
        userAgent: ANDROID_PHONE_UA,
      })
    ).toEqual({ action: "redirect_mobile", targetPath: "/m/bible" });

    // 3. iPhone opening Landing Page / -> stays on Next.js SEO Landing Page
    expect(
      resolveAppRoutingDecision({
        pathname: "/",
        modeParam: null,
        modeCookie: null,
        userAgent: IPHONE_UA,
      })
    ).toEqual({ action: "pass" });

    // 4. iPhone tapping "Chuyển sang bản Web chuẩn" (/app?mode=web) -> sets web cookie & cleans URL
    expect(
      resolveAppRoutingDecision({
        pathname: "/app",
        modeParam: "web",
        modeCookie: null,
        userAgent: IPHONE_UA,
      })
    ).toEqual({ action: "clean_web_url", setCookie: "web" });

    // 5. iPhone with web cookie opening /app -> stays on pure Next.js Web
    expect(
      resolveAppRoutingDecision({
        pathname: "/app",
        modeParam: null,
        modeCookie: "web",
        userAgent: IPHONE_UA,
      })
    ).toEqual({ action: "pass" });

    // 6. Desktop opening /app -> stays on pure Next.js Web
    expect(
      resolveAppRoutingDecision({
        pathname: "/app",
        modeParam: null,
        modeCookie: null,
        userAgent: DESKTOP_UA,
      })
    ).toEqual({ action: "pass" });

    // 7. Desktop clicking "Bản Mobile" (/app?mode=mobile) -> sets mobile cookie & opens /m
    expect(
      resolveAppRoutingDecision({
        pathname: "/app",
        modeParam: "mobile",
        modeCookie: null,
        userAgent: DESKTOP_UA,
      })
    ).toEqual({
      action: "redirect_mobile",
      targetPath: "/m",
      setCookie: "mobile",
    });

    // 8. Mobile Googlebot opening /bible -> never redirected
    expect(
      resolveAppRoutingDecision({
        pathname: "/bible",
        modeParam: null,
        modeCookie: null,
        userAgent: GOOGLEBOT_MOBILE_UA,
        secChUaMobile: "?1",
      })
    ).toEqual({ action: "pass" });
  });

  it("executes real Next.js proxy() redirects & cookie persistence for iPhone UA while preserving Landing/Policies", async () => {
    const { NextRequest } = await import("next/server");
    const { proxy } = await import("@/proxy");

    // iPhone -> /app redirects 307 to /m with Vary header
    const resApp = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/app", {
        headers: { "user-agent": IPHONE_UA },
      })
    );
    expect(resApp.status).toBe(307);
    expect(resApp.headers.get("location")).toBe(
      "https://faithful.rondev.io.vn/m"
    );
    expect(resApp.headers.get("vary")).toContain("User-Agent");

    // Android phone -> /bible redirects 307 to /m/bible
    const resBible = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/bible", {
        headers: { "user-agent": ANDROID_PHONE_UA },
      })
    );
    expect(resBible.status).toBe(307);
    expect(resBible.headers.get("location")).toBe(
      "https://faithful.rondev.io.vn/m/bible"
    );

    // iPhone clicking "Chuyển sang bản Web chuẩn" (/app?mode=web) sets cookie & strips query
    const resModeWeb = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/app?mode=web", {
        headers: { "user-agent": IPHONE_UA },
      })
    );
    expect(resModeWeb.status).toBe(307);
    expect(resModeWeb.headers.get("location")).toBe(
      "https://faithful.rondev.io.vn/app"
    );
    expect(resModeWeb.cookies.get("faithful_ui_mode")?.value).toBe("web");

    // Desktop clicking "Bản Mobile" (/app?mode=mobile) sets mobile cookie & redirects to /m
    const resModeMobile = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/app?mode=mobile", {
        headers: { "user-agent": DESKTOP_UA },
      })
    );
    expect(resModeMobile.status).toBe(307);
    expect(resModeMobile.headers.get("location")).toBe(
      "https://faithful.rondev.io.vn/m"
    );
    expect(resModeMobile.cookies.get("faithful_ui_mode")?.value).toBe("mobile");

    // iPhone on Landing Page / and /policies does NOT redirect (200 pass-through)
    const resLanding = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/", {
        headers: { "user-agent": IPHONE_UA },
      })
    );
    expect(resLanding.headers.get("location")).toBeNull();

    const resPolicies = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/policies", {
        headers: { "user-agent": IPHONE_UA },
      })
    );
    expect(resPolicies.headers.get("location")).toBeNull();

    // iPhone opening shared invite link /invite/TT-... must stay on SSR invite landing page (NO /m redirect)
    const resInviteRoot = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/invite", {
        headers: { "user-agent": IPHONE_UA },
      })
    );
    expect(resInviteRoot.headers.get("location")).toBeNull();

    const resInviteCode = await proxy(
      new NextRequest("https://faithful.rondev.io.vn/invite/TT-7K4M-9X", {
        headers: { "user-agent": IPHONE_UA },
      })
    );
    expect(resInviteCode.headers.get("location")).toBeNull();
  });
});
