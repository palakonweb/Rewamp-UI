"use client";
import * as React from "react";
import { createPortal } from "react-dom";

export type LongPressReactProps = {
  children?: React.ReactNode;
  emojis?: readonly string[];
  holdMs?: number;
  className?: string;
  onReact?: (emoji: string, held: boolean, index: number) => void;
};
const defaults = ["❤️", "😂", "😮", "😢", "😡", "👍"];
// Animate outside scrolling containers so particles survive menu dismissal.
function burst(anchor: HTMLElement, emoji: string, count = 15) {
  if (
    !anchor.isConnected ||
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  )
    return;
  const r = anchor.getBoundingClientRect();
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText =
    "position:fixed;inset:0;overflow:hidden;pointer-events:none;z-index:2147483647;user-select:none";
  document.body.append(layer);
  const down = r.top < 115;
  for (let i = 0; i < count; i++) {
    const p = document.createElement("span");
    p.textContent = emoji;
    p.style.cssText = `position:absolute;left:${r.left + r.width / 2}px;top:${r.top + r.height / 2}px;font:normal ${19 + Math.random() * 17}px/1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif;opacity:0`;
    layer.append(p);
    const velocity = (i / (count - 1) - 0.5) * 310 + (Math.random() - 0.5) * 36;
    const lift = 270 + Math.random() * 260;
    const spin = (Math.random() - 0.5) * 150;
    const frames = Array.from({ length: 25 }, (_, j) => {
      const t = j / 24;
      return {
        transform: `translate(-50%,-50%) translate(${velocity * t}px,${(down ? -1 : 1) * (325 * t * t - lift * t)}px) rotate(${spin * t}deg) scale(${Math.min(1, 0.35 + t * 5) * (1 - 0.43 * t * t)})`,
        opacity: Math.max(0, Math.min(1, t * 12, (1 - t) * 3.6)),
      };
    });
    p.animate?.(frames, {
      duration: 760 + Math.random() * 320,
      delay: Math.random() * 115,
      easing: "linear",
    });
  }
  window.setTimeout(() => layer.remove(), 1250);
}

function useEmojiPress(
  onPick: (emoji: string, strong: boolean) => void,
  holdMs: number,
  doubleTap = false,
) {
  const active = React.useRef<{
    el: HTMLButtonElement;
    id: number;
    x: number;
    y: number;
    held: boolean;
    timer: number;
    repeat?: number;
  } | null>(null);
  const last = React.useRef({ emoji: "", at: 0 });
  const [pressed, set] = React.useState("");
  const cancel = React.useCallback(() => {
    const a = active.current;
    if (!a) return;
    window.clearTimeout(a.timer);
    window.clearInterval(a.repeat);
    active.current = null;
    set("");
  }, []);
  React.useEffect(() => {
    window.addEventListener("blur", cancel);
    return () => {
      window.removeEventListener("blur", cancel);
      cancel();
    };
  }, [cancel]);
  function bind(emoji: string): React.ButtonHTMLAttributes<HTMLButtonElement> {
    function begin(el: HTMLButtonElement, id: number, x = 0, y = 0) {
      if (active.current) return;
      const timer = window.setTimeout(() => {
        const a = active.current;
        if (!a || !el.isConnected) {
          cancel();
          return;
        }
        a.held = true;
        set(emoji);
        burst(el, emoji);
        a.repeat = window.setInterval(() => {
          if (!el.isConnected) cancel();
          else burst(el, emoji, 7);
        }, 330);
      }, holdMs);
      active.current = { el, id, x, y, held: false, timer };
    }
    function end(id: number) {
      const a = active.current;
      if (!a || a.id !== id) return;
      const now = performance.now();
      const twice =
        doubleTap &&
        !a.held &&
        last.current.emoji === emoji &&
        now - last.current.at < 310;
      last.current = { emoji: twice || a.held ? "" : emoji, at: now };
      cancel();
      if (twice) {
        burst(a.el, emoji);
        return;
      }
      onPick(emoji, a.held);
    }
    return {
      className: pressed === emoji ? "emoji-held" : "",
      onContextMenu: (e) => e.preventDefault(),
      onPointerDown: (e) => {
        if (!e.isPrimary || e.button !== 0) return;
        e.currentTarget.setPointerCapture(e.pointerId);
        begin(e.currentTarget, e.pointerId, e.clientX, e.clientY);
      },
      onPointerMove: (e) => {
        const a = active.current;
        if (
          a &&
          a.id === e.pointerId &&
          Math.hypot(a.x - e.clientX, a.y - e.clientY) > 22
        )
          cancel();
      },
      onPointerCancel: cancel,
      onLostPointerCapture: (e) => {
        if (active.current?.id === e.pointerId) cancel();
      },
      onPointerUp: (e) => end(e.pointerId),
      onBlur: (e) => {
        if (active.current?.el === e.currentTarget) cancel();
      },
      onKeyDown: (e) => {
        if (e.key === "Escape") cancel();
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          if (!e.repeat) begin(e.currentTarget, -1);
        }
      },
      onKeyUp: (e) => {
        if (e.key === " " || e.key === "Enter") {
          e.preventDefault();
          end(-1);
        }
      },
      onClick: (e) => {
        if (e.detail === 0 && !active.current) onPick(emoji, false);
      },
    };
  }
  return { bind, cancel };
}

export default function LongPressReact({
  children = "Is the cat on your keyboard again?",
  emojis = defaults,
  holdMs = 380,
  onReact,
  className,
}: LongPressReactProps) {
  const trigger = React.useRef<HTMLButtonElement>(null);
  const panel = React.useRef<HTMLDivElement>(null);
  const [position, place] = React.useState<{
    left: number;
    top: number;
    width: number;
    below: boolean;
  } | null>(null);
  const [reaction, select] = React.useState("");
  const menuId = React.useId();
  const hold = React.useRef<{
    x: number;
    y: number;
    timer: number;
    id: number;
  } | null>(null);
  const previous = React.useRef(0);
  const restore = React.useRef(false);
  const clear = React.useCallback(() => {
    window.clearTimeout(hold.current?.timer);
    hold.current = null;
  }, []);
  function commit(emoji: string, strong: boolean) {
    select(emoji);
    place(null);
    previous.current = 0;
    if (restore.current) trigger.current?.focus({ preventScroll: true });
    onReact?.(emoji, strong, emojis.indexOf(emoji));
  }
  const { bind, cancel } = useEmojiPress(commit, holdMs);
  function open(keyboard = false) {
    const el = trigger.current;
    if (!el) return;
    const r = el.getBoundingClientRect(),
      width = Math.min(innerWidth - 20, emojis.length * 47 + 16);
    const below = r.top < 80;
    restore.current = keyboard;
    previous.current = 0;
    place({
      width,
      below,
      left: Math.max(
        10,
        Math.min(innerWidth - width - 10, r.left + r.width / 2 - width / 2),
      ),
      top: below ? r.bottom + 10 : r.top - 72,
    });
  }
  React.useEffect(() => () => clear(), [clear]);
  React.useEffect(() => {
    function close() {
      clear();
      cancel();
      place(null);
      previous.current = 0;
    }
    function outside(e: Event) {
      if (
        !panel.current?.contains(e.target as Node) &&
        !trigger.current?.contains(e.target as Node)
      )
        close();
    }
    function key(e: KeyboardEvent) {
      if (e.key === "Escape" && position) {
        close();
        trigger.current?.focus({ preventScroll: true });
      }
    }
    document.addEventListener("pointerdown", outside, true);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", key);
    window.addEventListener("blur", close);
    window.addEventListener("resize", close);
    window.addEventListener("scroll", outside, true);
    if (position && restore.current)
      panel.current?.querySelector("button")?.focus({ preventScroll: true });
    return () => {
      document.removeEventListener("pointerdown", outside, true);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", key);
      window.removeEventListener("blur", close);
      window.removeEventListener("resize", close);
      window.removeEventListener("scroll", outside, true);
    };
  }, [position, cancel, clear]);
  return (
    <span className="lpr-wrap">
      <style>{`
 .lpr-wrap{position:relative;display:inline-block;max-width:100%}
 .lpr-msg,.lpr-bar button{cursor:pointer;touch-action:manipulation;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;-webkit-tap-highlight-color:transparent;border:0;transition:transform .18s ease}
 .lpr-msg{font:inherit;color:#1c1c1e;text-align:left;overflow-wrap:anywhere;background:#fff;box-shadow:0 0 0 1px #0000000d,0 2px 8px #0000000f;border-radius:22px;padding:13px 18px;max-width:100%}
 .lpr-msg:active{transform:scale(.97)}
 .lpr-bar{box-sizing:border-box;position:fixed;z-index:2147483645;display:flex;align-items:center;padding:6px 8px;height:62px;background:white;border-radius:34px;box-shadow:0 8px 28px #19191922,0 1px 4px #0001;animation:lpr-in .24s cubic-bezier(.2,.85,.25,1.24)}
 .lpr-bar button{background:none;flex:1;min-width:0;padding:0;height:46px;display:grid;place-items:center;font:normal clamp(20px,8vw,31px)/1 "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif}
 .lpr-bar span{animation:lpr-in .28s cubic-bezier(.2,.8,.3,1.4) backwards}
 .lpr-badge{position:absolute;bottom:-21px;left:6px;padding:4px 7px;background:#f5f5f7;border:2px solid white;border-radius:20px;font-size:17px;line-height:1.1;pointer-events:none;animation:lpr-in .25s ease}
 @keyframes lpr-in{from{opacity:0;transform:translateY(6px) scale(.63)}to{opacity:1;transform:none}}
 @media(hover:hover){.lpr-bar button:hover{transform:translateY(-5px) scale(1.16)}}
 .lpr-bar button.emoji-held{transform:translateY(-10px) scale(1.42)}
 /* Dark mode. The bubble took its ink from whatever it was dropped
    into (color:inherit) while keeping its own light grey fill, so on
    a dark page it was near-white type on near-white paper. Both the
    bubble and the reaction bar now carry their own pair, light and
    dark; the site sets .dark and [data-theme=dark] together - see
    src/lib/siteTheme.js. The bar is position:fixed but still a
    descendant of <html>, so the ancestor selector reaches it. */
 .dark .lpr-msg,[data-theme=dark] .lpr-msg{background:#2c2c2e;box-shadow:none;color:#f2f2f7}
 .dark .lpr-bar,[data-theme=dark] .lpr-bar{background:#232326;box-shadow:0 8px 28px #00000066,0 1px 4px #00000040}
 .dark .lpr-badge,[data-theme=dark] .lpr-badge{background:#2c2c2e;border-color:#232326}
 @media(prefers-reduced-motion:reduce){.lpr-bar,.lpr-bar span,.lpr-badge,.lpr-msg,.lpr-bar button{animation:none;transition:none}}
 `}</style>
      <button
        ref={trigger}
        type="button"
        aria-expanded={!!position}
        aria-controls={position ? menuId : undefined}
        className={`lpr-msg ${className || ""}`}
        onContextMenu={(e) => {
          e.preventDefault();
          if (!position && !hold.current) open();
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || !e.isPrimary) return;
          if (position) {
            place(null);
            return;
          }
          e.currentTarget.setPointerCapture(e.pointerId);
          hold.current = {
            x: e.clientX,
            y: e.clientY,
            id: e.pointerId,
            timer: window.setTimeout(() => open(), holdMs),
          };
        }}
        onPointerMove={(e) => {
          const h = hold.current;
          if (
            h &&
            h.id === e.pointerId &&
            Math.hypot(e.clientX - h.x, e.clientY - h.y) > 12
          )
            clear();
        }}
        onPointerCancel={clear}
        onLostPointerCapture={clear}
        onPointerUp={(e) => {
          if (hold.current?.id !== e.pointerId) return;
          clear();
          if (position) return;
          const t = performance.now();
          if (previous.current && t - previous.current < 310) {
            burst(e.currentTarget, "❤️");
            commit("❤️", false);
          } else previous.current = t;
        }}
        onClick={(e) => {
          if (e.detail === 0) open(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            open(true);
          }
        }}
      >
        {children}
      </button>
      {reaction && (
        <span key={reaction} className="lpr-badge" aria-live="polite">
          {reaction}
        </span>
      )}
      {position &&
        createPortal(
          <div
            role="group"
            aria-label="Reactions"
            id={menuId}
            ref={panel}
            className="lpr-bar"
            style={{
              left: position.left,
              top: position.top,
              width: position.width,
              transformOrigin: position.below ? "top" : "bottom",
            }}
            onKeyDown={(e) => {
              if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault();
                const items = Array.from(
                  e.currentTarget.querySelectorAll("button"),
                );
                items[
                  (items.indexOf(e.target as HTMLButtonElement) +
                    (e.key === "ArrowLeft" ? -1 : 1) +
                    items.length) %
                    items.length
                ]?.focus();
              }
            }}
          >
            {emojis.map((x, i) => (
              <button
                key={x}
                type="button"
                {...bind(x)}
                aria-label={`React with ${x}`}
              >
                <span style={{ animationDelay: i * 22 + "ms" }}>{x}</span>
              </button>
            ))}
          </div>,
          document.body,
        )}
    </span>
  );
}
