import { useLayoutEffect, useRef, useState } from 'react';
import { ReceiptPrinter } from './ReceiptPrinter';

/* Just the printer, its receipt and the print button - not the
   PaymentStatusScreen page around them.

   A printed receipt is taller than any preview, so the whole thing is
   scaled to fit the stage: the sheet comes out in full instead of being cut
   off at the frame. Before printing only the printer and its button are
   there, so they sit in the middle and move up when the paper starts. */

const PAPER = 270;
const IDLE = 212; // printer, button and its line

export default function ReceiptPrinterShowcase() {
  const frame = useRef(null);
  const stage = useRef(null);
  const [fit, setFit] = useState({ scale: 1, idle: 1, rest: 0 });
  const [started, setStarted] = useState(false);

  useLayoutEffect(() => {
    const measure = () => {
      const { clientWidth: w, clientHeight: h } = frame.current;
      const scale = Math.min(1, w / (PAPER + 72), h / stage.current.offsetHeight);
      const idle = Math.min(1, w / (PAPER + 72));
      setFit({ scale, idle, rest: Math.max(0, (h - IDLE * idle) / 2) });
    };
    const watch = new ResizeObserver(measure);
    watch.observe(frame.current);
    watch.observe(stage.current);
    return () => watch.disconnect();
  }, []);

  return (
    <div ref={frame} className={`relative w-full h-full ${started ? '' : 'overflow-clip'}`}>
      <div
        ref={stage}
        className="absolute left-1/2 top-0 transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
        style={{
          width: PAPER + 72,
          marginLeft: -(PAPER + 72) / 2,
          transformOrigin: 'top center',
          transform: `translateY(${started ? 0 : fit.rest}px) scale(${started ? fit.scale : fit.idle})`,
        }}
      >
        <ReceiptPrinter paperWidth={PAPER} onStart={() => setStarted(true)} />
      </div>
    </div>
  );
}
