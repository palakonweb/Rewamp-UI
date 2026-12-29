// Draws the picture a link to a page shows when it is shared: one per
// component and one for the site, into public/og, plus the PNG app icons.
//
//   npm run dev                      # in one terminal
//   npm run share-images             # all of them
//   npm run share-images area-chart  # just one
//
// Run it again after changing how a component looks. BASE_URL points it at a
// dev server on another port.
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright-core';

const ROOT = path.resolve(import.meta.dirname, '..');
const BASE = process.env.BASE_URL || 'http://localhost:5173';
const only = process.argv.slice(2);
const OUT = path.join(ROOT, 'public/og');
fs.mkdirSync(OUT, { recursive: true });

const registry = fs.readFileSync(path.join(ROOT, 'src/components/docsRegistry.js'), 'utf8');
const all = [...registry.matchAll(/makeLazy\('([^']+)',\s*'([^']+)'/g)].map(([, title, slug]) => ({ title, slug }));
const mark = fs.readFileSync(path.join(ROOT, 'public/logos/butterfly.svg'), 'utf8');
const FONT = '-apple-system, BlinkMacSystemFont, "SF Pro Display", "Segoe UI", sans-serif';

// What to do before the picture, where the resting state hides the component.
const ACT = {
  'receipt-printer': async (page) => {
    await page.getByText('Print receipt').first().click();
    await page.waitForTimeout(6500);
  },
  'animated-search-demo': (page) => page.mouse.move(340, 212),
  'command-search': (page) => page.keyboard.press('/'),
  'liquid-boost': (page) => page.mouse.move(340, 212),
  'liquid-faq': (page) => page.getByRole('button').first().click(),
  'liquid-color-picker': (page) => page.getByRole('button', { name: /palette/i }).click(),
  'glass-stretch-nav': (page) => page.getByRole('button', { name: /open actions/i }).click(),
  'dither-reveal': (page) => page.waitForTimeout(400),
};

const card = (title, shot) => `<!doctype html><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#fff;font-family:${FONT};display:grid;grid-template-columns:420px 1fr;overflow:hidden;-webkit-font-smoothing:antialiased}
.a{padding:56px 0 56px 56px;display:flex;flex-direction:column}.b{display:flex;align-items:center;gap:12px;font-size:28px;font-weight:700;letter-spacing:-.03em}.b svg{width:44px;height:44px}
h1{margin-top:auto;font-size:${title.length > 16 ? 58 : 68}px;line-height:1.02;letter-spacing:-.045em;font-weight:600;color:#0a0a0a;text-wrap:balance}p{margin-top:20px;font-size:25px;line-height:1.35;color:#5c5c5c}
.c{margin:32px 32px 32px 44px;border-radius:32px;overflow:hidden;background:#f5f5f5;display:grid;place-items:center}.c img{width:100%;height:100%;object-fit:cover}
</style><div class="a"><div class="b">${mark}RewampUI</div><h1>${title}</h1><p>Free React component.<br>Copy the code or the prompt.</p></div><div class="c"><img src="${shot}"></div>`;

const home = (shots) => `<!doctype html><style>
*{box-sizing:border-box;margin:0}body{width:1200px;height:630px;background:#fff;font-family:${FONT};padding:56px 56px 0;overflow:hidden;-webkit-font-smoothing:antialiased}
.b{display:flex;align-items:center;gap:12px;font-size:28px;font-weight:700;letter-spacing:-.03em}.b svg{width:44px;height:44px}
h1{margin-top:30px;font-size:78px;line-height:1;letter-spacing:-.05em;font-weight:600;color:#0a0a0a}p{margin-top:18px;font-size:27px;color:#5c5c5c}
.g{display:grid;grid-template-columns:repeat(3,1fr);gap:18px;margin-top:38px}.g img{width:100%;border-radius:22px;display:block}
</style><div class="b">${mark}RewampUI</div><h1>Make your interfaces feel alive.</h1><p>${all.length} free animated React components. Copy the code or the prompt.</p><div class="g">${shots.map((s) => `<img src="${s}">`).join('')}</div>`;

const browser = await chromium.launch({ channel: 'chrome', headless: true, args: ['--use-angle=metal', '--enable-gpu', '--ignore-gpu-blocklist'] });
const shots = {};
const jobs = all.filter((c) => !only.length || only.includes(c.slug));

async function worker() {
  for (let job = jobs.shift(); job; job = jobs.shift()) {
    const { slug, title } = job;
    const page = await browser.newPage({ viewport: { width: 680, height: 566 }, deviceScaleFactor: 1.6 });
    page.setDefaultTimeout(8000);
    await page.goto(`${BASE}/capture.html?stage=gallery&theme=light&slug=${slug}`);
    await page.waitForFunction(() => globalThis.__captureReady, null, { timeout: 20000 });
    await page.waitForTimeout(1400);
    try {
      await ACT[slug]?.(page);
    } catch (error) {
      console.warn(`${slug}: pictured at rest (${error.message.split('\n')[0]})`);
    }
    await page.waitForTimeout(900);
    shots[slug] = `data:image/jpeg;base64,${(await page.screenshot({ type: 'jpeg', quality: 92 })).toString('base64')}`;
    const image = await browser.newPage({ viewport: { width: 1200, height: 630 } });
    await image.setContent(card(title, shots[slug]));
    await image.screenshot({ path: path.join(OUT, `${slug}.jpg`), type: 'jpeg', quality: 80 });
    await Promise.all([page.close(), image.close()]);
  }
}
await Promise.all(Array.from({ length: 6 }, worker));

if (!only.length) {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(home(['pixel-cloud-background', 'traffic-globe', 'dither-reveal'].map((s) => shots[s])));
  await page.screenshot({ path: path.join(OUT, 'rewampui.jpg'), type: 'jpeg', quality: 84 });
  const plate = fs.readFileSync(path.join(ROOT, 'public/logos/butterfly-plate.svg'), 'utf8');
  for (const size of [180, 192, 512]) {
    await page.setViewportSize({ width: size, height: size });
    await page.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${plate}`);
    await page.screenshot({ path: path.join(ROOT, `public/logos/icon-${size}.png`) });
  }
}
await browser.close();
console.log(`share images written to public/og`);
