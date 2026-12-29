"use client";

import * as React from "react";
import { CodeXml, Check, Copy, X, WrapText, Package, Terminal } from "lucide-react";

const sample = "\"use client\";\n\nimport { useEffect, useRef } from \"react\";\n\ntype WarpProps = {\n  speed?: number;\n  stars?: number;\n};\n\nexport default function HyperspeedWarp({\n  speed = 0.6,\n  stars = 420,\n}: WarpProps) {\n  const canvas = useRef<HTMLCanvasElement>(null);\n\n  useEffect(() => {\n    const el = canvas.current!;\n    const ctx = el.getContext(\"2d\");\n    if (!ctx) return;\n\n    const field = Array.from({ length: stars }, () => ({\n      angle: Math.random() * Math.PI * 2,\n      depth: Math.random(),\n    }));\n\n    const reduce = matchMedia(\"(prefers-reduced-motion: reduce)\");\n    let frame = 0;\n    let last = 0;\n\n    function render(now: number) {\n      if (!ctx) return;\n      const dt = last ? Math.min(now - last, 48) / 1000 : 0;\n      last = now;\n      const cx = el.width / 2;\n      const cy = el.height / 2;\n      const radius = Math.hypot(cx, cy);\n      ctx.fillStyle = \"#08080a\";\n      ctx.fillRect(0, 0, el.width, el.height);\n\n      for (const star of field) {\n        star.depth += dt * Math.max(0, speed);\n        if (star.depth >= 1) {\n          star.depth %= 1;\n          star.angle = Math.random() * Math.PI * 2;\n        }\n        const distance = radius * star.depth ** 2;\n        const x = Math.cos(star.angle) * distance;\n        const y = Math.sin(star.angle) * distance;\n        ctx.beginPath();\n        ctx.moveTo(cx + x * 0.82, cy + y * 0.82);\n        ctx.lineTo(cx + x, cy + y);\n        ctx.strokeStyle = \"rgba(255,255,255,\" + star.depth + \")\";\n        ctx.lineWidth = Math.max(0.5, star.depth * 2);\n        ctx.stroke();\n      }\n      if (!reduce.matches) frame = requestAnimationFrame(render);\n    }\n\n    const resize = () => {\n      cancelAnimationFrame(frame);\n      const scale = Math.min(devicePixelRatio, 2);\n      el.width = el.clientWidth * scale;\n      el.height = el.clientHeight * scale;\n      last = 0;\n      render(performance.now());\n    };\n    const observer = new ResizeObserver(resize);\n    observer.observe(el);\n    reduce.addEventListener(\"change\", resize);\n    resize();\n    return () => {\n      observer.disconnect();\n      reduce.removeEventListener(\"change\", resize);\n      cancelAnimationFrame(frame);\n    };\n  }, [speed, stars]);\n\n  return (\n    <canvas\n      ref={canvas}\n      aria-hidden=\"true\"\n      style={{ width: \"100%\", height: 320, display: \"block\" }}\n    />\n  );\n}";
type Theme = "light" | "dark";
export type CodeBlockProps = {
  filename?: string;
  source?: string;
  usage?: string;
  packages?: string[];
  /** A component that ships its own CSS gets a Styles tab; without it, none. */
  styles?: string;
  /** Which tab opens first. */
  initialTab?: "Install" | "Component";
  /** A prompt that builds the component with AI; with it, a Prompt tab. */
  prompt?: string;
  /** The registry name, for the CLI line: `npx rewampui@latest add <slug>`. */
  slug?: string;
  defaultTheme?: Theme;
  theme?: Theme;
  onThemeChange?: (theme:Theme)=>void;
  onClose?: ()=>void;
  height?: string | number;
};
const example = `import HyperspeedWarp from "./HyperspeedWarp";

export default function Hero() {
  return <HyperspeedWarp speed={0.6} stars={420} />;
}`;
const commands = ["npm install","pnpm add","yarn add","bun add"];
const runners = ["npx","pnpm dlx","yarn dlx","bunx"];
const tokenPattern = /("[^"]*"|'[^']*'|\/\/.*|\b(?:import|from|export|default|const|let|function|return|type|if|for|new|as|true|false|string|number|boolean|null)\b|\b\d+(?:\.\d+)?\b|\b[A-Z]\w*|\b\w+(?=\())/g;
const CodeLines = React.memo(function CodeLines({text,plain}:{text:string;plain?:boolean}){
  return <>{text.split("\n").map((line,i)=>{
    // Words inside a comment are prose, so none of them are keywords.
    const prose=plain||/^\s*(\/\/|\/?\*|\{\/\*)/.test(line);
    return <span key={i} className="acb-line" data-number={i+1}>
    {prose?line:line.split(tokenPattern).map((s,k)=>k%2===0?s:<span key={k}
      className={/^["']/.test(s)?"string":/^\d/.test(s)?"number":/^[A-Z]/.test(s)?"type":/^(import|from|export|default|const|let|function|return|type|if|for|new|as|true|false|string|number|boolean|null)$/.test(s)?"keyword":"call"}>{s}</span>)}
    {"\n"}</span>})}</>;
});

export default function CodeBlock({
  filename="HyperspeedWarp.tsx", source=sample, usage=example, styles, prompt, slug,
  packages=["react","react-dom"], defaultTheme="light", theme, onThemeChange, onClose,
  height="min(710px, 90dvh)", initialTab="Component"
}:CodeBlockProps){
  const [mode]=React.useState(defaultTheme);
  const [active,setActive]=React.useState(initialTab==="Install"?0:1);
  const [manager,setManager]=React.useState(0);
  const [wrap,setWrap]=React.useState(true);
  const [notice,setNotice]=React.useState("");
  const id=React.useId();
  const timeout=React.useRef<number|undefined>(undefined);
  const dark=(theme??mode)==="dark";
  const tabs=React.useMemo(()=>[
    {name:"Install",language:"Shell",kind:"install" as const,text:[
      slug?runners[manager]+" rewampui@latest add "+slug:"",
      packages.length?commands[manager]+" "+packages.join(" "):"",
    ].filter(Boolean).join("\n")},
    {name:"Component",language:"TSX",kind:"code" as const,text:source},
    {name:"Usage",language:"TSX",kind:"code" as const,text:usage},
    ...(styles?[{name:"Styles",language:"CSS",kind:"code" as const,text:styles}]:[]),
    ...(prompt?[{name:"Prompt",language:"Markdown",kind:"prompt" as const,text:prompt}]:[]),
    {name:"Packages",language:"Packages",kind:"packages" as const,text:packages.join("\n")},
  ],[manager,packages,source,usage,styles,prompt,slug]);
  const current=tabs[Math.min(active,tabs.length-1)];
  const text=current.text;
  const language=current.language;
  const count=text.split("\n").length;
  React.useEffect(()=>()=>clearTimeout(timeout.current),[]);
  async function copy(){
    let ok=false;
    try{await navigator.clipboard.writeText(text);ok=true}
    catch{
      const field=document.createElement("textarea");
      field.value=text;field.style.cssText="position:fixed;top:0;opacity:0";
      const before=document.activeElement as HTMLElement|null;
      document.body.appendChild(field);field.select();
      try{ok=document.execCommand("copy")}catch{}finally{field.remove();before?.focus({preventScroll:true})}
    }
    clearTimeout(timeout.current);
    setNotice(ok?"Copied":"Select manually");
    timeout.current=window.setTimeout(()=>setNotice(""),1800);
  }
  function choose(n:number){setActive(n);setNotice("")}
  return <section className="acb" data-theme={dark?"dark":"light"} style={{height}}
    aria-label="Code block" onKeyDown={e=>{if(e.key==="Escape")onClose?.()}}>
    <style>{css}</style>
    <div className="acb-top">
      <span className="acb-app"><CodeXml/></span>
      <strong title={filename}>{filename}</strong>
      {onClose&&<button type="button" className="acb-close" onClick={onClose} aria-label="Close code block"><X/></button>}
    </div>
    <div role="tablist" aria-label="Code sections" className="acb-tabs">
      <i aria-hidden style={{width:"calc("+(100/tabs.length)+"% - 2px)",transform:"translateX("+active*100+"%)"}}/>
      {tabs.map((tab,i)=><button type="button" id={id+i} key={tab.name} role="tab" aria-selected={i===active}
        tabIndex={i===active?0:-1} aria-controls={id+"panel"} onClick={()=>choose(i)}
        onKeyDown={e=>{
          const last=tabs.length-1;
          const n=({ArrowRight:(i+1)%tabs.length,ArrowLeft:(i+last)%tabs.length,Home:0,End:last} as Record<string,number>)[e.key];
          if(typeof n==="number"){e.preventDefault();choose(n);document.getElementById(id+n)?.focus()}
        }}>{tab.name}</button>)}
    </div>
    <div role="tabpanel" id={id+"panel"} aria-labelledby={id+active} tabIndex={0} className="acb-screen" key={active}>
      {current.kind==="install"&&<div className="acb-install">
        <h3>{slug?"Add the component":"Install packages"}</h3>
        <p>{slug
          ? <>{packages.length?"The first line":"This"} puts <b>{filename}</b> in your project.{packages.length?" The second installs the packages it uses, if you do not have them yet.":" It needs no other packages."}</>
          : <>Run this command in your project if these packages are missing. Save the component as <b>{filename}</b>.</>}</p>
        <div>{["npm","pnpm","yarn","bun"].map((m,i)=><button key={m} type="button" aria-pressed={i===manager}
          onClick={()=>{setManager(i);setNotice("")}}>{m}</button>)}</div>
      </div>}
      {current.kind==="prompt"&&<div className="acb-install">
        <h3>Build it with AI</h3>
        <p>Paste this into Claude, Cursor, v0 or any coding agent. It describes how the component looks, moves and is put together, so your AI builds its own from scratch.</p>
      </div>}
      <div className="acb-card">
        {current.kind==="packages"?<div className="acb-pkgs">{packages.map(p=><div key={p}><Package/>{p}</div>)}</div>:
          <pre data-wrap={wrap}><code><CodeLines text={text} plain={current.kind==="prompt"}/></code></pre>}
      </div>
      <div className="acb-under">
        <button type="button" className="acb-copy" onClick={copy} aria-label={"Copy "+current.name}>
          {notice==="Copied"?<Check/>:<Copy/>}<span aria-live="polite">{notice||"Copy"}</span>
        </button>
      </div>
    </div>
    <div className="acb-foot">
      {current.kind==="install"?<Terminal/>:current.kind==="packages"?<Package/>:<b>{current.kind==="prompt"?"MD":"TS"}</b>}
      {language}<i/>{current.kind==="packages"?packages.length+" required":count+(count===1?" line":" lines")}
      {current.kind!=="packages"&&<button type="button" aria-pressed={wrap} onClick={()=>setWrap(!wrap)}><WrapText/>Wrap lines</button>}
    </div>
  </section>
}
const css=`
.acb,.acb *{box-sizing:border-box}
.acb{
 --ink:#171717;--sub:#5c5c5c;--quiet:#757575;--panel:#ffffffee;--bar:#f8f8f8;--track:#7676761a;--pill:white;
 --rim:#00000014;--accent:#0068d6;--kw:#0062cc;--type:#262626;--string:#5c5c5c;--num:#0062cc;--fn:#003a7a;
 container-type:inline-size;display:flex;flex-direction:column;min-height:265px;width:100%;
 font:500 14px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
 letter-spacing:-.02em;color:var(--ink);background:var(--bar);border-radius:26px;
 border:1px solid var(--rim);overflow:hidden;backdrop-filter:blur(30px) saturate(155%);
 -webkit-backdrop-filter:blur(30px) saturate(155%);box-shadow:0 22px 52px -22px #00000030,0 3px 8px #0000000a,inset 0 1px 1px #fff9;
 transition:background .28s,color .28s;-webkit-font-smoothing:antialiased
}
.acb[data-theme=dark]{color-scheme:dark;--bar:#222222;--ink:#f5f5f5;--sub:#b8b8b8;--quiet:#969696;--track:#0004;--pill:#4a4a4a;
 --panel:#161616f5;--rim:#ffffff16;--accent:#69b4ff;--kw:#69b4ff;--type:#e5e5e5;--string:#a3a3a3;--num:#69b4ff;--fn:#b3d9ff;
 box-shadow:0 20px 54px -18px #0008,inset 0 1px 1px #ffffff0d}
.acb-top,.acb-tabs,.acb button,.acb-foot,.acb-install>div,.acb-pkgs>div{display:flex;align-items:center}
.acb button{cursor:pointer;justify-content:center;gap:6px;min-height:32px;min-width:32px;padding:0 7px;
 font:inherit;letter-spacing:inherit;color:var(--sub);border-radius:99px;border:none;background:none;transition:background .18s,transform .18s,color .18s}
.acb button:hover{color:var(--ink);background:var(--track)}
.acb button:active{transform:scale(.95)}
.acb :focus-visible{outline:2px solid var(--accent);outline-offset:-2px}
.acb svg{width:17px;height:17px;stroke-width:1.8;flex:none}
.acb-top{padding:18px 19px 15px;gap:9px}
.acb-app{width:34px;height:34px;border-radius:10px;display:grid;place-items:center;flex:none;
 background:linear-gradient(#53b0ff,#0872ef);color:white;box-shadow:inset 0 1px 1px #fffa,inset 0 -1px 1px #0045a052,0 2px 5px #007aff26}
.acb-app svg{width:21px;height:21px;stroke-width:2.25}
.acb-top strong{font-size:16px;font-weight:600;letter-spacing:-.035em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-right:auto}
.acb .acb-copy{color:var(--accent);background:color-mix(in srgb,var(--accent) 11%,transparent);padding:0 14px;font-size:13px;font-weight:600}
.acb .acb-copy:hover{background:color-mix(in srgb,var(--accent) 19%,transparent);color:var(--accent)}
.acb-copy svg{width:15px}
.acb-close{background:var(--track)!important}
.acb-tools{position:sticky;top:0;z-index:3;display:flex;justify-content:flex-end;height:0;overflow:visible;padding-right:14px}
.acb-tools .acb-copy{transform:translateY(9px);background:var(--pill);box-shadow:0 2px 6px #0000001f,0 0 0 .5px #00000012}
.acb-tools .acb-copy:hover{background:var(--pill)}
.acb-tabs{position:relative;background:var(--track);border-radius:14px;padding:4px;margin:0 17px 15px;flex:none}
.acb-tabs i{position:absolute;inset:4px auto 4px 4px;width:calc(25% - 2px);border-radius:10px;
 background:var(--pill);box-shadow:0 1px 4px #0002,0 0 0 .5px #00000009,inset 0 1px 1px #fff2;transition:transform .39s cubic-bezier(.22,.9,.25,1.07),background .28s}
.acb-tabs button{position:relative;min-width:0;flex:1;font-weight:500;font-size:13px;border-radius:10px;padding:0}
.acb-tabs button:hover{background:none}
.acb-tabs button[aria-selected=true]{color:var(--ink);font-weight:600}
.acb-screen{flex:1;min-height:0;display:flex;flex-direction:column;overflow:hidden;
 background:var(--bar);border-block:1px solid var(--rim);transition:background .28s}
.acb-card{flex:1;min-height:0;margin:0 17px;overflow:auto;overscroll-behavior:contain;
 scrollbar-width:thin;scrollbar-color:var(--track) transparent;
 background:var(--panel);border:1px solid var(--rim);border-radius:16px;transition:background .28s}
.acb-under{flex:none;display:flex;justify-content:flex-end;padding:12px 17px 15px}
.acb pre{margin:0;padding:18px 0;tab-size:2}
.acb code{display:block;width:max-content;min-width:100%;font:400 13px/1.85 "SFMono-Regular",ui-monospace,Menlo,Consolas,monospace;letter-spacing:-.018em}
.acb pre[data-wrap=true] code{width:100%;white-space:pre-wrap;overflow-wrap:anywhere}
.acb-line{display:block;position:relative;padding:0 20px 0 59px;min-height:1.85em}
.acb-line:before{content:attr(data-number);position:absolute;left:0;width:37px;text-align:right;color:var(--quiet);user-select:none;font-size:11.5px;line-height:inherit}
.acb-line:hover{background:color-mix(in srgb,var(--accent) 5%,transparent)}
.acb .keyword{color:var(--kw)}.acb .number{color:var(--num)}.acb .type{color:var(--type)}.acb .string{color:var(--string)}.acb .call{color:var(--fn)}
.acb-foot{gap:8px;padding:0 19px;min-height:46px;font-size:12px;color:var(--sub)}
.acb-foot i{width:3px;height:3px;border-radius:50%;background:var(--quiet)}
.acb-foot b{background:var(--accent);color:var(--panel);padding:2px 3px;font:700 10px/1.15 Arial;border-radius:4px}
.acb-foot button{margin-left:auto;padding:0 5px}.acb-foot button[aria-pressed=true] svg{color:var(--accent)}
.acb-foot svg{width:15px}
.acb-install{flex:none;padding:18px 20px 14px}
.acb-pkgs{padding:20px 24px}
.acb-install h3{margin:0;font-size:17px;letter-spacing:-.02em;text-transform:none}
.acb-install p{color:var(--sub);font-weight:400;line-height:1.6}
.acb-install button{padding:0 14px;font-size:13px}
.acb-install button[aria-pressed=true]{background:var(--track);color:var(--accent)}
.acb-pkgs>div{gap:10px;padding:13px 4px;border-bottom:1px solid var(--rim);font:13px ui-monospace,monospace}
.acb-pkgs svg{color:var(--accent)}
.acb-screen>*{animation:acb-in .24s ease-out}
@keyframes acb-in{from{opacity:0;transform:translateY(3px)}}
@container(max-width:450px){
 .acb-top{gap:5px;padding:14px 11px 12px}.acb-top strong{font-size:14px}
 .acb-app{width:29px;height:29px;border-radius:9px}.acb-app svg{width:18px}
 .acb .acb-copy{padding:0 9px}.acb-tabs{margin:0 9px 12px}.acb-tabs button{font-size:12px}
 .acb-tabs button:last-child{font-size:11px}.acb code{font-size:12px}.acb-line{padding:0 11px 0 42px}.acb-line:before{width:29px}
 .acb-foot{padding:0 12px}
}
@container(max-width:340px){.acb-copy span{display:none}.acb-tabs button,.acb-tabs button:last-child{font-size:10.5px}.acb-app{display:none}}
@media(prefers-reduced-motion:reduce){.acb *{animation:none!important;transition:none!important}}
`;
