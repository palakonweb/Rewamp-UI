/**
 * Hand-written "How to use" snippets, one per registry slug.
 *
 * These replace the old auto-generated fallback, which derived the import from
 * the gallery title and so produced code that does not run: the charts all live
 * in one GraphKit.tsx and are named exports, Health Stack's file is
 * HealthStackV2.tsx, Dither/Liquid Effort both come out of ThinkingEffort.tsx,
 * Receipt Printer's default export is the demo screen rather than the printer,
 * and the backgrounds sit under ui/backgrounds/. Every snippet below imports
 * exactly what `rewampui add <slug>` writes into src/components/ui.
 */
export const componentUsage = {
  // ── Animated Backgrounds ─────────────────────────────────────────────────
  'soft-aurora': `import SoftAuroraShowcase from "@/components/ui/SoftAuroraShowcase";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <SoftAuroraShowcase />
    </section>
  );
}`,
  'particle-wave': `import ParticleWaveShowcase from "@/components/ui/ParticleWaveShowcase";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <ParticleWaveShowcase />
    </section>
  );
}`,
  'hyperspeed-warp': `import HyperspeedWarpShowcase from "@/components/ui/HyperspeedWarpShowcase";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <HyperspeedWarpShowcase />
    </section>
  );
}`,
  'refracted-beams': `import RefractedBeamsShowcase from "@/components/ui/RefractedBeamsShowcase";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <RefractedBeamsShowcase />
    </section>
  );
}`,
  'pixel-snow-background': `import PixelSnow from "@/components/ui/backgrounds/PixelSnow";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden bg-[#0b1020]">
      <PixelSnow color="#ffffff" density={0.5} speed={1.2} wind={0.4} interactive />
      <div className="relative z-10 grid h-full place-items-center text-white">
        Winter release
      </div>
    </section>
  );
}

// The showcase file that ships beside it is the full demo:
// import PixelSnowBackgroundShowcase from "@/components/ui/PixelSnowBackgroundShowcase";`,
  'gradient-wave-background': `import GradientWaveBackground from "@/components/ui/backgrounds/GradientWaveBackground";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <GradientWaveBackground
        deepColor="#0a0812"
        midColor="#171421"
        lineColor="#e6def2"
        edgeColor="#7a6b9e"
        speed={0.4}
      />
    </section>
  );
}`,
  'pixel-cloud-background': `import PixelCloud from "@/components/ui/backgrounds/PixelCloud";

export default function Hero() {
  return (
    <section className="relative h-screen overflow-hidden">
      <PixelCloud
        cloudColor="#fbf8f2"
        skyTopColor="#3876ba"
        skyBottomColor="#8cbfe8"
        count={6}
        pixelSize={6}
      />
    </section>
  );
}`,

  // ── Buttons ──────────────────────────────────────────────────────────────
  'gloss-button': `import { GlossButton } from "@/components/ui/GlossButtonShowcase";

export default function Example() {
  return <GlossButton onClick={() => alert("Purr")}>Pet the cat</GlossButton>;
}`,
  'book-a-call-button': `import BookACallButton from "@/components/ui/BookACallButton";

export default function Example() {
  return (
    <BookACallButton
      avatarSrc="/avatar.jpg"
      theme="auto"
      onBook={() => window.open("https://cal.com/you/30min", "_blank")}
    />
  );
}`,
  'copy-code-button': `import { CopyCodeButton } from "@/components/ui/CopyCodeButton";

export default function Example() {
  return <CopyCodeButton code="B3E45S7T" />;
}`,
  'duration-book-call-button': `import { DurationBookCallButton } from "@/components/ui/DurationBookCallButton";

export default function Example() {
  return (
    <DurationBookCallButton
      initialDuration={30}
      theme="auto"
      onBook={(minutes) => console.log("booking", minutes, "minutes")}
    />
  );
}`,
  'pill-hover': `import PillHover from "@/components/ui/PillHover";

export default function Example() {
  return <PillHover label="View components" onClick={() => {}} />;
}`,

  // ── Toggles ──────────────────────────────────────────────────────────────
  'liquid-color-picker': `import LiquidColorPicker from "@/components/ui/LiquidColorPicker";

export default function Example() {
  return (
    <LiquidColorPicker
      defaultColor="#8054F6"
      onChange={(hex) => document.documentElement.style.setProperty("--accent", hex)}
    />
  );
}`,
  'theme-sweep-toggle': `"use client";

import { useState } from "react";
import ThemeSweepToggle from "@/components/ui/ThemeSweepToggle";

export default function Example() {
  const [dark, setDark] = useState(false);

  return (
    <ThemeSweepToggle
      value={dark}
      duration={1500}
      onChange={(next) => {
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
      }}
    />
  );
}`,
  'dither-theme-toggle': `"use client";

import { useState } from "react";
import DitherThemeToggle from "@/components/ui/DitherThemeToggle";

export default function Example() {
  const [dark, setDark] = useState(false);

  return (
    <DitherThemeToggle
      value={dark}
      cell={8}
      onChange={(next) => {
        setDark(next);
        document.documentElement.classList.toggle("dark", next);
      }}
    />
  );
}`,
  'liquid-boost': `import LiquidBoost from "@/components/ui/LiquidBoost";

export default function Example() {
  return <LiquidBoost defaultValue={10} onValueChange={(v) => console.log(v)} />;
}`,
  'dither-toggle': `"use client";

import { useState } from "react";
import DitherToggle from "@/components/ui/DitherToggle";

export default function Example() {
  const [day, setDay] = useState(true);

  return (
    <DitherToggle
      checked={day}
      width={200}
      onCheckedChange={(next) => {
        setDay(next);
        document.documentElement.classList.toggle("dark", !next);
      }}
    />
  );
}`,
  'long-press-react': `import LongPressReact from "@/components/ui/LongPressReact";

export default function Example() {
  return (
    <LongPressReact holdMs={380} onReact={(emoji) => console.log("reacted:", emoji)}>
      Are we still on for coffee?
    </LongPressReact>
  );
}

// Pick your own reactions:
// <LongPressReact emojis={["\u2764\ufe0f", "\ud83d\ude02", "\ud83d\udc4d"]}>...</LongPressReact>`,
  'emoji-board': `import EmojiBoard from "@/components/ui/EmojiBoard";

export default function Example() {
  return (
    <EmojiBoard
      holdMs={380}
      storageKey="emoji-board.recent"
      onSelect={(emoji) => console.log("picked:", emoji)}
      onClose={() => console.log("closed")}
    />
  );
}`,

  // ── Charts (all five are named exports of one GraphKit.tsx) ──────────────
  'dot-plan-chart': `import { DotPlanChart } from "@/components/ui/GraphKit";

export default function Example() {
  return (
    <div className="w-[520px]">
      <DotPlanChart title="Treats this month" theme="light" onInspect={(point) => console.log(point)} />
    </div>
  );
}

// Pass your own series:
// <DotPlanChart data={[{ label: "Mon", value: 12, compare: 10 }, { label: "Tue", value: 19, compare: 20 }]} />`,
  'area-chart': `import { AreaChart } from "@/components/ui/GraphKit";

export default function Example() {
  return (
    <div className="w-[520px]">
      <AreaChart title="Naps taken" theme="light" onInspect={(point) => console.log(point)} />
    </div>
  );
}`,
  'growth-chart': `import { GrowthChart } from "@/components/ui/GraphKit";

export default function Example() {
  return (
    <div className="w-[520px]">
      <GrowthChart title="Cat habits" theme="dark" onInspect={(point) => console.log(point)} />
    </div>
  );
}`,
  'glow-cash-chart': `import { GlowCashChart } from "@/components/ui/GraphKit";

export default function Example() {
  return (
    <div className="w-[520px]">
      <GlowCashChart title="Treat jar" theme="dark" onInspect={(point) => console.log(point)} />
    </div>
  );
}`,
  'traffic-globe': `import { TrafficGlobe } from "@/components/ui/GraphKit";

export default function Example() {
  return (
    <div className="w-[520px]">
      <TrafficGlobe title="Cats online" theme="dark" onChange={(city) => console.log(city)} />
    </div>
  );
}`,

  // ── Loaders ──────────────────────────────────────────────────────────────
  'dither-reveal': `import { GridReveal } from "@/components/ui/DitherReveal";

export default function Example() {
  return (
    <GridReveal
      src="/render.png"
      alt="Generated render"
      caption="Generating image"
      estimatedDuration={6000}
      onRevealComplete={() => console.log("revealed")}
    />
  );
}

// Drive it from your own job progress instead of the estimate:
// <GridReveal src={url} progress={0.42} />`,
  'glass-loader': `import { GlassLoader } from "@/components/ui/GlassLoader";

export default function Example() {
  return <GlassLoader variant="cloud" size={48} speed={1} label="Loading" />;
}`,
  'dither-loader': `import { DitherLoader } from "@/components/ui/DitherLoader";

export default function Example() {
  return <DitherLoader variant="chip" size={48} speed={1} label="Loading" />;
}`,

  // ── Cursors ──────────────────────────────────────────────────────────────
  // ── Navbars ──────────────────────────────────────────────────────────────
  'pill-expand-navbar': `import PillExpandNavbarShowcase from "@/components/ui/PillExpandNavbarShowcase";

export default function Example() {
  return <PillExpandNavbarShowcase />;
}`,
  'dark-mode-mobile-navbar': `import DarkModeMobileNavbarShowcase from "@/components/ui/DarkModeMobileNavbarShowcase";

export default function Example() {
  return <DarkModeMobileNavbarShowcase />;
}`,
  'glass-action-dock': `import GlassActionDockShowcase from "@/components/ui/GlassActionDockShowcase";

export default function Example() {
  return <GlassActionDockShowcase />;
}`,
  'skeleton-nav-reveal': `import SkeletonNavRevealShowcase from "@/components/ui/SkeletonNavRevealShowcase";

export default function Example() {
  return <SkeletonNavRevealShowcase />;
}`,
  'glass-stretch-nav': `import GlassStretchNavShowcase from "@/components/ui/GlassStretchNavShowcase";

export default function Example() {
  return <GlassStretchNavShowcase />;
}`,
  'expanding-nav': `import ExpandingNav from "@/components/ui/ExpandingNav";

export default function Example() {
  return (
    <ExpandingNav
      defaultActive="search"
      onChange={(id) => console.log("active:", id)}
    />
  );
}

// Supply your own items:
// <ExpandingNav items={[{ id: "home", label: "Home", icon: Home }]} />`,
  'share-sheet-toolbar': `import ShareSheetToolbarShowcase from "@/components/ui/ShareSheetToolbarShowcase";

export default function Example() {
  return <ShareSheetToolbarShowcase />;
}`,
  'liquid-glass-nav': `"use client";

import { useState } from "react";
import LiquidGlassNav from "@/components/ui/LiquidGlassNav";

export default function Example() {
  const [active, setActive] = useState("Home");

  return <LiquidGlassNav active={active} onSelect={setActive} showThemeToggle />;
}`,
  'reading-progress-pill': `"use client";

import { useRef } from "react";
import ReadingProgressPill from "@/components/ui/ReadingProgressPill";

export default function Article() {
  const scroller = useRef(null);

  return (
    <div ref={scroller} className="h-screen overflow-y-auto">
      <ReadingProgressPill scrollRef={scroller} headingSelector="h2" fallbackLabel="Introduction" />
      <article>{/* your h2 sections */}</article>
    </div>
  );
}`,

  // ── Search Bars ──────────────────────────────────────────────────────────
  'animated-search-demo': `import AnimatedSearchDemo from "@/components/ui/AnimatedSearchDemo";

export default function Example() {
  return (
    <AnimatedSearchDemo
      placeholder="Search for something..."
      onSearch={(query) => console.log(query)}
    />
  );
}`,
  'command-search': `import CommandSearch from "@/components/ui/CommandSearch";

export default function Example() {
  return (
    <CommandSearch
      placeholder="e.g. navbar, orb, button"
      width={420}
      debounceMs={250}
      fetchProjects={async (query) => searchMyIndex(query)}
      onSelect={(item) => console.log(item)}
    />
  );
}`,

  // ── Cards ────────────────────────────────────────────────────────────────
  'health-stack': `import HealthStackV2 from "@/components/ui/HealthStackV2";

export default function Example() {
  return (
    <HealthStackV2
      initialMetric="heart"
      autoPlay
      interval={5200}
      onChange={(metric) => console.log(metric)}
    />
  );
}

// Feed your own readings:
// <HealthStackV2 history={myHistory} endDate={new Date()} />`,
  'liquid-faq': `import LiquidFAQ from "@/components/ui/LiquidFAQ";

export default function Example() {
  return <LiquidFAQ />;
}`,
  'liquid-todo': `import TodoList from "@/components/ui/LiquidTodo";

export default function Example() {
  return (
    <TodoList
      accent="#007aff"
      settleDelay={650}
      onChange={(items) => console.log(items)}
    />
  );
}`,
  'receipt-printer': `import { ReceiptPrinter } from "@/components/ui/ReceiptPrinter";

export default function Example() {
  return (
    <ReceiptPrinter
      paperWidth={300}
      confetti
      printLabel="Print receipt"
      onPrinted={() => console.log("printed")}
      onTear={() => console.log("torn off")}
    />
  );
}

// The full payment screen around it is the file's default export:
// import PaymentStatusScreen from "@/components/ui/ReceiptPrinter";`,

  // ── UI for AI ────────────────────────────────────────────────────────────
  'marbled-fluid-orb': `import MarbledFluidOrb from "@/components/ui/MarbledFluidOrb";

export default function Example() {
  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-black/10 bg-white px-4 py-2 shadow-lg">
      <MarbledFluidOrb size={40} speed={1} />
      <span className="text-sm text-neutral-600">thinking...</span>
    </div>
  );
}`,
  'particle-morph-orb': `import ParticleMorphOrb from "@/components/ui/ParticleMorphOrb";

export default function Example() {
  return (
    <div className="inline-flex items-center gap-3 rounded-full border border-white/10 bg-[#18181B] px-4 py-2 shadow-2xl">
      <ParticleMorphOrb size={56} speed={1} pointCount={1800} />
      <span className="text-sm text-neutral-300">deep thinking...</span>
    </div>
  );
}`,
  'dither-effort': `import { DitherEffort } from "@/components/ui/ThinkingEffort";

export default function Example() {
  return (
    <DitherEffort
      defaultValue={1}
      onChange={(level, name) => console.log(level, name)}
    />
  );
}`,
  'liquid-effort': `import { LiquidEffort } from "@/components/ui/ThinkingEffort";

export default function Example() {
  return (
    <LiquidEffort
      defaultValue={1}
      onChange={(level, name) => console.log(level, name)}
    />
  );
}`,
  'liquid-message': `import LiquidMessage from "@/components/ui/LiquidMessage";

export default function Example() {
  return (
    <LiquidMessage
      onSend={(text) => console.log("send:", text)}
      pickDrive={() => console.log("open file picker")}
    />
  );
}`,
  'glass-status': `import { GlassStatus } from "@/components/ui/GlassStatus";

export default function Example() {
  return <GlassStatus status="todo" size={32} />;
}

// Every available status:
// import { statuses } from "@/components/ui/GlassStatus";`,
  'dither-status': `import { DitherStatus } from "@/components/ui/DitherStatus";

export default function Example() {
  return <DitherStatus state="thinking" theme="dark" iconSize={18} />;
}

// Every available state:
// import { DITHER_STATES } from "@/components/ui/DitherStatus";`,
  'cat-badge': `import { CatBadge } from "@/components/ui/CatBadge";

export default function Example() {
  return <CatBadge status="pending" theme="light" size="md" />;
}

// Override the preset piece by piece:
// <CatBadge tone="purple" mood="sleepy" label="Napping" />`,
};

export function getComponentUsage(slug) {
  return componentUsage[slug] || null;
}
