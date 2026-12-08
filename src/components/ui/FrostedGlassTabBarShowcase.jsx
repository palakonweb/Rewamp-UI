import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { CircleCheck, CalendarDays } from 'lucide-react';

// Solid house silhouette with the doorway knocked out of it. lucide's House
// filled with currentColor loses that notch (its door is a separate closed
// path that fills too), so the roof/walls and the arched door live in one
// path here and evenodd punches the door back out.
function HouseSolidIcon({ size = 26, className }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="currentColor"
            className={className}
            aria-hidden="true"
        >
            <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M12.98 2.86a1.5 1.5 0 0 0-1.96 0L3.3 9.5A2 2 0 0 0 2.6 11v8.1a1.9 1.9 0 0 0 1.9 1.9h15a1.9 1.9 0 0 0 1.9-1.9V11a2 2 0 0 0-.7-1.5l-7.72-6.64ZM12 12.4a2.5 2.5 0 0 0-2.5 2.5V21h5v-6.1a2.5 2.5 0 0 0-2.5-2.5Z"
            />
        </svg>
    );
}

// The reference's fourth glyph is a target with a dart flying into it, which
// lucide doesn't ship as a single icon (Target has no arrow, Goal is a flag),
// so it's drawn inline with the same 24-box geometry and stroke treatment as
// the lucide icons beside it.
function TargetDartIcon({ size = 26, strokeWidth = 1.75, className }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            {/* Outer ring, left open at the top-right where the dart enters. */}
            <path d="M20.4 8.6A9 9 0 1 1 15.4 3.6" />
            {/* Inner ring, same open sweep so the shaft reads as passing over it. */}
            <path d="M16.2 12.9A5 5 0 1 1 11.1 7.8" />
            {/* Dart shaft from the bullseye out past the rings. */}
            <path d="m12 12 7.5-7.5" />
            {/* Fletching / arrowhead at the top-right corner. */}
            <path d="M16.5 4.5h3v3" />
        </svg>
    );
}

const tabs = [
    { id: 'home', label: 'Home', icon: HouseSolidIcon },
    { id: 'tasks', label: 'Tasks', icon: CircleCheck },
    { id: 'schedule', label: 'Schedule', icon: CalendarDays },
    { id: 'goals', label: 'Goals', icon: TargetDartIcon },
];

// Same spring the kit's other sliding active-pills use (Account Menu, Glass
// Action Dock, Glass Segment Navbar) so this tab bar's glide feels identical.
const PILL_SPRING = { type: 'spring', stiffness: 420, damping: 38, mass: 0.7 };

export default function FrostedGlassTabBarShowcase() {
    const [active, setActive] = useState('home');
    const [hovered, setHovered] = useState(null);

    return (
        <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            {/* Scene backdrop. The frosted-glass bar only reads as glass over a
                dark, unevenly-lit surface, so the reference's teal-to-black
                gradient (bright cyan source off the top-right) is part of the
                component's identity rather than page chrome. */}
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(120% 110% at 88% 8%, #868686 0%, #515151 22%, #2F2F2F 45%, #171717 70%, #080808 100%)',
                }}
            />
            <div
                className="absolute inset-0"
                style={{
                    background:
                        'radial-gradient(70% 90% at 12% 85%, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 60%)',
                }}
            />

            <nav
                aria-label="Primary"
                onMouseLeave={() => setHovered(null)}
                className="relative flex items-center gap-1 sm:gap-2 p-2 sm:p-2.5 rounded-full"
                style={{
                    // Frosted pane: a barely-there milky fill plus a diagonal
                    // sheen, so the backdrop's teal still shows through.
                    background:
                        'linear-gradient(145deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.05) 42%, rgba(255,255,255,0.09) 100%)',
                    backdropFilter: 'blur(18px) saturate(140%)',
                    WebkitBackdropFilter: 'blur(18px) saturate(140%)',
                    // Hairline rim: bright along the top-left lip, dimmer below,
                    // which is what sells the thickness of the glass.
                    boxShadow:
                        'inset 0 1px 0 rgba(255,255,255,0.45), inset 0 -1px 0 rgba(255,255,255,0.18), inset 0 0 0 1px rgba(255,255,255,0.10), 0 24px 60px -24px rgba(0,0,0,0.8)',
                }}
            >
                {tabs.map((tab) => {
                    const Icon = tab.icon;
                    const isActive = tab.id === active;
                    const isHovered = hovered === tab.id;

                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActive(tab.id)}
                            onMouseEnter={() => setHovered(tab.id)}
                            onFocus={() => setHovered(tab.id)}
                            onBlur={() => setHovered(null)}
                            aria-label={tab.label}
                            aria-current={isActive ? 'page' : undefined}
                            className="relative h-12 w-16 sm:h-14 sm:w-[86px] shrink-0 flex items-center justify-center rounded-full cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-white/50"
                        >
                            {/* Hover preview for the inactive tabs: the same
                                smoked slug as the active pill, just weaker. It
                                used to be a white wash, which brightened the
                                tab on hover and then darkened it on click -
                                the two states pulled in opposite directions.
                                Now hover previews where the pill will land.
                                Kept under the active pill so the two never
                                stack on one tab. */}
                            {isHovered && !isActive && (
                                <motion.span
                                    layoutId="glass-tab-hover"
                                    transition={PILL_SPRING}
                                    className="absolute inset-0 rounded-full"
                                    style={{
                                        background:
                                            'linear-gradient(160deg, rgba(20, 20, 20,0.34) 0%, rgba(13, 13, 13,0.4) 100%)',
                                        boxShadow:
                                            'inset 0 1px 0 rgba(255,255,255,0.07)',
                                    }}
                                />
                            )}

                            {isActive && (
                                <motion.span
                                    layoutId="glass-tab-active"
                                    transition={PILL_SPRING}
                                    className="absolute inset-0 rounded-full"
                                    style={{
                                        // Smoked-glass slug: darker than the pane
                                        // it sits in, with its own faint top lip.
                                        background:
                                            'linear-gradient(160deg, rgba(20, 20, 20,0.82) 0%, rgba(13, 13, 13,0.9) 100%)',
                                        boxShadow:
                                            'inset 0 1px 0 rgba(255,255,255,0.14), 0 6px 16px -8px rgba(0,0,0,0.9)',
                                    }}
                                />
                            )}

                            <Icon
                                size={26}
                                strokeWidth={1.75}
                                className={`relative transition-colors duration-200 ${
                                    isActive
                                        ? 'text-white'
                                        : isHovered
                                          ? 'text-white/85'
                                          : 'text-white/65'
                                }`}
                            />
                        </button>
                    );
                })}
            </nav>
        </div>
    );
}
