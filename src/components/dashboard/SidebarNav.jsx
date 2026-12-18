import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { motion, useSpring, useTransform } from 'framer-motion';
import { Search, X } from 'lucide-react';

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

   ── The bending line ──────────────────────────────────────────────

   A guide line runs the length of the list, and bends outward at
   whichever item is live, after Kevin's "Bending Line Page Navigation"
   (x.com/keviduk/status/2125963533821067730). The bend is the active
   marker: that is why the live item no longer carries a filled pill,
   which would have said the same thing twice.

   One path, not a line plus a bulge: the straight runs above and below
   are part of the same d, so the bend grows out of the line rather
   than sitting on top of it. Its apex travels on a spring, so moving
   down the list drags the bend after the selection and lets it settle.

   The line lives inside the scroll container rather than over it, so
   it scrolls with the list and no scroll handler is needed; the apex
   is measured from the item's offsetTop, which is content-relative for
   the same reason.
   ═══════════════════════════════════════════════════════════════════ */

export const DOCS_SLUG = 'documentation';

/** The line's own x, how far the bend bows out, and its taper. */
const LINE_X = 1.5;
const BEND_OUT = 8;
const BEND_ARM = 30;
const LANE = 14;

function bendPath(y, height, bent) {
  if (!bent || height <= 0) return `M ${LINE_X} 0 L ${LINE_X} ${Math.max(0, height)}`;

  const apex = Math.min(Math.max(y, BEND_ARM), Math.max(BEND_ARM, height - BEND_ARM));
  const out = LINE_X + BEND_OUT;

  return [
    `M ${LINE_X} 0`,
    `L ${LINE_X} ${apex - BEND_ARM}`,
    `C ${LINE_X} ${apex - BEND_ARM / 2} ${out} ${apex - BEND_ARM / 2.4} ${out} ${apex}`,
    `C ${out} ${apex + BEND_ARM / 2.4} ${LINE_X} ${apex + BEND_ARM / 2} ${LINE_X} ${apex + BEND_ARM}`,
    `L ${LINE_X} ${height}`,
  ].join(' ');
}

function BendingLine({ apex, height, bent }) {
  /* The spring carries the apex; the path is rebuilt from it on each
     frame. Its first value is set rather than animated, so the bend
     starts at the live item instead of travelling down to it. */
  const y = useSpring(apex, { stiffness: 300, damping: 32, mass: 0.7 });
  const settled = useRef(false);

  useEffect(() => {
    if (settled.current) y.set(apex);
    else {
      y.jump(apex);
      settled.current = true;
    }
  }, [apex, y]);

  const d = useTransform(y, (value) => bendPath(value, height, bent));
  const dotY = useTransform(y, (value) =>
    Math.min(Math.max(value, BEND_ARM), Math.max(BEND_ARM, height - BEND_ARM))
  );

  return (
    <svg
      aria-hidden="true"
      className="pointer-events-none absolute left-0 top-0 overflow-visible"
      width={LANE}
      height={height}
    >
      <motion.path
        d={d}
        fill="none"
        stroke="var(--border-strong)"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {bent && (
        <motion.circle
          cx={LINE_X + BEND_OUT}
          cy={dotY}
          r="2.6"
          fill="var(--accent)"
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

export function NavLink({ label, tag, active, onClick, innerRef }) {
  return (
    <button
      ref={innerRef}
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg py-[6px] pl-[22px] pr-2 text-left text-[13px] transition-colors cursor-pointer ${
        active
          ? 'font-semibold text-[var(--text-primary)]'
          : 'font-normal text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span className="min-w-0 truncate">{label}</span>
      {tag && <Tag>{tag}</Tag>}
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
        <BendingLine apex={line.apex} height={line.height} bent={line.bent} />

        <div>
          <h4 className="mb-1.5 pl-[22px] text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">Get started</h4>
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
            <h4 className="mb-1.5 pl-[22px] text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">{group.name}</h4>
            {group.components.map((comp) => (
              <NavLink
                key={comp.slug}
                label={comp.title}
                tag={comp.isNew ? 'New' : null}
                active={comp.slug === activeSlug}
                onClick={() => onSelect(comp.slug)}
                innerRef={comp.slug === activeSlug ? activeRef : undefined}
              />
            ))}
          </div>
        ))}

        {groups.length === 0 && (
          <p className="pl-[22px] text-[12.5px] text-[var(--text-subtle)]">Nothing matches “{query}”.</p>
        )}
      </div>
    </div>
  );
}
