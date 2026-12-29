import React, { useEffect, useRef } from 'react';

const STARS = 480;
const SPEED = 9;
const DEPTH = 1200;

const place = (star, z) => {
    star.x = (Math.random() - 0.5) * 2.4;
    star.y = (Math.random() - 0.5) * 2.4;
    star.z = star.pz = z;
    return star;
};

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

export default function HyperspeedWarpShowcase() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        const stars = Array.from({ length: STARS }, () => place({}, 1 + Math.random() * DEPTH));
        let w = 0;
        let h = 0;

        return animate(canvas, (width, height, ratio) => {
            w = width;
            h = height;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            ctx.lineCap = 'round';
            ctx.fillStyle = '#000';
            ctx.fillRect(0, 0, w, h);
        }, (dt) => {
            // Painting over the last frame at 40% rather than clearing it is
            // what leaves the tail behind every star.
            ctx.fillStyle = 'rgba(0, 0, 0, 0.4)';
            ctx.fillRect(0, 0, w, h);
            const cx = w / 2;
            const cy = h / 2;
            const reach = Math.max(w, h) * 180;
            for (const star of stars) {
                star.z -= SPEED * dt;
                const x = cx + (star.x / star.z) * reach / 2;
                const y = cy + (star.y / star.z) * reach / 2;
                if (star.z < 1 || x < -80 || x > w + 80 || y < -80 || y > h + 80) {
                    place(star, DEPTH * (0.7 + Math.random() * 0.3));
                    continue;
                }
                const near = 1 - star.z / DEPTH;
                ctx.strokeStyle = `rgba(255, 255, 255, ${0.15 + near * 0.85})`;
                ctx.lineWidth = 0.4 + near * 2.2;
                ctx.beginPath();
                ctx.moveTo(cx + (star.x / star.pz) * reach / 2, cy + (star.y / star.pz) * reach / 2);
                ctx.lineTo(x, y);
                ctx.stroke();
                star.pz = star.z + SPEED * 2;
            }
        });
    }, []);

    return (
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-black">
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        </div>
    );
}
