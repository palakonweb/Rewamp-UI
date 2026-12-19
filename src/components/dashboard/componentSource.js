/**
 * Raw source resolution for a component's docs page.
 *
 * Lifted out of RewampShowcase so the docs layout and anything else that needs
 * a component's real code can share one implementation: the glob, the path
 * resolver, the *Source export parser, and the hook that ties them together.
 *
 * Every file is fetched lazily (Vite code-splits each `?raw` glob entry), so
 * importing this module costs nothing until a page actually asks for source.
 */
import { useEffect, useMemo, useState } from 'react';

const RAW_JS_MODULES = import.meta.glob('../ui/**/*.{jsx,tsx,js,ts}', { query: '?raw', import: 'default' });
const RAW_CSS_MODULES = import.meta.glob('../ui/**/*.css', { query: '?raw', import: 'default' });

/** Robust resolver for glob keys in Vite dev and production build. */
export function resolveRawPath(entry, slug) {
  const allKeys = Object.keys(RAW_JS_MODULES);
  if (!allKeys.length) return null;

  // 1. Explicit fileName from the docsRegistry entry (e.g. 'TrafficGlobeShowcase')
  if (entry?.fileName) {
    const fn = entry.fileName.replace(/\.(jsx|tsx|js|ts)$/, '');
    const directMatch = allKeys.find(
      (k) => k.endsWith(`/${fn}.jsx`) || k.endsWith(`/${fn}.tsx`) || k.endsWith(`/${fn}.js`) || k.endsWith(`/${fn}.ts`)
    );
    if (directMatch) return directMatch;
  }

  // 2. Parse the lazy importFn's own source for the path it imports
  if (typeof entry?.importFn === 'function') {
    const str = entry.importFn.toString();
    const match = str.match(/['"]([^'"]*(?:ui\/|\/ui\/)[^'"]+)['"]/);
    if (match) {
      const clean = match[1].split('?')[0].replace(/\.(jsx|tsx|js|ts)$/, '');
      const base = clean.slice(clean.lastIndexOf('/') + 1);
      const matchKey = allKeys.find(
        (k) => k.endsWith(`/${base}.jsx`) || k.endsWith(`/${base}.tsx`) || k.endsWith(`/${base}.js`) || k.endsWith(`/${base}.ts`)
      );
      if (matchKey) return matchKey;
    }
  }

  // 3. Match by normalized slug (e.g. "traffic-globe" -> "trafficglobe")
  const targetSlug = (slug || entry?.slug || '').replace(/[^a-z0-9]/gi, '').toLowerCase();
  const targetTitle = (entry?.title || '').replace(/[^a-z0-9]/gi, '').toLowerCase();

  if (targetSlug && (targetSlug.includes('folder') || targetTitle.includes('folder'))) {
    const folderMatch = allKeys.find((k) => k.includes('FrostedFolderCardShowcase') || k.includes('FrostedFolderCard'));
    if (folderMatch) return folderMatch;
  }

  if (targetSlug) {
    for (const k of allKeys) {
      const baseName = k.slice(k.lastIndexOf('/') + 1).replace(/\.(jsx|tsx|js|ts)$/, '');
      const normBase = baseName.replace(/[^a-z0-9]/gi, '').toLowerCase();
      const normWithoutShowcase = normBase.replace('showcase', '').replace('background', '');

      if (
        normBase === targetSlug ||
        normBase === `${targetSlug}showcase` ||
        normBase === `${targetSlug}backgroundshowcase` ||
        normWithoutShowcase === targetSlug ||
        (targetTitle && (normBase === targetTitle || normBase === `${targetTitle}showcase` || normWithoutShowcase === targetTitle))
      ) {
        return k;
      }
    }

    // Substring fallback
    for (const k of allKeys) {
      const baseName = k.slice(k.lastIndexOf('/') + 1).replace(/\.(jsx|tsx|js|ts)$/, '');
      const normBase = baseName.replace(/[^a-z0-9]/gi, '').toLowerCase();
      if (normBase.includes(targetSlug) || (targetSlug.length > 4 && targetSlug.includes(normBase.replace('showcase', '')))) {
        return k;
      }
    }
  }

  return null;
}

/**
 * Any additional local component file the showcase itself imports (e.g. a
 * Showcase wraps a separate `./ui/RealComponent`), so the code view isn't just
 * the thin showcase wrapper.
 */
export function extractLocalImportPaths(source, currentPath) {
  if (!source || typeof source !== 'string') return [];
  const dir = currentPath.slice(0, currentPath.lastIndexOf('/'));
  const matches = [...source.matchAll(/from\s+['"](\.\/[^'"]+)['"]/g)];
  /* GraphKitFrame and StatusDemoFrame are docs-only staging around the real
     component - the registry never installs them - so keep them out of the
     code view, or the first thing a reader copies is scaffolding. */
  const ignoreList = ['Source', 'Prompt', 'BackgroundHeroOverlay', 'Skeleton', 'ErrorBoundary', 'Preloader', 'ThemeToggle', 'CanvasShimmerSkeleton', 'GraphKitFrame', 'StatusDemoFrame'];
  return matches
    .map((m) => m[1])
    .filter((p) => !ignoreList.some((ign) => p.includes(ign)))
    .map((p) => `${dir}/${p.replace(/^\.\//, '')}`);
}

/** Extract *Source file imports from a showcase file's raw text. */
export function extractSourceImportPaths(source, currentPath) {
  if (!source || typeof source !== 'string') return [];
  const dir = currentPath.slice(0, currentPath.lastIndexOf('/'));
  const matches = [...source.matchAll(/from\s+['"](\.\/[^'"]+Source[^'"]*)['"]/g)];
  return matches.map((m) => m[1]).map((p) => `${dir}/${p.replace(/^\.\//, '')}`);
}

/**
 * Parse exported template-literal strings (*Code, *Usage, *Prompt) from a raw
 * Source file. Most Showcase files instead declare an unexported
 * `const promptContent = \`...\`;` at the top - that's the component's one-line
 * design description, so it counts as the prompt too.
 */
export function parseSourceExports(rawText) {
  const result = { code: '', usage: '', prompt: '' };
  if (!rawText || typeof rawText !== 'string') return result;
  const exportRegex = /export\s+const\s+(\w+(?:Code|Usage|Prompt))\s*=\s*`([\s\S]*?)`;/g;
  let m;
  while ((m = exportRegex.exec(rawText)) !== null) {
    const name = m[1];
    const value = m[2];
    if (name.endsWith('Code')) result.code = value;
    else if (name.endsWith('Usage')) result.usage = value;
    else if (name.endsWith('Prompt')) result.prompt = value;
  }

  if (!result.prompt) {
    const localPromptRegex = /const\s+(\w*[Pp]rompt\w*)\s*=\s*`([\s\S]*?)`;/;
    const localMatch = localPromptRegex.exec(rawText);
    if (localMatch) result.prompt = localMatch[2];
  }

  return result;
}

export function extractDependencies(sources) {
  const deps = new Set();
  for (const src of sources) {
    if (!src || typeof src !== 'string') continue;
    const matches = [...src.matchAll(/(?:^|\n)\s*import[^'"]*from\s+['"]([^'".][^'"]*)['"]/g)];
    for (const m of matches) {
      const pkg = m[1];
      if (pkg === 'react' || pkg === 'react-dom') continue;
      const root = pkg.startsWith('@') ? pkg.split('/').slice(0, 2).join('/') : pkg.split('/')[0];
      deps.add(root);
    }
  }
  return [...deps];
}

export const EMPTY_SOURCE = { code: '', css: '', usage: '', prompt: '', dependencies: [], fileName: '', loading: false };

function fallbackUsage(componentName) {
  return `import ${componentName} from './${componentName}';\n\nexport default function Example() {\n  return (\n    <div className="w-full h-full flex items-center justify-center p-8">\n      <${componentName} />\n    </div>\n  );\n}`;
}

/**
 * Load the real source (+ any CSS + dependency list) for one component.
 * `enabled: false` short-circuits to the empty state, for views (the docs prose,
 * the gallery index) that have no single component to show code for.
 */
export function useComponentSource(entry, slug, enabled = true) {
  /* Keyed by slug, so a result never leaks into the next component's page
     while its own source is still in flight. Everything else - the empty
     state, the no-source-file fallback, "loading" - is derived below rather
     than set from inside the effect. */
  const [loaded, setLoaded] = useState({ slug: null, data: null });

  const mainPath = useMemo(() => (enabled ? resolveRawPath(entry, slug) : null), [enabled, entry, slug]);

  const fallback = useMemo(() => {
    const title = entry?.title || 'Component';
    return {
      code: `// Source for ${title}\n// Please see documentation for full props and configuration.`,
      css: '',
      usage: fallbackUsage(title.replace(/\s+/g, '')),
      prompt: '',
      dependencies: [],
      fileName: '',
      loading: false,
    };
  }, [entry]);

  useEffect(() => {
    if (!enabled || !mainPath) return undefined;

    const title = entry?.title || 'Component';
    const componentName = title.replace(/\s+/g, '');
    let cancelled = false;

    (async () => {
      try {
        const mainSource = await RAW_JS_MODULES[mainPath]();
        const localPaths = extractLocalImportPaths(mainSource, mainPath);
        const sourcePaths = extractSourceImportPaths(mainSource, mainPath);

        // 1. The actual reusable component files, not the Showcase wrapper
        const localSources = [];
        for (const rawRel of localPaths) {
          const candidates = [`${rawRel}.jsx`, `${rawRel}.tsx`, `${rawRel}.js`, `${rawRel}.ts`, rawRel];
          const match = candidates.find((p) => RAW_JS_MODULES[p]);
          if (match) localSources.push(await RAW_JS_MODULES[match]());
        }

        // 2. *Source files and their *Code/*Usage/*Prompt exports
        let sourceCode = '';
        let sourceUsage = '';
        let sourcePrompt = '';
        for (const rawRel of sourcePaths) {
          const candidates = [`${rawRel}.ts`, `${rawRel}.js`, `${rawRel}.tsx`, `${rawRel}.jsx`, rawRel];
          const match = candidates.find((p) => RAW_JS_MODULES[p]);
          if (match) {
            const parsed = parseSourceExports(await RAW_JS_MODULES[match]());
            if (parsed.code) sourceCode = parsed.code;
            if (parsed.usage) sourceUsage = parsed.usage;
            if (parsed.prompt) sourcePrompt = parsed.prompt;
          }
        }

        if (!sourcePrompt) {
          const mainParsed = parseSourceExports(mainSource);
          if (mainParsed.prompt) sourcePrompt = mainParsed.prompt;
        }

        // 3. CSS beside the showcase or the component
        const cssCandidates = [mainPath, ...localPaths].map((p) => p.replace(/\.(jsx|tsx|js|ts)$/, '.css'));
        let cssText = '';
        for (const cssPath of cssCandidates) {
          if (RAW_CSS_MODULES[cssPath]) cssText += await RAW_CSS_MODULES[cssPath]();
        }

        // 4. The best code to show
        let finalCode = '';
        const allRawSources = [mainSource, ...localSources];
        const isRealComponent =
          sourceCode && /(?:export\s+(?:default\s+)?)?(?:function|class|const\s+\w+\s*=\s*(?:\(|React))/.test(sourceCode);

        if (sourceCode && isRealComponent) {
          finalCode = sourceCode;
        } else if (localSources.length > 0) {
          finalCode = localSources.join('\n\n// ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ── ──\n\n');
          if (sourceCode && !isRealComponent && !sourceUsage) sourceUsage = sourceCode;
        } else {
          finalCode = mainSource;
        }

        if (!sourceUsage) sourceUsage = fallbackUsage(componentName);

        /* No guessed dependencies: plenty of these components are plain
           React and canvas, and listing lucide-react/framer-motion for them
           told readers to install packages the component never imports. An
           empty list renders as "none", which is the truth. */
        const deps = extractDependencies(allRawSources);

        if (!cancelled) {
          setLoaded({
            slug,
            data: {
              code: finalCode,
              css: cssText,
              usage: sourceUsage,
              prompt: sourcePrompt,
              dependencies: deps,
              // The file the code actually came from, so the viewer's label is
              // the real filename rather than one guessed from the title.
              fileName: (localPaths.length && localSources.length ? localPaths[0] : mainPath).split('/').pop(),
              loading: false,
            },
          });
        }
      } catch (err) {
        console.error('Failed to load source for component:', err);
        if (!cancelled) setLoaded({ slug, data: { ...EMPTY_SOURCE } });
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [enabled, entry, slug, mainPath]);

  if (!enabled) return EMPTY_SOURCE;
  if (loaded.slug === slug && loaded.data) return loaded.data;
  if (!mainPath) return fallback;
  return { ...EMPTY_SOURCE, loading: true };
}
