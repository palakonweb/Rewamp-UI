import React, { useEffect, useRef } from 'react';

const ROWS = 40;
const SPACING = 18;
const FIELD = 300; // how strong the perspective is

/* Runs `draw(dt, now)` while the canvas is on screen. Keeps it sharp on dense
   displays, follows its box, and paints one still frame for anyone who has
   asked for less motion. `dt` is 1 at 60fps, so speed is the same at 120. */
function animate(canvas, resize, draw) {
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let last = 0;
    let seen = false;
    const tick = (now) => {
        const dt = last ? Math.min(3, (now - last) / 16.67) : 1;
        last = now;
        draw(dt, now);
        frame = seen && !calm.matches ? requestAnimationFrame(tick) : 0;
    };
    const wake = () => {
        cancelAnimationFrame(frame);
        last = 0;
        frame = requestAnimationFrame(tick);
    };
    const size = new ResizeObserver(() => {
        const ratio = Math.min(2, window.devicePixelRatio || 1);
        const w = canvas.clientWidth;
        const h = canvas.clientHeight;
        if (!w || !h) return;
        canvas.width = Math.round(w * ratio);
        canvas.height = Math.round(h * ratio);
        resize(w, h, ratio);
        wake();
    });
    const sight = new IntersectionObserver(([entry]) => {
        seen = entry.isIntersecting;
        if (seen) wake();
    });
    size.observe(canvas);
    sight.observe(canvas);
    calm.addEventListener('change', wake);
    return () => {
        cancelAnimationFrame(frame);
        size.disconnect();
        sight.disconnect();
        calm.removeEventListener('change', wake);
    };
}

export default function ParticleWaveShowcase() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let w = 0;
        let h = 0;
        let columns = 80;
        let time = 0;

        return animate(canvas, (width, height, ratio) => {
            w = width;
            h = height;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            // The far rows are drawn at under half size: enough columns that
            // even they run past both edges.
            columns = Math.min(170, Math.max(60, Math.ceil(w / (SPACING * 0.35))));
        }, (dt) => {
            time += 0.03 * dt;
            ctx.fillStyle = '#050508';
            ctx.fillRect(0, 0, w, h);
            const tilt = Math.max(0.5, h / 900);
            // Back to front, so near dots land on top.
            for (let j = ROWS - 1; j >= 0; j--) {
                const z = (j - ROWS / 2) * SPACING;
                const near = FIELD / (FIELD + z + 200);
                if (near <= 0) continue;
                ctx.fillStyle = `rgba(${29 + near * 40}, ${86 + near * 40}, ${207 + near * 30}, ${Math.min(1, near)})`;
                ctx.beginPath();
                for (let i = 0; i < columns; i++) {
                    const x = w / 2 + (i - columns / 2) * SPACING * near;
                    if (x < -4 || x > w + 4) continue;
                    const lift = Math.sin(i * 0.2 + time) * 30 + Math.cos(j * 0.2 + time) * 30;
                    const y = h / 2 + 40 + lift * near - z * tilt;
                    const r = near * 1.9;
                    ctx.moveTo(x + r, y);
                    ctx.arc(x, y, r, 0, Math.PI * 2);
                }
                ctx.fill();
            }
        });
    }, []);

    return (
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#050508]">
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        </div>
    );
}
