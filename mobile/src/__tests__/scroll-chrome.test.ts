import { describe, expect, it } from "vitest";
import {
  createScrollChromeState,
  stepScrollChrome,
} from "../utils/scroll-chrome";

const VIEWPORT = { contentHeight: 2400, viewportHeight: 800 };

describe("Scroll-driven Reader Chrome State Machine (scroll-chrome.ts)", () => {
  it("stays visible near the top safe zone and hides smoothly after scrolling down past threshold", () => {
    let state = createScrollChromeState();

    // Scroll within top safe zone (<= 48px) -> remains visible
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 40 },
      { enabled: true }
    ));
    expect(state.hidden).toBe(false);

    // Small step down past safe zone (40 -> 52, delta = 12 < 16) -> still visible
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 52 },
      { enabled: true }
    ));
    expect(state.hidden).toBe(false);

    // Slow continuous scroll down: 40 -> 52 -> 54 (delta 14 < 16) still visible, then -> 60 (delta 20 >= 16) hides!
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 54 },
      { enabled: true }
    ));
    expect(state.hidden).toBe(false);

    const res = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 60 },
      { enabled: true }
    );
    state = res.next;
    expect(state.hidden).toBe(true);
    expect(res.changed).toBe(true);
  });

  it("ignores micro upward jitter and reveals promptly when scrolling up past show threshold", () => {
    let state = createScrollChromeState();
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 120 },
      { enabled: true }
    ));
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 160 },
      { enabled: true }
    ));
    expect(state.hidden).toBe(true);

    // Tiny 4px upward finger jitter -> stays hidden
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 156 },
      { enabled: true }
    ));
    expect(state.hidden).toBe(true);

    // Deliberate scroll up (>= 10px total from 160 -> 146) -> reveals!
    const reveal = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 146 },
      { enabled: true }
    );
    expect(reveal.next.hidden).toBe(false);
    expect(reveal.changed).toBe(true);
  });

  it("ignores iOS bottom rubber-band overscroll bounce so chrome never flickers at chapter end", () => {
    let state = createScrollChromeState();
    // Scroll down deep into chapter -> hidden
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 1200 },
      { enabled: true }
    ));
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 1550 },
      { enabled: true }
    ));
    expect(state.hidden).toBe(true);

    // Pull past maxScroll (1600) to 1645, then iOS springs back to 1595
    ({ next: state } = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 1645 },
      { enabled: true }
    ));
    const bounceBack = stepScrollChrome(
      state,
      { ...VIEWPORT, offsetY: 1595 },
      { enabled: true }
    );
    expect(bounceBack.next.hidden).toBe(true);
    expect(bounceBack.changed).toBe(false);
  });

  it("keeps chrome always visible for short chapters and when user disables autoHideReaderChrome", () => {
    // Short chapter (e.g. Psalm 117)
    let shortState = createScrollChromeState();
    ({ next: shortState } = stepScrollChrome(
      shortState,
      { contentHeight: 820, viewportHeight: 800, offsetY: 100 },
      { enabled: true }
    ));
    expect(shortState.hidden).toBe(false);

    // User disabled setting while hidden -> immediately reveals
    let hiddenState: ReturnType<typeof createScrollChromeState> = {
      lastY: 500,
      anchorY: 400,
      direction: "down",
      hidden: true,
    };
    const disabledRes = stepScrollChrome(
      hiddenState,
      { ...VIEWPORT, offsetY: 520 },
      { enabled: false }
    );
    hiddenState = disabledRes.next;
    expect(hiddenState.hidden).toBe(false);
    expect(disabledRes.changed).toBe(true);
  });
});
