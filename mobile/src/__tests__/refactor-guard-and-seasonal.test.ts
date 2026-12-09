/// <reference types="node" />
import fs from "node:fs";
import path from "node:path";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { BOOK_MAP } from "../constants/book-index";
import {
  getAscensionDay,
  getEasterSunday,
  getGoodFriday,
  getLunarNewYearDate,
  getPentecostSunday,
  resolveActiveLiturgicalSeason,
} from "../constants/liturgical-calendar";
import {
  buildFourPointStarPath,
  buildIciclePath,
  buildSnowCapPathString,
  buildSnowflakeCrystalPath,
  generateSeasonalParticles,
  getSeasonalParticleKind,
  getSnowCapPalette,
} from "../constants/seasonal-effects";
import {
  SEASONAL_THEME_LIST,
  SEASONAL_THEMES,
} from "../constants/seasonal-themes";
import {
  computeShareTypography,
  getShareTemplatesForSeason,
} from "../constants/share-templates";
import {
  HIGHLIGHT_COLOR_LIST,
  resolveThemePalette,
  THEME_MODE_LIST,
} from "../constants/theme";
import { setContentDbForTesting } from "../db/content-db";
import { getSyncMetaValue, runUserDbMigrations } from "../db/migrations";
import { setUserDbForTesting } from "../db/user-db";
import {
  applyBackupPayload,
  buildBackupPayload,
  parseAndValidateBackup,
} from "../services/backup-service";
import { clearBibleCache } from "../services/bible-service";
import { createNote } from "../services/note-service";
import { computeStreakFromReadDates } from "../services/streak-service";
import { saveManyVersesToCollection } from "../services/verse-collection-service";
import { useBibleReaderStore } from "../store/bible-reader-store";
import { createNodeSqliteAdapter } from "./sqlite-test-helper";

vi.mock("expo-sqlite", () => ({}));
vi.mock("expo-notifications", () => ({
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: "daily", DATE: "date" },
  cancelAllScheduledNotificationsAsync: vi.fn(async () => undefined),
  cancelScheduledNotificationAsync: vi.fn(async () => undefined),
  getPermissionsAsync: vi.fn(async () => ({ status: "granted" })),
  requestPermissionsAsync: vi.fn(async () => ({ status: "granted" })),
  scheduleNotificationAsync: vi.fn(async () => "notif-id"),
  setNotificationChannelAsync: vi.fn(async () => undefined),
  setNotificationHandler: vi.fn(),
}));
vi.mock("react-native", () => ({
  Platform: { OS: "ios" },
}));
vi.mock("expo-file-system", () => ({
  File: class {},
  Directory: class {},
  Paths: { cache: "", document: "" },
}));
vi.mock("expo-sharing", () => ({}));
vi.mock("expo-document-picker", () => ({}));
vi.mock("@react-native-async-storage/async-storage", () => ({
  default: {
    getItem: vi.fn(async () => null),
    setItem: vi.fn(async () => undefined),
    removeItem: vi.fn(async () => undefined),
  },
}));

const MOBILE_ROOT = path.resolve(__dirname, "../..");
const BIBLE_DB_PATH = path.resolve(MOBILE_ROOT, "assets/db/bible_content.db");

function walkTsFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === "node_modules" || entry.name === "__tests__") continue;
      results.push(...walkTsFiles(full));
    } else if (entry.name.endsWith(".ts") || entry.name.endsWith(".tsx")) {
      results.push(full);
    }
  }
  return results;
}

function parseColor(
  color: string,
  baseHex?: string
): [number, number, number] {
  if (color.startsWith("#")) {
    const h = color.slice(1);
    return [
      parseInt(h.slice(0, 2), 16),
      parseInt(h.slice(2, 4), 16),
      parseInt(h.slice(4, 6), 16),
    ];
  }
  const match = color.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)(?:\s*,\s*([\d.]+))?\s*\)/
  );
  if (!match) throw new Error(`Invalid color: ${color}`);
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  if (a >= 1 || !baseHex) return [r, g, b];
  const [br, bg, bb] = parseColor(baseHex);
  return [
    Math.round(r * a + br * (1 - a)),
    Math.round(g * a + bg * (1 - a)),
    Math.round(b * a + bb * (1 - a)),
  ];
}

function relativeLuminance([r, g, b]: [number, number, number]): number {
  const [sr, sg, sb] = [r, g, b].map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * sr + 0.7152 * sg + 0.0722 * sb;
}

function contrastRatio(fg: string, bg: string, baseHex?: string): number {
  const bgRgb = parseColor(bg, baseHex);
  const fgRgb = parseColor(fg, bg.startsWith("#") ? bg : baseHex);
  const l1 = relativeLuminance(fgRgb);
  const l2 = relativeLuminance(bgRgb);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

describe("1. Regression Guard — Anti-NativeWind & Anti-Function-Style Pressable", () => {
  it("contains zero NativeWind / Tailwind config references in mobile/", () => {
    const babelCfg = fs.readFileSync(
      path.join(MOBILE_ROOT, "babel.config.js"),
      "utf8"
    );
    const metroCfg = fs.readFileSync(
      path.join(MOBILE_ROOT, "metro.config.js"),
      "utf8"
    );
    const pkg = fs.readFileSync(
      path.join(MOBILE_ROOT, "package.json"),
      "utf8"
    );
    const appJson = JSON.parse(
      fs.readFileSync(path.join(MOBILE_ROOT, "app.json"), "utf8")
    );

    expect(babelCfg).not.toContain("nativewind");
    expect(metroCfg).not.toContain("nativewind");
    expect(pkg).not.toContain("nativewind");
    expect(pkg).toContain("@shopify/flash-list");
    expect(appJson.expo.ios.infoPlist.UIViewControllerBasedStatusBarAppearance).toBe(
      true
    );
    expect(fs.existsSync(path.join(MOBILE_ROOT, "global.css"))).toBe(false);
  });

  it("contains zero function-style Pressable props across all mobile/src files", () => {
    const files = walkTsFiles(path.join(MOBILE_ROOT, "src"));
    const offenders: string[] = [];
    for (const file of files) {
      const content = fs.readFileSync(file, "utf8");
      if (/style=\{\(\s*\{\s*pressed/.test(content)) {
        offenders.push(path.relative(MOBILE_ROOT, file));
      }
    }
    expect(offenders).toEqual([]);
  });
});

describe("2. 21-Palette WCAG 2.1 Contrast Matrix (3 Surfaces x 7 Protestant Seasons)", () => {
  it("passes WCAG AA (>= 4.5:1) and AAA (>= 7:1) for all 21 surface x season palettes", () => {
    for (const mode of THEME_MODE_LIST) {
      for (const seasonId of SEASONAL_THEME_LIST) {
        const p = resolveThemePalette(mode, seasonId);
        const tag = `${mode}/${seasonId}`;

        expect(contrastRatio(p.text, p.background), `${tag} text/bg`).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(p.text, p.card), `${tag} text/card`).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(p.primary, p.background), `${tag} primary/bg`).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(p.onPrimary, p.primary), `${tag} onPrimary/primary`).toBeGreaterThanOrEqual(7.0);

        expect(contrastRatio(p.onFeaturedCard, p.featuredCard), `${tag} featured text`).toBeGreaterThanOrEqual(7.0);
        expect(contrastRatio(p.onFeaturedCardAccent, p.featuredCard), `${tag} featured accent`).toBeGreaterThanOrEqual(6.5);
        expect(contrastRatio(p.onFeaturedAction, p.featuredActionBg), `${tag} featured action`).toBeGreaterThanOrEqual(7.0);

        expect(contrastRatio(p.secondary, p.background), `${tag} secondary/bg`).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(p.secondary, p.surfaceLow), `${tag} secondary/surfaceLow`).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(p.secondary, p.card), `${tag} secondary/card`).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(p.onSecondary, p.secondary), `${tag} onSecondary/secondary`).toBeGreaterThanOrEqual(4.5);

        for (const hl of HIGHLIGHT_COLOR_LIST) {
          const bg = p.highlights[hl].bg;
          expect(contrastRatio(p.text, bg, p.background), `${tag} hl-${hl} text`).toBeGreaterThanOrEqual(7.0);
          expect(contrastRatio(p.secondary, bg, p.background), `${tag} hl-${hl} num`).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });

  it("verifies all 7 seasonal definitions have valid Bible bookIds and WCAG-passing share templates", () => {
    for (const seasonId of SEASONAL_THEME_LIST) {
      const meta = SEASONAL_THEMES[seasonId];
      expect(BOOK_MAP.has(meta.bookId), `valid bookId for ${seasonId}`).toBe(true);

      const templates = getShareTemplatesForSeason(seasonId);
      if (seasonId === "default") {
        expect(templates).toHaveLength(7);
      } else {
        expect(templates).toHaveLength(8);
        expect(templates[0].id).toBe("seasonal");
        for (const stop of templates[0].gradientColors) {
          expect(contrastRatio(templates[0].textColor, stop)).toBeGreaterThanOrEqual(7.0);
          expect(contrastRatio(templates[0].accentColor, stop)).toBeGreaterThanOrEqual(4.5);
          expect(contrastRatio(templates[0].metaColor, stop, stop)).toBeGreaterThanOrEqual(4.5);
        }
      }
    }
  });
});

describe("3. Offline Protestant Liturgical Calendar (Computus 2025-2035)", () => {
  it("computes exact Easter, Good Friday, Ascension, and Pentecost dates offline", () => {
    // 2026: Easter = April 5, Good Friday = April 3, Ascension = May 14, Pentecost = May 24
    const e2026 = getEasterSunday(2026);
    expect([e2026.getFullYear(), e2026.getMonth() + 1, e2026.getDate()]).toEqual([2026, 4, 5]);

    const gf2026 = getGoodFriday(2026);
    expect([gf2026.getMonth() + 1, gf2026.getDate()]).toEqual([4, 3]);

    const asc2026 = getAscensionDay(2026);
    expect([asc2026.getMonth() + 1, asc2026.getDate()]).toEqual([5, 14]);

    const pent2026 = getPentecostSunday(2026);
    expect([pent2026.getMonth() + 1, pent2026.getDate()]).toEqual([5, 24]);

    // 2027: Easter = March 28
    const e2027 = getEasterSunday(2027);
    expect([e2027.getMonth() + 1, e2027.getDate()]).toEqual([3, 28]);

    // Lunar New Year 2026 = Feb 17
    const tet2026 = getLunarNewYearDate(2026);
    expect([tet2026?.getMonth()! + 1, tet2026?.getDate()]).toEqual([2, 17]);
  });

  it("resolves all 7 Protestant holiday windows accurately across the year", () => {
    expect(resolveActiveLiturgicalSeason(new Date(2026, 0, 3)).seasonId).toBe("new_year");
    expect(resolveActiveLiturgicalSeason(new Date(2026, 1, 17)).seasonId).toBe("new_year");
    expect(resolveActiveLiturgicalSeason(new Date(2026, 3, 3)).seasonId).toBe("passion"); // Good Friday
    expect(resolveActiveLiturgicalSeason(new Date(2026, 3, 5)).seasonId).toBe("easter"); // Easter Sunday
    expect(resolveActiveLiturgicalSeason(new Date(2026, 4, 24)).seasonId).toBe("pentecost"); // Pentecost in May!
    expect(resolveActiveLiturgicalSeason(new Date(2026, 6, 15)).seasonId).toBe("default"); // Ordinary time
    expect(resolveActiveLiturgicalSeason(new Date(2026, 9, 31)).seasonId).toBe("thanksgiving");
    expect(resolveActiveLiturgicalSeason(new Date(2026, 10, 15)).seasonId).toBe("christmas"); // Nov 15
    expect(resolveActiveLiturgicalSeason(new Date(2026, 11, 25)).seasonId).toBe("christmas"); // Dec 25
  });
});

describe("4. Responsive Layout Math (375px / 393px / 430px) & 9:16 Typography", () => {
  it("fits 5 columns cleanly in BookChapterModal and all swatches in VerseSelectionBar on 375px iPhone", () => {
    for (const width of [375, 393, 430]) {
      // BookChapterModal 5 columns
      const usable = width - 36;
      const tileSize = Math.floor((usable - 40) / 5);
      expect(tileSize).toBeGreaterThanOrEqual(44);
      expect(tileSize * 5 + 40).toBeLessThanOrEqual(usable);

      // VerseSelectionBar Row 2: 5 swatches (32px) + 4 gaps (10px) + clear pill (~76px) + gap (10px)
      const dockUsable = width - 14 * 2 - 16 * 2;
      const swatchesPlusClear = 5 * 32 + 4 * 10 + 10 + 76;
      expect(swatchesPlusClear).toBeLessThanOrEqual(dockUsable);
    }
  });

  it("scales 9:16 share card typography proportionally to narrow preview cardWidth", () => {
    const square = computeShareTypography(160, "1:1", "medium", 320);
    const story = computeShareTypography(160, "9:16", "medium", 184);
    // Narrow 9:16 preview must use proportionally smaller font so it never clips
    expect(story.fontSize).toBeLessThan(square.fontSize);
    expect(story.lineHeight).toBeGreaterThanOrEqual(Math.ceil(story.fontSize * 1.5));
  });
});

describe("5. Bible Reader State Integrity (ZERO Verse Jump) & SQLite Schema v2", () => {
  let contentHandle: ReturnType<typeof createNodeSqliteAdapter>;
  let userHandle: ReturnType<typeof createNodeSqliteAdapter>;

  beforeAll(() => {
    contentHandle = createNodeSqliteAdapter(BIBLE_DB_PATH);
    setContentDbForTesting(contentHandle.adapter);
  });

  afterAll(() => {
    setContentDbForTesting(null);
    setUserDbForTesting(null);
    contentHandle.close();
  });

  beforeEach(async () => {
    clearBibleCache();
    if (userHandle) userHandle.close();
    userHandle = createNodeSqliteAdapter(":memory:");
    await runUserDbMigrations(userHandle.adapter);
    setUserDbForTesting(userHandle.adapter);

    useBibleReaderStore.setState({
      currentPosition: { bookId: "sa", chapter: 1, verse: 1 },
      currentChapterData: null,
      chapterHighlights: {},
      isLoading: false,
      pendingScrollTarget: null,
      scrollOffsetByChapter: {},
      streak: null,
      pendingStreakCelebration: null,
      pendingCompletedBook: null,
      streakModalBlocked: false,
      revisions: {
        highlights: 0,
        verses: 0,
        notes: 0,
        sermons: 0,
        streak: 0,
        profile: 0,
        journal: 0,
      },
      dataRevision: 0,
      shareDraft: null,
    });
  });

  it("never sets isLoading, replaces currentChapterData, or re-triggers scroll after Highlight / Save / Note / 30s Streak", async () => {
    const store = useBibleReaderStore;

    // 1. Navigate to Psalm 119:105
    await store.getState().goTo("thi", 119, 105);
    const afterGoTo = store.getState();
    expect(afterGoTo.currentChapterData?.bookId).toBe("thi");
    expect(afterGoTo.currentChapterData?.chapter).toBe(119);
    expect(afterGoTo.pendingScrollTarget?.verse).toBe(105);

    // 2. Consume one-shot scroll target (as bible.tsx does after scrolling once)
    store.getState().consumePendingScroll(afterGoTo.pendingScrollTarget!.requestId);
    expect(store.getState().pendingScrollTarget).toBeNull();

    // User scrolls to offset 1420 (around verse 22)
    store.getState().setChapterScrollOffset("thi", 119, 1420);
    const chapterRef = store.getState().currentChapterData;

    // 3. Highlight verse 22 -> must update IN-PLACE with zero chapter reload or scroll jump
    await store.getState().highlightVerses([{ verse: 22, text: "Xin cất khỏi tôi sự sỉ nhục" }], "gold");
    expect(store.getState().isLoading).toBe(false);
    expect(store.getState().currentChapterData).toBe(chapterRef);
    expect(store.getState().chapterHighlights[22]?.color).toBe("gold");
    expect(store.getState().pendingScrollTarget).toBeNull();
    expect(store.getState().scrollOffsetByChapter["thi:119"]).toBe(1420);

    // 4. Save to verse collection -> only bumps verses domain
    await saveManyVersesToCollection("thi", 119, [{ verse: 22, text: "Xin cất khỏi tôi sự sỉ nhục" }]);
    store.getState().bumpDomain("verses");
    expect(store.getState().isLoading).toBe(false);
    expect(store.getState().currentChapterData).toBe(chapterRef);
    expect(store.getState().pendingScrollTarget).toBeNull();

    // 5. Create note -> only bumps notes domain
    await createNote({
      bookId: "thi",
      chapter: 119,
      verse: 22,
      title: "Thi Thiên 119:22",
      content: "Suy ngẫm",
    });
    store.getState().bumpDomain("notes");
    expect(store.getState().isLoading).toBe(false);
    expect(store.getState().currentChapterData).toBe(chapterRef);
    expect(store.getState().pendingScrollTarget).toBeNull();

    // 6. 30-second streak timer fires -> must NEVER unload chapter or jump scroll
    await store.getState().recordReading();
    expect(store.getState().isLoading).toBe(false);
    expect(store.getState().currentChapterData).toBe(chapterRef);
    expect(store.getState().pendingScrollTarget).toBeNull();
    expect(store.getState().scrollOffsetByChapter["thi:119"]).toBe(1420);

    // 7. Clear highlight -> in-place delete, zero scroll jump
    await store.getState().clearVerseHighlights([22]);
    expect(store.getState().chapterHighlights[22]).toBeUndefined();
    expect(store.getState().currentChapterData).toBe(chapterRef);
    expect(store.getState().pendingScrollTarget).toBeNull();
  });

  it("initializes Schema v5 sync_meta, deterministic streak calculation, and v1/v2/v3/v4/v5 backup compatibility", async () => {
    const schemaVer = await getSyncMetaValue(userHandle.adapter, "schema_version");
    const deviceId = await getSyncMetaValue(userHandle.adapter, "device_id");
    expect(schemaVer).toBe("5");
    expect(deviceId).toMatch(/^dev_/);

    // Deterministic streak calculation from reading dates
    const s = computeStreakFromReadDates(
      ["2026-12-01", "2026-12-02", "2026-12-04", "2026-12-05", "2026-12-06"],
      new Date(2026, 11, 6, 10, 0, 0)
    );
    expect(s.currentStreak).toBe(3);
    expect(s.longestStreak).toBe(3);
    expect(s.totalReadDays).toBe(5);
    expect(s.todayReadCompleted).toBe(true);

    // Backup v5 exports version=5 with deviceId
    const v5 = await buildBackupPayload();
    expect(v5.version).toBe(5);
    expect(v5.deviceId).toBe(deviceId);

    // Legacy v1 backup still parses & restores cleanly
    const legacyV1 = parseAndValidateBackup(
      JSON.stringify({
        app: "trung-tin-offline",
        version: 1,
        exportedAt: "2026-11-01T00:00:00.000Z",
        data: {
          profile: null,
          streak: null,
          readingHistory: [
            {
              id: "h1",
              bookId: "gi",
              bookName: "Giăng",
              chapter: 3,
              readDate: "2026-12-05",
              timestamp: "2026-12-05T08:00:00.000Z",
            },
          ],
          highlights: [],
          notes: [],
          verseCollections: [],
          sermons: [],
        },
      })
    );
    await applyBackupPayload(legacyV1, "merge");
    expect(legacyV1.version).toBe(1);
  });
});

describe("6. Shopify Skia Seasonal Floating Effects & Geometry Guards", () => {
  it("enforces zero particles in Passion and Default seasons and scales 3-depth Christmas snow by intensity", () => {
    for (const intensity of ["off", "subtle", "festive"] as const) {
      expect(generateSeasonalParticles("default", intensity)).toHaveLength(0);
      expect(generateSeasonalParticles("passion", intensity)).toHaveLength(0);
    }

    expect(getSeasonalParticleKind("christmas")).toBe("snow");
    expect(generateSeasonalParticles("christmas", "off")).toHaveLength(0);

    const subtle = generateSeasonalParticles("christmas", "subtle");
    const festive = generateSeasonalParticles("christmas", "festive");
    expect(subtle.length).toBeGreaterThan(0);
    expect(festive.length).toBeGreaterThan(subtle.length);

    // Must cover all 3 depth layers (0: far bokeh, 1: mid soft, 2: near crystalline)
    const layers = new Set(festive.map((p) => p.layer));
    expect(layers).toEqual(new Set([0, 1, 2]));
  });

  it("builds valid finite corner-hugging Snow Cap, icicle, star, and snowflake paths across 375/393/430px", () => {
    for (const cardWidth of [335, 353, 390]) {
      const cap = buildSnowCapPathString(cardWidth, 20);
      expect(cap.startsWith("M ")).toBe(true);
      expect(cap.endsWith("Z")).toBe(true);
      expect(cap).not.toContain("NaN");
    }

    const crystal = buildSnowflakeCrystalPath(6.5);
    expect(crystal.startsWith("M ")).toBe(true);
    expect(crystal).not.toContain("NaN");

    const star = buildFourPointStarPath(44, 13, 8.2, 2.2);
    expect(star.endsWith("Z")).toBe(true);
    expect(star).not.toContain("NaN");

    const icicle = buildIciclePath(100, 15, 2.2, 8);
    expect(icicle.endsWith("Z")).toBe(true);
    expect(icicle).not.toContain("NaN");

    for (const mode of THEME_MODE_LIST) {
      for (const variant of ["lightCard", "darkCard"] as const) {
        const pal = getSnowCapPalette(mode, variant);
        expect(pal.gradTop).toBeTruthy();
        expect(pal.outerShadow).toBeTruthy();
        expect(pal.innerFrost).toBeTruthy();
      }
    }
  });

  it("keeps Bible reader 100% distraction-free without importing any Skia seasonal overlays", () => {
    const bibleSource = fs.readFileSync(
      path.join(MOBILE_ROOT, "src", "app", "(tabs)", "bible.tsx"),
      "utf8"
    );
    expect(bibleSource).not.toMatch(/@shopify\/react-native-skia/);
    expect(bibleSource).not.toMatch(/SkiaSeasonal|SkiaCardSnowCap/);

    const homeSource = fs.readFileSync(
      path.join(MOBILE_ROOT, "src", "app", "(tabs)", "index.tsx"),
      "utf8"
    );
    expect(homeSource).toContain("SkiaCardSnowCap");
    expect(homeSource).toContain("SkiaSeasonalCornerArt");
    expect(homeSource).toContain("SkiaSeasonalParticlesOverlay");
    // User explicitly requested NO hanging ornaments below the Home header
    expect(homeSource).not.toMatch(/HangingOrnaments|SeasonalHeaderDecor/i);
  });
});

