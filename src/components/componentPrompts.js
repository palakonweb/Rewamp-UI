/**
 * The AI prompt for every component: a brief that has Claude, Cursor, v0 or
 * any coding agent *make* the component from nothing. It carries no source and
 * no install step; the Code tab is where the finished files are.
 *
 * Joined from two places so neither repeats the other:
 *   - what it is, how it behaves, its props -> componentDocs.js
 *   - how to construct it                   -> componentRecipes.js
 */
import { getComponentRecipe } from './componentRecipes.js';

const UI_COLOURS = [
  'Black, white and pure neutral greys, with one blue accent: #007AFF on light surfaces and #4DA3FF on dark ones.',
  'Use #0071EB for a blue fill under white text. Use the accent only for the active state, the primary action, progress and the focus ring.',
];

const list = (items) => items.map((item) => `- ${item}`);
const steps = (items) => items.map((item, i) => `${i + 1}. ${item}`);

/**
 * @param {object} input
 * @param {string} input.slug    registry name
 * @param {string} input.title   gallery title
 * @param {object} [input.doc]   componentDocs entry
 * @returns {string} '' when the component has no recipe
 */
export function buildComponentPrompt({ slug, title, doc }) {
  const recipe = getComponentRecipe(slug);
  if (!recipe) return '';

  const { palette, colours, packages, build, check } = recipe;
  const isBackground = /background|aurora|wave|warp|beams/.test(slug);
  const uses = packages.length ? `, using ${packages.join(' and ')}` : ' and no other packages';
  const out = [
    `Build a "${title}" component from scratch in React with TypeScript and Tailwind CSS${uses}.`,
    'Write one self-contained, production-ready file. Match the behaviour, measurements and timing below.',
  ];

  if (doc?.description) out.push('', '## What to make', doc.description);
  if (doc?.interaction) out.push('', '## How it behaves', doc.interaction);
  out.push('', '## How to build it', ...steps(build));

  out.push('', '## Props');
  if (doc?.props?.length) {
    out.push(...doc.props.map((p) => `- \`${p.name}\` (\`${p.type}\`): ${p.description}`));
    out.push('', 'Give every prop a sensible default, so the component renders well with none set.');
  } else {
    out.push('None are required. Keep the content and the main settings in constants at the top of the file, and accept a `className`.');
  }

  out.push('', '## Colour and type');
  if (palette === 'own') {
    out.push(`- Palette: ${colours}.`);
    if (!isBackground) out.push('- Keep any surrounding interface black, white and neutral grey, with #007AFF (#4DA3FF on dark) as its accent.');
  } else {
    out.push(...list(UI_COLOURS));
  }
  if (!isBackground) out.push('- Use the system interface font (SF Pro on Apple devices): regular for text, semibold for labels.');

  out.push('', '## It is done when');
  out.push(...list([
    check,
    isBackground
      ? 'It fills its parent at any size, follows resizes with a ResizeObserver, stays sharp on high-density screens (pixel ratio capped at 2) and lets clicks through to the content above it.'
      : 'It fits from 320px to desktop widths with nothing cropped, overlapping or scrolling sideways, and looks right on light and dark backgrounds.',
    isBackground
      ? 'It is hidden from assistive technology with aria-hidden, and pauses when it is off screen or the tab is hidden.'
      : 'It works with a mouse, touch and the keyboard where it is interactive, with correct roles, accessible names and a visible focus ring.',
    'With prefers-reduced-motion it shows a calm, static or instant version.',
    'It cleans up every listener, observer, timer and animation frame on unmount, and logs no errors.',
  ]));

  return out.join('\n');
}
