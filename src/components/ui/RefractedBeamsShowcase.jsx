import React, { useEffect, useRef } from 'react';

// Three blues, dark to light, as the r, g, b a canvas gradient needs.
const BLUES = ['29, 86, 207', '74, 119, 214', '118, 151, 221'];
const BEAMS = 15;

const launch = (beam, w, h, anywhere) => {
    beam.length = 140 + Math.random() * 260;
    beam.speed = 5 + Math.random() * 7;
    beam.head = 1.6 + Math.random() * 2;
    beam.angle = Math.PI / 4 + (Math.random() - 0.5) * 0.08;
    beam.light = 0.4 + Math.random() * 0.5;
    beam.color = BLUES[Math.floor(Math.random() * BLUES.length)];
    // Beams fall to the right, so they start as far left as the drop is tall.
    beam.x = Math.random() * (w + h) - h;
    beam.y = anywhere ? Math.random() * h : -40 - Math.random() * 240;
    return beam;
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

export default function RefractedBeamsShowcase() {
    const canvasRef = useRef(null);

    useEffect(() => {
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        let beams = null;
        let w = 0;
        let h = 0;

        return animate(canvas, (width, height, ratio) => {
            w = width;
            h = height;
            ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
            beams ??= Array.from({ length: BEAMS }, () => launch({}, w, h, true));
        }, (dt) => {
            ctx.globalCompositeOperation = 'source-over';
            ctx.fillStyle = '#050508';
            ctx.fillRect(0, 0, w, h);
            // Light adds up where two beams cross.
            ctx.globalCompositeOperation = 'screen';
            for (const beam of beams) {
                beam.x += Math.cos(beam.angle) * beam.speed * dt;
                beam.y += Math.sin(beam.angle) * beam.speed * dt;
                if (beam.y - beam.length > h || beam.x - beam.length > w) launch(beam, w, h);

                ctx.save();
                ctx.translate(beam.x, beam.y);
                ctx.rotate(beam.angle);
                const tail = ctx.createLinearGradient(-beam.length, 0, 0, 0);
                tail.addColorStop(0, `rgba(${beam.color}, 0)`);
                tail.addColorStop(0.75, `rgba(${beam.color}, ${beam.light * 0.35})`);
                tail.addColorStop(1, `rgba(${beam.color}, ${beam.light})`);
                ctx.fillStyle = tail;
                ctx.beginPath();
                ctx.moveTo(-beam.length, -0.5);
                ctx.lineTo(0, -beam.head);
                ctx.lineTo(0, beam.head);
                ctx.lineTo(-beam.length, 0.5);
                ctx.fill();
                const glow = ctx.createRadialGradient(0, 0, 0, 0, 0, beam.head * 6);
                glow.addColorStop(0, `rgba(${beam.color}, ${Math.min(1, beam.light * 1.4)})`);
                glow.addColorStop(0.25, `rgba(${beam.color}, ${beam.light * 0.6})`);
                glow.addColorStop(1, `rgba(${beam.color}, 0)`);
                ctx.fillStyle = glow;
                ctx.beginPath();
                ctx.arc(0, 0, beam.head * 6, 0, Math.PI * 2);
                ctx.fill();
                ctx.restore();
            }
        });
    }, []);

    return (
        <div className="relative h-full w-full overflow-hidden rounded-[24px] bg-[#050508]">
            <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none absolute inset-0 h-full w-full" />
        </div>
    );
}
