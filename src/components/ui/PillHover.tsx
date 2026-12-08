import React from "react";

type PillHoverProps = {
  label?: string;
  onClick?: () => void;
  className?: string;
};

/**
 * Glass pill button.
 * Hover / keyboard focus:
 *  - a cool glow sweeps in from the right and settles across the glass
 *  - a single specular streak crosses right → left
 *  - the rim light travels along the edge right → left, landing on the right cap
 *  - a sheen passes over the label, the arrow swaps out/in
 * On leave everything eases back out to the right.
 *
 * Monochrome (src/Agent.md): the original's steel-blue specular system is
 * mapped to greys at matched perceptual luminance, so every highlight,
 * refraction band and rim light keeps its exact brightness and loses only the
 * hue. Specular light is the effect here, and light has no colour of its own.
 */
export default function PillHover({
  label = "View components",
  onClick,
  className = "",
}: PillHoverProps) {
  return (
    <>
      <style>{css}</style>
      <button
        type="button"
        className={`gp-pill ${className}`}
        onClick={onClick}
      >
        <span className="gp-tint" aria-hidden />
        <span className="gp-bands" aria-hidden />
        <span className="gp-streak" aria-hidden />
        <span className="gp-grain" aria-hidden />

        <span className="gp-content">
          <span className="gp-label" data-text={label}>
            {label}
          </span>
          <span className="gp-icon" aria-hidden>
            <Arrow className="gp-arrow gp-arrow-out" />
            <Arrow className="gp-arrow gp-arrow-in" />
          </span>
        </span>

        <span className="gp-rim" aria-hidden />
        <span className="gp-rim-light" aria-hidden />
      </button>
    </>
  );
}

function Arrow({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" width="22" height="22" fill="none">
      <path
        d="M5 12h13M13 6l6 6-6 6"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const grain =
  "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.9' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>\")";

const css = `
.gp-pill {
  --ease: cubic-bezier(.22, 1, .36, 1);
  --spring: cubic-bezier(.34, 1.56, .64, 1);
  --dur: .9s;
  position: relative;
  isolation: isolate;
  display: inline-block;
  height: 84px;
  padding: 0;
  border: 0;
  border-radius: 999px;
  overflow: hidden;
  color: #fff;
  font-family: 'SF Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  text-align: left;
  cursor: pointer;
  outline: none;
  -webkit-tap-highlight-color: transparent;
  background:
    radial-gradient(90% 120% at 0% 100%, rgba(146,146,146,.08), transparent 60%),
    radial-gradient(80% 140% at 100% 0%, rgba(255,255,255,.06), transparent 60%),
    linear-gradient(180deg, #2a2a2d 0%, #1c1c1f 100%);
  box-shadow:
    inset 0 1px 0 rgba(255,255,255,.08),
    inset 0 -1px 0 rgba(0,0,0,.5),
    0 1px 1px rgba(0,0,0,.5),
    0 20px 50px -20px rgba(0,0,0,.9);
  transition: transform .5s var(--spring), box-shadow var(--dur) var(--ease);
}
.gp-pill:hover, .gp-pill:focus-visible {
  transform: translateY(-1px);
  box-shadow:
    inset 0 1px 0 rgba(216,216,216,.16),
    inset 0 -1px 0 rgba(0,0,0,.5),
    0 1px 1px rgba(0,0,0,.5),
    18px 26px 60px -24px rgba(92,92,92,.6);
}
.gp-pill:active { transform: translateY(0) scale(.98); transition-duration: .15s; }
.gp-pill:focus-visible { outline: 2px solid rgba(185,185,185,.7); outline-offset: 3px; }

/* ---------- glass glow: sweeps right → left ---------- */
.gp-tint {
  position: absolute; top: 0; bottom: 0; left: -45%; right: 0; z-index: 0;
  opacity: 0;
  transform: translateX(75%);
  -webkit-mask: linear-gradient(90deg, transparent 0%, #000 32%);
          mask: linear-gradient(90deg, transparent 0%, #000 32%);
  background:
    radial-gradient(16% 110% at 100% 55%, rgba(171,171,171,.8), transparent 75%),
    radial-gradient(55% 70% at 68% -20%, rgba(114,114,114,.5), transparent 70%),
    radial-gradient(45% 80% at 75% 125%, rgba(66,66,66,.55), transparent 70%),
    radial-gradient(30% 110% at 42% 40%, rgba(104,104,104,.55), transparent 70%),
    linear-gradient(265deg, #363636 0%, #1F1F1F 30%, #212121 58%, #393939 100%);
  transition: opacity calc(var(--dur) * .6) var(--ease), transform var(--dur) var(--ease);
}
.gp-pill:hover .gp-tint, .gp-pill:focus-visible .gp-tint { opacity: 1; transform: translateX(0); }

/* refracted bands — keep drifting slowly right → left while hovered */
.gp-bands {
  position: absolute; inset: -10% -40%; z-index: 0;
  opacity: 0;
  background: linear-gradient(90deg,
    transparent 0%,
    rgba(189,189,189,.18) 10%, transparent 18%,
    rgba(0,0,0,.28) 30%, transparent 38%,
    rgba(176,176,176,.16) 52%, transparent 60%,
    rgba(0,0,0,.32) 74%, transparent 84%,
    rgba(189,189,189,.14) 94%, transparent 100%);
  background-size: 50% 100%;
  filter: blur(10px);
  transition: opacity var(--dur) var(--ease);
  animation: gp-drift 8s linear infinite;
  animation-play-state: paused;
}
.gp-pill:hover .gp-bands, .gp-pill:focus-visible .gp-bands { opacity: 1; animation-play-state: running; }
@keyframes gp-drift { from { background-position: 0 0 } to { background-position: -200% 0 } }

/* one specular streak, right → left */
.gp-streak {
  position: absolute; top: -20%; bottom: -20%; z-index: 2;
  left: 0; width: 70px;
  background: linear-gradient(90deg,
    transparent, rgba(222,222,222,.10) 30%, rgba(244,244,244,.30) 50%, rgba(222,222,222,.10) 70%, transparent);
  filter: blur(4px);
  transform: translateX(520px) skewX(-18deg);
  opacity: 0;
  pointer-events: none;
}
.gp-pill:hover .gp-streak, .gp-pill:focus-visible .gp-streak {
  animation: gp-streak 1.1s var(--ease) .05s forwards;
}
@keyframes gp-streak {
  0%   { transform: translateX(520px) skewX(-18deg); opacity: 0; }
  15%  { opacity: 1; }
  100% { transform: translateX(-140px) skewX(-18deg); opacity: 0; }
}

/* grain */
.gp-grain {
  position: absolute; inset: 0; z-index: 2;
  background-image: ${grain};
  background-size: 160px;
  mix-blend-mode: overlay;
  opacity: .12;
  pointer-events: none;
  transition: opacity var(--dur) var(--ease);
}
.gp-pill:hover .gp-grain, .gp-pill:focus-visible .gp-grain { opacity: .2; }

/* ---------- content ---------- */
.gp-content {
  position: relative; z-index: 3;
  height: 100%;
  display: flex; align-items: center; gap: 18px;
  padding: 0 12px 0 34px;
}

/* label with a sheen that passes right → left */
.gp-label {
  position: relative;
  font-size: 22px; font-weight: 600; letter-spacing: -.01em;
  white-space: nowrap;
  color: #f4f4f4;
}
.gp-label::after {
  content: attr(data-text);
  position: absolute; inset: 0;
  color: transparent;
  background: linear-gradient(100deg, transparent 40%, rgba(255,255,255,1) 50%, transparent 60%) no-repeat;
  background-size: 250% 100%;
  background-position: -100% 0;
  -webkit-background-clip: text;
          background-clip: text;
  pointer-events: none;
}
.gp-pill:hover .gp-label::after, .gp-pill:focus-visible .gp-label::after {
  animation: gp-sheen 1.1s var(--ease) .12s forwards;
}
@keyframes gp-sheen {
  from { background-position: -100% 0; }
  to   { background-position: 200% 0; }
}

/* icon + arrow swap */
.gp-icon {
  position: relative;
  flex: none;
  width: 60px; height: 60px; border-radius: 50%;
  display: grid; place-items: center;
  overflow: hidden;
  background: linear-gradient(180deg, #48484A, #363638);
  box-shadow: inset 0 1px 0 rgba(255,255,255,.12), 0 2px 6px rgba(0,0,0,.35);
  transition: background var(--dur) var(--ease), box-shadow var(--dur) var(--ease);
}
.gp-pill:hover .gp-icon, .gp-pill:focus-visible .gp-icon {
  background: linear-gradient(180deg, rgba(108,108,108,.9), rgba(67,67,67,.9));
  box-shadow: inset 0 1px 0 rgba(222,222,222,.25), 0 4px 14px rgba(47,47,47,.45);
}
.gp-arrow {
  grid-area: 1 / 1;
  transition: transform .55s var(--ease), opacity .45s var(--ease);
}
.gp-arrow-in { transform: translateX(-28px); opacity: 0; }
.gp-pill:hover .gp-arrow-out, .gp-pill:focus-visible .gp-arrow-out { transform: translateX(28px); opacity: 0; }
.gp-pill:hover .gp-arrow-in,  .gp-pill:focus-visible .gp-arrow-in  { transform: translateX(0); opacity: 1; transition-delay: .08s; }

/* ---------- rim ---------- */
.gp-rim {
  position: absolute; inset: 0; z-index: 4;
  border-radius: inherit;
  pointer-events: none;
  box-shadow:
    inset 0 0 0 1px rgba(255,255,255,.07),
    inset 2px -2px 6px -2px rgba(158,158,158,.2);
  transition: box-shadow var(--dur) var(--ease);
}
.gp-pill:hover .gp-rim, .gp-pill:focus-visible .gp-rim {
  box-shadow:
    inset 0 0 0 1px rgba(200,200,200,.18),
    inset -7px 0 8px -4px rgba(214,214,214,.85),
    inset 0 3px 6px -3px rgba(200,200,200,.45),
    inset 6px 0 14px -6px rgba(169,169,169,.35);
}

/* travelling edge light: thin ring, bright spot moves right → left */
.gp-rim-light {
  position: absolute; inset: 0; z-index: 5;
  border-radius: inherit;
  padding: 1.5px;
  background: linear-gradient(90deg,
    transparent 0%, rgba(200,200,200,0) 40%,
    rgba(231,231,231,.95) 50%,
    rgba(200,200,200,0) 60%, transparent 100%) no-repeat;
  background-size: 300% 100%;
  background-position: 0% 0;
  -webkit-mask: linear-gradient(#000 0 0) content-box, linear-gradient(#000 0 0);
  -webkit-mask-composite: xor;
          mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
  opacity: 0;
  pointer-events: none;
}
.gp-pill:hover .gp-rim-light, .gp-pill:focus-visible .gp-rim-light {
  animation: gp-edge 1.2s var(--ease) forwards;
}
@keyframes gp-edge {
  0%   { background-position: 0% 0;   opacity: 0; }
  12%  { opacity: 1; }
  80%  { opacity: .9; }
  100% { background-position: 100% 0; opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .gp-pill, .gp-pill * { transition-duration: .01s !important; animation: none !important; }
}
`;
