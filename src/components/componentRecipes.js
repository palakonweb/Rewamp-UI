/**
 * How each component is built, in enough detail for a coding agent to make it
 * from nothing. componentDocs.js says what a component is and how it behaves;
 * this says how to construct it: the technique, the measurements, the timing.
 * componentPrompts.js joins the two into the prompt a visitor copies.
 *
 * palette   'ui'    black, white, neutral greys and one blue accent
 *           'own'   the component's subject is colour; `colours` lists it
 * packages  what the build needs beyond React and Tailwind
 * build     the construction, in the order you would do it
 * check     the thing that is easy to get wrong
 */
const ui = (packages, build, check) => ({ palette: 'ui', packages, build, check });
const own = (colours, packages, build, check) => ({ palette: 'own', colours, packages, build, check });

const MOTION = ['framer-motion'];
const MOTION_ICONS = ['framer-motion', 'lucide-react'];
const THREE = ['three'];

export const componentRecipes = {
  // ── UI for AI ────────────────────────────────────────────────────────────
  'marbled-fluid-orb': own('milk, apricot, rose, coral and violet, folded like poured paint', [], [
    'Use one canvas with plain WebGL: a fragment shader on a full-canvas triangle, no sphere mesh and no 3D library. Work out each pixel\u2019s point on a ball from its distance to the centre, and fade the last pixel of the edge for clean anti-aliasing.',
    'Turn that point by a 3 × 3 rotation, then bend it twice by adding sines of its own swizzled coordinates (strengths 0.42 and 0.24). Feed the result into three sine bands, so straight stripes become folds.',
    'Mix the colours along the bands: milk #FFF7F2, apricot #FFB080, rose #FF5C87, coral #FA2654 and violet #9945E6. Add a thin milky vein where one band crosses zero.',
    'Light it from the upper left. Deepen the shaded side by squaring its own colour rather than adding grey, then add a pale rose rim and one soft highlight with a small bright core.',
    'Turn it 0.22 radians a second at rest. Let a drag roll it, keep the throw\u2019s speed and ease that back to rest. Hovering makes the marble flow about twice as fast.',
    'Show it at 64px in a pill beside a status phrase that changes every 2.4s with a short blur crossfade. Size the pill to the longest phrase, so it never jumps.',
  ], 'Pause off screen, draw a single still frame with prefers-reduced-motion, and show a radial gradient of the same colours where WebGL is missing.'),
  'particle-morph-orb': own('near-white points with a cold blue cast on a dark ground, brightest where the mesh folds over itself', THREE, [
    'Take about 1,900 vertices from a sphere of 54 by 36 segments, so the points sit in latitude rings, and draw them as one THREE.Points object tilted by about 30°.',
    'Displace every point along its normal in the vertex shader: a slow four-lobed wave, two octaves of 3D simplex noise, and a faint overall breathing.',
    'Draw each point as a soft round sprite in the fragment shader with additive blending. Vary its size and opacity with depth.',
    'Keep the animation in one uTime uniform so no geometry is rebuilt per frame.',
    'Show it small, beside a status phrase, as a reasoning indicator.',
  ], 'Every point must stay inside the canvas at the largest displacement; leave a margin around the sphere.'),
  'dither-effort': ui([], [
    'Make a rounded track, at most 480px wide, with the four level names laid out under it on the same four stops.',
    'Paint the fill on a canvas in square cells. Compare a left-to-right density ramp with an ordered Bayer matrix, so the edge breaks into pixels instead of ending in a line.',
    'Give each level its own ink, stepping up in strength from Low to Extreme.',
    'Snap the thumb to a stop on release with cubic-bezier(.2,.88,.3,1.3), a slight overshoot. Let it follow the pointer freely while held.',
    'Implement it as one role="slider" with aria-valuetext set to the level name.',
  ], 'Size the canvas from its measured box times devicePixelRatio, on whole pixels, or the dither turns to mush.'),
  'liquid-effort': ui([], [
    'Make a rounded glass track, at most 480px wide, with the four level names under their stops.',
    'Build the glass from layers: a translucent base, a brighter top inner edge, a darker bottom inner edge and a soft outer shadow.',
    'Fill it with a lit slab that ends under a 64px glass thumb. The thumb carries a highlight that moves with it.',
    'Snap to the nearest stop with cubic-bezier(.2,.88,.3,1.3), and swell the thumb slightly while it is held.',
    'Implement it as one role="slider" with aria-valuetext set to the level name.',
  ], 'On a dark surface the track must be lighter than the page, not the same grey.'),
  'long-press-react': ui([], [
    'Render a chat bubble as a button. Start a hold timer on pointer down, and cancel it when the pointer lifts early or moves more than a few pixels.',
    'When the timer completes, open a rounded reaction bar about 62px tall with 46px targets. Enter over .24s with cubic-bezier(.2,.85,.25,1.24), staggering the emoji.',
    'Measure the space first: put the bar above the bubble, or below if it would leave the viewport, and clamp it horizontally.',
    'On a pick, burst particles from the emoji in a fixed layer portalled to the body, then remove the layer when they finish.',
    'Leave the chosen reaction on the bubble as a small badge that can be changed.',
  ], 'A scroll that starts on the bubble must never open the bar.'),
  'liquid-message': ui(['lucide-react'], [
    'Build a glass composer at most 570px wide: an auto-growing text field, then a row with attachment triggers on the left and a round send button on the right.',
    'Give the triggers one shared highlight that slides between them over .34s with cubic-bezier(.18,.94,.28,1.08).',
    'Open each trigger as a popup group above the bar, rising over .28s. Hover previews it and click pins it.',
    'Show attachments as removable chips above the field, using object URLs that are revoked when the chip goes.',
    'Send on Enter and add a line on Shift+Enter. While onSend is pending the bar is busy; if it rejects, keep the text and show the error under the bar.',
  ], 'The send button is blue only when there is something to send, and the popups must fit a 320px screen.'),
  'glass-status': own('one three-tone set per state: slate draft, violet to do, amber in progress, blue in review, green completed, pink shipped', [], [
    'Build a pill 2em tall so everything scales from font-size, with a 1.42em glass orb on the left and the state name on the right.',
    'Give the orb a radial gradient, a top highlight, a shaded lower rim and a tight shadow so it reads as a bead of glass.',
    'Draw the face as SVG paths. Keep the same path commands in every state so CSS can tween the d attribute over .35s.',
    'Animate the pill width to the new label while colours change over .42s.',
    'Add the small touches: a blink every 4.3s, a side-to-side scan in review, an orbiting ring in progress, a sheen across the pill on hover.',
  ], 'A longer label must widen the pill smoothly, never clip the text.'),
  'dither-status': ui([], [
    'Draw a 14 × 14 cell glyph on a canvas. For each frame compute an intensity from 0 to 1 per cell, and light the cell when it beats the matching 4 × 4 Bayer threshold.',
    'Write one small intensity function per state: orbiting blobs for thinking, a spinning globe for searching, a scan line over text for reading, a drawn tick for verifying, a glitch for error.',
    'Use two inks, a solid one and a faint one, so shapes have depth without greys.',
    'Set the label beside it with a shimmer sweeping through the text every 2.4s and three dots stepping every 1.2s.',
    'Stop the loop and the shimmer in done and error, which are final.',
  ], 'Reserve the width of the dots so the label does not jitter as they step.'),
  'cat-badge': own('a soft tint and a darker ink per status: amber, blue, green, red, violet and grey', [], [
    'Draw the cat as an 18 × 14 pixel map with no outline: one flat silhouette, with the eyes, nose and mouth left empty so the pill shows through.',
    'Paint it on a canvas at a whole-number scale, so every sprite pixel is an exact square at any device pixel ratio.',
    'Describe each mood as a function of time that moves ears, eyes and mouth by whole pixels: blink, sleep, look around, wince, cheer.',
    'Run the sprite at 8 frames a second with one timer, and only while the badge is on screen.',
    'Map each status to a tone, a mood and a label, and let props override any of the three.',
  ], 'Put role="status" on the badge and hide the canvas from assistive technology; the label says it all.'),

  // ── Animated backgrounds ─────────────────────────────────────────────────
  'soft-aurora': own('sky blue #4DA3FF, deep blue #0071EB and violet #7A66FF ribbons over a near-black blue', [], [
    'Draw one full-canvas quad in raw WebGL and do all the work in the fragment shader.',
    'Build each ribbon from three nested sine waves, feeding one wave into the phase of the next so the edge never repeats visibly.',
    'Run time at about 0.15 speed. This should move like weather, not like a screensaver.',
    'Turn the wave into light with a wide smoothstep between 0.4 and 0.6, then layer the ribbons at low opacity.',
    'Fill the parent with an absolutely positioned canvas, and keep content above it with z-index.',
  ], 'Add a little noise at the end of the shader; wide dark gradients band without it.'),
  'particle-wave': own('blue points, rgb(29, 86, 207), fading with distance on a dark ground', [], [
    'Lay out a grid 40 rows deep with 18px spacing in 3D space, on a 2D canvas, with enough columns for the far row to run past both edges.',
    'Set each height to sin(i × 0.2 + t) × 30 + cos(j × 0.2 + t) × 30, so two waves cross and roll.',
    'Project with scale = 300 / (300 + z + 200), and use it for position, dot size and lift. Batch each row into one path.',
    'Fade each point with its depth so the far edge dissolves instead of stopping.',
    'Fill the parent, centre the grid, and keep it wide enough to run past both sides.',
  ], 'Recentre and rescale on resize; on a phone the grid must still cover the width.'),
  'hyperspeed-warp': own('white streaks on black', [], [
    'Keep 480 stars, each with a random x and y around the centre and a random depth z.',
    'Move every star towards the viewer by 9 units a frame. When it passes the camera or leaves the canvas, send it to the back.',
    'Project x and y by dividing by z, and draw a line from the last projected point to the new one, thicker as it nears.',
    'Do not clear the frame: paint black at 0.4 opacity over it, which leaves the motion-blurred tail.',
    'Fill the parent and keep the vanishing point in the centre.',
  ], 'When a star is recycled, reset its previous point too, or it draws a line across the whole canvas.'),
  'refracted-beams': own('three blues, rgb(29, 86, 207) to rgb(118, 151, 221), on #050508', [], [
    'Keep 15 beams on a 2D canvas, each with a random start, a length of 140 to 400px and a speed of 5 to 12px a frame, all falling at roughly 45°.',
    'Draw each beam as a tapered shape with a linear gradient running from blue at the head to transparent.',
    'Add a soft round glow at the head, and set globalCompositeOperation to "screen" so crossings brighten.',
    'Repaint the ground every frame, and respawn a beam above the top edge once its tail has left.',
    'Vary the delay before each respawn so the beams never fall in step.',
  ], 'Pause the loop with an IntersectionObserver when the canvas is off screen.'),
  'pixel-snow-background': own('white snow by default; the colour is a prop', [], [
    'Draw each flake once to a small offscreen sprite and stamp it, instead of drawing paths every frame.',
    'Use three depths. Far flakes are small, slow and faint; near ones are larger, faster and slightly soft. A few of the nearest are six-armed crystals that turn.',
    'Drift each flake on its own sine, then add a wind that rises and falls in gusts.',
    'Let the pointer push nearby flakes away with a force that fades with distance. They ease back into the wind.',
    'Collect a thin uneven drift along the bottom edge as flakes land, with a prop to turn it off.',
    'Scale the number of flakes with the area so a phone and a wide screen feel equally snowy.',
  ], 'Listen for the pointer on window, so the snow still reacts under the content placed over it.'),
  'gradient-wave-background': own('pale lilac crests, #E6DEF2, with violet edges, #7A6B9E, over near-black #0A0812; every colour is a prop', THREE, [
    'Render a full-screen quad with a fragment shader that draws three wave lines, each with its own phase, height and speed.',
    'Warp the coordinates with low-frequency noise first, so the lines bend like silk instead of repeating.',
    'Light each line with two exponential falloffs added together: a tight bright core and a wide soft halo.',
    'Add a bloom pass with strength and threshold as props, then apply exposure at the end.',
    'Expose the colours, speed, scale and ripple so it can be retuned without touching the shader.',
  ], 'Bloom is expensive: cap the pixel ratio and pause when the canvas is off screen.'),
  'pixel-cloud-background': own('warm white clouds, #FBF8F2, over a sky running from #3876BA to #8CBFE8; all three are props', THREE, [
    'Paint the sky as a vertical gradient between two colours in a full-screen fragment shader.',
    'Snap the coordinates to a coarse grid (pixelSize) before sampling anything, which is what makes the clouds chunky.',
    'Shape the clouds with billowed fractal noise, warped by a second noise, and drift them sideways slowly.',
    'Quantise the density into a few flat steps so each cloud has hard pixel edges.',
    'Shade them by sampling the density again a little towards the sun; where that is thicker, use the shadow tone.',
  ], 'Pixels must stay square at every aspect ratio, so build the grid from pixels and not from 0 to 1 coordinates.'),

  // ── Buttons ──────────────────────────────────────────────────────────────
  'gloss-button': ui([], [
    'Make a real button, about 220px wide with a full pill radius and white semibold text.',
    'Fill it with overlapping radial gradients in several blues, oversized, and drift their position over 6s, back and forth.',
    'Add the gloss as a pseudo-element across the top 46%: a white gradient fading to nothing, inset a little from the edge.',
    'Finish the edge with a bright inner line at the top, a dark inner line at the bottom and a soft blue shadow.',
    'Lift it slightly on hover and press it in on active, over .25s with cubic-bezier(.22,1,.36,1).',
  ], 'White text must keep a 4.5:1 contrast over the lightest part of the moving surface.'),
  'book-a-call-button': ui([], [
    'Make a 200 × 56px glass pill with overflow hidden. Every state lives inside it as an absolutely positioned layer.',
    'Rest on the label BOOK A CALL.',
    'On hover or focus, slide the label out and bring in two 36px avatars, theirs and a "You" badge, from opposite sides, with a plus between them.',
    'On click, call onBook at once and slide in "Let’s talk!" with an arrow. Hold it for 1.75s, then return.',
    'Move everything over .46s with cubic-bezier(.22,.8,.22,1), plus a small blur while layers cross.',
  ], 'Call onBook inside the click event itself, or the browser blocks the scheduling popup. Limit hover to devices with a real pointer.'),
  'copy-code-button': ui([], [
    'Make a glass tray, 66px tall and at most 356px wide, with the code on the left and a Copy pill on the right.',
    'Bring the code in one character at a time over .5s each with cubic-bezier(.18,.88,.25,1). Cap the total stagger so a long code still lands in about a second.',
    'Shrink the type with container query units once the code passes ten characters.',
    'Copy with navigator.clipboard, fall back to a hidden textarea with execCommand, and if both fail show a selected read-only field.',
    'Swap the pill to a blue drawn tick when it succeeds, and return after resetAfter milliseconds.',
  ], 'Give screen readers the code as one string and hide the per-character spans.'),
  'duration-book-call-button': ui([], [
    'Make a 50px tall pill with three phases: a label, a duration picker and a confirmation.',
    'Animate the shell width between phases over .51s with cubic-bezier(.22,.86,.23,1), crossfading the contents with a small blur.',
    'In the picker, place minus and plus on either side of the minutes, 15 to 120 in steps of 15, then a confirm button.',
    'Roll the number up or down in the direction of the change.',
    'While onBook is pending show a busy state. Draw a tick when it resolves; if it rejects or returns false, show an error with role="alert".',
  ], 'Move focus to the minutes when the picker opens and back to the button on Escape.'),
  'pill-hover': ui([], [
    'Make a tall dark pill link, 84px high on desktop, with a label and a round arrow on the right. Scale both with clamp() so it fits 320px.',
    'Stack the light as separate layers inside it: a blue glow behind a right-to-left mask, blurred refraction bands, one specular streak, fine SVG turbulence grain, and the rim.',
    'On hover or focus sweep the glow in from the right, send the streak across once over 1.1s, and drift the bands on an 8s loop.',
    'Run a bright edge along the border with a masked gradient, coming to rest on the right cap.',
    'Clip a sheen to the label text with a duplicated pseudo-element, swap the arrow, and lift the pill by 1px.',
    'Ease with cubic-bezier(.22,1,.36,1). Pressing scales it to 0.98 over 150ms.',
  ], 'Animate only opacity and transform on the light layers, and give focus-visible the same show as hover.'),

  // ── Toggles and pickers ──────────────────────────────────────────────────
  'emoji-board': ui(['lucide-react'], [
    'Make a panel at most 364px wide: a search field on top, a row of category tabs, then a scrolling grid of 38px cells.',
    'Store each emoji with its name and extra keywords, and match the search against all of them.',
    'Keep a Recent row in localStorage under a key that is a prop, and cope with storage being unavailable.',
    'Hold a hand emoji to open its skin tones in a small popover that enters over .18s. The chosen tone applies to every hand.',
    'Offer a wider grid with a toggle, animating the width over .28s with cubic-bezier(.22,1,.36,1).',
    'Mark the active category and the focused cell in blue; everything else stays neutral so the emoji carry the colour.',
  ], 'Arrow keys must move through the grid by row and column, and the panel must work in both themes.'),
  'liquid-color-picker': own('the full spectrum; the panel around it stays neutral', [], [
    'Size the panel from one width, at most 434px, and set everything inside in container query units.',
    'Draw the saturation and brightness pad as two gradients over the current hue, with a draggable dot.',
    'Draw the hue rail as a spectrum with a glass lens on it. The lens shows a magnified copy of the spectrum underneath, shifted to match its position.',
    'Stretch the lens along its direction of travel by the drag speed, then ease it back over .42s with cubic-bezier(.18,1.6,.35,1).',
    'Add a swatch, an editable hex field, a copy button that turns into a tick, and a row of presets.',
    'Raise the panel into place with a small requestAnimationFrame spring.',
  ], 'Keep the hue in state separately from the hex, or it is lost when the colour reaches grey or black.'),
  'theme-sweep-toggle': own('lime through mint to indigo going dark; teal through blue to violet going light. The switch itself turns blue', MOTION, [
    'Build the switch as a pill with a white knob on a spring (stiffness 520, damping 32, mass 0.7). The track turns blue when on.',
    'Change the theme inside document.startViewTransition, using flushSync so the new snapshot is the finished page.',
    'Turn off the default crossfade, and reveal the new view with a soft-edged mask that travels down the page over 1500ms with cubic-bezier(0.6,0,0.25,1).',
    'Draw a blurred band of colour along the mask edge, on a layer above both views, and derive its hue from how far down it has travelled.',
    'Give the knob its own view-transition-name so it keeps moving above the sweep.',
  ], 'With reduced motion, or without View Transitions, switch the theme at once.'),
  'dither-theme-toggle': own('lime through mint to indigo going dark; teal through blue to violet going light. The switch itself turns blue', MOTION, [
    'Build the switch as a pill with a white knob on a spring (stiffness 520, damping 32, mass 0.7). The track turns blue when on.',
    'Change the theme inside document.startViewTransition with flushSync, and turn off the default crossfade.',
    'Reveal the new view through a mask made of square cells, 8px by default. A cell opens when the sweep passes its ordered Bayer threshold, so the edge breaks up instead of blurring.',
    'Draw a coloured band ahead of the edge with the same cells, with its hue tied to its height on the page.',
    'Run the sweep for 1500ms with cubic-bezier(0.6,0,0.25,1), and give the knob its own view-transition-name.',
  ], 'Pre-render the mask frames before the sweep starts; building them during it drops frames.'),
  'liquid-boost': ui([], [
    'Start as a compact glass pill reading Boost, with a bolt and a number.',
    'On hover, focus or tap, widen it to at most 372px over .46s with cubic-bezier(.2,.95,.26,1.09), crossfading the label out and the slider in.',
    'Fill the track in blue up to a 55 × 38px lens that carries the bolt and the live value.',
    'Take pointer capture on the lens so a drag survives leaving the panel, and swell the lens while it is held.',
    'Show an estimate in minutes that updates with the value.',
  ], 'Use a real range input underneath: arrows step 1, Shift with an arrow steps 5, Escape closes.'),
  'dither-toggle': ui([], [
    'Draw the whole switch on one canvas: a wide pill track with a round knob.',
    'Build the icon on the knob from a 15 × 15 grid of dots whose size, not position, changes.',
    'For the sun, grow a disc of dots and eight spokes of three dots each. For the moon, slide a second circular shadow in from the upper right to bite out a crescent.',
    'Move the knob with an ease that has zero velocity at both ends, and run the icon on a slower clock so the dots are still settling after it lands.',
    'Crossfade the track between day and night along with the knob.',
    'Wrap the canvas in a real button with role="switch" and aria-checked.',
  ], 'Support both checked and defaultChecked, and size the canvas for the device pixel ratio.'),

  // ── Charts ───────────────────────────────────────────────────────────────
  'dot-plan-chart': ui([], [
    'Build a card with a 24px radius: a quiet title, a 36px semibold figure, and one line saying how far over or under plan it is.',
    'Measure the plot with a ResizeObserver and draw the SVG at real pixels, 272px tall, so text stays 11px at any width.',
    'Give every day a column of dots on a pitch of 6.5 to 9px. Light them in blue from the axis up to the value, strongest at the tip; leave the rest as a faint grid.',
    'Draw the plan across the whole range as a 1.5px dashed grey line, including days that have no reading yet.',
    'Put the reading in a pill above the marks that follows the pointer and stays inside the card. Dim the other columns while a day is read.',
    'Ease the values up from zero over .7s when the card arrives. Make the plot a role="slider" with arrows, Home, End and Escape.',
  ], 'The reading never covers the dots, and the axis labels never collide at any width.'),
  'area-chart': ui([], [
    'Build a card with a 24px radius: a quiet title, a 36px semibold figure, and one line giving the change from the period before.',
    'Measure the plot with a ResizeObserver and draw the SVG at real pixels, with solid hairline grid lines on round values.',
    'Draw the current series as a 2.5px blue monotone cubic line, and the period before as a 2px grey one.',
    'Fill under the blue line with a 6px pattern of small dots over a light wash, both masked by a gradient that fades towards the axis.',
    'On hover, move a hairline and two ringed markers to the nearest point over .16s, and show both values in a pill above the plot.',
    'Make the plot a role="slider" with arrows, Home, End and Escape, and add a visually hidden table of the data.',
  ], 'Use a monotone curve: a plain spline overshoots and shows values that never happened.'),
  'growth-chart': ui([], [
    'Build a card with a 24px radius: a quiet title, a 36px semibold figure, the difference from last year in words, and the metrics as segmented buttons.',
    'Draw this year as a 2.5px blue line and last year as a 2px grey one, both monotone, over solid hairline grid lines.',
    'Fill the area between the two lines with blue that strengthens from left to right, so the gap reads as the growth.',
    'When the metric changes, ease each point’s height as a share of the axis over .7s, so the lines glide even when the scale changes a hundredfold.',
    'Show the point being read in a pill above the plot, and return to the latest point when the pointer leaves.',
  ], 'Round the axis to clean steps such as 5K, 10K and 15K, and format the values through a prop.'),
  'glow-cash-chart': ui([], [
    'Build a card with a 24px radius: a quiet title, the signed net figure at 36px, the month it belongs to, and the ranges as segmented buttons.',
    'Draw each month as a pair on one shared scale: money in grows up from a zero line in blue, money out hangs below it in grey.',
    'Keep columns at most 30px wide, with 6px corners on the far end only and a 1px gap at the zero line.',
    'Light the month being read: a blurred blue copy behind the column and a thin white cap along its top edge. Drop the others to 36% opacity.',
    'With nothing hovered, read the month with the best net figure.',
    'Ease the columns out from zero over .7s, and between ranges.',
  ], 'Both directions share one scale, so equal amounts are always equal heights.'),
  'traffic-globe': ui([], [
    'Draw the globe on a canvas sized by a ResizeObserver, with the whole ball in view and room around it for the arcs.',
    'Once, build the land: walk a grid 1.9° apart, keep the points inside simplified coastline polygons, and store them as unit vectors.',
    'Each frame, rotate and project the points and skip the far side. Batch them into five paths by depth, from faint at the rim to solid in the middle.',
    'Shade the ball with an off-centre radial gradient and ring it with a thin blue atmosphere.',
    'Join the chosen city to the others with great-circle arcs lifted off the surface, with a light running along each. Hide the parts behind the ball.',
    'Turn it by dragging, keep the throw, then return to the chosen city and sway 16° either side of it. Let a tap on a pin choose it.',
  ], 'Compute the land points once. Testing coastlines every frame is what makes these slow. Stop drawing when it is off screen.'),

  // ── Cards and content ────────────────────────────────────────────────────
  'liquid-todo': ui([], [
    'Build a glass list with 54px rows, each a role="checkbox" with a 24px round tick.',
    'On a click, fill the circle in blue, draw the tick with stroke-dashoffset over .24s and send one ring outwards over .52s.',
    'Dim the text and draw a line through it, then wait settleDelay so the tick is seen.',
    'Reorder with FLIP: measure every row, change the order, set each row back with a transform, then release it with cubic-bezier(.22,.8,.2,1).',
    'Keep finished rows at the bottom in the order they were completed.',
  ], 'Ticking a second row while the first is moving must not make anything jump; measure from the current position.'),
  'dither-reveal': own('the image’s own colours; the mask is a neutral grey', [], [
    'Reserve the space with an aspect ratio, and lay a canvas exactly over the image.',
    'Compare the reveal progress with an 8 × 8 Bayer matrix for every cell, so cells clear in a scattered order.',
    'Reveal in two passes: first a two-tone proof of the picture in chunky cells, then the picture itself.',
    'Follow a progress prop when it is given; otherwise pace it over estimatedDuration and finish only once the image has decoded.',
    'Show a small caption in the corner while it runs, in a role="status".',
  ], 'Handle a failed image with a message in the frame, and remote images without CORS headers by skipping the proof.'),
  'liquid-faq': ui(['lucide-react'], [
    'Build a frosted panel at most 468px wide with five rows, 64px each: an icon, the question and a chevron.',
    'Open a row by animating grid-template-rows from 0fr to 1fr over .36s, so no height is measured.',
    'Lift the open row on a lit capsule, and fade the hairlines on either side of it.',
    'Preview a row after a short hover, and pin it on click so moving away does not close it.',
    'Turn the chevron with cubic-bezier(.24,.97,.32,1.16) and set it in blue when open.',
  ], 'Use real buttons with aria-expanded and aria-controls, and make closed answers unreachable by Tab.'),
  'health-stack': own('one accent per metric: red heart rate, green steps, violet sleep, blue hydration, amber respiration', [], [
    'Size the stack from one width, at most 504px and never taller than the screen, and set everything in container query units.',
    'Stack five cards. The front one is open with a chart; the others tuck behind it, each showing its title and a 12-point sparkline.',
    'Bring the next card forward on a vertical swipe or arrow key, moving top and height together over .55s with cubic-bezier(.55,0,.2,1).',
    'Draw the open chart as a line that draws itself over .68s or bars that grow, with a 7D and 30D switch.',
    'Optionally advance on a timer that pauses on hover, on focus and after any interaction.',
  ], 'Set touch-action so a vertical swipe moves the cards without trapping the page scroll outside them.'),
  'receipt-printer': ui(THREE, [
    'Simulate the paper as a cloth: a grid of 15 columns by at least 20 rows of points with Verlet integration, structural and bending constraints, and light gravity.',
    'Render it with a custom shader: off-white #F1F1F1 paper with fine grain, soft light from its curvature and a slight shadow in the folds.',
    'Print the receipt text to a canvas in a monospaced face and use it as the texture.',
    'Build the printer body over the top so the paper leaves from behind its slot. Feed one line at a time with a short pause and a tiny shake of the body.',
    'Let people drag the paper. A firm pull down tears it off along a serrated edge, and it flutters away.',
    'Blink the LED while it prints, then finish with a small burst of confetti.',
  ], 'Run the physics at a fixed time step, or the paper behaves differently on a 120Hz screen. Leave touch scrolling alone when there is no paper to drag.'),

  // ── Loaders ──────────────────────────────────────────────────────────────
  'glass-loader': own('two tones per shape, a near one and a far one', [], [
    'Paint the loader pixel by pixel into one canvas, sized for the device pixel ratio.',
    'Describe each shape (cloud, layers, signal, toggle, network, power, link, wifi, command) as a signed distance function of position and time.',
    'Use the distance for everything: a soft inside fill, a brighter rim, a glow just outside and a drop shadow offset below.',
    'Mix the two tones by depth inside the shape so it looks lit from behind.',
    'Limit it to 30 frames a second, and stop when it is off screen or the tab is hidden.',
  ], 'Every loop must be seamless: drive the motion from a phase that wraps from 1 to 0.'),
  'dither-loader': own('two flat tones per shape', [], [
    'Render into a canvas 44px square and scale it up with image-rendering: pixelated.',
    'Describe each shape (chip, terminal, code, database, pulse, matrix, download, binary, radar) as a signed distance function of position and time.',
    'Turn the distance into a brightness, and compare it with a 4 × 4 Bayer matrix to choose between the two tones or nothing.',
    'Snap the motion to whole pixels so shapes step rather than smear.',
    'Limit it to 30 frames a second, and stop when it is off screen or the tab is hidden.',
  ], 'Displayed sizes should be whole multiples of the canvas where possible, so the pixels stay even.'),

  // ── Search ───────────────────────────────────────────────────────────────
  'command-search': ui([], [
    'Start as a 50px pill with a search icon, a placeholder and a "/" key hint.',
    'Open it into a panel in place, animating the corner radius from 25px to 14px and the height from a ResizeObserver on the contents, with cubic-bezier(.2,.8,.2,1).',
    'With no query, list a few places to go. With one, show a "Search for …" row first, then projects, then tools.',
    'Debounce the project request, show skeleton rows while it is pending and ignore answers that arrive out of order.',
    'Keep one highlighted row, shared by the arrow keys and the pointer, wrapping at both ends.',
  ], 'Use the combobox pattern with aria-activedescendant. "/" must not fire while someone is typing in another field.'),
  'animated-search-demo': ui(MOTION_ICONS, [
    'Start as a 64px circle holding only a magnifier.',
    'On hover, focus or Cmd/Ctrl+K, spring the width to its container, at most 420px (stiffness 300, damping 20).',
    'Bring in the placeholder and the ⌘K badge just after the width starts to move.',
    'Keep the input mounted while it is closed, so focusing it is what opens it.',
    'Close when the pointer leaves, but only if it is empty and unfocused. Escape clears, then closes.',
  ], 'Show a blue focus ring on the capsule, and size it from the parent so it fits a phone.'),

  // ── Navigation ───────────────────────────────────────────────────────────
  'liquid-glass-nav': ui(['lucide-react'], [
    'Make a floating pill of 44px round buttons, with a hairline before the theme switch at the end.',
    'Build the glass with backdrop-filter and an SVG displacement map shaped to the pill, so what passes behind bends at the rim. Fall back to a plain blur where that is unsupported.',
    'Light the rim: bright above, dim below, and softer in dark mode.',
    'Slide one raised disc to the active button with cubic-bezier(0.3,1.3,0.5,1), and turn that icon blue.',
    'Name each button in a small tooltip on hover and on keyboard focus.',
  ], 'Regenerate the displacement map when the pill changes size, and mark the active link with aria-current.'),
  'expanding-nav': ui(MOTION_ICONS, [
    'Lay out a row of pills that show only their icon.',
    'Give the active pill room for its label, using layout animation on a spring that does not overshoot, so its neighbours slide aside.',
    'Bring the label in after the pill starts to open: .55s, .08s delay, from a 6px blur and a small offset.',
    'Fade the old label out faster than the new one arrives.',
    'Mark the active pill with a raised surface and a blue icon.',
  ], 'Give every pill an aria-label, since most labels are hidden, and make sure the row fits 320px with the longest label open.'),
  'reading-progress-pill': ui([], [
    'Float a glass pill over the article with a small progress ring and a label.',
    'Read progress from the scroll position in a requestAnimationFrame, and draw it with stroke-dashoffset in blue.',
    'Collect the headings from the content. The label is the last one above a reading line near the top.',
    'Crossfade the label when it changes, and animate the pill width to fit it.',
    'On click, scroll back to the top, smoothly unless reduced motion is on.',
  ], 'It must work both for the page and for a scrolling element passed as a ref, and must not divide by zero when nothing scrolls.'),
  'pill-expand-navbar': ui(MOTION_ICONS, [
    'Build a dark rounded bar with five tabs that show only their icon.',
    'Open the tab under the pointer, or the current one when nothing is hovered, on a spring (stiffness 220, damping 24).',
    'Fade the label in over .25s after a .1s delay, and out in .1s, so text never overlaps its neighbours.',
    'Mark the current tab with a filled blue pill and white text; hovered tabs get a lighter surface.',
    'Animate the width with layout animation so the others move aside together.',
  ], 'Touch has no hover: there a tap selects and opens at once. The bar must fit 320px with a tab open.'),
  'share-sheet-toolbar': ui(MOTION_ICONS, [
    'Build a pill toolbar with five actions: send, delete, share, invite and save. Hide the labels on narrow screens.',
    'Give every action a small popover with its own two or three choices, floating above the bar.',
    'Use one popover that moves between buttons on a spring (stiffness 420, damping 34), with an arrow pointing at its owner.',
    'Bring the choices in with a .035s stagger.',
    'Allow a short delay before closing, so the pointer can cross the gap.',
  ], 'Align the first and last popovers to the bar’s ends so none leaves the screen, and open them on tap and focus as well as hover.'),
  'glass-stretch-nav': ui(MOTION_ICONS, [
    'Build a moulded dock: a pill of four icons, with a round plus button beside it. Shape it with paired inner and outer shadows.',
    'Raise the active icon on one lozenge that travels between icons on a spring (stiffness 320, damping 30, mass 0.9).',
    'When plus is pressed, replace the bar with a panel of six labelled actions, three by two, growing from the same spot.',
    'Bring the tiles in on a short stagger with cubic-bezier(0.23,1,0.32,1), and turn the plus 45° into a close.',
    'Put the surfaces in CSS variables so light and dark share one structure.',
  ], 'Escape and a click outside close the panel, and focus returns to the plus button.'),
  'dark-mode-mobile-navbar': ui(MOTION_ICONS, [
    'Build a floating capsule of five round icon buttons, each at least 44px.',
    'Put the current item on one solid disc that springs between buttons (stiffness 500, damping 30) as a shared element.',
    'Flip the icon to its light treatment as the disc arrives under it.',
    'Make the last button switch the theme, rotating the sun out and the moon in.',
    'Give the capsule a soft shadow in light mode and a hairline border in dark.',
  ], 'Keep clear of the phone’s home indicator with env(safe-area-inset-bottom).'),
  'glass-action-dock': ui(MOTION_ICONS, [
    'Build a dark blurred-glass pill with six round icon buttons, two carrying a small blue notification dot.',
    'Share one circular highlight across the dock, sliding under the hovered icon on a spring (stiffness 420, damping 38, mass 0.7).',
    'Share one tooltip above it that travels on the same spring, crossfading its text.',
    'Fade both out together when the pointer leaves the dock, not between icons.',
    'Follow keyboard focus in the same way as the pointer.',
  ], 'Include the notification in the button’s accessible name, and let icons shrink so six fit a 320px screen.'),
  'skeleton-nav-reveal': ui(MOTION_ICONS, [
    'Build a nav with four pill placeholders of different widths instead of labels.',
    'Sweep one soft light band through all four on a loop, in step, as a loading skeleton does.',
    'On hover or focus, float a pill above the placeholder with its icon and label.',
    'Use one shared tooltip that travels between placeholders on a spring (stiffness 420, damping 38, mass 0.7).',
    'Mark the current destination with a blue bar.',
  ], 'The placeholders are real buttons with real names, and must be visible against the page in both themes.'),
};

export const getComponentRecipe = (slug) => componentRecipes[slug] || null;
