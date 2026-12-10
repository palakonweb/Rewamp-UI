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

## Color - Monochrome v4.0 (FINAL)

**There is no brand color.** The entire product - landing page, docs shell, and every one of the library's components, demos and backgrounds - is black, white and pure grey. This replaces every earlier palette (lilac/purple, the interim pink ramp, and the Monday Blues `#1D56CF` blue ramp). Do not reintroduce a hue without explicit instruction.

**The grey ramp** (every step is a pure neutral: R = G = B, so nothing can carry a tint)
| Token | Hex | Usage |
|---|---|---|
| neutral-1000 | `#000000` | pure black - accent-strong, deliberate maximum contrast |
| neutral-950 | `#0A0A0A` | primary text, accent, dark-mode page background |
| neutral-900 | `#171717` | headings on light, dark-mode raised surface |
| neutral-800 | `#262626` | icons, dark-mode borders |
| neutral-700 | `#404040` | strong secondary text |
| neutral-600 | `#525252` | secondary text |
| neutral-500 | `#737373` | subtle text, placeholders |
| neutral-400 | `#A3A3A3` | disabled text, strong borders on dark |
| neutral-300 | `#D4D4D4` | interactive / focus borders |
| neutral-200 | `#E5E5E5` | hairline borders, dividers |
| neutral-100 | `#F5F5F5` | sunken surface, track fills |
| neutral-50 | `#FAFAFA` | elevated surface |
| neutral-0 | `#FFFFFF` | page and card surface |

**Semantic tokens** (defined in `src/index.css`; these are what component code should actually use)

`--bg` `--surface` `--elevated` `--sunken` · `--border` `--border-strong` · `--text-primary` `--text-secondary` `--text-subtle` `--text-inverse` · `--accent` `--accent-strong` `--accent-soft` `--accent-contrast`

Rules:
- Source every color from these tokens via CSS variables - never hardcode a hex value in component code. (Canvas/WebGL/shader contexts that cannot read CSS vars at runtime are the one exception: hardcode the matching grey from the ramp above, and say so in a comment.)
- **Zero saturation anywhere.** Any hex, `rgb()`, `hsl()` or shader vec3 where the channels are not equal is a bug - including gradients, glows, confetti, charts, avatars, status dots and demo data. Greyscale gradients and opacity are the only ways to create depth.
- The accent is ink, not a color: `--accent` is near-black in light mode and near-white in dark mode, with `--accent-contrast` for anything sitting on top of it. Use it for active states, focus rings and primary actions.
- Hierarchy comes from **contrast, weight, size and space** - not hue. If two things need to be told apart, change their grey step or their type weight.
- Light and dark mode read the same ramp from opposite ends; never branch to a different palette per theme.
- Status (success/warning/error) is communicated with icon, label and weight - not with green/amber/red.
- Shadows and glows are black (or white on dark) at low alpha only - never a tinted halo.

### Documented exception: the landing page (added 2026-12-10, owner's instruction)

The marketing landing page (`src/pages/LandingPage.jsx` and
`src/components/sections/gallery/*`) is modelled on memorabl.es and carries a
**baby-blue accent** plus a **system-font / `SF Mono`** type stack. It is also
locked to light mode, including when the site theme is dark.

Scope and rules for it:
- Every one of those tokens lives in `src/styles/gallery.css`, namespaced
  `--g-*` and scoped to the `.rw-gallery` wrapper class. Nothing leaks: the
  component library, the docs shell and `/components` keep the monochrome
  tokens in `src/index.css`.
- `src/styles/gallery.css` is the only allowlisted hued file outside
  `CatBadge.tsx` (see `scripts/check-monochrome.mjs`). Do not add hue anywhere
  else, and do not "fix" this file back to grey.
- The greys inside that scope are still pure neutrals, and the accent is used
  for one thing at a time: active state, focus ring, hover rule, one banner.

---

## Logo / Wordmark
- Brand name across the entire product: **RewampUI** (sidebar wordmark, page title, meta tags, footer).
- Use the handwritten-script "Rewamp" mark only where a literal logo mark is called for (favicon, splash); UI chrome (nav, headers) uses the plain **RewampUI** text wordmark in SF Pro Semibold.

---

## Enforcement
- Any new component, page, or PR that introduces a font other than SF Pro (Regular/Semibold) or a color not sourced from the tokens above should be flagged and corrected before merge.
- If SF Pro licensing/webfont delivery is not available in a given environment, note it explicitly and use the documented fallback stack - do not silently switch to a different typeface without flagging it.