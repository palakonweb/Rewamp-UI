import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Home, Cat, Fish, Settings } from 'lucide-react';
import { Skeleton } from './Skeleton';

const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'cats', label: 'Cats', icon: Cat },
    { id: 'treats', label: 'Treats', icon: Fish },
    { id: 'settings', label: 'Settings', icon: Settings },
];

// Same spring used for the Account Menu's sliding active-pill and the Glass
// Action Dock's tooltip, kept identical so every hover-driven highlight in
// the kit moves with the same feel.
const PILL_SPRING = { type: 'spring', stiffness: 420, damping: 38, mass: 0.7 };

export default function SkeletonNavRevealShowcase() {
    const [hovered, setHovered] = useState(null);
    const [active, setActive] = useState('home');

    return (
        <div className="w-full h-full flex items-center justify-center px-2 py-14">
            <nav
                aria-label="Main"
                onMouseLeave={() => setHovered(null)}
                onBlur={() => setHovered(null)}
                className="flex w-full max-w-[416px] items-center gap-3 sm:gap-6"
            >
                {navItems.map((item) => {
                    const Icon = item.icon;
                    const isHovered = hovered === item.id;

                    return (
                        <button
                            key={item.id}
                            type="button"
                            onMouseEnter={() => setHovered(item.id)}
                            onFocus={() => setHovered(item.id)}
                            onClick={() => {
                                setActive(item.id);
                                setHovered(item.id);
                            }}
                            aria-label={item.label}
                            aria-current={active === item.id ? 'page' : undefined}
                            className="relative flex min-w-0 flex-1 items-center rounded-full py-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)]"
                        >
                            {/* Tooltip lives inside its own item's box so it never
                                needs manual pixel math for its position - this
                                outer slot centers with plain flex (no transform),
                                leaving the inner motion.div's layoutId free to
                                drive the slide between items without fighting
                                over the transform property. */}
                            {isHovered && (
                                <div className="absolute -top-2 inset-x-0 flex justify-center pointer-events-none z-20 -translate-y-full">
                                    <motion.div
                                        layoutId="skeleton-nav-tooltip"
                                        transition={PILL_SPRING}
                                        className="flex items-center gap-2 px-4 py-2 rounded-full bg-neutral-950 dark:bg-white shadow-lg"
                                    >
                                        <Icon size={16} strokeWidth={2} className="text-white dark:text-neutral-950 shrink-0" />
                                        <span className="text-[14px] font-medium text-white dark:text-neutral-950 whitespace-nowrap">
                                            {item.label}
                                        </span>
                                    </motion.div>
                                </div>
                            )}

                            {/* The current page's bar is the accent; the rest wait in grey. */}
                            <Skeleton
                                className="w-full h-2.5 !rounded-full"
                                style={{
                                    background:
                                        active === item.id
                                            ? 'var(--component-accent, #007aff)'
                                            : 'color-mix(in srgb, currentColor 18%, transparent)',
                                }}
                            />
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
