"use client";
import {useEffect,useLayoutEffect,useRef,useState,type ComponentProps} from "react";
export type GridRevealProps = Omit<ComponentProps<"div">, "children"> & {
  src?: string | null;
  alt?: string;
  progress?: number;
  aspect?: number;
  caption?: string;
  estimatedDuration?: number;
  onRevealComplete?: () => void;
  onError?: () => void;
};
const screen8 = [
  0,48,12,60,3,51,15,63,32,16,44,28,35,19,47,31,
  8,56,4,52,11,59,7,55,40,24,36,20,43,27,39,23,
  2,50,14,62,1,49,13,61,34,18,46,30,33,17,45,29,
  10,58,6,54,9,57,5,53,42,26,38,22,41,25,37,21
];
const unit=(n:number)=>Math.min(1,Math.max(0,n));

export function GridReveal({src,alt="",progress,aspect=1,caption,estimatedDuration=6000,
  onRevealComplete,onError,style,...props}:GridRevealProps){
  const layer=useRef<HTMLCanvasElement>(null);
  const picture=useRef<HTMLImageElement>(null);
  const [status,setStatus]=useState("waiting");
  const options=useRef({progress,estimatedDuration,onRevealComplete,onError});
  useEffect(()=>{options.current={progress,estimatedDuration,onRevealComplete,onError}});
  const ratio=Number.isFinite(aspect)&&aspect>0?aspect:1;
  useLayoutEffect(()=>{
    const canvas=layer.current!,image=picture.current!;
    const ctx=canvas.getContext("2d");
    if(!ctx)return;
    setStatus("waiting");
    const media=matchMedia("(prefers-reduced-motion: reduce)");
    const start=performance.now();
    let live=true,frame=0,arrival=-1,previous=-100,done=false;
    let tone:Float32Array|undefined;
    let buffer:ImageData;
    // Only the small sampling canvas needs pixel access. Cross-origin images
    // can still reveal through the transparent holes without readable pixels.
    function sample(){
      if(!src||!image.naturalWidth)return;
      const w=canvas.width,h=canvas.height;
      const tmp=document.createElement("canvas");
      tmp.width=w;tmp.height=h;
      const g=tmp.getContext("2d")!;
      const k=Math.max(w/image.naturalWidth,h/image.naturalHeight);
      const a=image.naturalWidth*k,b=image.naturalHeight*k;
      g.drawImage(image,(w-a)/2,(h-b)/2,a,b);
      try{
        const data=g.getImageData(0,0,w,h).data;
        tone=Float32Array.from({length:w*h},(_,i)=>{
          const j=i*4;
          return (data[j]*.26+data[j+1]*.65+data[j+2]*.09)/255;
        });
      }catch{tone=undefined}
    }
    function draw(now:number){
      const {progress:p,estimatedDuration:ms}=options.current;
      const waiting=p==null?1-Math.exp(-(now-start)/Math.max(1,ms)):unit(p);
      const t=arrival<0?0:unit((now-arrival)/Math.min(4200,Math.max(900,ms*.6)));
      const w=canvas.width,h=canvas.height,data=buffer.data;
      const clock=media.matches?0:(now-start)*.001;
      for(let y=0;y<h;y++){
        const v=y/h;
        const bend=.066*Math.sin(v*8+clock)+.03*Math.cos(v*17-clock);
        for(let x=0;x<w;x++){
          const i=y*w+x,j=i*4,u=x/w;
          const threshold=(screen8[(y&7)*8+(x&7)]+.5)/64;
          const wave=.68*u+.32*(1-v)+bend;
          const pass=wave*.68+threshold*.32;
          // First pass prints a two-ink proof. The second removes the paper.
          if(arrival>=0 && (t-.39)*2.12>pass+.08){
            data[j+3]=0;continue;
          }
          const ridge=.5+.23*Math.sin(u*6+clock)+.09*Math.sin(u*14-clock);
          const fill=unit(.48+(ridge-v)*1.45+.16*Math.cos(v*9+u*5+clock)-.34*waiting);
          const ink=arrival>=0 && t*2.65>pass+.08 && tone
             ? threshold>unit((tone[i]-.09)*1.18) : threshold>fill;
          data[j]=ink?27:242;data[j+1]=ink?42:245;
          data[j+2]=ink?110:255;data[j+3]=255;
        }
      }
      ctx!.putImageData(buffer,0,0);
    }
    const resize=()=>{
      if(done)return;
      canvas.width=Math.max(1,Math.min(540,Math.round(canvas.clientWidth/2)));
      canvas.height=Math.max(1,Math.min(540,Math.round(canvas.clientHeight/2)));
      buffer=ctx.createImageData(canvas.width,canvas.height);
      if(arrival>=0)sample();
      draw(performance.now());
    };
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);resize();
    function tick(now:number){
      if(!live||done)return;
      const span=Math.min(4200,Math.max(900,options.current.estimatedDuration*.6));
      if(arrival>=0 && (media.matches||now-arrival>=span)){
        done=true;observer.disconnect();setStatus("done");
        options.current.onRevealComplete?.();return;
      }
      if(now-previous>=32){draw(now);previous=now}
      if(!media.matches)frame=requestAnimationFrame(tick);
    }
    const restart=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(tick)};
    const ready=()=>{
      if(!live||arrival>=0||!image.naturalWidth)return;
      arrival=performance.now();sample();restart();
    };
    const fail=()=>{
      if(!live||done)return;
      done=true;observer.disconnect();setStatus("error");options.current.onError?.();
    };
    media.addEventListener("change",restart);
    image.onload=ready;image.onerror=fail;
    if(src && image.complete){if(image.naturalWidth)ready();else fail()}
    restart();
    return ()=>{live=false;observer.disconnect();cancelAnimationFrame(frame);
      media.removeEventListener("change",restart);image.onload=null;image.onerror=null};
  },[src,ratio]);

  return <div {...props} style={{position:"relative",isolation:"isolate",overflow:"hidden",
    aspectRatio:ratio,borderRadius:20,background:"#f5f5f5",...style}}>
    <img key={src} ref={picture} src={src||undefined} alt={alt}
      style={{display:src&&status!=="error"?"block":"none",width:"100%",height:"100%",objectFit:"cover"}}/>
    <canvas aria-hidden ref={layer} style={{position:"absolute",inset:0,width:"100%",height:"100%",
      imageRendering:"pixelated",pointerEvents:"none",visibility:status==="done"?"hidden":"visible"}}/>
    {status!=="done"&&(caption||status==="error")&&<span role="status" style={{position:"absolute",bottom:14,left:14,
      background:"#171717",color:"white",font:"500 12px monospace",padding:"6px 10px",borderRadius:6}}>
      {status==="error"?"Image unavailable":caption}</span>}
  </div>
}
export {GridReveal as DitherReveal};
export default GridReveal;
