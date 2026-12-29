import { useEffect } from 'react';

/* ═══════════════════════════════════════════════════════════════════
   Pixel buttons - the footer's dither, answering a hand.

   Every .g-spark on the page gets a canvas behind its label. On hover
   the valley's inks spread from the point the pointer came in at,
   through an ordered 8x8 Bayer threshold, so the front breaks up into
   pixels; they drain back to wherever it left. A press sends one
   bright ring out from the finger.

     g-spark--rest   keeps a thin drift of pixels along its lower edge
                     at rest, so a primary action wears the effect on a
                     touch screen too
     g-spark--dark   for a pale control with dark type: pale inks

   Attached from outside rather than rendered as a child, because one of
   the buttons is a library component (Pill Hover) that takes no
   children. A canvas draws only while something on it is moving.
   ═══════════════════════════════════════════════════════════════════ */

const CELL = 4; // CSS px per pixel
const FEATHER = 0.55; // how much of the button the breaking front spans

const BAYER = Array.from({ length: 64 }, (_, i) => {
  let x = i % 8;
  let y = i >> 3;
  let v = 0;
  for (let bit = 0; bit < 3; bit++) {
    const a = x & 1;
    const b = y & 1;
    v = v * 4 + (a ^ b) * 2 + b;
    x >>= 1;
    y >>= 1;
  }
  return (v + 0.5) / 64;
});

const hash = (x, y) => {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
};

/* Indices into --g-dither-day. White type sits on the first set and
   near-black type on the second, so each stays on one side of the scale. */
const INK = { light: [0, 4, 4, 2, 4], dark: [13, 14, 15, 9, 14] };

function attach(host, calm) {
  const canvas = document.createElement('canvas');
  canvas.className = 'g-spark-px';
  canvas.setAttribute('aria-hidden', 'true');
  host.appendChild(canvas);
  const ctx = canvas.getContext('2d');

  const pale = host.classList.contains('g-spark--dark');
  const rest = host.classList.contains('g-spark--rest');
  const all = getComputedStyle(host).getPropertyValue('--g-dither-day').match(/#[0-9a-f]{6}/gi) ?? [];
  const inks = INK[pale ? 'dark' : 'light'].map((i) => all[i]);
  const flash = all[pale ? 6 : 15];

  let cols = 0;
  let rows = 0;
  let spread = 0; // 0 at rest, 1 covered
  let on = false;
  let from = { x: 0, y: 0 };
  let ring = null;
  let time = 0;
  let last = 0;
  let frame = 0;

  const draw = () => {
    ctx.clearRect(0, 0, cols, rows);
    const reach = Math.hypot(Math.max(from.x, cols - from.x), Math.max(from.y, rows - from.y)) || 1;
    const front = spread * (1 + FEATHER);
    for (let y = 0; y < rows; y++) {
      const low = Math.max(0, (y + 1.6 - rows * 0.55) / (rows * 0.45));
      for (let x = 0; x < cols; x++) {
        const d = Math.hypot(x + 0.5 - from.x, y + 0.5 - from.y);
        const covered = Math.min(1, Math.max(0, (front - d / reach) / FEATHER));
        const drift = 0.5 + 0.5 * Math.sin(x * 0.33 + y * 0.6 - time * 1.8 + 1.7 * Math.sin(x * 0.12 + time * 0.7));
        const amount = Math.max(covered * (0.62 + 0.34 * drift), rest ? low * low * (0.2 + 0.42 * drift) : 0);
        const b = BAYER[(y & 7) * 8 + (x & 7)];
        if (ring && Math.abs(d - ring.r) < 2.2 && b < ring.power) {
          ctx.fillStyle = flash;
          ctx.fillRect(x, y, 1, 1);
        } else if (b < amount) {
          const pick = drift * 3.2 + hash(x, y) * 1.6;
          ctx.fillStyle = inks[Math.min(inks.length - 1, Math.floor(pick))];
          ctx.fillRect(x, y, 1, 1);
        }
      }
    }
  };

  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    time += dt;
    spread += ((on ? 1 : 0) - spread) * (1 - Math.exp(-dt * (on ? 6.5 : 8)));
    if (!on && spread < 0.01) spread = 0;
    if (ring) {
      ring.age += dt / 0.55;
      ring.r = ring.age * Math.hypot(cols, rows);
      ring.power = 1 - ring.age;
      if (ring.age >= 1) ring = null;
    }
    draw();
    frame = on || spread > 0 || ring ? requestAnimationFrame(tick) : 0;
  };
  const wake = () => {
    if (calm.matches) {
      spread = on ? 1 : 0;
      ring = null;
      draw();
    } else if (!frame) {
      last = performance.now();
      frame = requestAnimationFrame(tick);
    }
  };

  const place = (e) => {
    const box = canvas.getBoundingClientRect();
    // A keyboard focus has no position, so it opens from the middle.
    from = e?.clientX === undefined
      ? { x: cols / 2, y: rows / 2 }
      : { x: (e.clientX - box.left) / CELL, y: (e.clientY - box.top) / CELL };
  };
  const enter = (e) => {
    if (e.pointerType === 'touch') return; // the press is enough
    place(e);
    on = true;
    wake();
  };
  const leave = (e) => {
    if (!on) return;
    place(e);
    on = false;
    wake();
  };
  const focus = () => {
    if (!host.matches(':focus-visible')) return;
    place();
    on = true;
    wake();
  };
  const press = (e) => {
    place(e);
    ring = { r: 0, age: 0, power: 1 };
    wake();
  };

  const measure = () => {
    // Whole cells, a little past the edge: the host clips them, so a pixel
    // is always square whatever the button's width.
    cols = Math.ceil(host.offsetWidth / CELL);
    rows = Math.ceil(host.offsetHeight / CELL);
    canvas.width = cols;
    canvas.height = rows;
    canvas.style.width = `${cols * CELL}px`;
    canvas.style.height = `${rows * CELL}px`;
    draw();
  };
  const size = new ResizeObserver(measure);
  size.observe(host);
  const on_ = [['pointerenter', enter], ['pointerleave', leave], ['pointerdown', press], ['focus', focus], ['blur', leave]];
  on_.forEach(([type, fn]) => host.addEventListener(type, fn));

  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    on_.forEach(([type, fn]) => host.removeEventListener(type, fn));
    canvas.remove();
  };
}

/** Dress every .g-spark inside `ref`, including ones that mount later. */
export function usePixelButtons(ref) {
  useEffect(() => {
    const root = ref.current;
    if (!root) return undefined;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    const live = new Map();
    const scan = () => {
      for (const [host, stop] of live) {
        if (!root.contains(host)) {
          stop();
          live.delete(host);
        }
      }
      root.querySelectorAll('.g-spark').forEach((host) => {
        if (!live.has(host)) live.set(host, attach(host, calm));
      });
    };
    let queued = 0;
    const watch = new MutationObserver((list) => {
      const matters = list.some((m) => [...m.addedNodes, ...m.removedNodes].some(
        (n) => n.nodeType === 1 && (n.matches('.g-spark') || n.querySelector('.g-spark'))
      ));
      if (!matters) return;
      cancelAnimationFrame(queued);
      queued = requestAnimationFrame(scan);
    });
    scan();
    watch.observe(root, { childList: true, subtree: true });
    return () => {
      cancelAnimationFrame(queued);
      watch.disconnect();
      live.forEach((stop) => stop());
    };
  }, [ref]);
}
