import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, MessageCircle, UserPlus, Link2, MapPin, Star, Users, FolderOpen } from 'lucide-react';

/*
 * GlassProfileCard - frosted-glass floating profile card with ambient aurora blob background
 * Three palette variants: Dark · Light · Accent
 */

const promptContent = `glassmorphism profile card - frosted glass with backdrop-blur floating above soft blurred aurora blob background, circular avatar, stats row with hover lift, pill action buttons, ambient grain texture`;

const VARIANTS = {
  dark:   { label: 'Dark',   bg: '#070707', b1: '#141414cc', b2: '#282828cc', b3: '#161616cc', card: 'rgba(255,255,255,0.05)', border: 'rgba(255,255,255,0.10)', shadow: '0 32px 80px rgba(0,0,0,0.6), inset 0 1px 0 rgba(255,255,255,0.08)', tp: '#fff', ts: 'rgba(255,255,255,0.42)', statBg: 'rgba(255,255,255,0.06)', statBorder: 'rgba(255,255,255,0.08)', btn: 'rgba(255,255,255,0.07)', btnB: 'rgba(255,255,255,0.10)', btnT: 'rgba(255,255,255,0.72)', accent: '#999999', avatarRing: 'rgba(255,255,255,0.14)' },
  light:  { label: 'Light',  bg: '#EDEDED', b1: '#DBDBDBcc', b2: '#E3E3E3cc', b3: '#DDDDDDcc', card: 'rgba(255,255,255,0.75)', border: 'rgba(255,255,255,0.95)', shadow: '0 24px 60px rgba(0,0,0,0.12), inset 0 1px 0 rgba(255,255,255,0.9)', tp: '#0f0f14', ts: 'rgba(15,15,20,0.55)', statBg: 'rgba(255,255,255,0.85)', statBorder: 'rgba(0,0,0,0.06)', btn: 'rgba(0,0,0,0.05)', btnB: 'rgba(0,0,0,0.08)', btnT: 'rgba(0,0,0,0.75)', accent: '#555555', avatarRing: 'rgba(255,255,255,0.9)' },
  accent: { label: 'Accent', bg: '#090909', b1: '#292929cc', b2: '#0C0C0Ccc', b3: '#363636cc', card: 'rgba(30, 30, 30,0.45)', border: 'rgba(140, 140, 140,0.18)', shadow: '0 32px 80px rgba(21, 21, 21,0.7), inset 0 1px 0 rgba(140, 140, 140,0.12)', tp: '#EFEFEF', ts: 'rgba(200, 200, 200,0.48)', statBg: 'rgba(121, 121, 121,0.10)', statBorder: 'rgba(121, 121, 121,0.15)', btn: 'rgba(121, 121, 121,0.10)', btnB: 'rgba(121, 121, 121,0.18)', btnT: 'rgba(200, 200, 200,0.78)', accent: '#9C9C9C', avatarRing: 'rgba(154, 154, 154,0.3)' },
};

function StatChip({ label, value, icon: Icon, v }) {
  return (
    <motion.div whileHover={{ scale: 1.06, y: -2 }} transition={{ type: 'spring', stiffness: 380, damping: 22 }}
      className="flex flex-col items-center gap-1 px-4 py-2.5 rounded-2xl cursor-default select-none flex-1"
      style={{ background: v.statBg, border: `1px solid ${v.statBorder}` }}>
      <Icon size={12} style={{ color: v.accent }} />
      <span className="font-black text-[16px] leading-none" style={{ color: v.tp }}>{value}</span>
      <span className="text-[9px] font-semibold uppercase tracking-widest" style={{ color: v.ts }}>{label}</span>
    </motion.div>
  );
}

export default function GlassProfileCardShowcase() {
  const [copied, setCopied] = useState(false);
  const [variant, setVariant] = useState(() => {
    if (typeof document !== 'undefined') {
      return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    }
    return 'light';
  });

  useEffect(() => {
    const checkTheme = () => {
      setVariant(document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class', 'data-theme'] });
    return () => observer.disconnect();
  }, []);

  const v = VARIANTS[variant];

  const handleCopy = () => { navigator.clipboard.writeText(promptContent); setCopied(true); setTimeout(() => setCopied(false), 2000); };

  return (
    <div className="w-full h-full flex items-center justify-center">
      <div className="relative w-full h-full flex items-center justify-center">

        {/* Blurred aurora blobs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <motion.div animate={{ x: [0, 40, 0], y: [0, -30, 0] }} transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute w-[420px] h-[420px] rounded-full" style={{ background: v.b1, filter: 'blur(90px)', top: '-10%', left: '-5%' }} />
          <motion.div animate={{ x: [0, -50, 0], y: [0, 40, 0] }} transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut', delay: 3 }}
            className="absolute w-[360px] h-[360px] rounded-full" style={{ background: v.b2, filter: 'blur(80px)', bottom: '-10%', right: '-5%' }} />
          <motion.div animate={{ x: [0, 30, -20, 0], y: [0, 20, -30, 0] }} transition={{ duration: 22, repeat: Infinity, ease: 'easeInOut', delay: 6 }}
            className="absolute w-[300px] h-[300px] rounded-full" style={{ background: v.b3, filter: 'blur(100px)', top: '30%', right: '20%' }} />
        </div>

        {/* Glass card */}
        <AnimatePresence mode="wait">
          <motion.div key={variant} initial={{ opacity: 0, y: 20, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center gap-5 w-full max-w-[320px] my-6 sm:my-12"
            style={{ background: v.card, border: `1px solid ${v.border}`, borderRadius: 24, boxShadow: v.shadow, backdropFilter: 'blur(32px)', WebkitBackdropFilter: 'blur(32px)', padding: '28px 20px 20px' }}>
            <div className="absolute inset-x-6 top-0 h-px" style={{ background: `linear-gradient(90deg, transparent, ${v.border}, transparent)` }} />

            {/* Avatar */}
            <div className="relative">
              <div className="w-18 h-18 rounded-full flex items-center justify-center font-black text-2xl"
                style={{ width: 72, height: 72, background: `linear-gradient(135deg, ${v.accent}55, ${v.accent}22)`, border: `2.5px solid ${v.avatarRing}`, boxShadow: `0 8px 28px ${v.accent}33`, color: v.accent }}>A</div>
              <div className="absolute bottom-1 right-0.5 w-3 h-3 rounded-full border-2" style={{ background: '#9B9B9B', borderColor: v.bg }} />
            </div>

            <div className="text-center">
              <h3 className="font-black text-[18px] tracking-tight" style={{ color: v.tp }}>Alex Mercer</h3>
              <p className="text-[11px] mt-0.5" style={{ color: v.ts }}>Product Designer & Creative Director</p>
              <div className="flex items-center justify-center gap-1 mt-1.5">
                <MapPin size={9} style={{ color: v.accent }} />
                <span className="text-[10px]" style={{ color: v.ts }}>San Francisco, CA</span>
              </div>
            </div>

            <div className="flex gap-2 w-full">
              <StatChip label="Projects" value="142" icon={FolderOpen} v={v} />
              <StatChip label="Followers" value="8.4k" icon={Users} v={v} />
              <StatChip label="Stars" value="2.1k" icon={Star} v={v} />
            </div>

            <div className="flex flex-wrap gap-1.5 justify-center">
              {['Motion Design', 'Glassmorphism', 'Systems'].map(tag => (
                <span key={tag} className="px-2.5 py-1 rounded-full text-[10px] font-semibold"
                  style={{ background: v.btn, border: `1px solid ${v.btnB}`, color: v.btnT }}>{tag}</span>
              ))}
            </div>

            <div className="flex gap-2 w-full">
              {[{ icon: MessageCircle, label: 'Message' }, { icon: Link2, label: 'Portfolio' }].map(({ icon: Icon, label }) => (
                <motion.button key={label} whileHover={{ scale: 1.04 }} whileTap={{ scale: 0.96 }}
                  className="flex items-center justify-center gap-1.5 flex-1 py-2.5 rounded-2xl text-[11px] font-semibold"
                  style={{ background: v.btn, border: `1px solid ${v.btnB}`, color: v.btnT }}>
                  <Icon size={12} style={{ color: v.accent }} />{label}
                </motion.button>
              ))}
            </div>

            <motion.button whileHover={{ scale: 1.03, boxShadow: `0 8px 28px ${v.accent}33` }} whileTap={{ scale: 0.97 }}
              className="w-full py-2.5 rounded-2xl text-[12px] font-bold flex items-center justify-center gap-2"
              style={{ background: v.btn, border: `1px solid ${v.btnB}`, color: v.tp }}>
              <UserPlus size={13} style={{ color: v.accent }} />Follow Alex
            </motion.button>
          </motion.div>
        </AnimatePresence>

        <span className="absolute bottom-4 right-5 text-neutral-500 dark:text-white/20 text-[11px] font-semibold tracking-widest uppercase">Glass Profile</span>
      </div>
    </div>
  );
}
