import { useEffect, useRef, useState, type RefObject } from 'react';

import { useLiquidGlass } from './liquidGlass';

/**
 * A reading pill of refracted glass: a ring that fills as you read, a
 * label that follows the section you are in, and a click that takes you
 * back to the top.
 *
 * The label is read off the page rather than configured, so a long article
 * needs no table of contents to feed it: the pill finds the last heading
 * that has passed the reading line and names that.
 */

const R = 6.5;
const C = 2 * Math.PI * R;

export type ReadingProgressPillProps = {
  /**
   * What is being read. Leave it out and the pill measures the window;
   * give it a scrolling element and it measures that instead, which is
   * what a pane or a preview needs.
   */
  scrollRef?: RefObject<HTMLElement | null>;
  /** Where the headings live. Defaults to the scrolling element itself. */
  contentRef?: RefObject<HTMLElement | null>;
  /** Which headings name a section. */
  headingSelector?: string;
  /** Shown before the first heading has passed the line. */
  fallbackLabel?: string;
  /** How far down the viewport a heading counts as current, 0 to 1. */
  line?: number;
  theme?: 'light' | 'dark';
  className?: string;
};

export default function ReadingProgressPill({
  scrollRef,
  contentRef,
  headingSelector = 'h2',
  fallbackLabel = 'Introduction',
  line = 0.4,
  theme = 'light',
  className = '',
}: ReadingProgressPillProps) {
  const [progress, setProgress] = useState(0);
  const [label, setLabel] = useState(fallbackLabel);
  const labelRef = useRef(fallbackLabel);

  const { ref, filter, style, sheen } = useLiquidGlass({
    rim: 12,
    scale: 28,
    spread: 0.04,
    mode: theme,
    tint: theme === 'dark' ? 'rgb(255 255 255 / 0.08)' : 'rgb(255 255 255 / 0.26)',
  });

  useEffect(() => {
    /* One rAF per frame at most. Scroll fires far more often than the
       screen refreshes, and every read here forces layout. */
    let raf = 0;

    const update = () => {
      raf = 0;
      const box = scrollRef?.current ?? null;
      const content = contentRef?.current ?? box;

      const top = box ? box.scrollTop : window.scrollY;
      const view = box ? box.clientHeight : window.innerHeight;
      const full = box ? box.scrollHeight : document.documentElement.scrollHeight;
      const max = full - view;
      setProgress(max > 0 ? Math.min(1, Math.max(0, top / max)) : 0);

      const root: ParentNode = content ?? document;
      const headings = Array.from(root.querySelectorAll<HTMLElement>(headingSelector));
      /* Measured against the scrolling box, not the window, so a pill
         inside a pane reads the same way as one on a page. */
      const origin = box ? box.getBoundingClientRect().top : 0;
      const mark = origin + view * line;
      const current = headings.filter((h) => h.getBoundingClientRect().top < mark).pop();
      const next = current?.textContent?.trim() || fallbackLabel;
      if (next !== labelRef.current) {
        labelRef.current = next;
        setLabel(next);
      }
    };

    const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

    const target: HTMLElement | Window = scrollRef?.current ?? window;
    target.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    /* After the content has rendered: on first paint the headings are
       often not laid out yet, and the pill would name the wrong one. */
    const t = window.setTimeout(update, 120);

    return () => {
      target.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      window.clearTimeout(t);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [scrollRef, contentRef, headingSelector, fallbackLabel, line]);

  const pct = Math.round(progress * 100);

  const toTop = () => {
    const smooth = !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const behavior: ScrollBehavior = smooth ? 'smooth' : 'auto';
    if (scrollRef?.current) scrollRef.current.scrollTo({ top: 0, behavior });
    else window.scrollTo({ top: 0, behavior });
  };

  return (
    <>
      {filter}
      <button
        ref={ref as React.Ref<HTMLButtonElement>}
        type="button"
        aria-label={`${label}. ${pct}% read. Back to top`}
        onClick={toTop}
        className={`flex h-9 max-w-full items-center gap-2.5 rounded-full px-4 text-[13px] font-semibold focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)] ${
          theme === 'dark' ? 'text-white' : 'text-neutral-900'
        } ${className}`}
        style={style}
      >
        {sheen}
        <svg aria-hidden viewBox="0 0 16 16" width="16" height="16" className="relative shrink-0 -rotate-90">
          <circle cx="8" cy="8" r={R} fill="none" stroke="currentColor" strokeOpacity="0.2" strokeWidth="1.8" />
          <circle
            cx="8" cy="8" r={R} fill="none" stroke={`var(--component-accent, ${theme === 'dark' ? '#4da3ff' : '#007aff'})`} strokeWidth="1.8" strokeLinecap="round"
            strokeDasharray={C} strokeDashoffset={C * (1 - progress)}
          />
        </svg>
        <span className="relative truncate">{label}</span>
      </button>
    </>
  );
}
