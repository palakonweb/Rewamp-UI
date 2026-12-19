// Structured, human-facing documentation for the Description drawer: a real
// description, how a viewer interacts with it, and its props (most of these
// registry entries install the showcase file itself as a fixed, self-contained
// demo with no configurable props - `props: []` reflects that honestly rather
// than inventing options that don't exist).
//
// Filled in batches as each component is reviewed; components not yet listed
// here fall back to the older auto-generated prompt text in the drawer.
export const componentDocs = {
  'theme-sweep-toggle': {
    description: 'An iOS-style light/dark switch whose change sweeps down the surface as a soft band of coloured light. The old view stays visible below the band and the new one fills in above it; the band\u2019s hue is tied to height, lime through mint to indigo going dark, teal through blue to violet going light, with a faint tint arriving a beat before it. Built on the View Transitions API, which snapshots the surface before and after.',
    interaction: 'Click or press the switch. The sweep takes about a second and a half: a slow gather at the top, a fast pass, a soft landing at the bottom edge. With prefers-reduced-motion, or in a browser without View Transitions, the theme simply swaps.',
    props: [
      { name: 'value', type: 'boolean', description: 'Controlled dark state. Leave it out and the toggle holds its own.' },
      { name: 'onChange', type: '(dark: boolean) => void', description: 'Called with the new state, inside the transition, so the DOM it changes is what the new snapshot captures.' },
      { name: 'target', type: 'RefObject<HTMLElement>', description: 'What sweeps. Defaults to the whole document.' },
      { name: 'duration', type: 'number', description: 'Sweep duration in ms. Default 1500.' },
    ],
  },
  'dither-theme-toggle': {
    description: 'The same iOS-style switch and full-page sweep as Theme Sweep Toggle, dithered: the line where the new view meets the old, and the coloured band riding ahead of it, are drawn as square pixels on an ordered Bayer threshold instead of as gradients. Timing, colour and the way the band\u2019s hue follows its height are unchanged.',
    interaction: 'Click or press the switch. The knob springs across at once, on its own layer above the sweep, while the page dithers from one theme to the other top to bottom. With prefers-reduced-motion, or without View Transitions, the theme simply swaps.',
    props: [
      { name: 'value', type: 'boolean', description: 'Controlled dark state. Leave it out and the toggle holds its own.' },
      { name: 'onChange', type: '(dark: boolean) => void', description: 'Called with the new state, inside the transition.' },
      { name: 'target', type: 'RefObject<HTMLElement>', description: 'What sweeps. Defaults to the whole document.' },
      { name: 'duration', type: 'number', description: 'Sweep duration in ms. Default 1500.' },
      { name: 'cell', type: 'number', description: 'Dither cell size in px. Bigger is chunkier. Default 8.' },
    ],
  },
  'glass-stretch-nav': {
    description: 'A moulded dock: a pill of four icons with the active one sitting on a raised white lozenge, and a round button beside it. Pressing the button does not open a popover over the bar - the bar gives way and a three-by-two panel of labelled actions takes its place in the same spot, while the plus turns into a close.',
    interaction: 'Click an icon to move the lozenge to it; the lozenge is one element that travels between icons, so its highlight stays attached. Click the round button to swap the bar for the action panel and back; the panel\u2019s tiles arrive on a short stagger.',
    props: [],
  },

  'soft-aurora': {
    description: 'A WebGL fragment-shader background of slow, translucent aurora-like ribbons blending across a dark canvas for an ambient, luxury feel.',
    interaction: 'Fully ambient - the aurora animates continuously with no cursor or click interaction.',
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
  'dot-plan-chart': {
    description: 'A spend card that draws each day as a column of stacked dots, fading in towards its tip, with the plan behind it as a dotted line. Future days carry a plan but no reading, so the series stops where the data does. The headline number, the date and the over/under-plan pill all follow whatever point is being inspected.',
    interaction: 'Move the pointer across the plot, or drag on touch, and the nearest day is picked up; a tooltip tracks it and the header rereads. The plot is a real slider: Tab to it, then arrow keys step a day, Home and End jump to the ends, Escape drops back to the latest reading. Every change is reported through onInspect.',
    props: [
      { name: 'data', type: 'Point[]', description: 'Readings in chronological order: { label, value, compare }. A null value with a numeric compare is a future day - plan only, no reading. Defaults to the bundled sample month.' },
      { name: 'title', type: 'string', description: 'Card heading. Defaults to "Monthly spend".' },
      { name: 'theme', type: "'light' | 'dark'", description: 'Which ink set to use. Defaults to light.' },
      { name: 'format', type: '(value: number) => string', description: 'Formats every number shown. Defaults to euros.' },
      { name: 'series', type: '[string, string]', description: 'Names of the two series. Defaults to Actual and Plan.' },
      { name: 'onInspect', type: '(point: Point | null) => void', description: 'Fired with the point under the cursor, or null when it leaves.' },
    ],
  },
  'area-chart': {
    description: 'The same card as the dot plan, drawn instead as two filled areas - this period against the last - under a gradient wash, with a marker riding the current series and a key for the two colours in the header.',
    interaction: 'Move the pointer across the plot, or drag on touch, and the nearest point is picked up; the tooltip shows both series at once and the header rereads. The plot is a real slider: Tab to it, then arrow keys step a point, Home and End jump to the ends, Escape drops back to the latest. Every change is reported through onInspect.',
    props: [
      { name: 'data', type: 'Point[]', description: 'Readings in chronological order: { label, value, compare }, where compare is the previous period. Defaults to the bundled sample.' },
      { name: 'title', type: 'string', description: 'Card heading. Defaults to "Active users".' },
      { name: 'theme', type: "'light' | 'dark'", description: 'Which ink set to use. Defaults to light.' },
      { name: 'format', type: '(value: number) => string', description: 'Formats every number shown. Defaults to a plain locale number.' },
      { name: 'series', type: '[string, string]', description: 'Names of the two series, shown in the key. Defaults to Current and Previous.' },
      { name: 'onInspect', type: '(point: Point | null) => void', description: 'Fired with the point under the cursor, or null when it leaves.' },
    ],
  },
  'growth-chart': {
    description: 'A comparison card: one metric at a time against its comparison series, as two lines with a glass tooltip that follows the point being read. The metric is chosen from a select in the header, and the card opens on the most recent point.',
    interaction: 'Move the pointer across the plot, or drag on touch, to read a point; the tooltip lists both series side by side. Arrow keys step through the points once the plot has focus, and the header select swaps the metric. Every change is reported through onInspect.',
    props: [
      { name: 'sets', type: 'SeriesSet[]', description: 'The metrics to offer, each { label, data } with the points in time order. Defaults to the bundled Revenue and Profit sets.' },
      { name: 'title', type: 'string', description: 'Card heading. Defaults to "Annual growth".' },
      { name: 'theme', type: "'dark' | 'light'", description: 'Which ink set to use. Defaults to dark.' },
      { name: 'format', type: '(n: number) => string', description: 'Formats every number shown. Defaults to dollars.' },
      { name: 'onInspect', type: '(point: Point | null) => void', description: 'Fired with the point being read.' },
    ],
  },
  'glow-cash-chart': {
    description: 'Net cash flow as columns that grow up from the axis with a lit top edge, each month paired against its outgoings. Instead of a select, the ranges sit in the header as pill buttons, and with nothing hovered the card reads its own best month rather than its last.',
    interaction: 'Move the pointer across the columns, or drag on touch, to read one; the glass tooltip shows the pair. Arrow keys step through them once the plot has focus, and the header pills switch the range. Every change is reported through onInspect.',
    props: [
      { name: 'sets', type: 'SeriesSet[]', description: 'The ranges to offer, each { label, data } with the points in time order. Defaults to the bundled Monthly and Yearly sets.' },
      { name: 'title', type: 'string', description: 'Card heading. Defaults to "Cash flow".' },
      { name: 'theme', type: "'dark' | 'light'", description: 'Which ink set to use. Defaults to dark.' },
      { name: 'format', type: '(n: number) => string', description: 'Formats every number shown. Defaults to dollars.' },
      { name: 'onInspect', type: '(point: Point | null) => void', description: 'Fired with the point being read.' },
    ],
  },
  'traffic-globe': {
    description: 'A globe drawn as a field of dots on canvas - land points projected from simplified coastlines, not a geographic dataset - spinning slowly with a pin on the selected city and a ring pinging out from it. The card above reads that city’s number, and the globe turns itself to face whichever city is picked.',
    interaction: 'Drag the globe to spin it; let go and it keeps the throw before easing back to its own slow rotation. The header’s arrows and select move between cities, and the globe rotates to bring the new one to the front. The selected city is reported through onChange.',
    props: [
      { name: 'cities', type: 'City[]', description: 'The cities to offer, each { label, lat, lon, value }. Defaults to the bundled six.' },
      { name: 'theme', type: "'light' | 'dark'", description: 'Which ink set to use. Defaults to dark.' },
      { name: 'title', type: 'string', description: 'Card heading. Defaults to "Global traffic".' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the card.' },
      { name: 'onChange', type: '(city: City) => void', description: 'Fired with the city that has been selected.' },
    ],
  },
  'dither-effort': {
    description: 'A four-stop effort control - Low, Medium, High, Extreme - whose fill is painted as ordered dither on a canvas, so the bar coarsens into pixels as it grows rather than sliding as a solid block. Each level has its own ink, and the four of them ramp darker as the effort rises.',
    interaction: 'Drag the track, or click one of the four names under it, to set the level. The track is a real slider: arrows step one level, Home and End jump to Low and Extreme. Each change is reported through onChange with both the index and the name.',
    props: [
      { name: 'defaultValue', type: 'Level', description: 'Which level it starts on, 0 to 3. Defaults to 0.' },
      { name: 'onChange', type: '(level: Level, name: string) => void', description: 'Fired with the new level and its name.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
    ],
  },
  'liquid-effort': {
    description: 'The same four-stop effort control in glass: the fill is a lit slab under a rim rather than a dithered field, and the thumb carries the light with it. One component with ThinkingEffort\u2019s other face, registered on its own because the choice of material is a design decision, not something to hunt for in a prop.',
    interaction: 'Drag the track, or click one of the four names under it, to set the level. The track is a real slider: arrows step one level, Home and End jump to Low and Extreme. Each change is reported through onChange with both the index and the name.',
    props: [
      { name: 'defaultValue', type: 'Level', description: 'Which level it starts on, 0 to 3. Defaults to 0.' },
      { name: 'onChange', type: '(level: Level, name: string) => void', description: 'Fired with the new level and its name.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
    ],
  },
  'liquid-todo': {
    description: 'A glass task list where ticking a row sends it to the bottom. The reorder is a FLIP: every row\u2019s position is taken before the change and animated from there afterwards, so the rows slide past each other instead of jumping, and the one you ticked travels with them. Done rows keep the order they were completed in, so the list reads as a record rather than a reshuffle.',
    interaction: 'Click a row to tick it; it settles for a moment before moving, so the tick is seen before the list reorders. Each row is a real checkbox with aria-checked, reachable by keyboard, and the whole list is reported through onChange. The settle delay and the accent are both configurable.',
    props: [
      { name: 'items', type: 'Todo[]', description: 'The tasks, each { id, label, done? }. Defaults to three sample tasks.' },
      { name: 'accent', type: 'string', description: 'Colour of the tick and the focus ring.' },
      { name: 'settleDelay', type: 'number', description: 'How long a ticked row holds before it travels, in ms. Defaults to 650.' },
      { name: 'onChange', type: '(items: Todo[]) => void', description: 'Fired with the list in its new order whenever a task is ticked.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the list.' },
    ],
  },
  'dither-reveal': {
    description: 'An image that arrives through an ordered dither: an 8x8 Bayer threshold over a canvas laid on top of the picture, clearing cell by cell as the reveal runs, so the photograph resolves out of the grid rather than fading in. Give it a progress value and it follows your real loading; give it none and it paces itself over estimatedDuration.',
    interaction: 'Passive - it plays once when the image decodes. A caption sits in the corner while it runs and leaves when it finishes, announced through role="status". A failed image says "Image unavailable" rather than leaving an empty frame, and onError and onRevealComplete report both outcomes.',
    props: [
      { name: 'src', type: 'string | null', description: 'The image to reveal.' },
      { name: 'alt', type: 'string', description: 'Alternative text for the image.' },
      { name: 'progress', type: 'number', description: 'Drive the reveal yourself, 0 to 1. Leave it out and it runs on its own clock.' },
      { name: 'aspect', type: 'number', description: 'Width over height of the frame. Defaults to 1.' },
      { name: 'caption', type: 'string', description: 'Text shown in the corner while the reveal runs.' },
      { name: 'estimatedDuration', type: 'number', description: 'How long the self-paced reveal takes, in ms. Defaults to 6000.' },
      { name: 'onRevealComplete', type: '() => void', description: 'Fired once the last cell clears.' },
      { name: 'onError', type: '() => void', description: 'Fired if the image cannot be loaded.' },
    ],
  },
  'liquid-faq': {
    description: 'Five frosted rows, each an icon, a question and a chevron, over a glass panel. The row that is open lifts a lit capsule behind itself and the hairline rules either side of it fade out, so the open row reads as one raised piece rather than a cell in a list. The answer region expands under it, and the chevron turns.',
    interaction: 'Hovering a row previews it after a short delay; clicking pins it, so moving the pointer away no longer closes it. Escape dismisses the preview and releases the pin, and leaving the panel dismisses an unpinned preview. Each header is a real button with aria-expanded and aria-controls, and the answer is a labelled region, so the whole thing is reachable by keyboard.',
    props: [],
  },
  'liquid-message': {
    description: 'A glass composer: a text field, a row of attachment triggers, and a send button that reports busy while it works. Each trigger opens its own popup group - photos, files, media - over the bar, and attachments arrive as chips above the field, each removable. It falls back honestly: without a pickDrive handler, Drive opens the file picker and says so rather than pretending.',
    interaction: 'Type and press Enter, or the send button. A trigger opens its group on hover and pins it on click; pointing outside closes it. Attachments can be removed from their chips. While a send is in flight the bar is disabled, and a failure leaves a note under it rather than throwing the message away. Recent files are kept for the session and can be reattached.',
    props: [
      { name: 'onSend', type: '(message: Message) => void | Promise<void>', description: 'Called with { text, files }. Return a promise and the bar reports busy until it settles. Omit it and the composer keeps the message to itself.' },
      { name: 'pickDrive', type: '() => Promise<File[]>', description: 'Opens your own Drive picker and resolves with the chosen files. Without it, the Drive action falls back to the file picker.' },
    ],
  },
  'liquid-boost': {
    description: 'A glass pill that reads "Boost" with a bolt and a number, and widens into the slider that sets it. Open, the status line crossfades out as the track, a lens-shaped thumb carrying the bolt and the live value, and an estimate in minutes fade in; the panel animates its own width and height between the two states on one shared easing curve.',
    interaction: 'Hover opens it; on touch, tapping the closed pill opens it and the next drag sets the value. The thumb takes pointer capture, so a drag survives leaving the panel, and the lens swells while it is held. Focus opens it too: it is a real range input, so arrows step one, Shift and an arrow steps five, and Escape closes it. Every change is reported through onValueChange. Respects prefers-reduced-motion by dropping the transitions.',
    props: [
      { name: 'defaultValue', type: 'number', description: 'Starting level, clamped to 1-60. Defaults to 10.' },
      { name: 'initiallyOpen', type: 'boolean', description: 'Render the panel already open. Off by default.' },
      { name: 'onValueChange', type: '(level: number) => void', description: 'Fired with the new level on every change.' },
    ],
  },
  'health-stack': {
    description: 'A stack of five health cards - heart rate, steps, sleep, hydration, respiration - with the front one open to a full chart and the rest tucked behind it, each carrying its own accent, icon and unit. The open card plots up to 30 daily readings as a line or bars with a 7D/30D switch; the cards behind it show a compact sparkline of the last twelve. Sized in container query units, so the whole stack scales from one width.',
    interaction: 'Swipe up or down over the stack, or press the arrow keys, to bring the next card forward. The 7D/30D buttons change the window on the open card. With autoPlay on it advances itself and pauses on hover, on any interaction, and on Space; prefers-reduced-motion stops the auto-advance entirely.',
    props: [
      { name: 'history', type: 'HealthHistory', description: 'Up to 30 daily values per metric, in chronological order. Sleep is decimal hours. Defaults to the bundled sample readings.' },
      { name: 'endDate', type: 'Date', description: 'The date the last reading belongs to, used to label the axis. Defaults to today.' },
      { name: 'initialMetric', type: 'Metric', description: 'Which card starts at the front. One of heart, steps, sleep, water, breathing. Defaults to heart.' },
      { name: 'autoPlay', type: 'boolean', description: 'Cycle through the cards on a timer. Off by default.' },
      { name: 'interval', type: 'number', description: 'Milliseconds between auto-advances, floored at 2300. Defaults to 5200.' },
      { name: 'onChange', type: '(metric: Metric) => void', description: 'Fired with the metric that has come to the front.' },
    ],
  },
  'liquid-color-picker': {
    description: 'A colour picker whose hue rail carries a glass lens: it magnifies the spectrum under it, and stretches with how fast you drag before easing back on a springy curve, while the saturation pad, the swatch and the hex field all follow the hue. The panel rises into place on a requestAnimationFrame spring rather than a CSS transition, and the whole thing is laid out in container query units off one width (max 434px), with no dependencies.',
    interaction: 'Drag the lens along the rail, or the dot around the pad, to set hue and saturation/brightness; both are reachable by keyboard through a visually hidden range input. Click a preset to jump to it, type into the hex field to set a colour exactly, or press the copy button beside it, which turns into a tick. Every change is reported through onChange as a hex string. The lens stops stretching under prefers-reduced-motion.',
    props: [
      { name: 'defaultColor', type: 'string', description: 'Starting colour as a hex string. Anything that is not a six-digit hex falls back to the component’s own violet default.' },
      { name: 'defaultOpen', type: 'boolean', description: 'Whether the palette panel starts open. Off by default.' },
      { name: 'onChange', type: '(hex: string) => void', description: 'Fired with the new colour as a hex string on every change.' },
    ],
  },
  'glass-loader': {
    description: 'A spinner painted pixel by pixel into a canvas: a glassy, backlit field with a soft drop shadow, no DOM layers and no SVG. Nine shapes - cloud, layers, signal, toggle, network, power, link, wifi, command - each with its own two-colour palette, mixed per pixel between a near and a far tone so the shape reads as lit from inside.',
    interaction: 'Passive. It paints about 30 frames a second while it is on screen, and an IntersectionObserver plus the page visibility event stop the loop when it scrolls away or the tab goes to the background. With prefers-reduced-motion it draws one static frame.',
    props: [
      { name: 'variant', type: 'GlassLoaderVariant', description: 'Which shape to draw. One of cloud, layers, signal, toggle, network, power, link, wifi, command. Defaults to cloud.' },
      { name: 'size', type: 'number | string', description: 'Rendered width; the canvas stays square. Defaults to 48. A number also sets the internal resolution, clamped to 72-192 px.' },
      { name: 'speed', type: 'number', description: 'Playback rate. 1 is normal, 0 holds a single frame. Defaults to 1.' },
      { name: 'colors', type: '[number, number]', description: 'Two 24-bit RGB values, e.g. [0x2563eb, 0x67e8f9], replacing the variant’s own palette.' },
      { name: 'label', type: 'string', description: 'Accessible name, announced through role="status". Defaults to "Loading"; pass an empty string to mark a decorative instance aria-hidden.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the canvas.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the canvas.' },
    ],
  },
  'dither-loader': {
    description: 'The glass loader’s shape language drawn as chunky square pixels on an ordered 4x4 Bayer threshold, rendered into a 44px canvas and scaled up with image-rendering: pixelated so the grid stays hard-edged at any size. Nine shapes - chip, terminal, code, database, pulse, matrix, download, binary, radar - each with its own two-colour palette.',
    interaction: 'Passive. It paints about 30 frames a second while it is on screen, and an IntersectionObserver plus the page visibility event stop the loop when it scrolls away or the tab goes to the background. With prefers-reduced-motion it draws one static frame.',
    props: [
      { name: 'variant', type: 'DitherLoaderVariant', description: 'Which shape to draw. One of chip, terminal, code, database, pulse, matrix, download, binary, radar. Defaults to chip.' },
      { name: 'size', type: 'number | string', description: 'Rendered width; the canvas stays square at a fixed 44px internal resolution. Defaults to 48.' },
      { name: 'speed', type: 'number', description: 'Playback rate. 1 is normal, 0 holds a single frame. Defaults to 1.' },
      { name: 'colors', type: '[number, number]', description: 'Two 24-bit RGB values, e.g. [0x2563eb, 0x67e8f9], replacing the variant’s own palette.' },
      { name: 'label', type: 'string', description: 'Accessible name, announced through role="status". Defaults to "Loading"; pass an empty string to mark a decorative instance aria-hidden.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the canvas.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the canvas.' },
    ],
  },
  'gloss-button': {
    description: 'A rounded pill button with a marbled, iridescent oil-slick surface that drifts slowly on its own, topped with a fixed glossy highlight arc.',
    interaction: 'Ambient by default - the marbled surface keeps drifting continuously; hovering adds a subtle lift.',
    props: [],
  },
  'copy-code-button': {
    description: 'A glass tray holding a code and a copy button. The code arrives character by character on a staggered animation, and the stagger is capped so a long code still lands inside about a second; past ten characters the type size shrinks on container query units to fit. Copying tries the clipboard API first and falls back to a hidden textarea with execCommand, and if even that is refused the pill turns into a read-only input, selected, so the code can still be taken by hand.',
    interaction: 'Click Copy. The button reports pending while the write is in flight, then the tick state holds for resetAfter before the code types itself back in. The code itself is user-select:all, so one click selects the whole thing. Screen readers get the code as one string rather than the per-character spans.',
    props: [
      { name: 'code', type: 'string', description: 'The code shown and copied. Defaults to B3E45S7T. Changing it replays the type-in.' },
      { name: 'theme', type: "'auto' | 'light' | 'dark'", description: 'Which ink set to use. Defaults to auto: the nearest .dark/.light or data-theme ancestor, else prefers-color-scheme.' },
      { name: 'stagger', type: 'number', description: 'Delay between characters in ms, capped so the whole code lands within ~1s. Defaults to 72.' },
      { name: 'resetAfter', type: 'number', description: 'How long the copied state holds, in ms, floored at 650. Defaults to 2000.' },
      { name: 'onCopied', type: '(code: string) => void', description: 'Fired with the code once the write has succeeded.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the pill.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the pill.' },
    ],
  },
  'duration-book-call-button': {
    description: 'A booking button that widens into a duration picker: minus and plus either side of the minutes, 15 to 120 in quarter-hour steps, then a confirm that settles into a done state. The shell animates its own width between the three phases, and with no onBook handler it runs the whole booking as a demo and resets itself.',
    interaction: 'Click to open the picker. The minutes are a spinbutton: arrow up and down step 15 minutes, Home and End jump to 15 and 120, Enter confirms and Escape cancels. A handler that rejects, or returns false, puts the button into an error state with an alert rather than a confirmation; while one is in flight the button reports busy.',
    props: [
      { name: 'onBook', type: '(minutes: number) => void | boolean | Promise<void | boolean>', description: 'Called with the chosen duration. Reject or return false to show the failure state. Omit it for the self-running demo.' },
      { name: 'initialDuration', type: 'number', description: 'Starting minutes, rounded into the 15-120 range. Defaults to 30.' },
      { name: 'theme', type: "'light' | 'dark' | 'auto'", description: 'Which ink set to use. Defaults to auto: the nearest .dark/.light or data-theme ancestor, else prefers-color-scheme.' },
      { name: 'resetAfter', type: 'number', description: 'Milliseconds until the button returns to idle. Defaults to 2400 for the demo and 0 for live bookings, which hold the done state.' },
    ],
  },
  'book-a-call-button': {
    description: 'A glass pill reading BOOK A CALL that, on hover, swaps its label for two avatars - yours and a "You" badge - with a plus between them, then on click settles into "Let’s talk!" with an arrow. Everything is one overflow-hidden layer of absolutely positioned spans sliding on a shared curve, in plain CSS, with no dependencies. It reads the surface it sits on: a data-theme or .dark ancestor first, then the OS preference.',
    interaction: 'Hover (pointer only, not touch) to bring the avatars in; click to book, which fires onBook straight from the click so a scheduling popup can open synchronously, and holds the confirmed state for about 1.75s. Keyboard focus shows a focus-visible ring and opens the same state as hover. Disabled dims the button and drops every phase.',
    props: [
      { name: 'onBook', type: '() => void', description: 'Called synchronously from the click, so a popup opened here is not blocked.' },
      { name: 'avatarSrc', type: 'string', description: 'Image for the left avatar. Falls back to a drawn person glyph.' },
      { name: 'theme', type: "'light' | 'dark' | 'auto'", description: 'Which ink set to use. Defaults to auto: the nearest data-theme or .dark/.light ancestor, else prefers-color-scheme.' },
      { name: 'disabled', type: 'boolean', description: 'Dims the button and stops every interaction.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the button.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the button.' },
    ],
  },
  'glass-status': {
    description: 'A status badge built as one frosted glass pill: a liquid-glass orb with a little face on the left, the state’s name on the right, and a sheen that sweeps across on hover. Nine states - draft, to do, in progress, in review, completed, shipped, canceled, paused, blocked - each carrying its own colour triple and its own expression, drawn as two SVG paths that share commands so the eyes and mouth tween between states rather than cutting. In progress adds a ring orbiting the orb. All of it is plain CSS, scoped to the badge, with no dependencies.',
    interaction: 'Passive - it reports state rather than accepting input. Change the `status` prop and the label width animates to the new word while the face morphs into its new expression; the eyes blink on their own, and in review the face scans side to side. Hovering sweeps the sheen. Respects prefers-reduced-motion by dropping every animation and transition.',
    props: [
      { name: 'status', type: 'Status', description: 'Which state to show. One of draft, todo, progress, review, completed, shipped, canceled, paused, blocked.' },
      { name: 'size', type: 'number', description: 'Overall badge height in px; everything else is sized in em from it. Defaults to 32.' },
      { name: 'label', type: 'string', description: 'Overrides the default label text for the state.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the root element.' },
    ],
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

  'halftone-dot-cursor': {
    description: 'A canvas field of halftone cells that blooms under the cursor: each dot grows with how close the pointer is and decays back on its own timer, leaving a wake behind the movement. An ordered 4x4 Bayer threshold breaks the falloff into visible steps, and motion drives a silver sheen along the leading edge. It wraps whatever you put inside it and paints behind it, or takes over the whole page with fullscreen.',
    interaction: 'Move the pointer across the area to bloom the cells under it; the trail fades over trailLifetime. Dots are drawn either as discs or as hard pixels. Passing disabled stops the loop and leaves the children alone.',
    props: [
      { name: 'children', type: 'ReactNode', description: 'Content drawn above the field. The wrapper sizes the canvas to itself.' },
      { name: 'spacing', type: 'number', description: 'Grid pitch in px. Defaults to 8.' },
      { name: 'maxDotRadius', type: 'number', description: 'Radius of a fully bloomed cell. Defaults to 3.72.' },
      { name: 'minDotRadius', type: 'number', description: 'Radius of a cell at rest. Defaults to 0.45.' },
      { name: 'influenceRadius', type: 'number', description: 'How far from the pointer, in px, a cell still responds. Defaults to 76.' },
      { name: 'trailLifetime', type: 'number', description: 'How long a bloomed cell takes to decay, in ms. Defaults to 970.' },
      { name: 'color', type: 'string | null', description: 'One colour for every cell, overriding the light/dark pair. Null by default.' },
      { name: 'darkColor', type: 'string', description: 'Cell colour on a dark surface. Defaults to white.' },
      { name: 'lightColor', type: 'string', description: 'Cell colour on a light surface. Defaults to black.' },
      { name: 'backgroundColor', type: 'string', description: 'Fill painted under the field. Defaults to transparent.' },
      { name: 'shape', type: "'dot' | 'pixel'", description: 'Discs, or hard square pixels. Defaults to dot.' },
      { name: 'dither', type: 'number', description: '0 for a smooth halftone, 1 for pronounced ordered dithering. Defaults to 1.' },
      { name: 'shimmer', type: 'number', description: 'Strength of the motion-driven silver highlights, 0-1. Defaults to 0.9.' },
      { name: 'fullscreen', type: 'boolean', description: 'Track the whole document rather than the wrapper.' },
      { name: 'disabled', type: 'boolean', description: 'Stop painting entirely.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the wrapper.' },
      { name: 'style', type: 'CSSProperties', description: 'Inline styles merged onto the wrapper.' },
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
  'liquid-glass-nav': {
    description: 'A floating pill of refracted glass with a theme switch at the end. The current page sits raised on a disc of its own, and every button names itself in a small tooltip on hover and on keyboard focus.',
    interaction: 'Hover or tab through the icons: each names itself under the pill, and the one you pick rises onto its disc. The switch at the end flips the stage behind it, so you can see the glass against both tones. Drag the page behind it and the rim bends what passes under.',
    props: [
      { name: 'items', type: 'LiquidGlassNavItem[]', description: 'Label, optional id, icon and href per button. Defaults to four pages.' },
      { name: 'active', type: 'string', description: 'The id (or label) of the current page. Leave it out and the nav holds its own.' },
      { name: 'onSelect', type: '(id: string) => void', description: 'Called with the id of the button that was picked.' },
      { name: 'theme', type: "'light' | 'dark'", description: 'Which tone the pill is drawn for. Leave it out and the switch holds its own.' },
      { name: 'onToggleTheme', type: "(next: 'light' | 'dark') => void", description: 'Called with the tone the switch moved to.' },
      { name: 'showThemeToggle', type: 'boolean', description: 'Drop the switch and the divider before it. Default true.' },
    ],
  },
  'reading-progress-pill': {
    description: 'A reading pill of refracted glass: a ring that fills as you read, a label that follows the section you are in, and a click that takes you back to the top. The label is read off the page, so a long article needs no table of contents to feed it.',
    interaction: 'Scroll the article. The ring fills with how far through you are, and the label changes to the last heading that has passed the reading line. Click the pill to go back to the top - smoothly, unless the reader asked for reduced motion.',
    props: [
      { name: 'scrollRef', type: 'RefObject<HTMLElement>', description: 'The scrolling element to measure. Leave it out and the pill measures the window.' },
      { name: 'contentRef', type: 'RefObject<HTMLElement>', description: 'Where the headings live. Defaults to the scrolling element.' },
      { name: 'headingSelector', type: 'string', description: "Which headings name a section. Default 'h2'." },
      { name: 'fallbackLabel', type: 'string', description: 'Shown before the first heading has passed the line.' },
      { name: 'line', type: 'number', description: 'How far down the viewport a heading counts as current, 0 to 1. Default 0.4.' },
      { name: 'theme', type: "'light' | 'dark'", description: 'Which tone the pill is drawn for.' },
    ],
  },

  'pill-trail-cursor': {
    description: 'A cursor trail of small word pills. Sixteen tags follow the pointer down an elastic spring chain, newer ones drawn over older ones, every pill kept strictly horizontal so the ribbon reads as a sentence rather than a swarm.',
    interaction: 'Move the pointer across the area. Moving fast stretches the chain and spreads the pills apart; slowing down lets them gather back over one another. Leave the area and the trail settles and fades.',
    props: [
      { name: 'words', type: 'string[]', description: 'The labels cycled through the trail. Defaults to the biotech set.' },
      { name: 'colors', type: 'string[]', description: 'Pill fill colours, cycled alongside the words.' },
      { name: 'trailLength', type: 'number', description: 'How many pills are in the chain. Default 16.' },
      { name: 'spacing', type: 'number', description: 'Resting gap between pills in px. Default 26.' },
      { name: 'followEase', type: 'number', description: 'How tightly each pill chases the one ahead, 0 to 1. Default 0.32.' },
      { name: 'pillHeight', type: 'number', description: 'Pill height in px. Default 26.' },
      { name: 'fontSize', type: 'number', description: 'Label size in px. Default 11.5.' },
      { name: 'containerRef', type: 'RefObject<HTMLElement>', description: 'Track the pointer inside this element instead of the wrapper.' },
      { name: 'children', type: 'ReactNode', description: 'What the trail is drawn over.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the wrapper.' },
    ],
  },
  'pill-expand-navbar': {
    description: 'A dark rounded bar of five icon-only tabs that widen to show their label. Only the tab under the pointer, or the one that is current, opens; the rest stay collapsed, so the bar keeps its compact shape.',
    interaction: 'Hover or focus a tab and it springs open to reveal its label beside the icon, pushing the others along. Click to make it the current tab, which stays open once the pointer leaves.',
    props: [],
  },
  'dark-mode-mobile-navbar': {
    description: 'A floating white capsule toolbar of five round icon buttons sized for a phone. The current item sits on a solid dark disc that glides between buttons as one shared element rather than fading in and out per button.',
    interaction: 'Tap or click any icon and the dark disc springs across to it, the icon beneath flipping to its light treatment as the disc arrives. The theme button swaps the stage behind the bar.',
    props: [],
  },
  'glass-action-dock': {
    description: 'A dark pill of blurred glass holding six round icon buttons, two of them carrying a small blue notification dot. One tooltip and one circular highlight are shared by the whole dock, so both travel between icons instead of appearing and disappearing.',
    interaction: 'Hover an icon: the highlight slides under it and the tooltip glides over to it, cross-fading its label on the way. Move off the dock and both retire together.',
    props: [],
  },
  'skeleton-nav-reveal': {
    description: 'A nav caught mid-load: four pill placeholders under a lilac shimmer sweep, each hiding a real destination. The labels are not gone, only waiting, and hovering is what reveals them.',
    interaction: 'Hover a placeholder and a black pill floats above it with the icon and label it stands for. The tooltip is one shared element, so it travels between placeholders on the same spring rather than popping in at each.',
    props: [],
  },
  'share-sheet-toolbar': {
    description: 'A light pill toolbar of five actions - send, delete, share, invite and save - where every icon, not just the highlighted one, owns a small popover of its own two or three choices.',
    interaction: 'Hover any icon to float its card above the bar, pointed at the button it belongs to. Move sideways to another icon and the card follows to it; move away and it closes.',
    props: [],
  },
  'animated-search-demo': {
    description: 'A search capsule that idles as a 64px circle holding nothing but the magnifier, and springs open into a full 420px field with placeholder text and a ⌘K badge when it is wanted.',
    interaction: 'Hover or focus the circle and it stretches open, the placeholder and shortcut badge arriving a beat behind the width. Type to search; move away and it closes back to the circle.',
    props: [
      { name: 'mode', type: "'light' | 'dark'", description: 'Which tone to draw. Leave it out and it reads the surrounding theme.' },
      { name: 'placeholder', type: 'string', description: "Placeholder text in the open state. Default 'Search for something...'." },
      { name: 'onSearch', type: '(query: string) => void', description: 'Called with the current query as it is typed.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the capsule.' },
    ],
  },
  'receipt-printer': {
    description: 'A thermal printer rendered in WebGL: cream paper with its own grain and lighting feeds out of the slot a line at a time, simulated as a mass-spring cloth sheet under a custom shader rather than animated as a picture of paper.',
    interaction: 'Press Print receipt and the sheet feeds out line by line while the LED blinks red, turning green with a burst of confetti when it finishes. Drag the sheet to bend it; pull down firmly and it tears off at the slot along a serrated edge, flutters away, and the printer runs a duplicate copy.',
    props: [
      { name: 'invoice', type: 'Invoice', description: 'The lines printed on the receipt. Defaults to the demo invoice.' },
      { name: 'paperWidth', type: 'number', description: 'Paper width in px. Default 300.' },
      { name: 'autoPrint', type: 'boolean', description: 'Start printing on mount instead of waiting for the button.' },
      { name: 'printLabel', type: 'string', description: "Text on the print button. Default 'Print receipt'." },
      { name: 'confetti', type: 'boolean', description: 'Pop confetti when the print finishes. Default true.' },
      { name: 'printCopyAfterTear', type: 'boolean', description: 'Print a duplicate once a sheet is torn off. Default true.' },
      { name: 'lineMs', type: 'number', description: 'Milliseconds per printed line. Default 60.' },
      { name: 'onPrinted', type: '() => void', description: 'Called when the receipt has finished feeding out.' },
      { name: 'onTear', type: '() => void', description: 'Called when the sheet is torn off at the slot.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the root element.' },
    ],
  },
  'marbled-fluid-orb': {
    description: 'A thinking indicator whose orb is a WebGL sphere of marbled silk - coral, rose, apricot and lilac folded through domain-warped 3D noise, lit so the colour appears to come from under the surface rather than off it.',
    interaction: 'Ambient. The fluid keeps turning on its own; nothing responds to the cursor. Pair it with your own status text and hide it when the answer arrives.',
    props: [
      { name: 'size', type: 'number', description: 'Orb diameter in px. Default 40.' },
      { name: 'speed', type: 'number', description: 'How fast the fluid turns. Default 1.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the canvas wrapper.' },
    ],
  },
  'particle-morph-orb': {
    description: 'A reasoning indicator built from points rather than a surface: around 1,800 luminous particles held in a sphere and pushed around by 3D noise harmonics, bright where the mesh folds over itself.',
    interaction: 'Ambient. The particle field keeps morphing on its own with no cursor interaction. Pair it with your own status text and hide it when the answer arrives.',
    props: [
      { name: 'size', type: 'number', description: 'Orb diameter in px. Default 56.' },
      { name: 'speed', type: 'number', description: 'How fast the mesh morphs. Default 1.' },
      { name: 'pointCount', type: 'number', description: 'How many particles make up the orb. Default 1800.' },
      { name: 'className', type: 'string', description: 'Extra classes merged onto the canvas wrapper.' },
    ],
  },
};

export function getComponentDoc(slug) {
  return componentDocs[slug] || null;
}
