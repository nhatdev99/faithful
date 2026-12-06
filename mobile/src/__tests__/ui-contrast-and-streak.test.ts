/// <reference types="node" />
import { afterAll, beforeEach, describe, expect, it, vi } from "vitest";
import { SHARE_TEMPLATES } from "../constants/share-templates";
import {
  ARMOR_TIERS,
  formatContinuousVerseText,
  getArmorProgress,
  getNewlyUnlockedArmorTier,
} from "../constants/streak-tiers";
import {
  BUTTON_PADDING,
  HIGHLIGHT_COLOR_LIST,
  THEME_MODE_LIST,
  THEME_PALETTES,
  TOUCH_TARGET,
} from "../constants/theme";
import { runUserDbMigrations } from "../db/migrations";
import { setUserDbForTesting } from "../db/user-db";
import { recordReadingSessionWithOutcome } from "../services/streak-service";
import { createNodeSqliteAdapter } from "./sqlite-test-helper";

vi.mock("expo-sqlite", () => ({}));

function parseColor(color: string, baseHex?: string): [number, number, number] {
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
  if (!match) {
    throw new Error(`Không thể phân tích màu: ${color}`);
  }
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;

  if (a >= 1 || !baseHex) {
    return [r, g, b];
  }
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

describe("WCAG 2.1 Contrast & Touch Target Guarantees", () => {
  it("passes WCAG AA (>= 4.5:1) and AAA body text (>= 7:1) across Light, Sepia, and Dark themes", () => {
    for (const mode of THEME_MODE_LIST) {
      const p = THEME_PALETTES[mode];

      // Body & primary text must meet AAA (>= 7:1)
      expect(contrastRatio(p.text, p.background), `${mode}: text/bg`).toBeGreaterThanOrEqual(7.0);
      expect(contrastRatio(p.text, p.card), `${mode}: text/card`).toBeGreaterThanOrEqual(7.0);
      expect(contrastRatio(p.primary, p.background), `${mode}: primary/bg`).toBeGreaterThanOrEqual(7.0);
      expect(contrastRatio(p.onPrimary, p.primary), `${mode}: onPrimary/primary`).toBeGreaterThanOrEqual(7.0);

      // Featured card ("Tiếp tục đọc" / "Đi thẳng tới đoạn") — no white-on-light or dark-on-dark
      expect(
        contrastRatio(p.onFeaturedCard, p.featuredCard),
        `${mode}: onFeaturedCard/featuredCard`
      ).toBeGreaterThanOrEqual(7.0);
      expect(
        contrastRatio(p.onFeaturedCardAccent, p.featuredCard),
        `${mode}: onFeaturedCardAccent/featuredCard`
      ).toBeGreaterThanOrEqual(7.0);
      expect(
        contrastRatio(p.onFeaturedAction, p.featuredActionBg),
        `${mode}: onFeaturedAction/featuredActionBg`
      ).toBeGreaterThanOrEqual(7.0);

      // Secondary accents & subtle labels must meet AA (>= 4.5:1) on every surface
      expect(contrastRatio(p.secondary, p.background), `${mode}: secondary/bg`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.secondary, p.surfaceLow), `${mode}: secondary/surfaceLow`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.secondary, p.surfaceContainer), `${mode}: secondary/surfaceContainer`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.secondary, p.card), `${mode}: secondary/card`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.onSecondary, p.secondary), `${mode}: onSecondary/secondary`).toBeGreaterThanOrEqual(4.5);

      expect(contrastRatio(p.textMuted, p.background), `${mode}: textMuted/bg`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.textMuted, p.card), `${mode}: textMuted/card`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.textSubtle, p.background), `${mode}: textSubtle/bg`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.textSubtle, p.surfaceLow), `${mode}: textSubtle/surfaceLow`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.textSubtle, p.card), `${mode}: textSubtle/card`).toBeGreaterThanOrEqual(4.5);

      expect(contrastRatio(p.destructive, p.background), `${mode}: destructive/bg`).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(p.destructive, p.destructiveSoft, p.background), `${mode}: destructive/soft`).toBeGreaterThanOrEqual(4.5);

      // Switch thumb must remain clearly visible on dark tracks too
      if (p.isDark) {
        expect(contrastRatio(p.switchThumb, p.surfaceHigh), `${mode}: switchThumb/surfaceHigh`).toBeGreaterThanOrEqual(7.0);
      }

      // Scripture text & inline verse numbers over all 5 highlight colors must stay >= 4.5:1
      for (const hl of HIGHLIGHT_COLOR_LIST) {
        const bg = p.highlights[hl].bg;
        expect(
          contrastRatio(p.text, bg, p.background),
          `${mode}: text/highlight-${hl}`
        ).toBeGreaterThanOrEqual(7.0);
        expect(
          contrastRatio(p.secondary, bg, p.background),
          `${mode}: verseNumber/highlight-${hl}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("passes WCAG AA contrast across all 6 verse share card templates", () => {
    for (const tpl of SHARE_TEMPLATES) {
      for (const stop of tpl.gradientColors) {
        expect(
          contrastRatio(tpl.textColor, stop),
          `${tpl.id}: text/${stop}`
        ).toBeGreaterThanOrEqual(7.0);
        expect(
          contrastRatio(tpl.accentColor, stop),
          `${tpl.id}: accent/${stop}`
        ).toBeGreaterThanOrEqual(4.5);
        expect(
          contrastRatio(tpl.metaColor, stop, stop),
          `${tpl.id}: meta/${stop}`
        ).toBeGreaterThanOrEqual(4.5);
      }
    }
  });

  it("enforces >= 44pt minimum touch targets for quick buttons and verse selection actions", () => {
    expect(TOUCH_TARGET.min).toBeGreaterThanOrEqual(44);
    expect(BUTTON_PADDING.quickTile.minHeight).toBeGreaterThanOrEqual(44);
    expect(BUTTON_PADDING.selectionAction.minHeight).toBeGreaterThanOrEqual(44);
    expect(BUTTON_PADDING.cta.minHeight).toBeGreaterThanOrEqual(44);
    expect(BUTTON_PADDING.compact.minHeight).toBeGreaterThanOrEqual(44);
    expect(BUTTON_PADDING.settingRow.minHeight).toBeGreaterThanOrEqual(44);
  });
});

describe("Armor of God (Ephesians 6:10-18) Streak Tiers & Continuous Text", () => {
  let userHandle: ReturnType<typeof createNodeSqliteAdapter>;

  beforeEach(async () => {
    if (userHandle) userHandle.close();
    userHandle = createNodeSqliteAdapter(":memory:");
    await runUserDbMigrations(userHandle.adapter);
    setUserDbForTesting(userHandle.adapter);
  });

  afterAll(() => {
    setUserDbForTesting(null);
    if (userHandle) userHandle.close();
  });

  it("maps consecutive streak days across all 9 Armor tiers and yearly mastery", () => {
    expect(ARMOR_TIERS).toHaveLength(9);

    const day0 = getArmorProgress(0);
    expect(day0.currentTier).toBeNull();
    expect(day0.nextTier?.id).toBe("strength");
    expect(day0.daysToNext).toBe(1);

    const day1 = getArmorProgress(1);
    expect(day1.currentTier?.id).toBe("strength");
    expect(day1.nextTier?.id).toBe("belt");
    expect(day1.daysToNext).toBe(2);

    expect(getArmorProgress(3).currentTier?.id).toBe("belt");
    expect(getArmorProgress(7).currentTier?.id).toBe("breastplate");
    expect(getArmorProgress(14).currentTier?.id).toBe("shoes");
    expect(getArmorProgress(30).currentTier?.id).toBe("shield");
    expect(getArmorProgress(60).currentTier?.id).toBe("helmet");
    expect(getArmorProgress(90).currentTier?.id).toBe("sword");
    expect(getArmorProgress(180).currentTier?.id).toBe("watchful");

    const day365 = getArmorProgress(365);
    expect(day365.currentTier?.id).toBe("full_armor");
    expect(day365.nextTier).toBeNull();
    expect(day365.progressRatio).toBe(1);

    const year2 = getArmorProgress(730);
    expect(year2.masteryYear).toBe(2);
    expect(year2.displayTitle).toContain("Năm 2");

    // Unlock detection
    expect(getNewlyUnlockedArmorTier(0, 1)?.id).toBe("strength");
    expect(getNewlyUnlockedArmorTier(1, 2)).toBeNull();
    expect(getNewlyUnlockedArmorTier(2, 3)?.id).toBe("belt");
    expect(getNewlyUnlockedArmorTier(29, 30)?.id).toBe("shield");
  });

  it("emits celebration outcome at most once per day and resets Armor tier on missed day", async () => {
    const d1 = new Date(2026, 11, 1, 8, 0, 0);
    const d1Later = new Date(2026, 11, 1, 21, 0, 0);
    const d2 = new Date(2026, 11, 2, 8, 0, 0);
    const d3 = new Date(2026, 11, 3, 8, 0, 0);
    const d6 = new Date(2026, 11, 6, 8, 0, 0);

    // Day 1: unlocks level 1 + new record
    const r1 = await recordReadingSessionWithOutcome("eph", 6, d1);
    expect(r1.didIncrementToday).toBe(true);
    expect(r1.previousStreak).toBe(0);
    expect(r1.isNewRecord).toBe(true);
    expect(r1.unlockedTier?.id).toBe("strength");

    // Same day again: no duplicate celebration
    const r1b = await recordReadingSessionWithOutcome("eph", 5, d1Later);
    expect(r1b.didIncrementToday).toBe(false);
    expect(r1b.unlockedTier).toBeNull();

    // Day 2: daily celebration, new record, no new tier yet
    const r2 = await recordReadingSessionWithOutcome("gi", 3, d2);
    expect(r2.didIncrementToday).toBe(true);
    expect(r2.streak.currentStreak).toBe(2);
    expect(r2.isNewRecord).toBe(true);
    expect(r2.unlockedTier).toBeNull();

    // Day 3: unlocks Belt of Truth ("Dây Nịt Lẽ Thật")
    const r3 = await recordReadingSessionWithOutcome("gi", 4, d3);
    expect(r3.didIncrementToday).toBe(true);
    expect(r3.streak.currentStreak).toBe(3);
    expect(r3.unlockedTier?.id).toBe("belt");

    // Skipped days (d4, d5) -> Day 6 restarts Armor from Day 1 (discipline rule) while keeping longestStreak=3
    const r6 = await recordReadingSessionWithOutcome("thi", 23, d6);
    expect(r6.didIncrementToday).toBe(true);
    expect(r6.previousStreak).toBe(0);
    expect(r6.streak.currentStreak).toBe(1);
    expect(r6.streak.longestStreak).toBe(3);
    expect(r6.isNewRecord).toBe(false);
    expect(r6.unlockedTier?.id).toBe("strength");
  });

  it("normalizes trailing spaces, em-spaces, and tabs for seamless continuous verse rendering", () => {
    expect(
      formatContinuousVerseText("  về Lời sự sống; ---   ")
    ).toBe("về Lời sự sống; ---");
    expect(
      formatContinuousVerseText("Ngài khiến tôi an nghỉ\u2003Dẫn tôi đến mé nước.")
    ).toBe("Ngài khiến tôi an nghỉ Dẫn tôi đến mé nước.");
  });
});
