"use client";

import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";

/* ------------------------------------------------------------------ */
/*  ReceiptPrinter + PaymentStatusScreen                               */
/*                                                                     */
/*  Press "Print receipt" → a thermal printer feeds a real-looking     */
/*  receipt out of its slot line by line (blue LED blinking), confetti */
/*  pops when it's done (LED steady). The receipt is a physical sheet:  */
/*  cloth-simulated in WebGL, lit, cream thermal paper with grain.     */
/*  Grab it and it bends; pull it DOWN firmly and it tears off at the  */
/*  slot with a serrated edge, flutters away, and the printer prints   */
/*  a DUPLICATE COPY.                                                  */
/*                                                                     */
/*  deps: react, three   (npm i three  +  npm i -D @types/three)       */
/* ------------------------------------------------------------------ */

export type Member = { name: string; paid: boolean };
export type LineItem = { label: string; note?: string; amount: number };

export type Invoice = {
  merchant: string;
  tagline: string;
  address: string;
  invoiceNo: string;
  date: string;
  trip: string;
  items: LineItem[];
  serviceFee?: number;
  members: Member[];
  card: string; // "VISA **** 2122"
  auth: string;
  currency?: string; // ISO code, default USD
};

type ReceiptPrinterProps = {
  invoice?: Invoice;
  /** paper width in px (default 300) */
  paperWidth?: number;
  /** print by itself when scrolled into view instead of waiting for the button */
  autoPrint?: boolean;
  /** start-button label (default "Print receipt") */
  printLabel?: string;
  /** confetti when the original finishes printing (default true) */
  confetti?: boolean;
  /** print a DUPLICATE COPY after the receipt is torn off (default true) */
  printCopyAfterTear?: boolean;
  /** ms per printed "line" step (default 60) */
  lineMs?: number;
  /** Called when the first print begins. */
  onStart?: () => void;
  onPrinted?: (isCopy: boolean) => void;
  onTear?: () => void;
  className?: string;
};

export const DEMO_INVOICE: Invoice = {
  merchant: "REWAMP UI",
  tagline: "COMPONENT LIBRARY",
  address: "THE SUNNY SPOT, BY THE WINDOW",
  invoiceNo: "MEOW-0626",
  date: "01.12.2026  19:50",
  trip: "CAT SUPPLIES 2026",
  items: [
    { label: "SALMON TREATS", note: "6 x FAMILY BAG", amount: 54 },
    { label: "SCRATCHING POST", note: "SOFA STILL PREFERRED", amount: 78 },
    { label: "LASER POINTER", note: "NEVER CAUGHT", amount: 12 },
    { label: "THE BOX IT CAME IN", amount: 0 },
  ],
  serviceFee: 0,
  members: [
    { name: "Mochi", paid: true },
    { name: "Biscuit", paid: true },
    { name: "Luna", paid: false },
  ],
  card: "VISA **** 2122",
  auth: "7F21A0",
  currency: "USD",
};

/* ================================================================== */
/*  1. Receipt artwork (2D canvas → paper texture)                     */
/* ================================================================== */

const PAPER = "#F1F1F1";
const INK = "#1b1b1c";
const MONO = `"SF Mono","SFMono-Regular",ui-monospace,Menlo,Consolas,monospace`;

function money(n: number, cur = "USD") {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: cur, minimumFractionDigits: 2 }).format(n);
}

/** Lays the receipt out top-to-bottom. Returns the content height. */
function layoutReceipt(c: CanvasRenderingContext2D, inv: Invoice, W: number, copy: boolean): number {
  const pad = 16;
  const R = W - pad;
  const cur = inv.currency ?? "USD";
  let y = 0;

  const t = (s: string, x: number, yy: number, o: { size?: number; bold?: boolean; align?: CanvasTextAlign; color?: string } = {}) => {
    c.font = `${o.bold ? 700 : 500} ${o.size ?? 11.5}px ${MONO}`;
    c.textAlign = o.align ?? "left";
    c.textBaseline = "middle";
    c.fillStyle = o.color ?? INK;
    c.fillText(s, x, yy);
  };
  const row = (l: string, r: string, o: { size?: number; bold?: boolean; h?: number } = {}) => {
    y += o.h ?? 17;
    t(l, pad, y, o);
    t(r, R, y, { ...o, align: "right" });
  };
  const dashes = (gap = 12) => {
    y += gap;
    c.save();
    c.strokeStyle = INK;
    c.lineWidth = 1;
    c.setLineDash([4, 3]);
    c.beginPath();
    c.moveTo(pad, y);
    c.lineTo(R, y);
    c.stroke();
    c.restore();
    y += 2;
  };
  const double = () => {
    y += 12;
    c.fillStyle = INK;
    for (let x = pad; x < R; x += 7) {
      c.fillRect(x, y - 1.5, 5, 1.2);
      c.fillRect(x, y + 1.5, 5, 1.2);
    }
    y += 3;
  };
  /** thermal "reverse print" tag — paper-coloured text on solid ink */
  const tag = (s: string, xRight: number, yy: number) => {
    c.font = `700 10.5px ${MONO}`;
    const w = c.measureText(s).width + 8;
    c.fillStyle = INK;
    c.fillRect(xRight - w, yy - 7.5, w, 15);
    t(s, xRight - 4, yy + 0.5, { size: 10.5, bold: true, align: "right", color: PAPER });
  };
  const centre = (s: string, o: { size?: number; bold?: boolean; h?: number } = {}) => {
    y += o.h ?? 16;
    t(s, W / 2, y, { ...o, align: "center" });
  };

  /* --- logo block (corner-bracket frame) --- */
  y = 22;
  const bx0 = W / 2 - 98;
  const bx1 = W / 2 + 98;
  const by0 = y;
  const by1 = y + 64;
  const k = 18;
  c.strokeStyle = INK;
  c.lineWidth = 2.6;
  c.lineCap = "square";
  c.beginPath();
  c.moveTo(bx0, by0 + k); c.lineTo(bx0, by0); c.lineTo(bx0 + k, by0);
  c.moveTo(bx1 - k, by0); c.lineTo(bx1, by0); c.lineTo(bx1, by0 + k);
  c.moveTo(bx1, by1 - k); c.lineTo(bx1, by1); c.lineTo(bx1 - k, by1);
  c.moveTo(bx0 + k, by1); c.lineTo(bx0, by1); c.lineTo(bx0, by1 - k);
  c.stroke();
  // small plane glyph
  c.save();
  c.translate(W / 2, by0 + 13);
  c.fillStyle = INK;
  c.beginPath();
  c.moveTo(-9, 1); c.lineTo(9, -1.5); c.lineTo(10.5, 0); c.lineTo(9, 1.5); c.lineTo(-9, 1.2);
  c.moveTo(-1, 0); c.lineTo(-5, -6); c.lineTo(-3, -6); c.lineTo(3, 0);
  c.moveTo(-1, 0.6); c.lineTo(-5, 6.5); c.lineTo(-3, 6.5); c.lineTo(3, 0.6);
  c.moveTo(-8, 0.5); c.lineTo(-10, -3.5); c.lineTo(-8.6, -3.5); c.lineTo(-6, 0.5);
  c.fill();
  c.restore();
  t(inv.merchant, W / 2, by0 + 35, { size: 22, bold: true, align: "center" });
  t(inv.tagline, W / 2, by0 + 53, { size: 9.5, bold: true, align: "center" });
  y = by1 + 4;
  centre(inv.address, { size: 9.5 });
  centre(copy ? "*** DUPLICATE COPY ***" : "** CUSTOMER RECEIPT **", { size: 10.5, bold: true, h: 18 });

  dashes();
  row("INVOICE", `#${inv.invoiceNo}`);
  row("DATE", inv.date);
  row("ORDER", inv.trip);
  dashes();

  row("ITEM", "AMOUNT", { bold: true });
  y += 3;
  for (const it of inv.items) {
    row(it.label, money(it.amount, cur));
    if (it.note) {
      y += 13;
      t(it.note, pad + 10, y, { size: 9.5, color: "#535353" });
    }
  }
  dashes();

  const subtotal = inv.items.reduce((s, i) => s + i.amount, 0);
  const fee = inv.serviceFee ?? 0;
  const total = subtotal + fee;
  const n = inv.members.length || 1;
  const each = total / n;
  row("SUBTOTAL", money(subtotal, cur));
  row("SERVICE FEE", money(fee, cur));
  double();
  row("TOTAL", money(total, cur), { size: 15.5, bold: true, h: 22 });
  row(`SPLIT ${n} WAYS`, `${money(each, cur)} EA`);
  dashes();

  row("MEMBER", "STATUS", { bold: true });
  y += 3;
  for (const m of inv.members) {
    y += 19;
    const name = m.name.toUpperCase();
    t(name, pad, y);
    const label = m.paid ? "PAID" : "UNPAID";
    c.font = `500 11.5px ${MONO}`;
    const nw = c.measureText(name).width;
    c.font = `700 10.5px ${MONO}`;
    const lw = c.measureText(label).width + 8;
    c.fillStyle = "#6B6B6B";
    for (let x = pad + nw + 6; x < R - lw - 6; x += 5) c.fillRect(x, y + 3, 1.3, 1.3); // dot leaders
    if (m.paid) t(label, R - 4, y, { size: 10.5, bold: true, align: "right" });
    else tag(label, R, y);
  }
  dashes(14);

  const paid = inv.members.filter((m) => m.paid).length;
  const due = (n - paid) * each;
  row(`COLLECTED ${paid}/${n}`, money(paid * each, cur));
  row("BALANCE DUE", money(due, cur), { bold: true });
  y += 19;
  t("STATUS", pad, y);
  if (due > 0) tag("PENDING", R, y);
  else t("SETTLED", R, y, { bold: true, align: "right" });
  dashes(14);

  row("CARD", inv.card);
  row("AUTH CODE", inv.auth);
  dashes();

  centre("THANK YOU FOR USING REWAMP UI", { bold: true, h: 18 });
  centre("HAPPY SHIPPING!", { size: 10.5 });

  /* --- barcode (deterministic from invoice no. + date) --- */
  y += 16;
  const code = `${inv.invoiceNo}${inv.date}`.replace(/\D/g, "").padEnd(24, "7");
  let x = pad + 10;
  let i = 0;
  c.fillStyle = INK;
  while (x < R - 10) {
    const d = +code[i % code.length];
    const bar = 1 + (d % 3);
    const gap = 1 + ((d + i) % 2) + (i % 7 === 0 ? 1 : 0);
    c.fillRect(x, y, bar, 32);
    x += bar + gap;
    i++;
  }
  y += 32;
  centre(code.slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "), { size: 9.5, h: 13 });
  y += 14; // tail

  return Math.ceil(y);
}

function receiptHeight(inv: Invoice, W: number) {
  const m = document.createElement("canvas");
  m.width = W;
  m.height = 4;
  return layoutReceipt(m.getContext("2d")!, inv, W, false) + 6;
}

function paintReceipt(canvas: HTMLCanvasElement, inv: Invoice, W: number, H: number, copy: boolean, scale = 2.5) {
  canvas.width = Math.round(W * scale);
  canvas.height = Math.round(H * scale);
  const c = canvas.getContext("2d")!;
  c.setTransform(scale, 0, 0, scale, 0, 0);

  // paper with serrated bottom (the top gets serrated by the shader once torn)
  const tooth = 7;
  const depth = 4.5;
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(W, 0);
  c.lineTo(W, H - depth);
  for (let x = W; x > 0; x -= tooth) {
    c.lineTo(x - tooth / 2, H);
    c.lineTo(Math.max(0, x - tooth), H - depth);
  }
  c.closePath();
  c.fillStyle = PAPER;
  c.fill();
  c.save();
  c.clip();
  layoutReceipt(c, inv, W, copy);
  c.restore();

  // thermal character: grain, patchy heat-printed ink, faint print-head banding
  const img = c.getImageData(0, 0, canvas.width, canvas.height);
  const d = img.data;
  const rowPx = canvas.width * 4;
  let seed = copy ? 911 : 1337;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let p = 0; p < d.length; p += 4) {
    if (d[p + 3] === 0) continue;
    const lum = d[p] * 0.3 + d[p + 1] * 0.59 + d[p + 2] * 0.11;
    const g = (rnd() - 0.5) * 8;
    let lift = 0;
    if (lum < 120) {
      const band = ((p / rowPx) | 0) % 9 === 0 ? 18 : 0;
      lift = (rnd() < 0.12 ? rnd() * 75 : rnd() * 14) + band;
    }
    d[p] += lift + g;
    d[p + 1] += lift + g;
    d[p + 2] += lift + g * 1.1;
  }
  c.putImageData(img, 0, 0);
}

/* ================================================================== */
/*  2. Paper shader                                                    */
/* ================================================================== */

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vPos;
  void main(){
    vUv = uv;
    vN = normalize(normalMatrix * normal);
    vec4 wp = modelMatrix * vec4(position,1.0);
    vPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  uniform sampler2D map;
  uniform float uSlotY;   // clip line (paper still inside printer)
  uniform float uTorn;    // 1 => serrated top edge
  uniform float uAlpha;
  uniform vec2 uSize;     // paper size in px
  uniform vec3 uBack;
  varying vec2 vUv;
  varying vec3 vN;
  varying vec3 vPos;
  void main(){
    if (vPos.y > uSlotY) discard;
    vec4 t = texture2D(map, vUv);
    if (t.a < 0.5) discard;
    if (uTorn > 0.5) {
      float fromTop = (1.0 - vUv.y) * uSize.y;
      float tri = abs(fract(vUv.x * uSize.x / 7.0) - 0.5) * 2.0;
      if (fromTop < tri * 4.5) discard;
    }
    vec3 n = normalize(vN);
    vec3 base = t.rgb;
    if (!gl_FrontFacing) { n = -n; base = uBack; }

    vec3 L = normalize(vec3(-0.35, 0.55, 0.85));
    float diff = max(dot(n, L), 0.0);
    float shade = 0.74 + 0.30 * diff;
    float spec = pow(max(reflect(-L, n).z, 0.0), 28.0) * 0.07;
    float e = abs(vUv.x - 0.5) * 2.0;
    shade *= 1.0 - 0.07 * smoothstep(0.78, 1.0, e);
    if (uTorn < 0.5) shade *= 1.0 - 0.22 * exp(-(uSlotY - vPos.y) / 22.0);
    gl_FragColor = vec4(base * shade + spec, uAlpha);
  }
`;

/* ================================================================== */
/*  3. Cloth                                                           */
/* ================================================================== */

type Cloth = { dx: number; dy: number; p: Float32Array; o: Float32Array; cons: Float32Array };

function makeCloth(W: number, H: number, cols: number, rows: number, topY: number): Cloth {
  const dx = W / (cols - 1);
  const dy = H / (rows - 1);
  const p = new Float32Array(cols * rows * 3);
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const k = (j * cols + i) * 3;
      p[k] = -W / 2 + i * dx;
      p[k + 1] = topY - j * dy;
      p[k + 2] = 0;
    }
  const list: number[] = [];
  const id = (i: number, j: number) => j * cols + i;
  const add = (a: number, b: number) => list.push(a, b, Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1]));
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      if (i < cols - 1) add(id(i, j), id(i + 1, j)); // structural
      if (j < rows - 1) add(id(i, j), id(i, j + 1));
      if (i < cols - 1 && j < rows - 1) {
        add(id(i, j), id(i + 1, j + 1)); // shear
        add(id(i + 1, j), id(i, j + 1));
      }
      if (i < cols - 2) add(id(i, j), id(i + 2, j)); // bending — paper is stiff
      if (j < rows - 2) add(id(i, j), id(i, j + 2));
    }
  return { dx, dy, p, o: p.slice(), cons: new Float32Array(list) };
}

/* ================================================================== */
/*  3b. Confetti                                                       */
/* ================================================================== */

/* The accent, its tints, and two neutrals that read on any page. */
const CONFETTI_COLORS = ["#007aff", "#007aff", "#4da3ff", "#9cccff", "#8a8a8a", "#d4d4d4"];

function burstConfetti(canvas: HTMLCanvasElement, originY: number) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = canvas.clientWidth;
  const h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  const c = canvas.getContext("2d")!;
  c.setTransform(dpr, 0, 0, dpr, 0, 0);
  type P = { x: number; y: number; vx: number; vy: number; r: number; vr: number; s: number; col: string; shape: number; flip: number; life: number };
  const parts: P[] = [];
  const make = (x: number, y: number, ang: number, spread: number, speed: number, n: number) => {
    for (let i = 0; i < n; i++) {
      const a = ang + (Math.random() - 0.5) * spread;
      const v = speed * (0.55 + Math.random() * 0.6);
      parts.push({
        x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v,
        r: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.35, s: 5 + Math.random() * 5,
        col: CONFETTI_COLORS[(Math.random() * CONFETTI_COLORS.length) | 0],
        shape: Math.floor(Math.random() * 3), flip: Math.random() * Math.PI * 2, life: 0,
      });
    }
  };
  const sy = originY + 40; // canvas extends 40px past the component
  const cx = w / 2;
  make(cx - 150, sy, -Math.PI * 0.8, 0.8, 12, 70); // left cannon
  make(cx + 150, sy, -Math.PI * 0.2, 0.8, 12, 70); // right cannon
  make(cx, sy + 40, -Math.PI / 2, 1.6, 9, 50); // centre pop
  let raf = 0;
  const tick = () => {
    c.clearRect(0, 0, w, h);
    let alive = 0;
    for (const p of parts) {
      p.life++;
      p.vy += 0.3;
      p.vx *= 0.985;
      p.vy *= 0.985;
      p.vx += Math.sin(p.life * 0.08 + p.flip) * 0.06;
      p.x += p.vx;
      p.y += p.vy;
      p.r += p.vr;
      const fade = p.life > 120 ? Math.max(0, 1 - (p.life - 120) / 50) : 1;
      if (fade <= 0 || p.y > h + 20) continue;
      alive++;
      c.save();
      c.globalAlpha = fade;
      c.translate(p.x, p.y);
      c.rotate(p.r);
      c.scale(1, Math.cos(p.life * 0.18 + p.flip)); // tumbling
      c.fillStyle = p.col;
      if (p.shape === 0) c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
      else if (p.shape === 1) c.fillRect(-p.s / 2.4, -p.s / 2.4, p.s / 1.2, p.s / 1.2);
      else {
        c.beginPath();
        c.arc(0, 0, p.s / 2.6, 0, Math.PI * 2);
        c.fill();
      }
      c.restore();
    }
    if (alive) raf = requestAnimationFrame(tick);
    else c.clearRect(0, 0, w, h);
  };
  raf = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(raf);
    c.clearRect(0, 0, w, h);
  };
}

/* ================================================================== */
/*  4. ReceiptPrinter                                                  */
/* ================================================================== */

type Phase = "idle" | "printing" | "done" | "torn";

export function ReceiptPrinter({
  invoice = DEMO_INVOICE,
  paperWidth = 300,
  autoPrint = false,
  printLabel = "Print receipt",
  confetti = true,
  printCopyAfterTear = true,
  lineMs = 60,
  onStart,
  onPrinted,
  onTear,
  className = "",
}: ReceiptPrinterProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const confettiRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<{ print: () => void; feed: () => void }>({ print: () => {}, feed: () => {} });
  const cb = useRef({ onStart, onPrinted, onTear });
  useEffect(() => {
    cb.current = { onStart, onPrinted, onTear };
  });

  const [phase, setPhase] = useState<Phase>("idle");
  const [started, setStarted] = useState(false);

  const W = paperWidth;
  const [H, setH] = useState(0);
  useEffect(() => setH(receiptHeight(invoice, W)), [invoice, W]);

  const SLOT_TOP = 24;
  const SLOT_Y = SLOT_TOP + 46;
  const stageH = SLOT_Y + (H || 700) + 56;

  useEffect(() => {
    if (!H) return;
    const wrap = wrapRef.current!;
    const canvas = canvasRef.current!;
    let disposed = false;

    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    const scene = new THREE.Scene();
    const fov = 30;
    const camera = new THREE.PerspectiveCamera(fov, 1, 1, 6000);
    let vh = 0;
    const resize = () => {
      const vw = wrap.clientWidth;
      vh = stageH;
      renderer.setSize(vw, vh, false);
      canvas.style.width = vw + "px";
      canvas.style.height = vh + "px";
      camera.aspect = vw / vh;
      // 1 world unit == 1 css px on the z=0 plane
      camera.position.set(0, 0, vh / 2 / Math.tan(THREE.MathUtils.degToRad(fov / 2)));
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    const slotWorld = () => vh / 2 - SLOT_Y;

    /* ----- sheets (one in the printer, torn ones flying away) ----- */
    const COLS = 15;
    const ROWS = Math.max(20, Math.round(H / 20));
    type Sheet = {
      cloth: Cloth;
      geo: THREE.PlaneGeometry;
      mat: THREE.ShaderMaterial;
      mesh: THREE.Mesh;
      tex: THREE.CanvasTexture;
      art: HTMLCanvasElement;
      copy: boolean;
      state: "printing" | "attached" | "torn";
      feed: number;
      printStart: number;
      boost: number; // extra return-to-flat strength right after a drag
      fallAt: number; // when a torn sheet was let go
    };
    const sheets: Sheet[] = [];
    let printedOriginal = false;

    const topYOf = (s: Sheet) => slotWorld() + (H - s.feed);

    const newSheet = (copy: boolean): Sheet => {
      const art = document.createElement("canvas");
      paintReceipt(art, invoice, W, H, copy);
      const tex = new THREE.CanvasTexture(art);
      tex.anisotropy = renderer.capabilities.getMaxAnisotropy();
      const geo = new THREE.PlaneGeometry(W, H, COLS - 1, ROWS - 1);
      const mat = new THREE.ShaderMaterial({
        vertexShader: VERT,
        fragmentShader: FRAG,
        side: THREE.DoubleSide,
        transparent: true,
        uniforms: {
          map: { value: tex },
          uSlotY: { value: slotWorld() },
          uTorn: { value: 0 },
          uAlpha: { value: 1 },
          uSize: { value: new THREE.Vector2(W, H) },
          uBack: { value: new THREE.Color("#E9E9E9") },
        },
      });
      const mesh = new THREE.Mesh(geo, mat);
      const s: Sheet = {
        cloth: makeCloth(W, H, COLS, ROWS, slotWorld() + H),
        geo, mat, mesh, tex, art, copy,
        state: "printing", feed: 0, printStart: performance.now(), boost: 0, fallAt: 0,
      };
      scene.add(mesh);
      sheets.push(s);
      return s;
    };
    const dropSheet = (s: Sheet) => {
      scene.remove(s.mesh);
      s.geo.dispose();
      s.mat.dispose();
      s.tex.dispose();
      const i = sheets.indexOf(s);
      if (i >= 0) sheets.splice(i, 1);
    };
    const current = () => sheets.find((s) => s.state !== "torn");

    // repaint once webfonts arrive
    const fontsReady = (document as Document & { fonts?: FontFaceSet }).fonts?.ready;
    fontsReady?.then(() => {
      if (disposed) return;
      sheets.forEach((s) => {
        paintReceipt(s.art, invoice, W, H, s.copy);
        s.tex.needsUpdate = true;
      });
    });

    const print = (copy: boolean) => {
      if (current()) return; // one sheet in the printer at a time
      newSheet(copy);
      setPhase("printing");
    };

    /* ----- tearing ----- */
    let grab: { s: Sheet; idx: number; tx: number; ty: number; tz: number; z0: number; x0: number; y0: number } | null = null;

    const tear = (s: Sheet) => {
      if (s.state !== "attached") return;
      s.state = "torn";
      s.mat.uniforms.uTorn.value = 1;
      s.mat.uniforms.uSlotY.value = 1e6; // no longer clipped by the printer
      s.mesh.position.z = 6; // in front of the next sheet
      // the "snap": small kick on the freshly torn edge
      const { p, o } = s.cloth;
      for (let i = 0; i < COLS; i++) {
        o[i * 3 + 1] = p[i * 3 + 1] + 2.5;
        o[i * 3 + 2] = p[i * 3 + 2] - (Math.random() * 3 + 1);
      }
      if (!grab || grab.s !== s) s.fallAt = performance.now();
      setPhase("torn");
      cb.current.onTear?.();
      if (printCopyAfterTear) window.setTimeout(() => !disposed && print(true), 900);
    };

    api.current = {
      print: () => print(false),
      feed: () => {
        const c = current();
        if (c?.state === "attached") tear(c);
        else if (!c) print(true);
      },
    };

    /* ----- pointer ----- */
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const setRay = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
    };
    const pick = (e: PointerEvent) => {
      setRay(e);
      const hits = ray.intersectObjects(sheets.map((s) => s.mesh), false);
      for (const h of hits) {
        const s = sheets.find((x) => x.mesh === h.object);
        if (!s) continue;
        if (s.state !== "torn" && h.point.y > slotWorld()) continue;
        if (s.mat.uniforms.uAlpha.value < 0.5) continue;
        return { s, h };
      }
      return null;
    };
    const planePoint = (e: PointerEvent, z: number) => {
      setRay(e);
      const out = new THREE.Vector3();
      ray.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0, 0, 1), -z), out);
      return out;
    };

    const onDown = (e: PointerEvent) => {
      const hit = pick(e);
      if (!hit) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      const { s, h } = hit;
      const p = s.cloth.p;
      const local = h.point.clone().sub(s.mesh.position);
      let best = COLS;
      let bd = Infinity;
      for (let k = s.state === "torn" ? 0 : COLS; k < COLS * ROWS; k++) {
        const d = (p[k * 3] - local.x) ** 2 + (p[k * 3 + 1] - local.y) ** 2 + (p[k * 3 + 2] - local.z) ** 2;
        if (d < bd) {
          bd = d;
          best = k;
        }
      }
      grab = { s, idx: best, tx: p[best * 3], ty: p[best * 3 + 1], tz: p[best * 3 + 2], z0: p[best * 3 + 2], x0: e.clientX, y0: e.clientY };
      s.fallAt = 0;
      canvas.style.cursor = "grabbing";
    };
    const onMove = (e: PointerEvent) => {
      if (!grab) {
        canvas.style.cursor = pick(e) ? "grab" : "default";
        return;
      }
      const moved = Math.hypot(e.clientX - grab.x0, e.clientY - grab.y0);
      const lift = Math.min(80, moved * 0.4);
      const s = grab.s;
      const pt = planePoint(e, grab.z0 + lift);
      grab.tx = pt.x - s.mesh.position.x;
      grab.ty = pt.y;
      grab.tz = grab.z0 + lift;
      if (s.state !== "torn") {
        // never let the hand push paper back up into the printer
        grab.ty = Math.min(grab.ty, slotWorld() - 6);
        // tear check: how far below its resting spot is the grabbed point?
        const j = (grab.idx / COLS) | 0;
        const restY = topYOf(s) - j * s.cloth.dy;
        const restX = -W / 2 + (grab.idx % COLS) * s.cloth.dx;
        const pullDown = restY - grab.ty;
        if (s.state === "attached" && (pullDown > 70 || (pullDown > 40 && Math.abs(grab.tx - restX) > 90))) tear(s);
      }
    };
    const onUp = () => {
      if (grab) {
        const s = grab.s;
        if (s.state === "torn") s.fallAt = performance.now();
        else s.boost = 1; // spring back flat quickly
      }
      grab = null;
      canvas.style.cursor = "default";
    };
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
    canvas.addEventListener("lostpointercapture", onUp);

    /* ----- physics ----- */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const GRAV = -0.42;
    const ITER = 12;
    const LINE = 14; // px per feed step

    const stepSheet = (s: Sheet, now: number) => {
      const { p, o, cons, dx, dy } = s.cloth;
      const pinned = s.state !== "torn";
      const ty0 = topYOf(s);
      const slot = slotWorld();
      const mem = 1 + s.boost * 5;

      for (let k = pinned ? COLS : 0; k < COLS * ROWS; k++) {
        const a = k * 3;
        const damp = pinned ? 0.985 : 0.975;
        for (let c = 0; c < 3; c++) {
          const v = (p[a + c] - o[a + c]) * damp;
          o[a + c] = p[a + c];
          p[a + c] += v;
        }
        const i = k % COLS;
        const j = (k / COLS) | 0;
        if (pinned) {
          p[a + 1] += GRAV;
          // shape memory: paper wants to hang flat
          p[a] += (-W / 2 + i * dx - p[a]) * 0.012 * mem;
          p[a + 1] += (ty0 - j * dy - p[a + 1]) * 0.004 * mem;
          p[a + 2] += -p[a + 2] * 0.03 * mem;
        } else {
          // torn: lighter gravity + air flutter
          p[a + 1] += GRAV * 0.55;
          p[a] += Math.sin(now * 0.0021 + j * 0.35) * 0.06;
          p[a + 2] += Math.cos(now * 0.0017 + i * 0.5 + j * 0.2) * 0.12;
        }
      }
      s.boost *= 0.97;

      if (pinned)
        for (let i = 0; i < COLS; i++) {
          const a = i * 3;
          p[a] = o[a] = -W / 2 + i * dx;
          p[a + 1] = o[a + 1] = ty0;
          p[a + 2] = o[a + 2] = 0;
        }

      const nC = cons.length;
      for (let it = 0; it < ITER; it++) {
        for (let c = 0; c < nC; c += 3) {
          const a = cons[c];
          const b = cons[c + 1];
          const rest = cons[c + 2];
          const ax = a * 3;
          const bx = b * 3;
          const ddx = p[bx] - p[ax];
          const ddy = p[bx + 1] - p[ax + 1];
          const ddz = p[bx + 2] - p[ax + 2];
          const dist = Math.sqrt(ddx * ddx + ddy * ddy + ddz * ddz) || 1e-6;
          const wa = pinned && a < COLS ? 0 : 1;
          const wb = pinned && b < COLS ? 0 : 1;
          const ws = wa + wb;
          if (!ws) continue;
          const f = (dist - rest) / dist / ws;
          if (wa) {
            p[ax] += ddx * f;
            p[ax + 1] += ddy * f;
            p[ax + 2] += ddz * f;
          }
          if (wb) {
            p[bx] -= ddx * f;
            p[bx + 1] -= ddy * f;
            p[bx + 2] -= ddz * f;
          }
        }
        if (grab && grab.s === s) {
          const a = grab.idx * 3;
          p[a] += (grab.tx - p[a]) * 0.6;
          p[a + 1] += (grab.ty - p[a + 1]) * 0.6;
          p[a + 2] += (grab.tz - p[a + 2]) * 0.6;
        }
        if (pinned) {
          // "stuck paper" fix: paper that's already out of the slot may not fold
          // back up into it (it used to get clipped and look jammed), and it
          // can't sink through the printer face.
          for (let k = COLS; k < COLS * ROWS; k++) {
            const a = k * 3;
            const j = (k / COLS) | 0;
            if (ty0 - j * dy < slot - 1 && p[a + 1] > slot - 1) {
              p[a + 1] = slot - 1;
              o[a + 1] = Math.max(o[a + 1], p[a + 1] - 0.5);
            }
            if (p[a + 2] < -14) {
              p[a + 2] = -14;
              o[a + 2] = p[a + 2];
            }
          }
        }
      }
    };

    let raf = 0;
    let last = performance.now();
    let acc = 0;
    // Nothing to simulate or draw off screen, or with no paper out.
    let onScreen = true;
    let blank = false;
    const watch = new IntersectionObserver(([en]) => {
      onScreen = en.isIntersecting;
    });
    watch.observe(wrap);
    const frame = (now: number) => {
      if (!onScreen || (!sheets.length && blank)) {
        last = now;
        raf = requestAnimationFrame(frame);
        return;
      }
      blank = !sheets.length;
      const dt = Math.min(64, now - last);
      last = now;

      for (const s of [...sheets]) {
        if (s.state === "printing") {
          if (reduce) s.feed = H;
          else {
            // stepped thermal feed: quick advance, tiny pause, repeat
            const tt = (now - s.printStart) / lineMs;
            const n = Math.floor(tt);
            const fr = Math.min(1, (tt - n) / 0.55);
            s.feed = Math.min(H, (n + fr * fr * (3 - 2 * fr)) * LINE);
          }
          if (s.feed >= H) {
            s.feed = H;
            s.state = "attached";
            setPhase("done");
            cb.current.onPrinted?.(s.copy);
            if (!s.copy && !printedOriginal) {
              printedOriginal = true;
              if (confetti && confettiRef.current && !reduce) burstConfetti(confettiRef.current, SLOT_Y);
            }
          }
        }
        if (s.state === "torn" && s.fallAt) {
          const a = 1 - Math.max(0, (now - s.fallAt - 700) / 700);
          s.mat.uniforms.uAlpha.value = a;
          if (a <= 0) dropSheet(s);
        }
      }

      acc += dt;
      while (acc >= 1000 / 60) {
        for (const s of sheets) stepSheet(s, now);
        acc -= 1000 / 60;
      }

      for (const s of sheets) {
        const pos = s.geo.attributes.position as THREE.BufferAttribute;
        const jit = s.state === "printing" ? Math.sin(now * 0.09) * 0.25 : 0;
        const P = s.cloth.p;
        for (let k = 0; k < COLS * ROWS; k++) pos.setXYZ(k, P[k * 3] + jit, P[k * 3 + 1], P[k * 3 + 2]);
        pos.needsUpdate = true;
        s.geo.computeVertexNormals();
        s.geo.computeBoundingSphere();
        if (s.state !== "torn") s.mat.uniforms.uSlotY.value = slotWorld();
      }

      renderer.render(scene, camera);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    let io: IntersectionObserver | null = null;
    if (autoPrint) {
      io = new IntersectionObserver(
        ([en]) => {
          if (en.isIntersecting && !sheets.length && !printedOriginal) {
            setStarted(true);
            cb.current.onStart?.();
            print(false);
          }
        },
        { threshold: 0.3 },
      );
      io.observe(wrap);
    }

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      io?.disconnect();
      watch.disconnect();
      ro.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("lostpointercapture", onUp);
      [...sheets].forEach(dropSheet);
      renderer.dispose();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invoice, W, H, lineMs, autoPrint, confetti, printCopyAfterTear]);

  return (
    <div ref={wrapRef} className={`rp-wrap ${className}`} style={{ height: stageH }}>
      <style>{CSS}</style>

      <div className={`rp-printer ${phase === "printing" ? "is-printing" : ""}`} style={{ top: SLOT_TOP, width: W + 64 }}>
        <span className={`rp-led rp-led--${phase === "printing" ? "printing" : phase === "idle" ? "idle" : "done"}`} />
      </div>

      {/* Touches scroll the page until there is paper to hold. */}
      <canvas
        ref={canvasRef}
        className="rp-canvas"
        role="img"
        aria-label="Receipt. Drag to bend it, pull down to tear it off."
        style={{ touchAction: phase === "idle" ? "auto" : "none" }}
      />

      {/* Over the canvas, which would otherwise take its clicks. */}
      <div className="rp-face" style={{ top: SLOT_TOP, width: W + 64 }}>
        <button
          type="button"
          className="rp-feed"
          disabled={phase === "printing"}
          onClick={() => {
            if (!started) {
              setStarted(true);
              cb.current.onStart?.();
              api.current.print();
            } else api.current.feed();
          }}
          aria-label={started ? "Tear off and print a copy" : printLabel}
        >
          FEED
        </button>
      </div>
      <div className="rp-slot" style={{ top: SLOT_Y - 12, width: W + 22 }} />

      <div className={`rp-start ${started ? "is-gone" : ""}`} style={{ top: SLOT_TOP + 92 + 32 }}>
        <button
          type="button"
          className="rp-start-btn"
          disabled={started}
          onClick={() => {
            setStarted(true);
            cb.current.onStart?.();
            api.current.print();
          }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
            <path d="M4.5 6V2.5h7V6M4.5 11.5H3a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v3.5a1 1 0 0 1-1 1h-1.5" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
            <path d="M4.5 9.5h7v4h-7z" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
          </svg>
          {printLabel}
        </button>
        <span className="rp-start-hint">Your order receipt is ready</span>
      </div>

      <div className={`rp-hint ${phase === "done" ? "is-on" : ""}`} style={{ top: SLOT_Y + H + 16 }}>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden>
          <path d="M6 2v8m0 0-3-3m3 3 3-3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        Pull down to tear off
      </div>

      <canvas ref={confettiRef} className="rp-confetti" aria-hidden />
    </div>
  );
}

/* ================================================================== */
/*  5. The full screen                                                 */
/* ================================================================== */

export default function PaymentStatusScreen({
  invoice = DEMO_INVOICE,
  onBack,
  onShare,
  onPay,
  onRemind,
  onDownload,
}: {
  invoice?: Invoice;
  onBack?: () => void;
  onShare?: () => void;
  onPay?: () => void;
  onRemind?: () => void;
  onDownload?: () => void;
}) {
  const [toast, setToast] = useState<string | null>(null);
  const [printed, setPrinted] = useState(false);
  const say = (m: string) => {
    setToast(m);
    window.setTimeout(() => setToast(null), 1800);
  };

  return (
    <div className="ps-screen">
      <style>{CSS}</style>
      <header className="ps-head">
        <button type="button" className="ps-icon" onClick={onBack} aria-label="Back">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M16 10H4m0 0 5-5M4 10l5 5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
        <h1>Payment Status</h1>
        <button type="button" className="ps-icon" onClick={onShare} aria-label="Share">
          <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
            <path d="M8 4H5a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2-2v-3" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
            <path d="M11 3h6v6M17 3l-7.5 7.5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </button>
      </header>

      <ReceiptPrinter
        invoice={invoice}
        onPrinted={(copy) => {
          setPrinted(true);
          if (copy) say("Duplicate copy printed");
        }}
        onTear={() => say("Receipt torn off — printing a copy…")}
      />

      <div className={`ps-actions ${printed ? "is-on" : ""}`}>
        <button type="button" className="ps-ghost ps-dark" onClick={() => (onRemind ? onRemind() : say("Reminder sent to unpaid cats"))}>
          Send reminder
        </button>
        <button type="button" className="ps-ghost" onClick={() => (onDownload ? onDownload() : say("Downloading invoice…"))}>
          Download Invoice
        </button>
      </div>

      <div className="ps-method">
        <span>Payment Method</span>
        <span className="ps-card">
          {invoice.card.replace("****", "Ending")}
          <i />
        </span>
      </div>
      <button type="button" className="ps-pay" onClick={onPay}>
        Pay Now
      </button>

      <div className={`ps-toast ${toast ? "is-on" : ""}`} role="status">
        {toast}
      </div>
    </div>
  );
}

/* ================================================================== */
/*  styles                                                             */
/* ================================================================== */

const CSS = `
.rp-wrap{position:relative; width:100%; overflow:visible; user-select:none; -webkit-user-select:none}
.rp-canvas{position:absolute; inset:0; z-index:2; display:block;
  filter:drop-shadow(0 14px 18px rgba(0,0,0,.10)) drop-shadow(0 2px 3px rgba(0,0,0,.06))}
.rp-printer{position:absolute; left:50%; transform:translateX(-50%); height:92px; z-index:1; border-radius:12px;
  background:linear-gradient(180deg,#3a3a3c 0%,#262628 55%,#1d1d1f 100%);
  box-shadow:0 1px 0 rgba(255,255,255,.12) inset, 0 -1px 0 rgba(0,0,0,.6) inset, 0 12px 26px rgba(0,0,0,.25)}
.rp-printer.is-printing{animation:rp-hum .09s linear infinite}
.rp-led{position:absolute; right:16px; top:12px; width:6px; height:6px; border-radius:50%; background:#4a4a4a}
.rp-led--printing{background:var(--component-accent,#4da3ff); box-shadow:0 0 8px var(--component-accent,#4da3ff); animation:rp-blink .5s steps(2) infinite}
.rp-led--done{background:var(--component-accent,#4da3ff); box-shadow:0 0 8px var(--component-accent,#4da3ff)}
.rp-face{position:absolute; left:50%; transform:translateX(-50%); height:0; z-index:4}
.rp-feed{all:unset; cursor:pointer; position:absolute; left:16px; top:9px; font:600 8px/1 ui-monospace,Menlo,monospace;
  letter-spacing:.12em; color:#b4b4b4; padding:3px 6px; border-radius:4px; background:#1a1a1c; box-shadow:0 1px 0 rgba(255,255,255,.08) inset}
.rp-feed::after{content:""; position:absolute; inset:-9px -12px}
.rp-feed:hover{color:#fff}
.rp-feed:disabled{cursor:default; opacity:.5}
.rp-feed:focus-visible{outline:2px solid var(--component-accent,#4da3ff); outline-offset:2px}
.rp-slot{position:absolute; left:50%; transform:translateX(-50%); height:14px; z-index:3; border-radius:7px;
  background:linear-gradient(180deg,#000 0%,#0b0b0c 60%,#2a2a2c 100%); box-shadow:0 1px 0 rgba(255,255,255,.1), 0 -1px 0 rgba(0,0,0,.5)}
.rp-confetti{position:absolute; left:-40px; top:-40px; width:calc(100% + 80px); height:calc(100% + 80px); z-index:6; pointer-events:none}
.rp-start{position:absolute; left:0; right:0; z-index:5; display:flex; flex-direction:column; align-items:center; gap:10px;
  transition:opacity .3s ease, transform .35s cubic-bezier(.3,.7,.2,1)}
.rp-start.is-gone{opacity:0; transform:translateY(12px); pointer-events:none}
.rp-start-btn{all:unset; box-sizing:border-box; cursor:pointer; display:inline-flex; align-items:center; gap:8px; height:44px; padding:0 22px;
  border-radius:999px; font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#fff;
  background:var(--component-accent-fill,#0071eb); box-shadow:0 8px 20px -6px color-mix(in srgb,var(--component-accent-fill,#0071eb) 55%,transparent), 0 1px 0 rgba(255,255,255,.25) inset;
  transition:transform .15s ease, box-shadow .2s ease}
.rp-start-btn:hover{filter:brightness(1.08)}
.rp-start-btn:active{transform:scale(.97)}
.rp-start-btn:focus-visible{outline:2px solid var(--component-accent,#007aff); outline-offset:3px}
.rp-start-hint{font:400 12.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#808080}
.rp-hint{position:absolute; left:0; right:0; z-index:1; display:flex; justify-content:center; align-items:center; gap:5px;
  font:500 11.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#808080; opacity:0; transform:translateY(-4px);
  transition:opacity .4s ease .3s, transform .4s ease .3s; pointer-events:none}
.rp-hint.is-on{opacity:1; transform:none}
.rp-hint svg{animation:rp-nudge 1.4s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){.rp-printer.is-printing,.rp-hint svg,.rp-led--printing{animation:none}}
@keyframes rp-nudge{50%{transform:translateY(3px)}}
@keyframes rp-blink{50%{opacity:.25}}
@keyframes rp-hum{0%{transform:translate(-50%,0)}50%{transform:translate(calc(-50% + .4px),.3px)}100%{transform:translate(-50%,0)}}

.ps-screen{position:relative; max-width:402px; margin:0 auto; min-height:100vh; background:#fff; overflow-x:hidden;
  font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif; color:#111; -webkit-font-smoothing:antialiased; padding-bottom:28px}
.ps-head{display:flex; align-items:center; justify-content:space-between; padding:14px 22px 6px; position:relative; z-index:7; background:#fff}
.ps-head h1{margin:0; font-size:20px; font-weight:700; text-decoration:underline; text-underline-offset:4px; text-decoration-thickness:1.5px}
.ps-icon{all:unset; cursor:pointer; width:28px; height:28px; display:grid; place-items:center; color:#222; border-radius:8px}
.ps-icon:hover{background:#f2f2f2}
.ps-actions{display:flex; justify-content:center; gap:10px; margin:0 0 18px; opacity:0; transform:translateY(6px); pointer-events:none;
  transition:opacity .35s ease, transform .35s ease}
.ps-actions.is-on{opacity:1; transform:none; pointer-events:auto}
.ps-ghost{all:unset; cursor:pointer; height:34px; padding:0 16px; border-radius:999px; font-size:13px; font-weight:500; color:#111;
  background:#fff; box-shadow:0 0 0 1px #e4e4e4 inset, 0 2px 8px rgba(0,0,0,.05); transition:transform .15s ease}
.ps-ghost:active{transform:scale(.97)}
.ps-dark{background:#171717; color:#fff; box-shadow:0 4px 12px rgba(0,0,0,.2)}
.ps-method{display:flex; justify-content:space-between; align-items:center; padding:0 18px; font-size:13.5px; color:#8a8a8a}
.ps-card{display:inline-flex; align-items:center; gap:8px}
.ps-card i{width:30px; height:18px; border-radius:3px; background:linear-gradient(135deg,#111,#2b2b2b)}
.ps-pay{all:unset; box-sizing:border-box; cursor:pointer; display:block; width:calc(100% - 80px); margin:24px auto 0; height:48px;
  border-radius:8px; text-align:center; line-height:48px; font-size:17px; font-weight:500; color:#fff;
  background:var(--component-accent-fill,#0071eb); box-shadow:0 8px 20px -6px color-mix(in srgb,var(--component-accent-fill,#0071eb) 55%,transparent), 0 1px 0 rgba(255,255,255,.25) inset; transition:transform .15s ease, box-shadow .2s ease}
.ps-pay:hover{filter:brightness(1.08)}
.ps-pay:active{transform:scale(.98)}
.ps-toast{position:fixed; left:50%; bottom:28px; transform:translate(-50%,10px); opacity:0; pointer-events:none; z-index:20;
  background:#232323; color:#fff; font-size:12.5px; padding:8px 14px; border-radius:999px; transition:all .25s ease}
.ps-toast.is-on{opacity:1; transform:translate(-50%,0)}
`;
