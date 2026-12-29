"use client";

/**
 * ExpandingNav — icon-only pills where the active item grows to reveal its
 * label. The width change is a no-overshoot spring driven by Framer's layout
 * animation, and the label crossfades in from a slight blur and offset so the
 * growth leads and the text follows rather than both popping at once.
 *
 * Neutral pills with one accent: the active item takes the blue, as ink and as
 * a faint wash behind it. Set --component-accent to use your own colour.
 */

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Cat, Fish, Moon, Volleyball, type LucideIcon } from "lucide-react";

type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

const ITEMS: NavItem[] = [
  { id: "cats", label: "Cats", icon: Cat },
  { id: "treats", label: "Treats", icon: Fish },
  { id: "toys", label: "Toys", icon: Volleyball },
  { id: "naps", label: "Naps", icon: Moon },
];

// Soft, no-overshoot spring for the width change
const spring = { type: "spring", duration: 0.7, bounce: 0 } as const;

// Gentle ease-out curve for the label fade
const softEase = [0.22, 1, 0.36, 1] as const;

type ExpandingNavProps = {
  items?: NavItem[];
  defaultActive?: string;
  onChange?: (id: string) => void;
  className?: string;
};

export default function ExpandingNav({
  items = ITEMS,
  defaultActive = items[1]?.id,
  onChange,
  className = "",
}: ExpandingNavProps) {
  const [active, setActive] = useState(defaultActive);

  return (
    <nav aria-label="Main" className={`flex items-center gap-2 sm:gap-3 ${className}`}>
      {items.map(({ id, label, icon: Icon }) => {
        const isActive = id === active;

        return (
          <motion.button
            key={id}
            layout
            transition={spring}
            type="button"
            onClick={() => {
              setActive(id);
              onChange?.(id);
            }}
            aria-pressed={isActive}
            aria-label={label}
            className={`flex h-10 items-center overflow-hidden rounded-[14px] px-4 outline-none transition-colors duration-500 ease-out focus-visible:ring-2 focus-visible:ring-[var(--component-accent,#007aff)] ${
              isActive
                ? "bg-[color-mix(in_srgb,var(--component-accent,#007aff)_14%,white)] text-[var(--component-accent-fill,#0071eb)] dark:bg-[color-mix(in_srgb,var(--component-accent,#4da3ff)_20%,transparent)] dark:text-[var(--component-accent,#4da3ff)]"
                : "bg-white text-neutral-500 hover:bg-neutral-50 hover:text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700/60 dark:hover:text-neutral-200"
            }`}
            style={{ borderRadius: 14 }}
          >
            <motion.span layout="position" transition={spring} className="flex shrink-0">
              <Icon size={18} strokeWidth={1.75} />
            </motion.span>

            <AnimatePresence initial={false} mode="popLayout">
              {isActive && (
                <motion.span
                  key="label"
                  initial={{ opacity: 0, filter: "blur(6px)", x: -6, scale: 0.96 }}
                  animate={{
                    opacity: 1,
                    filter: "blur(0px)",
                    x: 0,
                    scale: 1,
                    transition: { duration: 0.55, ease: softEase, delay: 0.08 },
                  }}
                  exit={{
                    opacity: 0,
                    filter: "blur(6px)",
                    x: -4,
                    scale: 0.96,
                    transition: { duration: 0.3, ease: softEase },
                  }}
                  className="ml-2 whitespace-nowrap text-[15px] font-medium"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </motion.button>
        );
      })}
    </nav>
  );
}
