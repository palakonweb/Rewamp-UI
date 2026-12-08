// perf: code-split all showcase components via React.lazy, tree-shaken named imports, on-demand chunking
import { lazy } from 'react';
import {
    Image as ImageIcon,
    MousePointerClick,
    ToggleLeft,
    MousePointer2,
    PanelTop,
    PanelLeft,
    Type as TypeIcon,
    Search as SearchIcon,
    CreditCard,
    Bot,
} from 'lucide-react';

// perf: the full prompt/code text for every component (readyDetails, ~500KB of
// template-literal strings) used to be imported here at the top level, which
// meant every page that imports `categories` from this file - including the
// main dashboard - paid for downloading and parsing all of it upfront, even
// though only the docs detail page ever renders that text. It now lives in
// ./docsRegistryDetails.js, which DocsShell.jsx loads with a dynamic import()
// only when a detail page actually renders. See that file for the data.

/**
 * Helper to register a code-split component with explicit title, slug, and lazy import
 */
function makeLazy(title, slug, importFn, fileName) {
    const Component = lazy(importFn);
    Component.displayName = title;
    return { Component, title, slug, importFn, fileName };
}

export function titleFromComponent(Comp) {
    const name = (Comp.displayName || Comp.name || 'Component').replace(/Showcase$/, '');
    return name
        .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
        .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
        .trim();
}

export function slugify(title) {
    return title
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '');
}

// ---------------------------------------------------------------------------
// Component registry - data-driven, code-split with React.lazy
// ---------------------------------------------------------------------------
export const categories = [
    {
        id: 'bgs',
        name: 'Animated Backgrounds',
        icon: ImageIcon,
        size: 'lg',
        description: 'Full-bleed animated backdrops - particles, gradients, grids, and warp effects. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Liquid Cursor Gradient', 'liquid-cursor-gradient', () => import('./ui/LiquidCursorGradientShowcase'), 'LiquidCursorGradientShowcase'),
            makeLazy('Ascii Matrix Hover', 'ascii-matrix-hover', () => import('./ui/AsciiMatrixHoverShowcase'), 'AsciiMatrixHoverShowcase'),
            makeLazy('Elastic Line Grid', 'elastic-line-grid', () => import('./ui/ElasticLineGridShowcase'), 'ElasticLineGridShowcase'),
            makeLazy('Spotlight Grid', 'spotlight-grid', () => import('./ui/SpotlightGridShowcase'), 'SpotlightGridShowcase'),
            makeLazy('Ripple Grid', 'ripple-grid', () => import('./ui/RippleGridShowcase'), 'RippleGridShowcase'),
            makeLazy('Soft Aurora', 'soft-aurora', () => import('./ui/SoftAuroraShowcase'), 'SoftAuroraShowcase'),
            makeLazy('Plexus Engine', 'plexus-engine', () => import('./ui/PlexusEngineShowcase'), 'PlexusEngineShowcase'),
            makeLazy('Particle Wave', 'particle-wave', () => import('./ui/ParticleWaveShowcase'), 'ParticleWaveShowcase'),
            makeLazy('Hyperspeed Warp', 'hyperspeed-warp', () => import('./ui/HyperspeedWarpShowcase'), 'HyperspeedWarpShowcase'),
            makeLazy('Refracted Beams', 'refracted-beams', () => import('./ui/RefractedBeamsShowcase'), 'RefractedBeamsShowcase'),
            makeLazy('Real Snow Background', 'pixel-snow-background', () => import('./ui/PixelSnowBackgroundShowcase'), 'PixelSnowBackgroundShowcase'),
            makeLazy('Gradient Wave Background', 'gradient-wave-background', () => import('./ui/GradientWaveBackgroundShowcase'), 'GradientWaveBackgroundShowcase'),
            makeLazy('Pixel Cloud Background', 'pixel-cloud-background', () => import('./ui/PixelCloudBackgroundShowcase'), 'PixelCloudBackgroundShowcase'),
            makeLazy('Singularity Flare Background', 'singularity-flare-background', () => import('./ui/SingularityFlareBackgroundShowcase'), 'SingularityFlareBackgroundShowcase'),
        ],
    },
    {
        id: 'buttons',
        name: 'Buttons',
        icon: MousePointerClick,
        size: 'sm',
        description: 'Tactile, physically-animated buttons - press states, glows, and material effects. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Googly Eyes Button', 'googly-eyes-button', () => import('./ui/GooglyEyesButtonShowcase'), 'GooglyEyesButtonShowcase'),
            makeLazy('Gloss Button', 'gloss-button', () => import('./ui/GlossButtonShowcase'), 'GlossButtonShowcase'),
            makeLazy('Neumorphic Download Button', 'neumorphic-download-button', () => import('./ui/NeumorphicDownloadButtonShowcase'), 'NeumorphicDownloadButtonShowcase'),
            makeLazy('Slide To Confirm Button', 'slide-to-confirm-button', () => import('./ui/SlideToConfirmButtonShowcase'), 'SlideToConfirmButtonShowcase'),
            makeLazy('Chrome Border Button', 'chrome-border-button', () => import('./ui/ChromeBorderButtonShowcase'), 'ChromeBorderButtonShowcase'),
            makeLazy('Book A Call Button', 'book-a-call-button', () => import('./ui/BookACallButton'), 'BookACallButton'),
            makeLazy('Shimmer Button', 'shimmer-button', () => import('./ui/ShimmerButtonShowcase'), 'ShimmerButtonShowcase'),
            { ...makeLazy('Copy Code Button', 'copy-code-button', () => import('./ui/CopyCodeButtonShowcase'), 'CopyCodeButtonShowcase'), isNew: true },
            { ...makeLazy('Create New Button', 'create-new-button', () => import('./ui/CreateNewButtonShowcase'), 'CreateNewButtonShowcase'), isNew: true },
            { ...makeLazy('Duration Book Call Button', 'duration-book-call-button', () => import('./ui/DurationBookCallButtonShowcase'), 'DurationBookCallButtonShowcase'), isNew: true },
            { ...makeLazy('Pill Hover', 'pill-hover', () => import('./ui/PillHoverShowcase'), 'PillHoverShowcase'), isNew: true },
        ],
    },
    {
        id: 'text',
        name: 'Text Animations',
        icon: TypeIcon,
        size: 'sm',
        description: 'Kinetic typography - reveals, scrambles, morphs, and counters. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Kinetic Reel Text', 'kinetic-reel-text', () => import('./ui/KineticReelTextShowcase'), 'KineticReelTextShowcase'),
            makeLazy('Split Text Reveal', 'split-text-reveal', () => import('./ui/SplitTextRevealShowcase'), 'SplitTextRevealShowcase'),
            makeLazy('Word By Word Text', 'word-by-word-text', () => import('./ui/WordByWordTextShowcase'), 'WordByWordTextShowcase'),
            makeLazy('Character Scramble Text', 'character-scramble-text', () => import('./ui/CharacterScrambleTextShowcase'), 'CharacterScrambleTextShowcase'),
            makeLazy('Gradient Reveal Text', 'gradient-reveal-text', () => import('./ui/GradientRevealTextShowcase'), 'GradientRevealTextShowcase'),
            makeLazy('Spotlight Text', 'spotlight-text', () => import('./ui/SpotlightTextShowcase'), 'SpotlightTextShowcase'),
            makeLazy('Flip 3D Text', 'flip-3-d-text', () => import('./ui/Flip3DTextShowcase'), 'Flip3DTextShowcase'),
            makeLazy('Typewriter Text', 'typewriter-text', () => import('./ui/TypewriterTextShowcase'), 'TypewriterTextShowcase'),
            makeLazy('Velocity Marquee Text', 'velocity-marquee-text', () => import('./ui/VelocityMarqueeTextShowcase'), 'VelocityMarqueeTextShowcase'),
        ],
    },
    {
        id: 'toggles',
        name: 'Toggles',
        icon: ToggleLeft,
        size: 'sm',
        description: 'Switches and toggles with elastic, skeuomorphic, and ambient motion. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Day Night Sky Toggle', 'day-night-sky-toggle', () => import('./ui/DayNightSkyToggleShowcase'), 'DayNightSkyToggleShowcase'),
            makeLazy('Glass Orb Toggle', 'glass-orb-toggle', () => import('./ui/GlassOrbToggleShowcase'), 'GlassOrbToggleShowcase'),
            { ...makeLazy('Glow Charge Slider', 'glow-charge-slider', () => import('./ui/GlowChargeSliderShowcase'), 'GlowChargeSliderShowcase'), isNew: true },
            { ...makeLazy('Day Stretch Slider', 'day-stretch-slider', () => import('./ui/DayStretchSliderShowcase'), 'DayStretchSliderShowcase'), isNew: true },
        ],
    },
    {
        id: 'cursors',
        name: 'Cursors',
        icon: MousePointer2,
        size: 'sm',
        description: 'Custom cursor replacements - trails, lenses, and magnetic effects. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Pill Trail Cursor', 'pill-trail-cursor', () => import('./ui/PillTrailCursorShowcase'), 'PillTrailCursorShowcase'),
            makeLazy('Halftone Dot Cursor', 'halftone-dot-cursor', () => import('./ui/HalftoneDotCursorShowcase'), 'HalftoneDotCursorShowcase'),
        ],
    },
    {
        id: 'navbars',
        name: 'Navbars',
        icon: PanelTop,
        size: 'lg',
        description: 'Floating, sticky, and responsive navigation bars with spring physics. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Pill Expand Navbar', 'pill-expand-navbar', () => import('./ui/PillExpandNavbarShowcase'), 'PillExpandNavbarShowcase'),
            makeLazy('Pixel Dot Navbar', 'pixel-dot-navbar', () => import('./ui/PixelDotNavbarShowcase'), 'PixelDotNavbarShowcase'),
            makeLazy('Dark Mode Mobile Navbar', 'dark-mode-mobile-navbar', () => import('./ui/DarkModeMobileNavbarShowcase'), 'DarkModeMobileNavbarShowcase'),
            makeLazy('Fluid Wave Navbar', 'fluid-wave-navbar', () => import('./ui/FluidWaveNavbarShowcase'), 'FluidWaveNavbarShowcase'),
            makeLazy('Orbiting Planets Navbar', 'orbiting-planets-navbar', () => import('./ui/OrbitingPlanetsNavbarShowcase'), 'OrbitingPlanetsNavbarShowcase'),
            makeLazy('Account Menu', 'account-menu', () => import('./ui/AccountMenuShowcase'), 'AccountMenuShowcase'),
            { ...makeLazy('Glass Action Dock', 'glass-action-dock', () => import('./ui/GlassActionDockShowcase'), 'GlassActionDockShowcase'), isNew: true },
            { ...makeLazy('Skeleton Nav Reveal', 'skeleton-nav-reveal', () => import('./ui/SkeletonNavRevealShowcase'), 'SkeletonNavRevealShowcase'), isNew: true },
            { ...makeLazy('Glass Stretch Nav', 'glass-stretch-nav', () => import('./ui/GlassStretchNavShowcase'), 'GlassStretchNavShowcase'), isNew: true },
            { ...makeLazy('Expanding Nav', 'expanding-nav', () => import('./ui/ExpandingNavShowcase'), 'ExpandingNavShowcase'), isNew: true },
            { ...makeLazy('Share Sheet Toolbar', 'share-sheet-toolbar', () => import('./ui/ShareSheetToolbarShowcase'), 'ShareSheetToolbarShowcase'), isNew: true },
            { ...makeLazy('Frosted Glass Tab Bar', 'frosted-glass-tab-bar', () => import('./ui/FrostedGlassTabBarShowcase'), 'FrostedGlassTabBarShowcase'), isNew: true },
        ],
    },
    {
        id: 'search-bars',
        name: 'Search Bars',
        icon: SearchIcon,
        size: 'sm',
        description: 'Search inputs that animate between states: an animated search demo showing live-typing suggestion states, and a command palette that starts as a 50px pill and expands into a full keyboard-driven list with debounced async results. None of these designs are original - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Animated Search Demo', 'animated-search-demo', () => import('./ui/AnimatedSearchDemo'), 'AnimatedSearchDemo'),
            { ...makeLazy('Command Search', 'command-search', () => import('./ui/CommandSearchShowcase'), 'CommandSearchShowcase'), isNew: true },
        ],
    },
    {
        id: 'sidebars',
        name: 'Sidebars',
        icon: PanelLeft,
        size: 'sm',
        description: 'Floating and docked sidebars with sliding active-state highlights and hover micro-animations. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Flower Sidebar', 'flower-sidebar', () => import('./ui/FlowerSidebarShowcase'), 'FlowerSidebarShowcase'),
        ],
    },
    {
        id: 'cards',
        name: 'Cards',
        icon: CreditCard,
        size: 'md',
        description: 'Layered, interactive, and tactile card components with physical animations. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Arch Card Carousel', 'arch-card-carousel', () => import('./ui/ArchCardCarouselShowcase'), 'ArchCardCarouselShowcase'),
            { ...makeLazy('Gradient Card Carousel', 'gradient-card-carousel', () => import('./ui/GradientCardCarouselShowcase'), 'GradientCardCarouselShowcase'), isNew: true },
            { ...makeLazy('Smooth FAQ Accordion', 'smooth-faq-accordion', () => import('./ui/SmoothFaqAccordionShowcase'), 'SmoothFaqAccordionShowcase'), isNew: true },
            { ...makeLazy('Notification Bell Stack', 'notification-bell-stack', () => import('./ui/NotificationBellStackShowcase'), 'NotificationBellStackShowcase'), isNew: true },
            { ...makeLazy('Task Card', 'task-card', () => import('./ui/TaskCardShowcase'), 'TaskCardShowcase'), isNew: true },
            { ...makeLazy('Todo List', 'todo-list', () => import('./ui/TodoListShowcase'), 'TodoListShowcase'), isNew: true },
            { ...makeLazy('Receipt Printer', 'receipt-printer', () => import('./ui/ReceiptPrinterShowcase'), 'ReceiptPrinterShowcase'), isNew: true },
        ],
    },
    {
        id: 'ai-ui',
        name: 'UI for AI',
        icon: Bot,
        size: 'md',
        description: 'Interactive AI interfaces, Claude-style reasoning streams, thinking indicators, and 3D assistant companions. Not original work - inspired by the goats of the internet, made with love by Palak aka palakonweb (GitHub: palakonweb · X: @palakonweb).',
        components: [
            makeLazy('Marbled Fluid Orb', 'marbled-fluid-orb', () => import('./ui/MarbledFluidOrbShowcase'), 'MarbledFluidOrbShowcase'),
            makeLazy('Particle Dot Orb', 'particle-dot-orb', () => import('./ui/ParticleDotOrbShowcase'), 'ParticleDotOrbShowcase'),
            makeLazy('Fluid Morph Orb', 'fluid-morph-orb', () => import('./ui/FluidMorphOrbShowcase'), 'FluidMorphOrbShowcase'),
            makeLazy('Wireframe Ring Orb', 'wireframe-ring-orb', () => import('./ui/WireframeRingOrbShowcase'), 'WireframeRingOrbShowcase'),
            makeLazy('Particle Morph Orb', 'particle-morph-orb', () => import('./ui/ParticleMorphOrbShowcase'), 'ParticleMorphOrbShowcase'),
            { ...makeLazy('Message Input Bar', 'message-input-bar', () => import('./ui/MessageInputBarShowcase'), 'MessageInputBarShowcase'), isNew: true },
            { ...makeLazy('AI Prompt Status Input', 'ai-prompt-status-input', () => import('./ui/AIPromptStatusInputShowcase'), 'AIPromptStatusInputShowcase'), isNew: true },
            { ...makeLazy('Dither Status', 'dither-status', () => import('./ui/DitherStatusShowcase'), 'DitherStatusShowcase'), isNew: true },
            { ...makeLazy('Pixel Status', 'pixel-status', () => import('./ui/PixelStatusShowcase'), 'PixelStatusShowcase'), isNew: true },
            { ...makeLazy('Noise Status', 'noise-status', () => import('./ui/NoiseStatusShowcase'), 'NoiseStatusShowcase'), isNew: true },
            { ...makeLazy('Cat Status', 'cat-status', () => import('./ui/CatStatusShowcase'), 'CatStatusShowcase'), isNew: true },
        ],
    },
];


export function findComponentBySlug(slug) {
    for (const category of categories) {
        const entry = category.components.find((c) => c.slug === slug || (slug === 'claude-thinking-orb' && c.slug === 'fluid-morph-orb'));
        if (entry) return { category, entry };
    }
    return null;
}
