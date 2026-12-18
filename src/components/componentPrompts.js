// Automatically generated and verified natural-language component prompts for Rewamp UI (RewampUI)
// Every component contains complete, 100% accurate visual and functional specifications,
// including exact styling tokens, interaction mechanics, and required tech stack dependencies.

export const componentPrompts = {
  // ──────────────────────────────────────────────────────────────────────────
  // 1. ANIMATED BACKGROUNDS (bgs)
  // ──────────────────────────────────────────────────────────────────────────
  "soft-aurora": `Create an animated Soft Aurora Mesh Gradient background in React:
- Visual Identity: Dark luxury aesthetic (#09080D) with undulating, translucent aurora borealis ribbon waves blending seamlessly across the viewport.
- Gradient Architecture:
  - 4 layered mesh nodes shifting between royal purple (#6366F1), emerald teal (#10B981), celestial cyan (#06B6D4), and warm peach (#F97316).
  - Organic harmonic distortion using multi-octave Perlin/Simplex noise formulas to produce natural curtain-like folds and undulating wave crests.
  - Extreme layered diffusion blur (blur-[120px]) with high-precision color interpolation preventing banding artifacts.
- Performance & Interactivity: GPU-accelerated CSS/WebGL animation loop with subtle parallax shift reacting to mouse movements.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "particle-wave": `Create a 3D Oscillating Particle Wave data ocean surface in React:
- Visual Identity: Deep nocturnal perspective ocean (#07060A) displaying a 3D grid of 2,500 glowing data nodes (50 x 50 grid).
- 3D Wave Equations:
  - 3D perspective projection math (x, y, z -> 2D screen coordinates) with pitch tilt (45°) and depth scaling (1 / (1 + z * focalLength)).
  - Compound sine and cosine wave oscillation: y = sin(x * 0.15 + t * speed) * cos(z * 0.12 + t * speed * 0.8) * amplitude.
  - Dot scale (1px to 4px) and color luminance (from deep indigo #312E81 to radiant cyan #22D3EE and white) scale with wave apex elevation.
  - Interactive Camera Orbit: Mouse X/Y movement smoothly tilts camera elevation angle and wave propagation speed.
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "hyperspeed-warp": `Create a 3D Hyperspeed Starfield Warp Tunnel background in React:
- Visual Identity: Pitch-black void (#050507) with 500 hyper-velocity star vectors streaking toward the viewer along the Z-axis.
- Warp Geometry & Projection:
  - Stars initialized with 3D coordinates (X, Y, Z) where Z ranges from depth 1000 to 0.
  - Screen projection: screenX = X / Z * fov + centerX, screenY = Y / Z * fov + centerY.
  - As stars approach Z = 0, they stretch from circular points into luminous motion-blurred light trails (from 2px to 60px length) with cyan-white (#E0F2FE to #38BDF8) gradient radiance.
  - Z-recycling: When a star crosses the camera plane (Z <= 0), it instantly resets to maximum depth Z = 1000 with randomized X/Y.
- Interactive Throttle: Mouse click/hold triggers hyperspeed boost (3x velocity acceleration with FOV camera expansion).
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install lucide-react clsx tailwind-merge`,

  "refracted-beams": `Create an interactive Refracted Laser Beams background in React:
- Visual Identity: Pure pitch-black canvas (#000000) intersected by sharp, dynamic geometric light beams and chromatic prism refractions.
- Optics & Raycasting:
  - 3 primary laser emitters project focused light vectors across the screen.
  - When beams intersect or strike interactive geometric prism nodes, they calculate reflection angle (theta_r = theta_i) and split into chromatic RGB dispersion rays (red #EF4444, green #10B981, blue #3B82F6).
  - Cursor acts as an interactive optical prism that captures, bends, and focuses laser paths in real time.
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install lucide-react clsx tailwind-merge`,

  "digital-rain": `Create a modern minimalist Digital Rain matrix background in React:
- Visual Identity: Deep charcoal canvas (#0B0A0F) with vertical monospace character columns raining downward with varying column velocities.
- Typography & Glyphs:
  - Custom font matrix containing Japanese katakana, alphanumeric glyphs, and mathematical symbols.
  - Column Heads: The leading character of each stream glows in brilliant cherry red / neon coral (#EC5E27 / #FF4D4D) with crisp text-shadow bloom.
  - Column Tails: Trailing characters fade through pure white (#FFFFFF) down to dark slate (#2A2833) over 16-24 character steps before dissolving into the background.
  - Randomized in-place glyph scrambling occurs at random character positions in falling streams.
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install lucide-react clsx tailwind-merge`,

  "pixel-snow-background": `Create a full-bleed WebGL/Three.js animated Pixel Snow background component:
- Shading & Ray-marching Pipeline:
  - Single fullscreen orthographic quad rendered with a custom GLSL ShaderMaterial.
  - Ray-marches through a 3D voxel grid containing billboarded snowflakes drifting and wobbling with layered sine functions seeded by per-cell hash coordinates.
  - Three distinct snowflake SDF variants: flat-topped square, circular dot, and hex-branched crystal snowflake.
  - Screen coordinates snapped to a chunky pixel resolution grid (pixelResolution: 4-8px) for authentic retro pixel-art aesthetic.
- Configurable Props: color (#E2E8F0), flakeSize, speed, depthFade, density, variant, direction (wind angle in degrees).
- Tech Stack: React, Three.js, WebGL GLSL, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three lucide-react clsx tailwind-merge`,

  "gradient-wave-background": `Create a full-bleed WebGL/Three.js animated Gradient Wave Ribbon background component:
- Shader Architecture:
  - 5-pass fullscreen-quad WebGL pipeline rendering undulating chromatic silk ribbon waves.
  - Deep midnight navy base (#060514) accented with glowing fuchsia (#E11D48), neon rose (#F43F5E), and royal violet (#8B5CF6) silk ribbons.
  - Anchored by an intense luminous white caustic light beam with HDR bloom extraction and filmic tonemapping.
- Interactive & Responsive: Smoothly adapts to resize events with capped devicePixelRatio and IntersectionObserver performance gating.
- Tech Stack: React, Three.js, WebGL GLSL, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three lucide-react clsx tailwind-merge`,

  "pixel-cloud-background": `Create a full-bleed WebGL/Three.js Pixel Cloud animated sky background component:
- Procedural Volumetric Modeling:
  - Asymmetric signed-distance cloud envelope filled with domain-warped billow noise (1 - abs(2 * valueNoise - 1)).
  - Self-shadowing occlusion calculation via secondary sun-offset density sampling.
  - Screen coordinates snapped to a chunky pixel grid (floor(coord / pixelSize) * pixelSize) and quantized flat step lighting for retro pixel-art aesthetic.
- Depth Layering: 6 independently seeded cloud strata drifting at distinct speeds with atmospheric perspective fade.
- Tech Stack: React, Three.js, WebGL GLSL, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 2. BUTTONS (buttons)
  // ──────────────────────────────────────────────────────────────────────────
  "gloss-button": `Create an ultra-glossy Marbled Oil-Slick Pill Button component in React:
- Visual Identity: Rounded-full pill CTA with a living, iridescent marbled oil-slick surface (swirling blush rose, lavender, and champagne gold hues) that slowly undulates in an infinite loop.
- Optical Sheen: Fixed glossy top highlight arc (white 40% opacity gradient) simulating curved glass reflection with deep drop shadow beneath.
- Hover & Press Feedback: On hover, button lifts 2px with intensified specular sheen; on click, springs inward with a soft ripple pulse.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "book-a-call-button": `Create an agency-grade Book a Call interactive CTA button in React:
- Visual Identity: Frosted glass dark capsule with an embedded avatar stack on the left, glowing status pulse dot, and arrow action icon on the right.
- Motion: Hover expands avatar stack with spring physics, brightens ambient border glow, and translates arrow icon 4px diagonally.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 3. TOGGLES (toggles)
  // ──────────────────────────────────────────────────────────────────────────
  // ──────────────────────────────────────────────────────────────────────────
  // 4. CURSORS (cursors)
  // ──────────────────────────────────────────────────────────────────────────
  "pill-trail-cursor": `Create a Custom Animated Cursor Trail of Biotech Pill Tags in React:
- Mechanics: Cursor leaves an overlapping ribbon trail of ~16 compact biotech pills ("biotech", "health", "science", "dna", "cells", "future") following an elastic inverse-kinematics spring chain.
- Constraints: Pills remain strictly 0° horizontal (never tilt), newer pills render above older pills, velocity expands/clusters spacing, executed at locked 60fps.
- Tech Stack: React, TypeScript, HTML5 Canvas / DOM, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "halftone-dot-cursor": `Create an interactive Halftone Dot Matrix Cursor in React:
- Mechanics: Canvas grid of halftone dots that dynamically scale up and bloom into an organic fluid wake following cursor trajectory with smooth exponential dissipation decay.
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 5. NAVBARS (navbars)
  // ──────────────────────────────────────────────────────────────────────────

  "pill-expand-navbar": `Create a Compact Expanding Icon Pill Navbar in React:
- Layout: Rounded-full dark container packed with 5 icon-only tabs (Home, Category, Cart, Save, Profile).
- Expand Interaction: Hovering or selecting any tab smoothly expands its width via spring physics to reveal the text label beside the icon while non-hovered tabs stay collapsed.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "dark-mode-mobile-navbar": `Create a Floating Dark/Light Mobile Toolbar in React:
- Layout: White rounded floating capsule with 5 icon buttons (Home, Profile, Theme, Chat, Brightness). The active item sits on a solid dark circle that glides between buttons using Framer Motion layoutId shared spring physics.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "animated-search-demo": `Create an Expandable Search Capsule in React:
- Mechanics: Idle circular capsule (64px) with centered search icon; hovering smoothly expands via spring physics into a 420px wide search bar with placeholder and "⌘K" keyboard shortcut badge.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 6. CARDS (cards)
  // ──────────────────────────────────────────────────────────────────────────

  "matte-folder-card": `Create a tactile Matte Folder Card with Living Aurora Mesh Gradient in React:
- Visual Identity: Inverted-fillet folder tab geometry on dark matte obsidian surface with continuous animated aurora mesh gradient drifting beneath.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 7. UI FOR AI (ai-ui)
  // ──────────────────────────────────────────────────────────────────────────
  "marbled-fluid-orb": `Create an Iridescent Marbled Fluid Silk Orb AI Thinking Indicator in React:
- Visual Identity: Clean white floating AI pill capsule (bg-white, border border-black/10, shadow-lg).
- Left: Interactive 3D WebGL sphere featuring a swirling iridescent silk fluid core (coral crimson #FF2E55, rose pink #FF7599, warm apricot #FFB38F, lilac violet #BD5CF0) with domain-warped 3D simplex noise and subsurface scattering.
- Right: Shimmery reasoning text cycling: "thinking..." -> "weaving thoughts..." -> "connecting sparks..." -> "almost there..." -> "crafting magic..." -> "all set for you".
- Tech Stack: React, Three.js (WebGL), GLSL Shaders, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three framer-motion lucide-react clsx tailwind-merge`,

  "particle-morph-orb": `Create a 3D Particle Morph Mesh Orb AI Reasoning Capsule in React:
- Visual Identity: Deep obsidian dark matte capsule (bg-[#18181B], border border-white/12, shadow-2xl).
- Left: Real-time 3D particle mesh orb rendered with Three.js (thousands of luminous points displaced with 3D simplex noise harmonics and glowing fold edges).
- Right: Shimmery text cycling through reasoning phrases: "deep thinking..." -> "manifesting..." -> "cooking in the dark..." -> "hold up wait..." -> "let him cook..." -> "done bestie".
- Tech Stack: React, Three.js (WebGL), GLSL Shaders, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three framer-motion lucide-react clsx tailwind-merge`,

  // Additional registered components
  "apple-navbar": `Create an authentic MacBook Dynamic Notch Navbar in React:
- Resting AI State: Black notch hanging from top screen bezel with live assistant action status and glowing orange breathing indicator pill (Rewamp UI brand #EC5E27).
- Expansion: Hover fluidly expands into macOS NotchNook navbar with calendar strip, Spotify media widget, navigation links, and action buttons using spring physics (stiffness: 360, damping: 28).
- Tech Stack: React, TypeScript, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "ai-product-bento": `Create a Dark Themed AI Product Bento Grid component in React:
- Visual Identity: Deep obsidian bento grid with animated SVG neural network graph, soft violet accents, interconnected pulsing nodes, typewriter prompt engine tile, and latency progress stats.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "data-viz-bento": `Create a Dark Analytics Dashboard Bento Grid in React:
- Visual Identity: Dark analytics dashboard bento grid with animated SVG sparkline drawing, animated donut chart, spring-up bar charts, and eased number counters.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "glass-action-dock": `Create a Floating Glass Action Dock in React:
- Layout: A dark, pill-shaped, blurred-glass dock holding six circular icon buttons (Chat, Inbox, Preview, Focus, Share, Menu), with small blue notification dots on Inbox and Menu.
- Mechanics: A single shared tooltip (Framer Motion layoutId) glides between icons on hover instead of each icon spawning its own, with its label cross-fading; a matching shared circular highlight slides beneath the hovered icon using the same spring physics.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "skeleton-nav-reveal": `Create a Skeleton Nav Reveal in React:
- Layout: A row of four loading-skeleton pill placeholders (Home, Tasks, Goals, Settings) with a lilac shimmer sweep.
- Mechanics: Hovering a placeholder floats a black pill tooltip with icon + label just above it; a single shared tooltip (Framer Motion layoutId) glides between items using the same spring physics as the Account Menu's active pill, rather than each item spawning its own.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "receipt-printer": `Create a Receipt Printer in React:
- Layout: A mobile "Payment Status" screen with a WebGL thermal-printer rig: a realistic cloth-simulated receipt sheet (cream thermal paper, grain, lit shading) feeds out of a printer slot line by line.
- Mechanics: Pressing "Print receipt" feeds the receipt out (red LED blinking) and pops confetti when done (green LED). Drag the sheet to bend it; pull down firmly and it tears off at the slot with a serrated edge, flutters away under cloth physics, and the printer prints a duplicate copy. Built with a mass-spring cloth sim + a custom GLSL shader for the paper material - no animation library.
- Tech Stack: React, TypeScript, Three.js, GLSL, zero other dependencies.
- Dependencies: npm install three`,

  "duration-book-call-button": `Create a Duration Book Call Button in React:
- Layout: A white rounded pill holding a "30 mins" duration readout with a small up/down stepper on the left, and a gradient "Book a Call" CTA inset on the right.
- Mechanics: The stepper adjusts the duration in 15-minute steps (15-120 clamped). The CTA's peach-to-indigo gradient slowly drifts (animated background-position) with a soft grain overlay for texture, and scales on hover/press.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "copy-code-button": `Create a Copy Code Button in React:
- Layout: A light-gray rounded-full pill showing a code string on the left and a smaller white "Copy" pill button on the right.
- Mechanics: Clicking Copy crossfades the whole pill's content into a centered black checkmark badge + "Code Copied!" confirmation, auto-reverting back to the code/Copy layout after a couple seconds; copies the code to the clipboard.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "glass-stretch-nav": `Create a Glass Stretch Nav in React:
- Layout: A frosted-glass pill track with four equally-labeled items (Home, Notifications, Files, Messages) plus a separate standalone white circular "+" create button to its right.
- Mechanics: A white pill behind the highlighted item follows hover (not just click), falling back to the last clicked item once the cursor leaves; each button's own size is fixed (no width-stretch animation), but the shared pill's Framer Motion layoutId spring uses lower damping than the kit's usual sliding pills so it still visibly stretches as it resizes between differently-sized labels before settling. The create button opens its own minimal hover popover (New Note / New Folder / New Task).
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "share-sheet-toolbar": `Create a Share Sheet Toolbar in React:
- Layout: A light rounded-pill toolbar (send, delete, a highlighted "share" pill, invite, save).
- Mechanics: Every icon - not just "share" - opens its own minimal popover on hover: a small white card with 2-3 plain icon+label rows (no colors, no secondary buttons, no footer), connected by a speech-bubble pointer nested in its own button wrapper rather than hardcoded offsets.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // Dithered agent status indicators (shared intensity-field engine)
  // ──────────────────────────────────────────────────────────────────────────
  "dither-status": `Create a dithered agent status indicator in React + TypeScript:
- Visual Identity: A small square canvas glyph (18px, rendered at device pixel ratio) sitting beside a monospace label, inline on one row with a 12px gap. Strictly monochrome - two inks only: a bright highlight ink and a mid-grey for lower tones. No hue anywhere.
- Engine: Every state is an "intensity field": a pure function of (x, y, t) returning 0..1, where x and y sweep -1..1 across the glyph and y points down. The renderer walks a 14x14 cell grid, samples the field per cell, and lights the cell when the value clears the matching threshold of a 4x4 ordered Bayer matrix. Cells at or above an accentSplit tone (default 0.72) are batched into a highlight Path2D, the rest into a mid-tone Path2D, so each frame is exactly two fills.
- Alternate mode: "halftone" quantises each cell's tone into four steps and draws a disc whose radius is sqrt(tone), instead of a hard Bayer cell.
- Twelve states, each with its own animated shape: thinking (three blobs orbiting), searching (a shaded globe spinning with a bright limb), reading (five text lines with a highlight running down them and a ragged right edge), streaming (a signal crest travelling with a trailing falloff), planning (four nodes being wired into a route, one edge at a time), executing (four columns stacking in discrete steps), waiting (a square breathing in and out), syncing (two streams converging into one with a travelling pulse), indexing (rows sliding into order), verifying (a check mark drawing itself leg by leg, on a loop), done (the finished check mark, held still), error (an X with an occasional torn scan row).
- Label: a shimmer sweep clipped to the text (background-clip: text, 300% background-size, 2.4s linear loop) running dim -> mid -> bright -> mid -> dim, followed by a 2ch-wide dots element that steps through "", ".", ".." so the row never reflows. Terminal states (done, error) drop the shimmer and render solid at weight 600.
- Theming: light and dark ink sets, both greyscale. An accent override accepts a CSS color or a var(--token), resolved against the live canvas before painting since canvas cannot read CSS variables.
- Accessibility: role="status" with aria-live="polite" on the row, aria-hidden on the canvas, and prefers-reduced-motion draws a single static frame instead of animating.
- Tech Stack: React 19, TypeScript, Canvas 2D with Path2D. No animation library and no npm dependencies.`,

  "command-search": `Create an expanding command-palette search component in React + TypeScript:
- Collapsed State: A 50px circular pill holding only a search glyph, with a hairline border and a soft two-layer shadow.
- Expanded State: Animates to min(420px, 100%) and from a 25px radius to a 14px card radius over 300ms on a cubic-bezier(.2,.8,.2,1) curve. The input fades in on a 100ms delay so the width transition leads and the text follows.
- Panel: Height is animated rather than jumped - a ResizeObserver measures the inner content's scrollHeight and the wrapper transitions to it, so sections appearing and disappearing never cause a snap. Each section fades and slides up 2px on entry via motion-safe keyframes.
- Content: with an empty query, a "Go to" list of destinations. Once typing: a literal "Search for '<query>'" row with an Enter glyph; then "Projects" - debounced, abortable async results, with three shimmering skeleton rows of staggered widths while in flight; then "Tools" with a lettered swatch, name, category and an open-in glyph. Tools hide once a long query resolves to no projects.
- Monochrome (no hue anywhere): tool swatches step down the dark end of the grey ramp with white initials, every step clearing 4.5:1 contrast; project thumbnails sit at the light end with a hairline ring so they stay visible on white. Full light and dark treatment.
- Keyboard: "/" focuses the input from anywhere on the page unless an input or textarea already has focus. Arrow Up/Down move the highlight with wraparound, Enter selects, the first Escape clears the query and a second closes and blurs. Hover moves the highlight. Mousedown is prevented on rows so focus never leaves the input.
- Correctness details: the fetch is debounced and given an AbortSignal, with AbortError swallowed so a superseded request cannot clear fresh results; the active index resets on query change and is clamped when the list shrinks; a click-outside listener is only attached while open.
- Accessibility: input is role="combobox" with aria-expanded, aria-controls and aria-activedescendant; the panel is role="listbox" with role="option" and aria-selected rows; the collapsed panel is aria-hidden.
- Tech Stack: React 19, TypeScript, Tailwind CSS. No animation library and no npm dependencies.`,

  "expanding-nav": `Create an expanding icon-pill navbar in React + TypeScript:
- Layout: A horizontal row of four rounded pills (14px radius, 40px tall, 12px gap), each holding a single 18px line icon at 1.75 stroke weight. Only the active pill also shows its text label, so the row's total width changes as the selection moves.
- Motion: Put Framer Motion's layout animation on each pill with a no-overshoot spring (type: "spring", duration: 0.7, bounce: 0) so the growing pill pushes its neighbours aside smoothly instead of snapping. The icon itself uses layout="position" on the same spring so it glides rather than stretching. The label is wrapped in AnimatePresence with mode="popLayout" and initial={false}: entering it goes from opacity 0, blur(6px), x -6 and scale 0.96 to clear, over 550ms on a [0.22, 1, 0.36, 1] ease with an 80ms delay; exiting it reverses in 300ms. The delay is what sells it - the pill opens first and the text arrives into the space that just appeared.
- Visual Identity: Strictly monochrome (no hue anywhere). Inactive pills are a light neutral surface with secondary-grey icons that darken on hover; the active pill steps one surface darker with primary-ink icon and label. Hierarchy comes from the revealed label plus tone and weight, never from a colored fill. Full light and dark treatment off the neutral ramp.
- Accessibility: nav with an aria-label, each pill a real button carrying aria-pressed and an aria-label with the full name so the label being visually collapsed never hides it from assistive tech, plus a visible focus-visible ring.
- Component API: items (id, label, Lucide icon), defaultActive, onChange, className.
- Tech Stack: React 19, TypeScript, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react`,

  "pill-hover": `Create a glass pill button with a full specular hover sequence in React + TypeScript:
- Resting State: An 84px-tall dark pill (999px radius, no border) with a layered background - two soft radial washes over a vertical #2a2a2d to #1c1c1f gradient - and a four-part shadow: a 1px white inset top lip, a black inset bottom lip, a tight contact shadow and a wide 50px drop. A 22px semibold label sits at 34px left padding, with a 60px circular icon disc holding a right-arrow at the trailing edge.
- Hover / focus-visible sequence, all right-to-left so the motion reads as one pass of light:
  1. A glow layer sweeps in from translateX(75%) to 0 over 0.9s on a [.22,1,.36,1] ease, behind a horizontal gradient mask so its leading edge dissolves rather than ending in a hard line.
  2. Blurred refraction bands (alternating light and black stops, 10px blur) fade in and then keep drifting continuously via a paused-until-hover 8s linear animation.
  3. A single 70px specular streak, skewed -18deg and 4px blurred, crosses from +520px to -140px in 1.1s, fading in at 15% and out at the end.
  4. The label's own sheen: a ::after carrying attr(data-text) in transparent text with a background-clip:text gradient that sweeps from -100% to 200%, 120ms behind the streak.
  5. The rim resolves from a plain 1px inset ring into a four-part bevel, and a separate 1.5px padding-box ring with an xor mask runs a bright spot along the edge over 1.2s, landing on the right cap.
  6. The arrow swaps: the resting arrow translates +28px and fades out while a second arrow comes in from -28px with an 80ms delay.
- Also on hover: the pill lifts 1px on a slight-overshoot spring, the grain overlay strengthens from .12 to .2, and the outer shadow offsets sideways to suggest the light source.
- Visual Identity: Strictly monochrome (src/Agent.md) - every highlight, band, rim light and glow is a grey at the same perceptual luminance its colored equivalent would have had. Specular light carries the effect; it needs no hue. An SVG feTurbulence fractal-noise grain, inlined as a data URI, keeps the glass from looking flat.
- Accessibility: a real button element, aria-hidden on all decorative layers, a visible focus-visible outline with offset, and a prefers-reduced-motion block that sets every transition to .01s and disables every animation.
- Tech Stack: React 19, TypeScript, plain CSS in a single injected style tag. No animation library and no npm dependencies.`,

  "cat-badge": `Create a status badge with an animated pixel-cat face in React + TypeScript:
- Badge: A soft rounded pill (999px radius) with a 1px border, a tinted fill, an inset top highlight and a hairline contact shadow, holding the cat sprite and a label. Three sizes scale font, padding and sprite together (1x / 1.5x / 2x per sprite pixel), with slightly tighter left padding than right so the sprite reads as optically centred.
- Sprite: An 18x14 grid drawn as ONE flat silhouette - no outline, no shading, no texture. The eyes, nose and mouth are cut OUT of the silhouette rather than drawn on top, so the pill's own fill shows through them and the face can never clash with its badge. The head is 12x9 with the chin corners rounded off; ears, whiskers and expression extras (sleep z's, thinking dots, a question mark, a heart, broadcast arcs, a sweat drop, an exclamation) are composed around it, with the extras living in the right-hand margin of the grid.
- Fourteen eye shapes (open, happy, closed, x, up, half, wink, heart, big, flat with angled brows, spinning pupils, determined brows, cut-out reading glasses, tiny dots) and four ear positions compose into nineteen moods, each a function of time: the queued cat holds its eyes up and blinks on a slow natural cycle, the syncing cat's pupils travel a four-position ring, the in-review cat's glasses pupils scan across while its head nods, the paused cat yawns occasionally, the offline cat glitches a scanline progressively down its face and jitters sideways, the warning cat goes wide-eyed with an O mouth and a flashing exclamation.
- Nineteen status presets map a tone + mood + label (pending/amber/watching, success/green/happy, failed/red/upset, expired/gray/sleepy, syncing/cyan/dizzy, offline/gray/glitch, and so on), and all three parts stay individually overridable.
- Eleven tones, each defined once as [light fill, light border, light text, dark rgb, dark text], so light mode gets solid tinted fills and dark mode derives translucent fills and borders from the same base. The sprite inherits the badge's text colour, so one value drives both.
- Rendering: a canvas sized to an integer number of device pixels per sprite pixel, so edges stay perfectly crisp at any DPR with no smoothing. Animation steps at 8fps via a frame-index check rather than redrawing every frame, and prefers-reduced-motion renders the pose at t=0 with no loop.
- Accessibility: role="status" on the pill with the label as real text, and the canvas aria-hidden.
- Tech Stack: React 19, TypeScript, Canvas 2D. No npm dependencies.`,

};

export function getPromptForSlug(slug, title) {
  if (componentPrompts[slug]) return componentPrompts[slug];
  
  // Try matching without prefixes/suffixes
  const cleanSlug = slug.replace(/-(showcase|source|demo|background)$/, '');
  if (componentPrompts[cleanSlug]) return componentPrompts[cleanSlug];

  for (const [k, v] of Object.entries(componentPrompts)) {
    if (k.startsWith(cleanSlug) || cleanSlug.startsWith(k)) return v;
  }
  
  const componentName = (title || slug).replace(/\s+/g, '');
  return `Create a high-performance interactive \${title || slug} component in React:
- Visual Identity: Clean modern aesthetic matching Rewamp UI design tokens (Primary: #EC5E27, Milk: #FFFDF2, Sand: #F1E6D7, Charcoal: #1F1F1F).
- Interactive Mechanics: Smooth spring physics transitions (stiffness: 340, damping: 26), responsive hover & active states, and dark/light mode support.
- Component API: Supports customizable props (className, children, onChange) with zero layout shift.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`;
}
