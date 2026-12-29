import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Send,
    Trash2,
    Share2,
    UserPlus,
    Bookmark,
    Mail,
    MessageCircle,
    Archive,
    Link2,
    Star,
    FolderPlus,
    Check,
} from 'lucide-react';

// Every toolbar icon is labeled the same way "share" was, and every icon
// gets the same minimal 2-3 row popover - plain icon + label, no secondary
// buttons, no footer. The delete panel's own "Delete" row is marked danger
// and carries a heavier weight, not a colour.
const toolbarItems = [
    {
        id: 'send',
        label: 'send',
        icon: Send,
        panel: [
            { id: 'email', icon: Mail, label: 'Email', doneLabel: 'Sent' },
            { id: 'message', icon: MessageCircle, label: 'Message', doneLabel: 'Sent' },
        ],
    },
    {
        id: 'delete',
        label: 'delete',
        icon: Trash2,
        panel: [
            { id: 'archive', icon: Archive, label: 'Archive', doneLabel: 'Archived' },
            { id: 'delete', icon: Trash2, label: 'Delete', doneLabel: 'Deleted', danger: true },
        ],
    },
    {
        id: 'share',
        label: 'share',
        icon: Share2,
        panel: [
            { id: 'copy', icon: Link2, label: 'Copy link', doneLabel: 'Copied' },
            { id: 'email', icon: Mail, label: 'Email', doneLabel: 'Shared' },
            { id: 'message', icon: MessageCircle, label: 'Message', doneLabel: 'Shared' },
        ],
    },
    {
        id: 'invite',
        label: 'invite',
        icon: UserPlus,
        panel: [
            { id: 'email', icon: Mail, label: 'Invite by email', doneLabel: 'Invited' },
            { id: 'link', icon: Link2, label: 'Invite by link', doneLabel: 'Invited' },
        ],
    },
    {
        id: 'save',
        label: 'save',
        icon: Bookmark,
        panel: [
            { id: 'favorites', icon: Star, label: 'Favorites', doneLabel: 'Saved' },
            { id: 'collection', icon: FolderPlus, label: 'Collection', doneLabel: 'Saved' },
        ],
    },
];

const SPRING = { type: 'spring', stiffness: 420, damping: 34 };

// Staggered entrance for the popover's rows - the container fades/scales in
// first, then each row cascades in a beat after the last.
const panelVariants = {
    hidden: {},
    visible: { transition: { staggerChildren: 0.035, delayChildren: 0.03 } },
};
const rowVariants = {
    hidden: { opacity: 0, y: 6 },
    visible: { opacity: 1, y: 0, transition: SPRING },
};

function PanelRow({ row }) {
    const RowIcon = row.icon;
    const [done, setDone] = useState(false);

    const handleClick = () => {
        setDone(true);
        setTimeout(() => setDone(false), 1100);
    };

    const textColor = row.danger
        ? 'text-neutral-900 dark:text-white font-semibold'
        : 'text-neutral-700 dark:text-neutral-200';
    const hoverBg = 'hover:bg-neutral-100 dark:hover:bg-white/10';

    return (
        <motion.button
            type="button"
            variants={rowVariants}
            onClick={handleClick}
            className={`relative w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium ${textColor} ${hoverBg} cursor-pointer transition-colors overflow-hidden focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)]`}
        >
            <AnimatePresence mode="wait" initial={false}>
                {done ? (
                    <motion.span
                        key="done"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ duration: 0.14 }}
                        className="flex items-center gap-2.5"
                    >
                        <motion.span
                            initial={{ scale: 0.6 }}
                            animate={{ scale: 1 }}
                            transition={{ type: 'spring', stiffness: 500, damping: 18 }}
                        >
                            <Check size={15} strokeWidth={2.5} className="text-[var(--component-accent-fill,#0071eb)] dark:text-[var(--component-accent,#4da3ff)]" />
                        </motion.span>
                        <span>{row.doneLabel}</span>
                    </motion.span>
                ) : (
                    <motion.span
                        key="default"
                        initial={{ opacity: 0, scale: 0.85 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.85 }}
                        transition={{ duration: 0.14 }}
                        className="flex items-center gap-2.5"
                    >
                        <RowIcon size={15} strokeWidth={2} className="text-neutral-500 dark:text-neutral-400" />
                        <span>{row.label}</span>
                    </motion.span>
                )}
            </AnimatePresence>
        </motion.button>
    );
}

// Where a popover hangs from its button. The first and last ones line up with
// the toolbar's ends, so neither reaches past the edge of a phone.
const HANG = {
    start: { panel: 'left-0', arrow: 'left-6', origin: 0.15 },
    center: { panel: 'left-1/2 -translate-x-1/2', arrow: 'left-1/2 -translate-x-1/2', origin: 0.5 },
    end: { panel: 'right-0', arrow: 'right-6', origin: 0.85 },
};

function ToolbarButton({ item, align, isHighlighted, isOpen, onEnter, onClick }) {
    const Icon = item.icon;
    const hang = HANG[align];
    const color = isHighlighted
        ? 'text-[var(--component-accent-fill,#0071eb)] dark:text-[var(--component-accent,#4da3ff)]'
        : 'text-neutral-500 dark:text-neutral-400';
    return (
        <div className="relative" onMouseEnter={onEnter}>
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.94, y: 6 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.94, y: 6, transition: { duration: 0.12 } }}
                        transition={SPRING}
                        style={{ originX: hang.origin, originY: 1 }}
                        className={`absolute bottom-full mb-3 w-40 z-20 ${hang.panel}`}
                    >
                        <motion.div
                            variants={panelVariants}
                            initial="hidden"
                            animate="visible"
                            className="rounded-xl bg-white dark:bg-[#2a2a2a] shadow-[0_16px_32px_-12px_rgba(0,0,0,0.25)] dark:shadow-[0_16px_32px_-12px_rgba(0,0,0,0.7)] p-1.5"
                        >
                            {item.panel.map((row) => (
                                <PanelRow key={row.id} row={row} />
                            ))}
                        </motion.div>
                        <div className={`absolute top-full -mt-1.5 h-2.5 w-2.5 rotate-45 bg-white dark:bg-[#2a2a2a] shadow-[2px_2px_3px_-1px_rgba(0,0,0,0.08)] ${hang.arrow}`} />
                    </motion.div>
                )}
            </AnimatePresence>

            <button
                type="button"
                onClick={onClick}
                onFocus={onEnter}
                aria-label={item.label}
                aria-expanded={isOpen}
                className="relative z-10 flex items-center h-10 px-3 lg:px-4 rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--component-accent,#007aff)]"
            >
                {isHighlighted && (
                    <motion.span
                        layoutId="share-sheet-pill"
                        transition={SPRING}
                        className="absolute inset-0 rounded-full bg-white dark:bg-[#3a3a3a] shadow-[0_4px_10px_-4px_rgba(0,0,0,0.25)]"
                    />
                )}
                {/* Below lg only the highlighted button keeps its label; the
                    track closes to nothing for the rest. */}
                <span
                    className={`relative grid transition-[grid-template-columns] duration-300 ease-out motion-reduce:transition-none lg:grid-cols-[1fr] ${
                        isHighlighted ? 'grid-cols-[1fr]' : 'grid-cols-[0fr]'
                    }`}
                >
                    <span
                        className={`overflow-hidden text-[14px] font-semibold whitespace-nowrap transition-colors duration-150 ${color}`}
                    >
                        <span className="pr-2">{item.label}</span>
                    </span>
                </span>
                <Icon
                    size={16}
                    strokeWidth={2}
                    className={`relative shrink-0 transition-colors duration-150 ${color}`}
                />
            </button>
        </div>
    );
}

export default function ShareSheetToolbarShowcase() {
    const [active, setActive] = useState('share');
    const [hovered, setHovered] = useState(null);

    // The pill (and its popover) follow whatever's hovered, falling back to
    // the last clicked item once the cursor leaves - same shift-on-hover
    // behavior as the Glass Stretch Nav.
    const highlighted = hovered ?? active;

    return (
        <div className="w-full h-full flex items-center justify-center p-1 sm:p-10">
            <div
                role="toolbar"
                aria-label="Item actions"
                className="flex items-center gap-0.5 sm:gap-1 rounded-full p-1.5 sm:p-2 bg-[#f7f7f7] dark:bg-[#242424] ring-1 ring-black/5 dark:ring-white/10"
                onMouseLeave={() => setHovered(null)}
            >
                {toolbarItems.map((item, i) => (
                    <ToolbarButton
                        key={item.id}
                        item={item}
                        align={i === 0 ? 'start' : i === toolbarItems.length - 1 ? 'end' : 'center'}
                        isHighlighted={highlighted === item.id}
                        isOpen={highlighted === item.id}
                        onEnter={() => setHovered(item.id)}
                        onClick={() => setActive(item.id)}
                    />
                ))}
            </div>
        </div>
    );
}
