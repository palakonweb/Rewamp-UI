"use client";

/**
 * CommandSearch — a collapsed search pill that expands into a command palette:
 * a "Go to" list when empty, then a search row, debounced async project
 * results with skeletons, and matching tools. Full keyboard support, "/" to
 * focus, click-outside to close, and a height-animated panel.
 *
 * Monochrome (AGENTS.md): swatches are told apart by tone, not hue - tool
 * marks step down the dark end of the grey ramp with white initials, project
 * thumbnails sit at the light end with a hairline ring so they stay visible
 * on a white surface.
 */

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";

/* ---------- Types ---------- */

export type GotoItem = { label: string; href?: string };
export type Tool = { name: string; category: string; icon?: ReactNode; color?: string; href?: string };
export type Project = { id: string; name: string; thumb?: string; color?: string; href?: string };

export type Selection =
  | { kind: "search"; query: string }
  | { kind: "goto"; item: GotoItem }
  | { kind: "tool"; item: Tool }
  | { kind: "project"; item: Project };

export type CommandSearchProps = {
  gotoItems?: GotoItem[];
  tools?: Tool[];
  /** Async project lookup. Skeletons show while it runs. */
  fetchProjects?: (query: string, signal: AbortSignal) => Promise<Project[]>;
  onSelect?: (s: Selection) => void;
  placeholder?: string;
  debounceMs?: number;
  maxProjects?: number;
  maxTools?: number;
  /** Index highlighted in the "Go to" list when empty. */
  defaultActive?: number;
  autoFocus?: boolean;
  /** Width of the expanded card in px. */
  width?: number;
  className?: string;
};

/* ---------- Defaults (replace with your data) ---------- */

const DEFAULT_GOTO: GotoItem[] = [
  { label: "Surprise me" }, { label: "Browse components" }, { label: "Documentation" },
  { label: "Getting started" }, { label: "Install the CLI" }, { label: "Categories" },
  { label: "What's new" }, { label: "GitHub" },
];

// Tool marks step down the dark end of the ramp. Every step still clears 4.5:1
// against the white initial sitting on it.
const DEFAULT_TOOLS: Tool[] = [
  { name: "Soft Aurora", category: "Backgrounds", color: "#0A0A0A" },
  { name: "Expanding Nav", category: "Navbars", color: "#171717" },
  { name: "Gloss Button", category: "Buttons", color: "#262626" },
  { name: "Marbled Fluid Orb", category: "UI for AI", color: "#404040" },
  { name: "Receipt Printer", category: "Cards", color: "#525252" },
  { name: "Cat Badge", category: "UI for AI", color: "#6B6B6B" },
];

// Stand-ins for async results - a saved page, a section, a layout.
const SAMPLE_PROJECTS: Project[] = [
  { id: "1", name: "Cat of the day page", color: "#E5E5E5" },
  { id: "2", name: "Nap tracker layout", color: "#D4D4D4" },
  { id: "3", name: "Treat shop section", color: "#EDEDED" },
  { id: "4", name: "Litter dashboard shell", color: "#DBDBDB" },
];

const words = (q: string) => q.toLowerCase().split(/\s+/).filter((w) => w.length > 1);
const matches = (text: string, q: string) => words(q).some((w) => text.toLowerCase().includes(w));

const sampleFetch = (q: string, signal: AbortSignal) =>
  new Promise<Project[]>((resolve, reject) => {
    const t = setTimeout(() => resolve(SAMPLE_PROJECTS.filter((p) => matches(p.name, q))), 500);
    signal.addEventListener("abort", () => { clearTimeout(t); reject(new DOMException("Aborted", "AbortError")); });
  });

/* ---------- Icons ---------- */

const SearchIcon = ({ className = "" }: { className?: string }) => (
  <svg className={className} width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
    <circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" />
  </svg>
);
const EnterIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M20 5v7a3 3 0 0 1-3 3H5" /><path d="m9 11-4 4 4 4" />
  </svg>
);
const ArrowIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" aria-hidden>
    <path d="M7 17 17 7M8 7h9v9" />
  </svg>
);

/* ---------- Presentational pieces (module scope, so rows never remount) ---------- */

const Label = ({ children }: { children: ReactNode }) => (
  <div className="px-2.5 pb-1 pt-1.5 text-[12.5px] font-medium text-neutral-500 dark:text-neutral-400">{children}</div>
);

const Section = ({ children }: { children: ReactNode }) => (
  <div className="pt-1.5 motion-safe:animate-[cmdIn_.18s_ease-out]">{children}</div>
);

/* ---------- Component ---------- */

export default function CommandSearch({
  gotoItems = DEFAULT_GOTO,
  tools = DEFAULT_TOOLS,
  fetchProjects = sampleFetch,
  onSelect,
  placeholder = "e.g. navbar, orb, button",
  debounceMs = 250,
  maxProjects = 3,
  maxTools = 4,
  defaultActive = 5,
  autoFocus = false,
  width = 420,
  className = "",
}: CommandSearchProps) {
  const listboxId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(defaultActive);
  const [loading, setLoading] = useState(false);
  const [projects, setProjects] = useState<Project[]>([]);
  const [height, setHeight] = useState<number>();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [open]);

  const q = query.trim();

  // Fetch projects (debounced, abortable)
  useEffect(() => {
    if (!q) { setLoading(false); setProjects([]); return; }
    setLoading(true);
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      fetchProjects(q, ctrl.signal)
        .then((r) => { setProjects(r); setLoading(false); })
        .catch((e) => { if (e?.name !== "AbortError") { setProjects([]); setLoading(false); } });
    }, debounceMs);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [q, fetchProjects, debounceMs]);

  const matchedTools = useMemo(
    () => (q ? tools.filter((t) => matches(`${t.name} ${t.category}`, q)).slice(0, maxTools) : []),
    [q, tools, maxTools],
  );

  // Hide tools once loading finishes with no projects and the query is long (as in the reference)
  const showTools = matchedTools.length > 0 && (loading || projects.length > 0 || q.length < 4);
  const shownProjects = loading ? [] : projects.slice(0, maxProjects);

  // Flat list of selectable items, in visual order
  const items: Selection[] = useMemo(() => {
    if (!q) return gotoItems.map((item) => ({ kind: "goto" as const, item }));
    return [
      { kind: "search" as const, query: q },
      ...shownProjects.map((item) => ({ kind: "project" as const, item })),
      ...(showTools ? matchedTools.map((item) => ({ kind: "tool" as const, item })) : []),
    ];
  }, [q, gotoItems, shownProjects, showTools, matchedTools]);

  // Keep active index in range; reset on query change
  useEffect(() => { setActive(q ? 0 : defaultActive); }, [q, defaultActive]);
  useEffect(() => { if (active > items.length - 1) setActive(Math.max(0, items.length - 1)); }, [items.length, active]);

  // Animate panel height
  useLayoutEffect(() => {
    const el = innerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setHeight(el.scrollHeight));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => { if (autoFocus) inputRef.current?.focus(); }, [autoFocus]);

  // "/" focuses the input
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") { e.preventDefault(); inputRef.current?.focus(); }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const choose = useCallback((i: number) => {
    const it = items[i];
    if (!it) return;
    onSelect?.(it);
    setOpen(false);
    inputRef.current?.blur();
  }, [items, onSelect]);

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (query) setQuery("");
      else { setOpen(false); inputRef.current?.blur(); }
      return;
    }
    if (!open) { if (e.key === "ArrowDown" || e.key === "Enter") { e.preventDefault(); setOpen(true); } return; }
    if (!items.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); setActive((a) => (a + 1) % items.length); }
    else if (e.key === "ArrowUp") { e.preventDefault(); setActive((a) => (a - 1 + items.length) % items.length); }
    else if (e.key === "Enter") { e.preventDefault(); choose(active); }
  };

  /* Rows take their index explicitly. The previous version derived it from a
     render-order counter inside a component declared in the render body,
     which remounted every row on each keystroke and let the index drift out
     of step with `items` - that was the hover flicker. */
  const rowProps = (i: number) => {
    const on = i === active;
    return {
      id: `${listboxId}-${i}`,
      role: "option" as const,
      "aria-selected": on,
      onMouseEnter: () => setActive(i),
      onMouseDown: (e: React.MouseEvent) => e.preventDefault(),
      onClick: () => choose(i),
      className: `flex min-h-[33px] cursor-pointer select-none items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-[15px] text-neutral-900 dark:text-neutral-100 ${
        on ? "bg-neutral-100 dark:bg-neutral-800" : ""
      }`,
    };
  };

  // Index offsets into `items`, mirroring the order it is built in above.
  const searchRow = 0;
  const projectsFrom = 1;
  const toolsFrom = projectsFrom + shownProjects.length;

  return (
    <div
      ref={rootRef}
      style={{ width: `min(${width}px, 100%)` }}
      className={`border border-neutral-200 bg-white p-1.5 shadow-[0_1px_2px_rgba(0,0,0,.04),0_8px_24px_-12px_rgba(0,0,0,.12)] transition-[border-radius] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] dark:border-neutral-800 dark:bg-neutral-900 ${
        open ? "rounded-[14px]" : "rounded-[22px]"
      } ${className}`}
    >
      <style>{`@keyframes cmdIn{from{opacity:0;transform:translateY(-2px)}}`}</style>

      {/* Input */}
      <label
        aria-label="Search"
        className={`flex h-9 cursor-text items-center gap-2 overflow-hidden rounded-[14px] px-2.5 transition-colors ${
          open ? "bg-neutral-100 dark:bg-neutral-800" : "bg-transparent"
        }`}
      >
        <SearchIcon className="shrink-0 text-neutral-400" />
        <input
          ref={inputRef}
          value={query}
          onChange={(e) => { setQuery(e.target.value); setOpen(true); }}
          onFocus={() => setOpen(true)}
          onClick={() => setOpen(true)}
          onKeyDown={onKeyDown}
          placeholder={placeholder}
          role="combobox"
          aria-expanded={open}
          aria-controls={listboxId}
          aria-activedescendant={open ? `${listboxId}-${active}` : undefined}
          autoComplete="off"
          spellCheck={false}
          className="h-full flex-1 bg-transparent text-base text-neutral-900 caret-[var(--component-accent,#007aff)] outline-none placeholder:text-neutral-400 dark:text-neutral-100"
        />
        {open && query && (
          <button
            type="button"
            onClick={() => { setQuery(""); inputRef.current?.focus(); }}
            className="text-[13px] text-neutral-400 hover:text-neutral-600 dark:hover:text-neutral-200"
          >
            Esc
          </button>
        )}
      </label>

      {/* Animated panel */}
      <div className={`overflow-hidden transition-[height] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] ${open ? "delay-100" : ""}`} style={{ height: open ? height : 0 }} aria-hidden={!open}>
        <div ref={innerRef} id={listboxId} role="listbox">
          {!q ? (
            <Section>
              <Label>Go to</Label>
              {gotoItems.map((g, i) => (
                <div key={g.label} {...rowProps(i)}>{g.label}</div>
              ))}
            </Section>
          ) : (
            <>
              <Section>
                <Label>Search</Label>
                <div {...rowProps(searchRow)}>
                  <SearchIcon />
                  <span className="truncate">Search for “{q}”</span>
                  <span className="ml-auto text-[var(--component-accent,#007aff)]"><EnterIcon /></span>
                </div>
              </Section>

              {loading && (
                <Section>
                  <Label>Projects</Label>
                  {[96, 140, 82].map((w) => (
                    <div key={w} className="flex h-[33px] items-center gap-2.5 px-2.5">
                      <span className="h-5 w-5 animate-pulse rounded-[5px] bg-neutral-100 dark:bg-neutral-800" />
                      <span className="h-2.5 animate-pulse rounded-md bg-neutral-100 dark:bg-neutral-800" style={{ width: w }} />
                    </div>
                  ))}
                </Section>
              )}

              {shownProjects.length > 0 && (
                <Section>
                  <Label>Projects</Label>
                  {shownProjects.map((p, i) => (
                    <div key={p.id} {...rowProps(projectsFrom + i)}>
                      {p.thumb ? (
                        <img src={p.thumb} alt="" className="h-5 w-5 shrink-0 rounded-[5px] object-cover" />
                      ) : (
                        <span
                          className="h-5 w-5 shrink-0 rounded-[5px] ring-1 ring-black/[0.06] dark:ring-white/10"
                          style={{ background: p.color ?? "#E5E5E5" }}
                        />
                      )}
                      <span className="truncate">{p.name}</span>
                    </div>
                  ))}
                </Section>
              )}

              {showTools && (
                <Section>
                  <Label>Tools</Label>
                  {matchedTools.map((t, i) => (
                    <div key={t.name} {...rowProps(toolsFrom + i)}>
                      {t.icon ?? (
                        <span
                          className="grid h-5 w-5 shrink-0 place-items-center rounded-[5px] text-[11px] font-semibold text-white"
                          style={{ background: t.color ?? "#404040" }}
                        >
                          {t.name[0]}
                        </span>
                      )}
                      <span className="truncate">
                        {t.name} <span className="text-neutral-500">· {t.category}</span>
                      </span>
                      <span className="ml-auto text-neutral-500"><ArrowIcon /></span>
                    </div>
                  ))}
                </Section>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
