import { useEffect, useRef } from 'react';
import './PixelSnow.css';

/**
 * Real snow, on one canvas.
 *
 * - Three depths: fine dust at the back, soft flakes in the middle, and a
 *   few turning six-armed crystals and out-of-focus flakes up close. Near
 *   flakes are bigger, brighter and faster, which is where the depth is.
 * - Wind that gusts, and a cursor that stirs the air it moves through.
 * - Flakes settle: they land on a drift that builds along the bottom,
 *   slumps where it gets steep, and stops growing at a set depth.
 * - Every flake is a sprite painted once, so a frame is only drawImage
 *   calls. It stops when scrolled out of view, and with
 *   prefers-reduced-motion it paints a single still frame.
 */

const TAU = Math.PI * 2;
/** Width of one column of the settled drift, in CSS px. */
const COLUMN = 4;

function makeCanvas(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  return c;
}

/** A feathered dot. `core` is how much of the radius stays solid. */
function softSprite(color, core) {
  const c = makeCanvas(64);
  const g = c.getContext('2d');
  const fade = g.createRadialGradient(32, 32, 32 * core, 32, 32, 32);
  fade.addColorStop(0, 'rgba(0,0,0,1)');
  fade.addColorStop(0.5, 'rgba(0,0,0,0.35)');
  fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, 64, 64);
  // Tint what was drawn, so any CSS colour works.
  g.globalCompositeOperation = 'source-in';
  g.fillStyle = color;
  g.fillRect(0, 0, 64, 64);
  return c;
}

/** A six-armed crystal with two pairs of branches on each arm. */
function crystalSprite(color) {
  const c = makeCanvas(96);
  const g = c.getContext('2d');
  g.translate(48, 48);
  g.strokeStyle = color;
  g.lineCap = 'round';
  for (let arm = 0; arm < 6; arm++) {
    g.lineWidth = 3.4;
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(0, -40);
    g.stroke();
    g.lineWidth = 2.6;
    for (const [at, reach] of [[17, 9], [28, 11]]) {
      g.beginPath();
      g.moveTo(-reach, -at - reach * 0.8);
      g.lineTo(0, -at);
      g.lineTo(reach, -at - reach * 0.8);
      g.stroke();
    }
    g.rotate(TAU / 6);
  }
  return c;
}

export default function PixelSnow({
  color = '#ffffff',
  density = 0.5,
  speed = 1,
  wind = 0.4,
  interactive = true,
  settle = true,
  className = '',
}) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return undefined;

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const soft = softSprite(color, 0.12);
    const blurred = softSprite(color, 0);
    const crystal = crystalSprite(color);

    let width = 0;
    let height = 0;
    let flakes = [];
    let drift = new Float32Array(0);
    let sky = null;
    let raf = 0;
    let last = 0;
    let clock = Math.random() * 100;
    let visible = true;
    const pointer = { x: -1e4, y: -1e4, vx: 0, vy: 0 };

    const makeFlake = (anywhere) => {
      const z = Math.random() ** 1.7; // most of them far away
      const roll = Math.random();
      const kind = z > 0.55 && roll < 0.42 ? 'crystal' : roll > 0.955 ? 'blurred' : 'soft';
      const size =
        kind === 'crystal' ? 11 + z * 10 : kind === 'blurred' ? 22 + Math.random() * 20 : 2.6 + z * 7.5;
      return {
        kind,
        z,
        size,
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -size,
        fall: (26 + z * 62) * (0.85 + Math.random() * 0.3),
        alpha: kind === 'blurred' ? 0.13 + Math.random() * 0.12 : 0.35 + z * 0.6,
        phase: Math.random() * TAU,
        sway: 0.5 + Math.random() * 1.1,
        reach: 6 + z * 18,
        angle: Math.random() * TAU,
        spin: (Math.random() - 0.5) * 1.3,
        vx: 0,
        vy: 0,
      };
    };

    const ceiling = () => Math.min(46, height * 0.1);

    const resize = () => {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      width = w;
      height = h;

      sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#070B16');
      sky.addColorStop(0.55, '#101A30');
      sky.addColorStop(1, '#22314F');

      const count = Math.round(Math.max(60, Math.min(900, ((w * h) / 820) * density * 1.5)));
      flakes = Array.from({ length: count }, () => makeFlake(true));

      // A little has fallen already, in long uneven swells.
      const offset = Math.random() * 100;
      drift = Float32Array.from({ length: Math.ceil(w / COLUMN) + 1 }, (_, i) => {
        const x = i * COLUMN + offset;
        return ceiling() * (0.42 + 0.16 * Math.sin(x * 0.008) + 0.08 * Math.sin(x * 0.021 + 2));
      });
      if (!raf) draw(0);
    };

    const land = (f) => {
      const at = Math.round(f.x / COLUMN);
      const spread = Math.max(2, Math.round(f.size / COLUMN) + 1);
      const top = ceiling();
      for (let i = -spread; i <= spread; i++) {
        const c = at + i;
        if (c < 0 || c >= drift.length) continue;
        const room = Math.max(0, 1 - drift[c] / top);
        drift[c] += f.size * 0.035 * (1 - Math.abs(i) / (spread + 1)) * room;
      }
    };

    /** Steep snow slides: each column eases toward its neighbours. */
    const slump = () => {
      for (let i = 1; i < drift.length - 1; i++) {
        const mean = (drift[i - 1] + drift[i + 1]) / 2;
        drift[i] += (mean - drift[i]) * 0.02;
      }
    };

    const draw = (dt) => {
      ctx.globalAlpha = 1;
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, width, height);

      // Gusts: two slow waves over the steady wind.
      const gust = (wind + Math.sin(clock * 0.37) * 0.35 + Math.sin(clock * 0.13 + 1) * 0.25) * 34;
      const damp = Math.exp(-3.4 * dt);

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];

        if (interactive) {
          const dx = f.x - pointer.x;
          const dy = f.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 130 * 130) {
            // Carried along with the hand, and pushed a little aside.
            const near = 1 - Math.sqrt(d2) / 130;
            f.vx += (pointer.vx * 0.32 + dx * 1.6) * near * dt * 6;
            f.vy += (pointer.vy * 0.32 + dy * 1.6) * near * dt * 6;
          }
        }
        f.vx *= damp;
        f.vy *= damp;
        f.phase += f.sway * dt;
        f.angle += f.spin * dt;
        f.x += (gust * (0.3 + f.z) * speed + Math.cos(f.phase) * f.reach + f.vx) * dt;
        f.y += (f.fall * speed + f.vy) * dt;

        const column = Math.max(0, Math.min(drift.length - 1, Math.round(f.x / COLUMN)));
        const ground = settle ? height - drift[column] : height + f.size;
        if (f.y > ground) {
          if (settle && f.kind !== 'blurred') land(f);
          flakes[i] = makeFlake(false);
          continue;
        }
        if (f.y < -f.size * 3) f.y = -f.size;
        if (f.x > width + f.size) f.x = -f.size;
        else if (f.x < -f.size) f.x = width + f.size;

        ctx.globalAlpha = f.alpha;
        if (f.kind === 'crystal') {
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);
          ctx.drawImage(crystal, -f.size / 2, -f.size / 2, f.size, f.size);
          ctx.restore();
        } else {
          ctx.drawImage(f.kind === 'soft' ? soft : blurred, f.x - f.size / 2, f.y - f.size / 2, f.size, f.size);
        }
      }

      if (settle) {
        slump();
        ctx.fillStyle = color;
        const trace = (rise) => {
          ctx.beginPath();
          ctx.moveTo(0, height);
          for (let i = 0; i < drift.length; i++) ctx.lineTo(i * COLUMN, height - drift[i] - rise);
          ctx.lineTo(width, height);
          ctx.fill();
        };
        // A soft lip over the solid drift, so the edge is powder, not a line.
        ctx.globalAlpha = 0.25;
        trace(2.5);
        ctx.globalAlpha = 0.92;
        trace(0);
      }
      ctx.globalAlpha = 1;
      pointer.vx *= damp;
      pointer.vy *= damp;
    };

    const frame = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0);
      last = now;
      clock += dt;
      draw(dt);
      raf = requestAnimationFrame(frame);
    };
    const start = () => {
      if (raf || still || !visible) return;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    // On the window, not the canvas: a background usually has content over it.
    let lastMove = 0;
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect();
      const x = e.clientX - r.left;
      const y = e.clientY - r.top;
      const gap = Math.max(8, e.timeStamp - lastMove) / 1000;
      if (gap < 0.15) {
        const clamp = (v) => Math.max(-900, Math.min(900, v));
        pointer.vx = clamp((x - pointer.x) / gap);
        pointer.vy = clamp((y - pointer.y) / gap);
      }
      lastMove = e.timeStamp;
      pointer.x = x;
      pointer.y = y;
    };
    const onLeave = () => {
      pointer.x = pointer.y = -1e4;
    };

    resize();
    const sized = new ResizeObserver(resize);
    sized.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) start();
      else stop();
    });
    seen.observe(canvas);
    if (interactive && !still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    start();

    return () => {
      stop();
      sized.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
    };
  }, [color, density, speed, wind, interactive, settle]);

  return (
    <div className={`pixel-snow-container ${className}`} aria-hidden="true">
      <canvas ref={canvasRef} />
    </div>
  );
}
