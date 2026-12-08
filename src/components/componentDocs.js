// Structured, human-facing documentation for the Description drawer: a real
// description, how a viewer interacts with it, and its props (most of these
// registry entries install the showcase file itself as a fixed, self-contained
// demo with no configurable props - `props: []` reflects that honestly rather
// than inventing options that don't exist).
//
// Filled in batches as each component is reviewed; components not yet listed
// here fall back to the older auto-generated prompt text in the drawer.
export const componentDocs = {
  'liquid-cursor-gradient': {
    description: 'A full-bleed hero background of huge, heavily blurred color orbs. One orb follows the cursor with spring physics while two others drift on their own slow loop, giving a soft, premium SaaS-style glow.',
    interaction: 'Move the cursor anywhere over the panel and the tracking orb eases toward it. No click targets - it is a passive background.',
    props: [],
  },
  'ascii-matrix-hover': {
    description: 'A grid of monospace characters that sits dim until the cursor gets close, then randomizes into bright, glowing glyphs inside a soft circular mask that follows the pointer.',
    interaction: 'Move the cursor over the grid to scramble nearby characters and light them up in lilac; moving away lets that patch fade back to its dim base state.',
    props: [],
  },
  'elastic-line-grid': {
    description: 'A canvas grid of straight lines whose intersection points behave like a mesh of springs, physically stretching and snapping back as the cursor drags through them.',
    interaction: 'Move the cursor through the grid to displace nearby points based on your movement speed; release focus and the grid eases back to its resting shape.',
    props: [],
  },
  'spotlight-grid': {
    description: 'A near-black grid of faint lines that stays almost invisible until a soft radial spotlight, centered on the cursor, reveals a brighter version of the grid underneath.',
    interaction: 'Move the cursor over the panel to sweep the spotlight across the grid; the reveal fades out entirely once the cursor leaves the panel.',
    props: [],
  },
  'ripple-grid': {
    description: 'A dense field of small dots rendered on canvas that scale up in a rippling wave as the cursor passes through them, like disturbing the surface of water.',
    interaction: 'Move the cursor across the panel; dots near the pointer path swell and settle back down shortly after, creating a trailing ripple effect.',
    props: [],
  },
  'soft-aurora': {
    description: 'A WebGL fragment-shader background of slow, translucent aurora-like ribbons blending across a dark canvas for an ambient, luxury feel.',
    interaction: 'Fully ambient - the aurora animates continuously with no cursor or click interaction.',
    props: [],
  },
  'plexus-engine': {
    description: 'A field of small particles drifting freely on canvas, with thin lines drawn between any two particles that come within a set distance of each other, forming a shifting constellation network.',
    interaction: 'Ambient by default; particles bounce off the panel edges on their own. No pointer interaction is required to see the effect.',
    props: [],
  },
  'particle-wave': {
    description: 'Thousands of small glowing points arranged in a grid and displaced vertically by a rolling sine function, rendered on canvas to look like an oscillating, ocean-like data surface.',
    interaction: 'Fully ambient - the wave animates continuously on its own with no cursor interaction.',
    props: [],
  },
  'hyperspeed-warp': {
    description: 'A canvas starfield where thousands of points accelerate outward from the center toward the viewer, streaking into motion-blurred lines for a hyperspace-jump effect.',
    interaction: 'Fully ambient - stars continuously spawn near the center and fly outward with no cursor or click interaction.',
    props: [],
  },
  'refracted-beams': {
    description: 'Brand-lilac meteor streaks that fall across a dark canvas, each a bright head trailing a tapered, fading luminous tail.',
    interaction: 'Fully ambient - beams spawn and fall on their own timer with no cursor or click interaction.',
    props: [],
  },
  'pixel-snow-background': {
    description: 'A canvas snowfall simulation where flakes drift downward with wind and can be stirred by the cursor like a realistic air draft.',
    interaction: 'Move the cursor through the falling snow to stir nearby flakes off their path; they settle back into the wind drift shortly after.',
    props: [
      { name: 'color', type: 'string', description: 'CSS color used for every snowflake.' },
      { name: 'density', type: 'number', description: 'Roughly how many flakes are on screen at once.' },
      { name: 'speed', type: 'number', description: 'Base fall speed multiplier.' },
      { name: 'wind', type: 'number', description: 'Strength of the constant horizontal drift applied to flakes.' },
      { name: 'interactive', type: 'boolean', description: 'Whether moving the cursor stirs nearby flakes.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root canvas wrapper.' },
    ],
  },
  'gradient-wave-background': {
    description: 'A WebGL shader background of flowing gradient waves with a bloom pass, built on the same rendering pipeline as Water Caustics but tuned to a bolder, more saturated palette.',
    interaction: 'Fully ambient - the wave animates continuously with no cursor or click interaction.',
    props: [
      { name: 'deepColor', type: 'string', description: 'Color of the darkest base areas.' },
      { name: 'midColor', type: 'string', description: 'Mid-tone color between the base and highlight areas.' },
      { name: 'lineColor', type: 'string', description: 'Color of the bright wave ridge lines.' },
      { name: 'edgeColor', type: 'string', description: 'Color used at the sharpest highlight edges.' },
      { name: 'speed', type: 'number', description: 'Playback speed of the wave animation.' },
      { name: 'scale', type: 'number', description: 'Zoom level of the wave pattern.' },
      { name: 'refract', type: 'number', description: 'Strength of the light-refraction distortion.' },
      { name: 'ripple', type: 'number', description: 'Amplitude of the surface ripple displacement.' },
      { name: 'bloomStrength', type: 'number', description: 'Intensity of the glow applied to bright highlights.' },
      { name: 'threshold', type: 'number', description: 'Brightness level above which the bloom pass kicks in.' },
      { name: 'exposure', type: 'number', description: 'Overall tonemapping exposure of the final image.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root canvas wrapper.' },
      { name: 'style', type: 'React.CSSProperties', description: 'Inline styles merged onto the root canvas wrapper.' },
    ],
  },
  'pixel-cloud-background': {
    description: 'A stylized low-poly sky of drifting pixel clouds over a vertical sky-color gradient, rendered with a chunky pixelated look.',
    interaction: 'Fully ambient - clouds drift across the sky on a loop with no cursor or click interaction.',
    props: [
      { name: 'cloudColor', type: 'string', description: 'Fill color used for every cloud.' },
      { name: 'skyTopColor', type: 'string', description: 'Sky gradient color at the top of the frame.' },
      { name: 'skyBottomColor', type: 'string', description: 'Sky gradient color at the bottom of the frame.' },
      { name: 'speed', type: 'number', description: 'Drift speed of the clouds.' },
      { name: 'count', type: 'number', description: 'Number of clouds rendered at once.' },
      { name: 'pixelSize', type: 'number', description: 'Size of each pixel block, controlling how chunky the render looks.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root canvas wrapper.' },
      { name: 'style', type: 'React.CSSProperties', description: 'Inline styles merged onto the root canvas wrapper.' },
    ],
  },
  'singularity-flare-background': {
    description: 'A WebGL shader background of a glowing accretion-disk-like flare with flowing plasma streaks and sparkle particles, pinched toward a bright core.',
    interaction: 'Fully ambient - the flare animates continuously with no cursor or click interaction.',
    props: [
      { name: 'speed', type: 'number', description: 'Playback speed of the flare animation.' },
      { name: 'pinchX', type: 'number', description: 'Horizontal position (0-1) where the flare pinches toward its core.' },
      { name: 'flareHeight', type: 'number', description: 'Vertical extent of the flare shape.' },
      { name: 'flowIntensity', type: 'number', description: 'Strength of the flowing plasma distortion.' },
      { name: 'sparkleIntensity', type: 'number', description: 'Density/brightness of the sparkle particles.' },
      { name: 'colorBg', type: 'string', description: 'Background color behind the flare.' },
      { name: 'colorCore', type: 'string', description: 'Color of the brightest core.' },
      { name: 'colorCyan', type: 'string', description: 'One of the flare\'s gradient accent colors.' },
      { name: 'colorBlue', type: 'string', description: 'One of the flare\'s gradient accent colors.' },
      { name: 'colorViolet', type: 'string', description: 'One of the flare\'s gradient accent colors.' },
      { name: 'colorMagenta', type: 'string', description: 'One of the flare\'s gradient accent colors.' },
      { name: 'colorBeam', type: 'string', description: 'Color of the streaking plasma beams.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root canvas wrapper.' },
      { name: 'style', type: 'React.CSSProperties', description: 'Inline styles merged onto the root canvas wrapper.' },
    ],
  },
  'googly-eyes-button': {
    description: 'A button with two cartoon eyes that track the cursor around the screen; the eyes go smirky and the label swaps text when clicked.',
    interaction: 'Move the cursor anywhere near the button to make both pupils follow it. Click the button to trigger the smirk expression and swap the label text.',
    props: [],
  },
  'gloss-button': {
    description: 'A rounded pill button with a marbled, iridescent oil-slick surface that drifts slowly on its own, topped with a fixed glossy highlight arc.',
    interaction: 'Ambient by default - the marbled surface keeps drifting continuously; hovering adds a subtle lift.',
    props: [],
  },
  'neumorphic-download-button': {
    description: 'A soft neumorphic circular download button with a progress ring that fills as a simulated download runs, finishing with a checkmark confirmation.',
    interaction: 'Click to start the simulated download; the ring fills in over a few seconds and swaps to a checkmark on completion before resetting.',
    props: [],
  },
  'slide-to-confirm-button': {
    description: 'A dark pill-shaped order button where clicking sends a small truck animation sliding across the track before the label crossfades to a confirmed state.',
    interaction: 'Click the button to play the slide animation once; the label changes to a confirmation message with a checkmark when the truck reaches the end.',
    props: [],
  },
  'chrome-border-button': {
    description: 'A rounded white pill button with a thin rotating conic-gradient ring styled to look like polished chrome, and metallic-gradient text that shimmers left to right on a loop.',
    interaction: 'Ambient by default - the chrome ring and text shimmer keep animating continuously with no interaction required.',
    props: [],
  },
  'book-a-call-button': {
    description: 'A compact avatar-style button that expands its label on hover to invite booking a call, with a distinct pressed/active state.',
    interaction: 'Hover to expand the button and reveal its label; click to trigger the onBook callback.',
    props: [
      { name: 'onBook', type: '() => void', description: 'Called when the button is clicked, after its active-state animation.' },
    ],
  },
  'shimmer-button': {
    description: 'A clean white pill button with a subtle grey border and a narrow light streak that periodically sweeps diagonally across the surface.',
    interaction: 'The shimmer sweeps on a repeating timer by itself; hovering lifts the button slightly and clicking speeds up the next sweep.',
    props: [],
  },
  'kinetic-reel-text': {
    description: 'A centered 3D cylinder text reel that mechanically rotates through a list of words, like a slot-machine drum, cycling on a timer.',
    interaction: 'Cycles automatically on the configured interval; when `onSelect` is wired up, clicking the reel can also be used to trigger a selection.',
    props: [
      { name: 'prefix', type: 'string', description: 'Static text shown before the rotating word.' },
      { name: 'items', type: 'string[]', description: 'Words the reel cycles through, in order.' },
      { name: 'interval', type: 'number', description: 'Milliseconds between automatic word changes.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root wrapper.' },
      { name: 'theme', type: "'dark' | 'light'", description: 'Color scheme for the reel text and drum shading.' },
      { name: 'autoPlay', type: 'boolean', description: 'Whether the reel cycles automatically on its own.' },
      { name: 'onSelect', type: '(item: string) => void', description: 'Called with the newly active word whenever the reel advances.' },
    ],
  },
  'split-text-reveal': {
    description: 'A heading where every character flies in from a random vertical offset with staggered timing and a slight blur, settling into place.',
    interaction: 'Plays automatically once on mount/scroll into view; there is no ongoing pointer interaction.',
    props: [],
  },
  'word-by-word-text': {
    description: 'A paragraph that reveals one word at a time, each fading in and sliding up in sequence for an editorial, premium reading feel.',
    interaction: 'Plays automatically once on mount/scroll into view; there is no ongoing pointer interaction.',
    props: [],
  },
  'character-scramble-text': {
    description: 'A monospace text effect where each character cycles rapidly through random glyphs before settling on its real letter, like a matrix-style decode.',
    interaction: 'Plays automatically on mount; re-triggering (if wired to a button or hover in your usage) restarts the scramble-to-reveal sequence.',
    props: [],
  },

  'dither-status': {
    description: 'An agent status line: a 14x14 ordered-dither canvas glyph next to a label whose text carries a shimmer sweep and animated dots. Twelve states (thinking, searching, reading, streaming, planning, executing, waiting, syncing, indexing, verifying, done, error) each have their own animated shape - orbiting blobs, a spinning globe, text lines being scanned, a signal crest, a route being wired, stacking columns, a breathing square, converging streams, rows sorting, a check mark drawing itself, a finished check, and a glitching X. Two inks only: bright cells for highlights, mid-grey for the lower tones.',
    interaction: 'Passive - it reports state rather than accepting input. Drive it by changing the `state` prop as your own work progresses. `done` and `error` are terminal: the label stops shimmering and the glyph holds still. Respects prefers-reduced-motion by drawing a single static frame.',
    props: [
      { name: 'state', type: 'DitherState', description: 'Which status to show. One of thinking, searching, reading, streaming, planning, executing, waiting, syncing, indexing, verifying, done, error.' },
      { name: 'label', type: 'string', description: 'Overrides the default label text for the state.' },
      { name: 'theme', type: "'dark' | 'light'", description: 'Which ink set to use. Defaults to dark.' },
      { name: 'accent', type: 'string', description: 'Overrides the mid-tone ink. Accepts a CSS color or a var(--token), which is resolved before painting.' },
      { name: 'mode', type: "'bayer' | 'halftone'", description: 'Ordered 4x4 Bayer cells, or quantised halftone dots.' },
      { name: 'iconSize', type: 'number', description: 'Rendered glyph size in px. Defaults to 18.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the root element, e.g. to change font size.' },
    ],
  },
  'pixel-status': {
    description: 'The same twelve status animations rendered as a chunky 8x8 LED matrix: visible gaps between cells, unlit cells left faintly glowing, three brightness steps, and the animation stepped at 10fps for a deliberately retro feel. The label types itself on character by character and ends in a blinking block cursor. State names are machine-flavoured - Booting, Scanning, Parsing, Downloading, Mapping, Running, Idling, Swapping, Sorting, Testing, Cleared, Crashed.',
    interaction: 'Passive. Changing `state` retypes the label from scratch. `cleared` and `crashed` are terminal: the cursor disappears and the matrix freezes. With prefers-reduced-motion the label appears in full immediately and the glyph draws one frame.',
    props: [
      { name: 'state', type: 'PixelState', description: 'One of booting, scanning, parsing, downloading, mapping, running, idling, swapping, sorting, testing, cleared, crashed.' },
      { name: 'label', type: 'string', description: 'Overrides the default label text for the state.' },
      { name: 'theme', type: "'dark' | 'light'", description: 'Which ink set to use. Defaults to dark.' },
      { name: 'accent', type: 'string', description: 'Overrides the mid-brightness ink and the cursor fill.' },
      { name: 'resolution', type: 'number', description: 'Cells per side. Keep it low - 8 is the intended chunky look.' },
      { name: 'iconSize', type: 'number', description: 'Rendered glyph size in px. Defaults to 18.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the root element.' },
    ],
  },
  'noise-status': {
    description: 'The same twelve status animations rendered as film grain: a fine 24x24 field whose thresholds are re-rolled every frame, so the shape boils rather than animating cleanly. The brightest grains print in the highlight ink and the rest in mid-grey. Each label letter flickers on its own timing like a weak signal, trailing an ellipsis. State names are atmospheric - Dreaming, Tuning, Absorbing, Flowing, Charting, Weaving, Breathing, Aligning, Shuffling, Confirming, Settled, Static.',
    interaction: 'Passive. `settled` and `static` are terminal: the label stops flickering and renders solid, though a settled glyph keeps a slow calm grain instead of freezing outright. With prefers-reduced-motion both the grain and the letter flicker stop.',
    props: [
      { name: 'state', type: 'NoiseState', description: 'One of dreaming, tuning, absorbing, flowing, charting, weaving, breathing, aligning, shuffling, confirming, settled, static.' },
      { name: 'label', type: 'string', description: 'Overrides the default label text for the state.' },
      { name: 'theme', type: "'dark' | 'light'", description: 'Which ink set to use. Defaults to dark.' },
      { name: 'accent', type: 'string', description: 'Overrides the mid-tone ink and the trailing ellipsis.' },
      { name: 'iconSize', type: 'number', description: 'Rendered glyph size in px. Defaults to 18.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the root element.' },
    ],
  },

  'command-search': {
    description: 'A 50px search pill that expands into a full command palette. Empty, it offers a "Go to" list; once you type it shows a literal "Search for ..." row, then debounced async project results (with skeleton rows while the request is in flight) and matching tools. The panel animates its own height via a ResizeObserver, and the container animates between a 25px pill radius and a 14px card radius as it opens.',
    interaction: 'Click or focus the pill to expand, or press "/" anywhere on the page to jump into it. Arrow Up/Down move the highlight with wraparound, Enter selects, Escape clears the query and a second Escape closes. Hovering a row moves the highlight to it. Clicking outside closes the panel. Selection is reported through onSelect as a tagged union, so you can tell a free-text search from a project, tool or go-to hit.',
    props: [
      { name: 'gotoItems', type: 'GotoItem[]', description: 'Rows shown when the query is empty.' },
      { name: 'tools', type: 'Tool[]', description: 'Tools to match against; each has a name, category, optional icon and swatch tone.' },
      { name: 'fetchProjects', type: '(query, signal) => Promise<Project[]>', description: 'Async project lookup. Called debounced and with an AbortSignal, so superseded requests are cancelled rather than racing.' },
      { name: 'onSelect', type: '(s: Selection) => void', description: 'Fired on Enter or click with a tagged union: search, goto, tool or project.' },
      { name: 'placeholder', type: 'string', description: 'Input placeholder text.' },
      { name: 'debounceMs', type: 'number', description: 'Delay before fetchProjects runs. Defaults to 250.' },
      { name: 'maxProjects', type: 'number', description: 'Maximum project rows shown. Defaults to 3.' },
      { name: 'maxTools', type: 'number', description: 'Maximum tool rows shown. Defaults to 4.' },
      { name: 'defaultActive', type: 'number', description: 'Which "Go to" row is highlighted when the query is empty.' },
      { name: 'autoFocus', type: 'boolean', description: 'Focus the input on mount.' },
      { name: 'width', type: 'number', description: 'Expanded width in px, capped at 100% of the container. Defaults to 420.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
    ],
  },

  'expanding-nav': {
    description: 'A row of icon-only pills where the active one grows sideways to reveal its label. The width change is a no-overshoot spring driven by Framer\'s layout animation, so neighbouring pills slide aside rather than jumping, and the label crossfades in from a 6px blur and a small offset on a short delay - the pill opens first, the text arrives second. Monochrome: the active pill is marked by its revealed label plus a step up in surface and ink, never by a fill color.',
    interaction: 'Click any pill to make it active; the previously active one collapses back to its icon as the new one expands, both on the same spring so the row never reflows twice. Keyboard focus shows a ring, and each pill reports its state through aria-pressed with an aria-label carrying the full name even while the visible label is collapsed.',
    props: [
      { name: 'items', type: 'NavItem[]', description: 'Pills to render; each has an id, a label and a Lucide icon component.' },
      { name: 'defaultActive', type: 'string', description: 'Which item id starts expanded. Defaults to the second item.' },
      { name: 'onChange', type: '(id: string) => void', description: 'Fired with the new id whenever the active pill changes.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the nav element.' },
    ],
  },

  'pill-hover': {
    description: 'A tall dark glass pill whose entire lighting model animates on hover. Five stacked layers do the work: a glow that sweeps in from the right behind a gradient mask, blurred refraction bands that drift continuously while hovered, a single blurred specular streak that crosses right to left, an SVG turbulence grain on overlay blend, and a two-part rim - a static inner bevel plus a travelling edge light that runs along the border and lands on the right cap. The label carries its own sheen via a duplicated ::after clipped to the text, and the arrow swaps out-for-in rather than just sliding. Monochrome: the original steel-blue specular system is mapped to greys at matched perceptual luminance, so brightness is identical and only the hue is gone.',
    interaction: 'Hover or keyboard-focus the pill and the whole sequence runs: glow sweep, streak, label sheen, rim light, arrow swap, with a 1px lift and a softened outer shadow. On leave everything eases back out to the right. Pressing it drops the lift and scales to 0.98 on a faster 150ms transition. focus-visible gets a real offset outline, and prefers-reduced-motion collapses every transition and cancels every animation.',
    props: [
      { name: 'label', type: 'string', description: 'Button text. Also mirrored into a data-text attribute, which is what the sheen layer paints.' },
      { name: 'onClick', type: '() => void', description: 'Click handler.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the button.' },
    ],
  },

  'cat-badge': {
    description: 'A soft pill status badge with an animated pixel-cat face. The sprite is an 18x14 grid drawn as one flat silhouette with no outline: the eyes, nose and mouth are cut out of it, so the pill colour shows through them and the face always matches its badge. Nineteen status presets (pending, submitted, success, failed, expired, loading, draft, queued, in progress, syncing, in review, approved, live, new, scheduled, paused, warning, rejected, offline) each pair a tone with one of nineteen moods, and the moods really act: the queued cat waits with its eyes up and blinks, the syncing cat has pupils spinning around a ring, the in-review cat wears cut-out reading glasses whose pupils scan across, the offline cat glitches a scanline down its face, the warning cat goes wide-eyed with an exclamation mark. Eleven tones, each with its own light and dark treatment.',
    interaction: 'Passive - set `status` for a preset, or mix `tone`, `mood` and `label` yourself. The face animates at 8fps on an integer-pixel canvas so edges stay crisp at any device pixel ratio, and prefers-reduced-motion renders the pose at t=0 without a loop. Colour is this component\'s one exception to the library\'s monochrome palette, since a status badge is where hue genuinely carries meaning; use tone="gray" where a badge should stay neutral.',
    props: [
      { name: 'status', type: 'CatBadgeStatus', description: 'Preset that sets tone, mood and label in one go. Defaults to pending.' },
      { name: 'tone', type: 'CatTone', description: 'Overrides the preset tone: amber, orange, red, pink, purple, blue, cyan, teal, green, slate or gray.' },
      { name: 'mood', type: 'CatMood', description: 'Overrides the preset expression - 19 available, from watching and sleepy to dizzy, glasses and glitch.' },
      { name: 'label', type: 'string', description: 'Overrides the preset label text.' },
      { name: 'theme', type: "'light' | 'dark'", description: 'Which tone treatment to use: solid tinted fills on light, translucent fills on dark.' },
      { name: 'size', type: "'sm' | 'md' | 'lg'", description: 'Scales font, padding and the sprite together (1x, 1.5x, 2x per sprite pixel).' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the badge.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the badge.' },
    ],
  },
};

export function getComponentDoc(slug) {
  return componentDocs[slug] || null;
}
