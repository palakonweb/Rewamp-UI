// Shared site-wide light/dark theme helper.
// Lets any component (toggles, navbars, the dashboard shell) read and write
// the same theme, kept in sync via `document.documentElement` + a custom event.
import { useLayoutEffect } from 'react';

const STORAGE_KEY = 'rewamp-theme';
export const SITE_THEME_EVENT = 'rewampui:themechange';

/* ── The light hold ──────────────────────────────────────────────────
   The landing page and /sponsor are locked to light mode (AGENTS.md).
   Their own tokens already were, but the live demos inside them read
   the theme off <html> - Tailwind's dark: variant, and component CSS
   keyed on [data-theme=dark] or .dark - so a visitor in dark mode saw
   dark-palette demos on a light page: Liquid Todo's #ededed labels on
   white glass, for one, all but invisible.

   While a page holds the theme, <html> shows light, and `hold` keeps
   what the visitor actually chose. getSiteTheme() reports that choice,
   not what is on screen, because the docs shell reads it during render
   and writes it back on mount: reading the displayed "light" there
   would quietly persist light over a dark visitor's preference. A
   setSiteTheme() during the hold (the Theme Sweep Toggle demo in the
   bento calls it) is stored and broadcast as usual, and applied to
   <html> when the hold ends. */
let hold = null;

function applyToRoot(theme) {
  const root = document.documentElement;
  root.setAttribute('data-theme', theme);
  root.classList.toggle('dark', theme === 'dark');
}

export function getSiteTheme() {
  if (typeof document === 'undefined') return 'light';
  if (hold) return hold.theme;
  const attr = document.documentElement.getAttribute('data-theme');
  if (attr === 'dark' || attr === 'light') return attr;
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored === 'dark' || stored === 'light') return stored;
  } catch {
    // ignore
  }
  return 'light';
}

export function setSiteTheme(theme) {
  if (typeof document === 'undefined') return;
  if (hold) {
    hold.theme = theme;
    hold.changed = true;
  } else {
    applyToRoot(theme);
  }
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // ignore
  }
  window.dispatchEvent(new CustomEvent(SITE_THEME_EVENT, { detail: { theme } }));
}

export function toggleSiteTheme() {
  const next = getSiteTheme() === 'dark' ? 'light' : 'dark';
  setSiteTheme(next);
  return next;
}

/** Show <html> as light until the returned release is called. */
export function holdLightTheme() {
  if (typeof document === 'undefined' || hold) return () => {};
  const root = document.documentElement;
  hold = {
    theme: getSiteTheme(),
    changed: false,
    attr: root.getAttribute('data-theme'),
    dark: root.classList.contains('dark'),
  };
  applyToRoot('light');

  return () => {
    const held = hold;
    hold = null;
    if (!held) return;
    if (held.changed) {
      applyToRoot(held.theme);
    } else {
      // Put back exactly what was there, including "no attribute",
      // which is how a visitor who never chose follows their OS.
      if (held.attr === null) root.removeAttribute('data-theme');
      else root.setAttribute('data-theme', held.attr);
      root.classList.toggle('dark', held.dark);
    }
  };
}

/** Lock the page to light mode for as long as the calling component is mounted. */
export function useLightTheme() {
  // Layout effect, so <html> is light before the page's first paint.
  useLayoutEffect(() => holdLightTheme(), []);
}
