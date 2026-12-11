import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CalendarDays,
  Layers,
  User,
  Folder,
  Plus,
  FileText,
  ListChecks,
  Image as ImageIcon,
  ScanLine,
  Mic,
  PenLine,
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
       shape instead of two swapping over

   Greys only (src/Agent.md): the depth here is light, and light has
   no colour of its own.
   ═══════════════════════════════════════════════════════════════════ */

const NAV = [
  { id: 'calendar', label: 'Calendar', Icon: CalendarDays },
  { id: 'stacks', label: 'Stacks', Icon: Layers },
  { id: 'people', label: 'People', Icon: User },
  { id: 'files', label: 'Files', Icon: Folder },
];

const ACTIONS = [
  { id: 'note', label: 'Note', Icon: FileText },
  { id: 'checklist', label: 'Checklist', Icon: ListChecks },
  { id: 'photo', label: 'Photo', Icon: ImageIcon },
  { id: 'scan', label: 'Scan', Icon: ScanLine },
  { id: 'voice', label: 'Voice', Icon: Mic },
  { id: 'sketch', label: 'Sketch', Icon: PenLine },
];

/* One spring for the whole dock: quick, and just short of critical
   damping so the panel settles without a wobble. */
const SPRING = { type: 'spring', stiffness: 320, damping: 30, mass: 0.9 };

/* The moulded surface, as three layers of light. */
const SURFACE = {
  background: 'linear-gradient(145deg, #f7f7f8 0%, #ececed 100%)',
  boxShadow: [
    'inset 0 1px 0 rgba(255,255,255,0.95)',
    'inset 0 -1px 0 rgba(0,0,0,0.04)',
    '0 1px 2px rgba(23,23,23,0.05)',
    '0 12px 26px -12px rgba(23,23,23,0.22)',
  ].join(', '),
};

const RAISED = {
  background: 'linear-gradient(145deg, #ffffff 0%, #f4f4f5 100%)',
  boxShadow: [
    'inset 0 1px 0 rgba(255,255,255,1)',
    '0 1px 2px rgba(23,23,23,0.06)',
    '0 6px 14px -6px rgba(23,23,23,0.25)',
  ].join(', '),
};

/* A tile is the same surface pressed in rather than raised: the top
   edge is the shadow and the bottom edge is the light. */
const SUNKEN = {
  background: 'linear-gradient(145deg, #f0f0f1 0%, #f7f7f8 100%)',
  boxShadow: [
    'inset 0 1px 2px rgba(23,23,23,0.06)',
    'inset 0 -1px 0 rgba(255,255,255,0.9)',
  ].join(', '),
};

function Dock() {
  const [active, setActive] = useState('calendar');
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-start gap-3 sm:gap-4">
      <motion.div layout transition={SPRING} className="rounded-[30px] p-2" style={SURFACE}>
        <AnimatePresence mode="popLayout" initial={false}>
          {open ? (
            /* ── Open: the actions, three across ── */
            <motion.div
              key="actions"
              layout
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              transition={SPRING}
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
                  className="flex w-[88px] sm:w-[104px] cursor-pointer flex-col items-center gap-2 rounded-[22px] px-2 py-4 text-neutral-800 transition-colors hover:text-black"
                  style={SUNKEN}
                >
                  <item.Icon className="h-[22px] w-[22px]" strokeWidth={1.8} />
                  <span className="text-[12px] font-medium tracking-[-0.01em]">{item.label}</span>
                </motion.button>
              ))}
            </motion.div>
          ) : (
            /* ── Closed: the bar ── */
            <motion.div
              key="nav"
              layout
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={SPRING}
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
                    className="relative grid h-[52px] w-[64px] cursor-pointer place-items-center rounded-[22px]"
                  >
                    {on ? (
                      <motion.span
                        layoutId="dock-lozenge"
                        transition={SPRING}
                        className="absolute inset-0 rounded-[22px]"
                        style={RAISED}
                      />
                    ) : null}
                    <item.Icon
                      className={`relative h-[22px] w-[22px] transition-colors ${
                        on ? 'text-neutral-900' : 'text-neutral-500'
                      }`}
                      strokeWidth={1.9}
                    />
                  </button>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* ── The one control that changes the dock's shape ── */}
      <motion.button
        type="button"
        layout
        transition={SPRING}
        whileTap={{ scale: 0.94 }}
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-label={open ? 'Close actions' : 'Open actions'}
        className="grid h-[68px] w-[68px] shrink-0 cursor-pointer place-items-center rounded-full text-neutral-900"
        style={RAISED}
      >
        <motion.span
          animate={{ rotate: open ? 135 : 0 }}
          transition={SPRING}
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
    <div
      className="flex h-full w-full items-center justify-center rounded-[24px] p-6 sm:p-10"
      style={{ background: 'linear-gradient(180deg, #f4f4f5 0%, #e8e8ea 100%)' }}
    >
      <Dock />
    </div>
  );
}
