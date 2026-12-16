import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { HeroCardStage } from './HeroCardStage';
import { getSiteTheme, SITE_THEME_EVENT } from '../../lib/siteTheme';

// Was imported from GradientRevealTextShowcase, which has been removed along
// with the rest of the Text Animations category. The headline's sweep is the
// only thing this page used it for, so it lives here now.
function GradientText({ children, className }) {
  return (
    <motion.span
      className={className}
      style={{
        // Ink -> mid-grey -> ink. The mid stop has to be a genuinely lighter
        // grey (not --accent, which equals the ink ends) or the sweep is
        // invisible.
        backgroundImage:
          'linear-gradient(90deg, var(--text-primary), var(--neutral-400), var(--text-primary))',
        backgroundSize: '300% 100%',
        WebkitBackgroundClip: 'text',
        WebkitTextFillColor: 'transparent',
        backgroundClip: 'text',
      }}
      animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
      transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
    >
      {children}
    </motion.span>
  );
}

function GithubIcon() {
  return (
    <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M12 .5C5.65.5.5 5.65.5 12c0 5.08 3.29 9.39 7.86 10.91.58.11.79-.25.79-.55 0-.27-.01-1.17-.02-2.12-3.2.7-3.87-1.36-3.87-1.36-.52-1.33-1.28-1.68-1.28-1.68-1.04-.71.08-.7.08-.7 1.15.08 1.76 1.19 1.76 1.19 1.03 1.76 2.69 1.25 3.35.96.1-.75.4-1.25.72-1.54-2.55-.29-5.23-1.28-5.23-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11.1 11.1 0 0 1 2.89-.39c.98 0 1.97.13 2.89.39 2.2-1.49 3.16-1.18 3.16-1.18.63 1.59.24 2.76.12 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.25 5.67.41.35.78 1.05.78 2.12 0 1.54-.01 2.77-.01 3.15 0 .3.2.67.8.55A11.51 11.51 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

export function Hero() {
  const navigate = useNavigate();
  const [theme, setTheme] = useState(getSiteTheme);

  useEffect(() => {
    const handleThemeChange = (e) => {
      setTheme(e.detail?.theme || getSiteTheme());
    };
    window.addEventListener(SITE_THEME_EVENT, handleThemeChange);

    const observer = new MutationObserver(() => {
      setTheme(getSiteTheme());
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class'] });

    return () => {
      window.removeEventListener(SITE_THEME_EVENT, handleThemeChange);
      observer.disconnect();
    };
  }, []);

  const isDark = theme === 'dark';
  const logoSrc = isDark ? '/logos/darkmodelogo.png' : '/logos/logo-text.png';

  return (
    <main className="bg-[var(--bg)] text-[var(--text-primary)] relative flex min-h-dvh flex-col overflow-hidden lg:h-dvh transition-colors">
      {/* ─── Left: wordmark → headline → subtext → CTAs ─── */}
      <section className="relative z-10 flex flex-col justify-center px-6 pt-20 pb-10 sm:px-12 lg:h-full lg:w-[44%] lg:min-w-105 lg:items-center lg:px-12 lg:pt-0 lg:pb-0">
        {/* Shared coordinate frame: logo and copy share this box's left edge  - 
            logo pins to its top, copy centers vertically within it. */}
        <div className="relative w-full max-w-md lg:h-full">
          <div className="h-16 sm:h-20 w-auto -ml-2 lg:absolute lg:left-0 lg:top-10 mb-6 lg:mb-0 relative flex items-center">
            <motion.img
              key={logoSrc}
              src={logoSrc}
              alt="RewampUI"
              initial={{ opacity: 0, y: -4 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="h-16 sm:h-20 w-auto object-contain"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex w-full flex-col gap-8 lg:h-full lg:justify-center"
          >
            {/* Headline */}
            <h1 className="text-[44px] sm:text-[52px] font-bold leading-[1.05] tracking-tight text-[var(--text-primary)] font-sans normal-case">
              Components that <br />
              <GradientText>feel alive.</GradientText>
            </h1>

            {/* Pill CTAs. Hierarchy is carried by fill vs hairline, not hue:
                primary is solid ink, secondary is a bordered surface. Both
                share the same 44px outer height and 32px glyph disc so their
                baselines and cap-heights line up exactly. */}
            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={() => navigate('/components')}
                className="group inline-flex h-11 items-center gap-3 rounded-full bg-[var(--accent)] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[var(--accent-contrast)] shadow-sm transition-[transform,opacity] duration-200 hover:opacity-90 active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Browse Components
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent-contrast)] text-[var(--accent)] transition-transform duration-200 group-hover:translate-x-0.5">
                  <ArrowRight size={15} />
                </span>
              </button>

              <a
                href="https://github.com/palakonweb/Rewamp-UI"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex h-11 items-center gap-3 rounded-full border border-[var(--border-strong)] bg-[var(--surface)] py-1.5 pl-6 pr-1.5 text-sm font-semibold text-[var(--text-primary)] transition-[transform,border-color] duration-200 hover:border-[var(--accent)] active:scale-[0.98] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)]"
              >
                Star on GitHub
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--accent)] text-[var(--accent-contrast)] transition-transform duration-200 group-hover:translate-x-0.5">
                  <GithubIcon />
                </span>
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ─── Right: full-bleed animated component-card stage ─── */}
      <div className="relative h-[56dvh] w-full lg:absolute lg:inset-y-0 lg:right-0 lg:h-auto lg:w-[60%]">
        <HeroCardStage className="absolute inset-0" />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[var(--bg)] to-transparent lg:hidden"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute inset-y-0 left-0 hidden w-1/5 bg-gradient-to-r from-[var(--bg)] to-transparent lg:block"
        />
      </div>
    </main>
  );
}

export default Hero;
