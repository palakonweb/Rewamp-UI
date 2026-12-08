import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Zap } from 'lucide-react';

// The reference is a single control caught in two states: a collapsed status
// pill (bolt + current value) and the expanded panel it opens into, where a
// glowing thumb is dragged along a track and an ETA sits at the right end.
// Both states are the same component here - hover, focus or drag expands it,
// leaving it collapses it back.

const MIN = 1;
const MAX = 60;
// Each unit of boost costs ~1.5 minutes, which is where the reference's
// "10 -> ~15m" pairing comes from.
const MINUTES_PER_UNIT = 1.5;

// Matches the kit's shared pill spring so the expand/collapse reads like the
// rest of the library's morphing controls.
const PANEL_SPRING = { type: 'spring', stiffness: 380, damping: 34, mass: 0.8 };

const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

export default function GlowChargeSliderShowcase() {
    const [value, setValue] = useState(10);
    const [open, setOpen] = useState(false);
    const [dragging, setDragging] = useState(false);
    const trackRef = useRef(null);

    const pct = (value - MIN) / (MAX - MIN);
    const eta = Math.max(1, Math.round(value * MINUTES_PER_UNIT));

    const setFromClientX = useCallback((clientX) => {
        const track = trackRef.current;
        if (!track) return;
        const rect = track.getBoundingClientRect();
        const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
        setValue(Math.round(MIN + ratio * (MAX - MIN)));
    }, []);

    // Pointer move/up live on the window so a drag keeps tracking after the
    // cursor leaves the (small) thumb or the panel entirely.
    useEffect(() => {
        if (!dragging) return undefined;
        const onMove = (e) => setFromClientX(e.clientX);
        const onUp = () => setDragging(false);
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointercancel', onUp);
        return () => {
            window.removeEventListener('pointermove', onMove);
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointercancel', onUp);
        };
    }, [dragging, setFromClientX]);

    const onKeyDown = (e) => {
        const step = e.shiftKey ? 5 : 1;
        if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            setValue((v) => clamp(v - step, MIN, MAX));
        } else if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            setValue((v) => clamp(v + step, MIN, MAX));
        } else if (e.key === 'Home') {
            e.preventDefault();
            setValue(MIN);
        } else if (e.key === 'End') {
            e.preventDefault();
            setValue(MAX);
        }
    };

    // The thumb's halo brightens as the boost climbs - it's already visible at
    // the default, so this starts warm rather than from zero.
    const glow = 0.45 + pct * 0.55;

    return (
        <div className="w-full h-full flex items-center justify-center p-6 sm:p-10">
            {/* No device slab behind it - the capsule sits straight on the page. */}
            <motion.div
                layout
                transition={PANEL_SPRING}
                onMouseEnter={() => setOpen(true)}
                onMouseLeave={() => !dragging && setOpen(false)}
                className="relative flex items-center px-[18px] rounded-full bg-black overflow-hidden"
                style={{
                    height: open ? 92 : 48,
                    width: open ? 420 : 300,
                }}
            >
                {open ? (
                    <motion.div
                        key="expanded"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.18, delay: 0.04 }}
                        className="flex w-full items-center gap-3"
                    >
                        {/* Track. Clicking anywhere on it jumps the thumb, which
                            is why the hit area is taller than the 6px rail it
                            draws. */}
                        <div
                            ref={trackRef}
                            role="slider"
                            tabIndex={0}
                            aria-label="Boost level"
                            aria-valuemin={MIN}
                            aria-valuemax={MAX}
                            aria-valuenow={value}
                            aria-valuetext={`${value}, about ${eta} minutes`}
                            onKeyDown={onKeyDown}
                            onPointerDown={(e) => {
                                e.preventDefault();
                                setDragging(true);
                                setFromClientX(e.clientX);
                            }}
                            className="relative flex-1 h-8 flex items-center cursor-pointer touch-none select-none focus:outline-none"
                        >
                            {/* Unfilled rail. */}
                            <div className="absolute inset-x-0 h-[6px] rounded-full bg-white/[0.14]" />
                            {/* Filled portion - brand blue off the theme token
                                rather than a literal hex. */}
                            <div
                                className="absolute left-0 h-[6px] rounded-full"
                                style={{ width: `${pct * 100}%`, background: 'var(--brand)' }}
                            />
                            {/* Bloom behind the thumb. color-mix keeps the glow
                                on the brand token while letting its alpha ride
                                the slider value. */}
                            <div
                                className="absolute pointer-events-none"
                                style={{
                                    left: `${pct * 100}%`,
                                    top: '50%',
                                    transform: 'translate(-50%, -50%)',
                                    width: 150,
                                    height: 150,
                                    background: `radial-gradient(circle, color-mix(in srgb, var(--brand) ${Math.round(
                                        55 * glow
                                    )}%, transparent) 0%, transparent 65%)`,
                                }}
                            />
                            {/* Thumb: a value-bearing capsule, not a dot. It
                                rides the track with a percentage left plus a
                                -50% shift so it stays centered at both ends
                                without per-width math. */}
                            <motion.div
                                animate={{ scale: dragging ? 1.06 : 1 }}
                                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                                className="absolute flex items-center gap-1 pl-1.5 pr-2.5 h-[26px] rounded-full"
                                style={{
                                    left: `${pct * 100}%`,
                                    translateX: '-50%',
                                    background: 'var(--brand)',
                                    boxShadow: `0 0 ${12 + glow * 18}px color-mix(in srgb, var(--brand) ${Math.round(
                                        glow * 100
                                    )}%, transparent), inset 0 1px 0 rgba(255,255,255,0.35)`,
                                }}
                            >
                                <Zap size={13} fill="#ffffff" stroke="none" />
                                <span className="text-[13px] font-semibold text-white tabular-nums leading-none">
                                    {value}
                                </span>
                            </motion.div>
                        </div>

                        <span
                            className="text-[14px] font-semibold tabular-nums whitespace-nowrap"
                            style={{ color: 'var(--brand)' }}
                        >
                            ~{eta} min
                        </span>
                    </motion.div>
                ) : (
                    <motion.div
                        key="collapsed"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ duration: 0.18, delay: 0.04 }}
                        className="flex w-full items-center justify-between gap-3"
                    >
                        <span className="flex items-center gap-2">
                            <Zap size={17} fill="var(--brand)" stroke="none" />
                            <span className="text-[14px] font-semibold text-white/70">Boost</span>
                        </span>
                        <span
                            className="text-[14px] font-semibold tabular-nums"
                            style={{ color: 'var(--brand)' }}
                        >
                            {value}
                        </span>
                    </motion.div>
                )}
            </motion.div>
        </div>
    );
}
