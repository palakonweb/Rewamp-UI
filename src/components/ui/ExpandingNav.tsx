"use client";

/**
 * ExpandingNav — icon-only pills where the active item grows to reveal its
 * label. The width change is a no-overshoot spring driven by Framer's layout
 * animation, and the label crossfades in from a slight blur and offset so the
 * growth leads and the text follows rather than both popping at once.
 *
 * Monochrome (src/Agent.md): the active state is carried by the revealed label
 * plus a step up in ink weight, not by a fill color. Light and dark both read
 * from the neutral ramp.
 */

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Building2, Cloud, GraduationCap, Sun, type LucideIcon } from "lucide-react";

type NavItem = {
  id: string;
  label: string;
  icon: LucideIcon;
};

const ITEMS: NavItem[] = [
  { id: "office", label: "Office", icon: Building2 },
  { id: "school", label: "School", icon: GraduationCap },
  { id: "garden", label: "Garden", icon: Sun },
  { id: "cloud", label: "Cloud", icon: Cloud },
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
    <nav aria-label="Main" className={`flex items-center gap-3 ${className}`}>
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
            className={`flex h-10 items-center overflow-hidden rounded-[14px] px-4 outline-none transition-colors duration-500 ease-out focus-visible:ring-2 focus-visible:ring-neutral-900 dark:focus-visible:ring-neutral-100 ${
              isActive
                ? "bg-neutral-200 text-neutral-900 dark:bg-neutral-700 dark:text-neutral-50"
                : "bg-neutral-100 text-neutral-500 hover:bg-neutral-200/60 hover:text-neutral-700 dark:bg-neutral-800 dark:text-neutral-400 dark:hover:bg-neutral-700/60 dark:hover:text-neutral-200"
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
