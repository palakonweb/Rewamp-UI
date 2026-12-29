"use client";
import * as React from "react";

export const levels = ["Low","Medium","High","Extreme"] as const;
export type Level = 0 | 1 | 2 | 3;
export type EffortProps = {
  variant?: "dither" | "glass";
  defaultValue?: Level;
  onChange?: (level: Level, name: typeof levels[number]) => void;
  className?: string;
};
const clamp=(n:number)=>Math.max(0,Math.min(3,n));
const snap=(n:number)=>Math.round(clamp(n)) as Level;
const inks = {
  dither:["#8fd0ff","#4ea8ff","#1f85ff","#0a62e0"],
  glass:["#8fd0ff","#4ea8ff","#1f85ff","#0a62e0"]
};
const bayer=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];

// A fixed pixel lattice avoids random noise as the leading edge moves.
function printDots(canvas:HTMLCanvasElement,extent:number){
  const c=canvas.getContext("2d");
  if(!c)return;
  const w=Math.round(canvas.clientWidth/2),h=Math.round(canvas.clientHeight/2);
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  c.clearRect(0,0,w,h);
  c.fillStyle="#f5f5f5";
  const edge=Math.max(1,(h+(w-h)*extent/3));
  for(let x=0;x<edge;x++){
    const u=x/edge;
    for(let y=0;y<h;y++){
      const v=y/h;
      const density=.045+.44*Math.pow(u,1.38)+.075*Math.sin(u*7+v*4-extent);
      if((bayer[(y%4)*4+x%4]+.5)/16<density)c.fillRect(x,y,1,1);
    }
  }
}

// Direction is handled by mirroring. The trailing lobe contracts into a circle.
function outline(length:number){
  const r=21;
  if(length<.1)return "M0 -21 A21 21 0 1 1 0 21 A21 21 0 1 1 0 -21Z";
  const h=21-Math.min(10,length*.38);
  const handle=Math.min(9,length*.36);
  return [
    "M0 -21 A21 21 0 1 1 0 21",
    "C",-handle,21, -length*.52,h-2,-length,h,
    "A",h,h,0,0,1,-length,-h,
    "C",-length*.52,2-h,-handle,-r,0,-r,"Z"
  ].join(" ");
}

export default function ThinkingEffort({variant="dither",defaultValue=0,onChange,className=""}:EffortProps){
  const [value,setValue]=React.useState<Level>(defaultValue);
  const track=React.useRef<HTMLDivElement>(null);
  const path=React.useRef<SVGPathElement>(null);
  const dots=React.useRef<HTMLCanvasElement>(null);
  const selected=React.useRef(defaultValue);
  const drag=React.useRef<{id:number;offset:number}|null>(null);
  const motion=React.useRef({x:Number(defaultValue),target:Number(defaultValue),v:0,tail:0});
  const start=React.useRef<()=>void>(()=>{});

  React.useEffect(()=>{
    const el=track.current!, m=motion.current;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let frame=0,last=0;
    function paint(){
      const width=el.clientWidth,h=el.clientHeight;
      const center=h/2+(width-h)*m.x/3;
      el.style.setProperty("--center",center+"px");
      const tail=Math.min(Math.abs(m.tail),Math.max(0,((m.tail>0?center:width-center)-h/2)*48/h));
      path.current?.setAttribute("d",outline(tail));
      path.current?.setAttribute("transform",m.tail<0?"scale(-1 1)":"scale(1 1)");
      if(dots.current)printDots(dots.current,m.x);
    }
    function tick(now:number){
      frame=0;
      const dt=last?Math.min(.04,(now-last)/1000):1/60;
      last=now;
      const frequency=drag.current?54:19;
      // Analytic critically damped spring, independent of frame rate.
      const d=m.x-m.target,k=m.v+frequency*d,e=Math.exp(-frequency*dt);
      m.x=clamp(m.target+(d+k*dt)*e);
      m.v=(m.v-frequency*k*dt)*e;
      const stretch=Math.max(-34,Math.min(34,m.v*6.5));
      m.tail+=(stretch-m.tail)*(1-Math.exp(-dt*(drag.current?26:15)));
      if(reduced.matches||(Math.abs(m.target-m.x)<.0003&&Math.abs(m.v)<.01&&Math.abs(m.tail)<.12)){
        m.x=m.target;m.v=0;m.tail=0;last=0;
      }else frame=requestAnimationFrame(tick);
      paint();
    }
    start.current=()=>{if(!frame)frame=requestAnimationFrame(tick)};
    const resize=new ResizeObserver(paint);
    resize.observe(el);paint();start.current();
    return ()=>{resize.disconnect();cancelAnimationFrame(frame)};
  },[variant]);

  function move(n:number){
    const next=snap(n);
    motion.current.target=clamp(n);
    start.current();
    if(next!==selected.current){
      selected.current=next;
      setValue(next);
      onChange?.(next,levels[next]);
    }
  }
  function position(x:number){
    const rect=track.current!.getBoundingClientRect();
    return 3*(x-rect.left-rect.height/2)/Math.max(1,rect.width-rect.height);
  }
  function finish(e:React.PointerEvent){
    const active=drag.current;
    if(!active||active.id!==e.pointerId)return;
    drag.current=null;
    move(e.type==="pointerup"?snap(position(e.clientX)-active.offset):selected.current);
  }
  return <div className={"te "+className} data-look={variant}
    style={{"--ink":inks[variant][value]} as React.CSSProperties}>
    <style>{css}</style>
    <div className="te-title">Thinking effort<span>{levels[value]}</span></div>
    <div ref={track} className="te-track" role="slider" tabIndex={0}
      aria-label="Thinking effort" aria-valuemin={0} aria-valuemax={3} aria-valuenow={value} aria-valuetext={levels[value]}
      style={{"--center":"calc(var(--h) / 2 + (100% - var(--h)) * "+(defaultValue/3)+")"} as React.CSSProperties}
      onKeyDown={e=>{
        const map:Record<string,number>={ArrowRight:1,ArrowUp:1,ArrowLeft:-1,ArrowDown:-1,Home:-3,End:3};
        if(Object.prototype.hasOwnProperty.call(map,e.key)){e.preventDefault();move(selected.current+map[e.key])}
      }}
      onPointerDown={e=>{
        if(!e.isPrimary||e.button!==0||drag.current)return;
        const el=e.currentTarget;
        el.focus({preventScroll:true});el.setPointerCapture(e.pointerId);
        const n=position(e.clientX),offset=n-motion.current.x;
        const thumb=Math.abs(offset)*(el.clientWidth-el.clientHeight)/3<el.clientHeight/2;
        drag.current={id:e.pointerId,offset:thumb?offset:0};
        if(!thumb)move(n);
      }}
      onPointerMove={e=>{const a=drag.current;if(a?.id===e.pointerId)move(position(e.clientX)-a.offset)}}
      onPointerUp={finish} onPointerCancel={finish} onLostPointerCapture={finish}>
      <div className="te-marks" aria-hidden>{levels.map(name=><i key={name}/>)}</div>
      <div className="te-fill" aria-hidden>{variant==="dither"&&<canvas ref={dots}/>}</div>
      <div className="te-thumb" aria-hidden>
        <svg viewBox="-24 -24 48 48" width="100%" height="100%" overflow="visible">
          <path ref={path} d={outline(0)} fill="white"/>
          <g className="te-symbol" key={value} fill="var(--ink)">
            {value===3?<path d="M0 -10 C1 -3 3 -1 10 0 C3 1 1 3 0 10 C-1 3 -3 1 -10 0 C-3 -1 -1 -3 0 -10"/>:
              Array.from({length:value+1},(_,i)=><circle key={i} cx={(i-value/2)*8.5} cy="0" r="2.8"/>)}
          </g>
        </svg>
      </div>
    </div>
    <div className="te-labels">{levels.map((name,i)=>
      <button type="button" key={name} aria-pressed={value===i} onClick={()=>move(i)}>{name}</button>)}</div>
  </div>;
}

export function DitherEffort(props:Omit<EffortProps,"variant">){return <ThinkingEffort {...props} variant="dither"/>}
export function LiquidEffort(props:Omit<EffortProps,"variant">){return <ThinkingEffort {...props} variant="glass"/>}

const css=`
.te{width:min(100%,480px);margin:auto;font:500 16px/1.2 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  letter-spacing:-.035em;color:#1c1c1c;--sub:#747474;--h:clamp(40px,10vw,48px);user-select:none}
.te-title{display:flex;align-items:center;justify-content:space-between;margin-bottom:15px;font-size:clamp(17px,4vw,20px);font-weight:600}
.te-title span{font-weight:450;color:var(--sub)}
.te-track{position:relative;isolation:isolate;background:#e6e6eb;border-radius:99px;height:var(--h);touch-action:none;cursor:pointer}
.te-track:active{cursor:grabbing}
.te-marks,.te-labels{display:flex;justify-content:space-between;align-items:center;margin-inline:calc(var(--h) / 2)}
.te-marks{position:absolute;inset:0;pointer-events:none}
.te-marks i{width:0;display:grid;justify-content:center}
.te-marks i:before{content:"";width:6px;height:6px;border-radius:50%;background:#c6c6c6}
.te-fill{position:absolute;inset:0;pointer-events:none;border-radius:inherit;background-color:var(--ink);
 clip-path:inset(0 calc(100% - var(--center) - var(--h) / 2) 0 0 round 99px);transition:background-color .32s}
.te-fill canvas{width:100%;height:100%;image-rendering:pixelated;display:block}
.te-thumb{position:absolute;left:var(--center);width:var(--h);height:100%;transform:translateX(-50%);pointer-events:none}
.te-thumb svg{display:block;transition:scale .28s cubic-bezier(.2,.88,.3,1.3)}
.te-track:active svg{scale:.94}
.te-symbol{animation:teIn .32s cubic-bezier(.25,.96,.32,1.3)}
@keyframes teIn{from{opacity:0;transform:scale(.45)}}
.te-labels{padding-top:2px}
.te-labels button{display:flex;justify-content:center;align-items:center;width:64px;margin-inline:-32px;position:relative;
  height:44px;background:none;padding:0;border:0;font:inherit;font-size:clamp(13px,3.3vw,16px);
  letter-spacing:inherit;color:var(--sub);cursor:pointer;transition:color .22s}
.te-labels button::after{content:"";position:absolute;inset:0 auto;width:64px;border-radius:10px}
.te-labels button[aria-pressed=true]{color:inherit;font-weight:600}
.te-labels button:hover{color:inherit}
.te-labels button:focus-visible{outline:none}
.te-labels button:focus-visible::after,.te-track:focus-visible{outline:2px solid var(--ink);outline-offset:3px}
.te[data-look=glass]{color:#242424;--sub:#575757}
.te[data-look=glass] .te-track{background:linear-gradient(150deg,#ffffff96,#ffffff3b 60%,#ffffff76);
  backdrop-filter:blur(20px) saturate(155%);-webkit-backdrop-filter:blur(20px) saturate(155%);
  box-shadow:0 10px 27px -9px #3d3d3d42,inset 0 1.5px 1px #fff,inset 1px 0 1px #fff9,inset -1px -1px 1px #fffc,inset 0 -3px 6px #38383818}
.te[data-look=glass] .te-marks i:before{background:#40404049;box-shadow:0 1px 1px #fffb}
.te[data-look=glass] .te-fill{background-image:linear-gradient(175deg,#fff6,transparent 53%,#27272725);
  box-shadow:inset 0 2px 2px #fffb,inset 0 -2px 3px #2e2e2e44;opacity:.92}
.te[data-look=glass] .te-thumb svg{filter:drop-shadow(0 2px 3px #25252542)}
.te[data-look=glass] .te-thumb svg>path{fill:#fcfcfcf0;stroke:#fff;stroke-width:1.4}

/* Dark mode. The component was built against a white page: its type
   is #1c1c1c with a #747474 sub, which on the docs page's near-black
   stage left the title, the level and the four labels unreadable -
   dark grey on dark grey. The track goes dark with it: left light, it
   was the brightest thing on the page before anything was picked.
   The site sets both .dark and [data-theme=dark] (src/lib/siteTheme.js),
   so both are matched. */
.dark .te,[data-theme=dark] .te{color:#f4f4f5;--sub:#a8a8a8}
.dark .te[data-look=glass],[data-theme=dark] .te[data-look=glass]{color:#f8f8f9;--sub:#b2b2b2}
.dark .te-track,[data-theme=dark] .te-track{background:#2c2c2e}
.dark .te[data-look=glass] .te-track,[data-theme=dark] .te[data-look=glass] .te-track{background:linear-gradient(150deg,#ffffff24,#ffffff0d 60%,#ffffff1a);
  box-shadow:0 10px 27px -9px #000000a0,inset 0 1px 1px #ffffff4d,inset 0 -1px 2px #ffffff1a}
.dark .te[data-look=glass] .te-marks i:before,[data-theme=dark] .te[data-look=glass] .te-marks i:before{background:#ffffff52;box-shadow:none}
.dark .te-marks i:before,[data-theme=dark] .te-marks i:before{background:#ffffff38}

@media(prefers-reduced-motion:reduce){.te *{animation:none!important;transition:none!important}}
`;
