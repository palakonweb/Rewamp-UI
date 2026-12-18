"use client";

import * as React from "react";

export type Todo = { id: string; label: string; done?: boolean };
export type TodoListProps = {
  items?: Todo[];
  accent?: string;
  settleDelay?: number;
  onChange?: (items: Todo[]) => void;
  className?: string;
};

const defaults: Todo[] = [
  { id: "1", label: "Organize a user testing session" },
  { id: "2", label: "Prepare designs for client review" },
  { id: "3", label: "15-minute meditation" },
];

type Row = Todo & { rank: number; done: boolean; completed: number };
function ordered(rows: Row[]) {
  return [...rows].sort((a,b) => Number(a.done)-Number(b.done) ||
    (a.done ? a.completed-b.completed : a.rank-b.rank));
}

export default function TodoList({
  items=defaults, accent="var(--component-accent,#007aff)", settleDelay=650, onChange, className=""
}: TodoListProps) {
  const [rows,setRows] = React.useState<Row[]>(() => ordered(items.map((item,rank) =>
    ({...item,rank,completed:rank,done:!!item.done}))));
  const latest = React.useRef(rows);
  const sequence = React.useRef(rows.length);
  const settled = React.useRef(rows);
  const [order,setOrder] = React.useState(() => rows.map(row=>row.id));
  const timers = React.useRef(new Map<string,number>());
  const nodes = React.useRef(new Map<string,HTMLLIElement>());
  const running = React.useRef(new Map<string,Animation>());
  const first = React.useRef(new Map<string,number>());
  const focus = React.useRef<HTMLButtonElement|null>(null);

  React.useLayoutEffect(() => {
    const pending=timers.current, active=running.current;
    return () => {
      pending.forEach(timer=>window.clearTimeout(timer));
      pending.clear();
      active.forEach(animation=>animation.cancel());
      active.clear();
    };
  },[]);

  function toggle(id:string) {
    const stamp=++sequence.current;
    const next=latest.current.map(row=>row.id===id ?
      {...row,done:!row.done,completed:stamp} : row);
    latest.current=next;
    setRows(next);
    const target=next.find(row=>row.id===id)!;
    window.clearTimeout(timers.current.get(id));
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer=window.setTimeout(()=>{
      timers.current.delete(id);
      // Commit only this row. Other checks may still be drawing their lines.
      settled.current=ordered(settled.current.map(row=>row.id===id?target:row));
      nodes.current.forEach((node,key)=>{
        first.current.set(key,node.getBoundingClientRect().top);
        if(node.contains(document.activeElement))focus.current=document.activeElement as HTMLButtonElement;
      });
      setOrder(settled.current.map(row=>row.id));
    },reduce?0:target.done?settleDelay:130);
    timers.current.set(id,timer);
    onChange?.(next.map(({id,label,done})=>({id,label,done})));
  }

  React.useLayoutEffect(()=>{
    if(!first.current.size)return;
    // Measure the visual position before cancelling any in-flight animation.
    // FLIP owns the outer translation. Press, hover and scale live inside it.
    const active=running.current;
    active.forEach(animation=>animation.cancel());
    active.clear();
    const reduce=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const moves=order.map(id=>{
      const node=nodes.current.get(id)!;
      const top=node.getBoundingClientRect().top;
      return {id,node,dy:(first.current.get(id)??top)-top};
    });
    first.current.clear();
    if(focus.current && document.activeElement===document.body)focus.current.focus({preventScroll:true});
    focus.current=null;
    if(reduce)return;
    for(const {id,node,dy} of moves){
      if(Math.abs(dy)<.25||!node.animate)continue;
      const sink=dy<0&&node.dataset.done==="true";
      const animation=node.animate([
        {transform:"translate3d(0,"+dy+"px,0) scale(1)"},
        {transform:"translate3d(0,"+dy*.68+"px,0) scale("+(sink ? .966 : 1)+")",offset:.32},
        {transform:"translate3d(0,0,0) scale(1)"}
      ],{duration:Math.min(640,410+Math.abs(dy)*1.25),easing:"cubic-bezier(.22,.76,.21,1)"});
      active.set(id,animation);
      animation.onfinish=()=>{if(active.get(id)===animation)active.delete(id)};
    }
  },[order]);

  const byId=new Map(rows.map(row=>[row.id,row]));
  return <>
    <style>{css}</style>
    <ul className={"lt-list "+className} style={{"--lt-accent":accent} as React.CSSProperties}>
      {order.map(id=>{
        const row=byId.get(id)!;
        return <li key={id} data-done={row.done}
          ref={node=>{if(node)nodes.current.set(id,node);else nodes.current.delete(id)}}>
          <button type="button" role="checkbox" aria-checked={row.done} onClick={()=>toggle(id)}
            onPointerMove={e=>{
              if(e.pointerType!=="mouse")return;
              const r=e.currentTarget.getBoundingClientRect();
              e.currentTarget.style.setProperty("--lt-x", (e.clientX-r.left)+"px");
            }}>
            <span className="lt-check" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="22" height="22">
                <path pathLength="1" d="M6.8 12.4 10.3 16 17.6 8.2" fill="none" stroke="white" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </span>
            <span className="lt-label"><span>{row.label}</span></span>
          </button>
        </li>;
      })}
    </ul>
  </>;
}

const css=`
.lt-list{
  --lt-curve:cubic-bezier(.22,.8,.2,1);
  position:relative;isolation:isolate;list-style:none;margin:0;padding:0;
  display:flex;flex-direction:column;align-items:flex-start;gap:12px;
  width:max-content;max-width:100%;font:500 16px/1.36 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  color:#212121;letter-spacing:-.026em;-webkit-font-smoothing:antialiased
}
.lt-list>li{position:relative;z-index:2;max-width:100%;transform-origin:left center}
.lt-list>li[data-done=true]{z-index:1}
.lt-list button{
  appearance:none;position:relative;isolation:isolate;display:flex;align-items:center;
  cursor:pointer;box-sizing:border-box;gap:12px;min-height:54px;max-width:100%;
  padding:12px 23px 12px 14px;border:0;border-radius:30px;text-align:left;
  font:inherit;color:inherit;letter-spacing:inherit;touch-action:manipulation;
  -webkit-tap-highlight-color:transparent;user-select:none;
  background:linear-gradient(155deg,#ffffffad,#ffffff5c 58%,#ffffff80);
  -webkit-backdrop-filter:blur(19px) saturate(160%);backdrop-filter:blur(19px) saturate(160%);
  box-shadow:inset 0 1.5px 1px #fffffff5,inset 1px 0 1px #ffffffc9,
    inset -1px -1px 1px #ffffffbf,inset 0 -3px 6px #52525213,
    0 3px 6px #3434340b,0 10px 22px -9px #36363636;
  transform-origin:left center
}
.lt-list button::before{content:"";position:absolute;inset:0;border-radius:inherit;z-index:-1;
  background:radial-gradient(115px 50px at var(--lt-x,50%) 0%,#fffb,transparent);
  opacity:0;transition:opacity .32s;pointer-events:none}
.lt-list button[aria-checked=true]{transform:scale(.982);background-color:#ffffff28}
.lt-list button:focus-visible{outline:2px solid var(--lt-accent);outline-offset:4px}
.lt-check{
  position:relative;display:grid;place-items:center;width:24px;height:24px;flex:none;border-radius:50%;
  box-shadow:inset 0 0 0 1.5px #6b6b6b3f,inset 0 2px 3px #47474718,0 1px 1px #ffffffbf;
  background:#ffffff42;transition:box-shadow .25s
}
.lt-check::before,.lt-check::after{content:"";position:absolute;inset:0;border-radius:50%;transform:scale(0)}
.lt-check::before{
  background:linear-gradient(155deg,#ffffff59,transparent 62%,#0001),var(--lt-accent);
  box-shadow:inset 0 1px 1px #fffa,inset 0 -1px 2px #0002,0 3px 8px color-mix(in srgb,var(--lt-accent) 26%,transparent);
  transition:transform .28s var(--lt-curve)
}
.lt-check::after{border:1px solid var(--lt-accent);opacity:0}
.lt-check svg{position:relative}
.lt-check path{stroke-dasharray:1;stroke-dashoffset:1;transition:stroke-dashoffset .16s}
.lt-list [aria-checked=true] .lt-check::before{transform:scale(1);transition:transform .41s cubic-bezier(.25,1.54,.42,1)}
.lt-list [aria-checked=true] .lt-check::after{animation:lt-ring .52s ease-out}
.lt-list [aria-checked=true] path{stroke-dashoffset:0;transition:stroke-dashoffset .24s ease-out .09s}
.lt-label{min-width:0;overflow-wrap:anywhere;transition:color .36s ease .09s}
.lt-label>span{background:linear-gradient(currentColor,currentColor) left 55%/0% 1.4px no-repeat;
  -webkit-box-decoration-break:clone;box-decoration-break:clone;transition:background-size .28s var(--lt-curve)}
.lt-list [aria-checked=true] .lt-label{color:#636363}
.lt-list [aria-checked=true] .lt-label>span{background-size:100% 1.4px;transition:background-size .45s var(--lt-curve) .12s}
@keyframes lt-ring{from{opacity:.54;transform:scale(.8)}to{opacity:0;transform:scale(1.65)}}
@media(hover:hover){
  .lt-list button:hover::before{opacity:1}
  .lt-list button:hover{translate:0 -1px}
  .lt-list button:hover .lt-check{box-shadow:inset 0 0 0 1.5px color-mix(in srgb,var(--lt-accent) 58%,transparent)}
}
.lt-list button{transition:transform .46s var(--lt-curve),translate .35s var(--lt-curve),scale .35s var(--lt-curve),background-color .45s}
.lt-list button:active{scale:.974;translate:0 0;transition-duration:.12s}



/* ── Dark ────────────────────────────────────────────────────────
   The glass is white laid over what is behind it, so on a dark page
   it came out as a white card with dark text. Only the declarations
   that carry colour are restated; the geometry and the timing above
   are shared. The page wins over the OS: the shell sets data-theme,
   and its light mode must survive a dark system. */
:is(.dark,[data-theme=dark]) .lt-list{color:#ededed}
:is(.dark,[data-theme=dark]) .lt-list button{background:linear-gradient(155deg,#ffffff21,#ffffff0d 58%,#ffffff17);box-shadow:inset 0 1.5px 1px #ffffff33,inset 1px 0 1px #ffffff1f,inset -1px -1px 1px #ffffff17,inset 0 -3px 6px #0000003d,0 10px 24px -12px #0000008a}
:is(.dark,[data-theme=dark]) .lt-list button[aria-checked=true]{background-color:#ffffff14}
:is(.dark,[data-theme=dark]) .lt-check{box-shadow:inset 0 0 0 1.5px #ffffff3d,inset 0 2px 3px #00000040,0 1px 1px #ffffff0f;background:#ffffff14}
:is(.dark,[data-theme=dark]) .lt-list button::before{background:radial-gradient(115px 50px at var(--lt-x,50%) 0%,#ffffff26,transparent)}
:is(.dark,[data-theme=dark]) .lt-list [aria-checked=true] .lt-label{color:#8d8d8d}

@media(prefers-color-scheme:dark){
:root:not([data-theme]) .lt-list{color:#ededed}
:root:not([data-theme]) .lt-list button{background:linear-gradient(155deg,#ffffff21,#ffffff0d 58%,#ffffff17);box-shadow:inset 0 1.5px 1px #ffffff33,inset 1px 0 1px #ffffff1f,inset -1px -1px 1px #ffffff17,inset 0 -3px 6px #0000003d,0 10px 24px -12px #0000008a}
:root:not([data-theme]) .lt-list button[aria-checked=true]{background-color:#ffffff14}
:root:not([data-theme]) .lt-check{box-shadow:inset 0 0 0 1.5px #ffffff3d,inset 0 2px 3px #00000040,0 1px 1px #ffffff0f;background:#ffffff14}
:root:not([data-theme]) .lt-list button::before{background:radial-gradient(115px 50px at var(--lt-x,50%) 0%,#ffffff26,transparent)}
:root:not([data-theme]) .lt-list [aria-checked=true] .lt-label{color:#8d8d8d}
}

@media(prefers-reduced-motion:reduce){
  .lt-list *,.lt-list *::before,.lt-list *::after{animation:none!important;transition:none!important}
  .lt-list button{transform:none!important;translate:none!important;scale:none!important}
}
`;
