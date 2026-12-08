// Automatically generated and verified natural-language component prompts for Rewamp UI (RewampUI)
// Every component contains complete, 100% accurate visual and functional specifications,
// including exact styling tokens, interaction mechanics, and required tech stack dependencies.

export const componentPrompts = {
  // ──────────────────────────────────────────────────────────────────────────
  // 1. ANIMATED BACKGROUNDS (bgs)
  // ──────────────────────────────────────────────────────────────────────────
  "ascii-matrix-hover": `Create an interactive ASCII Matrix Character Stream background component in React:
- Visual Identity: Deep obsidian black canvas (#0D0C10 or #000000) filled with a dense orthogonal matrix grid of monospace typography characters ("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789@#$%&*+<>[]{}").
- Baseline State: Characters render at 24px grid spacing with faint low-opacity slate (#333333 / 15% opacity), maintaining subtle ambient matrix density.
- Proximity Hover Interaction:
  - Tracks cursor position in real-time with Framer Motion spring physics (stiffness: 60, damping: 20).
  - A 250px radial spotlight mask (using CSS mask-image: radial-gradient) illuminates characters near the cursor.
  - Characters inside the cursor cone undergo rapid randomized character mutation (cycling at 60fps) and illuminate in brilliant neon mint / cyan (#4ECCA3 / #00F2FE) with vivid text-shadow bloom.
  - As the cursor leaves, characters smoothly stabilize back to their idle glyphs with exponential decay.
- Responsive canvas/grid sizing: Dynamically recalculates columns and rows on viewport resize with debounced window listeners.
- Overlay & Demo Shell: Includes centered hero title with Rewamp UI badge, high-contrast typography, and live demo content toggle switch.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "elastic-line-grid": `Create an interactive Elastic Line Grid Canvas background in React:
- Visual Identity: Dark minimalist grid system (#0D0C10) composed of intersecting horizontal and vertical vector grid lines (50px cell pitch) drawn in translucent silver-slate (#2A2734).
- Elastic Physics Simulation:
  - Line vertices act as physical elastic spring nodes with mass, damping (0.85), and stiffness tension (0.08).
  - Cursor pointer drag or hover physically displaces the nearest grid lines with an influence radius of 120px, stretching and bowing them along the mouse trajectory vector.
  - On cursor release or departure, displaced lines snap back and oscillate with harmonic damped harmonic vibration before settling to static rest.
  - Line stroke color and opacity dynamically brighten from faint mist to luminous neon orange (#EC5E27) proportionally to elongation strain.
- Performance: Native HTML5 Canvas 2D rendering loop with requestAnimationFrame, offscreen delta calculations, and zero React DOM re-renders during active drag.
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install lucide-react clsx tailwind-merge`,

  "spotlight-grid": `Create an ultra-premium dark mode Spotlight Grid Background component in React:
- Visual Identity: Pitch-black container (#0A090D) overlaying a subtle geometric dot/line grid (40px square grid in #1E1B26 with 1px border stroke).
- Dynamic Cursor Spotlight:
  - Mouse coordinates tracked via Framer Motion useMotionValue with spring smoothing (stiffness: 300, damping: 30).
  - Two-stage radial gradient illumination mask created via useMotionTemplate:
    1. Intense inner core: 180px radial cone illuminating grid lines with radiant warm amber (#F59E0B) and brand orange (#EC5E27).
    2. Atmospheric outer halo: 450px soft ambient falloff fading seamlessly to 0% opacity into the dark background.
  - Subtle tactile grain noise overlay (mix-blend-mode: overlay, opacity: 0.04) across the entire surface.
- Smooth idle resting state: When mouse exits viewport, spotlight eases to the center of the canvas at 50% luminosity.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "liquid-cursor-gradient": `Create an ethereal Liquid Cursor Gradient ambient background in React:
- Visual Identity: Deep nocturnal indigo-slate backdrop (#0B0A10) layered with 4 massive, overlapping organic fluid gradient blobs.
- Color Symphony: Curated palette consisting of electric violet (#7C3AED), luminous neon peach (#FB923C), deep coral rose (#F43F5E), and cool cyan (#06B6D4).
- Multi-Layer Motion & Physics:
  - Background Blobs: 3 large background blobs (400px-600px diameter) float autonomously along smooth Lissajous curve paths using CSS keyframe oscillations (18s-25s durations).
  - Cursor Interactive Stalker: A dedicated primary gradient orb (350px diameter) follows cursor coordinates using Framer Motion springs (stiffness: 120, damping: 24, mass: 0.8).
  - Extreme Gaussian Depth Blur: Backdrop filter blur (backdrop-blur-[100px] to blur-[140px]) transforms sharp circles into voluptuous, interconnected chromatic silk metaballs.
  - Surface Frosted Card: Centered translucent frosted glass container (bg-white/5, backdrop-blur-xl, border border-white/10, rounded-3xl) floating above the fluid layer.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "ripple-grid": `Create a high-performance Ripple Grid Canvas background in React:
- Visual Identity: Minimalist dark matrix grid (#0D0C10) composed of a uniform 2D array of circular dot nodes (spaced 28px apart, baseline dot radius: 1.5px, color: #4B4658).
- Wave Propagation Dynamics:
  - On mouse move or click, an impulse wave emits outward from the cursor origin with propagation velocity (v = 320px/s) and exponential distance decay.
  - Wave peaks modulate both dot scale (enlarging up to 4.5px) and opacity (brightening to pure white #FFFDF2 and brand orange #EC5E27).
  - Constructive interference: Multiple concurrent wave pulses combine harmonically across intersecting wavefronts.
- Rendering Pipeline: HTML5 Canvas 2D context optimized with pre-allocated Float32Array buffers for wave centers, amplitudes, and phases, executing at a locked 60fps with zero garbage collection allocations.
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install lucide-react clsx tailwind-merge`,

  "soft-aurora": `Create an animated Soft Aurora Mesh Gradient background in React:
- Visual Identity: Dark luxury aesthetic (#09080D) with undulating, translucent aurora borealis ribbon waves blending seamlessly across the viewport.
- Gradient Architecture:
  - 4 layered mesh nodes shifting between royal purple (#6366F1), emerald teal (#10B981), celestial cyan (#06B6D4), and warm peach (#F97316).
  - Organic harmonic distortion using multi-octave Perlin/Simplex noise formulas to produce natural curtain-like folds and undulating wave crests.
  - Extreme layered diffusion blur (blur-[120px]) with high-precision color interpolation preventing banding artifacts.
- Performance & Interactivity: GPU-accelerated CSS/WebGL animation loop with subtle parallax shift reacting to mouse movements.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "plexus-engine": `Create an interactive Plexus Constellation Engine background in React:
- Visual Identity: Dark spatial canvas (#0B0A10) populated with 80-120 floating celestial nodes (radii: 2px to 3.5px, color: #E0E7FF).
- Autonomous Particle Dynamics:
  - Particles drift autonomously with 2D velocity vectors (vx, vy), softly bouncing off viewport boundaries with velocity preservation.
  - Dynamic Proximity Connections:
    - Distance between all node pairs calculated every frame.
    - When distance d < 120px, an anti-aliased connecting line is drawn with opacity proportional to (1 - d / 120).
    - When distance d < 60px, connecting lines glow with brand lilac-orange accent.
  - Interactive Cursor Gravity: Cursor exerts a magnetic attract/repel force within a 180px radius, with particles springing toward the pointer and forming dense constellation hubs.
- High Performance: Native Canvas 2D implementation with spatial hash grid partitioning for O(N log N) distance checks.
- Tech Stack: React, HTML5 Canvas 2D, Tailwind CSS, Lucide Icons.
- Dependencies: npm install lucide-react clsx tailwind-merge`,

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
  "googly-eyes-button": `Create an interactive Googly Eyes Button component in React:
- Visual Identity: Dark charcoal rounded-full pill button (bg-[#1E1C24], border border-white/10, shadow-xl) reading "Look Around".
- Googly Eyes Mechanics:
  - Contains two white circular eyeball discs (22px diameter) with dark iris pupils (8px diameter).
  - Pupils track the real-time global cursor position using trigonometric angle calculation: theta = atan2(mouseY - eyeCenterY, mouseX - eyeCenterX).
  - Pupil distance clamped inside the eyeball socket with elastic spring physics (stiffness: 300, damping: 20).
  - On button hover: Eyeballs widen and pupils bounce playfully with micro-vibrations.
  - On button press: Eyes squish vertically (scaleY: 0.7, scaleX: 1.15) with tactile click audio/visual confirmation.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "gloss-button": `Create an ultra-glossy Marbled Oil-Slick Pill Button component in React:
- Visual Identity: Rounded-full pill CTA with a living, iridescent marbled oil-slick surface (swirling blush rose, lavender, and champagne gold hues) that slowly undulates in an infinite loop.
- Optical Sheen: Fixed glossy top highlight arc (white 40% opacity gradient) simulating curved glass reflection with deep drop shadow beneath.
- Hover & Press Feedback: On hover, button lifts 2px with intensified specular sheen; on click, springs inward with a soft ripple pulse.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "neumorphic-download-button": `Create a 3-State Neumorphic Download Button component in React:
- Visual Identity: Soft raised light-gray tactile surface (#E5E7EB) with dual extruded neumorphic drop shadows.
- 3 Interactive States:
  1. Idle State: Circular disc with cloud-download icon on the left, reading "Download".
  2. Downloading State (on click): Amber progress ring sweeps clockwise around the disc over ~2s while the icon shifts to amber and label reads "Downloading...".
  3. Downloaded State (completion): Progress ring completes, disc displays a bright emerald checkmark, and label crossfades to "Downloaded". Resets after 2s.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "slide-to-confirm-button": `Create an animated Slide to Confirm Order Button component in React:
- Visual Identity: Deep navy/charcoal rounded pill track reading "Complete Order".
- Interactive Sequence: On click, label fades out; a tan package icon appears on the left; a white cargo-trailer truck slides from left to right across the track leaving a dashed road line trail and headlight beams; track settles and label crossfades to "Order Placed" with an animated green check.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "chrome-border-button": `Create a Polished Chrome Border Pill Button component in React:
- Visual Identity: Crisp white rounded-full pill button wrapped in a rotating true-chrome metallic border ring (conic gradient in shades of silver, white, and obsidian).
- Metallic Text Sheen: Centered text rendered with a looping horizontal metallic gradient sweep simulating polished platinum reflection.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "book-a-call-button": `Create an agency-grade Book a Call interactive CTA button in React:
- Visual Identity: Frosted glass dark capsule with an embedded avatar stack on the left, glowing status pulse dot, and arrow action icon on the right.
- Motion: Hover expands avatar stack with spring physics, brightens ambient border glow, and translates arrow icon 4px diagonally.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "shimmer-button": `Create a Minimalist Shimmer Light Streak Button component in React:
- Visual Identity: Clean white pill with delicate slate border and dark charcoal typography.
- Light Streak Animation: A narrow soft specular light streak periodically sweeps diagonally across the surface at a 45° angle, accelerating smoothly on click with 1-2px hover lift.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 3. TEXT ANIMATIONS (text)
  // ──────────────────────────────────────────────────────────────────────────
  "kinetic-reel-text": `Create an authentic Kinetic Rolling Slot Reel Text animation in React:
- Visual Identity: Pure pitch-black backdrop (#000000). Static bold lowercase prefix "we do" on the left with letter-spacing -0.03em.
- 3D Drum Reel Mechanics:
  - 3D cylindrical tumbling reel on the right cycling through services: "Websites", "Brand identity", "SEO optimization", "Digital marketing", "Lead generation", "Influencer marketing".
  - Center active item is full opacity pure white (#FFFFFF), aligned perfectly with prefix baseline.
  - Above/below items curve along the cylinder with 3D perspective tilt (rotateX: ±35deg) and opacity falloff (0.35).
  - Interactive mouse wheel scrubbing, touch/pointer drag, click-to-roll, and auto-tumble timer with spring physics.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "split-text-reveal": `Create an editorial Split Text Character Reveal animation in React:
- Visual Identity: Dark container with large bold heading typography.
- Motion Mechanics: Text splits into individual character spans; on trigger/mount, characters fly in from randomized vertical offsets (-60px to +60px) with staggered spring timing (0.03s delay per char), blur-to-focus transitions (blur(8px) -> blur(0px)), and opacity fade.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "word-by-word-text": `Create a smooth Word-by-Word Sequence Reveal animation in React:
- Visual Identity: Dark minimalist editorial layout with high-contrast warm white typography (#FFFDF2).
- Motion: Splits sentence into word tokens; words slide up smoothly from an overflow-hidden mask with staggered spring physics, creating a rhythmic and unhurried reading experience.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "character-scramble-text": `Create a Hacker Matrix Character Scramble Decode text animation in React:
- Visual Identity: Monospace dark terminal layout with mint-green / cyan accent highlights (#4ECCA3).
- Scramble Algorithm: Each character cycles rapidly through random ASCII symbols ("!@#$%^&*<>[]{}~") for a randomized duration before locking smoothly into the final target character from left to right.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "gradient-reveal-text": `Create a Living Gradient Shimmer Heading text component in React:
- Visual Identity: Bold display typography masked over a continuous shifting multi-stop linear gradient (lavender #C084FC, cyan #38BDF8, rose #FB7185, and amber #FBBF24).
- Animation: Smooth 8s horizontal background-position animation loop with CSS background-clip: text.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "spotlight-text": `Create an interactive Spotlight Text Reveal component in React:
- Visual Identity: Pitch-black container where text is initially concealed.
- Mask Interaction: Cursor acts as a saturated gradient spotlight, revealing the high-contrast typography underneath using CSS mask-image and Framer Motion spring coordinates.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "flip-3-d-text": `Create a 3D Mechanical Flip Clock / Ticker Text animation in React:
- Visual Identity: Mechanical airport ticker board aesthetic.
- 3D Flip Physics: Text phrases split into character tiles; on transition, top and bottom tile halves rotate 180° along the horizontal X-axis (rotateX) with realistic bevel shadows and spring landing overshoot.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "typewriter-text": `Create a Typewriter Text component with an interactive blinking cursor in React:
- Visual Identity: Clean monospace typography on dark backdrop with warm white characters and an amber/cyan vertical blinking caret.
- Typing Logic: Types out phrases character-by-character with realistic randomized keystroke intervals (50ms-120ms), pauses at sentence completion, deletes with accelerated backspace, and cycles to next phrase.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "velocity-marquee-text": `Create an interactive Velocity Marquee Text component in React:
- Visual Identity: Large bold uppercase typography running continuously in an infinite horizontal track.
- Physics: Track scrolls at a baseline velocity (v = 2px/frame); user horizontal dragging or window scrolling increases velocity proportionally with momentum coasting and spring deceleration.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 4. TOGGLES (toggles)
  // ──────────────────────────────────────────────────────────────────────────
  "glass-orb-toggle": `Create an interactive Dark/Light Mode Toggle with an oversized 3D Crystal Glass Sphere in React:
- Pill Track: Sleek rounded capsule (248px x 78px) with inset shadow and subtle rim border.
  - Dark Mode: Deep charcoal surface (#18181B) with visible "Light" label on the right.
  - Light Mode: Soft graphite surface (#56565E) with visible "Dark" label on the left.
- 3D Glass Orb Thumb:
  - Oversized crystal sphere (104px diameter) extending beyond track boundaries.
  - Realistic multi-layered glass shader highlights: top-left specular reflection arc, bottom-right subsurface caustic glow, and backdrop blur refracting track labels as it slides.
  - Inside the sphere: morphs between a glowing white crescent moon (dark mode) and a radiant sun with 8 rounded beams (light mode) with spring physics.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "day-night-sky-toggle": `Create an illustrated Day/Night Sky Capsule Toggle component in React:
- Visual Identity: Wide glass pill containing a miniature illustrated sky scene.
- Transitions:
  - Night State: Deep navy sky with twinkling starfield, crescent moon, drifting clouds, and glowing orb on the right.
  - Day State: Morphs seamlessly to sky blue, orb glides left, moon rotates into a sun, stars fade out as tiny flying birds fade in.
  - Continuous 900ms spring-eased transition with zero hard cuts.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 5. CURSORS (cursors)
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
  // 6. NAVBARS (navbars)
  // ──────────────────────────────────────────────────────────────────────────

  "pill-expand-navbar": `Create a Compact Expanding Icon Pill Navbar in React:
- Layout: Rounded-full dark container packed with 5 icon-only tabs (Home, Category, Cart, Save, Profile).
- Expand Interaction: Hovering or selecting any tab smoothly expands its width via spring physics to reveal the text label beside the icon while non-hovered tabs stay collapsed.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "pixel-dot-navbar": `Create a Minimalist Pixel-Dot Matrix Navbar component in React:
- Mechanics: Each nav link is preceded by a 7x7 pixel-matrix icon built from individual 1.5px dots (no SVG paths). Idle dots sit in light gray with subtle jitter; on hover/active, dots snap into a crisp aligned grid and darken with spring physics.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "dark-mode-mobile-navbar": `Create a Floating Dark/Light Mobile Toolbar in React:
- Layout: White rounded floating capsule with 5 icon buttons (Home, Profile, Theme, Chat, Brightness). The active item sits on a solid dark circle that glides between buttons using Framer Motion layoutId shared spring physics.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "fluid-wave-navbar": `Create an interactive Floating Pill Navbar with Liquid Scoop Notch in React:
- Visual Identity: White rounded capsule (350px) over a dark grey surface (#222227). 4 tabs (Home, Favorites, Messages, Files).
- Motion: Hovering over any tab springs the active icon upward (-5px, scale: 1.15) and glides a dark liquid scoop notch along the bottom edge beneath the active item via spring physics.
- Tech Stack: React, TypeScript, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "orbiting-planets-navbar": `Create an Orbiting Planets Navigation Menu in React:
- Mechanics: Avant-garde nav where icon nodes orbit around a central sun in idle state and snap smoothly into a horizontal linear toolbar on hover.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 7. SEARCH BARS (search-bars)
  // ──────────────────────────────────────────────────────────────────────────

  "animated-search-demo": `Create an Expandable Search Capsule in React:
- Mechanics: Idle circular capsule (64px) with centered search icon; hovering smoothly expands via spring physics into a 420px wide search bar with placeholder and "⌘K" keyboard shortcut badge.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 8. SIDEBARS (sidebars)
  // ──────────────────────────────────────────────────────────────────────────

  "flower-sidebar": `Create a vertical Flower Flightpath Rail Sidebar in React:
- Visual Identity: Curved SVG flightpath rail with a blooming 6-petal lilac flower indicator icon gliding smoothly along the rail using Framer Motion springs. Active trace line draws filled progress up to the active flower node.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 9. CARDS (cards)
  // ──────────────────────────────────────────────────────────────────────────

  "arch-card-carousel": `Create an animated Curved Arch Card Carousel with Pendulum Gliding in React:
- Visual Identity: Borderless rounded portrait cards riding along a circular convex wheel trajectory with continuous harmonic pendulum oscillation and inertia scrubbing.
- Tech Stack: React, TypeScript, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "matte-folder-card": `Create a tactile Matte Folder Card with Living Aurora Mesh Gradient in React:
- Visual Identity: Inverted-fillet folder tab geometry on dark matte obsidian surface with continuous animated aurora mesh gradient drifting beneath.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  // ──────────────────────────────────────────────────────────────────────────
  // 10. UI FOR AI (ai-ui)
  // ──────────────────────────────────────────────────────────────────────────
  "marbled-fluid-orb": `Create an Iridescent Marbled Fluid Silk Orb AI Thinking Indicator in React:
- Visual Identity: Clean white floating AI pill capsule (bg-white, border border-black/10, shadow-lg).
- Left: Interactive 3D WebGL sphere featuring a swirling iridescent silk fluid core (coral crimson #FF2E55, rose pink #FF7599, warm apricot #FFB38F, lilac violet #BD5CF0) with domain-warped 3D simplex noise and subsurface scattering.
- Right: Shimmery reasoning text cycling: "thinking..." -> "weaving thoughts..." -> "connecting sparks..." -> "almost there..." -> "crafting magic..." -> "all set for you".
- Tech Stack: React, Three.js (WebGL), GLSL Shaders, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three framer-motion lucide-react clsx tailwind-merge`,

  "particle-dot-orb": `Create a 3D Fibonacci Particle Dot Orb AI Thinking Capsule in React:
- Visual Identity: Pure white floating pill capsule (bg-white, border border-black/10, soft shadow).
- Left: 3D rotating Fibonacci particle sphere rendered with Three.js (crisp charcoal dots with depth scaling).
- Right: Shimmery text with animated light sweep cycling: "thinking..." -> "connecting dots..." -> "cooking up ideas..." -> "hold tight..." -> "let me cook..." -> "done bestie".
- Tech Stack: React, Three.js (WebGL), Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three framer-motion lucide-react clsx tailwind-merge`,

  "fluid-morph-orb": `Create a 3D Fluid Morph Orb AI Thinking Capsule in React:
- Visual Identity: Floating dark matte pill capsule (bg-[#1E1E23], border border-white/12, shadow-2xl).
- Left: Real-time 3D fluid morphing mesh orb displaced with harmonic 3D noise shaders.
- Right: Smooth cycling reasoning status text with blur-fade transitions: "pondering..." -> "manifesting vibes..." -> "brewing thoughts..." -> "hold up a sec..." -> "crafting magic..." -> "all set for you".
- Tech Stack: React, Three.js (WebGL), GLSL Shaders, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install three framer-motion lucide-react clsx tailwind-merge`,

  "wireframe-ring-orb": `Create a 3D Wireframe Contour Ring Orb AI Reasoning Capsule in React:
- Visual Identity: Floating dark capsule (bg-[#1C1C21], border border-white/12, shadow-2xl).
- Left: Real-time 3D wireframe orb composed of concentric latitude contour rings slicing through a sphere at a 32° tilt with harmonic wave breathing.
- Right: Reasoning status text smoothly cycling: "analyzing..." -> "mapping contours..." -> "simulating..." -> "hold on tight..." -> "piecing it together..." -> "nailed it".
- Tech Stack: React, Three.js (WebGL), Framer Motion, Tailwind CSS, Lucide Icons.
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

  "singularity-flare-background": `Create a dynamic WebGL Singularity Flare Background with flowing chromatic gradient motion in React:
- Visual Identity: Exponential trumpet/funnel horn flare on a deep obsidian canvas tapering into an ultra-sharp glowing laser beam along the horizon. Features flowing iridescent violet/magenta, oceanic azure, electric cyan plasma waves, incandescent white-hot core, and twinkling stardust rim particles.
- Interactive Mechanics: Real-time GPU fluid wave motion, traveling laser solitons, interactive mouse parallax / gravitational lensing, and customizable color themes/speed.
- Tech Stack: React, Three.js, WebGL GLSL Shaders, Tailwind CSS.
- Dependencies: npm install three lucide-react clsx tailwind-merge`,

  "data-viz-bento": `Create a Dark Analytics Dashboard Bento Grid in React:
- Visual Identity: Dark analytics dashboard bento grid with animated SVG sparkline drawing, animated donut chart, spring-up bar charts, and eased number counters.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "account-menu": `Create an Account Dropdown Menu in React:
- Layout: A "Share +" pill button beside a circular rose-ringed avatar trigger (cat-mark SVG icon). Clicking the avatar opens a rounded card menu listing Profile (selected state), Community, Subscription (with a "Pro" badge), Settings, Help Center, and a divider above Sign Out.
- Mechanics: Framer Motion AnimatePresence scale/fade entrance, click-outside and Escape to close, selectable active row highlight.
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

  "gradient-card-carousel": `Create a Gradient Card Carousel in React:
- Layout: A scroll/drag-driven infinite carousel of six photo dashboard cards (Success Rate, B2.Score, Revenue Insight, Measure, Operation Performance, Conversion), each a full-bleed photo with a dark scrim and overlaid metric/label UI, seen through a curved glass lens on a white stage.
- Mechanics: An SVG feDisplacementMap-based lens refracts and chromatically splits (RGB fringing) the cards toward the stage edges, with perspective rotation and blur that intensify with scroll/drag speed; wheel, pointer-drag with momentum, and arrow keys all drive the position with buttery spring-like easing.
- Tech Stack: React, TypeScript, inline SVG filters, zero external dependencies.
- Dependencies: none beyond React`,

  "todo-list": `Create a Todo List in React:
- Layout: Pill-shaped to-do rows with a circular checkbox, label, and strikethrough.
- Mechanics: Checking a row pops an accent-colored check with a halo burst, draws a strikethrough, then after a pause sinks the row beneath the others and it settles at the bottom via a FLIP (first/last/invert/play) animation using the Web Animations API; unchecking floats it back up immediately. No animation library - raw \`element.animate()\`.
- Tech Stack: React, TypeScript, Web Animations API, zero external dependencies.
- Dependencies: none beyond React`,

  "task-card": `Create a Task Card in React:
- Layout: A collapsed task header (segmented progress ring, title, status pill, due date, stacked assignee avatars) that expands on hover into a checklist with a footer.
- Mechanics: Clicking the status pill opens an inline status picker; hovering a checklist row reveals its assignee avatar and updates the footer to "Assigned to / Done by"; hovering an avatar spotlights that person's tasks (fading the rest) and shows their done/total count in the footer. Light and dark themes via a theme prop.
- Tech Stack: React, TypeScript, CSS-in-JS (grid 0fr/1fr expand-collapse), zero external dependencies.
- Dependencies: none beyond React`,

  "notification-bell-stack": `Create a Notification Bell Stack in React:
- Layout: A white bell button with a red unread-count badge; clicking it unfurls a stack of four notification toasts above it (New comment / Reminder / Build Complete / Mention), each a rounded pill with a pastel-gradient circular icon badge, bold title, and gray subtitle, plus a "View all notifications" label above the stack.
- Mechanics: Toasts cascade in with a staggered spring (closest to the bell animates in last, so it reads as unfurling upward) and collapse back down into the bell in reverse when closed.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "receipt-printer": `Create a Receipt Printer in React:
- Layout: A mobile "Payment Status" screen with a WebGL thermal-printer rig: a realistic cloth-simulated receipt sheet (cream thermal paper, grain, lit shading) feeds out of a printer slot line by line.
- Mechanics: Pressing "Print receipt" feeds the receipt out (red LED blinking) and pops confetti when done (green LED). Drag the sheet to bend it; pull down firmly and it tears off at the slot with a serrated edge, flutters away under cloth physics, and the printer prints a duplicate copy. Built with a mass-spring cloth sim + a custom GLSL shader for the paper material - no animation library.
- Tech Stack: React, TypeScript, Three.js, GLSL, zero other dependencies.
- Dependencies: npm install three`,

  "ai-prompt-status-input": `Create an AI Prompt Status Input in React:
- Layout: A rounded prompt input card with a real editable textarea, a paperclip/apps/model-selector toolbar, and a black send button.
- Mechanics: The paperclip opens its own hover submenu (Upload file / Upload image / Add from Drive). In place of a static model label, a "Thinking effort" pill opens a hover popover with a Low/Medium/High segmented slider (shared layoutId pill); the sparkle icon scales up and glows at High, with two extra sparkle flecks popping in around it. Typing text and clicking the black button (or pressing Enter) swaps the textarea for "Hold on, we're generating your answer..." and reveals a "Thinking..." banner with a spinner below the card; after a beat it clears back to the empty editable state. A "Shift + Enter to add new line" hint appears while actively typing.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "duration-book-call-button": `Create a Duration Book Call Button in React:
- Layout: A white rounded pill holding a "30 mins" duration readout with a small up/down stepper on the left, and a gradient "Book a Call" CTA inset on the right.
- Mechanics: The stepper adjusts the duration in 15-minute steps (15-120 clamped). The CTA's peach-to-indigo gradient slowly drifts (animated background-position) with a soft grain overlay for texture, and scales on hover/press.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "create-new-button": `Create a Create New Button in React:
- Layout: A minimal white rounded-pill button with a thin "+" icon and "Create New" label, soft drop shadow. Clicking it opens a "Create New" modal: a sand-colored header frame (title + circular close button) behind an inset white content card holding a 3x2 icon grid (Project, Task, Note, Goal, Milestone, Reminder).
- Mechanics: Button scales up slightly with a lifted shadow on hover and compresses on press. The modal fades in over a blurred backdrop with a spring scale-up entrance; each grid icon scales on hover/press and darkens from light gray to near-black.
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

  "smooth-faq-accordion": `Create a Smooth FAQ Accordion in React:
- Layout: A white rounded card listing FAQ rows, each with an icon, bold title, and a chevron; a row's description reveals beneath it when expanded.
- Mechanics: Expanding a row lifts it slightly above its neighbors (scale + shadow via a layout spring) while its description height/opacity tweens in with an ease-out curve rather than a spring, and its chevron rotates 180deg - only one row open at a time.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "share-sheet-toolbar": `Create a Share Sheet Toolbar in React:
- Layout: A light rounded-pill toolbar (send, delete, a highlighted "share" pill, invite, save).
- Mechanics: Every icon - not just "share" - opens its own minimal popover on hover: a small white card with 2-3 plain icon+label rows (no colors, no secondary buttons, no footer), connected by a speech-bubble pointer nested in its own button wrapper rather than hardcoded offsets.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "day-stretch-slider": `Create a Day Stretch Slider in React:
- Layout: A single rounded-pill track with no separate thumb - a dark fill starting at the left carries the live value ("2 days") and a small white grip bar at its leading edge, while the maximum ("7 days") sits in muted text at the right end, revealed as the fill retreats.
- Mechanics: The whole control is the drag surface (pointer capture, grab/grabbing cursors). Dragging sets the fill width straight from the pointer with a grab offset so the grip stays under the finger; a motion-value listener snaps the displayed number to whatever step that width reaches, and on release the fill springs to the exact snapped width. The fill scales up ~1.5% and the grip stretches vertically while dragging.
- Number roll: The digit lives in a fixed-width overflow-hidden well and swaps via AnimatePresence popLayout with a direction-aware variant - the outgoing digit blurs and slides opposite to the incoming one, so the unit label beside it never shifts.
- Accessibility: A real role="slider" with aria-valuemin/max/now/valuetext plus arrow, Home and End keys. Controlled or uncontrolled via value/defaultValue/onChange, with configurable width, height and unit formatter.
- Notes: Colors come from the theme tokens (--surface rail, --text-primary fill, --bg label/grip) so it flips with light and dark mode, and the font is inherited rather than set per-component.
- Tech Stack: React, Framer Motion, Tailwind CSS.
- Dependencies: npm install framer-motion clsx tailwind-merge`,

  "glow-charge-slider": `Create a Glow Charge Slider in React:
- Layout: A soft white rounded slab holding a pure-black capsule panel. Collapsed, the capsule is a short status pill with a red lightning bolt on the left and the current value on the right; expanded, it is a taller panel containing a slider track and a red "~15m" ETA label at its right end.
- Visual Identity: The filled part of the 6px track is pure red (#ff2d20) against a near-black unfilled rail; the thumb is a red capsule carrying the bolt and the live value rather than a plain dot, with a large soft red bloom behind it clipped by the panel's rounded edge.
- Mechanics: Hover, focus or drag expands the capsule into the panel via a Framer Motion layout spring and collapses it on leave (a drag in progress keeps it open). The thumb is dragged with pointer events bound to the window so tracking survives leaving the panel, clicking anywhere on the track jumps to that value, and arrow/Home/End keys step it (Shift for a bigger step) on a proper role="slider" with aria-valuenow/valuetext. The ETA recomputes from the value and the thumb's glow radius and opacity scale with it.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "frosted-glass-tab-bar": `Create a Frosted Glass Tab Bar in React:
- Layout: A wide fully-rounded frosted-glass pill holding four icon-only tabs (solid house, check-in-circle, calendar with date dots, and a target pierced by a dart), floating over a dark teal scene lit by a cyan source off the top-right corner that falls off to near-black at the bottom-left.
- Visual Identity: The bar is a milky white gradient at 5-14% opacity with backdrop-blur and saturation, plus inset hairline rims (bright along the top lip, dimmer along the bottom) that give the pane thickness; the selected tab sits in a smoked near-black capsule with its own faint top highlight, its glyph solid white while the unselected glyphs stay hairline outlines at 65% white.
- Mechanics: Clicking a tab slides the smoked capsule across via a Framer Motion layoutId spring (the same spring as the kit's other sliding pills); hovering an unselected tab glides a separate faint white wash under the cursor and lifts its glyph to 90% white.
- Notes: The house and target glyphs are inline SVGs on lucide's 24-box geometry - the house knocks its arched doorway out with fill-rule evenodd, and the target's rings are left open where the dart passes through.
- Tech Stack: React, Framer Motion, Tailwind CSS, Lucide Icons, inline SVG.
- Dependencies: npm install framer-motion lucide-react clsx tailwind-merge`,

  "message-input-bar": `Create a Message Input Bar in React:
- Layout: A rounded chat composer card with a plain text input ("Follow palakonweb"), a divider, and a bottom row of four attachment icon buttons (attach, image, document, video) beside a circular gradient send button with an up-arrow.
- Mechanics: Hovering an attachment icon floats a shared-layoutId tooltip with its label; clicking one opens its own dropdown submenu of related actions (e.g. Attach -> Upload from computer / Add from Drive / Recent files), click-outside and Escape to close. The send button's background is an animated lilac gradient (oversized background-size tweening background-position in an infinite loop) plus a diagonal light-sweep overlay layered on top so the motion reads clearly. Theme-aware via the site's data-theme attribute and CSS custom properties, matching light/dark automatically.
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

  "pixel-status": `Create a chunky LED-matrix agent status indicator in React + TypeScript:
- Visual Identity: An 8x8 pixel matrix glyph (18px canvas, device-pixel-ratio aware) beside a monospace label. Deliberately low resolution with visible gaps - each cell is inset by 22% of a cell - so it reads as a hardware readout rather than an icon. Strictly monochrome, three brightness steps: unlit cells kept faintly glowing at 10% opacity, mid cells in a grey ink, bright cells in the highlight ink.
- Engine: Shares the intensity-field engine described for the dithered variant - the same twelve animated shapes sampled as (x, y, t) -> 0..1 - but thresholds the tone into off (<0.3), mid (<0.7) and bright, and batches each bucket into its own Path2D for three fills per frame.
- Retro timing: the animation is stepped at a fixed 10fps rather than per-frame. The draw loop computes a frame index and only re-renders when that index changes, which both sells the retro feel and avoids redundant work.
- Machine-flavoured state names: Booting, Scanning, Parsing, Downloading, Mapping, Running, Idling, Swapping, Sorting, Testing, Cleared, Crashed.
- Label: types itself on one character at a time at 45ms per character, then holds a blinking block cursor (0.6em x 1em, 1s steps(1) blink) in the mid ink. Terminal states (cleared, crashed) drop the cursor and render the label solid at weight 600.
- Accessibility: role="status" with aria-live="polite" and an aria-label carrying the complete label so assistive tech never announces a half-typed word; the typed span and the canvas are aria-hidden. prefers-reduced-motion shows the full label immediately and stops the matrix.
- Tech Stack: React 19, TypeScript, Canvas 2D with Path2D. No npm dependencies.`,

  "noise-status": `Create a film-grain agent status indicator in React + TypeScript:
- Visual Identity: A fine 24x24 grain field (18px canvas, device-pixel-ratio aware) beside a monospace label. Strictly monochrome: the brightest grains print in the highlight ink, the rest in a mid-grey.
- Engine: Shares the intensity-field engine described for the dithered variant, but dithers stochastically instead of with an ordered matrix. Each cell's threshold is a blend of a fixed per-cell hash and a per-frame hash, mixed by a grain parameter (0 = stable blue-noise-ish, 1 = fully re-rolled each frame, default 0.85), so the shape visibly boils rather than animating cleanly. Whether a lit grain prints bright is itself a hash compared against (tone - 0.45) * 1.6, so brighter areas statistically print brighter.
- Timing: grain refreshes at 24fps via a frame-index check rather than every animation frame. The terminal "settled" state slows its seed to every sixth frame so it keeps a calm drift instead of freezing dead.
- Atmospheric state names: Dreaming, Tuning, Absorbing, Flowing, Charting, Weaving, Breathing, Aligning, Shuffling, Confirming, Settled, Static.
- Label: each letter is its own span flickering on an independent, deterministic timing (2.4s steps(1) loop, per-letter delay and duration derived from a hash of the index) so the word reads like a weak signal, with a trailing ellipsis fading on its own 1.4s cycle. Terminal states (settled, static) render the label solid at weight 600.
- Accessibility: role="status" with aria-live="polite" and an aria-label carrying the plain text, since the per-letter spans are aria-hidden. prefers-reduced-motion stops both the grain and the flicker.
- Tech Stack: React 19, TypeScript, Canvas 2D with Path2D. No npm dependencies.`,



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
