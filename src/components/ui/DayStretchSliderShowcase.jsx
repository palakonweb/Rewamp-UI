import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
    AnimatePresence,
    motion,
    animate,
    useMotionValue,
    useMotionValueEvent,
} from 'framer-motion';

// A track that is its own thumb: the dark fill is grabbed and stretched, and
// the number it carries rolls over as the fill passes each step. Released, the
// fill springs to the snapped width.
const SPRING = { type: 'spring', stiffness: 420, damping: 34, mass: 0.8 };

function DayStretchSlider({
    min = 1,
    max = 7,
    value: controlled,
    defaultValue = 2,
    onChange,
    width = 360,
    height = 60,
    unit = (n) => (n === 1 ? 'day' : 'days'),
}) {
    const [inner, setInner] = useState(defaultValue);
    const value = controlled ?? inner;

    const trackRef = useRef(null);
    const [dragging, setDragging] = useState(false);
    const [direction, setDirection] = useState(1);

    // Fill geometry: the smallest fill still has to fit the "N days" label and
    // the grip, so it floors at a multiple of the control's height.
    const minFill = Math.round(height * 2.55);
    const maxFill = width;
    const widthFor = useCallback(
        (v) => minFill + ((v - min) / (max - min)) * (maxFill - minFill),
        [min, max, minFill, maxFill]
    );

    const fillWidth = useMotionValue(widthFor(value));

    // Keep the fill in sync when the value changes from outside, and let it
    // spring to the snapped width on release.
    useEffect(() => {
        if (!dragging) animate(fillWidth, widthFor(value), SPRING);
    }, [value, dragging, widthFor, fillWidth]);

    const commit = useCallback(
        (next) => {
            const clamped = Math.min(max, Math.max(min, next));
            if (clamped === value) return;
            setDirection(clamped > value ? 1 : -1);
            if (controlled === undefined) setInner(clamped);
            onChange?.(clamped);
        },
        [min, max, value, controlled, onChange]
    );

    // While dragging, the number snaps to whatever step the fill currently
    // reaches - the label leads, the width follows the finger exactly.
    useMotionValueEvent(fillWidth, 'change', (w) => {
        if (!dragging) return;
        const t = (w - minFill) / (maxFill - minFill);
        commit(Math.round(min + t * (max - min)));
    });

    const widthFromPointer = (clientX) => {
        const rect = trackRef.current?.getBoundingClientRect();
        if (!rect) return fillWidth.get();
        // Grab offset so the grip stays under the finger rather than trailing it.
        const x = clientX - rect.left + height * 0.35;
        return Math.min(maxFill, Math.max(minFill, x));
    };

    const onPointerDown = (e) => {
        e.currentTarget.setPointerCapture(e.pointerId);
        setDragging(true);
        animate(fillWidth, widthFromPointer(e.clientX), { ...SPRING, stiffness: 700 });
    };

    const onPointerMove = (e) => {
        if (!dragging) return;
        fillWidth.set(widthFromPointer(e.clientX));
    };

    const endDrag = () => setDragging(false);

    const onKeyDown = (e) => {
        const step = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 };
        if (e.key in step) {
            e.preventDefault();
            commit(value + step[e.key]);
        } else if (e.key === 'Home') {
            e.preventDefault();
            commit(min);
        } else if (e.key === 'End') {
            e.preventDefault();
            commit(max);
        }
    };

    const font = Math.round(height * 0.36);
    const padX = Math.round(height * 0.38);

    return (
        <div
            ref={trackRef}
            role="slider"
            tabIndex={0}
            aria-label="Duration"
            aria-valuemin={min}
            aria-valuemax={max}
            aria-valuenow={value}
            aria-valuetext={`${value} ${unit(value)}`}
            onPointerDown={onPointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={endDrag}
            onPointerCancel={endDrag}
            onKeyDown={onKeyDown}
            className="relative select-none touch-none outline-none focus-visible:ring-2 focus-visible:ring-[var(--brand)] focus-visible:ring-offset-2"
            style={{
                width,
                height,
                borderRadius: height,
                // Rail/fill/label all come from the theme tokens, so the control
                // flips with light and dark mode instead of staying hardcoded.
                background: 'var(--surface)',
                boxShadow: 'inset 0 0 0 1px var(--border)',
                cursor: dragging ? 'grabbing' : 'grab',
                fontSize: font,
                fontWeight: 600,
                letterSpacing: '-0.01em',
                WebkitTapHighlightColor: 'transparent',
            }}
        >
            {/* Max label, sitting under the fill until it is uncovered. */}
            <span
                className="absolute top-1/2 -translate-y-1/2 font-medium"
                style={{ right: padX, color: 'var(--text-secondary)' }}
            >
                {max} {unit(max)}
            </span>

            {/* Fill - the draggable body. */}
            <motion.div
                animate={{ scale: dragging ? 1.015 : 1 }}
                transition={SPRING}
                className="absolute left-0 top-0 bottom-0 flex items-center justify-between overflow-hidden box-border"
                style={{
                    width: fillWidth,
                    borderRadius: height,
                    background: 'var(--text-primary)',
                    color: 'var(--bg)',
                    paddingLeft: padX,
                    paddingRight: Math.round(padX * 0.85),
                    boxShadow:
                        '0 1px 2px rgba(0,0,0,.18), 0 6px 18px -6px rgba(0,0,0,.35), inset 0 1px 0 rgba(255,255,255,.08)',
                }}
            >
                <span className="inline-flex items-center whitespace-nowrap">
                    {/* Digit well: fixed box the old number rolls out of and the
                        new one rolls into, so the label beside it never shifts. */}
                    <span
                        className="relative inline-block overflow-hidden tabular-nums"
                        style={{ minWidth: '0.65em', height: '1.2em' }}
                    >
                        <AnimatePresence initial={false} mode="popLayout" custom={direction}>
                            <motion.span
                                key={value}
                                custom={direction}
                                variants={{
                                    enter: (d) => ({ y: `${d * 70}%`, opacity: 0, filter: 'blur(4px)' }),
                                    center: { y: '0%', opacity: 1, filter: 'blur(0px)' },
                                    exit: (d) => ({ y: `${-d * 70}%`, opacity: 0, filter: 'blur(4px)' }),
                                }}
                                initial="enter"
                                animate="center"
                                exit="exit"
                                transition={{ type: 'spring', stiffness: 500, damping: 36 }}
                                className="inline-block"
                                style={{ lineHeight: '1.2em' }}
                            >
                                {value}
                            </motion.span>
                        </AnimatePresence>
                    </span>
                    <span style={{ marginLeft: '0.28em' }}>{unit(value)}</span>
                </span>

                {/* Grip bar at the fill's leading edge. */}
                <motion.span
                    aria-hidden
                    animate={{ scaleY: dragging ? 1.25 : 1, opacity: dragging ? 1 : 0.9 }}
                    transition={SPRING}
                    className="shrink-0 rounded"
                    style={{
                        width: Math.max(3, Math.round(height * 0.055)),
                        height: Math.round(height * 0.3),
                        background: 'var(--bg)',
                    }}
                />
            </motion.div>
        </div>
    );
}

export default function DayStretchSliderShowcase() {
    const [days, setDays] = useState(2);

    return (
        <div className="w-full h-full flex flex-col items-center justify-center gap-5 p-6 sm:p-10">
            <DayStretchSlider value={days} onChange={setDays} min={1} max={7} />
            <p className="text-[13px]" style={{ color: 'var(--text-secondary)' }}>
                Drag the dark fill, or use the arrow keys.
            </p>
        </div>
    );
}
