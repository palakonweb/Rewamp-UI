import React, { useCallback, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import {
  Blocks,
  Brush,
  Cat,
  Fish,
  Hand,
  Home,
  Moon,
  Plus,
  Stethoscope,
  Volleyball,
} from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════
   Glass Stretch Nav - a soft dock that unfolds into its own menu.

   Built to the supplied recording: a moulded pill of icons with the
   active one sitting on a raised lozenge, and a separate round
   button beside it. Press the button and the pill does not open a
   popover over itself - it gives way, and a panel of labelled
   actions takes its place in the same spot, with the button turning
   from a plus into a close.

   The surface is moulded rather than glassy: every piece is the same
   near-white, and what separates them is light - a white inner edge
   along the top, a darker one along the bottom, and a soft drop
   shadow underneath. Nothing has a border.

   Two details carry the illusion:

     - the lozenge under the active icon is one element that moves
       between them (layoutId), so the light stays attached to it
     - the panel grows from the bar's own height and width rather
       than fading in, so the dock reads as one object changing
       shape instead of two swapping over. It animates its real
       size, not a scale: a scaled box stretches its shadow, or
       loses it until the movement ends

   The body is grey: the depth here is light, and light has no
   colour of its own. The one accent is the current page's icon.
   ═══════════════════════════════════════════════════════════════════ */

const NAV = [
  { id: 'home', label: 'Home', Icon: Home },
  { id: 'library', label: 'Library', Icon: Blocks },
  { id: 'cats', label: 'Cats', Icon: Cat },
  { id: 'naps', label: 'Naps', Icon: Moon },
];

const ACTIONS = [
  { id: 'feed', label: 'Feed', Icon: Fish },
  { id: 'pet', label: 'Pet', Icon: Hand },
  { id: 'play', label: 'Play', Icon: Volleyball },
  { id: 'nap', label: 'Nap', Icon: Moon },
  { id: 'brush', label: 'Brush', Icon: Brush },
  { id: 'vet', label: 'Vet', Icon: Stethoscope },
];

/* One spring for the whole dock: quick, and just short of critical
   damping so the panel settles without a wobble. */
const SPRING = { type: 'spring', stiffness: 320, damping: 30, mass: 0.9 };

/* The moulded surface, as layers of light: raised, resting and pressed in.
   A tile is the same surface pressed in rather than raised, so its top edge
   is the shadow and its bottom edge is the light. Dark mode is the same
   moulding with the light turned down. */
const css = `
.gsn{--surface-bg:linear-gradient(145deg,#f7f7f8,#ececed);
 --surface-light:inset 0 1px 0 rgb(255 255 255/.95),inset 0 -1px 0 rgb(0 0 0/.04),0 1px 2px rgb(0 0 0/.05),0 12px 26px -12px rgb(0 0 0/.22);
 --raised-bg:linear-gradient(145deg,#ffffff,#f4f4f5);
 --raised-light:inset 0 1px 0 #fff,0 1px 2px rgb(0 0 0/.06),0 6px 14px -6px rgb(0 0 0/.25);
 --sunken-bg:linear-gradient(145deg,#f0f0f1,#f7f7f8);
 --sunken-light:inset 0 1px 2px rgb(0 0 0/.06),inset 0 -1px 0 rgb(255 255 255/.9)}
:is(.dark,[data-theme=dark]) .gsn{--surface-bg:linear-gradient(145deg,#2b2b2c,#212122);
 --surface-light:inset 0 1px 0 rgb(255 255 255/.09),inset 0 -1px 0 rgb(0 0 0/.35),0 1px 2px rgb(0 0 0/.3),0 14px 28px -12px rgb(0 0 0/.75);
 --raised-bg:linear-gradient(145deg,#444446,#363637);
 --raised-light:inset 0 1px 0 rgb(255 255 255/.14),0 1px 2px rgb(0 0 0/.3),0 6px 14px -6px rgb(0 0 0/.6);
 --sunken-bg:linear-gradient(145deg,#1c1c1d,#242425);
 --sunken-light:inset 0 1px 2px rgb(0 0 0/.45),inset 0 -1px 0 rgb(255 255 255/.05)}
`;
const SURFACE = { background: 'var(--surface-bg)', boxShadow: 'var(--surface-light)' };
const RAISED = { background: 'var(--raised-bg)', boxShadow: 'var(--raised-light)' };
const SUNKEN = { background: 'var(--sunken-bg)', boxShadow: 'var(--sunken-light)' };

function Dock() {
  const [active, setActive] = useState('home');
  const [open, setOpen] = useState(false);
  const [size, setSize] = useState(null);
  const spring = useReducedMotion() ? { duration: 0 } : SPRING;

  /* The size of whatever the dock is holding, which the dock then grows to. */
  const measure = useCallback((el) => {
    if (!el) return undefined;
    const read = () => setSize({ width: el.offsetWidth, height: el.offsetHeight });
    read();
    const watch = new ResizeObserver(read);
    watch.observe(el);
    return () => watch.disconnect();
  }, []);

  return (
    <div className="gsn flex items-start gap-3 sm:gap-4">
      <style>{css}</style>
      <motion.div
        initial={false}
        animate={size ?? undefined}
        transition={spring}
        className="shrink-0 overflow-hidden rounded-[30px]"
        style={SURFACE}
      >
        <div ref={measure} className="relative w-max p-2">
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            /* ── Open: the actions, three across ── */
            <motion.div
              key="actions"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={spring}
              className="grid grid-cols-3 gap-2"
            >
              {ACTIONS.map((item, i) => (
                <motion.button
                  key={item.id}
                  type="button"
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.03 * i, duration: 0.22, ease: [0.23, 1, 0.32, 1] }}
                  whileTap={{ scale: 0.96 }}
                  className="flex w-[66px] sm:w-[104px] cursor-pointer flex-col items-center gap-2 rounded-[22px] px-1 py-4 text-neutral-800 transition-colors hover:text-black dark:text-neutral-200 dark:hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)]"
                  style={SUNKEN}
                >
                  <item.Icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
                  <span className="text-[11.5px] sm:text-[12px] font-medium tracking-[-0.01em]">{item.label}</span>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            /* ── Closed: the bar ── */
            <motion.div
              key="nav"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={spring}
              className="flex items-center gap-1"
            >
              {NAV.map((item) => {
                const on = item.id === active;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActive(item.id)}
                    aria-label={item.label}
                    aria-current={on ? 'page' : undefined}
                    className="relative grid h-11 w-12 sm:h-[52px] sm:w-16 cursor-pointer place-items-center rounded-[22px] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)]"
                  >
                    {on ? (
                      <motion.span
                        layoutId="dock-lozenge"
                        transition={spring}
                        className="absolute inset-0 rounded-[22px]"
                        style={RAISED}
                      />
                    ) : null}
                    <item.Icon
                      className={`relative h-[22px] w-[22px] transition-colors ${
                        on
                          ? 'text-[var(--component-accent-fill,#0071eb)] dark:text-[var(--component-accent,#4da3ff)]'
                          : 'text-neutral-500 dark:text-neutral-400'
                      }`}
                      strokeWidth={1.9}
                    />
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
        </div>
      </motion.div>

      {/* ── The one control that changes the dock's shape ── */}
      <motion.button
        type="button"
        transition={spring}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close actions' : 'Open actions'}
        className="grid h-[60px] w-[60px] sm:h-[68px] sm:w-[68px] shrink-0 cursor-pointer place-items-center rounded-full text-neutral-900 dark:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)]"
        style={RAISED}
      >
        <motion.span
          animate={{ rotate: open ? 135 : 0 }}
          transition={spring}
          className="grid place-items-center"
        >
          <Plus className="h-6 w-6" strokeWidth={2} />
        </motion.span>
      </motion.button>
    </div>
  );
}

export default function GlassStretchNavShowcase() {
  return (
    <div className="flex h-full w-full items-center justify-center p-1 sm:p-10">
      <Dock />
    </div>
  );
}
