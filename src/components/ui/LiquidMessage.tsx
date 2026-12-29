"use client";
import * as React from "react";
import {Paperclip, Image as Photo, FileText, Video, ArrowUp, X, Upload, HardDrive, Clock, Camera, Images, ScanLine, Link2} from "lucide-react";

const groups = [
  {icon: Paperclip, name:"Attach file", actions:[
    ["Upload from computer", Upload, "*"], ["Add from Drive", HardDrive, "drive"], ["Recent files", Clock, "recent"]]},
  {icon: Photo, name:"Add image", actions:[
    ["Upload photo", Upload, "image/*"], ["Take photo", Camera, "camera"], ["Browse gallery", Images, "image/*"]]},
  {icon: FileText, name:"Add document", actions:[
    ["Upload PDF", FileText, ".pdf"], ["Upload Doc", Upload, ".doc,.docx,.odt"], ["Scan document", ScanLine, "camera"]]},
  {icon: Video, name:"Add video", actions:[
    ["Upload video", Upload, "video/*"], ["Record video", Video, "record"], ["Paste link", Link2, "link"]]}
] as const;

export type Message = {text:string; files:File[]};
type Props = {
  onSend?: (message:Message) => void | Promise<void>;
  pickDrive?: () => Promise<File[]>;
};

export default function LiquidMessage({onSend,pickDrive}:Props) {
  const [text,setText]=React.useState("");
  const [files,setFiles]=React.useState<File[]>([]);
  const [recent,setRecent]=React.useState<File[]>([]);
  const [menu,setMenu]=React.useState<number|null>(null);
  const [hover,setHover]=React.useState<number|null>(null);
  const [history,setHistory]=React.useState(false);
  const [busy,setBusy]=React.useState(false);
  const [note,setNote]=React.useState("");
  const [last,setLast]=React.useState<Message|null>(null);
  const bar=React.useRef<HTMLDivElement>(null);
  const input=React.useRef<HTMLInputElement>(null);
  const picker=React.useRef<HTMLInputElement>(null);
  const trigger=React.useRef<HTMLButtonElement|null>(null);
  const popup=React.useRef<HTMLDivElement>(null);
  const id=React.useId();
  const active=menu??hover;

  React.useEffect(()=>{
    if(menu===null)return;
    const outside=(e:PointerEvent)=>{
      if(!bar.current?.contains(e.target as Node))setMenu(null);
    };
    document.addEventListener("pointerdown",outside);
    popup.current?.querySelector("button")?.focus({preventScroll:true});
    return ()=>document.removeEventListener("pointerdown",outside);
  },[menu,history]);

  function attach(items:File[]) {
    if(!items.length)return;
    setFiles(old=>Array.from(new Set([...old,...items])));
    setRecent(old=>Array.from(new Set([...items,...old])).slice(0,3));
    setNote("");
  }

  async function choose(action:string) {
    if(action==="recent"){setHistory(true);return}
    setMenu(null);
    setHover(null);
    setNote("");
    input.current?.focus();
    if(action==="link"){setNote("Paste your video link in the message field.");return}
    if(action==="drive" && pickDrive){
      setBusy(true);
      try{attach(await pickDrive())}catch{setNote("Couldn’t open Drive. Try again.")}
      finally{setBusy(false)}
      return;
    }
    if(action==="drive")setNote("Choose a synced Drive folder in the file picker.");
    const el=picker.current!;
    const capture=action==="camera"||action==="record";
    el.accept=action==="camera"?"image/*":action==="record"?"video/*":
      action==="*"||action==="drive"?"":action;
    el.multiple=!capture;
    if(capture)el.setAttribute("capture","environment");
    else el.removeAttribute("capture");
    el.value="";
    el.click();
  }

  async function submit(e:React.FormEvent) {
    e.preventDefault();
    if(busy||(!text.trim()&&!files.length))return;
    const message={text:text.trim(),files};
    setMenu(null);setBusy(true);
    try{
      if(onSend)await onSend(message);
      else setLast(message);
      setText("");setFiles([]);setNote("");
    }catch{setNote("Message couldn’t be sent. Please try again.")}
    finally{setBusy(false);requestAnimationFrame(()=>input.current?.focus())}
  }

  return <form className="lm" onSubmit={submit} aria-label="Compose message"
    onPaste={e=>{if(!busy&&e.clipboardData.files.length){e.preventDefault();attach(Array.from(e.clipboardData.files))}}}>
    <style>{css}</style>
    {last && <output className="lm-last"><small>Local preview</small>
      {last.text}{last.files.map((f,i)=><span key={i}>{f.name}</span>)}</output>}
    <div className="lm-shell">
      {files.length>0 && <div className="lm-files">{files.map((file,i)=>
        <button disabled={busy} key={i} type="button" aria-label={"Remove "+file.name}
          onClick={()=>setFiles(files.filter((_,j)=>j!==i))}>
          <Paperclip size={14}/><span>{file.name}</span><X size={14}/>
        </button>)}</div>}
      <input ref={input} disabled={busy} aria-label="Message" value={text}
        onChange={e=>{setText(e.target.value);setNote("")}} placeholder="Message the cat"/>
      <input hidden type="file" ref={picker} onChange={e=>attach(Array.from(e.target.files??[]))}/>
      <div className="lm-row">
        <div className="lm-tools" ref={bar} onPointerLeave={()=>setHover(null)}
          onBlur={e=>{if(e.relatedTarget && !e.currentTarget.contains(e.relatedTarget))setMenu(null)}}
          onKeyDown={e=>{
            if(e.key==="Escape"){setMenu(null);setHover(null);trigger.current?.focus()}
            if(menu!==null && ["ArrowDown","ArrowUp"].includes(e.key)){
              e.preventDefault();
              const buttons=Array.from(popup.current!.querySelectorAll("button"));
              const index=buttons.indexOf(document.activeElement as HTMLButtonElement);
              buttons[(index+(e.key==="ArrowDown"?1:-1)+buttons.length)%buttons.length]?.focus();
            }
          }} style={{"--i":active??0} as React.CSSProperties}>
          <span className="lm-glide" style={{opacity:active===null?0:1}}/>
          {groups.map(({icon:Icon,name},i)=><button key={name} type="button" disabled={busy}
            aria-label={name} aria-expanded={menu===i} aria-controls={menu===i?id:undefined}
            data-lit={active===i} onPointerEnter={e=>{if(e.pointerType==="mouse")setHover(i)}}
            onClick={e=>{trigger.current=e.currentTarget;setHistory(false);setMenu(menu===i?null:i)}}>
            <Icon size={20} strokeWidth={1.8}/>
          </button>)}
          {menu===null && hover!==null && <span aria-hidden className="lm-tip">{groups[hover].name}</span>}
          {menu!==null && <div id={id} ref={popup} className="lm-popup" role="group" aria-label={groups[menu].name}>
            {history ? <>
              {!recent.length && <p>No files selected yet.</p>}
              {recent.map((file,i)=><button type="button" key={i} onClick={()=>{attach([file]);setMenu(null);input.current?.focus()}}>
                <FileText size={16}/><span>{file.name}</span></button>)}
              <button type="button" onClick={()=>setHistory(false)}>Back</button>
            </> : groups[menu].actions.map(([label,Icon,action])=>
              <button key={label} type="button" onClick={()=>choose(action)}><Icon size={16}/>{label}</button>)}
          </div>}
        </div>
        <button className="lm-send" type="submit" disabled={busy||(!text.trim()&&!files.length)} aria-label="Send message">
          <ArrowUp size={24} strokeWidth={2.5}/>
        </button>
      </div>
      {note && <div role="status" className="lm-note">{note}</div>}
    </div>
  </form>
}

const css=`
.lm,.lm *{box-sizing:border-box}
.lm{
 --fill:var(--component-accent-fill,#0071eb);--ink:#232323;--muted:#545454;--blue:var(--component-accent,#007aff);
 --glass:linear-gradient(145deg,#ffffffb8,#ffffff61 62%,#ffffff92);
 --lens:#ffffffa8;--pop:#f8f8f8eb;--line:#3333331a;
 --rim:inset 0 1.5px 1px #fffffff5,inset 1px 0 1px #fffb,inset -1px -1px 1px #fffc,inset 0 -4px 9px #5555550d;
 width:min(100%,570px);margin:auto;color:var(--ink);font:500 14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
 letter-spacing:-.02em;container-type:inline-size
}
:is(.dark,[data-theme=dark]) .lm{
 --ink:#f9f9f9;--muted:#cccccc;--blue:var(--component-accent,#4da3ff);--glass:linear-gradient(150deg,#2f2f2fdb,#131313bc);
 --lens:#ffffff24;--pop:#202020f5;--line:#ffffff21;--rim:inset 0 1px 1px #fff7,inset 0 -1px 2px #fff3
}
.lm-shell,.lm-popup,.lm-last{
 background:var(--glass);backdrop-filter:blur(25px) saturate(160%);-webkit-backdrop-filter:blur(25px) saturate(160%);
 border-radius:33px;box-shadow:var(--rim),0 22px 46px -16px #37373746,0 4px 9px #3131310d
}
.lm-shell{padding:4px 13px 12px}
.lm input:not([hidden]){display:block;width:100%;height:59px;padding:0 11px;color:inherit;
 font:400 17px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;letter-spacing:-.025em;
 background:none;border:0;outline:none;caret-color:var(--blue)}
.lm input::placeholder{color:var(--muted);opacity:.85}
.lm-row,.lm-tools,.lm button,.lm-files{display:flex;align-items:center}
.lm-row{justify-content:space-between;padding-top:11px;border-top:1px solid var(--line)}
.lm input:focus~.lm-row{border-color:color-mix(in srgb,var(--blue) 32%,transparent)}
.lm button{border:0;margin:0;background:none;font:inherit;letter-spacing:inherit;color:inherit;cursor:pointer;
 justify-content:center;padding:0;transition:transform .2s,color .2s,background-color .2s;-webkit-tap-highlight-color:transparent}
.lm button:focus-visible{outline:2px solid var(--blue);outline-offset:1px}
.lm button:active:not(:disabled){transform:scale(.94)}
.lm button:disabled{cursor:default}
.lm-tools{position:relative;--step:clamp(39px,14cqw,46px)}
.lm-tools>button{width:var(--step);height:44px;position:relative;color:var(--muted);border-radius:50%}
.lm-tools>button[data-lit=true]{color:var(--blue)}
.lm-glide,.lm-tip{position:absolute;pointer-events:none;transition:left .34s cubic-bezier(.18,.94,.28,1.08),opacity .16s}
.lm-glide{left:calc(var(--i)*var(--step) + 1px);width:calc(var(--step) - 2px);height:42px;
 border-radius:99px;background:var(--lens);box-shadow:var(--rim),0 3px 7px #31313117}
.lm-tip{bottom:calc(100% + 7px);left:max(40px,calc((var(--i) + .5)*var(--step)));transform:translateX(-50%);
 padding:6px 11px;border-radius:18px;white-space:nowrap;font-size:12px;color:white;background:#232323e8;box-shadow:0 4px 10px #2c2c2c24}
.lm-popup{position:absolute;z-index:3;bottom:calc(100% + 9px);left:clamp(0px,calc(var(--i)*var(--step)),calc(100cqw - 244px));
 width:min(216px,90cqw);background:var(--pop);padding:6px;border-radius:22px;transform-origin:bottom left;animation:lmRise .28s cubic-bezier(.2,.95,.32,1.1);
 max-height:min(204px,48dvh);overflow:auto}
.lm-popup button,.lm-popup p{width:100%;min-height:40px;justify-content:flex-start;gap:10px;font-size:13.5px;padding:8px 11px;border-radius:15px;margin:0}
.lm-popup button:hover,.lm-popup button:focus-visible{background:var(--lens);color:var(--blue)}
.lm svg{flex-shrink:0}
.lm .lm-send{position:relative;overflow:hidden;width:45px;height:45px;border-radius:50%;color:white;
 background:linear-gradient(145deg,color-mix(in srgb,var(--fill) 70%,white),var(--fill) 44%,color-mix(in srgb,var(--fill) 80%,black) 90%);box-shadow:inset 0 2px 2px #fffb,inset 0 -2px 3px #33333375,0 5px 12px -3px color-mix(in srgb,var(--fill) 55%,transparent)}
.lm .lm-send:disabled{background:color-mix(in srgb,var(--ink) 14%,transparent);color:var(--muted);box-shadow:none}
.lm-send:disabled:after{display:none}
.lm-send:hover:not(:disabled){transform:scale(1.06)}
.lm-send:after{content:"";position:absolute;inset:-20% 28%;background:linear-gradient(90deg,transparent,#fff6,transparent);animation:lmShine 4s infinite}
.lm-files{flex-wrap:wrap;gap:5px;padding:12px 7px 0}
.lm-files button{gap:6px;max-width:100%;padding:7px 11px;background:var(--lens);border-radius:18px;font-size:13px}
.lm button span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.lm-note{font-size:13px;padding:9px;color:var(--muted)}
.lm-last{display:block;width:fit-content;max-width:85%;margin:0 0 12px auto;padding:12px 17px;border-radius:22px;overflow-wrap:anywhere;animation:lmRise .3s ease-out}
.lm-last small,.lm-last span{display:block;color:var(--muted)}
@keyframes lmRise{from{opacity:0;transform:translateY(9px) scale(.95)}}
@keyframes lmShine{0%,65%{transform:translateX(-220%) skew(-22deg)}100%{transform:translateX(220%) skew(-22deg)}}


@media(prefers-reduced-motion:reduce){.lm *,.lm *:after{animation:none!important;transition:none!important}}
`;
