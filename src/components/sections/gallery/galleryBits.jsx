import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';

/* ═══════════════════════════════════════════════════════════════════
   Small shared pieces. Components only, so Fast Refresh keeps working
   on this module - shared data lives in ./galleryData.js.
   ═══════════════════════════════════════════════════════════════════ */

/* A section's heading block: the big line, an optional second line in
   lighter ink, and an optional action on the right. */
export function SectionHead({ title, sub, action, align = 'left' }) {
  const centered = align === 'center';
  return (
    <div
      className={
        centered
          ? 'flex flex-col items-center text-center'
          : 'flex flex-col gap-5 md:flex-row md:items-end md:justify-between'
      }
    >
      <div className={centered ? 'max-w-[24ch]' : 'min-w-0 max-w-[30ch] md:flex-1'}>
        <h2 className="text-[clamp(1.75rem,3.2vw,2.75rem)] text-[var(--g-ink)]">{title}</h2>
        {sub ? (
          <p className="mt-3 max-w-[52ch] text-[15px] text-[var(--g-ink-2)]">{sub}</p>
        ) : null}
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
