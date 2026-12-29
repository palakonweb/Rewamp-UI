import { useState, type ReactNode } from 'react';
import { Blocks, Home, Cat, Moon, BookOpen, Sun } from 'lucide-react';

import { useLiquidGlass } from './liquidGlass';

/**
 * A floating pill of refracted glass with a theme switch at the end. One
 * raised disc marks the current page and slides to whichever you pick, and
 * every button names itself in a tooltip on hover and on keyboard focus.
 *
 * The glass is real refraction where the browser allows it: the rim bends
 * whatever scrolls behind the pill, with a faint colour fringe. Elsewhere
 * it falls back to a frosted blur and keeps its rim light.
 */

export type LiquidGlassNavItem = {
  /** The tooltip, and the button's accessible name. */
  label: string;
  /** An id you match against `active`. Defaults to the label. */
  id?: string;
  /** Rendered at 22px. */
  icon?: (size: number) => ReactNode;
  href?: string;
};

export type LiquidGlassNavProps = {
  items?: LiquidGlassNavItem[];
  /** The id (or label) of the current page. Leave it out and the nav holds its own. */
  active?: string;
  onSelect?: (id: string) => void;
  /** Leave it out and the nav holds its own. */
  theme?: 'light' | 'dark';
  onToggleTheme?: (next: 'light' | 'dark') => void;
  /** Drop the switch and the divider before it. */
  showThemeToggle?: boolean;
  className?: string;
};

const DEFAULT_ITEMS: LiquidGlassNavItem[] = [
  { label: 'Home', icon: (s) => <Home size={s} strokeWidth={1.6} aria-hidden /> },
  { label: 'Library', icon: (s) => <Blocks size={s} strokeWidth={1.6} aria-hidden /> },
  { label: 'Cats', icon: (s) => <Cat size={s} strokeWidth={1.6} aria-hidden /> },
  { label: 'Docs', icon: (s) => <BookOpen size={s} strokeWidth={1.6} aria-hidden /> },
];

/** The current page's icon. Set --component-accent to use your own colour. */
const ACCENT = { light: 'var(--component-accent, #007aff)', dark: 'var(--component-accent, #4da3ff)' };

/** Button size and the gap between buttons, in px: the disc travels by their sum. */
const SIZE = 44;
const GAP = 2;

/** Shared shape for everything inside the pill. */
const BUTTON =
  'group relative grid h-11 w-11 place-items-center rounded-full transition-[color,opacity,transform] duration-200 ease-out active:scale-95 motion-reduce:transition-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)]';

/** The tooltip: hidden until the button is hovered or focused. */
function Tip({ children, mode }: { children: ReactNode; mode: 'light' | 'dark' }) {
  return (
    <span
      role="tooltip"
      className={`pointer-events-none absolute left-1/2 top-full z-10 mt-2 -translate-x-1/2 translate-y-1 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-medium opacity-0 shadow-sm transition-[opacity,transform] duration-150 group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 ${
        mode === 'dark' ? 'bg-white text-neutral-900' : 'bg-neutral-900 text-white'
      }`}
    >
      {children}
    </span>
  );
}

export default function LiquidGlassNav({
  items = DEFAULT_ITEMS,
  active,
  onSelect,
  theme,
  onToggleTheme,
  showThemeToggle = true,
  className = '',
}: LiquidGlassNavProps) {
  const idOf = (item: LiquidGlassNavItem) => item.id ?? item.label;

  /* Uncontrolled unless told otherwise, so the component is one import on
     a page that has no router yet. */
  const [ownActive, setOwnActive] = useState(() => idOf(items[0] ?? { label: '' }));
  const [ownTheme, setOwnTheme] = useState<'light' | 'dark'>('light');
  const here = active ?? ownActive;
  const mode = theme ?? ownTheme;

  const { ref, filter, style, sheen } = useLiquidGlass({
    rim: 20,
    scale: 42,
    spread: 0.045,
    tint: mode === 'dark' ? 'rgb(255 255 255 / 0.07)' : 'rgb(255 255 255 / 0.22)',
    mode,
  });

  const at = items.findIndex((item) => idOf(item) === here);
  const ink = mode === 'dark' ? 'text-white' : 'text-neutral-900';

  return (
    <>
      {filter}
      <nav
        ref={ref as React.Ref<HTMLElement>}
        aria-label="Pages"
        className={`relative inline-block rounded-full p-1 transition-colors duration-300 ${ink} ${className}`}
        style={style}
      >
        {sheen}
        <ul className="relative flex items-center" style={{ gap: GAP }}>
          {at >= 0 && (
            <li
              aria-hidden
              className={`pointer-events-none absolute left-0 top-0 h-11 w-11 rounded-full ring-1 transition-transform duration-[420ms] ease-[cubic-bezier(0.3,1.3,0.5,1)] motion-reduce:transition-none ${
                mode === 'dark'
                  ? 'bg-white/14 ring-white/15 shadow-[inset_0_1px_0_rgb(255_255_255/0.25),0_6px_14px_-8px_rgb(0_0_0/0.6)]'
                  : 'bg-white/90 ring-white/40 shadow-[inset_0_1px_0_rgb(255_255_255/0.6),0_1px_2px_rgb(0_0_0/0.10),0_6px_14px_-8px_rgb(0_0_0/0.35)]'
              }`}
              style={{ transform: `translateX(${at * (SIZE + GAP)}px)` }}
            />
          )}
          {items.map((item) => {
            const id = idOf(item);
            const isHere = here === id;
            return (
              <li key={id} className="relative">
                <a
                  href={item.href ?? `#${id}`}
                  aria-label={item.label}
                  aria-current={isHere ? 'page' : undefined}
                  onClick={(e) => {
                    if (!item.href) e.preventDefault();
                    if (active === undefined) setOwnActive(id);
                    onSelect?.(id);
                  }}
                  className={`${BUTTON} ${isHere ? '' : 'opacity-70 hover:opacity-100'}`}
                  style={isHere ? { color: ACCENT[mode] } : undefined}
                >
                  {(item.icon ?? DEFAULT_ITEMS[0].icon!)(22)}
                  <Tip mode={mode}>{item.label}</Tip>
                </a>
              </li>
            );
          })}

          {showThemeToggle && (
            <>
              <li aria-hidden className="mx-1 h-5 w-px bg-current opacity-20" />
              <li className="relative">
                <button
                  type="button"
                  onClick={() => {
                    const next = mode === 'dark' ? 'light' : 'dark';
                    if (theme === undefined) setOwnTheme(next);
                    onToggleTheme?.(next);
                  }}
                  aria-label={mode === 'dark' ? 'Switch to light' : 'Switch to dark'}
                  className={`${BUTTON} opacity-70 hover:opacity-100`}
                >
                  {/* The icon is where the switch goes, as its label says. */}
                  {mode === 'dark' ? <Sun size={22} strokeWidth={1.6} aria-hidden /> : <Moon size={22} strokeWidth={1.6} aria-hidden />}
                  <Tip mode={mode}>{mode === 'dark' ? 'Light' : 'Dark'}</Tip>
                </button>
              </li>
            </>
          )}
        </ul>
      </nav>
    </>
  );
}
