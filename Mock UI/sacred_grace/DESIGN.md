# Design System Document: High-End Editorial Experience

## 1. Overview & Creative North Star: "The Digital Sanctuary"
The Creative North Star for this design system is **"The Digital Sanctuary."** Unlike traditional web applications that prioritize speed and "frictionless" utility, this system prioritizes *contemplation and reverence*. 

We are moving away from the "SaaS template" look. Instead of rigid grids and heavy borders, we embrace an **Editorial Asymmetry**. This means using expansive white space, staggered content layouts, and high-contrast typography scales that mirror a premium physical Bible or a high-end theological journal. The interface should feel like it was curated, not generated.

---

## 2. Colors: Tonal Depth & Warmth
Our palette avoids the sterile whites of modern tech, opting for a base of Ivory and Soft Beige to evoke the feeling of aged parchment and warm candlelight.

### The "No-Line" Rule
**Prohibit 1px solid borders for sectioning.** Boundaries must be defined solely through background color shifts or subtle tonal transitions. For example, a `surface-container-low` (#f5f5dc) section sitting on a `surface` (#fbfbe2) background creates a sophisticated boundary that feels organic.

### Surface Hierarchy & Nesting
Treat the UI as a series of stacked sheets of fine paper. 
- **Base Layer:** `surface` (#fbfbe2) for the main background.
- **Sectioning:** Use `surface-container-low` (#f5f5dc) for secondary content areas.
- **Interactive Elements:** Use `surface-container-lowest` (#ffffff) for high-priority cards to give them a "lifted" appearance against the beige background.

### The "Glass & Gradient" Rule
For floating menus or headers, utilize **Glassmorphism**. Use semi-transparent versions of `surface` with a `backdrop-blur` of 12px–20px. 
*   **Signature Texture:** Main CTAs or active Scripture highlights should use a subtle linear gradient transitioning from `primary` (#00003c) to `primary-container` (#000080) at a 135-degree angle. This adds a "soul" to the UI that flat navy cannot achieve.

---

## 3. Typography: The Editorial Voice
Typography is the cornerstone of the experience. We use **notoSerif** (representing the elegant serif) for authority and **manrope** (the clean sans-serif) for clarity.

*   **Display & Headline (notoSerif):** Used for Scripture titles, Chapter numbers, and Hymn titles. These should be set with generous tracking and a distinct "Editorial Scale."
*   **Body & Title (manrope):** Used for verse content and UI navigation. Manrope offers excellent legibility for the Vietnamese diacritics, ensuring no "clashing" with the serif accents.
*   **Hierarchy Note:** A `display-lg` headline should often be paired with a `label-md` uppercase sub-header to create a "High-End Magazine" feel.

---

## 4. Elevation & Depth: Tonal Layering
We eschew the standard Material Design "drop shadow" in favor of environmental depth.

*   **The Layering Principle:** Place a `surface-container-lowest` card on a `surface-container-low` section. The change in hex value provides enough contrast to signify hierarchy without visual noise.
*   **Ambient Shadows:** If a card *must* float, the shadow must be extra-diffused. 
    *   *Shadow Specs:* `0px 12px 32px rgba(27, 29, 14, 0.05)`. Note the use of the `on-surface` color (#1b1d0e) for the shadow tint rather than pure black.
*   **The "Ghost Border" Fallback:** If accessibility requires a container edge, use the `outline-variant` (#c6c5d5) at **15% opacity**. Anything more is too aggressive for this sanctuary environment.

---

## 5. Components: Refined & Intentional

### Cards & Lists: The "No-Divider" Mandate
**Explicitly forbid divider lines.** 
*   **Cards:** Use `surface-container-highest` (#e4e4cc) to define a card's bounds. Ensure a padding of at least `2rem` (32px) to allow the content to breathe.
*   **Lists:** Separate hymn titles or verses using vertical white space (e.g., `1.5rem` gaps) instead of horizontal rules.

### Buttons: The Weighted Touch
*   **Primary:** Solid `primary` (#00003c) with `on_primary` text. Use a subtle `xl` (0.75rem) corner radius for a "soft-modern" look.
*   **Secondary:** Muted Gold (`secondary` - #775a19) text on a `secondary_fixed_dim` (#e9c176) background.
*   **Tertiary:** Ghost style. `primary` text with no background, using a slight `surface-variant` hover state.

### Input Fields & Text Areas
Text inputs should not be boxes. Use a "Bottom Line Only" approach or a very soft `surface-container-high` fill. Ensure `label-md` sits well above the input to avoid crowding the Vietnamese tone marks.

### Signature Component: The "Scripture Focus"
A specialized container for a "Verse of the Day."
*   **Style:** `surface-container-lowest` background, asymmetric 48px padding on the left, 24px on the right.
*   **Accent:** A vertical 4px bar of `secondary` (Muted Gold) on the left side only.

---

## 6. Do's and Don'ts

### Do
*   **Do** prioritize vertical rhythm. Use the spacing scale to create a "breathing" UI.
*   **Do** use `secondary` (Muted Gold) for moments of spiritual significance (e.g., cross icons, highlighted verses).
*   **Do** test all Vietnamese diacritics. Ensure line-height (leading) for `body-lg` is at least 1.6x to prevent overlapping marks.

### Don't
*   **Don't** use pure black (#000000) for text. Use `on-surface` (#1b1d0e) to maintain the "warm" feel.
*   **Don't** use "Gaming" animations. No bouncing or high-speed slides. Use "Soft Fade" (300ms ease-out) transitions.
*   **Don't** use icons with heavy fills. Use light-weight, "outline" style icons to match the editorial weight of the typography.

---

## 7. Token Reference Summary

| Token Name | Value | Role |
| :--- | :--- | :--- |
| `surface` | #fbfbe2 | Main canvas (Ivory) |
| `primary` | #00003c | Deep Navy - Authority/Headers |
| `secondary` | #775a19 | Muted Gold - Divine Accents |
| `tertiary` | #4f7942 | Subtle Green - Nature/Growth |
| `radius-xl` | 0.75rem | Signature roundedness for cards |
| `notoSerif` | Serif | Elegant/Scripture headings |
| `manrope` | Sans-Serif | High-legibility body/UI |