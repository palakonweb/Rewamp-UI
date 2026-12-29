import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'framer-motion';
import MarbledFluidOrb from './MarbledFluidOrb';

const PHRASES = [
  'thinking...',
  'chasing yarn...',
  'making biscuits...',
  'almost purrfect...',
  'one more stretch...',
  'all set for you',
];

export default function MarbledFluidOrbShowcase() {
  const [index, setIndex] = useState(0);
  const calm = useReducedMotion();

  useEffect(() => {
    const interval = setInterval(() => setIndex((i) => (i + 1) % PHRASES.length), 2400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="flex h-full w-full select-none items-center justify-center p-4 sm:p-10">
      <div className="flex items-center gap-3 rounded-full border border-black/[0.06] bg-white py-2.5 pl-2.5 pr-6 shadow-[0_1px_2px_rgb(0_0_0/0.05),0_18px_40px_-18px_rgb(0_0_0/0.28)] dark:border-white/10 dark:bg-[#202020] dark:shadow-[0_18px_40px_-18px_rgb(0_0_0/0.9)]">
        <MarbledFluidOrb size={40} className="drop-shadow-[0_3px_6px_rgba(250,38,84,0.24)]" />

        {/* Every phrase is stacked here unseen, so the pill is always as wide
            as the longest one and never jumps between them. */}
        <div className="grid items-center text-[15px] font-semibold tracking-[-0.01em]" role="status">
          {PHRASES.map((phrase) => (
            <span key={phrase} aria-hidden="true" className="invisible col-start-1 row-start-1">{phrase}</span>
          ))}
          <AnimatePresence mode="wait" initial={false}>
            <motion.span
              key={index}
              initial={calm ? { opacity: 0 } : { opacity: 0, y: 6, filter: 'blur(4px)' }}
              animate={calm ? { opacity: 1 } : { opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={calm ? { opacity: 0 } : { opacity: 0, y: -6, filter: 'blur(4px)' }}
              transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
              className="col-start-1 row-start-1 text-neutral-900 dark:text-neutral-100"
            >
              {PHRASES[index]}
            </motion.span>
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
