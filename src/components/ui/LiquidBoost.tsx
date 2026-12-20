"use client";
import * as React from "react";

const clamp = (n: number) => Math.min(60, Math.max(1, Math.round(n)));

type BoostProps = {
  defaultValue?: number;
  initiallyOpen?: boolean;
  onValueChange?: (level: number) => void;
};

function Bolt() {
  return <svg aria-hidden="true" width="13" height="16" viewBox="0 0 16 20" fill="currentColor">
    <path d="M9.46.96C10.1.1 11.36.62 11.1 1.7L9.61 7.9h4.5c.94 0 1.24.88.65 1.6L6.4 19.14c-.66.77-1.81.22-1.55-.81l1.56-6.51H1.98c-.89 0-1.25-.84-.69-1.55Z"/>
  </svg>;
}

export default function LiquidBoost({defaultValue=10, initiallyOpen=false, onValueChange}: BoostProps) {
  const [level, setLevel] = React.useState(() => clamp(defaultValue));
  const [open, setOpen] = React.useState(initiallyOpen);
  const [drag, setDrag] = React.useState(false);
  const panel = React.useRef<HTMLDivElement>(null);
  const pointer = React.useRef<number | null>(null);
  const minutes = Math.round(level * 1.5);

  React.useEffect(() => {
    if (!open) return;
    function close(e: PointerEvent) {
      if (pointer.current === null && !panel.current?.contains(e.target as Node)) setOpen(false);
    }
    function reset() {
      pointer.current = null;
      setDrag(false);
      setOpen(false);
    }
    document.addEventListener("pointerdown", close);
    window.addEventListener("blur", reset);
    return () => {
      document.removeEventListener("pointerdown", close);
      window.removeEventListener("blur", reset);
    };
  }, [open]);

  function update(next: number) {
    const n = clamp(next);
    if (n !== level) {
      setLevel(n);
      onValueChange?.(n);
    }
  }

  function release(e: React.PointerEvent<HTMLInputElement>) {
    if (pointer.current !== e.pointerId) return;
    pointer.current = null;
    setDrag(false);
    const box = panel.current?.getBoundingClientRect();
    if (box && e.pointerType === "mouse" &&
      (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) {
      setOpen(false);
    }
  }

  return <div className="lb-host">
    <style>{css}</style>
    <div ref={panel} className="lb-panel" data-open={open} data-drag={drag}
      style={{"--position": ((level-1)/59*100)+"%"} as React.CSSProperties}
      onPointerEnter={e => {if (e.pointerType === "mouse") setOpen(true)}}
      onPointerLeave={e => {
        if (e.pointerType === "mouse" && pointer.current === null &&
            !panel.current?.querySelector(":focus-visible")) setOpen(false);
      }}>
      <div aria-hidden="true" className="lb-status"><Bolt/>Boost<b>{level}</b></div>
      <div className="lb-controls">
        <div className="lb-track">
          <div aria-hidden="true" className="lb-axis">
            <div className="lb-rail"><div/></div>
            <div className="lb-lens"><Bolt/>{level}</div>
          </div>
          <input type="range" aria-label="Boost level" min={1} max={60} step={1}
            aria-valuetext={level+", about "+minutes+" minutes"} value={level}
            onFocus={() => setOpen(true)} onBlur={() => {if (pointer.current === null) setOpen(false)}}
            onChange={e => update(e.currentTarget.valueAsNumber)}
            onPointerDown={e => {
              if (!e.isPrimary || e.button !== 0) return;
              if (!open) {e.preventDefault(); setOpen(true); return}
              pointer.current = e.pointerId;
              e.currentTarget.setPointerCapture(e.pointerId);
              setDrag(true);
            }}
            onPointerUp={release} onPointerCancel={release} onLostPointerCapture={release}
            onKeyDown={e => {
              if (e.key === "Escape") {e.currentTarget.blur(); setOpen(false); return}
              setOpen(true);
              if (e.shiftKey && /^Arrow(Left|Right|Up|Down)$/.test(e.key)) {
                e.preventDefault();
                update(level + (/Right|Up/.test(e.key) ? 5 : -5));
              }
            }}/>
        </div>
        <span aria-hidden="true" className="lb-time">~{minutes} min</span>
      </div>
      {!open && <div aria-hidden="true" className="lb-cover" onClick={() => setOpen(true)}/>}
    </div>
  </div>;
}

const css = `
.lb-host{display:grid;grid-template-columns:minmax(0,1fr);place-items:center;width:100%;min-height:94px}
.lb-panel,.lb-panel *{box-sizing:border-box}
.lb-panel{
  --blue:var(--component-accent,#007aff);--ease:cubic-bezier(.2,.95,.26,1.09);
  position:relative;width:min(212px,100%);height:48px;border-radius:999px;
  font:600 14.5px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  letter-spacing:-.035em;font-variant-numeric:tabular-nums;color:#222222;
  background:linear-gradient(155deg,#ffffff88,#ffffff35 54%,#ffffff64);
  -webkit-backdrop-filter:blur(22px) saturate(155%);backdrop-filter:blur(22px) saturate(155%);
  box-shadow:0 14px 32px -9px #2d2d2d38,0 3px 6px #3a3a3a12,
    inset 0 1.5px 1px #ffffffed,inset 1px 0 2px #ffffffac,
    inset -1px -1px 1px #ffffffab,inset 0 -3px 6px #4f4f4f15;
  transition:width .46s var(--ease),height .42s var(--ease);user-select:none;
}
.lb-panel[data-open=true]{width:min(372px,100%);height:76px}
.lb-panel:has(input:focus-visible){outline:3px solid var(--blue);outline-offset:5px}
.lb-cover,.lb-status,.lb-controls{position:absolute;inset:0;border-radius:inherit}
.lb-cover{cursor:pointer;touch-action:manipulation}
.lb-status,.lb-controls{display:flex;align-items:center;transition:opacity .16s,transform .36s var(--ease)}
.lb-status{padding:0 19px;gap:6px;pointer-events:none}
.lb-status svg,.lb-status b,.lb-lens svg{color:var(--blue)}
.lb-status b{margin-left:auto;font-size:16px}
.lb-controls{padding:0 20px 0 14px;gap:13px;opacity:0;transform:scale(.9)}
.lb-panel[data-open=true] .lb-controls{opacity:1;transform:none;transition-delay:65ms}
.lb-panel[data-open=true] .lb-status{opacity:0;transform:scale(1.07)}
.lb-time{font-size:13.5px;min-width:52px;text-align:center;white-space:nowrap}
.lb-track{position:relative;flex:1;height:46px;min-width:0}
.lb-axis{position:absolute;inset:50% 27px auto;pointer-events:none}
.lb-rail{position:absolute;inset:-3.5px -3.5px auto;height:7px;border-radius:10px;
  background:#42424230;box-shadow:inset 0 1px 2px #34343425,0 1px 1px #ffffff80}
.lb-rail div{width:var(--position);height:100%;border-radius:inherit;background:var(--blue);
  box-shadow:inset 0 1px 1px #fff5;transition:width .18s ease-out}
.lb-lens{position:absolute;left:var(--position);transform:translate(-50%,-50%);width:55px;height:34px;
  display:flex;align-items:center;justify-content:center;gap:3.5px;border-radius:99px;
  background:linear-gradient(160deg,#ffffffed,#ffffff9e 60%,#ffffffcc);
  -webkit-backdrop-filter:blur(7px) saturate(170%);backdrop-filter:blur(7px) saturate(170%);
  box-shadow:0 5px 11px #2f2f2f29,0 1px 3px #2e2e2e29,inset 0 2px 2px white,
    inset 1px 0 1px white,inset -1px -1px 1px white,inset 0 -3px 4px #74747421;
  transition:left .18s ease-out,width .32s var(--ease),height .32s var(--ease),box-shadow .25s}
.lb-lens svg{width:11px}
.lb-panel[data-drag=true] .lb-lens{width:67px;height:40px;transition-property:width,height,box-shadow;
  box-shadow:0 9px 17px #35353538,inset 0 2px 2px white,inset 0 -1px 2px white,inset 0 0 8px #fff}
.lb-panel[data-drag=true] .lb-rail div{transition:none}
.lb-track input{position:absolute;inset:0;width:100%;height:100%;margin:0;appearance:none;
  -webkit-appearance:none;opacity:0;cursor:pointer;touch-action:none}
.lb-track input::-webkit-slider-thumb{-webkit-appearance:none;width:55px;height:38px;cursor:grab}
.lb-track input::-moz-range-thumb{width:55px;height:38px;border:none;cursor:grab}
.lb-track input:active::-webkit-slider-thumb{cursor:grabbing}

/* ── Dark ────────────────────────────────────────────────────────
   The glass is white laid over what is behind it, so on a dark page
   it came out as a pale card with dark text. Only the declarations
   that carry colour are restated. The page wins over the OS: the
   shell sets data-theme, and its light mode must survive a dark
   system. */
:is(.dark,[data-theme=dark]) .lb-panel{color:#ededed;background:linear-gradient(155deg,#ffffff1f,#ffffff0a 54%,#ffffff17);box-shadow:0 14px 32px -9px #0000008f,0 3px 6px #00000040,inset 0 1.5px 1px #ffffff2b,inset 1px 0 2px #ffffff1c,inset -1px -1px 1px #ffffff17,inset 0 -3px 6px #00000038}
:is(.dark,[data-theme=dark]) .lb-rail{background:#ffffff1f;box-shadow:inset 0 1px 2px #00000057,0 1px 1px #ffffff12}
:is(.dark,[data-theme=dark]) .lb-lens{background:linear-gradient(160deg,#ffffff3d,#ffffff1f 60%,#ffffff33);box-shadow:0 5px 11px #00000057,0 1px 3px #0000004d,inset 0 2px 2px #ffffff40,inset 1px 0 1px #ffffff33,inset -1px -1px 1px #ffffff2b,inset 0 -3px 4px #00000033}

@media(prefers-color-scheme:dark){
:root:not([data-theme]) .lb-panel{color:#ededed;background:linear-gradient(155deg,#ffffff1f,#ffffff0a 54%,#ffffff17);box-shadow:0 14px 32px -9px #0000008f,0 3px 6px #00000040,inset 0 1.5px 1px #ffffff2b,inset 1px 0 2px #ffffff1c,inset -1px -1px 1px #ffffff17,inset 0 -3px 6px #00000038}
:root:not([data-theme]) .lb-rail{background:#ffffff1f;box-shadow:inset 0 1px 2px #00000057,0 1px 1px #ffffff12}
:root:not([data-theme]) .lb-lens{background:linear-gradient(160deg,#ffffff3d,#ffffff1f 60%,#ffffff33);box-shadow:0 5px 11px #00000057,0 1px 3px #0000004d,inset 0 2px 2px #ffffff40,inset 1px 0 1px #ffffff33,inset -1px -1px 1px #ffffff2b,inset 0 -3px 4px #00000033}
}

@media(prefers-reduced-motion:reduce){.lb-panel,.lb-panel *{transition:none!important}}
`;
