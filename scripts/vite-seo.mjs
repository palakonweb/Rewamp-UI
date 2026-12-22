// SEO / GEO at build time, for a client-rendered SPA.
//
// Crawlers and answer engines (Googlebot's first pass, GPTBot, ClaudeBot,
// PerplexityBot) read the HTML the server sends, mostly without running the
// app. Everything they need to know what RewampUI is therefore has to be in
// index.html and a few static files, not only in React. This plugin:
//
//   - fills %RW_COUNT% / %RW_CATEGORY_COUNT% in index.html from the real
//     registry, so the meta description cannot claim a stale number again
//     (it said 67 when 50 shipped);
//   - injects JSON-LD: WebSite, the library as SoftwareSourceCode, its
//     author, and the landing FAQ as FAQPage (same text as the <Faq /> band,
//     from src/components/landing/faqData.js);
//   - emits sitemap.xml, robots.txt and llms.txt into the build.
//
// The registry is read as text, not imported: docsRegistry.js pulls in React
// components and icons, which cannot load inside the Vite config.
import fs from 'node:fs';
import path from 'node:path';

import { SITE_URL, buildFaq, faqJsonLd } from '../src/components/landing/faqData.js';

const REPO_URL = 'https://github.com/palakonweb/Rewamp-UI';
const AUTHOR_URL = 'https://github.com/palakonweb';
const X_URL = 'https://x.com/palakonweb';

function readRegistry(root) {
  const src = fs.readFileSync(path.join(root, 'src/components/docsRegistry.js'), 'utf8');
  const start = src.indexOf('export const categories = [');
  const end = src.indexOf('\n];', start);
  if (start < 0 || end < 0) throw new Error('vite-seo: could not find `categories` in docsRegistry.js');
  const block = src.slice(start, end);

  const categories = [];
  // A category opens with `id:` then `name:` on 8-space-indented lines;
  // components are makeLazy('Title', 'slug', ...) calls inside it.
  const catRe = /^ {8}id: '([^']+)',\s*\n {8}name: '([^']+)',[\s\S]*?(?=^ {8}id: '|$(?![\s\S]))/gm;
  for (const m of block.matchAll(catRe)) {
    const components = [...m[0].matchAll(/makeLazy\('([^']+)',\s*'([^']+)'/g)].map((c) => ({
      title: c[1],
      slug: c[2],
    }));
    categories.push({ id: m[1], name: m[2], components });
  }

  const count = categories.reduce((n, c) => n + c.components.length, 0);
  const raw = (block.match(/makeLazy\(/g) || []).length;
  if (!categories.length || count !== raw) {
    throw new Error(`vite-seo: registry parse mismatch (${count} parsed vs ${raw} makeLazy calls)`);
  }
  return { categories, count };
}

function jsonLd(reg, faq) {
  const author = {
    '@type': 'Person',
    '@id': `${SITE_URL}/#author`,
    name: 'Palak',
    alternateName: 'palakonweb',
    url: AUTHOR_URL,
    sameAs: [AUTHOR_URL, X_URL],
  };

  return [
    {
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      '@id': `${SITE_URL}/#website`,
      name: 'RewampUI',
      url: `${SITE_URL}/`,
      description: `Free, open-source library of ${reg.count} animated React components you copy into your project.`,
      inLanguage: 'en',
      publisher: { '@id': `${SITE_URL}/#author` },
    },
    {
      '@context': 'https://schema.org',
      '@type': 'SoftwareSourceCode',
      '@id': `${SITE_URL}/#library`,
      name: 'RewampUI',
      description: `A copy-paste library of ${reg.count} animated React components across ${reg.categories.length} categories: ${reg.categories.map((c) => c.name).join(', ')}. Built with React, Tailwind CSS, Framer Motion and three.js.`,
      url: `${SITE_URL}/`,
      codeRepository: REPO_URL,
      programmingLanguage: ['JavaScript', 'TypeScript', 'React'],
      runtimePlatform: 'React',
      license: 'https://opensource.org/licenses/MIT',
      isAccessibleForFree: true,
      keywords: KEYWORDS,
      author,
    },
    faqJsonLd(faq),
  ];
}

/* Kept short and true: what the library is, in the words people search. */
const KEYWORDS = [
  'React component library',
  'animated React components',
  'free React UI components',
  'copy paste React components',
  'Tailwind CSS components',
  'Framer Motion components',
  'React animation library',
  'animated backgrounds React',
  'WebGL React components',
  'three.js React backgrounds',
  'React UI kit',
  'shadcn alternative',
  'AI chat UI components',
  'React charts',
  'open source UI components',
].join(', ');

function llmsTxt(reg, faq) {
  const lines = [
    '# RewampUI',
    '',
    `> Free, open-source (MIT) library of ${reg.count} animated React components. You copy a component's source into your project - by hand from rewampui.com/components or with \`npx rewampui add <slug>\` - and own it. Built with React 19, Tailwind CSS 4, Framer Motion and three.js.`,
    '',
    `- Site: ${SITE_URL}/`,
    `- Component browser: ${SITE_URL}/components`,
    `- Documentation: ${SITE_URL}/components/documentation`,
    `- Source: ${REPO_URL}`,
    `- Author: Palak (palakonweb) - ${AUTHOR_URL}`,
    '',
    '## Components',
    '',
  ];
  for (const cat of reg.categories) {
    lines.push(`### ${cat.name}`, '');
    for (const c of cat.components) {
      lines.push(`- [${c.title}](${SITE_URL}/components/${c.slug}): \`npx rewampui add ${c.slug}\``);
    }
    lines.push('');
  }
  lines.push('## FAQ', '');
  for (const { q, a } of faq) lines.push(`### ${q}`, '', a, '');
  return lines.join('\n');
}

function sitemap(reg) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = [
    ['/', '1.0'],
    ['/components', '0.9'],
    ['/components/documentation', '0.7'],
    ...reg.categories.flatMap((c) => c.components.map((x) => [`/components/${x.slug}`, '0.8'])),
    ['/sponsor', '0.3'],
  ];
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      ([p, pr]) =>
        `  <url><loc>${SITE_URL}${p === '/' ? '/' : p}</loc><lastmod>${today}</lastmod><priority>${pr}</priority></url>`
    ),
    '</urlset>',
    '',
  ].join('\n');
}

/* Search and answer engines are welcome: being quoted is the point. */
const ROBOTS = `User-agent: *
Allow: /

# Answer engines, named so the intent is explicit.
User-agent: GPTBot
Allow: /

User-agent: OAI-SearchBot
Allow: /

User-agent: ChatGPT-User
Allow: /

User-agent: ClaudeBot
Allow: /

User-agent: Claude-SearchBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: Google-Extended
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

export function seo() {
  let root = process.cwd();
  let reg;
  let faq;

  const load = () => {
    reg = readRegistry(root);
    faq = buildFaq({ count: reg.count, categories: reg.categories.map((c) => c.name) });
  };

  return {
    name: 'rewamp-seo',
    configResolved(config) {
      root = config.root;
      load();
    },
    transformIndexHtml: {
      order: 'pre',
      handler(html) {
        load(); // cheap, and keeps dev in step with registry edits
        const ld = jsonLd(reg, faq)
          .map((o) => `  <script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
          .join('\n');
        const out = html
          .replaceAll('%RW_COUNT%', String(reg.count))
          .replaceAll('%RW_CATEGORY_COUNT%', String(reg.categories.length))
          .replaceAll('%RW_KEYWORDS%', KEYWORDS);
        // The last </head>, not the first: an earlier one could sit in a
        // comment, which would swallow the JSON-LD (it did once).
        const at = out.lastIndexOf('</head>');
        if (at < 0) throw new Error('vite-seo: no </head> in index.html');
        return `${out.slice(0, at)}${ld}\n${out.slice(at)}`;
      },
    },
    // Dev server: serve the generated files too, so they can be checked locally.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const body = { '/robots.txt': () => ROBOTS, '/sitemap.xml': () => sitemap(reg), '/llms.txt': () => llmsTxt(reg, faq) }[
          req.url
        ];
        if (!body) return next();
        load();
        res.setHeader('Content-Type', req.url.endsWith('.xml') ? 'application/xml' : 'text/plain; charset=utf-8');
        res.end(body());
      });
    },
    generateBundle() {
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: ROBOTS });
      this.emitFile({ type: 'asset', fileName: 'sitemap.xml', source: sitemap(reg) });
      this.emitFile({ type: 'asset', fileName: 'llms.txt', source: llmsTxt(reg, faq) });
    },
  };
}
