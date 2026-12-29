/**
 * The title and description of every page, in one place for two readers: the
 * build (scripts/vite-seo.mjs) writes them into each page's HTML, and the app
 * sets them again when the route changes without a page load.
 *
 * Imports nothing on purpose: vite.config loads it outside the app.
 */
export const SITE_URL = 'https://rewampui.com';

/** Whole sentences up to `limit`, or a clean cut at a word when those would
 *  leave next to nothing, or nothing at all. */
export function summarise(text = '', limit = 158) {
  let out = '';
  for (const sentence of text.split(/(?<=[.!?])\s+/)) {
    if ((out + sentence).length > limit) break;
    out += `${sentence} `;
  }
  if (out.length > 70 || out.trim() === text.trim()) return out.trim();
  const cut = text.slice(0, limit - 1);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:-]+$/, '')}…`;
}

export const homeMeta = (count) => ({
  path: '/',
  title: 'RewampUI - Free Animated React Components, Copy & Paste',
  description: `${count} free animated React components: WebGL backgrounds, AI chat UI, charts, navbars and buttons. Tailwind CSS. Copy, paste, own the code. MIT.`,
});

export const galleryMeta = (count) => ({
  path: '/components',
  title: `${count} Animated React Components - RewampUI`,
  description: `Browse ${count} free React components with live previews: backgrounds, AI interfaces, buttons, toggles, charts, cards, loaders and navbars. Copy the code or the prompt.`,
});

export const docsMeta = () => ({
  path: '/components/documentation',
  title: 'Documentation - RewampUI',
  description: 'How to add RewampUI components to a React project: the CLI, copying the source, building one with an AI prompt, Tailwind CSS setup and theming.',
});

export const componentMeta = ({ slug, title, doc }) => ({
  path: `/components/${slug}`,
  title: `${title} - Free React Component | RewampUI`,
  description: summarise(doc?.description || `${title}, a free animated React component you copy into your project.`),
});

export const missingMeta = () => ({
  path: null,
  title: 'Page not found - RewampUI',
  description: 'There is no page at this address.',
});

/** Point the document at a page. Used on route changes in the app. */
export function applyMeta({ path, title, description }) {
  const set = (selector, attribute, value) => document.head.querySelector(selector)?.setAttribute(attribute, value);
  document.title = title;
  set('meta[name="description"]', 'content', description);
  set('meta[property="og:title"]', 'content', title);
  set('meta[property="og:description"]', 'content', description);
  set('meta[name="twitter:title"]', 'content', title);
  set('meta[name="twitter:description"]', 'content', description);
  set('meta[name="robots"]', 'content', path ? 'index, follow, max-image-preview:large, max-snippet:-1' : 'noindex');
  if (path) {
    set('link[rel="canonical"]', 'href', SITE_URL + path);
    set('meta[property="og:url"]', 'content', SITE_URL + path);
  }
}
