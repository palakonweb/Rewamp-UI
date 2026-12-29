import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Cat, Blocks, Mail } from 'lucide-react';

const navItems = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'cats', label: 'Cats', icon: Cat },
    { id: 'library', label: 'Library', icon: Blocks },
    { id: 'contact', label: 'Contact', icon: Mail },
];

export default function PillExpandNavbarShowcase() {
    const [active, setActive] = useState('home');
    const [hovered, setHovered] = useState(null);

    /* The navbar follows the page's theme and nothing else. It used to
       carry its own Light/Dark switcher above it, which was a second
       theme control on a page that already has one in the stage's dock
       - and the demo's own control could disagree with the page it was
       sitting on. Removed (owner's instruction, 2026-12-19); the
       observer stays, so the navbar still repaints when the real
       toggle is used. */
    const [isDark, setIsDark] = useState(() => {
        if (typeof document !== 'undefined') {
            return document.documentElement.classList.contains('dark');
        }
        return false;
    });

    useEffect(() => {
        const checkTheme = () => setIsDark(document.documentElement.classList.contains('dark'));
        checkTheme();
        const observer = new MutationObserver(checkTheme);
        observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
        return () => observer.disconnect();
    }, []);

    return (
        <div className="w-full flex flex-col items-center justify-center p-6 sm:p-12 select-none">
            {/* THE EXPANDING PILL NAVBAR */}
            <div className="relative flex items-center justify-center">
                <nav
                    className={`inline-flex items-center rounded-full p-2 gap-1.5 transition-colors duration-250 border ${
                        isDark
                            ? 'bg-[#171717] border-white/12 shadow-[0_16px_36px_-8px_rgba(0,0,0,0.65)]'
                            : 'bg-white border-black/[0.08] shadow-[0_14px_32px_-8px_rgba(0,0,0,0.12)]'
                    }`}
                    onMouseLeave={() => setHovered(null)}
                >
                    {navItems.map((item) => {
                        const isActive = active === item.id;
                        const isExpanded = hovered ? hovered === item.id : isActive;
                        const Icon = item.icon;

                        return (
                            <motion.button
                                key={item.id}
                                onClick={() => setActive(item.id)}
                                type="button"
                                onMouseEnter={() => setHovered(item.id)}
                                onFocus={() => setHovered(item.id)}
                                onBlur={() => setHovered(null)}
                                animate={{ width: isExpanded ? 110 : 38 }}
                                transition={{ type: 'spring', stiffness: 220, damping: 24 }}
                                whileTap={{ scale: 0.94 }}
                                className={`h-9 flex items-center justify-center rounded-full overflow-hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)] transition-colors duration-200 cursor-pointer ${
                                    isExpanded
                                        ? isDark
                                            ? 'bg-white/15 gap-2 px-3'
                                            : 'bg-black/10 gap-2 px-3'
                                        : isActive
                                            ? isDark ? 'bg-white/10' : 'bg-black/5'
                                            : ''
                                }`}
                                aria-label={item.label}
                                aria-current={isActive ? 'page' : undefined}
                            >
                                <Icon
                                    size={17}
                                    strokeWidth={2.2}
                                    className={`shrink-0 transition-colors duration-200 ${
                                        isActive
                                            ? 'text-[var(--component-accent-fill,#0071eb)] dark:text-[var(--component-accent,#4da3ff)]'
                                            : isDark
                                                ? isExpanded ? 'text-white' : 'text-white/60'
                                                : isExpanded ? 'text-neutral-900' : 'text-neutral-500'
                                    }`}
                                />
                                <AnimatePresence initial={false}>
                                    {isExpanded && (
                                        <motion.span
                                            initial={{ opacity: 0, x: -4 }}
                                            animate={{ opacity: 1, x: 0, transition: { duration: 0.25, delay: 0.1 } }}
                                            exit={{ opacity: 0, x: -4, transition: { duration: 0.1 } }}
                                            className={`text-[13px] font-semibold whitespace-nowrap ${
                                                isActive
                                                    ? 'text-[var(--component-accent-fill,#0071eb)] dark:text-[var(--component-accent,#4da3ff)]'
                                                    : isDark ? 'text-white' : 'text-neutral-900'
                                            }`}
                                        >
                                            {item.label}
                                        </motion.span>
                                    )}
                                </AnimatePresence>
                            </motion.button>
                        );
                    })}
                </nav>
            </div>
        </div>
    );
}
