import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { Moon, Sun, Sunset } from 'lucide-react';

import { COFFEE_URL, REPO_URL, X_URL } from './galleryData';

/* ═══════════════════════════════════════════════════════════════════
   DitherFooter - the valley, the wordmark behind its ridge line, and
   one legal row.

   The painting ships as two layers (land with an alpha cut-out, and
   the sky behind it), so the wordmark can stand between them: it
   rises from behind the mountains and fades toward its baseline. A
   WebGL2 fragment shader reduces the lot to sixteen inks with an
   ordered 8x8 Bayer dither.

   What it responds to:
     pointer   the dither resolves to single pixels under the cursor
               and re-coarsens behind it; grass leans away, letters
               lift, butterflies come over to look
     click     a ring travels out from the point and turns the hour:
               day, dusk, night (the button in the row does the same)

   The inks live in src/styles/gallery.css as --g-dither-day, -dusk
   and -night, since that file is the only one allowed to carry hue.

   The canvas is drawn at one buffer pixel per CSS pixel and scaled
   with image-rendering: pixelated, so retina screens cost the same.
   It only runs while on screen. Reduced motion gets a still frame;
   without WebGL2 the two layers are stacked as plain images.
   ═══════════════════════════════════════════════════════════════════ */

type FooterLink = { label: string; to?: string; href?: string };

export interface DitherFooterProps {
  /** Set lowercase and heavy, standing behind the ridge. */
  word?: string;
  legal?: string;
  links?: FooterLink[];
  /** The painting with its sky cut out (needs an alpha channel). */
  landSrc?: string;
  /** The sky on its own, same width, aligned to the top. */
  skySrc?: string;
}

const LINKS: FooterLink[] = [
  { label: 'Components', to: '/components' },
  { label: 'Documentation', to: '/components/documentation' },
  { label: 'GitHub', href: REPO_URL },
  { label: 'X', href: X_URL },
  { label: 'Buy me a coffee', href: COFFEE_URL },
];

const HOURS = [
  { name: 'Day', token: '--g-dither-day', Icon: Sun },
  { name: 'Dusk', token: '--g-dither-dusk', Icon: Sunset },
  { name: 'Night', token: '--g-dither-night', Icon: Moon },
] as const;

const INKS = 16;
const FLIES = 7;
const MAX_WAVES = 3;
/** CSS pixels per cell of the pointer field. */
const FIELD_CELL = 16;
/** Where the wordmark's baseline sits, as a fraction of the painting. */
const BASELINE = 0.47;

/* ── Shader ─────────────────────────────────────────────────────── */

const VERT = `#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }`;

const FRAG = `#version 300 es
precision highp float;
precision highp int;

uniform vec2 uRes;
uniform float uTime;
uniform float uIn;         // entrance, 0..1
uniform float uCell;       // resting dither cell, css px
uniform vec4 uScene;       // painting rect: x, y, w, h in css px
uniform float uSkyRatio;   // painting height / sky plate height
uniform vec4 uWordRect;    // wordmark texture rect
uniform vec2 uWordFade;    // y where the mark starts and finishes fading
uniform float uGround;     // height of the legal row
uniform vec2 uLook;        // pointer, -1..1, smoothed
uniform int uHour;
uniform int uWaveCount;
uniform vec4 uWaves[${MAX_WAVES}];   // x, y, radius, hour
uniform vec4 uFlies[${FLIES}];       // x, y, wing openness, heading
uniform sampler2D uLand, uSky, uWord, uField, uInks;
out vec4 frag;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x),
             mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}

float bayer2(vec2 a) { a = floor(a); return fract(a.x / 2.0 + a.y * a.y * 0.75); }
float bayer4(vec2 a) { return bayer2(0.5 * a) * 0.25 + bayer2(a); }
float bayer8(vec2 a) { return bayer4(0.5 * a) * 0.25 + bayer2(a) + 1.0 / 128.0; }

vec3 ink(int i, int hour) { return texelFetch(uInks, ivec2(i, hour), 0).rgb; }
float field(vec2 p) { return texture(uField, p / uRes).r; }

/* Nearest ink, then the partner whose mix with it lands closest to the
   target. Flat areas stay flat; only real in-betweens get a pattern. */
int dither(vec3 c, float b) {
  int first = 0;
  float best = 1e9;
  for (int i = 0; i < ${INKS}; i++) {
    vec3 d = c - ink(i, 0);
    float e = dot(d, d);
    if (e < best) { best = e; first = i; }
  }
  vec3 base = ink(first, 0);
  int second = first;
  float share = 0.0;
  for (int i = 0; i < ${INKS}; i++) {
    if (i == first) continue;
    vec3 axis = ink(i, 0) - base;
    float len = dot(axis, axis);
    float t = clamp(dot(c - base, axis) / len, 0.0, 0.5);
    vec3 d = c - (base + axis * t);
    float e = dot(d, d) + len * t * 0.06;
    if (e < best) { best = e; second = i; share = t; }
  }
  return b < share ? second : first;
}

/* 0 = miss, 1 = wing, 2 = body */
int butterfly(vec2 d, float open, float heading) {
  float s = sin(heading), k = cos(heading);
  d = mat2(k, -s, s, k) * d / 10.0;
  if (abs(d.x) < 0.1 && abs(d.y) < 0.5) return 2;
  vec2 w = vec2(abs(d.x) / open, d.y);
  vec2 hi = (w - vec2(0.56, -0.3)) / vec2(0.54, 0.46);
  vec2 lo = (w - vec2(0.4, 0.34)) / vec2(0.36, 0.34);
  return min(dot(hi, hi), dot(lo, lo)) < 1.0 ? 1 : 0;
}

void main() {
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);

  /* Cell size. Every size divides the block it was chosen in, so
     neighbouring resolutions always meet on a shared edge. */
  float block = uCell * 8.0;
  vec2 blockId = floor(p / block);
  float arrive = uIn * 1.9 - 0.75 * (1.0 - blockId.y * block / uRes.y) - 0.15 * hash(blockId);
  float cell = uCell * (arrive < 0.35 ? 8.0 : arrive < 0.6 ? 4.0 : arrive < 0.85 ? 2.0 : 1.0);
  if (arrive >= 0.85) {
    vec2 sub = floor(p / (uCell * 2.0));
    float focus = field((sub + 0.5) * uCell * 2.0) + (hash(sub) - 0.5) * 0.14;
    cell = focus > 0.5 ? 1.0 : focus > 0.2 ? max(1.0, uCell * 0.5) : uCell;
  }
  vec2 id = floor(p / cell);
  vec2 c = (id + 0.5) * cell;
  float b = bayer8(id);

  /* Page dissolves into sky along a slow cloud-shaped edge. */
  /* The top edge is a long, slow dissolve rather than a boundary:
     three octaves so the ragged edge has detail at every size, and
     a ramp that starts below zero, so the first rows carry a pixel
     here and there and the page is well inside the valley before
     the scene is solid. */
  float edge = (noise(c / 190.0 + vec2(uTime * 0.03, 0.0)) * 0.55
              + noise(c / 76.0 - vec2(uTime * 0.045, 0.0)) * 0.3
              + noise(c / 24.0 + vec2(0.0, uTime * 0.06)) * 0.15 - 0.5) * 0.4;
  float cover = smoothstep(-0.16, 0.56, c.y / uRes.y + edge);
  if (min(cover, arrive * 1.5) < b) { frag = vec4(0.0); return; }

  /* Hour, and the rings still changing it. */
  int hour = uHour;
  float ring = 0.0;
  vec2 q = c;
  for (int i = 0; i < ${MAX_WAVES}; i++) {
    if (i >= uWaveCount) break;
    vec2 away = c - uWaves[i].xy;
    float dist = length(away);
    float d = dist - uWaves[i].z;
    if (d + b * 70.0 < 0.0) hour = int(uWaves[i].w);
    float r = exp(-d * d / 2600.0);
    ring = max(ring, r);
    q -= away / max(dist, 1.0) * r * 16.0;
  }

  /* Painting space, 0..1. Textures mirror past their edges. */
  vec2 uv = (q - uScene.xy) / uScene.zw;
  float near = smoothstep(0.68, 1.0, uv.y);

  vec2 landUv = uv - uLook * vec2(0.007, 0.003) * (0.35 + near);
  float lean = field(q + vec2(24, 0)) - field(q - vec2(24, 0));
  landUv.x += near * (sin(uTime * 1.5 + uv.x * 20.0 + uv.y * 8.0) * 0.003 + lean * 0.022);
  float water = smoothstep(0.62, 0.68, uv.x) * smoothstep(0.93, 0.87, uv.x)
              * smoothstep(0.765, 0.78, uv.y) * smoothstep(0.82, 0.805, uv.y);
  landUv.x += water * sin(uv.y * 520.0 - uTime * 2.2) * 0.006;

  vec2 skyUv = uv - uLook * vec2(0.0025, 0.001);
  skyUv.x += sin(uTime * 0.07) * 0.01 + (noise(uv * 5.0 + uTime * 0.06) - 0.5) * 0.012;
  skyUv.y = abs(skyUv.y) * uSkyRatio;

  vec4 land = texture(uLand, landUv);
  bool isLand = land.a > 0.5 || uv.y > 0.62;
  vec3 col = isLand ? land.rgb / max(land.a, 0.5) : texture(uSky, skyUv).rgb;
  int forced = -1;       // an ink chosen outright, skipping the dither
  int forcedHour = hour;

  if (!isLand) {
    vec2 wuv = (q - uWordRect.xy) / uWordRect.zw;
    vec2 off = vec2(-7.0, -9.0) / uWordRect.zw;
    float mark = texture(uWord, wuv).a;
    float shade = texture(uWord, wuv + off).a;
    float body = 1.0 - 0.9 * smoothstep(uWordFade.x, uWordFade.y, q.y);
    if (hour == 2 && col.b > col.r + 0.08) {
      vec2 starId = floor(c / uCell);
      float s = hash(starId + 7.0);
      if (s > 0.9955 && sin(uTime * (1.0 + s * 900.0 - 895.0) + s * 4000.0) > -0.5) forced = 15;
    }
    col = mix(col, ink(4, 0), shade * 0.6 * body);
    if (mark > 0.5 && b < body) { forced = 15; forcedHour = 3; }
  }

  /* Ground darkens under the legal row so its type always reads. */
  float bed = smoothstep(uRes.y - min(uGround * 2.1, uGround * 0.92 + 84.0), uRes.y - uGround * 0.92, c.y);

  for (int i = 0; i < ${FLIES}; i++) {
    vec2 d = c - uFlies[i].xy;
    if (dot(d, d) > 1700.0) continue;
    int hit = butterfly(d, uFlies[i].z, uFlies[i].w);
    if (hit > 0) {
      forced = hit == 2 ? 0 : (i % 3 == 0 ? 11 : i % 3 == 1 ? 14 : 12);
      forcedHour = 0;
    } else if (hour == 2 && b < 0.5 * exp(-dot(d, d) / 260.0)) {
      forced = 14;
      forcedHour = 0;
    }
  }

  if (forced < 0 && b < ring * 0.4) forced = 15;

  int i = forced >= 0 ? forced : dither(col, b);
  vec3 rgb = ink(i, forcedHour);

  /* The bed is laid over the dither rather than mixed into it. Mixed
     in, it was quantised straight back to the palette's darkest ink,
     which is the pines' deep green - the footer read as a lawn. This
     is the near-black the page's buttons are, with the Bayer value
     deciding where it starts, so the edge is still dithered while
     the bed itself is one flat colour. Hardcoded: a shader cannot
     read a CSS token (AGENTS.md). */
  if (b < bed) rgb = vec3(0.063, 0.063, 0.071);

  frag = vec4(rgb, 1.0);
}`;

/* ── Helpers ────────────────────────────────────────────────────── */

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.decoding = 'async';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`DitherFooter: could not load ${src}`));
    img.src = src;
  });
}

function buildProgram(gl: WebGL2RenderingContext): WebGLProgram {
  const program = gl.createProgram()!;
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERT],
    [gl.FRAGMENT_SHADER, FRAG],
  ] as const) {
    const shader = gl.createShader(type)!;
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader) ?? 'shader failed to compile');
    }
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program) ?? 'program failed to link');
  }
  return program;
}

/** Four rows of sixteen: day, dusk, night, and plain paper for the mark. */
function readInks(el: Element): Uint8Array {
  const out = new Uint8Array(INKS * 4 * 4).fill(255);
  const style = getComputedStyle(el);
  HOURS.forEach(({ token }, row) => {
    const hexes = style.getPropertyValue(token).match(/#[0-9a-f]{6}/gi) ?? [];
    hexes.slice(0, INKS).forEach((hex, i) => {
      const n = parseInt(hex.slice(1), 16);
      out.set([n >> 16, (n >> 8) & 255, n & 255], (row * INKS + i) * 4);
    });
  });
  return out;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);

type Scene = {
  turnTo: (hour: number, clientX: number, clientY: number) => void;
  destroy: () => void;
};

/* ── Scene ──────────────────────────────────────────────────────── */

function createScene(
  root: HTMLElement,
  canvas: HTMLCanvasElement,
  bar: HTMLElement,
  word: string,
  land: HTMLImageElement,
  sky: HTMLImageElement,
  still: boolean,
  onLost: () => void
): Scene {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    depth: false,
    powerPreference: 'low-power',
  });
  if (!gl) throw new Error('WebGL2 unavailable');

  const program = buildProgram(gl);
  gl.useProgram(program);

  const quad = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, quad);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const attr = gl.getAttribLocation(program, 'a');
  gl.enableVertexAttribArray(attr);
  gl.vertexAttribPointer(attr, 2, gl.FLOAT, false, 0, 0);

  const locations = new Map<string, WebGLUniformLocation | null>();
  const u = (name: string) => {
    if (!locations.has(name)) locations.set(name, gl.getUniformLocation(program, name));
    return locations.get(name)!;
  };

  const UNIT = { uLand: 0, uSky: 1, uWord: 2, uField: 3, uInks: 4 } as const;
  const textures = (Object.keys(UNIT) as (keyof typeof UNIT)[]).map((name) => {
    const texture = gl.createTexture();
    const wrap = name === 'uLand' || name === 'uSky' ? gl.MIRRORED_REPEAT : gl.CLAMP_TO_EDGE;
    const filter = name === 'uInks' ? gl.NEAREST : gl.LINEAR;
    gl.activeTexture(gl.TEXTURE0 + UNIT[name]);
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.uniform1i(u(name), UNIT[name]);
    return texture;
  });
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

  const upload = (unit: number, source: TexImageSource) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  };
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
  upload(UNIT.uLand, land);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
  upload(UNIT.uSky, sky);
  gl.activeTexture(gl.TEXTURE0 + UNIT.uInks);
  gl.texImage2D(
    gl.TEXTURE_2D, 0, gl.RGBA, INKS, 4, 0, gl.RGBA, gl.UNSIGNED_BYTE, readInks(root)
  );
  gl.uniform1f(u('uSkyRatio'), land.naturalHeight / sky.naturalHeight);

  /* ── State ── */
  let W = 1;
  let H = 1;
  let painting = { x: 0, y: 0, w: 1, h: 1 };
  let field = new Float32Array(1);
  let fieldBytes = new Uint8Array(1);
  let cols = 1;
  let rows = 1;

  const ink2d = document.createElement('canvas');
  const ctx = ink2d.getContext('2d')!;
  let fontSize = 100;
  let baseline = 0;
  let wordTop = 0;
  const letters = [...word].map((char) => ({ char, x: 0, mid: 0, y: 1.35, v: 0 }));
  let wordDirty = true;

  const pointer = { x: 0, y: 0, px: 0, py: 0, inside: false };
  const look = { x: 0, y: 0 };

  const flies = Array.from({ length: FLIES }, (_, i) => ({
    x: 0, y: 0, vx: 0, vy: 0, seed: i * 2.4 + 0.7, placed: false,
  }));
  const flyData = new Float32Array(FLIES * 4);
  const band = { top: 0, bottom: 1 };

  let hour = 0;
  let waves: { x: number; y: number; hour: number; start: number; reach: number; r: number }[] = [];
  const waveData = new Float32Array(MAX_WAVES * 4);

  let time = 0;
  let entered = still ? 1 : 0;
  let started = still;
  let visible = false;
  let frame = 0;
  let last = 0;

  if (still) letters.forEach((l) => (l.y = 0));

  const font = (size: number) => `900 ${size}px ${getComputedStyle(root).fontFamily}`;

  function layout() {
    const rect = root.getBoundingClientRect();
    W = Math.max(1, Math.round(rect.width));
    H = Math.max(1, Math.round(rect.height));
    canvas.width = W;
    canvas.height = H;
    gl!.viewport(0, 0, W, H);

    const ground = bar.offsetHeight;
    // On a phone the row stacks into a tall block, so the ground ends above it.
    const bottom = H - ground * (W < 600 ? 0.86 : 0.55);
    /* Cover, but a narrow screen asks for less height: filling a tall
       phone footer from a 16:9 painting would crop it to a strip of
       hillside with no sky for the mark to stand in. */
    const scale = Math.max(
      W / land.naturalWidth,
      (bottom * (W < 600 ? 0.8 : 0.94)) / land.naturalHeight
    );
    const w = land.naturalWidth * scale;
    const h = land.naturalHeight * scale;

    cols = Math.ceil(W / FIELD_CELL);
    rows = Math.ceil(H / FIELD_CELL);
    field = new Float32Array(cols * rows);
    fieldBytes = new Uint8Array(cols * rows);

    /* Advance widths measured on prefixes, so kerning survives the
       letters being drawn one at a time. */
    const tracking = -0.055;
    ctx.font = font(100);
    const at = letters.map(
      (l, i) =>
        (ctx.measureText(word.slice(0, i + 1)).width - ctx.measureText(l.char).width) / 100 +
        tracking * i
    );
    /* Fitted on the ink, not the advance: at this weight the last
       letter overhangs its advance by a third of an em, which at
       display size is enough to run off the right edge. */
    const whole = ctx.measureText(word);
    const ink = {
      left: -whole.actualBoundingBoxLeft / 100,
      right: whole.actualBoundingBoxRight / 100 + tracking * (word.length - 1),
    };
    const span = ink.right - ink.left;
    fontSize = Math.min((W * (W < 600 ? 0.8 : 0.78)) / span, H * 0.33);
    /* On a wide screen the painting is taller than the footer, and standing
       it on the ground pushed its sky, and the mark in it, off the top. It
       slides down until the whole mark has air above it. */
    const y = Math.max(bottom - h, fontSize * 1.05 + H * 0.13 - h * BASELINE);
    painting = { x: clamp(W / 2 - w * 0.53, W - w, 0), y, w, h };
    baseline = painting.y + painting.h * BASELINE;
    wordTop = Math.floor(baseline - fontSize * 1.05);
    const left = (W - span * fontSize) / 2 - ink.left * fontSize;
    letters.forEach((l, i) => {
      l.x = left + at[i] * fontSize;
      l.mid = l.x + (ctx.measureText(l.char).width / 200) * fontSize;
    });
    ink2d.width = W;
    ink2d.height = Math.ceil(fontSize * 1.35);
    wordDirty = true;

    /* The band they wander in: the painting's sky and upper slopes,
       never the legal row. */
    band.top = painting.y + painting.h * 0.1;
    band.bottom = Math.min(painting.y + painting.h * 0.62, H - ground * 1.5);
    flies.forEach((f, i) => {
      if (f.placed) return;
      f.placed = true;
      f.x = W * (0.12 + 0.76 * ((i * 0.618) % 1));
      f.y = band.top + (band.bottom - band.top) * ((i * 0.37) % 1);
    });

    gl!.uniform2f(u('uRes'), W, H);
    gl!.uniform1f(u('uCell'), W < 600 ? 2 : 4);
    gl!.uniform1f(u('uGround'), ground);
    gl!.uniform4f(u('uScene'), painting.x, painting.y, w, h);
    gl!.uniform4f(u('uWordRect'), 0, wordTop, W, ink2d.height);
    gl!.uniform2f(u('uWordFade'), baseline - fontSize * 0.42, baseline + fontSize * 0.08);
  }

  function drawWord() {
    ctx.clearRect(0, 0, ink2d.width, ink2d.height);
    ctx.font = font(fontSize);
    ctx.textBaseline = 'alphabetic';
    for (const l of letters) ctx.fillText(l.char, l.x, baseline - wordTop + l.y * fontSize);
    upload(UNIT.uWord, ink2d);
    wordDirty = false;
  }

  function stamp(x: number, y: number) {
    const radius = W < 600 ? 80 : 130;
    const reach = Math.ceil(radius / FIELD_CELL);
    const cx = x / FIELD_CELL;
    const cy = y / FIELD_CELL;
    for (let j = Math.max(0, Math.floor(cy) - reach); j <= Math.min(rows - 1, cy + reach); j++) {
      for (let i = Math.max(0, Math.floor(cx) - reach); i <= Math.min(cols - 1, cx + reach); i++) {
        const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) * FIELD_CELL;
        const v = 1 - d / radius;
        if (v > 0) field[j * cols + i] = Math.max(field[j * cols + i], v * v * (3 - 2 * v));
      }
    }
  }

  function stepField(dt: number) {
    const fade = Math.exp(-dt / 0.55);
    for (let i = 0; i < field.length; i++) field[i] *= fade;
    if (pointer.inside) {
      const steps = Math.max(1, Math.ceil(Math.hypot(pointer.x - pointer.px, pointer.y - pointer.py) / 40));
      for (let s = 1; s <= steps; s++) {
        stamp(
          pointer.px + ((pointer.x - pointer.px) * s) / steps,
          pointer.py + ((pointer.y - pointer.py) * s) / steps
        );
      }
      pointer.px = pointer.x;
      pointer.py = pointer.y;
    }
  }

  function stepLetters(dt: number) {
    letters.forEach((l, i) => {
      let target = entered > 0.3 + i * 0.045 ? 0 : 1.35;
      if (target === 0 && pointer.inside) {
        const dx = (pointer.x - l.mid) / (fontSize * 0.5);
        const dy = (pointer.y - (baseline - fontSize * 0.25)) / (fontSize * 0.7);
        target = -0.13 * Math.exp(-dx * dx - dy * dy);
      }
      for (const w of waves) {
        const d = Math.hypot(l.mid - w.x, baseline - w.y) - w.r;
        if (Math.abs(d) < 60) target -= 0.12;
      }
      l.v += ((target - l.y) * 130 - l.v * 15) * dt;
      l.y += l.v * dt;
      if (Math.abs(l.v) > 0.002 || Math.abs(target - l.y) > 0.0005) wordDirty = true;
    });
  }

  function stepFlies(dt: number) {
    flies.forEach((f, i) => {
      const t = time * 0.5 + f.seed * 3;
      const mid = (band.top + band.bottom) / 2;
      let tx = W * (0.5 + 0.42 * Math.sin(t * 0.31 + f.seed));
      let ty = mid + (band.bottom - band.top) * 0.42 * Math.sin(t * 0.47 + f.seed * 2);
      let pull = 0.5;
      /* Only some are curious, and they circle rather than land. */
      if (pointer.inside && i % 2 === 0) {
        const orbit = 46 + i * 9;
        tx = pointer.x + Math.cos(t * 2.2 + i) * orbit;
        ty = pointer.y + Math.sin(t * 2.7 + i) * orbit * 0.7;
        pull = 2.4;
      }
      for (const w of waves) {
        const dx = f.x - w.x;
        const dy = f.y - w.y;
        const d = Math.hypot(dx, dy) || 1;
        if (Math.abs(d - w.r) < 70) {
          f.vx += (dx / d) * 1400 * dt;
          f.vy += (dy / d) * 1400 * dt;
        }
      }
      f.vx += ((tx - f.x) * pull - f.vx * 1.8) * dt;
      f.vy += ((ty - f.y) * pull - f.vy * 1.8 + Math.sin(time * 7 + f.seed) * 60) * dt;
      f.x += f.vx * dt;
      f.y = clamp(f.y + f.vy * dt, band.top - 40, band.bottom + 40);
    });
  }

  function packFlies() {
    flies.forEach((f, i) => {
      const beat = Math.abs(Math.sin(time * (7 + (i % 3)) + f.seed));
      flyData.set(
        // Seven on a phone would hide the wordmark, so four stay off stage.
        [W < 600 && i > 2 ? -999 : f.x, f.y, 0.25 + 0.75 * beat, clamp(f.vx / 220, -0.7, 0.7) + 0.25 * Math.sin(f.seed)],
        i * 4
      );
    });
  }

  function draw() {
    if (wordDirty) drawWord();

    for (let i = 0; i < field.length; i++) fieldBytes[i] = field[i] * 255;
    gl!.activeTexture(gl!.TEXTURE0 + UNIT.uField);
    gl!.texImage2D(
      gl!.TEXTURE_2D, 0, gl!.R8, cols, rows, 0, gl!.RED, gl!.UNSIGNED_BYTE, fieldBytes
    );

    packFlies();
    waves.forEach((w, i) => waveData.set([w.x, w.y, w.r, w.hour], i * 4));
    gl!.uniform1f(u('uTime'), time);
    gl!.uniform1f(u('uIn'), entered);
    gl!.uniform2f(u('uLook'), look.x, look.y);
    gl!.uniform1i(u('uHour'), hour);
    gl!.uniform1i(u('uWaveCount'), waves.length);
    gl!.uniform4fv(u('uWaves[0]'), waveData);
    gl!.uniform4fv(u('uFlies[0]'), flyData);
    gl!.drawArrays(gl!.TRIANGLES, 0, 3);
  }

  function tick(now: number) {
    frame = requestAnimationFrame(tick);
    const dt = Math.min(0.033, (now - last) / 1000 || 0);
    last = now;
    time += dt;

    if (started && entered < 1) entered = Math.min(1, entered + dt / 2);

    waves.forEach((w) => {
      w.r = easeOut(clamp((now - w.start) / 1700, 0, 1)) * w.reach;
    });
    while (waves.length && waves[0].r >= waves[0].reach) hour = waves.shift()!.hour;

    const ease = 1 - Math.exp(-dt * 4);
    look.x += ((pointer.inside ? (pointer.x / W) * 2 - 1 : 0) - look.x) * ease;
    look.y += ((pointer.inside ? (pointer.y / H) * 2 - 1 : 0) - look.y) * ease;

    stepField(dt);
    stepLetters(dt);
    stepFlies(dt);
    draw();
  }

  function sync() {
    cancelAnimationFrame(frame);
    frame = 0;
    if (still) draw();
    else if (visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  }

  /* ── Wiring ── */
  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    pointer.x = e.clientX - rect.left;
    pointer.y = e.clientY - rect.top;
    if (!pointer.inside) {
      pointer.px = pointer.x;
      pointer.py = pointer.y;
      pointer.inside = true;
    }
  };
  const onLeave = () => {
    pointer.inside = false;
  };
  const onUp = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse') onLeave();
  };
  const onContextLost = (e: Event) => {
    e.preventDefault();
    cancelAnimationFrame(frame);
    onLost();
  };

  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      if (entry.intersectionRatio > 0.22) started = true;
      sync();
    },
    { threshold: [0, 0.25] }
  );
  const resizer = new ResizeObserver(() => {
    layout();
    draw();
  });

  layout();
  observer.observe(root);
  resizer.observe(root);
  document.addEventListener('visibilitychange', sync);
  canvas.addEventListener('webglcontextlost', onContextLost);
  if (!still) {
    root.addEventListener('pointermove', onMove);
    root.addEventListener('pointerdown', onMove);
    root.addEventListener('pointerleave', onLeave);
    root.addEventListener('pointercancel', onLeave);
    root.addEventListener('pointerup', onUp);
  }

  return {
    turnTo(next, clientX, clientY) {
      if (still) {
        hour = next;
        draw();
        return;
      }
      const rect = canvas.getBoundingClientRect();
      const x = clientX - rect.left;
      const y = clientY - rect.top;
      /* A fourth ring before the first has finished: settle the oldest. */
      if (waves.length === MAX_WAVES) hour = waves.shift()!.hour;
      waves = [
        ...waves,
        {
          x, y, hour: next, r: 0, start: performance.now(),
          reach: Math.hypot(Math.max(x, W - x), Math.max(y, H - y)) + 140,
        },
      ];
    },
    destroy() {
      cancelAnimationFrame(frame);
      observer.disconnect();
      resizer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      root.removeEventListener('pointermove', onMove);
      root.removeEventListener('pointerdown', onMove);
      root.removeEventListener('pointerleave', onLeave);
      root.removeEventListener('pointercancel', onLeave);
      root.removeEventListener('pointerup', onUp);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(quad);
      gl.deleteProgram(program);
    },
  };
}

/* ── Component ──────────────────────────────────────────────────── */

function BarLink({ link }: { link: FooterLink }) {
  if (link.to) {
    return (
      <Link to={link.to} className="g-dfoot-link">
        {link.label}
      </Link>
    );
  }
  const external = link.href?.startsWith('http');
  return (
    <a
      href={link.href}
      className="g-dfoot-link"
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
    >
      {link.label}
    </a>
  );
}

export function DitherFooter({
  word = 'rewampui',
  legal = `© ${new Date().getFullYear()} RewampUI. MIT licensed. Independently built by Palak.`,
  links = LINKS,
  landSrc = '/images/footer/valley-land.webp',
  skySrc = '/images/footer/valley-sky.webp',
}: DitherFooterProps) {
  const rootRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<Scene | null>(null);
  const hourRef = useRef(0);
  const [hour, setHour] = useState(0);
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const root = rootRef.current;
    const canvas = canvasRef.current;
    const bar = barRef.current;
    if (plain || !root || !canvas || !bar) return undefined;

    let cancelled = false;
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');

    /* The painting is the last thing on the page, so nothing is fetched
       until it is about a screen away. */
    const start = async () => {
      try {
        const [land, sky] = await Promise.all([
          loadImage(landSrc),
          loadImage(skySrc),
          document.fonts.load(`900 100px ${getComputedStyle(root).fontFamily}`, word).catch(() => []),
        ]);
        if (cancelled) return;
        const build = () => {
          sceneRef.current?.destroy();
          sceneRef.current = createScene(
            root, canvas, bar, word, land, sky, motion.matches, () => setPlain(true)
          );
          if (hourRef.current) sceneRef.current.turnTo(hourRef.current, 0, 0);
        };
        build();
        motion.onchange = build;
      } catch (error) {
        console.warn(error);
        if (!cancelled) setPlain(true);
      }
    };

    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        start();
      },
      { rootMargin: '100% 0px' }
    );
    near.observe(root);

    return () => {
      cancelled = true;
      near.disconnect();
      motion.onchange = null;
      sceneRef.current?.destroy();
      sceneRef.current = null;
    };
  }, [landSrc, skySrc, word, plain]);

  const turn = useCallback((x: number, y: number) => {
    const next = (hourRef.current + 1) % HOURS.length;
    hourRef.current = next;
    setHour(next);
    sceneRef.current?.turnTo(next, x, y);
  }, []);

  const onSceneClick = (e: React.MouseEvent<HTMLElement>) => {
    if (plain || (e.target as Element).closest('.g-dfoot-bar')) return;
    turn(e.clientX, e.clientY);
  };

  const onButtonClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    turn(rect.left + rect.width / 2, rect.top + rect.height / 2);
  };

  const { name, Icon } = HOURS[hour];
  const nextName = HOURS[(hour + 1) % HOURS.length].name.toLowerCase();

  return (
    <footer ref={rootRef} className="g-dfoot" onClick={onSceneClick}>
      {plain ? (
        <div className="g-dfoot-plain" aria-hidden="true">
          <img src={skySrc} alt="" />
          <span>{word}</span>
          <img src={landSrc} alt="" />
        </div>
      ) : (
        <canvas ref={canvasRef} className="g-dfoot-canvas" aria-hidden="true" />
      )}

      <div ref={barRef} className="g-dfoot-bar">
        <p className="g-dfoot-legal">{legal}</p>

        <div className="g-dfoot-end">
          <nav className="g-dfoot-links" aria-label="Footer">
            {links.map((link) => (
              <BarLink key={link.label} link={link} />
            ))}
          </nav>

          {!plain && (
            <button
              type="button"
              className="g-dfoot-hour g-spark"
              onClick={onButtonClick}
              aria-label={`Time of day: ${name}. Change to ${nextName}`}
            >
              <Icon size={14} strokeWidth={2.25} aria-hidden="true" />
              <span>{name}</span>
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}

export default DitherFooter;
