/**
 * The AI prompt for every component: one block of text a visitor pastes into
 * Claude, Cursor, v0 or any coding agent to have the component added to their
 * own project.
 *
 * Built, not hand-written, on purpose. Every part of it comes from something
 * the drawer already shows and that is kept accurate elsewhere:
 *   - what it is, how it behaves, its props  -> componentDocs.js
 *   - the usage snippet                      -> componentUsage.js
 *   - the files, their paths, the packages   -> registry/<slug>.json, the
 *                                              same manifest `rewampui add`
 *                                              installs from
 * so a prompt can never describe a component the code no longer matches, and
 * a new component gets one the moment it has docs.
 */

const fence = (lang, text) => {
  // A source that itself contains ``` would close the fence early.
  const ticks = /```/.test(text) ? '````' : '```';
  return `${ticks}${lang}\n${text.trim()}\n${ticks}`;
};

const langFor = (fileName = '') => {
  if (/\.css$/.test(fileName)) return 'css';
  if (/\.tsx$/.test(fileName)) return 'tsx';
  if (/\.ts$/.test(fileName)) return 'ts';
  if (/\.js$/.test(fileName)) return 'js';
  return 'jsx';
};

/**
 * @param {object} input
 * @param {string} input.slug       registry name, for `rewampui add <slug>`
 * @param {string} input.title      gallery title
 * @param {object} [input.doc]      componentDocs entry
 * @param {{path: string, code: string}[]} [input.files]
 *        every file `rewampui add <slug>` writes, registry dependencies
 *        included, each with the path it lands at in the user's project
 * @param {string[]} [input.packages] npm packages those files import
 * @param {string} [input.usage]    usage snippet
 * @returns {string}
 */
export function buildComponentPrompt({
  slug,
  title,
  doc,
  files = [],
  packages = [],
  usage = '',
}) {
  const name = title || 'Component';
  // React itself is already there in any project this goes into.
  const install = [...new Set(packages)].filter((d) => d && d !== 'react' && d !== 'react-dom');
  const out = [];

  out.push(
    `Add the "${name}" component from RewampUI to this project.`,
    '',
    'It is a React component styled with Tailwind CSS. Integrate it as written: keep its animation timing, easing, colours and reduced-motion handling exactly as they are, and change only what is needed to fit this codebase (import paths, the `@/` alias, "use client" for Next.js App Router).',
  );

  if (doc?.description) out.push('', '## What it is', doc.description);
  if (doc?.interaction) out.push('', '## How it behaves', doc.interaction);

  out.push('', '## Props');
  if (doc?.props?.length) {
    for (const p of doc.props) out.push(`- \`${p.name}\` (\`${p.type}\`): ${p.description}`);
  } else {
    out.push('None. It is a self-contained component; render it as is.');
  }

  out.push('', '## Steps');
  const steps = [
    'Check the project for React and Tailwind CSS. If Tailwind is missing, set it up first, following the official guide for this framework.',
    files.length > 1
      ? `Create these ${files.length} files with the contents below, creating folders as needed: ${files.map((f) => `\`${f.path}\``).join(', ')}. They import each other by relative path, so keep them side by side as listed. (Or run \`npx rewampui@latest add ${slug}\`, which writes the same files.)`
      : `Create \`${files[0]?.path}\` with the contents below, creating the folder if needed. (Or run \`npx rewampui@latest add ${slug}\`, which writes the same file.)`,
    install.length
      ? `Install the packages it imports, with the project's package manager: \`npm install ${install.join(' ')}\`.`
      : 'It needs no packages beyond React.',
    'Render it where it belongs, following the usage example. Give it a parent with a real height if it fills its container.',
    'Run the project and check it renders without console errors, in light and dark mode if the project has both.',
  ];
  steps.forEach((s, i) => out.push(`${i + 1}. ${s}`));

  for (const f of files) out.push('', `## File: ${f.path}`, fence(langFor(f.path), f.code));
  if (usage) out.push('', '## Usage', fence('tsx', usage));

  return out.join('\n');
}
