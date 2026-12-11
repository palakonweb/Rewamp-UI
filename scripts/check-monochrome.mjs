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
const ALLOWLIST = new Map([
  [
    'src/components/ui/CatBadge.tsx',
    "status badge tones kept by the owner's decision: hue carries meaning here",
  ],
  [
    'src/components/componentPrompts.js',
    'prose describing components, not rendered colour',
  ],
  [
    'src/components/ui/DitherThemeToggle.tsx',
    "the colour the theme reveal's leading edge burns with, by the owner's instruction (2026-12-11); it is a prop, and a grey turns it off",
  ],
  [
    'src/components/ui/backgrounds/SingularityFlareBackground.jsx',
    "the one component whose subject is chromatic dispersion: cyan, azure, violet and magenta by the owner's instruction (2026-12-11)",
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
for (const [file, why] of ALLOWLIST) console.log(`  allowlisted: ${file} - ${why}`);
process.exit(total === 0 ? 0 : 1);
