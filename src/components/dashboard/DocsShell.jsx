/**
 * The /components docs page: a scrolling documentation layout.
 *
 * Three columns on a wide screen - a grouped component nav on the left, the
 * document in the middle, an "On this page" rail on the right - under one
 * sticky header, modelled on liquidglass.onemorethink.dev/docs at the owner's
 * instruction (2026-12-12). It replaces the previous app-shell view, where the
 * demo filled a fixed viewport and code arrived in a side drawer off a dock.
 *
 * The page scrolls; the demo is a card inside it, with Preview / Code tabs.
 * Colour comes only from the component on show: the shell itself reads the
 * monochrome tokens in src/index.css (see src/Agent.md).
 */
import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  Github,
  Maximize2,
  Menu,
  Minimize2,
  Moon,
  Plus,
  RotateCw,
  Search,
  Sun,
  X,
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ComponentGallery from './ComponentGallery';
import { categories, findComponentBySlug } from '../docsRegistry';
import { getSiteTheme, setSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';
import ErrorBoundary from '../ui/ErrorBoundary';
import InstallSection, { CopyButton } from '../ui/InstallSection';
import DocumentationContent from '../ui/DocumentationContent';
import { getComponentDoc } from '../componentDocs';
import { highlightCode } from '../ui/CodeHighlight';
import { CardSkeleton, FolderCardSkeleton, GlowTextChipSkeleton } from '../ui/Skeleton';
import { useComponentSource } from './componentSource';
import { DitherSurface } from '../sections/gallery/DitherSurface';
/* gallery.css is the landing page's stylesheet; the docs shell loads it for one
   thing only - the `.rw-tokens` scope, which carries the --g-dither-* palettes
   the Get started action reads. Nothing here wears `.rw-gallery`, so none of
   the landing page's accent, background or light-mode lock applies. */
import '../../styles/gallery.css';
import '../../styles/docs.css';

const REPO_URL = 'https://github.com/palakonweb/Rewamp-UI';
const DOCS_SLUG = 'documentation';

/* The ramp the landing page's hero pill walks: the valley's day sky, the
   lighter blue above the mountains and the violet its clouds carry. Same five
   inks here, so the one dithered action on this page speaks the landing page's
   language exactly. See GalleryHero's PILL_RAMP. */
const CTA_RAMP = [4, 6, 2, 9, 8];

/**
 * Get started, as the dithered pill the landing page uses for its own action:
 * a DitherSurface canvas under a veil, white ink on top. `.rw-tokens` hands it
 * the --g-dither-* palettes it reads, without the landing page's accent or its
 * light-mode lock (see src/styles/gallery.css).
 */
function DitherCTA({ onClick, children }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rw-tokens g-cta-dither relative isolate hidden items-center overflow-hidden rounded-full px-3.5 py-[7px] text-[12.5px] font-semibold text-white cursor-pointer sm:inline-flex"
    >
      <DitherSurface palette="day" ramp={CTA_RAMP} cell={3} bias={0.46} speed={0.8} />
      <span aria-hidden className="g-cta-dither-veil pointer-events-none absolute inset-0 z-[1] rounded-full" />
      <span className="relative z-[2]">{children}</span>
    </button>
  );
}

/* ─────────────────────────── small shared pieces ─────────────────────────── */

function Tag({ children }) {
  return (
    <span className="shrink-0 rounded-full px-1.5 py-[1px] text-[9px] font-bold uppercase tracking-wide bg-[var(--accent)] text-[var(--accent-contrast)]">
      {children}
    </span>
  );
}

function GhostButton({ children, onClick, href, title, className = '' }) {
  const classes =
    'inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer ' +
    className;
  if (href) {
    return (
      <a href={href} target="_blank" rel="noreferrer" title={title} className={classes}>
        {children}
      </a>
    );
  }
  return (
    <button type="button" onClick={onClick} title={title} className={classes}>
      {children}
    </button>
  );
}

/** A copy control that reports back in place, for the page's action row. */
function CopyAction({ text, label, copiedLabel = 'Copied' }) {
  const [done, setDone] = useState(false);
  if (!text) return null;
  return (
    <GhostButton
      onClick={() => {
        navigator.clipboard.writeText(text);
        setDone(true);
        setTimeout(() => setDone(false), 2000);
      }}
      title={label}
    >
      {done ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
      <span>{done ? copiedLabel : label}</span>
    </GhostButton>
  );
}

function SectionHeading({ id, children, hint }) {
  return (
    <div className="mb-4 scroll-mt-24" id={id}>
      <h2 className="text-[20px] font-semibold tracking-[-0.01em] text-[var(--text-primary)]">{children}</h2>
      {hint && <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">{hint}</p>}
    </div>
  );
}

/** The "dip" code card used across the docs: grey tray, inset pane, footer reveal. */
function CodeCard({ code, label, theme, maxHeight = 520 }) {
  const isLight = theme === 'light';
  return (
    <div className={`rounded-[26px] p-2 pb-0 shadow-sm ${isLight ? 'bg-neutral-200' : 'bg-[#0C0C0C]'}`}>
      <div
        className={`overflow-auto rounded-2xl no-scrollbar ${isLight ? 'bg-white' : 'bg-[#181818]'}`}
        style={{ maxHeight }}
      >
        <pre className="whitespace-pre p-4 font-mono text-[12px] leading-[1.7]">
          {code ? highlightCode(code, theme) : <span className="text-[var(--text-subtle)]">// source unavailable</span>}
        </pre>
      </div>
      <div className="flex items-center justify-between px-3 py-3">
        <span className="font-mono text-[11px] text-[var(--text-subtle)]">{label}</span>
        <CopyButton text={code || ''} highlighted />
      </div>
    </div>
  );
}

function getComponentSkeleton(slug) {
  if (slug === 'glow-text-chip' || slug?.includes('chip')) return <GlowTextChipSkeleton />;
  if (slug?.includes('folder')) return <FolderCardSkeleton />;
  return <CardSkeleton />;
}

/* ──────────────────────────────── header ──────────────────────────────── */

function Header({ theme, onToggleTheme, onOpenNav, componentCount, onNavigate }) {
  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border)] bg-[var(--bg)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-[1500px] items-center gap-3 px-4 sm:px-6">
        <button
          type="button"
          onClick={onOpenNav}
          className="-ml-1 flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer lg:hidden"
          aria-label="Open navigation"
        >
          <Menu className="h-4.5 w-4.5" />
        </button>

        <button type="button" onClick={() => onNavigate('/')} className="flex items-center gap-2 cursor-pointer" title="Home">
          <img src="/logos/logo.svg" alt="" className="h-7 w-7 shrink-0 object-contain" />
          <span className="text-[15px] font-bold tracking-tight text-[var(--text-primary)]">RewampUI</span>
        </button>

        <span className="hidden rounded-full border border-[var(--border)] px-2 py-[3px] text-[10.5px] font-medium text-[var(--text-subtle)] sm:inline">
          {componentCount} components
        </span>

        <nav className="ml-auto hidden items-center gap-1 md:flex">
          <button
            type="button"
            onClick={() => onNavigate(`/components/${DOCS_SLUG}`)}
            className="rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Docs
          </button>
          <button
            type="button"
            onClick={() => onNavigate('/components')}
            className="rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            Components
          </button>
          <a
            href={`${REPO_URL}#readme`}
            target="_blank"
            rel="noreferrer"
            className="rounded-lg px-2.5 py-1.5 text-[13px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]"
          >
            For AI
          </a>
        </nav>

        <div className="ml-auto flex items-center gap-1 md:ml-2">
          <a
            href={REPO_URL}
            target="_blank"
            rel="noreferrer"
            title="GitHub"
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]"
          >
            <Github className="h-4 w-4" />
          </a>
          <button
            type="button"
            onClick={onToggleTheme}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <span className="ml-1">
            <DitherCTA onClick={() => onNavigate('/')}>Get started</DitherCTA>
          </span>
        </div>
      </div>
    </header>
  );
}

/* ──────────────────────────────── left nav ──────────────────────────────── */

function SidebarNav({ activeSlug, onSelect, query, setQuery, groups, componentCount }) {
  const activeRef = useRef(null);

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

      <div className="flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto no-scrollbar">
        <div>
          <h4 className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">Get started</h4>
          <NavLink label="Introduction" active={activeSlug === DOCS_SLUG} onClick={() => onSelect(DOCS_SLUG)} />
          <NavLink label="All components" active={activeSlug === null} onClick={() => onSelect(null)} />
        </div>

        {groups.map((group) => (
          <div key={group.id}>
            <h4 className="mb-1.5 px-2 text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">{group.name}</h4>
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
          <p className="px-2 text-[12.5px] text-[var(--text-subtle)]">Nothing matches “{query}”.</p>
        )}
      </div>
    </div>
  );
}

function NavLink({ label, tag, active, onClick, innerRef }) {
  return (
    <button
      ref={innerRef}
      type="button"
      onClick={onClick}
      className={`flex w-full items-center gap-2 rounded-lg px-2 py-[6px] text-left text-[13px] transition-colors cursor-pointer ${
        active
          ? 'bg-[var(--elevated)] font-semibold text-[var(--text-primary)]'
          : 'font-normal text-[var(--text-secondary)] hover:bg-[var(--elevated)] hover:text-[var(--text-primary)]'
      }`}
    >
      <span className="min-w-0 truncate">{label}</span>
      {tag && <Tag>{tag}</Tag>}
    </button>
  );
}

/* ───────────────────────────── on this page ───────────────────────────── */

function OnThisPage({ sections }) {
  const [active, setActive] = useState(sections[0]?.id);

  useEffect(() => {
    if (!sections.length) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: '-80px 0px -70% 0px', threshold: [0, 1] }
    );
    for (const s of sections) {
      const el = document.getElementById(s.id);
      if (el) observer.observe(el);
    }
    return () => observer.disconnect();
  }, [sections]);

  if (sections.length < 2) return null;

  return (
    <div className="flex flex-col gap-2 px-4 pt-7">
      <h4 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">On this page</h4>
      <nav className="flex flex-col border-l border-[var(--border)]">
        {sections.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            className={`-ml-px border-l py-1 pl-3 text-[12.5px] transition-colors ${
              active === s.id
                ? 'border-[var(--accent)] font-medium text-[var(--text-primary)]'
                : 'border-transparent text-[var(--text-subtle)] hover:text-[var(--text-primary)]'
            }`}
          >
            {s.label}
          </a>
        ))}
      </nav>
      <button
        type="button"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
        className="mt-2 self-start text-[12px] text-[var(--text-subtle)] transition-colors hover:text-[var(--text-primary)] cursor-pointer"
      >
        Back to top
      </button>
    </div>
  );
}

/* ────────────────────────────── sponsors ────────────────────────────── */

/**
 * The sponsor block in the archive's right corner: open slots, labelled as
 * open. The same rule the landing page's sponsor band follows - no invented
 * logos and no borrowed credibility. Fill a slot by giving it a name, an href
 * and optionally a logo under /public/logos, and it renders that instead of
 * the plus.
 */
const SPONSOR_SLOTS = [{ id: 1 }, { id: 2 }, { id: 3 }];

function SponsorRail() {
  const open = SPONSOR_SLOTS.filter((s) => !s.name).length;

  return (
    <div className="px-4 pt-7">
      <div className="rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-4">
        <h4 className="text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">Sponsors</h4>
        <p className="mt-2 text-[12.5px] leading-relaxed text-[var(--text-secondary)]">
          {open === SPONSOR_SLOTS.length
            ? 'Every slot is open. Put your brand beside the archive and help keep it free.'
            : 'Thanks to the people keeping this library free.'}
        </p>

        <div className="mt-3 grid grid-cols-3 gap-1.5">
          {SPONSOR_SLOTS.map((slot) =>
            slot.name ? (
              <a
                key={slot.id}
                href={slot.href}
                target="_blank"
                rel="noreferrer"
                title={slot.name}
                className="grid h-11 place-items-center rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-1 text-[11px] font-semibold text-[var(--text-primary)]"
              >
                {slot.logo ? <img src={slot.logo} alt={slot.name} className="h-5 w-auto object-contain" /> : slot.name}
              </a>
            ) : (
              <a
                key={slot.id}
                href={REPO_URL}
                target="_blank"
                rel="noreferrer"
                aria-label="Open sponsor slot"
                className="grid h-11 place-items-center rounded-lg border border-dashed border-[var(--border-strong)] text-[var(--text-subtle)] transition-colors hover:border-[var(--accent)] hover:text-[var(--text-primary)]"
              >
                <Plus className="h-3.5 w-3.5" />
              </a>
            )
          )}
        </div>

        <a
          href={REPO_URL}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-[12px] font-medium text-[var(--text-primary)] underline decoration-[var(--border-strong)] underline-offset-2 hover:decoration-[var(--accent)]"
        >
          Become a sponsor <ExternalLink className="h-3 w-3" />
        </a>
      </div>
    </div>
  );
}

/* ───────────────────────────── preview card ───────────────────────────── */

function PreviewCard({ slug, title, Component, code, fileName, theme }) {
  const [tab, setTab] = useState('preview');
  const [full, setFull] = useState(false);
  const [nonce, setNonce] = useState(0);

  useEffect(() => {
    if (!full) return;
    const onKey = (e) => e.key === 'Escape' && setFull(false);
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [full]);

  /* The showcases are drawn for a full stage and most of them size themselves
     with h-full, so the box they sit in needs a height of its own: an explicit
     16:10 panel, the same shape the old viewport shell gave them. Without it
     every component collapses to nothing. */
  const stage = (
    <div
      className={`flex w-full items-center justify-center overflow-hidden ${
        full ? 'h-full' : 'h-[340px] sm:h-auto sm:aspect-[16/10] sm:max-h-[560px]'
      } ${theme === 'light' ? 'bg-[#EAEAEA]' : 'bg-[#181818]'}`}
    >
      {/* The two suppressions the old shell carried, kept: a few showcases
          ship a blurred glow layer sized for a full page, and a few ship
          their own code card. Neither belongs on a stage this size. */}
      <div className="canvas-stage flex h-full w-full items-center justify-center p-3 sm:p-6 [&_.blur-3xl]:hidden [&_.shadow-sm:has(code)]:hidden">
        <ErrorBoundary key={`${slug}-${nonce}`}>
          <Suspense fallback={getComponentSkeleton(slug)}>
            <div className="animate-component-fade-in flex h-full w-full items-center justify-center overflow-visible">
              {Component ? <Component /> : null}
            </div>
          </Suspense>
        </ErrorBoundary>
      </div>
    </div>
  );

  return (
    <>
      <div className="overflow-hidden rounded-[20px] border border-[var(--border)] bg-[var(--surface)]">
        <div className="flex items-center gap-1 border-b border-[var(--border)] px-2 py-2">
          <div className="flex items-center gap-0.5">
            {['preview', 'code'].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => setTab(id)}
                className={`rounded-lg px-3 py-1.5 text-[12.5px] font-medium capitalize transition-colors cursor-pointer ${
                  tab === id
                    ? 'bg-[var(--elevated)] text-[var(--text-primary)]'
                    : 'text-[var(--text-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                {id}
              </button>
            ))}
          </div>
          <span className="ml-2 hidden min-w-0 truncate font-mono text-[11.5px] text-[var(--text-subtle)] sm:inline">{fileName}</span>
          <div className="ml-auto flex items-center gap-0.5">
            {tab === 'preview' && (
              <>
                <button
                  type="button"
                  onClick={() => setNonce((n) => n + 1)}
                  title="Replay"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <RotateCw className="h-3.5 w-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => setFull(true)}
                  title="Fullscreen"
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-subtle)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" />
                </button>
              </>
            )}
            {tab === 'code' && <CopyButton text={code || ''} />}
          </div>
        </div>

        {tab === 'preview' ? (
          stage
        ) : (
          <div className={`max-h-[560px] overflow-auto no-scrollbar ${theme === 'light' ? 'bg-white' : 'bg-[#181818]'}`}>
            <pre className="whitespace-pre p-4 font-mono text-[12px] leading-[1.7]">
              {code ? highlightCode(code, theme) : <span className="text-[var(--text-subtle)]">// source unavailable</span>}
            </pre>
          </div>
        )}
      </div>

      <AnimatePresence>
        {full && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] flex flex-col bg-[var(--bg)]"
          >
            <div className="flex h-12 shrink-0 items-center justify-between border-b border-[var(--border)] px-4">
              <span className="text-[13px] font-semibold text-[var(--text-primary)]">{title}</span>
              <button
                type="button"
                onClick={() => setFull(false)}
                className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-[var(--text-secondary)] transition-colors hover:bg-[var(--elevated)] hover:text-[var(--text-primary)] cursor-pointer"
              >
                <Minimize2 className="h-3.5 w-3.5" /> Close
              </button>
            </div>
            <div className="min-h-0 flex-1">{stage}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

/* ────────────────────────────── props table ────────────────────────────── */

function PropsTable({ props: rows }) {
  return (
    <div className="overflow-x-auto rounded-[16px] border border-[var(--border)]">
      <table className="w-full border-collapse text-left text-[13px]">
        <thead>
          <tr className="border-b border-[var(--border)] bg-[var(--elevated)]">
            <th className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">Prop</th>
            <th className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">Type</th>
            <th className="px-4 py-2.5 font-semibold text-[var(--text-primary)]">Description</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((p) => (
            <tr key={p.name} className="border-b border-[var(--border)] last:border-0 align-top">
              <td className="whitespace-nowrap px-4 py-3">
                <code className="rounded bg-[var(--sunken)] px-1.5 py-0.5 font-mono text-[12px] text-[var(--text-primary)]">{p.name}</code>
              </td>
              <td className="px-4 py-3">
                <code className="font-mono text-[11.5px] text-[var(--text-subtle)]">{p.type}</code>
              </td>
              <td className="px-4 py-3 leading-relaxed text-[var(--text-secondary)]">{p.description}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/* ─────────────────────────── prompt / description ─────────────────────────── */

function PromptProse({ text }) {
  return (
    <div className="space-y-3">
      {text
        .split('\n')
        .filter(Boolean)
        .map((line, i) => {
          const trimmed = line.trim();
          const isBullet = trimmed.startsWith('-');
          const isSub = /^\s{2,}-/.test(line);
          const body = isBullet ? trimmed.replace(/^-+\s*/, '') : trimmed;
          const inline = body.split(/(`[^`]+`)/g).map((part, j) =>
            part.startsWith('`') && part.endsWith('`') ? (
              <code key={j} className="rounded bg-[var(--sunken)] px-1 py-0.5 font-mono text-[11.5px] text-[var(--text-primary)]">
                {part.slice(1, -1)}
              </code>
            ) : (
              <React.Fragment key={j}>{part}</React.Fragment>
            )
          );

          if (isBullet) {
            return (
              <div key={i} className={`flex items-start gap-2.5 ${isSub ? 'ml-4' : ''}`}>
                <span className={`mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full ${isSub ? 'bg-[var(--border-strong)]' : 'bg-[var(--accent)]'}`} />
                <p className="text-[13.5px] leading-relaxed text-[var(--text-secondary)]">{inline}</p>
              </div>
            );
          }
          return (
            <p key={i} className="text-[14px] leading-relaxed text-[var(--text-primary)]">
              {inline}
            </p>
          );
        })}
    </div>
  );
}

/* ───────────────────────────── page footer ───────────────────────────── */

function DocsFooter({ onNavigate, groups }) {
  return (
    <footer className="mt-20 border-t border-[var(--border)] px-4 py-12 sm:px-6">
      <div className="mx-auto flex max-w-[1100px] flex-col gap-10 sm:flex-row sm:justify-between">
        <div className="max-w-[260px]">
          <div className="flex items-center gap-2">
            <img src="/logos/logo.svg" alt="" className="h-6 w-6 object-contain" />
            <span className="text-[14px] font-bold tracking-tight text-[var(--text-primary)]">RewampUI</span>
          </div>
          <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--text-secondary)]">
            React components you copy into your own codebase. Monochrome shell, colour where the component is the colour.
          </p>
        </div>

        <div className="flex gap-12">
          <div>
            <h5 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">Docs</h5>
            <ul className="space-y-1.5 text-[13px]">
              <li>
                <button type="button" onClick={() => onNavigate(`/components/${DOCS_SLUG}`)} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                  Introduction
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/components')} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                  All components
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate('/')} className="text-[var(--text-secondary)] hover:text-[var(--text-primary)] cursor-pointer">
                  Landing page
                </button>
              </li>
            </ul>
          </div>
          <div>
            <h5 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">Resources</h5>
            <ul className="space-y-1.5 text-[13px]">
              <li>
                <a href={REPO_URL} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  GitHub <ExternalLink className="h-3 w-3" />
                </a>
              </li>
              <li>
                <a href="https://x.com/palakonweb" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 text-[var(--text-secondary)] hover:text-[var(--text-primary)]">
                  X / Twitter <ExternalLink className="h-3 w-3" />
                </a>
              </li>
            </ul>
          </div>
          <div className="hidden sm:block">
            <h5 className="mb-2.5 text-[11px] font-semibold uppercase tracking-[0.09em] text-[var(--text-subtle)]">Categories</h5>
            <ul className="space-y-1.5 text-[13px]">
              {groups.slice(0, 5).map((g) => (
                <li key={g.id} className="text-[var(--text-secondary)]">
                  {g.name}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <p className="mx-auto mt-10 max-w-[1100px] text-[12px] text-[var(--text-subtle)]">
        MIT licensed. Built by Palak — palakonweb.
      </p>
    </footer>
  );
}

/* ──────────────────────────────── the shell ──────────────────────────────── */

export default function DocsShell() {
  const { slug } = useParams();
  const navigate = useNavigate();

  const [theme, setTheme] = useState(() => getSiteTheme());
  const [query, setQuery] = useState('');
  const [navOpen, setNavOpen] = useState(false);

  // No slug is the index: every component at once. 'documentation' is the prose.
  const isIndex = !slug;
  const isDocsView = slug === DOCS_SLUG;
  const activeSlug = isIndex ? null : slug;

  useEffect(() => {
    setSiteTheme(theme);
  }, [theme]);

  useEffect(() => {
    const onExternal = (e) => setTheme(e.detail.theme);
    window.addEventListener(SITE_THEME_EVENT, onExternal);
    return () => window.removeEventListener(SITE_THEME_EVENT, onExternal);
  }, []);

  // A new page starts at the top, like any document.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [slug]);

  const componentCount = useMemo(() => categories.reduce((n, c) => n + c.components.length, 0), []);

  const groups = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    return categories
      .map((cat) => ({
        id: cat.id,
        name: cat.name,
        components: trimmed
          ? cat.components.filter((c) => c.title.toLowerCase().includes(trimmed) || c.slug.includes(trimmed))
          : cat.components,
      }))
      .filter((cat) => cat.components.length > 0);
  }, [query]);

  /** Flat component order, for prev/next. */
  const flat = useMemo(() => categories.flatMap((cat) => cat.components.map((c) => ({ slug: c.slug, title: c.title }))), []);
  const position = flat.findIndex((c) => c.slug === activeSlug);
  const prev = position > 0 ? flat[position - 1] : null;
  const next = position >= 0 && position < flat.length - 1 ? flat[position + 1] : null;

  const found = useMemo(() => (activeSlug && !isDocsView ? findComponentBySlug(activeSlug) : null), [activeSlug, isDocsView]);
  const entry = found?.entry || null;
  const doc = useMemo(() => (activeSlug ? getComponentDoc(activeSlug) : null), [activeSlug]);
  const sourceInfo = useComponentSource(entry, activeSlug, Boolean(entry));

  const categoryName = found?.category?.name || 'Components';

  const onSelect = useCallback(
    (nextSlug) => {
      navigate(nextSlug ? `/components/${nextSlug}` : '/components');
      setNavOpen(false);
    },
    [navigate]
  );

  const sections = useMemo(() => {
    if (isIndex || isDocsView) return [];
    const list = [{ id: 'preview', label: 'Preview' }];
    if (doc?.interaction || sourceInfo.prompt) list.push({ id: 'how-it-works', label: 'How it works' });
    list.push({ id: 'installation', label: 'Installation' });
    list.push({ id: 'usage', label: 'Usage' });
    if (sourceInfo.css) list.push({ id: 'styles', label: 'Styles' });
    list.push({ id: 'api-reference', label: 'API reference' });
    list.push({ id: 'dependencies', label: 'Dependencies' });
    return list;
  }, [isIndex, isDocsView, doc, sourceInfo.prompt, sourceInfo.css]);

  const fileName = useMemo(() => {
    const base = (entry?.title || 'component').replace(/\s+/g, '');
    return `${base.charAt(0).toLowerCase()}${base.slice(1)}.tsx`;
  }, [entry]);

  /** What "Copy page" hands over: the page as markdown, for pasting at an agent. */
  const pageMarkdown = useMemo(() => {
    if (!entry) return '';
    const lines = [`# ${entry.title}`, ''];
    if (doc?.description) lines.push(doc.description, '');
    if (doc?.interaction) lines.push(`## How it works`, doc.interaction, '');
    lines.push('## Installation', '```sh', `npx rewampui@latest add ${activeSlug}`, '```', '');
    if (sourceInfo.usage) lines.push('## Usage', '```tsx', sourceInfo.usage, '```', '');
    if (doc?.props?.length) {
      lines.push('## Props', '', '| Prop | Type | Description |', '| --- | --- | --- |');
      for (const p of doc.props) lines.push(`| \`${p.name}\` | \`${p.type}\` | ${p.description} |`);
      lines.push('');
    }
    if (sourceInfo.code) lines.push('## Source', '```tsx', sourceInfo.code, '```');
    return lines.join('\n');
  }, [entry, doc, activeSlug, sourceInfo.usage, sourceInfo.code]);

  const sidebar = (
    <SidebarNav
      activeSlug={isIndex ? null : activeSlug}
      onSelect={onSelect}
      query={query}
      setQuery={setQuery}
      groups={groups}
      componentCount={componentCount}
    />
  );

  return (
    <div className="rw-docs min-h-screen bg-[var(--bg)] text-[var(--text-primary)]">
      <Header
        theme={theme}
        onToggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
        onOpenNav={() => setNavOpen(true)}
        componentCount={componentCount}
        onNavigate={navigate}
      />

      {/* Mobile nav drawer */}
      <AnimatePresence>
        {navOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setNavOpen(false)}
              className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs lg:hidden"
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 left-0 z-50 flex w-[290px] flex-col border-r border-[var(--border)] bg-[var(--bg)] lg:hidden"
            >
              <div className="flex h-14 shrink-0 items-center justify-between border-b border-[var(--border)] px-4">
                <span className="text-[14px] font-bold tracking-tight">Components</span>
                <button
                  type="button"
                  onClick={() => setNavOpen(false)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--elevated)] cursor-pointer"
                  aria-label="Close navigation"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="min-h-0 flex-1">{sidebar}</div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      <div className="mx-auto flex max-w-[1500px] items-start px-0 sm:px-6">
        {/* Left nav */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[268px] shrink-0 border-r border-[var(--border)] lg:block">
          {sidebar}
        </aside>

        {/* Document */}
        <main className="min-w-0 flex-1 px-4 pb-16 pt-8 sm:px-8 lg:px-12">
          <div className={`mx-auto ${isIndex ? 'max-w-[1100px]' : 'max-w-[780px]'}`}>
            {isIndex ? (
              <ComponentGallery embedded theme={theme} query={query} onOpen={(nextSlug) => onSelect(nextSlug)} />
            ) : isDocsView ? (
              <DocumentationContent />
            ) : !entry ? (
              <div className="py-24 text-center">
                <h1 className="text-[22px] font-semibold">No component at this address</h1>
                <p className="mt-2 text-[14px] text-[var(--text-secondary)]">
                  <button type="button" onClick={() => onSelect(null)} className="underline cursor-pointer">
                    Browse all components
                  </button>
                </p>
              </div>
            ) : (
              <article>
                {/* Breadcrumb + step arrows */}
                <div className="mb-3 flex items-center gap-2">
                  <span className="text-[12.5px] font-medium text-[var(--text-subtle)]">{categoryName}</span>
                  <div className="ml-auto flex items-center gap-1">
                    <button
                      type="button"
                      disabled={!prev}
                      onClick={() => prev && onSelect(prev.slug)}
                      title={prev ? prev.title : 'First component'}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-subtle)] transition-colors enabled:hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={!next}
                      onClick={() => next && onSelect(next.slug)}
                      title={next ? next.title : 'Last component'}
                      className="flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--text-subtle)] transition-colors enabled:hover:text-[var(--text-primary)] disabled:opacity-40 cursor-pointer disabled:cursor-default"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="text-[32px] font-bold leading-tight tracking-[-0.02em] text-[var(--text-primary)]">{entry.title}</h1>
                  {entry.isNew && <Tag>New</Tag>}
                </div>

                {doc?.description && (
                  <p className="mt-2.5 text-[15px] leading-relaxed text-[var(--text-secondary)]">{doc.description}</p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  <CopyAction text={pageMarkdown} label="Copy page" />
                  <CopyAction text={sourceInfo.prompt} label="Copy prompt" />
                  <GhostButton href={`${REPO_URL}/tree/main/src/components/ui`} title="View on GitHub">
                    <Github className="h-3.5 w-3.5" /> Source
                  </GhostButton>
                </div>

                {/* Preview */}
                <div id="preview" className="mt-7 scroll-mt-24">
                  <PreviewCard
                    key={activeSlug}
                    slug={activeSlug}
                    title={entry.title}
                    Component={entry.Component}
                    code={sourceInfo.code}
                    fileName={fileName}
                    theme={theme}
                  />
                </div>

                {/* How it works */}
                {(doc?.interaction || sourceInfo.prompt) && (
                  <section className="mt-14">
                    <SectionHeading id="how-it-works">How it works</SectionHeading>
                    {doc?.interaction ? (
                      <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">{doc.interaction}</p>
                    ) : (
                      <PromptProse text={sourceInfo.prompt} />
                    )}
                  </section>
                )}

                {/* Installation */}
                <section className="mt-14">
                  <SectionHeading id="installation" hint="Adds the component's files to your project, with its dependencies.">
                    Installation
                  </SectionHeading>
                  <InstallSection
                    componentName={activeSlug}
                    npmDependencies={sourceInfo.dependencies}
                    sourceCode={sourceInfo.code}
                    usageSnippet={sourceInfo.usage}
                    theme={theme}
                  />
                </section>

                {/* Usage */}
                <section className="mt-14">
                  <SectionHeading id="usage">Usage</SectionHeading>
                  <CodeCard code={sourceInfo.usage} label="app.tsx" theme={theme} maxHeight={360} />
                </section>

                {/* Styles */}
                {sourceInfo.css && (
                  <section className="mt-14">
                    <SectionHeading id="styles" hint="This component ships a stylesheet. Copy it beside the component file.">
                      Styles
                    </SectionHeading>
                    <CodeCard code={sourceInfo.css} label="styles.css" theme={theme} maxHeight={360} />
                  </section>
                )}

                {/* API reference */}
                <section className="mt-14">
                  <SectionHeading id="api-reference">API reference</SectionHeading>
                  {doc?.props?.length ? (
                    <PropsTable props={doc.props} />
                  ) : (
                    <p className="text-[14px] leading-relaxed text-[var(--text-secondary)]">
                      A self-contained demo: it takes no props. Edit the values in the source once you have copied it.
                    </p>
                  )}
                </section>

                {/* Dependencies */}
                <section className="mt-14">
                  <SectionHeading id="dependencies">Dependencies</SectionHeading>
                  <div className="flex flex-wrap gap-1.5">
                    {(sourceInfo.dependencies.length ? sourceInfo.dependencies : ['none']).map((dep) => (
                      <code
                        key={dep}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--elevated)] px-2.5 py-1 font-mono text-[11.5px] text-[var(--text-secondary)]"
                      >
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent)]" />
                        {dep}
                      </code>
                    ))}
                  </div>
                </section>

                {/* Pagination */}
                <nav className="mt-16 flex items-stretch gap-3 border-t border-[var(--border)] pt-8">
                  {prev ? (
                    <button
                      type="button"
                      onClick={() => onSelect(prev.slug)}
                      className="group flex min-w-0 flex-1 flex-col items-start gap-0.5 rounded-xl border border-[var(--border)] px-4 py-3 text-left transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      <span className="text-[11.5px] text-[var(--text-subtle)]">Previous</span>
                      <span className="w-full truncate text-[13.5px] font-medium text-[var(--text-primary)]">{prev.title}</span>
                    </button>
                  ) : (
                    <div className="flex-1" />
                  )}
                  {next ? (
                    <button
                      type="button"
                      onClick={() => onSelect(next.slug)}
                      className="group flex min-w-0 flex-1 flex-col items-end gap-0.5 rounded-xl border border-[var(--border)] px-4 py-3 text-right transition-colors hover:border-[var(--border-strong)] cursor-pointer"
                    >
                      <span className="text-[11.5px] text-[var(--text-subtle)]">Next</span>
                      <span className="w-full truncate text-[13.5px] font-medium text-[var(--text-primary)]">{next.title}</span>
                    </button>
                  ) : (
                    <div className="flex-1" />
                  )}
                </nav>
              </article>
            )}
          </div>
        </main>

        {/* On this page */}
        {/* Right rail: the page's own anchors on a component page, the sponsor
            block in the archive's corner where there are none. */}
        <aside className="sticky top-14 hidden h-[calc(100vh-3.5rem)] w-[240px] shrink-0 overflow-y-auto no-scrollbar xl:block">
          {isIndex ? <SponsorRail /> : <OnThisPage sections={sections} />}
        </aside>
      </div>

      <DocsFooter onNavigate={navigate} groups={categories} />
    </div>
  );
}
