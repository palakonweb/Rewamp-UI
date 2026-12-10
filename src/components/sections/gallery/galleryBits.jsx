import React, { useEffect, useRef, useState } from 'react';
import { Check, Copy } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════
   Small shared pieces. Components only, so Fast Refresh keeps working
   on this module - shared data lives in ./galleryData.js.
   ═══════════════════════════════════════════════════════════════════ */

/* One quiet fade-up as a band enters the viewport. An observer per
   band rather than a scroll listener, and it disconnects after the
   first crossing - nothing is watched once it has arrived. The
   transition itself lives in gallery.css (.g-reveal). */
export function Reveal({ children, delay = 0, className = '', ...rest }) {
  const ref = useRef(null);
  /* Without IntersectionObserver the band starts shown, rather than
     being stranded at opacity 0 with nothing to reveal it. */
  const [shown, setShown] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { rootMargin: '0px 0px -12% 0px', threshold: 0.05 }
    );

    io.observe(node);
    return () => io.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      data-shown={shown ? 'true' : 'false'}
      style={{ transitionDelay: delay ? `${delay}ms` : undefined }}
      className={`g-reveal ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}

/* A band's marker: "Fig 01 - Use cases". Small, tabular, quiet. */
export function Fig({ n, label }) {
  return (
    <p className="g-fig">
      <span className="tabular-nums">{n}</span>
      {label}
    </p>
  );
}

/* A section's heading block: a marker, the statement, and an optional
   second line in lighter ink. One size, one weight, lots of air. */
export function SectionHead({ fig, label, title, sub, action }) {
  return (
    <div className="flex flex-col gap-7 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 md:max-w-[34ch] md:flex-1">
        {fig ? <Fig n={fig} label={label} /> : null}
        <h2 className="mt-5 text-[clamp(1.6rem,2.9vw,2.4rem)] text-[var(--g-ink)]">{title}</h2>
        {sub ? <p className="mt-4 max-w-[48ch] text-[15px] text-[var(--g-ink-2)]">{sub}</p> : null}
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}

/* The install line: click anywhere to copy. 48px so it sits on the
   same baseline as the pill buttons beside it. */
export function CopyLine({ command, dark = false }) {
  const [copied, setCopied] = useState(false);

  const onCopy = async () => {
    try {
      await navigator.clipboard.writeText(command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      /* Clipboard blocked (insecure context or denied permission). The
         command stays selectable text, so fail quietly. */
    }
  };

  return (
    <button
      type="button"
      onClick={onCopy}
      aria-label={`Copy command: ${command}`}
      className={`group inline-flex h-12 max-w-full items-center gap-3 rounded-full border px-5 text-[14px] font-medium transition-colors ${
        dark
          ? 'border-white/20 text-white hover:border-white/50'
          : 'border-[var(--g-line-2)] text-[var(--g-ink-2)] hover:border-[var(--g-ink)] hover:text-[var(--g-ink)]'
      }`}
    >
      <span className="truncate">{command}</span>
      {copied ? <Check size={15} /> : <Copy size={15} className="opacity-60" />}
    </button>
  );
}

export default SectionHead;
