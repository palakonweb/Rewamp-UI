import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useSpring, useTransform, useVelocity } from 'framer-motion';
import { Coffee, Search, X } from 'lucide-react';

import { COFFEE_URL } from '../landing/galleryData';

/* ═══════════════════════════════════════════════════════════════════
   SidebarNav - the component rail, shared by both shells.

   It was written for the documentation page and now also serves the
   archive shell, which asked for this rail in place of its own flower
   flightpath. One copy rather than two: the two shells disagree about
   almost everything else, but a visitor should not find a different
   list of components depending on which one they are standing in.

   The shell owns the chrome around it - its brand row, its collapse
   control, its mobile close - and hands down what the rail cannot know:
   which slug is live, the search text, and the groups already filtered
   by it.

   ── The cursor ────────────────────────────────────────────────────

   A solid cursor marks the live item. It began as a line that bent
   outward at the selection, after Kevin's "Bending Line Page
   Navigation"; the line was a second edge beside the panel's own, so
   it went and the marker stayed. The marker is the active state: that
   is why the live item carries no filled pill, which would have said
   the same thing twice.

   It travels on a spring, so moving down the list drags it after the
   selection and lets it settle. It lives inside the scroll container
   rather than over it, so it scrolls with the list and needs no scroll
   handler; its position comes from the item's offsetTop, which is
   content-relative for the same reason.
   ═══════════════════════════════════════════════════════════════════ */

export const DOCS_SLUG = 'documentation';

/* How far the cursor sits from the left edge, and how close to the ends
   of the list it is allowed to travel. */
const CURSOR_X = 5.5;
const EDGE = 12;
const LANE = 22;

/* The cursor rests nose-up, the way a real pointer is drawn, and leans
   into its travel: moving down the list dips the nose, moving up lifts
   it, and it rights itself as the glide settles. Degrees. */
const REST_TILT = -14;
const MAX_LEAN = 22;
const LEAN_PER_PX_S = 0.018;

function ActiveCursor({ apex, height, bent }) {
  /* The spring carries the cursor. Its first value is set rather than
     animated, so it starts at the live item instead of travelling down
     the whole list to reach it. */
  /* Softer and heavier than a snap: it glides after the selection and
     eases in, with the faintest overshoot. */
  const y = useSpring(apex, { stiffness: 150, damping: 20, mass: 1 });
  const settled = useRef(false);

  useEffect(() => {
    if (settled.current) y.set(apex);
    else {
      y.jump(apex);
      settled.current = true;
    }
  }, [apex, y]);

  const cursorY = useTransform(y, (value) =>
    Math.min(Math.max(value, EDGE), Math.max(EDGE, height - EDGE))
  );

  /* Lean follows speed, through its own spring so it never twitches. */
  const velocity = useVelocity(y);
  const lean = useSpring(
    useTransform(velocity, (v) => Math.max(-MAX_LEAN, Math.min(MAX_LEAN, v * LEAN_PER_PX_S))),
    { stiffness: 220, damping: 18 }
  );
  const rotate = useTransform(lean, (l) => REST_TILT + l);

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width={LANE}
      height={height}
    >
      {bent && (
        <motion.path
          d="M -4.6 -7.2 L 8 0 L -4.6 7.2 Q -2 0 -4.6 -7.2 Z"
          style={{ x: CURSOR_X, y: cursorY, rotate, originX: '35%', originY: '50%' }}
          fill="var(--component-accent,#007aff)"
          stroke="var(--component-accent,#007aff)"
          strokeWidth="2.6"
          strokeLinejoin="round"
          strokeLinecap="round"
        />
      )}
    </svg>
  );
}

export function Tag({ children }) {
  return (
    <span className="shrink-0 rounded-full px-1.5 py-[1px] text-[9px] font-bold uppercase tracking-wide bg-[var(--accent)] text-[var(--accent-contrast)]">
      {children}
    </span>
  );
}

export function NavLink({ label, active, onClick, innerRef }) {
  return (
    <button
      ref={innerRef}
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-xl py-[7px] pl-[26px] pr-2 text-left text-[14px] transition-colors cursor-pointer ${
        active
          ? 'font-semibold text-[var(--text-primary)]'
          : 'font-normal text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span className="min-w-0 truncate">{label}</span>
    </button>
  );
}

export default function SidebarNav({
  activeSlug,
  onSelect,
  query,
  setQuery,
  groups,
  componentCount,
}) {
  const listRef = useRef(null);
  const activeRef = useRef(null);
  const [line, setLine] = useState({ apex: 0, height: 0, bent: false });

  useLayoutEffect(() => {
    const list = listRef.current;
    if (!list) return undefined;

    const measure = () => {
      const item = activeRef.current;
      setLine({
        apex: item ? item.offsetTop + item.offsetHeight / 2 : 0,
        height: list.scrollHeight,
        bent: Boolean(item),
      });
    };

    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(list);
    return () => watch.disconnect();
  }, [activeSlug, groups]);

  useEffect(() => {
    activeRef.current?.scrollIntoView({ block: 'nearest' });
  }, [activeSlug]);

  return (
    <div className="flex h-full flex-col gap-4 px-3 pb-10 pt-5">
      <div className="relative">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-subtle)]" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${componentCount} components…`}
          className="w-full rounded-xl border border-[var(--border)] bg-[var(--elevated)] py-1.5 pl-8 pr-7 text-[12.5px] text-[var(--text-primary)] outline-none transition-colors placeholder:text-[var(--text-subtle)] focus:border-[var(--border-strong)]"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      <div
        ref={listRef}
        className="relative flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto no-scrollbar"
      >
        <ActiveCursor apex={line.apex} height={line.height} bent={line.bent} />

        <div>
          <h4 className="mb-2 pl-[26px] text-[13.5px] font-bold tracking-[-0.01em] text-[var(--text-secondary)]">Get started</h4>
          <NavLink
            label="Introduction"
            active={activeSlug === DOCS_SLUG}
            onClick={() => onSelect(DOCS_SLUG)}
            innerRef={activeSlug === DOCS_SLUG ? activeRef : undefined}
          />
          <NavLink
            label="All components"
            active={activeSlug === null}
            onClick={() => onSelect(null)}
            innerRef={activeSlug === null ? activeRef : undefined}
          />
        </div>

        {groups.map((group) => (
          <div key={group.id}>
            <h4 className="mb-2 pl-[26px] text-[13.5px] font-bold tracking-[-0.01em] text-[var(--text-secondary)]">{group.name}</h4>
            {group.components.map((comp) => (
              <NavLink
                key={comp.slug}
                label={comp.title}
                active={comp.slug === activeSlug}
                onClick={() => onSelect(comp.slug)}
                innerRef={comp.slug === activeSlug ? activeRef : undefined}
              />
            ))}
          </div>
        ))}

        {groups.length === 0 && (
          <p className="pl-[26px] text-[13px] text-[var(--text-subtle)]">Nothing matches “{query}”.</p>
        )}
      </div>

      {/* The rail's one outbound link. It sits under the list rather than
          in it: the list is the archive, and this is not a component. */}
      <a
        href={COFFEE_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="flex shrink-0 items-center gap-2 rounded-xl border border-[var(--border)] px-3 py-2 text-[12.5px] font-normal text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
      >
        <Coffee className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        <span className="truncate">Buy me a coffee</span>
      </a>
    </div>
  );
}
