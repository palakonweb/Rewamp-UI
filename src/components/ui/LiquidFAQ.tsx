"use client";
import * as React from "react";
import { MousePointerClick, Layers, Hand, Send, Gauge, ChevronDown } from "lucide-react";

const faqs = [
  { icon: MousePointerClick, title: "What is RewampUI?",
    description: "A free, open-source library of animated React components. You copy the code into your project and it is yours to change." },
  { icon: Layers, title: "How do I add a component?",
    description: "Run the command on its page, copy the source by hand, or give the prompt to your AI and have it built from scratch." },
  { icon: Hand, title: "Does it work on phones?",
    description: "Yes. Every component is sized for small screens, works by touch and keyboard, and calms down when you prefer less motion." },
  { icon: Send, title: "Can I use it at work?",
    description: "Yes, in personal and commercial projects. A thank-you is welcome but not required." },
  { icon: Gauge, title: "Does the cat write any code?",
    description: "Only by walking across the keyboard. Those commits are reviewed twice." },
];

export default function LiquidFAQ() {
  const prefix = React.useId();
  const [pinned, setPinned] = React.useState<number | null>(null);
  const [preview, setPreview] = React.useState<number | null>(null);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancelPreview = React.useCallback(() => clearTimeout(timer.current), []);
  React.useEffect(() => cancelPreview, [cancelPreview]);

  function dismiss() {
    cancelPreview();
    setPreview(null);
  }

  return <div className="lfaq" onPointerLeave={dismiss} onKeyDown={e => {
    if (e.key === "Escape") { dismiss(); setPinned(null); }
  }}>
    <style>{styles}</style>
    {faqs.map(({icon: Icon, title, description}, i) => {
      const id = prefix + "-faq-" + i;
      const open = (pinned ?? preview) === i;
      return <div className="lfaq-row" key={title} data-open={open}
        onPointerEnter={e => {
          cancelPreview();
          if (e.pointerType === "mouse" && pinned === null && !e.buttons) {
            timer.current = setTimeout(() => setPreview(i), 115);
          }
        }}
        onPointerLeave={cancelPreview}>
        <button type="button" id={id} aria-expanded={open} aria-controls={id+"-answer"}
          onClick={() => {
            dismiss();
            setPinned(current => current === i ? null : i);
          }}>
          <Icon size={20} strokeWidth={1.8} aria-hidden="true"/>
          <span>{title}</span>
          <span className="lfaq-arrow"><ChevronDown size={16} strokeWidth={2.1} aria-hidden="true"/></span>
        </button>
        <div id={id+"-answer"} role="region" aria-labelledby={id} aria-hidden={!open} className="lfaq-answer">
          <div><p>{description}</p></div>
        </div>
      </div>;
    })}
  </div>;
}

const styles = `
.lfaq,.lfaq *{box-sizing:border-box}
.lfaq{
  --ease:cubic-bezier(.22,.85,.24,1);
  --accent:var(--component-accent,#007aff);
  width:min(100%,468px);margin:auto;padding:8px;border-radius:34px;
  color:#1f1f1f;font:400 15px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  background:linear-gradient(135deg,#ffffffb8,#ffffff69 54%,#ffffff94);
  -webkit-backdrop-filter:blur(26px) saturate(155%);backdrop-filter:blur(26px) saturate(155%);
  box-shadow:0 24px 54px -19px #3f3f3f47,0 4px 10px #33333312,
    inset 0 1.5px 1px #fff,inset 1px 0 1px #ffffffc4,
    inset -1px -1px 1px #ffffffad,inset 0 -4px 8px #70707014;
}
.lfaq-row{position:relative;isolation:isolate}
.lfaq-row::before,.lfaq-row::after{content:"";position:absolute;pointer-events:none;z-index:-1}
.lfaq-row::before{
  inset:0;border-radius:26px;opacity:0;transform:scale(.97);
  background:linear-gradient(145deg,#ffffffcf,#ffffff60 68%,#ffffff91);
  box-shadow:inset 0 1px 1px white,inset 1px 0 1px #ffffffad,inset -1px -1px 1px #ffffffa3,
    0 4px 12px -5px #52525238;
  transition:opacity .24s,transform .38s var(--ease)
}
.lfaq-row[data-open=true]::before{opacity:1;transform:none}
.lfaq-row::after{bottom:0;left:52px;right:19px;height:1px;background:#3636361c;transition:opacity .2s}
.lfaq-row:last-child::after,.lfaq-row[data-open=true]::after,
.lfaq-row:has(+ .lfaq-row[data-open=true])::after{opacity:0}
.lfaq button{
  appearance:none;border:0;background:transparent;display:grid;
  grid-template-columns:20px 1fr 26px;align-items:center;gap:13px;text-align:left;
  padding:15px 16px 15px 19px;min-height:64px;width:100%;margin:0;
  cursor:pointer;border-radius:26px;color:inherit;font:inherit;font-weight:600;
  font-size:clamp(15px,3.8vw,17px);line-height:1.3;letter-spacing:-.029em;
  -webkit-tap-highlight-color:transparent;touch-action:manipulation;
}
.lfaq button:focus-visible{outline:2px solid var(--accent);outline-offset:-3px}
.lfaq button>svg,.lfaq-arrow{color:#555555;transition:color .22s,background .25s,transform .42s cubic-bezier(.24,.97,.32,1.16)}
.lfaq-arrow{width:26px;height:26px;display:grid;place-items:center;border-radius:50%;background:#fff5}
.lfaq button[aria-expanded=true]>svg{color:var(--accent)}
.lfaq button[aria-expanded=true] .lfaq-arrow{color:white;background:var(--accent);transform:rotate(180deg);box-shadow:inset 0 1px 1px #fff8,0 2px 5px #6a6a6a32}
.lfaq button:active .lfaq-arrow{scale:.9}
.lfaq-answer{display:grid;grid-template-rows:0fr;transition:grid-template-rows .36s var(--ease)}
.lfaq-answer>div{overflow:hidden;min-height:0}
.lfaq-answer p{
  margin:0;padding:0 36px 21px 52px;color:#4a4a4a;letter-spacing:-.012em;
  font-size:14.5px;line-height:1.55;opacity:0;transform:translateY(-6px);
  transition:opacity .15s,transform .28s var(--ease)
}
.lfaq-answer[aria-hidden=false]{grid-template-rows:1fr}
.lfaq-answer[aria-hidden=false] p{opacity:1;transform:none;transition-delay:65ms}
@media(max-width:400px){
  .lfaq button{gap:9px;padding-inline:12px}
  .lfaq-answer p{padding-inline:41px 18px;font-size:14px}
  .lfaq-row::after{left:41px}
}

/* ── Dark ──────────────────────────────────────────────────────────
   The glass is built from white laid over whatever is behind it, so a
   dark page showed a white card with dark text on it. Only the
   colour-bearing declarations are restated here: the light rules above
   are untouched, and the geometry and timing are shared.

   It follows the page first (.dark or data-theme=dark, which is what
   the shell sets) and the OS second, so a component dropped into a
   dark app does not wait for the system to agree. */
:is(.dark,[data-theme=dark]) .lfaq{
  color:#ededed;
  background:linear-gradient(135deg,#ffffff1c,#ffffff0a 54%,#ffffff14);
  box-shadow:0 24px 54px -19px #00000085,0 4px 10px #0000003d,
    inset 0 1.5px 1px #ffffff2e,inset 1px 0 1px #ffffff1a,
    inset -1px -1px 1px #ffffff12,inset 0 -4px 8px #0000002e;
}
:is(.dark,[data-theme=dark]) .lfaq .lfaq-row::before{
  background:linear-gradient(145deg,#ffffff1f,#ffffff0d 68%,#ffffff17);
  box-shadow:inset 0 1px 1px #ffffff33,inset 1px 0 1px #ffffff1f,
    inset -1px -1px 1px #ffffff17,0 4px 12px -5px #0000005c;
}
:is(.dark,[data-theme=dark]) .lfaq .lfaq-row::after{background:#ffffff1f}
:is(.dark,[data-theme=dark]) .lfaq button>svg,:is(.dark,[data-theme=dark]) .lfaq .lfaq-arrow{color:#a8a8a8}
:is(.dark,[data-theme=dark]) .lfaq .lfaq-arrow{background:#ffffff14}
:is(.dark,[data-theme=dark]) .lfaq button[aria-expanded=true] .lfaq-arrow{color:#141414;box-shadow:inset 0 1px 1px #ffffff5c,0 2px 5px #00000057}
:is(.dark,[data-theme=dark]) .lfaq .lfaq-answer p{color:#a3a3a3}

@media(prefers-color-scheme:dark){
/* ── Dark ──────────────────────────────────────────────────────────
   The glass is built from white laid over whatever is behind it, so a
   dark page showed a white card with dark text on it. Only the
   colour-bearing declarations are restated here: the light rules above
   are untouched, and the geometry and timing are shared.

   It follows the page first (.dark or data-theme=dark, which is what
   the shell sets) and the OS second, so a component dropped into a
   dark app does not wait for the system to agree. */
:root:not([data-theme]) .lfaq{
  color:#ededed;
  background:linear-gradient(135deg,#ffffff1c,#ffffff0a 54%,#ffffff14);
  box-shadow:0 24px 54px -19px #00000085,0 4px 10px #0000003d,
    inset 0 1.5px 1px #ffffff2e,inset 1px 0 1px #ffffff1a,
    inset -1px -1px 1px #ffffff12,inset 0 -4px 8px #0000002e;
}
:root:not([data-theme]) .lfaq .lfaq-row::before{
  background:linear-gradient(145deg,#ffffff1f,#ffffff0d 68%,#ffffff17);
  box-shadow:inset 0 1px 1px #ffffff33,inset 1px 0 1px #ffffff1f,
    inset -1px -1px 1px #ffffff17,0 4px 12px -5px #0000005c;
}
:root:not([data-theme]) .lfaq .lfaq-row::after{background:#ffffff1f}
:root:not([data-theme]) .lfaq button>svg,:root:not([data-theme]) .lfaq .lfaq-arrow{color:#a8a8a8}
:root:not([data-theme]) .lfaq .lfaq-arrow{background:#ffffff14}
:root:not([data-theme]) .lfaq button[aria-expanded=true] .lfaq-arrow{color:#141414;box-shadow:inset 0 1px 1px #ffffff5c,0 2px 5px #00000057}
:root:not([data-theme]) .lfaq .lfaq-answer p{color:#a3a3a3}
}

@media(prefers-reduced-motion:reduce){
  .lfaq *,.lfaq *::before,.lfaq *::after{transition:none!important}
}
`;
