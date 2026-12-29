/* A pill of glossy blue: a marbled gradient drifting under a fixed highlight.
   CSS only. Set --component-accent-fill to change the colour; every shade in
   the marbling is mixed from it. */
const css = `
.gloss{--g:var(--component-accent-fill,#0071eb);position:relative;isolation:isolate;overflow:hidden;min-width:220px;padding:16px 40px;border:0;border-radius:999px;cursor:pointer;
 color:#fff;font:600 16px/1.5 'SF Pro',-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;
 background:linear-gradient(115deg,var(--g),color-mix(in srgb,var(--g) 72%,black) 22%,color-mix(in srgb,var(--g) 94%,white) 40%,color-mix(in srgb,var(--g) 78%,black) 58%,color-mix(in srgb,var(--g) 62%,black) 76%,var(--g)) 0 50%/220% 220%;
 box-shadow:inset 0 1px 0 rgb(255 255 255/.35),inset 0 -2px 4px rgb(0 0 0/.25),0 14px 28px -12px color-mix(in srgb,var(--g) 70%,transparent);
 animation:gloss-drift 6s ease-in-out infinite;transition:transform .25s cubic-bezier(.22,1,.36,1),box-shadow .25s}
.gloss::before{content:"";position:absolute;z-index:-1;inset:3px 12px auto;height:46%;border-radius:999px;background:linear-gradient(rgb(255 255 255/.42),rgb(255 255 255/.04));pointer-events:none}
.gloss:hover{transform:translateY(-2px);box-shadow:inset 0 1px 0 rgb(255 255 255/.4),inset 0 -2px 4px rgb(0 0 0/.25),0 20px 34px -12px color-mix(in srgb,var(--g) 80%,transparent)}
.gloss:active{transform:scale(.97)}
.gloss:focus-visible{outline:2px solid var(--g);outline-offset:3px}
@keyframes gloss-drift{50%{background-position:100% 50%}}
@media (prefers-reduced-motion:reduce){.gloss{animation:none;transition:none}}
`;

export function GlossButton({ children = 'Pet the cat', className = '', ...props }) {
  return (
    <button type="button" className={`gloss ${className}`} {...props}>
      <style>{css}</style>
      {children}
    </button>
  );
}

export default function GlossButtonShowcase() {
  return (
    <div className="w-full h-full flex items-center justify-center p-8">
      <GlossButton />
    </div>
  );
}
