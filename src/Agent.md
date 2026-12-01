# AGENTS.md - RewampUI Brand & Typography Rules

This file defines the brand asset and font rules that **every agent working on this repo must follow**, for every component, every page, every part of the site. Do not deviate from these tokens or introduce alternate fonts/colors without explicit instruction.

---

## Typography

**Primary typeface: SF Pro**

| Use case | Weight |
|---|---|
| Headings, component/nav labels, buttons, anything emphasized | **SF Pro Semibold** |
| All body text, paragraphs, component content, UI copy, everywhere else by default | **SF Pro Regular** |

Rules:
- SF Pro Regular is the **default weight for the entire site** - every page, every component, every piece of text uses SF Pro Regular unless it is explicitly a heading, label, or emphasis element, in which case use SF Pro Semibold.
- Never substitute a system fallback as the primary choice. Load SF Pro properly (via `next/font`, `@font-face`, or the platform's supported method); fallback stack only applies if SF Pro genuinely fails to load:
  ```css
  font-family: "SF Pro", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
  ```
- Do not mix in other typefaces (no Inter, no Geist, no Google Fonts) anywhere in this project unless explicitly instructed otherwise - this overrides any earlier prompt that suggested Inter/Geist as a placeholder.
- Set `font-display: swap` on the font-face declaration so text isn't invisible during load.
- Apply the font at the root (`html`/`body` or global CSS variable `--font-sans`) so every component inherits it automatically - do not set font-family per-component.
- Semibold is for weight/emphasis only - do not use it as a substitute for font size or color to create hierarchy; combine with the type scale and `--text-primary` / `--text-secondary` tokens instead.

---

## Brand Colors - Rewamp Color Palette v3.0 (FINAL)

**Primary (Blue)** - replaces every earlier palette (Lilac/purple/lavender, then the interim hot-pink/baby-pink pink ramp) everywhere on the site. This is the final brand palette; do not swap it again without explicit instruction.
| Token | Hex | Usage |
|---|---|---|
| pink-600 | `#1D56CF` (Monday Blues) | **primary brand color** - the one hex to reach for when in doubt |
| pink-500 | `#4A77D6` | everyday default accent (calmer than pink-600) |
| pink-400 | `#7697DD` | secondary accent, dark-mode brand |
| pink-300 | `#A3B8E4` | soft tint / glow |
| pink-200 | `#D0D8EB` | very light tint |
| pink-100 | `#FDF9F2` (Oat Milk) | near-white tint |

Named anchors: **Monday Blues `#1D56CF`** (primary) and **Oat Milk `#FDF9F2`** (lightest tint) - the other ramp steps are interpolated between these two, not invented independently. Never use purple, lavender, violet, lilac, magenta, or pink anywhere on the site going forward - this blue ramp is the brand now. (The CSS variable names still say `--pink-*` for historical/code-continuity reasons - don't rename them without instruction, just don't read anything "pink" into the actual color values.)

**Neutrals**
| Token | Hex | Usage |
|---|---|---|
| neutral-900 | `#171717` | Primary Text |
| neutral-800 | `#262626` | Text / Icons |
| neutral-700 | `#404040` | Secondary Text |
| neutral-600 | `#525252` | Subtle Text |
| neutral-400 | `#A8A8A8` | Borders |
| neutral-300 | `#D4D4D4` | Dividers |
| neutral-200 | `#E5E5E5` | Surfaces |
| neutral-100 | `#F5F5F5` | Background |
| neutral-50  | `#FAFAFA` | Elevated BG |

Rules:
- Source every color from these tokens via CSS variables - never hardcode a hex value directly in component code. (Canvas/WebGL contexts that can't read CSS vars at runtime are the one exception - hardcode the matching pink hex there instead, and say so in a comment.)
- Brand (blue) is used sparingly as accent/highlight (focus rings, active states, glows, hover accents) - never as a full-bleed background that overwhelms the neutral base.
- Light/dark mode both derive from this same palette (blue shifts lighter in dark mode: use pink-400/300 instead of pink-600/500 for brand elements on dark backgrounds) - see the theme CSS variables already established for the shell (`--bg`, `--surface`, `--elevated`, `--border`, `--text-primary`, `--text-secondary`, `--brand`, `--brand-strong`).

---

## Logo / Wordmark
- Brand name across the entire product: **RewampUI** (sidebar wordmark, page title, meta tags, footer).
- Use the handwritten-script "Rewamp" mark only where a literal logo mark is called for (favicon, splash); UI chrome (nav, headers) uses the plain **RewampUI** text wordmark in SF Pro Semibold.

---

## Enforcement
- Any new component, page, or PR that introduces a font other than SF Pro (Regular/Semibold) or a color not sourced from the tokens above should be flagged and corrected before merge.
- If SF Pro licensing/webfont delivery is not available in a given environment, note it explicitly and use the documented fallback stack - do not silently switch to a different typeface without flagging it.