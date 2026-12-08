import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, MessageCircle, AlarmClock, Settings, Paintbrush } from 'lucide-react';

const notifications = [
    {
        id: 'comment',
        icon: MessageCircle,
        title: 'New comment',
        body: 'Ava: “Love this shot!”',
        iconColor: '#6A6A6A',
        badgeBg: 'linear-gradient(160deg, #E9E9E9, #D1D1D1)',
    },
    {
        id: 'reminder',
        icon: AlarmClock,
        title: 'Reminder',
        body: 'Standup in 15 min',
        iconColor: '#787878',
        badgeBg: 'linear-gradient(160deg, #E7E7E7, #CCCCCC)',
    },
    {
        id: 'build',
        icon: Settings,
        title: 'Build Complete',
        body: 'v1.4.3 deployed',
        iconColor: '#5A5A5A',
        badgeBg: 'linear-gradient(160deg, #E5E5E5, #C8C8C8)',
    },
    {
        id: 'mention',
        icon: Paintbrush,
        title: 'Mention',
        body: (
            <>
                <span className="font-semibold">@you</span> in #design
            </>
        ),
        iconColor: '#888888',
        badgeBg: 'linear-gradient(160deg, #F0F0F0, #DADADA)',
    },
];

// Reversed so index 0 (closest to the bell) animates last in, first out -
// the stack reads as unfurling up and collapsing back down into the bell.
const ORDER = [...notifications].reverse();

const SPRING = { type: 'spring', stiffness: 360, damping: 30 };

export default function NotificationBellStackShowcase() {
    const [open, setOpen] = useState(false);

    return (
        <div className="w-full h-full flex items-end justify-center p-6 sm:p-10" style={{ backgroundColor: 'var(--bg)' }}>
            <div className="w-full max-w-md flex flex-col items-start gap-3">
                <AnimatePresence>
                    {open && (
                        <motion.p
                            initial={{ opacity: 0, y: 8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: 8 }}
                            transition={{ duration: 0.2 }}
                            className="text-[15px] font-bold ml-1"
                            style={{ color: 'var(--text-primary)' }}
                        >
                            View all notifications
                        </motion.p>
                    )}
                </AnimatePresence>

                <AnimatePresence>
                    {open &&
                        ORDER.map((item, i) => {
                            const Icon = item.icon;
                            return (
                                <motion.div
                                    key={item.id}
                                    initial={{ opacity: 0, y: 24, scale: 0.9 }}
                                    animate={{ opacity: 1, y: 0, scale: 1 }}
                                    exit={{ opacity: 0, y: 16, scale: 0.9, transition: { duration: 0.15, delay: i * 0.03 } }}
                                    transition={{ ...SPRING, delay: (ORDER.length - 1 - i) * 0.06 }}
                                    className="w-full flex items-center gap-4 rounded-full px-3 py-3"
                                    style={{
                                        background: 'linear-gradient(135deg, #ffffff, #f1f1f1)',
                                        boxShadow: '0 16px 32px -14px rgba(0,0,0,0.18)',
                                    }}
                                >
                                    <span
                                        className="h-14 w-14 shrink-0 rounded-full flex items-center justify-center"
                                        style={{ background: item.badgeBg }}
                                    >
                                        <Icon size={24} strokeWidth={2} style={{ color: item.iconColor }} />
                                    </span>
                                    <span className="flex flex-col">
                                        <span className="text-[18px] font-bold" style={{ color: 'var(--text-primary)' }}>
                                            {item.title}
                                        </span>
                                        <span className="text-[15px]" style={{ color: 'var(--text-secondary)' }}>
                                            {item.body}
                                        </span>
                                    </span>
                                </motion.div>
                            );
                        })}
                </AnimatePresence>

                <motion.button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    whileTap={{ scale: 0.92 }}
                    transition={{ type: 'spring', stiffness: 420, damping: 28 }}
                    aria-label="Notifications"
                    className="relative h-16 w-16 shrink-0 rounded-full flex items-center justify-center cursor-pointer"
                    style={{ backgroundColor: 'var(--surface)', boxShadow: '0 12px 28px -12px rgba(0,0,0,0.22)' }}
                >
                    <Bell size={24} strokeWidth={2} style={{ color: 'var(--text-primary)' }} />
                    <span
                        className="absolute -top-1 -right-1 h-6 w-6 rounded-full flex items-center justify-center text-[12px] font-bold text-white"
                        style={{ background: 'linear-gradient(160deg, #6E6E6E, #4A4A4A)', boxShadow: '0 4px 10px -2px rgba(74, 74, 74,0.6)' }}
                    >
                        8
                    </span>
                </motion.button>
            </div>
        </div>
    );
}
