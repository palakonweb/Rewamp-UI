"use client";
import * as React from "react";

type Props = {
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (day: boolean) => void;
  width?: number | string;
  disabled?: boolean;
  label?: string;
};

function mount(canvas: HTMLCanvasElement, initial: boolean) {
  const ctx = canvas.getContext("2d")!;
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
  const ease=(t:number)=>t*t*(3-2*t);
  const ramp=(t:number,a:number,b:number)=>ease(Math.max(0,Math.min(1,(t-a)/(b-a))));
  let position=+initial, morph=position, goal=position, frame=0;

  // Grow the solar disc while a circular shadow moves in from the upper right.
  // Each dot stays on its grid point and shrinks smoothly at the two boundaries.
  function icon(night:number) {
    const radius=mix(3.7,6.8,ramp(night,0,.83));
    const offset=mix(7.6,2.85,ramp(night,.12,1));
    function dot(x:number,y:number,size:number) {
      if (size<=.001) return;
      ctx.moveTo(x+size,y);
      ctx.arc(x,y,size,0,2*Math.PI);
    }
    ctx.save();
    ctx.translate(2*night,-2*night);
    ctx.fillStyle="#303137";
    ctx.beginPath();
    for(let i=-7;i<=7;i++) for(let j=-7;j<=7;j++) {
      const outer=radius-Math.hypot(i,j);
      const inner=Math.hypot(i-offset,j+offset)-5.85;
      dot(i*5,j*5,2.06*ramp(Math.min(outer,inner),-.55,.55));
    }
    const rays=1-ramp(night,0,.45);
    for(let i=0;i<8;i++) {
      const angle=i*Math.PI/4+(1-rays)*.22;
      for(let k=0;k<3;k++) {
        const distance=radius*5+(9+k*5.5)*rays;
        dot(distance*Math.cos(angle),distance*Math.sin(angle),2*rays);
      }
    }
    ctx.fill();
    ctx.restore();
  }

  function draw() {
    const c=ctx, day=.5*position+.5*morph;
    const rgb=(a:number[],b:number[],alpha=1)=>
      'rgba('+a.map((v,i)=>Math.round(mix(v,b[i],day))).join(',')+','+alpha+')';
    c.setTransform(2,0,0,2,600,400);
    c.clearRect(-300,-200,600,400);
    const track=canvas.parentElement!;
    track.style.background=rgb([42,43,48],[228,227,225]);
    track.style.boxShadow="inset 0 0.6cqw 1.6cqw rgba(0,0,0,.09), inset 0 0 0 .22cqw rgba(0,0,0,.04)";
    c.save();
    c.translate(mix(-93,93,position),0);
    const face=new Path2D();
    face.roundRect(-86,-86,172,172,51);
    c.fillStyle=rgb([225,226,230],[255,255,254]);
    c.shadowColor="rgba(0,0,0,.16)";
    c.shadowBlur=22;
    c.shadowOffsetY=9;
    c.fill(face);
    c.shadowBlur=c.shadowOffsetY=0;
    icon(1-morph);
    c.restore();
  }
  draw();
  return {
    set(day:boolean) {
      if (+day===goal) return;
      cancelAnimationFrame(frame);
      goal=+day;
      const p=position,m=morph,start=performance.now();
      const slideMs=680*Math.sqrt(Math.abs(goal-p));
      const morphMs=1150*Math.sqrt(Math.abs(goal-m));
      function tick(now:number) {
        const t=reduce.matches ? 1150 : Math.max(0,now-start);
        const u=slideMs ? Math.min(t/slideMs,1) : 1;
        // Zero velocity at both stops, with a longer deceleration.
        position=mix(p,goal,1-(1-u)**4*(1+4*u));
        morph=mix(m,goal,morphMs ? ramp(t,0,morphMs) : 1);
        draw();
        if(t<Math.max(slideMs,morphMs)) frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    },
    destroy(){cancelAnimationFrame(frame)}
  };
}

/** Checked means daylight. Use onCheckedChange to update the surrounding theme. */
export default function DitherToggle({checked,defaultChecked=true,onCheckedChange,width=200,disabled=false,label="Light mode"}:Props) {
  const [local,setLocal]=React.useState(defaultChecked);
  const day=checked??local;
  const canvas=React.useRef<HTMLCanvasElement>(null);
  const engine=React.useRef<ReturnType<typeof mount>|null>(null);
  const first=React.useRef(day);
  React.useEffect(()=>{
    const instance=mount(canvas.current!,first.current);
    engine.current=instance;
    return ()=>instance.destroy();
  },[]);
  React.useEffect(()=>engine.current?.set(day),[day]);
  return (
    <button type="button" role="switch" aria-checked={day} aria-label={label} disabled={disabled}
      onClick={()=>{if(checked===undefined)setLocal(!day);onCheckedChange?.(!day)}}
      style={{display:"inline-block",verticalAlign:"middle",width,maxWidth:"100%",aspectRatio:"386 / 200",
        padding:0,border:0,borderRadius:"16.6% / 32%",background:"transparent",containerType:"inline-size",
        position:"relative",overflow:"visible",outlineOffset:6,cursor:disabled?"default":"pointer",
        opacity:disabled ? 0.55 : 1,touchAction:"manipulation",WebkitTapHighlightColor:"transparent"}}>
      <span style={{position:"absolute",inset:0,borderRadius:"inherit",pointerEvents:"none"}}>
        <canvas ref={canvas} aria-hidden="true" width={1200} height={800}
          style={{position:"absolute",width:"155.44%",height:"200%",left:"-27.72%",top:"-50%"}}/>
      </span>
    </button>
  );
}
