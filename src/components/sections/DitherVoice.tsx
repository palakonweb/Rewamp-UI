"use client";

import {
  createContext,
  memo,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import {
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useTransform,
  type Transition,
} from "framer-motion";
const cn=(...args:(string | false | undefined)[])=>args.filter(Boolean).join(" ");
const ICON: Transition = { type: "spring", duration: 0.34, bounce: 0.2 };
const TAP: Transition = { type: "spring", duration: 0.25, bounce: 0.3 };
const INSTANT: Transition = { duration: 0 };

const SPEEDS = [1, 1.5, 2];

// all proportional to the bar height, so every size keeps the same look
const CONTROL_RATIO = 0.76;
const ICON_RATIO = 0.72;
const PEAK_RATIO=.59;
const PLAY_SHAPE = [
  7.7, 5.8, 13, 8.9, 13, 15.1, 7.7, 18.2, 13, 8.9, 18.3, 12, 18.3, 12, 13, 15.1,
];
const PAUSE_SHAPE = [
  8.2, 6.8, 10.9, 6.8, 10.9, 17.2, 8.2, 17.2, 13.1, 6.8, 15.8, 6.8, 15.8, 17.2,
  13.1, 17.2,
];

const toPath = (shape: number[]) => {
  let d = "";
  for (let quad = 0; quad < shape.length; quad += 8) {
    d += `M${shape[quad]} ${shape[quad + 1]}`;
    for (let point = 2; point < 8; point += 2) {
      d += ` L${shape[quad + point]} ${shape[quad + point + 1]}`;
    }
    d += " Z";
  }
  return d;
};

const morph = (from: number[], to: number[], t: number) =>
  toPath(from.map((value, i) => value + (to[i] - value) * t));

const PLAY_PATH = toPath(PLAY_SHAPE);
const PAUSE_PATH = toPath(PAUSE_SHAPE);

// stroke rounds the corners the path leaves sharp
const ICON_PAINT = {
  fill: "currentColor",
  stroke: "currentColor",
  strokeWidth: 1.2,
  strokeLinejoin: "round",
  strokeLinecap: "round",
} as const;

const SIZES = {
  sm: { height: 40, gap: 8, bar: 2, barGap: 2, pad: 12, text: "text-[11px]" },
  md: { height: 52, gap: 10, bar: 3, barGap: 3, pad: 14, text: "text-xs" },
  lg: { height: 64, gap: 12, bar: 3, barGap: 4, pad: 16, text: "text-sm" },
} as const;

const SEEK_STEP = 5;
const MIN_AMPLITUDE = 0.14;

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value));

const formatTime = (seconds: number) => {
  const whole = Math.max(0, Math.round(seconds));
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, "0")}`;
};

// sin and ** are not bit identical across engines, so the result is rounded to survive hydration
const buildWaveform = (count: number, seed: number) => {
  let state = (seed >>> 0) + 0x9e3779b9;
  return Array.from({ length: count }, (_, i) => {
    state = (state * 1664525 + 1013904223) >>> 0;
    const noise = state / 0x100000000;
    const envelope = Math.sin((Math.PI * (i + 0.5)) / count) ** 0.55;
    const swell = 0.5 + 0.5 * Math.sin(i * 0.9 + seed);
    const amplitude = envelope * (0.3 + 0.5 * noise + 0.2 * swell);
    return Math.round(clamp(amplitude, MIN_AMPLITUDE, 1) * 1000) / 1000;
  });
};

type GroupContext = { claim: (id: string, pause: () => void) => void };

const VoiceNoteGroupContext = createContext<GroupContext | null>(null);

// keeps the map out of state, so claiming a turn never re-renders the other notes
function VoiceNoteGroup({ children }: { children: ReactNode }) {
  const notes = useRef(new Map<string, () => void>());

  const claim = useCallback((id: string, pause: () => void) => {
    notes.current.set(id, pause);
    notes.current.forEach((stop, other) => other !== id && stop());
  }, []);

  const value = useMemo(() => ({ claim }), [claim]);

  return (
    <VoiceNoteGroupContext.Provider value={value}>
      {children}
    </VoiceNoteGroupContext.Provider>
  );
}

export type VoiceNoteProps = Omit<ComponentProps<"div">, "onEnded"> & {
  src?: string;
  duration?: number;
  waveform?: number[];
  bars?: number;
  seed?: number;
  playing?: boolean;
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  onEnded?: () => void;
  accent?: string;
  size?: keyof typeof SIZES;
  seekable?: boolean;
  speeds?: number[];
  onSpeedChange?: (speed: number) => void;
};

function VoiceNote({
  src,
  duration = 53,
  waveform,
  bars = 40,
  seed = 7,
  playing,
  defaultPlaying = false,
  onPlayingChange,
  onEnded,
  accent = "#FC4C01",
  size = "md",
  seekable = true,
  speeds = SPEEDS,
  onSpeedChange,
  className,
  style,
  ...props
}: VoiceNoteProps) {
  const metrics = SIZES[size];
  const control = Math.round(metrics.height * CONTROL_RATIO);
  // the control sits as far from the left edge as it does from the top and bottom
  const inset = Math.round((metrics.height - control) / 2);
  const shouldReduceMotion = useReducedMotion();

  const amplitudes = useMemo(
    () => waveform ?? buildWaveform(Math.max(1, bars), seed),
    [waveform, bars, seed],
  );

  const audioRef = useRef<HTMLAudioElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const scrubbing = useRef(false);
  // performance.now() baseline for the clip that has no audio file behind it
  const startedAt = useRef(0);

  const [metaDuration, setMetaDuration] = useState<number | null>(null);
  const [playingState, setPlayingState] = useState(defaultPlaying);
  const [elapsed, setElapsed] = useState(0);
  const [failed, setFailed] = useState(false);
  const [speed, setSpeed] = useState(speeds[0] ?? 1);

  const id = useId();
  const group = useContext(VoiceNoteGroupContext);

  // a file has to report its length before the bar can be trusted, or pressed
  const loading = !!src && metaDuration === null && !failed;
  const blocked = loading || failed;

  const total = metaDuration ?? duration;
  const isControlled = playing !== undefined;
  const isPlaying = isControlled ? playing : playingState;

  const progress = useMotionValue(0);
  const clipPath = useTransform(
    progress,
    (p) => `inset(0 ${(1 - p) * 100}% 0 0)`,
  );

  // a new callback identity would otherwise restart the running clip
  const callbacks = useRef({ onEnded, onPlayingChange });
  useEffect(() => {
    callbacks.current = { onEnded, onPlayingChange };
  }, [onEnded, onPlayingChange]);

  const commitPlaying = useCallback(
    (next: boolean) => {
      if (!isControlled) setPlayingState(next);
      callbacks.current.onPlayingChange?.(next);
    },
    [isControlled],
  );

  const seekTo = useCallback(
    (ratio: number) => {
      const next = clamp(ratio);
      progress.set(next);
      setElapsed(Math.floor(next * total));
      startedAt.current = performance.now() - (next * total * 1000) / speed;
      const audio = audioRef.current;
      if (audio && Number.isFinite(total)) audio.currentTime = next * total;
    },
    [progress, total, speed],
  );

  const reset = useCallback(() => {
    // the frame loop and the audio element can both report the end of the same clip
    if (progress.get() === 0) return;
    progress.set(0);
    setElapsed(0);
    const audio = audioRef.current;
    if (audio) audio.currentTime = 0;
    commitPlaying(false);
    callbacks.current.onEnded?.();
  }, [progress, commitPlaying]);

  useEffect(() => {
    if (!isPlaying || total <= 0) return;

    const audio = audioRef.current;
    if (audio) audio.playbackRate = speed;
    let live=true;
    audio?.play().catch(() => {if(live)commitPlaying(false)});
    startedAt.current =
      performance.now() - (progress.get() * total * 1000) / speed;

    let frame = 0;
    const tick = (now: number) => {
      const seconds = audio
        ? audio.currentTime
        : ((now - startedAt.current) / 1000) * speed;
      const ratio = clamp(seconds / total);
      progress.set(ratio);
      // whole seconds only, so the label is the one thing that re-renders
      setElapsed(Math.floor(seconds));
      if (ratio < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      reset();
    };

    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      live=false; audio?.pause();
    };
  }, [isPlaying, total, speed, progress, commitPlaying, reset]);

  const scrub = (event: ReactPointerEvent<HTMLDivElement>) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (rect?.width) seekTo((event.clientX - rect.left) / rect.width);
  };

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!seekable || blocked) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    scrubbing.current = true;
    scrub(event);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!seekable || blocked || total <= 0) return;
    const at = progress.get() * total;
    const to = {
      ArrowLeft: at - SEEK_STEP,
      ArrowRight: at + SEEK_STEP,
      Home: 0,
      End: total,
    }[event.key];
    if (to === undefined) return;
    event.preventDefault();
    seekTo(to / total);
  };

  const remaining = total - elapsed;
  const slider = seekable
    ? {
        role: "slider" as const,
        tabIndex: 0,
        "aria-label": "Seek",
        "aria-valuemin": 0,
        "aria-valuemax": Math.round(total),
        "aria-valuenow": elapsed,
        "aria-valuetext": `${formatTime(elapsed)} of ${formatTime(total)}`,
      }
    : undefined;
  const handleControl = () => {
    if (isPlaying) {
      commitPlaying(false);
      return;
    }
    commitPlaying(true);
    // taking a turn stops whatever else is playing in the same group
    group?.claim(id, () => commitPlaying(false));
  };

  const cycleSpeed = () => {
    const next = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
    setSpeed(next);
    onSpeedChange?.(next);
    const audio = audioRef.current;
    if (audio) audio.playbackRate = next;
  };

  return (
    <div
      data-slot="voice-note"
      data-playing={isPlaying || undefined}
      data-loading={loading || undefined}
      data-error={failed || undefined}
      className={cn(
        "dv",
        className,
      )}
      style={{
        height: metrics.height,
        width: control+inset+metrics.pad+metrics.gap*2+60+amplitudes.length*(metrics.bar+metrics.barGap),
        gap: metrics.gap,
        paddingLeft: inset,
        paddingRight: metrics.pad,
        ...style,
      }}
      {...props}
    >
      <style>{css}</style>
      <Ink accent={accent} playing={isPlaying} reduced={!!shouldReduceMotion}/>
      <motion.button
        data-slot="voice-note-control"
        type="button"
        onClick={handleControl}
        disabled={blocked}
        aria-label={isPlaying ? "Pause voice message" : "Play voice message"}
        whileTap={shouldReduceMotion || blocked ? undefined : { scale: 0.9 }}
        transition={shouldReduceMotion ? INSTANT : TAP}
        style={{ width: control, height: control }}
        className="play"
      >
        <TransportIcon
          playing={isPlaying}
          size={Math.round(control * ICON_RATIO)}
          reduced={!!shouldReduceMotion}
        />
      </motion.button>

      <div
        ref={trackRef}
        data-slot="voice-note-track"
        {...slider}
        onPointerDown={handlePointerDown}
        onPointerMove={(event) => scrubbing.current && scrub(event)}
        onPointerUp={() => (scrubbing.current = false)}
        onLostPointerCapture={() => (scrubbing.current = false)}
        onPointerCancel={() => (scrubbing.current = false)}
        onKeyDown={handleKeyDown}
        className={cn(
          "track", seekable && !blocked && "cursor", blocked && "muted"
        )}
      >
        <Bars
          amplitudes={amplitudes}
          metrics={metrics}
          className="unplayed"
        />
        <motion.div
          aria-hidden
          className="played"
          style={{ clipPath }}
        >
          <Bars
            amplitudes={amplitudes}
            metrics={metrics}
            className="filled"
          />
        </motion.div>
      </div>

      <TimeLabel
        speed={speed}
        text={metrics.text}
        onCycle={speeds.length > 1 ? cycleSpeed : undefined}
      >
        {formatTime(remaining)}
      </TimeLabel>

      {src && (
        <audio
          ref={audioRef}
          className="hidden"
          src={src}
          preload="metadata"
          onLoadedMetadata={(event) => {
            const value = event.currentTarget.duration;
            setMetaDuration(Number.isFinite(value) ? value : duration);
          }}
          onError={() => setFailed(true)}
          // a file can stop just short of its own duration, so the frame loop may never reach the end
          onEnded={reset}
        />
      )}
    </div>
  );
}

const screen8 = [
  0,48,12,60,3,51,15,63,32,16,44,28,35,19,47,31,
  8,56,4,52,11,59,7,55,40,24,36,20,43,27,39,23,
  2,50,14,62,1,49,13,61,34,18,46,30,33,17,45,29,
  10,58,6,54,9,57,5,53,42,26,38,22,41,25,37,21
];
function Ink({accent,playing,reduced}:{accent:string;playing:boolean;reduced:boolean}) {
  const ref=useRef<HTMLCanvasElement>(null);
  const phase=useRef(0);
  useEffect(()=>{
    const canvas=ref.current!, ctx=canvas.getContext("2d");
    if(!ctx)return;
    let frame=0,last=0;
    function paint(){
      if(!ctx)return;
      const w=canvas.width,h=canvas.height,t=phase.current;
      ctx.clearRect(0,0,w,h);
      ctx.fillStyle=accent;
      for(let x=0;x<w;x++){
        const u=x/w;
        const a=.27+.15*Math.sin(8*u-t)+.09*Math.cos(17*u+t);
        const b=.25+.16*Math.cos(9*u+t)+.09*Math.sin(19*u-t);
        for(let y=0;y<h;y++){
          const v=y/h;
          const density=Math.max(0,a-v,b+v-1)*1.85+.025;
          if(density>(screen8[(y%8)*8+x%8]+.5)/64)ctx.fillRect(x,y,1,1);
        }
      }
    }
    const resize=()=>{
      canvas.width=Math.ceil(canvas.clientWidth/2);
      canvas.height=Math.ceil(canvas.clientHeight/2);
      paint();
    };
    resize();
    const observer=new ResizeObserver(resize);
    observer.observe(canvas);
    function animateField(now:number){
      if(now-last>=40){
        phase.current+=Math.min(80,now-last)*.0016;
        last=now;paint();
      }
      frame=requestAnimationFrame(animateField);
    }
    if(playing&&!reduced)frame=requestAnimationFrame(animateField);
    return ()=>{observer.disconnect();cancelAnimationFrame(frame)};
  },[accent,playing,reduced]);
  return <canvas ref={ref} aria-hidden style={{position:"absolute",inset:0,width:"100%",height:"100%",imageRendering:"pixelated",borderRadius:999,zIndex:-1,pointerEvents:"none"}}/>;
}
const css=`
.dv{position:relative;isolation:isolate;display:inline-flex;align-items:center;user-select:none;
  max-width:100%;box-sizing:border-box;border-radius:999px;background:#fff5e7;color:#241508;
  box-shadow:0 0 0 1px #44230026;--paper:#fff5e7;--unplayed:#96664f}
.dark .dv,[data-theme=dark] .dv{background:#211712;color:#fff6e6;--paper:#211712;--unplayed:#be9580}
.dv button{cursor:pointer;border:none;padding:0;display:flex;align-items:center;justify-content:center;
  flex:none;border-radius:99px;touch-action:manipulation}
.dv :focus-visible{outline:2px solid currentColor;outline-offset:2px}
.dv .play{background:#21160e;color:#fff8e8;box-shadow:0 0 0 2px var(--paper)}
.dv .play:disabled{opacity:.45}
.dv .track{position:relative;flex:1;min-width:0;height:100%;touch-action:none}
.dv .cursor{cursor:pointer}
.dv .muted{opacity:.45}
.dv .played{position:absolute;inset:0}
.dv .bars{display:flex;height:100%;align-items:center}
.dv .bar{flex:1;border-radius:1px;background:var(--unplayed)}
.dv .played .bar{background:currentColor}
.dv [data-slot=voice-note-time]{display:flex;align-items:center;gap:4px;color:inherit;background:var(--paper);
  padding:3px;flex:none;font:600 13px/1.2 ui-monospace,monospace;border-radius:12px}
.dv [data-slot=voice-note-time] span{font-size:.85em}
`;
function TransportIcon({
  playing,
  size,
  reduced,
}: {
  playing: boolean;
  size: number;
  reduced: boolean;
}) {
  const shape = useMotionValue(playing ? PAUSE_PATH : PLAY_PATH);
  const previous = useRef(playing);

  useEffect(() => {
    if (previous.current === playing) return;
    previous.current = playing;
    shape.set(playing ? PAUSE_PATH : PLAY_PATH);
    if (reduced) return;

    const from = playing ? PLAY_SHAPE : PAUSE_SHAPE;
    const to = playing ? PAUSE_SHAPE : PLAY_SHAPE;
    const controls = animate(0, 1, {
      ...ICON,
      onUpdate: (t) => shape.set(morph(from, to, clamp(t))),
      // the spring can overshoot, so land on the exact path
      onComplete: () => shape.set(playing ? PAUSE_PATH : PLAY_PATH),
    });
    return () => controls.stop();
  }, [playing, reduced, shape]);

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      aria-hidden
    >
      <motion.path d={shape} {...ICON_PAINT} />
    </svg>
  );
}

function TimeLabel({
  speed,
  text,
  onCycle,
  children,
}: {
  speed: number;
  text: string;
  onCycle?: () => void;
  children: ReactNode;
}) {
  const className = text;
  if (!onCycle) {
    return (
      <span data-slot="voice-note-time" className={className}>
        {children}
      </span>
    );
  }

  return (
    <button
      data-slot="voice-note-time"
      type="button"
      onClick={onCycle}
      aria-label={`Playback speed, ${speed} times. Press to change`}
      className={className}
    >
      {children}
      {speed !== 1 && (
        <span >
          {speed}×
        </span>
      )}
    </button>
  );
}

const Bars = memo(function Bars({
  amplitudes,
  metrics,
  className,
}: {
  amplitudes: number[];
  metrics: (typeof SIZES)[keyof typeof SIZES];
  className: string;
}) {
  return (
    <div
      className="bars"
      style={{ gap: "min("+metrics.barGap+"px, "+(52/amplitudes.length)+"%)" }}
    >
      {amplitudes.map((amplitude, i) => (
        <span
          key={i}
          className={cn("bar", className)}
          style={{
            minWidth: 0,
            height: `${(amplitude * PEAK_RATIO * 100).toFixed(2)}%`,
          }}
        />
      ))}
    </div>
  );
});

export { VoiceNote, VoiceNoteGroup };
export default VoiceNote;
