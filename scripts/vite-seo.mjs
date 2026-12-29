// SEO, GEO and AEO at build time, for a client-rendered app.
//
// Most crawlers and nearly every answer engine (GPTBot, ClaudeBot,
// PerplexityBot) read the HTML the server sends and never run the app. So the
// build writes one real HTML file per page - the home page, the gallery, the
// documentation, every component and a 404 - each with:
//
//   - its own title, description, canonical address and sharing image;
//   - structured data: breadcrumbs, the component as SoftwareSourceCode, the
//     gallery as an ItemList, the FAQ;
//   - its text as plain HTML inside #root. The app shows the same content and
//     replaces it when it starts;
//   - preload links for the scripts that page needs, so a component does not
//     wait for three round trips before it can draw.
//
// Beside them: sitemap.xml (with images), robots.txt, llms.txt (the index),
// llms-full.txt (everything) and a Markdown copy of each component page.
//
// All of it is read from the same files the app reads, so none of it can go
// stale. The registry is parsed as text because it imports React components,
// which cannot load inside the Vite config.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

import { componentDocs } from '../src/components/componentDocs.js';
import { buildComponentPrompt } from '../src/components/componentPrompts.js';
import { componentUsage } from '../src/components/componentUsage.js';
import { buildFaq, faqJsonLd } from '../src/components/landing/faqData.js';
import { SITE_URL, componentMeta, docsMeta, galleryMeta, homeMeta, missingMeta } from '../src/lib/pageMeta.js';

const REPO_URL = 'https://github.com/palakonweb/Rewamp-UI';
const AUTHOR_URL = 'https://github.com/palakonweb';
const X_URL = 'https://x.com/palakonweb';
const LICENSE_URL = 'https://opensource.org/licenses/MIT';

const esc = (s = '') =>
  String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const abs = (p) => SITE_URL + p;

/* ── What there is ─────────────────────────────────────────────────────── */

function readRegistry(root) {
  const src = fs.readFileSync(path.join(root, 'src/components/docsRegistry.js'), 'utf8');
  const start = src.indexOf('export const categories = [');
  const end = src.indexOf('\n];', start);
  if (start < 0 || end < 0) throw new Error('vite-seo: could not find `categories` in docsRegistry.js');
  const block = src.slice(start, end);

  const categories = [];
  // A category opens with `id:` then `name:` on 8-space-indented lines;
  // components are makeLazy('Title', 'slug', import, 'File') calls inside it.
  const catRe = /^ {8}id: '([^']+)',\s*\n {8}name: '([^']+)',[\s\S]*?(?=^ {8}id: '|$(?![\s\S]))/gm;
  for (const m of block.matchAll(catRe)) {
    const components = [...m[0].matchAll(/makeLazy\('([^']+)',\s*'([^']+)',[^\n]*?,\s*'([^']+)'\)/g)].map(
      ([, title, slug, file]) => {
        const manifest = path.join(root, 'registry', `${slug}.json`);
        const { npmDependencies = [] } = fs.existsSync(manifest) ? JSON.parse(fs.readFileSync(manifest, 'utf8')) : {};
        return { title, slug, file, category: m[2], packages: npmDependencies, doc: componentDocs[slug] };
      },
    );
    categories.push({ id: m[1], name: m[2], components });
  }

  const all = categories.flatMap((c) => c.components);
  const raw = (block.match(/makeLazy\(/g) || []).length;
  if (!categories.length || all.length !== raw) {
    throw new Error(`vite-seo: registry parse mismatch (${all.length} parsed vs ${raw} makeLazy calls)`);
  }
  return { categories, all, count: all.length };
}

/** Last commit date of every file under src, or {} outside a full clone.
 *  Better no date than today's date on every page of every build. */
function commitDates(root) {
  try {
    const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 1 << 26, stdio: ['ignore', 'pipe', 'ignore'] });
    if (git('rev-parse', '--is-shallow-repository').trim() === 'true') return {};
    const dates = {};
    let date = '';
    for (const line of git('log', '--format=@%cs', '--name-only', '--', 'src').split('\n')) {
      if (line[0] === '@') date = line.slice(1);
      else if (line && !dates[line]) dates[line] = date;
    }
    return dates;
  } catch {
    return {};
  }
}

const shareImage = (root, name) =>
  fs.existsSync(path.join(root, 'public/og', `${name}.jpg`)) ? abs(`/og/${name}.jpg`) : abs('/og/rewampui.jpg');

/* ── Structured data ───────────────────────────────────────────────────── */

const AUTHOR = {
  '@type': 'Person',
  '@id': `${SITE_URL}/#author`,
  name: 'Palak',
  alternateName: 'palakonweb',
  url: AUTHOR_URL,
  sameAs: [AUTHOR_URL, X_URL],
};
const WEBSITE = {
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'RewampUI',
  alternateName: 'Rewamp UI',
  url: abs('/'),
  inLanguage: 'en',
  publisher: { '@id': AUTHOR['@id'] },
};
const crumbs = (...items) => ({
  '@type': 'BreadcrumbList',
  itemListElement: items.map(([name, p], i) => ({ '@type': 'ListItem', position: i + 1, name, item: abs(p) })),
});
const graph = (...nodes) => [{ '@context': 'https://schema.org', '@graph': [WEBSITE, AUTHOR, ...nodes] }];

/* ── Pages ─────────────────────────────────────────────────────────────── */

const link = (c) => `<a href="/components/${c.slug}">${esc(c.title)}</a>`;
const paragraphs = (...texts) => texts.filter(Boolean).map((t) => `<p>${esc(t)}</p>`).join('');
const packagesText = (c) =>
  c.packages.length ? `It uses ${c.packages.join(', ')}.` : 'It needs nothing beyond React and Tailwind CSS.';
const addCommand = (c) => `npx rewampui add ${c.slug}`;

function catalogue(reg) {
  return reg.categories
    .map(
      (cat) =>
        `<h2>${esc(cat.name)}</h2><ul>${cat.components
          .map((c) => `<li>${link(c)}: ${esc(componentMeta(c).description)}</li>`)
          .join('')}</ul>`,
    )
    .join('');
}

function buildPages(root, reg, faq) {
  const library = {
    '@type': 'SoftwareSourceCode',
    '@id': `${SITE_URL}/#library`,
    name: 'RewampUI',
    description: `A copy-paste library of ${reg.count} animated React components across ${reg.categories.length} categories: ${reg.categories.map((c) => c.name).join(', ')}.`,
    url: abs('/'),
    codeRepository: REPO_URL,
    programmingLanguage: ['TypeScript', 'JavaScript'],
    runtimePlatform: 'React',
    license: LICENSE_URL,
    isAccessibleForFree: true,
    author: { '@id': AUTHOR['@id'] },
  };
  const faqNode = faqJsonLd(faq);
  delete faqNode['@context']; // the graph around it carries one

  const home = {
    ...homeMeta(reg.count),
    file: 'index.html',
    entry: 'src/pages/LandingPage.jsx',
    image: shareImage(root, 'rewampui'),
    imageAlt: 'RewampUI, free animated React components',
    ld: graph(library, faqNode),
    markdown: '/llms.txt',
    content: `<h1>RewampUI: free animated React components</h1>${paragraphs(faq[0].a)}<p><a href="/components">Browse all ${reg.count} components</a> or read <a href="/components/documentation">the documentation</a>. The source is on <a href="${REPO_URL}">GitHub</a>.</p>${catalogue(reg)}<h2>Questions</h2>${faq.map(({ q, a }) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')}`,
  };

  const gallery = {
    ...galleryMeta(reg.count),
    file: 'components.html',
    entry: 'src/pages/ComponentsPage.jsx',
    image: home.image,
    imageAlt: home.imageAlt,
    ld: graph(crumbs(['RewampUI', '/'], ['Components', '/components']), {
      '@type': 'CollectionPage',
      name: 'RewampUI components',
      url: abs('/components'),
      isPartOf: { '@id': WEBSITE['@id'] },
      mainEntity: {
        '@type': 'ItemList',
        numberOfItems: reg.count,
        itemListElement: reg.all.map((c, i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name: c.title,
          url: abs(`/components/${c.slug}`),
        })),
      },
    }),
    markdown: '/llms.txt',
    content: `<h1>${reg.count} animated React components</h1>${paragraphs('Every component is free and MIT licensed. Copy its source, add it with one command, or copy its prompt and have your AI build it.')}${catalogue(reg)}`,
  };

  const docs = {
    ...docsMeta(),
    file: 'components/documentation.html',
    entry: 'src/pages/ComponentsPage.jsx',
    image: home.image,
    imageAlt: home.imageAlt,
    ld: graph(crumbs(['RewampUI', '/'], ['Components', '/components'], ['Documentation', '/components/documentation']), {
      '@type': 'TechArticle',
      headline: 'RewampUI documentation',
      description: docsMeta().description,
      url: abs('/components/documentation'),
      image: home.image,
      author: { '@id': AUTHOR['@id'] },
      isPartOf: { '@id': WEBSITE['@id'] },
    }),
    markdown: '/llms-full.txt',
    content: `<h1>RewampUI documentation</h1><h2>Add a component</h2>${paragraphs('Run the command with Node 18 or later. It writes the component into src/components/ui and prints the packages it needs.')}<pre><code>npx rewampui add gloss-button
npx rewampui add liquid-faq liquid-todo
npx rewampui add --all</code></pre>${paragraphs('You need a React project with Tailwind CSS 4. Some components also use Framer Motion, Lucide icons or three.js; each page lists what it imports. In the Next.js App Router, keep or add "use client" at the top of the file.')}<h2>Build one with AI</h2>${paragraphs('Every component has a prompt that describes how it looks, moves and is put together. Paste it into Claude, Cursor, v0 or another coding agent and it builds its own version from scratch.')}<h2>Theme</h2>${paragraphs('Components follow a .dark class or a data-theme attribute on any parent. Set --component-accent on your root element to use your own accent colour.')}<p><a href="/components">All components</a></p>`,
  };

  const components = reg.all.map((c) => {
    const p = `/components/${c.slug}`;
    const image = shareImage(root, c.slug);
    const related = reg.categories.find((x) => x.name === c.category).components.filter((x) => x !== c);
    const prompt = buildComponentPrompt(c);
    const usage = componentUsage[c.slug];
    if (!prompt || !c.doc) throw new Error(`vite-seo: ${c.slug} has no ${c.doc ? 'recipe' : 'docs'}`);
    return {
      ...componentMeta(c),
      component: c,
      prompt,
      file: `components/${c.slug}.html`,
      entry: 'src/pages/ComponentsPage.jsx',
      demo: `src/components/ui/${c.file}.jsx`,
      image,
      imageAlt: `${c.title}, a React component from RewampUI`,
      markdown: `${p}.md`,
      ld: graph(crumbs(['RewampUI', '/'], ['Components', '/components'], [c.title, p]), {
        '@type': 'SoftwareSourceCode',
        name: c.title,
        description: c.doc.description,
        url: abs(p),
        image,
        genre: c.category,
        codeRepository: REPO_URL,
        codeSampleType: 'full solution',
        programmingLanguage: 'TypeScript',
        runtimePlatform: 'React',
        license: LICENSE_URL,
        isAccessibleForFree: true,
        author: { '@id': AUTHOR['@id'] },
        isPartOf: { '@id': library['@id'] },
      }),
      content: [
        `<nav><a href="/">RewampUI</a> / <a href="/components">Components</a> / ${esc(c.title)}</nav>`,
        `<h1>${esc(c.title)}</h1>${paragraphs(c.doc.description)}`,
        `<img src="${image.replace(SITE_URL, '')}" width="1200" height="630" loading="lazy" alt="${esc(`${c.title} preview`)}">`,
        `<h2>How it works</h2>${paragraphs(c.doc.interaction)}`,
        `<h2>Add it to your project</h2><pre><code>${addCommand(c)}</code></pre>${paragraphs(packagesText(c))}`,
        usage ? `<h2>Usage</h2><pre><code>${esc(usage)}</code></pre>` : '',
        c.doc.props.length
          ? `<h2>Props</h2><dl>${c.doc.props.map((x) => `<dt><code>${esc(x.name)}</code>: <code>${esc(x.type)}</code></dt><dd>${esc(x.description)}</dd>`).join('')}</dl>`
          : '',
        `<h2>Prompt to build it with AI</h2><pre><code>${esc(prompt)}</code></pre>`,
        related.length ? `<h2>More in ${esc(c.category)}</h2><ul>${related.map((x) => `<li>${link(x)}</li>`).join('')}</ul>` : '',
      ].join(''),
    };
  });

  const missing = {
    ...missingMeta(),
    file: '404.html',
    entry: 'src/pages/ComponentsPage.jsx',
    image: home.image,
    imageAlt: home.imageAlt,
    ld: [],
    markdown: '/llms.txt',
    robots: 'noindex',
    content: '<h1>This cat wandered off</h1><p>There is no page at this address. <a href="/components">See all components</a>.</p>',
  };

  return [home, gallery, docs, ...components, missing];
}

function fill(html, page) {
  const values = {
    TITLE: esc(page.title),
    DESCRIPTION: esc(page.description),
    ROBOTS: page.robots || 'index, follow, max-image-preview:large, max-snippet:-1',
    URL: abs(page.path || '/'),
    IMAGE: page.image,
    IMAGE_ALT: esc(page.imageAlt),
    MARKDOWN: page.markdown,
    JSONLD: page.ld
      .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, '\\u003c')}</script>`)
      .join('\n  '),
    CONTENT: `<div class="rw-static">${page.content}</div>`,
  };
  const out = html.replace(/%RW_([A-Z_]+)%/g, (all, key) => values[key] ?? all);
  // A page with no address of its own must not claim another page's.
  return page.path ? out : out.replace(/\s*<link rel="canonical"[^>]*>/, '').replace(/\s*<meta property="og:url"[^>]*>/, '');
}

/* ── Files for machines ────────────────────────────────────────────────── */

function componentMarkdown({ component: c, prompt }, heading = '#') {
  const usage = componentUsage[c.slug];
  const lines = [
    `${heading} ${c.title}`,
    '',
    c.doc.description,
    '',
    `- Page: ${abs(`/components/${c.slug}`)}`,
    `- Category: ${c.category}`,
    `- Add it: \`${addCommand(c)}\``,
    `- Packages: ${c.packages.join(', ') || 'none beyond React and Tailwind CSS'}`,
    '- License: MIT',
    '',
    `${heading}# How it works`,
    '',
    c.doc.interaction,
    '',
  ];
  if (c.doc.props.length) {
    lines.push(`${heading}# Props`, '', ...c.doc.props.map((p) => `- \`${p.name}\` (\`${p.type}\`): ${p.description}`), '');
  }
  if (usage) lines.push(`${heading}# Usage`, '', '```tsx', usage, '```', '');
  // Only on the component's own page: the full file would be mostly prompts.
  if (heading === '#') lines.push('## Prompt to build it with AI', '', '````md', prompt, '````', '');
  return lines.join('\n');
}

const intro = (reg) => [
  '# RewampUI',
  '',
  `> Free, open-source (MIT) library of ${reg.count} animated React components. You copy a component's source into your project, by hand or with \`npx rewampui add <slug>\`, and own it. Every component also has a prompt for building it from scratch with an AI agent.`,
  '',
  `- Site: ${abs('/')}`,
  `- All components: ${abs('/components')}`,
  `- Documentation: ${abs('/components/documentation')}`,
  `- Source: ${REPO_URL}`,
  `- Author: Palak (palakonweb), ${AUTHOR_URL}`,
  '- Built with: React 19 and Tailwind CSS 4. Some components also use Framer Motion, Lucide icons or three.js.',
  '',
];
const faqMarkdown = (faq) => ['## Questions', '', ...faq.flatMap(({ q, a }) => [`### ${q}`, '', a, ''])];

const llmsTxt = (reg, faq) =>
  [
    ...intro(reg),
    `Everything below in one file, with props and usage: ${abs('/llms-full.txt')}`,
    '',
    ...reg.categories.flatMap((cat) => [
      `## ${cat.name}`,
      '',
      ...cat.components.map((c) => `- [${c.title}](${abs(`/components/${c.slug}.md`)}): ${componentMeta(c).description}`),
      '',
    ]),
    ...faqMarkdown(faq),
  ].join('\n');

const llmsFull = (reg, faq, pages) =>
  [...intro(reg), ...faqMarkdown(faq), ...pages.filter((p) => p.component).map((p) => componentMarkdown(p, '##'))].join('\n');

function sitemap(pages, dates) {
  const urls = pages
    .filter((p) => p.path)
    .map((p) => {
      const date = p.demo && dates[p.demo];
      return [
        '  <url>',
        `    <loc>${abs(p.path)}</loc>`,
        date ? `    <lastmod>${date}</lastmod>` : '',
        `    <image:image><image:loc>${p.image}</image:loc></image:image>`,
        '  </url>',
      ]
        .filter(Boolean)
        .join('\n');
    });
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${urls.join('\n')}
</urlset>
`;
}

/* Search and answer engines are welcome: being quoted is the point. */
const BOTS = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'Bingbot'];
const ROBOTS = `User-agent: *
Allow: /

# Answer engines, named so the intent is explicit.
${BOTS.map((b) => `User-agent: ${b}`).join('\n')}
Allow: /

Sitemap: ${SITE_URL}/sitemap.xml
`;

/* ── The plugin ────────────────────────────────────────────────────────── */

export function seo() {
  let root = process.cwd();
  let outDir = 'dist';

  const load = () => {
    const reg = readRegistry(root);
    const faq = buildFaq({ count: reg.count, categories: reg.categories.map((c) => c.name) });
    const pages = buildPages(root, reg, faq);
    const files = {
      'robots.txt': () => ROBOTS,
      'sitemap.xml': () => sitemap(pages, commitDates(root)),
      'llms.txt': () => llmsTxt(reg, faq),
      'llms-full.txt': () => llmsFull(reg, faq, pages),
    };
    for (const p of pages) if (p.component) files[p.markdown.slice(1)] = () => componentMarkdown(p);
    return { pages, files };
  };

  return {
    name: 'rewamp-seo',
    configResolved(config) {
      root = config.root;
      outDir = path.resolve(root, config.build.outDir);
    },
    // In dev each address gets its own head, so it can be checked locally. In a
    // build the template is left alone here and filled once per page below.
    transformIndexHtml: {
      order: 'pre',
      handler(html, ctx) {
        if (!ctx.server) return html;
        const { pages } = load();
        const at = (ctx.originalUrl || '/').split(/[?#]/)[0].replace(/(.)\/$/, '$1');
        return fill(html, pages.find((p) => p.path === at) || (at.endsWith('.html') ? pages[0] : pages.at(-1)));
      },
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const name = (req.url || '').split('?')[0].slice(1);
        if (!/\.(txt|xml|md)$/.test(name)) return next();
        const make = load().files[name];
        if (!make) return next();
        res.setHeader('Content-Type', `${name.endsWith('.xml') ? 'application/xml' : 'text/plain'}; charset=utf-8`);
        res.end(make());
      });
    },
    generateBundle() {
      for (const [fileName, make] of Object.entries(load().files)) {
        this.emitFile({ type: 'asset', fileName, source: make() });
      }
    },
    writeBundle(_, bundle) {
      const template = fs.readFileSync(path.join(outDir, 'index.html'), 'utf8');
      const chunks = Object.values(bundle).filter((c) => c.type === 'chunk');
      const chunkOf = (source) => chunks.find((c) => c.facadeModuleId === path.join(root, source));
      // A chunk and everything it imports up front, which the browser would
      // otherwise discover one level at a time.
      const reach = (source, seen = new Set()) => {
        const visit = (chunk) => {
          if (!chunk || seen.has(chunk.fileName)) return;
          seen.add(chunk.fileName);
          chunk.imports.forEach((name) => visit(bundle[name]));
        };
        visit(chunkOf(source));
        return seen;
      };
      for (const page of load().pages) {
        const needed = [page.entry, page.demo].filter(Boolean).reduce((seen, s) => reach(s, seen), new Set());
        const preload = [...needed]
          .filter((name) => !template.includes(name))
          .map((name) => `  <link rel="modulepreload" crossorigin href="/${name}">`)
          .join('\n');
        const html = fill(template, page);
        const file = path.join(outDir, page.file);
        fs.mkdirSync(path.dirname(file), { recursive: true });
        fs.writeFileSync(file, html.replace('</head>', `${preload}\n</head>`));
      }
    },
  };
}
