"use client";

import React, { useEffect, useId, useRef } from "react";

/* ------------------------------------------------------------------ */
/*  GradientCardCarousel                                               */
/*  Scroll / drag driven infinite carousel of photo dashboard cards     */
/*  seen through a curved glass lens: the edges refract (stretch +     */
/*  magnify) the cards and split RGB into iridescent fringes.          */
/*  Zero dependencies besides React.                                   */
/* ------------------------------------------------------------------ */

type CarouselProps = {
  /** px moved per 1px of wheel delta (default 1) */
  wheelSensitivity?: number;
  /** px moved per 1px of drag (default 1.4) */
  dragSensitivity?: number;
  /** gentle idle drift in px/s; 0 = only moves when scrolled (default 0) */
  autoplay?: number;
  /** lens strength 0..1.5 (default 1) */
  glass?: number;
  /** RGB split amount 0..0.1 (default 0.022) */
  aberration?: number;
  /** stage height in px (default 640) */
  height?: number;
  className?: string;
};

const CARD_W = 280;
const CARD_H = 380;
const GAP = 90;
const STEP = CARD_W + GAP;

/* ---------- small shared bits ---------- */

const Pill = ({
  children,
  dark = false,
}: {
  children: React.ReactNode;
  dark?: boolean;
}) => (
  <span className={`gcc-pill ${dark ? "gcc-pill--glass" : ""}`}>{children}</span>
);

const Chevron = () => (
  <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden>
    <path d="M2 3.5 5 6.5 8 3.5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Plus = () => (
  <svg width="9" height="9" viewBox="0 0 10 10" fill="none" aria-hidden>
    <path d="M5 1.5v7M1.5 5h7" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
  </svg>
);

const ArrowUpRight = ({ color = "currentColor" }: { color?: string }) => (
  <svg width="12" height="12" viewBox="0 0 12 12" fill="none" aria-hidden className="gcc-arrow">
    <path d="M3.5 8.5 8.5 3.5M4.5 3.5h4v4" stroke={color} strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const Dots = ({ active, light = false }: { active: number; light?: boolean }) => (
  <div className={`gcc-dots ${light ? "gcc-dots--light" : ""}`}>
    {Array.from({ length: 6 }).map((_, i) => (
      <span key={i} className={i === active ? "is-active" : ""} />
    ))}
  </div>
);

// Full-bleed photo backing every card, in place of the old SVG/CSS
// illustrations - a dark scrim keeps the overlaid text legible regardless
// of how bright the underlying photo is.
const CardPhoto = ({ seed }: { seed: string }) => (
  <>
    <img
      className="gcc-bg-img"
      src={`https://picsum.photos/seed/${seed}/560/760`}
      alt=""
      aria-hidden
      draggable={false}
      loading="lazy"
    />
    <div className="gcc-scrim" aria-hidden />
  </>
);

/* ---------- the six cards ---------- */

const SuccessRateCard = () => (
  <div className="gcc-card">
    <CardPhoto seed="rewamp-success" />
    <div className="gcc-head">
      <span className="gcc-title gcc-title--light">Success Rate</span>
      <Pill dark>
        Daily <Chevron />
      </Pill>
    </div>
    <div className="gcc-metric gcc-metric--light">
      <div className="gcc-big">82%</div>
      <div className="gcc-sub">Average weekly</div>
    </div>
    <p className="gcc-copy gcc-copy--light">
      Weekly growth report updated network.
      <br />
      Stable and healthy.
    </p>
    <Dots active={4} light />
  </div>
);

const ScoreCard = () => (
  <div className="gcc-card">
    <CardPhoto seed="rewamp-score" />
    <div className="gcc-head">
      <span className="gcc-title gcc-title--light">B2.Score</span>
    </div>
    <div className="gcc-metric gcc-metric--light" style={{ marginTop: 56 }}>
      <div className="gcc-big">853</div>
      <div className="gcc-sub">Score: Great (2%)</div>
    </div>
    <div className="gcc-panel">
      <p>
        Expect your revenue to rise and shine
        <br />
        before this month closes.
      </p>
    </div>
    <Dots active={5} light />
  </div>
);

const RevenueCard = () => (
  <div className="gcc-card">
    <CardPhoto seed="rewamp-revenue" />
    <div className="gcc-head">
      <span className="gcc-title gcc-title--light">Revenue Insight</span>
      <Pill dark>Weekly</Pill>
    </div>
    <div className="gcc-metric gcc-metric--light">
      <div className="gcc-sub gcc-sub--top">Revenue Growth</div>
      <div className="gcc-big">
        75%
        <ArrowUpRight color="#fff" />
      </div>
    </div>
    <p className="gcc-copy gcc-copy--light">
      Expect your revenue to rise and shine
      <br />
      before this month closes.
    </p>
    <Dots active={3} light />
  </div>
);

const MeasureCard = () => (
  <div className="gcc-card">
    <CardPhoto seed="rewamp-measure" />
    <div className="gcc-head">
      <span className="gcc-title gcc-title--light">Measure</span>
      <Pill dark>
        Weekly <Chevron />
      </Pill>
    </div>
    <div className="gcc-metric gcc-metric--light" style={{ marginTop: 56 }}>
      <div className="gcc-big">93</div>
      <div className="gcc-sub">out of 100</div>
    </div>
    <div className="gcc-center">
      <Pill dark>
        Withings <Plus />
      </Pill>
    </div>
    <p className="gcc-copy gcc-copy--light">
      Amazing! Your system growth rate improvement
      <br />
      score has increased by 5 points
    </p>
    <Dots active={4} light />
  </div>
);

const PerformanceCard = () => (
  <div className="gcc-card">
    <CardPhoto seed="rewamp-performance" />
    <div className="gcc-head">
      <span className="gcc-title gcc-title--light">Operation Performance</span>
      <span className="gcc-ghost">
        Create <Plus />
      </span>
    </div>
    <div className="gcc-perf-value">
      25
      <ArrowUpRight color="#fff" />
    </div>
    <p className="gcc-copy gcc-copy--light gcc-copy--perf">
      Project the last 25 minutes of your
      <br />
      highest value task.
    </p>
    <Dots active={4} light />
  </div>
);

const ConversionCard = () => (
  <div className="gcc-card">
    <CardPhoto seed="rewamp-conversion" />
    <div className="gcc-head">
      <span className="gcc-title gcc-title--light">Conversion</span>
      <Pill dark>
        Weekly <Chevron />
      </Pill>
    </div>
    <div className="gcc-metric gcc-metric--light">
      <div className="gcc-sub gcc-sub--top">Conversion Rate</div>
      <div className="gcc-big">
        250%
        <ArrowUpRight color="#C4C4C4" />
      </div>
    </div>
    <div className="gcc-conv-box">
      <span>
        Conversions set to
        <br />
        rise this month.
      </span>
      <span className="gcc-conv-plus">
        <Plus />
      </span>
    </div>
    <Dots active={4} light />
  </div>
);

const CARDS: React.FC[] = [
  SuccessRateCard,
  ScoreCard,
  RevenueCard,
  MeasureCard,
  PerformanceCard,
  ConversionCard,
];


/* ---------- glass lens displacement map ---------- */

/**
 * Builds the displacement map for feDisplacementMap.
 * R channel = horizontal sample offset, G = vertical, both centred on 128.
 * Middle of the stage is untouched; toward the left/right edges the
 * source is sampled closer to the centre, which magnifies and smears the
 * content outward like a cylindrical glass lens.
 */
function buildLensMap(w: number, h: number, strength: number) {
  const cw = Math.max(2, Math.round(w / 2));
  const ch = Math.max(2, Math.round(h / 2));
  const canvas = document.createElement("canvas");
  canvas.width = cw;
  canvas.height = ch;
  const ctx = canvas.getContext("2d")!;
  const img = ctx.createImageData(cw, ch);

  const cx = w / 2;
  const cy = h / 2;
  const start = 0.5; // where the glass begins (fraction of half-width)
  const zone = (1 - start) * cx;
  const maxDX = zone * 0.34 * strength; // horizontal pull
  const vMag = 0.3 * strength; // vertical magnification at the far edge

  // largest displacement decides the scale so 8-bit precision is used fully
  const S = Math.max(2 * maxDX, 2 * cy * vMag, 2) + 4;

  for (let j = 0; j < ch; j++) {
    const y = (j + 0.5) * (h / ch);
    for (let i = 0; i < cw; i++) {
      const x = (i + 0.5) * (w / cw);
      const u = (x - cx) / cx;
      const a = Math.abs(u);
      const t = Math.min(1, Math.max(0, (a - start) / (1 - start)));
      const e = t * t * (3 - 2 * t); // smoothstep
      // sample nearer the centre => outward stretch
      const dx = -Math.sign(u) * maxDX * (0.55 * e + 0.45 * t * t);
      // bulge: rows sampled nearer centre-line => taller near the edges
      const dy = -(y - cy) * vMag * Math.pow(e, 1.3);
      const k = (j * cw + i) * 4;
      img.data[k] = Math.round(128 + (dx / S) * 255);
      img.data[k + 1] = Math.round(128 + (dy / S) * 255);
      img.data[k + 2] = 128;
      img.data[k + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return { url: canvas.toDataURL(), scale: S };
}

/* ---------- carousel ---------- */

export default function GradientCardCarousel({
  wheelSensitivity = 1,
  dragSensitivity = 1.4,
  autoplay = 0,
  glass = 1,
  aberration = 0.022,
  height = 640,
  className = "",
}: CarouselProps) {
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  const filterId = `gcc-lens-${uid}`;

  const stageRef = useRef<HTMLDivElement>(null);
  const slotRefs = useRef<(HTMLDivElement | null)[]>([]);
  const mapRefs = useRef<(SVGFEImageElement | null)[]>([]);
  const dispRefs = useRef<(SVGFEDisplacementMapElement | null)[]>([]);
  const filterRef = useRef<SVGFilterElement>(null);
  const baseScale = useRef(0);

  const pos = useRef(0); // rendered position
  const target = useRef(0); // where scrolling wants to go
  const drag = useRef<{ x: number; t: number; v: number } | null>(null);

  const copies = 2;
  const total = CARDS.length * copies;
  const loop = total * STEP;

  /* --- rebuild lens on resize --- */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const apply = () => {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      if (!w || !h) return;
      const { url, scale } = buildLensMap(w, h, glass);
      baseScale.current = scale;
      const f = filterRef.current;
      if (f) {
        f.setAttribute("width", String(w));
        f.setAttribute("height", String(h));
      }
      mapRefs.current.forEach((m) => {
        if (!m) return;
        m.setAttribute("href", url);
        m.setAttribute("width", String(w));
        m.setAttribute("height", String(h));
      });
    };
    apply();
    const ro = new ResizeObserver(apply);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [glass]);

  /* --- input: wheel, drag/touch, keys --- */
  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
      const unit = e.deltaMode === 1 ? 32 : e.deltaMode === 2 ? stage.clientWidth : 1;
      target.current += d * unit * wheelSensitivity;
    };
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      stage.setPointerCapture(e.pointerId);
      drag.current = { x: e.clientX, t: performance.now(), v: 0 };
      stage.classList.add("is-dragging");
    };
    const onMove = (e: PointerEvent) => {
      const d = drag.current;
      if (!d) return;
      const now = performance.now();
      const dx = (e.clientX - d.x) * dragSensitivity;
      target.current -= dx;
      d.v = (-dx / Math.max(1, now - d.t)) * 16; // px per frame
      d.x = e.clientX;
      d.t = now;
    };
    const onUp = () => {
      const d = drag.current;
      if (!d) return;
      target.current += d.v * 14; // throw / momentum
      drag.current = null;
      stage.classList.remove("is-dragging");
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") target.current += STEP;
      if (e.key === "ArrowLeft") target.current -= STEP;
    };

    stage.addEventListener("wheel", onWheel, { passive: false });
    stage.addEventListener("pointerdown", onDown);
    stage.addEventListener("pointermove", onMove);
    stage.addEventListener("pointerup", onUp);
    stage.addEventListener("pointercancel", onUp);
    stage.addEventListener("keydown", onKey);
    return () => {
      stage.removeEventListener("wheel", onWheel);
      stage.removeEventListener("pointerdown", onDown);
      stage.removeEventListener("pointermove", onMove);
      stage.removeEventListener("pointerup", onUp);
      stage.removeEventListener("pointercancel", onUp);
      stage.removeEventListener("keydown", onKey);
    };
  }, [wheelSensitivity, dragSensitivity]);

  /* --- render loop --- */
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let last = performance.now();
    let prev = pos.current;
    let vel = 0;

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;

      if (autoplay && !drag.current && !reduce) target.current += autoplay * dt;

      // critically-damped-ish follow => buttery inertia
      const ease = reduce ? 1 : 1 - Math.pow(0.0009, dt);
      pos.current += (target.current - pos.current) * ease;

      const raw = pos.current - prev;
      prev = pos.current;
      vel += (raw - vel) * 0.25;

      const stage = stageRef.current;
      if (stage) {
        const half = stage.clientWidth / 2;
        const edge = Math.max(half, STEP * 1.2);
        const speed = Math.min(1, Math.abs(vel) / 40);
        const off = ((pos.current % loop) + loop) % loop;

        slotRefs.current.forEach((el, i) => {
          if (!el) return;
          let x = i * STEP - off;
          x = ((((x + loop / 2) % loop) + loop) % loop) - loop / 2;

          const d = x / edge;
          const a = Math.abs(d);
          // subtle perspective swing; the lens does the heavy warping
          const rotY = -Math.max(-1.3, Math.min(1.3, d)) * 14;
          const soft = Math.pow(Math.max(0, a - 0.62) / 0.6, 1.6);
          const blur = soft * 5 + speed * 1.2;

          el.style.transform = `translate3d(${x}px,0,0) perspective(1100px) rotateY(${rotY}deg)`;
          el.style.filter = blur > 0.05 ? `blur(${blur.toFixed(2)}px)` : "none";
          el.style.opacity = String(Math.max(0, 1 - Math.max(0, a - 1.25) * 2));
          el.style.zIndex = String(100 - Math.round(a * 40));
        });

        // the glass bends harder while you scroll fast
        const boost = 1 + speed * 0.35;
        const ab = aberration * (1 + speed * 1.2);
        const S = baseScale.current * boost;
        dispRefs.current.forEach((dm, c) => {
          if (dm) dm.setAttribute("scale", (S * (1 + (c - 1) * ab)).toFixed(2));
        });
      }
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [autoplay, aberration, loop]);

  // one displacement per colour channel => chromatic (rainbow) fringes
  const channels: { m: string }[] = [
    { m: "1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" },
    { m: "0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" },
    { m: "0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" },
  ];

  return (
    <div
      ref={stageRef}
      className={`gcc-stage ${className}`}
      style={{ height }}
      tabIndex={0}
      role="region"
      aria-roledescription="carousel"
      aria-label="Dashboard cards. Scroll or drag to browse."
    >
      <style>{CSS}</style>

      <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden>
        <filter
          ref={filterRef}
          id={filterId}
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="100"
          height="100"
          colorInterpolationFilters="sRGB"
        >
          {channels.map((c, i) => (
            <React.Fragment key={i}>
              <feImage
                ref={(el) => {
                  mapRefs.current[i] = el;
                }}
                x="0"
                y="0"
                preserveAspectRatio="none"
                result={`map${i}`}
              />
              <feDisplacementMap
                ref={(el) => {
                  dispRefs.current[i] = el;
                }}
                in="SourceGraphic"
                in2={`map${i}`}
                scale="0"
                xChannelSelector="R"
                yChannelSelector="G"
                result={`d${i}`}
              />
              <feColorMatrix in={`d${i}`} type="matrix" values={c.m} result={`c${i}`} />
            </React.Fragment>
          ))}
          <feComposite in="c0" in2="c1" operator="arithmetic" k2="1" k3="1" result="rg" />
          <feComposite in="rg" in2="c2" operator="arithmetic" k2="1" k3="1" />
        </filter>
      </svg>

      <div className="gcc-ambient gcc-ambient--top" />
      <div className="gcc-ambient gcc-ambient--bottom" />

      {/* everything inside .gcc-lens is refracted by the glass */}
      <div className="gcc-lens" style={{ filter: `url(#${filterId})` }}>
        {Array.from({ length: total }).map((_, i) => {
          const Card = CARDS[i % CARDS.length];
          return (
            <div
              key={i}
              className="gcc-slot"
              ref={(el) => {
                slotRefs.current[i] = el;
              }}
            >
              <Card />
            </div>
          );
        })}
      </div>

      {/* glass surface: faint sheen + rim light on the curved edges */}
      <div className="gcc-glass gcc-glass--l" aria-hidden />
      <div className="gcc-glass gcc-glass--r" aria-hidden />
    </div>
  );
}

/* ---------- styles ---------- */

const CSS = `
.gcc-stage{
  position:relative; width:100%; height:640px; overflow:hidden;
  background:transparent; cursor:grab; touch-action:pan-y; user-select:none; -webkit-user-select:none;
  outline:none; overscroll-behavior:contain;
  font-family:"Inter","SF Pro Display",ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;
  -webkit-font-smoothing:antialiased;
}
.gcc-stage.is-dragging{cursor:grabbing}
.gcc-lens{position:absolute; inset:0; will-change:filter}
.gcc-glass{position:absolute; top:-10%; bottom:-10%; width:30%; pointer-events:none; z-index:5}
.gcc-glass--l{left:0;
  background:
    linear-gradient(90deg,rgba(255,255,255,.5),rgba(255,255,255,.1) 55%,transparent),
    radial-gradient(120% 60% at 0% 50%,rgba(225, 225, 225,.18),transparent 70%);
  -webkit-mask:linear-gradient(90deg,#000 0%,#000 40%,transparent 100%);
          mask:linear-gradient(90deg,#000 0%,#000 40%,transparent 100%)}
.gcc-glass--r{right:0;
  background:
    linear-gradient(270deg,rgba(255,255,255,.5),rgba(255,255,255,.1) 55%,transparent),
    radial-gradient(120% 60% at 100% 50%,rgba(226, 226, 226,.18),transparent 70%);
  -webkit-mask:linear-gradient(270deg,#000 0%,#000 40%,transparent 100%);
          mask:linear-gradient(270deg,#000 0%,#000 40%,transparent 100%)}
.gcc-ambient{position:absolute; left:50%; width:60%; height:120px; transform:translateX(-50%);
  filter:blur(40px); opacity:.35; pointer-events:none}
.gcc-ambient--top{top:-70px; background:radial-gradient(closest-side,#E2E2E2,#D1D1D1 60%,transparent)}
.gcc-ambient--bottom{bottom:-80px; background:radial-gradient(closest-side,#E3E3E3,#E6E6E6 60%,transparent)}

.gcc-slot{
  position:absolute; left:50%; top:50%;
  width:${CARD_W}px; height:${CARD_H}px;
  margin:-${CARD_H / 2}px 0 0 -${CARD_W / 2}px;
  will-change:transform,filter,opacity;
  transform-style:preserve-3d;
}
.gcc-card{
  position:relative; width:100%; height:100%; border-radius:16px; overflow:hidden;
  padding:18px 18px 16px; box-sizing:border-box;
  display:flex; flex-direction:column;
  box-shadow:0 1px 0 rgba(255,255,255,.4) inset, 0 20px 50px -20px rgba(81, 81, 81,.25);
  color:#fff;
}
/* photo backing, in place of the old per-card gradient + SVG illustration */
.gcc-bg-img{position:absolute; inset:0; width:100%; height:100%; object-fit:cover; z-index:0}
.gcc-scrim{position:absolute; inset:0; z-index:1;
  background:linear-gradient(180deg,rgba(11, 11, 11,.15) 0%,rgba(11, 11, 11,.05) 40%,rgba(11, 11, 11,.55) 100%)}

.gcc-head{display:flex; align-items:center; justify-content:space-between; position:relative; z-index:2}
.gcc-title{font-size:12px; font-weight:500; letter-spacing:-.01em}
.gcc-title--light{color:rgba(255,255,255,.95); text-shadow:0 1px 4px rgba(0,0,0,.35)}

.gcc-pill{display:inline-flex; align-items:center; gap:5px; height:22px; padding:0 10px;
  border-radius:999px; background:#fff; color:#232323; font-size:10px; font-weight:500;
  box-shadow:0 2px 8px rgba(32, 32, 32,.08)}
.gcc-pill--glass{background:rgba(255,255,255,.22); color:#fff; box-shadow:none;
  backdrop-filter:blur(6px); border:1px solid rgba(255,255,255,.3)}
.gcc-ghost{display:inline-flex; align-items:center; gap:6px; font-size:10px; color:rgba(255,255,255,.95); text-shadow:0 1px 4px rgba(0,0,0,.35)}

.gcc-metric{text-align:center; margin-top:34px; position:relative; z-index:2}
.gcc-metric--light{color:#fff}
.gcc-big{font-size:34px; font-weight:400; letter-spacing:-.03em; line-height:1; display:inline-flex; align-items:flex-start; gap:2px;
  text-shadow:0 2px 10px rgba(0,0,0,.4)}
.gcc-arrow{margin-top:2px}
.gcc-sub{font-size:10px; opacity:.9; margin-top:6px; text-shadow:0 1px 4px rgba(0,0,0,.35)}
.gcc-sub--top{margin:0 0 6px}

.gcc-copy{font-size:9.5px; line-height:1.5; text-align:center; position:relative; z-index:2; margin:auto 0 0}
.gcc-copy--light{color:rgba(255,255,255,.95); text-shadow:0 1px 4px rgba(0,0,0,.4)}

.gcc-dots{display:flex; justify-content:center; gap:6px; margin-top:14px; position:relative; z-index:2}
.gcc-dots span{width:16px; height:2px; border-radius:2px; background:rgba(255,255,255,.3)}
.gcc-dots span.is-active{background:#fff; width:18px}

.gcc-panel{margin:auto -18px 0; padding:22px 18px 4px; background:#fff;
  border-radius:16px 16px 0 0; box-shadow:0 -6px 20px rgba(32, 32, 32,.1); position:relative; z-index:2}
.gcc-panel p{margin:0; font-size:10px; line-height:1.5; color:#2B2B2B; text-align:center}

.gcc-center{display:flex; justify-content:center; margin-top:4px; position:relative; z-index:2}

.gcc-perf-value{margin-top:38px; font-size:44px; font-weight:300; color:#fff; letter-spacing:-.04em;
  line-height:1; display:inline-flex; align-items:flex-start; gap:2px; position:relative; z-index:2;
  text-shadow:0 2px 10px rgba(0,0,0,.4)}
.gcc-copy--perf{color:rgba(255,255,255,.95); text-shadow:0 1px 6px rgba(0,0,0,.4)}

.gcc-conv-box{margin:auto 0 0; background:#fff; border-radius:28px; padding:18px 20px;
  display:flex; align-items:center; justify-content:space-between; font-size:10px; line-height:1.45; color:#232323;
  box-shadow:0 8px 24px rgba(32, 32, 32,.1); position:relative; z-index:2}
.gcc-conv-plus{color:#676767}
`;
