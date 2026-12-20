import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { LayoutTemplate, Zap, Github, Twitter } from 'lucide-react';
import { highlightCode } from '../../lib/highlightCode';
import { CopyButton } from './InstallSection';
import { getSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

/** Tracks the site-wide light/dark theme so this content's cards can match it. */
function useSiteTheme() {
  const [theme, setTheme] = useState(getSiteTheme());
  useEffect(() => {
    const onChange = (e) => setTheme(e.detail?.theme || getSiteTheme());
    window.addEventListener(SITE_THEME_EVENT, onChange);
    return () => window.removeEventListener(SITE_THEME_EVENT, onChange);
  }, []);
  return theme;
}

// "Dip" card: a tray sits behind everything; the code pane is inset with an
// even margin on top/left/right but no margin at the bottom, so the tray
// peeks out only below as a thick rounded footer reveal carrying the
// filename + a highlighted Copy action. Adapts to the site's light/dark mode.
function CodeCard({ label, footerRight, copyText, className = '', children }) {
  const theme = useSiteTheme();
  const isLight = theme !== 'dark';
  return (
    <div className={`rounded-[26px] p-2 pb-0 shadow-sm ${isLight ? 'bg-neutral-200' : 'bg-[#0C0C0C]'} ${className}`}>
      {/* Copy sits in the frame's own footer, at the far right, across
          from the filename (owner's instruction, 2026-12-19). It used
          to float on the code itself at the top right, which put a
          solid pill over the first line of every snippet and cost the
          code a 96px right inset to clear it. The card has a tray
          under the code already; the button belongs in it. */}
      <div className={`relative rounded-2xl ${isLight ? 'bg-white' : 'bg-[#181818]'}`}>
        <div className="p-4 overflow-x-auto no-scrollbar">
          {children}
        </div>
      </div>
      <div className="flex items-center justify-between flex-wrap gap-y-2 gap-x-3 px-3 py-2.5">
        <span className={`text-[11px] font-mono ${isLight ? 'text-neutral-500' : 'text-neutral-400'}`}>{label}</span>
        <div className="flex items-center gap-2 flex-wrap">
          {footerRight}
          {copyText && <CopyButton text={copyText} highlighted />}
        </div>
      </div>
    </div>
  );
}

const CLI_RUNNERS = [
  { id: 'npm', label: 'npm', runner: 'npx' },
  { id: 'pnpm', label: 'pnpm', runner: 'pnpm dlx' },
  { id: 'bun', label: 'bun', runner: 'bunx' },
  { id: 'yarn', label: 'yarn', runner: 'yarn dlx' },
];

/* ═══════════════════════════════════════════════════════════════════
   The documentation, set as a long read.

   It used to be a reference wall: a display title in caps, a serif
   italic lede, an eyebrow over every section, a 3xl heading under
   that, and a rule between each one. Five devices all saying "a new
   section starts here", which is four more than a reader needs.

   It is now the same reading layout as the writing on the portfolio
   - a quiet rail on the left for where you are, and one narrow column
   beside it: 16px type at 1.75, headings in sentence case that trail
   off into a hairline. The eyebrows became the rail, which is where
   that information was useful; the rules went with the hairlines.

   No outer nav, sidebar or footer, so it can be dropped into any
   shell (the standalone DocumentationPage, or RewampShowcase's canvas
   stage when "documentation" is the active slug).
   ═══════════════════════════════════════════════════════════════════ */

export default function DocumentationContent() {
  const [cliPm, setCliPm] = useState('npm');
  const activeCliRunner = CLI_RUNNERS.find((p) => p.id === cliPm).runner;
  const theme = useSiteTheme();
  const codeTheme = theme === 'dark' ? 'dark' : 'light';

  return (
    <motion.div
      data-article
      className="rw-read"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <div className="flex justify-center">
        <div className="min-w-0 max-w-[600px]">
          <header>
            <h1 className="text-[var(--text)]">Documentation</h1>
            <p className="!mt-3 !text-[18px] !leading-[1.6] !text-[var(--text-2)]">
              Everything you need to build stunning, agency-grade React applications
              using Rewamp UI.
            </p>
          </header>

      <section id="introduction" >
        <h2>Introduction</h2>
        <p>
          Rewamp UI is not just a component library; it's a design system built for the modern web. Inspired by the absolute best in the industry (Aceternity, Linear, Vercel), Rewamp UI provides a set of highly interactive, physically-accurate, and beautifully styled components that you can drop directly into your React codebase.
        </p>

        <div className="grid sm:grid-cols-2 gap-4 mt-8">
          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <LayoutTemplate size={20} className="text-[var(--text-2)] mb-4" />
            <h3 className="text-sm font-semibold mb-2 text-[var(--text)]">Any Package Manager</h3>
            <p>Install components with a single command via npm, pnpm, yarn, or bun. The CLI drops the source straight into your project.</p>
          </div>
          <div className="p-5 rounded-2xl border border-[var(--border)] bg-[var(--surface)] shadow-sm">
            <Zap size={20} className="text-[var(--text-2)] mb-4" />
            <h3 className="text-sm font-semibold mb-2 text-[var(--text)]">Framer Motion Physics</h3>
            <p>Every interaction is built using mathematically accurate spring physics for a premium feel.</p>
          </div>
        </div>
      </section>

      <section id="installation" >
        <h2>Installation</h2>
        <p>
          To use Rewamp UI components, you need a React environment with Tailwind CSS and Framer Motion installed.
        </p>

        <CodeCard
          label="Terminal"
          className="mb-8"
          copyText="npm install framer-motion lucide-react clsx tailwind-merge"
        >
          <pre className="text-[13px] font-mono whitespace-pre">{highlightCode('npm install framer-motion lucide-react clsx tailwind-merge', codeTheme)}</pre>
        </CodeCard>

        <h3>Utility Setup</h3>
        <p>
          Many of our advanced components use a `cn` utility to merge Tailwind classes cleanly. Create a `utils.js` file in your `lib` folder:
        </p>

        <CodeCard
          label="lib/utils.js"
          copyText={`import { clsx } from "clsx";\nimport { twMerge } from "tailwind-merge";\n\nexport function cn(...inputs) {\n  return twMerge(clsx(inputs));\n}`}
        >
          <pre className="text-[13px] font-mono leading-[1.7] whitespace-pre">{highlightCode(
`import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}`, codeTheme)}</pre>
        </CodeCard>
      </section>

      <section id="cli" >
        <h2>CLI Workflow</h2>
        <p>
          Skip the manual copy-paste. The <code>rewampui</code> CLI
          drops a component's source file and its dependencies straight into your project with one command.
        </p>

        <CodeCard
          label="Terminal"
          className="mb-6"
          copyText={`${activeCliRunner} rewampui add liquid-boost\n${activeCliRunner} rewampui add liquid-faq liquid-todo\n${activeCliRunner} rewampui add --all`}
          footerRight={
            <div className="flex items-center gap-1">
              {CLI_RUNNERS.map((p) => (
                <button
                  key={p.id}
                  onClick={() => setCliPm(p.id)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono transition-colors ${
                    cliPm === p.id ? '' : 'text-[var(--text-2)] hover:text-[var(--text)]'
                  }`}
                  style={cliPm === p.id
                    ? { background: 'var(--accent)', color: 'var(--accent-contrast)' }
                    : undefined}
                >
                  {p.label}
                </button>
              ))}
            </div>
          }
        >
          <pre className="text-[13px] font-mono leading-[1.9] whitespace-pre">{highlightCode(
`${activeCliRunner} rewampui add liquid-boost
${activeCliRunner} rewampui add liquid-faq liquid-todo
${activeCliRunner} rewampui add --all`, codeTheme)}</pre>
        </CodeCard>

        <p>
          <code>add &lt;component...&gt;</code> accepts one or
          more slugs from the registry; <code>--all</code> installs
          every component at once. Requires Node 18+.
        </p>
      </section>

      <section id="framer-motion" >
        <h2>Framer Motion</h2>
        <p>
          Every interactive component in Rewamp UI is driven by Framer Motion springs rather than CSS transitions.
          Spring physics (stiffness, damping, mass) react naturally to interruption: dragging, re-hovering, or
          toggling mid-animation never snaps or resets, it just retargets from the current velocity.
        </p>
        <CodeCard
          label="example.jsx"
          copyText={`import { motion } from "framer-motion";\n\n<motion.div\n  layout\n  transition={{ type: "spring", stiffness: 350, damping: 32 }}\n/>`}
        >
          <pre className="text-[13px] font-mono leading-[1.7] whitespace-pre">{highlightCode(
`import { motion } from "framer-motion";

<motion.div
  layout
  transition={{ type: "spring", stiffness: 350, damping: 32 }}
/>`, codeTheme)}</pre>
        </CodeCard>
      </section>

      <section id="tailwind" >
        <h2>Tailwind CSS</h2>
        <p>
          Styling is utility-first with Tailwind CSS 4, with no separate stylesheet per component. Every reusable
          token (background, surface, border, text, accent) is exposed as a CSS variable in <code>index.css</code>,
          so components read <code>bg-[var(--surface)]</code> instead
          of a hardcoded color, which is what lets the entire library switch between light and dark mode instantly.
        </p>
        <p>
          Class strings are merged with the <code>cn()</code> utility
          (see Installation above) so conditional and override classes never collide.
        </p>
      </section>

      <section id="glassmorphism" >
        <h2>Glassmorphism</h2>
        <p>
          The frosted-glass look used across docks, panels, and floating navbars comes from layering a translucent
          background, a backdrop blur, and a soft inner highlight border. It's never a flat semi-transparent fill on
          its own, which reads muddy against busy backgrounds.
        </p>
        <CodeCard
          label="glass.css"
          copyText={`.glass {\n  background: linear-gradient(180deg, rgba(255,255,255,0.7), rgba(255,255,255,0.4));\n  backdrop-filter: blur(24px);\n  border: 1px solid rgba(255,255,255,0.6);\n}`}
        >
          <pre className="text-[13px] font-mono leading-[1.7] whitespace-pre">{highlightCode(
`.glass {
  background: linear-gradient(180deg, rgba(255,255,255,0.7), rgba(255,255,255,0.4));
  backdrop-filter: blur(24px);
  border: 1px solid rgba(255,255,255,0.6);
}`, codeTheme)}</pre>
        </CodeCard>
      </section>

      <section id="credits" >
        <h2>Credits & Attribution</h2>
        <p>
          Every component in this library is a study, remix, or homage - none of it is claimed as original work.
          Rewamp UI exists because of the incredible open-source design work already out there from the goats of the
          internet. This project simply collects, adapts, and re-implements those ideas in one place for convenience.
        </p>
        <p>
          Made with love by <span className="font-semibold text-[var(--text)]">Palak</span>, aka{' '}
          <span className="font-semibold text-[var(--text)]">palakonweb</span>.
        </p>
        <div className="flex flex-wrap gap-3">
          <a
            href="https://github.com/palakonweb"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] font-medium text-[var(--text)] hover:bg-[var(--elevated)] transition-colors"
          >
            <Github size={15} />
            github.com/palakonweb
          </a>
          <a
            href="https://x.com/palakonweb"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] text-[13px] font-medium text-[var(--text)] hover:bg-[var(--elevated)] transition-colors"
          >
            <Twitter size={15} />
            x.com/palakonweb
          </a>
        </div>
          </section>
        </div>
      </div>
    </motion.div>
  );
}
