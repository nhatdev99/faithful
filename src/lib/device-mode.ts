export const UI_MODE_COOKIE = "faithful_ui_mode";
export const UI_MODE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days
export const MOBILE_WEB_BASE_PATH = "/m";

export const APP_REDIRECT_PREFIXES = [
  "/app",
  "/bible",
  "/notes",
  "/sermons",
  "/verse-collections",
] as const;

const CRAWLER_UA_PATTERN =
  /\b(googlebot|bingbot|duckduckbot|yandexbot|baiduspider|slurp|facebookexternalhit|facebot|zalo|telegrambot|twitterbot|slackbot|discordbot|whatsapp|linkedinbot|applebot|pinterest|petalbot|ahrefsbot|semrushbot|crawler|spider|preview)\b/i;

const TABLET_UA_PATTERN = /\b(ipad|tablet|playbook|silk)\b/i;

const PHONE_UA_PATTERN =
  /\b(iphone|ipod|windows phone|blackberry|bb10|opera mini|iemobile|webos)\b/i;

export function isCrawlerUserAgent(userAgent: string): boolean {
  if (!userAgent) return false;
  return CRAWLER_UA_PATTERN.test(userAgent);
}

/**
 * Phát hiện thiết bị điện thoại di động (ưu tiên Client Hint Sec-CH-UA-Mobile, sau đó User-Agent).
 * - Không bao giờ nhận diện bot tìm kiếm / xem trước link (Google, Facebook, Zalo, Telegram...) là điện thoại.
 * - Không tự động ép iPad/Tablet sang khung điện thoại (vẫn có thể bấm nút chuyển thủ công).
 */
export function isMobilePhoneUserAgent(
  userAgent: string,
  secChUaMobile?: string | null
): boolean {
  if (isCrawlerUserAgent(userAgent)) {
    return false;
  }

  if (secChUaMobile?.trim() === "?1") {
    return true;
  }

  if (!userAgent) return false;
  if (TABLET_UA_PATTERN.test(userAgent)) {
    return false;
  }

  if (PHONE_UA_PATTERN.test(userAgent)) {
    return true;
  }

  // Android phone luôn chứa cả "Android" lẫn "Mobile" (Android tablet bỏ chữ "Mobile")
  if (/\bandroid\b/i.test(userAgent) && /\bmobile\b/i.test(userAgent)) {
    return true;
  }

  return false;
}

export function isAppRedirectablePath(pathname: string): boolean {
  return APP_REDIRECT_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}

/**
 * Ánh xạ đường dẫn ứng dụng Next.js sang tuyến tương ứng trong Expo Web (`/m`).
 */
export function mapNextAppPathToMobileWeb(pathname: string): string {
  if (pathname === "/bible" || pathname.startsWith("/bible/")) {
    return `${MOBILE_WEB_BASE_PATH}/bible`;
  }
  if (
    pathname === "/notes" ||
    pathname.startsWith("/notes/") ||
    pathname === "/sermons" ||
    pathname.startsWith("/sermons/") ||
    pathname === "/verse-collections" ||
    pathname.startsWith("/verse-collections/")
  ) {
    return `${MOBILE_WEB_BASE_PATH}/study`;
  }
  return MOBILE_WEB_BASE_PATH;
}

export type AppRoutingDecision =
  | {
      action: "redirect_mobile";
      targetPath: string;
      setCookie?: "mobile";
    }
  | {
      action: "clean_web_url";
      setCookie: "web";
    }
  | {
      action: "pass";
    };

export function resolveAppRoutingDecision(input: {
  pathname: string;
  modeParam: string | null;
  modeCookie: string | null;
  userAgent: string;
  secChUaMobile?: string | null;
}): AppRoutingDecision {
  const { pathname, modeParam, modeCookie, userAgent, secChUaMobile } = input;

  if (!isAppRedirectablePath(pathname)) {
    return { action: "pass" };
  }

  if (modeParam === "web") {
    return {
      action: "clean_web_url",
      setCookie: "web",
    };
  }

  if (modeParam === "mobile") {
    return {
      action: "redirect_mobile",
      targetPath: mapNextAppPathToMobileWeb(pathname),
      setCookie: "mobile",
    };
  }

  if (isCrawlerUserAgent(userAgent)) {
    return { action: "pass" };
  }

  if (modeCookie === "web") {
    return { action: "pass" };
  }

  if (modeCookie === "mobile") {
    return {
      action: "redirect_mobile",
      targetPath: mapNextAppPathToMobileWeb(pathname),
    };
  }

  if (isMobilePhoneUserAgent(userAgent, secChUaMobile)) {
    return {
      action: "redirect_mobile",
      targetPath: mapNextAppPathToMobileWeb(pathname),
    };
  }

  return { action: "pass" };
}
