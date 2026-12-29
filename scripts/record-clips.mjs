#!/usr/bin/env node
/**
 * Records the clips the landing bento and the /components gallery play
 * in place of live components.
 *
 *   npm run clips                       # everything
 *   npm run clips -- --only bento       # the nine landing cards
 *   npm run clips -- --only gallery     # every gallery tile, light + dark
 *   npm run clips -- --slug liquid-todo # one component, wherever it shows (or a,b,c)
 *   npm run clips -- --jobs 1           # film one at a time (default 4)
 *
 * How: starts Vite, opens /capture.html (src/capture/main.jsx) in the
 * installed Google Chrome through playwright-core, runs a short pointer
 * choreography per component while Playwright records the page, then
 * cuts the take with ffmpeg into an H.264 MP4 and a JPEG poster. Landing
 * clips go to public/clips/bento and ship with the site; gallery clips go
 * to clips/ (gitignored; npm run clips:upload sends them to R2, and the dev
 * server serves them at /clips). src/components/clips/manifest.json lists what exists;
 * a card whose clip is missing falls back to its live component.
 *
 * Needs: Google Chrome, and ffmpeg built with libx264 on PATH.
 *
 * MP4 alone, no WebM: H.264 plays in every browser the site supports,
 * and a second encoding of ~140 clips would double the weight for no
 * reader who needs it.
 */
/* The callbacks handed to page.evaluate, waitForFunction and
   addInitScript run in the browser, where these exist - not in Node. */
/* global window, document */
import { spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, statSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
// The gallery's hundred clips live in R2 (npm run clips:upload), never in git
// or the build. The landing page's nine ship with the site, so the first page
// a visitor sees does not depend on R2.
const OUT = { bento: join(ROOT, 'public', 'clips', 'bento'), gallery: join(ROOT, 'clips', 'gallery') };
const MANIFEST = join(ROOT, 'src', 'components', 'clips', 'manifest.json');

const args = process.argv.slice(2);
const flag = (name) => {
  const i = args.indexOf(name);
  return i === -1 ? null : args[i + 1];
};
const ONLY = flag('--only'); // 'bento' | 'gallery' | null
const SLUG = flag('--slug')?.split(',');
const JOBS = Math.max(1, Number(flag('--jobs')) || 4);

/* ── Stages ───────────────────────────────────────────────────────────
   Bento: the card's recess is about 360x225 on a desktop; filmed at
   400x250 CSS px at 2x so it is sharp on a retina card.
   Gallery: the tile's 680x425 stage, filmed at 1.25x - a tile is at
   most ~520px wide, so 850px of video covers it at 1.6x. */
const STAGES = {
  bento: { w: 400, h: 250, dpr: 2, crf: 24 },
  gallery: { w: 680, h: 425, dpr: 1.25, crf: 27 },
};

/* ── Choreographies ───────────────────────────────────────────────────
   Each takes the page and a tiny pointer API and plays for a few
   seconds. Where a component has a state to change, the take ends
   where it began, so the loop's seam is the least visible it can be. */

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function pointer(page) {
  let x = 0;
  let y = 0;
  const api = {
    async to(nx, ny, steps = 30) {
      await page.mouse.move(nx, ny, { steps });
      x = nx;
      y = ny;
    },
    async jump(nx, ny) {
      await page.mouse.move(nx, ny);
      x = nx;
      y = ny;
    },
    async click(hold = 90) {
      await page.mouse.down();
      await sleep(hold);
      await page.mouse.up();
    },
    async onto(locator, steps = 28) {
      const box = await locator.boundingBox();
      if (!box) return false;
      await api.to(box.x + box.width / 2, box.y + box.height / 2, steps);
      return true;
    },
    get at() {
      return { x, y };
    },
  };
  return api;
}

/** A slow loop round the frame's middle: for fields and orbs that answer the pointer. */
async function orbit(page, p, { w, h }, seconds = 6, radius = 0.32) {
  const cx = w / 2;
  const cy = h / 2;
  const turns = 1;
  const steps = Math.round(seconds * 20);
  await p.jump(cx + w * radius, cy);
  for (let i = 1; i <= steps; i++) {
    const t = (i / steps) * Math.PI * 2 * turns;
    await page.mouse.move(cx + Math.cos(t) * w * radius, cy + Math.sin(t) * h * radius * 0.9);
    await sleep(1000 / 20);
  }
}

/** The default: drift in, rest on the middle, press once, drift out. */
async function generic(page, p, { w, h }) {
  await p.jump(w * 0.92, h * 0.94);
  await sleep(400);
  await p.to(w * 0.5, h * 0.5, 40);
  await sleep(900);
  await p.click();
  await sleep(1500);
  await p.to(w * 0.36, h * 0.42, 30);
  await sleep(500);
  await p.to(w * 0.64, h * 0.58, 30);
  await sleep(700);
}

const BENTO_TAKES = {
  'pixel-cloud-background': async (page, p, s) => {
    await sleep(300);
    await orbit(page, p, s, 6, 0.3);
  },

  'book-a-call-button': async (page, p, { w, h }) => {
    const btn = page.locator('button, a').first();
    await p.jump(w * 0.88, h * 0.9);
    await sleep(500);
    await p.onto(btn, 34);
    await sleep(1500);
    await p.click(140);
    await sleep(900);
    await p.to(w * 0.86, h * 0.84, 30);
    await sleep(900);
    await p.onto(btn, 30);
    await sleep(1400);
    await p.to(w * 0.88, h * 0.9, 28);
    await sleep(500);
  },

  'liquid-todo': async (page, p, { w, h }) => {
    const row = (label) => page.getByRole('checkbox', { name: label }).or(page.getByText(label, { exact: true }));
    const a = row('Feed the cat, again').first();
    const b = row('Add one RewampUI component').first();
    await p.jump(w * 0.9, h * 0.92);
    await sleep(400);
    for (const target of [a, b, a, b]) {
      await p.onto(target, 26);
      await sleep(250);
      await p.click();
      await sleep(1300);
    }
    await p.to(w * 0.9, h * 0.92, 26);
    await sleep(400);
  },

  'glass-action-dock': async (page, p, { w, h }) => {
    const items = page.locator('button');
    const n = Math.min(await items.count(), 8);
    await p.jump(w * 0.06, h * 0.9);
    await sleep(300);
    for (let i = 0; i < n; i++) {
      await p.onto(items.nth(i), 14);
      await sleep(360);
    }
    for (let i = n - 2; i >= 0; i--) {
      await p.onto(items.nth(i), 10);
      await sleep(220);
    }
    await p.to(w * 0.06, h * 0.9, 20);
    await sleep(300);
  },

  'theme-sweep-toggle': async (page, p, { w, h }) => {
    const toggle = page.locator('button').first();
    await p.jump(w * 0.85, h * 0.88);
    await sleep(400);
    await p.onto(toggle, 30);
    await sleep(500);
    await p.click();
    await sleep(2000);
    await p.click();
    await sleep(2000);
    await p.to(w * 0.85, h * 0.88, 24);
    await sleep(300);
  },
};

/* Gallery tiles whose point is missed by the default take. */
/** Rest on each target in turn, pressing it if asked, then leave. */
const visit = (targets, { press = false, rest = 700 } = {}) => async (page, p, { w, h }) => {
  await p.jump(w * 0.9, h * 0.92);
  await sleep(400);
  for (const target of targets(page)) {
    await p.onto(target, 26);
    if (press) await p.click();
    await sleep(rest);
  }
  await p.to(w * 0.9, h * 0.92, 26);
  await sleep(700);
};
const buttons = (order) => (page) => order.map((i) => page.locator('button').nth(i));

/** Press a field, type into it, and leave the result on screen. */
const typeInto = (find, text) => async (page, p, { w, h }) => {
  await p.jump(w * 0.9, h * 0.92);
  await sleep(400);
  await p.onto(find(page), 28);
  await sleep(500);
  await p.click();
  await sleep(700);
  await page.keyboard.type(text, { delay: 130 });
  await sleep(2400);
};

const GALLERY_TAKES = {
  'glass-stretch-nav': async (page, p, { w, h }) => {
    const plus = page.getByRole('button', { name: /actions/ });
    await p.jump(w * 0.95, h * 0.95);
    await sleep(400);
    await p.onto(plus, 28);
    await sleep(200);
    await p.click();
    await sleep(1000);
    for (const name of ['Feed', 'Play', 'Brush']) {
      await p.onto(page.getByRole('button', { name }), 20);
      await sleep(350);
    }
    await p.onto(plus, 24);
    await p.click();
    await sleep(900);
    for (const name of ['Cats', 'Home']) {
      await p.onto(page.getByRole('button', { name }), 22);
      await p.click();
      await sleep(700);
    }
    await p.to(w * 0.95, h * 0.95, 26);
    await sleep(500);
  },

  'traffic-globe': async (page, p, { w, h }) => {
    await p.jump(w * 0.62, h * 0.62);
    await sleep(500);
    await page.mouse.down();
    await p.to(w * 0.4, h * 0.6, 60);
    await page.mouse.up();
    await sleep(1600);
    await p.onto(page.getByRole('button', { name: 'Next city' }), 28);
    await p.click();
    await sleep(2200);
  },

  'marbled-fluid-orb': async (page, p, { w, h }) => {
    const orb = page.locator('canvas').first();
    await p.jump(w * 0.9, h * 0.9);
    await sleep(700);
    await p.onto(orb, 30);
    await sleep(900);
    const { x, y } = p.at;
    await page.mouse.down();
    await p.to(x + w * 0.08, y - h * 0.03, 12);
    await page.mouse.up();
    await sleep(2200);
    await p.to(w * 0.9, h * 0.9, 28);
    await sleep(1400);
  },

  'animated-search-demo': typeInto((page) => page.getByRole('search'), 'orb'),
  'command-search': typeInto((page) => page.getByRole('combobox'), 'nav'),
  'liquid-message': typeInto((page) => page.getByLabel('Message', { exact: true }), 'Meow?'),
  'dark-mode-mobile-navbar': visit(buttons([1, 2, 3, 0]), { press: true }),
  'pill-expand-navbar': visit((page) => {
    const items = page.locator('nav a, nav button');
    return [1, 2, 3, 0].map((i) => items.nth(i));
  }),
  'copy-code-button': visit((page) => [page.getByRole('button').first()], { press: true, rest: 3600 }),

  'liquid-color-picker': async (page, p, { w, h }) => {
    const lens = page.getByRole('slider').first();
    await p.jump(w * 0.9, h * 0.5);
    await sleep(400);
    await p.onto(lens, 28);
    const { x, y } = p.at;
    await page.mouse.down();
    await p.to(x + w * 0.16, y, 60);
    await sleep(300);
    await p.to(x, y, 60);
    await page.mouse.up();
    await p.to(w * 0.9, h * 0.5, 26);
    await sleep(700);
  },

  'long-press-react': async (page, p, { w, h }) => {
    await p.jump(w * 0.9, h * 0.92);
    await sleep(400);
    await p.onto(page.locator('.lpr-msg').first(), 28);
    await p.click(900);
    await sleep(900);
    await p.onto(page.locator('.lpr-bar button').nth(1), 24);
    await sleep(300);
    await p.click();
    await sleep(1800);
  },

  'receipt-printer': async (page, p, { w, h }) => {
    await p.jump(w * 0.9, h * 0.92);
    await sleep(400);
    await p.onto(page.getByText('Print receipt').first(), 30);
    await sleep(300);
    await p.click();
    await sleep(400);
    await p.to(w * 0.9, h * 0.8, 24);
    await sleep(6500);
  },

  'reading-progress-pill': async (page, p, { w, h }) => {
    await p.jump(w * 0.7, h * 0.5);
    await sleep(400);
    for (const dy of [14, -14]) {
      for (let i = 0; i < 90; i++) {
        await page.mouse.wheel(0, dy);
        await sleep(30);
      }
      await sleep(500);
    }
  },
};

/* ── Encoding ─────────────────────────────────────────────────────── */

/* Not spawnSync: that would freeze the pointer and drop frames in the
   other takes being filmed at the same time. */
function ffmpeg(argv) {
  return new Promise((resolve, reject) => {
    const run = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...argv]);
    let err = '';
    run.stderr.on('data', (d) => (err += d));
    run.on('error', reject);
    run.on('close', (code) => (code === 0 ? resolve() : reject(new Error(`ffmpeg failed: ${err}`))));
  });
}

/* Chrome only sends a screencast frame when the page repaints, so
   frames arrive unevenly: each one is held until the next arrives,
   by its own timestamp, which keeps the clip in real time. */
async function encode(frames, endAt, dir, mp4, poster, crf) {
  mkdirSync(dirname(mp4), { recursive: true });
  const lines = [];
  frames.forEach((f, i) => {
    const next = i + 1 < frames.length ? frames[i + 1].t : endAt;
    lines.push(`file '${f.file}'`, `duration ${Math.max(0.001, next - f.t).toFixed(4)}`);
  });
  // The concat demuxer ignores the last entry's duration unless the file repeats.
  lines.push(`file '${frames[frames.length - 1].file}'`);
  const list = join(dir, 'frames.txt');
  writeFileSync(list, lines.join('\n'));

  await ffmpeg([
    '-f', 'concat', '-safe', '0', '-i', list,
    '-an', '-vf', 'fps=30,scale=trunc(iw/2)*2:trunc(ih/2)*2,format=yuv420p',
    '-c:v', 'libx264', '-preset', 'slow', '-crf', String(crf),
    '-profile:v', 'high', '-movflags', '+faststart',
    mp4,
  ]);
  await ffmpeg(['-i', join(dir, frames[0].file), '-q:v', '5', poster]);
}

/* ── Run ──────────────────────────────────────────────────────────── */

const server = await createServer({
  root: ROOT,
  logLevel: 'error',
  server: { port: 5199, strictPort: false },
});
await server.listen();
const base = server.resolvedUrls.local[0];

const browser = await chromium.launch({
  channel: 'chrome',
  headless: true,
  args: [
    // The real GPU on a Mac; software rendering cannot keep several WebGL takes smooth.
    ...(process.platform === 'darwin'
      ? ['--use-angle=metal', '--enable-gpu']
      : ['--use-angle=swiftshader', '--enable-unsafe-swiftshader']),
    '--ignore-gpu-blocklist',
    '--hide-scrollbars',
  ],
});

const scratch = mkdtempSync(join(tmpdir(), 'rewamp-clips-'));
const manifest = existsSync(MANIFEST)
  ? JSON.parse(readFileSync(MANIFEST, 'utf8'))
  : { bento: [], gallery: { light: [], dark: [] } };
const failures = [];

async function slugsFromRegistry() {
  const ctx = await browser.newContext();
  const page = await ctx.newPage();
  await page.goto(`${base}capture.html?list`);
  await page.waitForFunction(() => window.__slugs);
  const slugs = await page.evaluate(() => window.__slugs);
  await ctx.close();
  return slugs;
}

async function take({ stage, slug, theme, choreography }) {
  const s = STAGES[stage];
  /* Headless Chrome films at CSS pixels whatever the device scale -
     Playwright's recordVideo and the raw CDP screencast alike - so a
     2x take came out at 1x. Instead the viewport is the video's size
     at scale 1, the capture page zooms its stage by the scale so the
     component still lays out at card size, and devicePixelRatio is
     reported as the scale so canvas and WebGL demos size their
     buffers for it rather than being stretched. The CDP screencast
     then films what the compositor drew. */
  const vw = Math.round(s.w * s.dpr);
  const vh = Math.round(s.h * s.dpr);
  const context = await browser.newContext({
    viewport: { width: vw, height: vh },
    deviceScaleFactor: 1,
    colorScheme: theme,
    reducedMotion: 'no-preference',
  });
  await context.addInitScript((dpr) => {
    Object.defineProperty(window, 'devicePixelRatio', { get: () => dpr, configurable: true });
  }, s.dpr);
  const page = await context.newPage();
  const query = new URLSearchParams({
    stage,
    slug,
    zoom: String(s.dpr),
    ...(theme ? { theme } : null),
  });
  const frameDir = mkdtempSync(join(scratch, `${slug}-`));

  try {
    await page.goto(`${base}capture.html?${query}`, { waitUntil: 'load' });
    await page.waitForFunction(() => window.__captureReady === true, null, { timeout: 30000 });
    await page.evaluate(() => document.fonts.ready);
    await sleep(1400); // entrance animations settle before the take starts

    const cdp = await context.newCDPSession(page);
    const frames = [];
    let n = 0;
    cdp.on('Page.screencastFrame', ({ data, metadata, sessionId }) => {
      const file = `f${String(n++).padStart(5, '0')}.jpg`;
      writeFileSync(join(frameDir, file), Buffer.from(data, 'base64'));
      frames.push({ file, t: metadata.timestamp });
      cdp.send('Page.screencastFrameAck', { sessionId }).catch(() => {});
    });
    await cdp.send('Page.startScreencast', {
      format: 'jpeg',
      quality: 92,
      maxWidth: vw,
      maxHeight: vh,
      everyNthFrame: 1,
    });

    const began = Date.now() / 1000;
    // Choreographies work in viewport pixels, which is what the pointer moves in.
    await choreography(page, pointer(page), { w: vw, h: vh });
    const ended = Date.now() / 1000;
    await cdp.send('Page.stopScreencast');
    await context.close();

    if (frames.length < 2) throw new Error(`only ${frames.length} frame(s) captured`);
    // Screencast timestamps are wall-clock seconds, so the take ends when the choreography did.
    const endAt = Math.max(ended, frames[frames.length - 1].t + 0.1);

    const dir = stage === 'bento' ? OUT.bento : join(OUT.gallery, theme);
    await encode(frames, endAt, frameDir, join(dir, `${slug}.mp4`), join(dir, `${slug}.jpg`), s.crf);
    rmSync(frameDir, { recursive: true, force: true });

    const kb = Math.round(statSync(join(dir, `${slug}.mp4`)).size / 1024);
    console.log(`  ✓ ${stage}${stage === 'gallery' ? `/${theme}` : ''}  ${slug}  ${(ended - began).toFixed(1)}s  ${frames.length} frames  ${kb} KB`);
    return true;
  } catch (err) {
    rmSync(frameDir, { recursive: true, force: true });
    await context.close().catch(() => {});
    failures.push(`${stage}/${theme ?? ''}/${slug}: ${err.message.split('\n')[0]}`);
    console.log(`  ✗ ${stage}  ${slug}  ${err.message.split('\n')[0]}`);
    return false;
  }
}

try {
  const slugs = await slugsFromRegistry();
  const pick = (list) => (SLUG ? list.filter((x) => SLUG.includes(x)) : list);

  const jobs = [];
  if (ONLY !== 'gallery') {
    for (const slug of pick(slugs.bento)) {
      jobs.push({ stage: 'bento', slug, theme: 'light', choreography: BENTO_TAKES[slug] ?? GALLERY_TAKES[slug] ?? generic });
    }
  }
  if (ONLY !== 'bento') {
    for (const theme of ['light', 'dark']) {
      for (const slug of pick(slugs.gallery)) jobs.push({ stage: 'gallery', slug, theme, choreography: GALLERY_TAKES[slug] ?? generic });
    }
  }

  const done = {
    bento: new Set(manifest.bento),
    light: new Set(manifest.gallery.light),
    dark: new Set(manifest.gallery.dark),
  };
  console.log(`${jobs.length} takes, ${JOBS} at a time`);
  await Promise.all(
    Array.from({ length: JOBS }, async () => {
      while (jobs.length) {
        const job = jobs.shift();
        if (await take(job)) done[job.stage === 'bento' ? 'bento' : job.theme].add(job.slug);
      }
    })
  );

  // Only clips for components that still exist stay listed.
  manifest.bento = slugs.bento.filter((s) => done.bento.has(s));
  for (const theme of ['light', 'dark']) {
    manifest.gallery[theme] = slugs.gallery.filter((s) => done[theme].has(s));
  }

  mkdirSync(dirname(MANIFEST), { recursive: true });
  writeFileSync(MANIFEST, `${JSON.stringify(manifest, null, 2)}\n`);
} finally {
  await browser.close();
  await server.close();
  rmSync(scratch, { recursive: true, force: true });
}

if (failures.length) {
  console.log(`\n${failures.length} take(s) failed; those cards keep their live component:`);
  for (const f of failures) console.log(`  ${f}`);
  process.exitCode = 1;
}
