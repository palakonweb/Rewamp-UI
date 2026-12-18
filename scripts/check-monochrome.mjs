#!/usr/bin/env node
/**
 * Monochrome guard.
 *
 * src/Agent.md defines the project palette as black, white and pure grey:
 * every color must have equal R/G/B channels. This script walks the source
 * tree and reports anything that carries a hue - hex literals, rgb()/hsl()
 * values, Tailwind color utilities and GLSL vec3/vec4 constants.
 *
 *   node scripts/check-monochrome.mjs           # report, exit 1 if any
 *   node scripts/check-monochrome.mjs --summary # one line per file
 *
 * Tolerance: a channel spread of up to TOLERANCE/255 is allowed, since a
 * handful of legitimate greys round unevenly across 8-bit channels.
 */
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, extname } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname;
const SRC = join(ROOT, 'src');
const EXTS = new Set(['.js', '.jsx', '.ts', '.tsx', '.css']);
const TOLERANCE = 6;

/**
 * Files exempt from the monochrome rule, with the reason. Keep this list as
 * short as the owner's decisions require - an entry here is a documented
 * exception, not a parking space for colour that has not been dealt with.
 */
/**
 * The visual components - backgrounds, orbs, cursors, waves, washes - whose
 * subject IS colour: a pixel sky, an iridescent marble, an aurora, a halftone
 * field. Their palettes were restored to the values they were designed with
 * by the owner's instruction (2026-12-12): the site chrome stays black and
 * white, the components on show in it do not have to. Each entry covers the
 * component, its showcase and the copy-paste source string, so what a visitor
 * copies matches what they saw.
 */
const COLOUR_BY_SUBJECT = [
  'src/components/ui/backgrounds/PixelCloud.jsx',
  'src/components/ui/backgrounds/PixelCloud.css',
  'src/components/ui/backgrounds/PixelSnow.jsx',
  'src/components/ui/backgrounds/GradientWaveBackground.jsx',
  'src/components/ui/PixelCloudBackgroundShowcase.jsx',
  'src/components/ui/PixelSnowBackgroundShowcase.jsx',
  'src/components/ui/GradientWaveBackgroundShowcase.jsx',
  'src/components/ui/AuroraBackgroundShowcase.jsx',
  'src/components/ui/SoftAuroraShowcase.jsx',
  'src/components/ui/HalftonePixelBackground.jsx',
  'src/components/ui/HalftoneDotCursor.jsx',
  'src/components/ui/HalftoneDotCursorShowcase.jsx',
  'src/components/ui/MarbledFluidOrb.tsx',
  'src/components/ui/MarbledFluidOrbShowcase.jsx',
  'src/components/ui/ParticleMorphOrb.tsx',
  'src/components/ui/ParticleMorphOrbShowcase.jsx',
  'src/components/ui/ParticleWaveShowcase.jsx',
  'src/components/ui/PillTrailCursor.tsx',
  'src/components/ui/PillTrailCursorShowcase.jsx',
  'src/components/ui/pixelCloudSource.js',
  'src/components/ui/gradientWaveSource.js',
  'src/components/ui/marbledFluidOrbSource.ts',
  'src/components/ui/particleMorphOrbSource.ts',
  'src/components/ui/pillTrailSource.ts',
];

const ALLOWLIST = new Map([
  ...COLOUR_BY_SUBJECT.map((f) => [
    f,
    "colour is this component's subject: restored to its designed palette by the owner's instruction (2026-12-12)",
  ]),
  [
    'src/components/ui/CatBadge.tsx',
    "status badge tones kept by the owner's decision: hue carries meaning here",
  ],
  [
    'src/components/componentPrompts.js',
    'prose describing components, not rendered colour',
  ],
  [
    'src/components/ui/ThemeSweepToggle.tsx',
    "the coloured band the theme sweep carries, measured off the owner's reference recording (2026-12-11)",
  ],
  [
    'src/components/ui/DitherThemeToggle.tsx',
    "the coloured band the theme sweep carries, measured off the owner's reference recording (2026-12-11)",
  ],
  [
    'src/components/ui/GlassStatus.tsx',
    "per-state badge tones kept by the owner's decision (2026-12-16): hue carries meaning here, as in CatBadge",
  ],
  [
    'src/components/ui/GlassLoader.tsx',
    "the backlit field it paints is the component, down to its tinted drop shadow - owner's decision (2026-12-16)",
  ],
  [
    'src/components/ui/HealthStackV2.tsx',
    "per-metric accents kept by the owner's decision (2026-12-16): the accent is how a card is read at a glance",
  ],
  [
    'src/components/ui/LiquidColorPicker.tsx',
    "a colour picker: the spectrum is the component - owner's decision (2026-12-16)",
  ],
  [
    'src/components/ui/GraphKit.tsx',
    "chart series colour carries which series is which - two greys cannot be read apart in a paired chart - owner's decision (2026-12-16)",
  ],
  [
    'src/index.css',
    "defines --component-accent, the blue a component's accent uses - owner's instruction (2026-12-18). The chrome's own --accent stays ink",
  ],
  [
    'src/components/ui/ThinkingEffort.tsx',
    "the four levels ramp through blue, so the level reads from colour as well as length - owner's instruction (2026-12-18)",
  ],
  [
    'src/components/ui/LiquidFAQ.tsx',
    "accent blue on the open row - owner's instruction (2026-12-18)",
  ],
  [
    'src/components/ui/LiquidBoost.tsx',
    "accent blue on the fill and the bolt - owner's instruction (2026-12-18)",
  ],
  [
    'src/components/ui/LiquidTodo.tsx',
    "accent blue on the tick - owner's instruction (2026-12-18)",
  ],
  [
    'src/components/ui/LiquidMessage.tsx',
    "accent blue on the send and the focus ring - owner's instruction (2026-12-18)",
  ],
  [
    'src/components/dashboard/SidebarNav.jsx',
    "the rail's cursor, blue by the owner's instruction (2026-12-18); the links and their pills stay ink",
  ],
  [
    'src/styles/gallery.css',
    "landing page's baby-blue accent ramp, scoped to .rw-gallery by the owner's instruction (2026-12-10) - see src/Agent.md",
  ],
]);

/** Tailwind's hued color families. Greys (gray/neutral/zinc/slate/stone) are
 *  allowed: Tailwind's own neutral ramp is pure, and slate/zinc/stone are
 *  near-neutral enough that flagging them would drown the real findings. */
const HUED_FAMILIES = [
  'red', 'orange', 'amber', 'yellow', 'lime', 'green', 'emerald', 'teal',
  'cyan', 'sky', 'blue', 'indigo', 'violet', 'purple', 'fuchsia', 'pink', 'rose',
];
const TW_UTILITIES =
  '(?:bg|text|border|from|via|to|ring|outline|fill|stroke|shadow|decoration|divide|accent|caret|placeholder)';
const TW_RE = new RegExp(
  `\\b${TW_UTILITIES}-(?:${HUED_FAMILIES.join('|')})-\\d{2,3}\\b`,
  'g'
);

const HEX_RE = /#([0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{4}|[0-9a-fA-F]{3})\b/g;
const RGB_RE = /\brgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)/g;
const HSL_RE = /\bhsla?\(\s*([\d.]+)(?:deg)?[\s,]+([\d.]+)%/g;
const VEC_RE = /\bvec[34]\s*\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)/g;

function expandHex(h) {
  if (h.length === 3 || h.length === 4) {
    h = h
      .slice(0, 3)
      .split('')
      .map((c) => c + c)
      .join('');
  }
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16));
}

const spread = (a, b, c) => Math.max(a, b, c) - Math.min(a, b, c);

function scan(text) {
  const findings = [];
  const lines = text.split('\n');

  lines.forEach((line, i) => {
    const at = (value, why) => findings.push({ line: i + 1, value, why });

    for (const m of line.matchAll(HEX_RE)) {
      const [r, g, b] = expandHex(m[1]);
      const s = spread(r, g, b);
      if (s > TOLERANCE) at(m[0], `hex channel spread ${s}`);
    }
    for (const m of line.matchAll(RGB_RE)) {
      const [r, g, b] = [m[1], m[2], m[3]].map(Number);
      const s = spread(r, g, b);
      if (s > TOLERANCE) at(m[0] + ')', `rgb channel spread ${s.toFixed(0)}`);
    }
    for (const m of line.matchAll(HSL_RE)) {
      if (Number(m[2]) > 2) at(m[0] + ')', `hsl saturation ${m[2]}%`);
    }
    for (const m of line.matchAll(VEC_RE)) {
      const [r, g, b] = [m[1], m[2], m[3]].map(Number);
      // Only treat a vec3/vec4 as a color when every channel is within 0..1.
      if (r <= 1 && g <= 1 && b <= 1 && spread(r, g, b) > TOLERANCE / 255) {
        at(m[0] + ')', `vec channel spread ${spread(r, g, b).toFixed(3)}`);
      }
    }
    for (const m of line.matchAll(TW_RE)) at(m[0], 'hued Tailwind utility');
  });

  return findings;
}

function walk(dir, out = []) {
  for (const entry of readdirSync(dir)) {
    const p = join(dir, entry);
    if (statSync(p).isDirectory()) walk(p, out);
    else if (EXTS.has(extname(p))) out.push(p);
  }
  return out;
}

const summaryOnly = process.argv.includes('--summary');
const files = walk(SRC).sort();
let total = 0;
const perFile = [];

for (const file of files) {
  const rel = relative(ROOT, file);
  if (ALLOWLIST.has(rel)) continue;
  const findings = scan(readFileSync(file, 'utf8'));
  if (!findings.length) continue;
  total += findings.length;
  perFile.push([relative(ROOT, file), findings]);
}

perFile.sort((a, b) => b[1].length - a[1].length);

for (const [file, findings] of perFile) {
  if (summaryOnly) {
    console.log(`${String(findings.length).padStart(4)}  ${file}`);
    continue;
  }
  console.log(`\n${file}`);
  for (const f of findings) {
    console.log(`  ${String(f.line).padStart(5)}  ${f.value.padEnd(28)} ${f.why}`);
  }
}

console.log(
  `\n${total} hued value${total === 1 ? '' : 's'} in ${perFile.length} file${
    perFile.length === 1 ? '' : 's'
  } (of ${files.length - ALLOWLIST.size} scanned, ${ALLOWLIST.size} allowlisted)`
);
const bySubject = new Set(COLOUR_BY_SUBJECT);
console.log(
  `  allowlisted: ${bySubject.size} visual components whose subject is colour` +
    ' (backgrounds, orbs, cursors, washes) - see COLOUR_BY_SUBJECT'
);
for (const [file, why] of ALLOWLIST) {
  if (bySubject.has(file)) continue;
  console.log(`  allowlisted: ${file} - ${why}`);
}
process.exit(total === 0 ? 0 : 1);
