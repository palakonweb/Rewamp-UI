import React from 'react';
import { motion } from 'framer-motion';


export default function GlossButtonShowcase() {

    return (
        <div className="w-full h-full flex items-center justify-center">
            <div className="relative w-full h-full flex items-center justify-center p-8">
                <button className="relative px-10 py-4 min-w-[220px] flex items-center justify-center rounded-full select-none overflow-hidden" style={{ boxShadow: '0 10px 24px -12px rgba(0,0,0,0.25)' }}>
                    <motion.div
                        className="absolute inset-0"
                        style={{
                            background: 'linear-gradient(115deg, #CACACA 0%, #ADADAD 22%, #D5D5D5 40%, #AFAFAF 58%, #A0A0A0 76%, #C9C9C9 100%)',
                            backgroundSize: '220% 220%',
                        }}
                        animate={{ backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
                        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
                    />
                    <div className="pointer-events-none absolute inset-x-3 top-1 h-1/2 rounded-full bg-white/25 blur-[3px]" />
                    <span className="relative z-10 text-[16px] font-semibold text-[#242424]">Gloss Button</span>
                </button>
            </div>
</div>
    );
}
