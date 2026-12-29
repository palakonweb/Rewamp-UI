"use client";
import * as React from "react";

export interface BookACallButtonProps {
  onBook?: () => void;
  avatarSrc?: string;
  theme?: "light" | "dark" | "auto";
  disabled?: boolean;
  className?: string;
  style?: React.CSSProperties;
}

/** onBook fires directly from the click so a scheduling popup can open synchronously. */
export default function BookACallButton({
  onBook,
  avatarSrc,
  theme = "auto",
  disabled = false,
  className = "",
  style,
}: BookACallButtonProps) {
  const [hover, setHover] = React.useState(false),
    [focus, setFocus] = React.useState(false),
    [active, setActive] = React.useState(false);
  const [dark, setDark] = React.useState(false);
  const timer = React.useRef<ReturnType<typeof setTimeout> | undefined>(
    undefined,
  );
  const button = React.useRef<HTMLButtonElement>(null);
  React.useEffect(() => {
    if (theme !== "auto") return;
    const media = matchMedia("(prefers-color-scheme: dark)");
    function update() {
      const owner = button.current?.closest<HTMLElement>(
        '[data-theme="dark"],[data-theme="light"],.dark,.light',
      );
      setDark(
        owner
          ? owner.dataset.theme
            ? owner.dataset.theme === "dark"
            : owner.classList.contains("dark")
          : media.matches,
      );
    }
    const obs = new MutationObserver(update);
    for (
      let node: HTMLElement | null = button.current?.parentElement ?? null;
      node;
      node = node.parentElement
    )
      obs.observe(node, {
        attributes: true,
        attributeFilter: ["class", "data-theme"],
      });
    media.addEventListener("change", update);
    update();
    return () => {
      obs.disconnect();
      media.removeEventListener("change", update);
    };
  }, [theme]);
  React.useEffect(() => {
    if (disabled) {
      setActive(false);
      setHover(false);
      setFocus(false);
    }
    return () => clearTimeout(timer.current);
  }, [disabled]);
  function book() {
    clearTimeout(timer.current);
    setActive(true);
    timer.current = setTimeout(() => setActive(false), 1750);
    onBook?.();
  }
  const phase = disabled
    ? "idle"
    : active
      ? "active"
      : hover || focus
        ? "hover"
        : "idle";
  return (
    <button
      ref={button}
      className={"bac " + className}
      style={style}
      type="button"
      aria-label="Book a call"
      disabled={disabled}
      data-mode={theme === "auto" ? (dark ? "dark" : "light") : theme}
      data-phase={phase}
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch" && !disabled) setHover(true);
      }}
      onPointerLeave={() => setHover(false)}
      onPointerCancel={() => setHover(false)}
      onFocus={(e) => setFocus(e.currentTarget.matches(":focus-visible"))}
      onBlur={() => setFocus(false)}
      onClick={book}
    >
      <style>{styles}</style>
      <span className="bac-layer" aria-hidden="true">
        <span className="bac-title">Book a call</span>
        <span className="bac-person">
          {avatarSrc ? (
            <img src={avatarSrc} alt="" />
          ) : (
            <svg
              width="21"
              height="21"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="1.7"
              fill="none"
              strokeLinecap="round"
            >
              <circle cx="12" cy="8" r="3.8" />
              <path d="M4.5 20c.4-7.1 14.6-7.1 15 0" />
            </svg>
          )}
        </span>
        <span className="bac-plus">+</span>
        <span className="bac-you">You</span>
        <span className="bac-talk">
          Let’s talk!
          <svg
            width="16"
            height="16"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M3 13 13 3M4 3h9v9" />
          </svg>
        </span>
      </span>
    </button>
  );
}
const styles = `
.bac{--curve:cubic-bezier(.22,.8,.22,1);--edge:#fff;display:inline-grid;place-items:center;position:relative;width:200px;height:56px;padding:0;border:1px solid #ffffffb3;border-radius:100px;box-sizing:border-box;appearance:none;vertical-align:middle;overflow:hidden;color:#19191e;background:linear-gradient(#ffffffed,#f7f7f8b3);box-shadow:inset 0 2px 2px #fff,inset 0 -4px 8px #1a1a1a0c,0 1px 2px #18181819,0 7px 16px -6px #1d1d1d30;backdrop-filter:blur(18px);font:600 15px/1 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif;cursor:pointer;user-select:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent;transition:transform .25s var(--curve),box-shadow .3s}
.bac[data-mode=dark]{--edge:#313136;color:#fff;background:linear-gradient(#303035ed,#17171af5);border-color:#ffffff26;box-shadow:inset 0 1px 1px #ffffff24,inset 0 -5px 9px #0005,0 6px 18px #0005}
.bac:disabled{opacity:.5;cursor:not-allowed}
.bac:focus-visible{outline:2px solid var(--component-accent,#007aff);outline-offset:4px}
.bac:not(:disabled):active{transform:scale(.964);transition-duration:.12s}
.bac-layer{display:block;position:relative;width:200px;height:56px;margin:-1px;pointer-events:none}
.bac-layer>span{display:flex;align-items:center;justify-content:center;position:absolute;white-space:nowrap;transition:transform .46s var(--curve),opacity .2s ease,filter .24s ease}
.bac-title,.bac-talk{inset:0;letter-spacing:-.025em}
.bac-title{text-transform:uppercase;letter-spacing:.065em;font-size:13px}
.bac[data-phase=idle] .bac-title{transition-delay:70ms}
.bac:not([data-phase=idle]) .bac-title{opacity:0;filter:blur(3px);transform:translateY(-16px)}
.bac-person,.bac-you{width:36px;height:36px;top:10px;left:82px;border-radius:50%;box-shadow:0 0 0 1.5px var(--edge),0 2px 6px #0002;overflow:hidden}
.bac-person{background:linear-gradient(145deg,#a3a3a3,#5b5b5b);color:white;transform:translateX(-31px)}
.bac-person img{width:100%;height:100%;object-fit:cover}
.bac-you{background:white;color:#1c1c21;font-size:10px;letter-spacing:.04em;text-transform:uppercase;transform:translateX(31px)}
.bac-plus{inset:0;font-size:17px;font-weight:400;opacity:.64}
.bac-talk{gap:10px;opacity:0;transform:translate(52px,6px);filter:blur(3px)}
.bac[data-phase=idle] .bac-person,.bac[data-phase=idle] .bac-you{opacity:0;filter:blur(2px);transition-duration:.36s,.15s,.18s}
.bac[data-phase=idle] .bac-person{transform:translate(-55px,5px) scale(.76)}
.bac[data-phase=idle] .bac-you{transform:translate(55px,5px) scale(.76)}
.bac:not([data-phase=hover]) .bac-plus{opacity:0;transform:scale(.45) rotate(-40deg)}
.bac[data-phase=hover] .bac-plus{transition-delay:85ms}
.bac[data-phase=active] .bac-person{transform:translateX(-70px)}
.bac[data-phase=active] .bac-you{transform:translateX(-47px)}
.bac[data-phase=active] .bac-talk{opacity:1;filter:none;transform:translate(33px,0);transition-delay:85ms}
@media(prefers-reduced-motion:reduce){.bac,.bac-layer>span{transition:none!important}}
`;
