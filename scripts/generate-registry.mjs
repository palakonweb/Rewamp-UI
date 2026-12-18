// One-off generator: reads docsRegistry.js's makeLazy(...) calls and emits a
// registry/<slug>.json manifest for every component, resolving the real
// implementation file (not the *Showcase wrapper) and its npm dependencies.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const UI_DIR = path.join(ROOT, 'src/components/ui');
const REGISTRY_DIR = path.join(ROOT, 'registry');
const DOCS_REGISTRY = path.join(ROOT, 'src/components/docsRegistry.js');

const SHARED_FILE_TO_SLUG = {
  Skeleton: 'skeleton',
  ErrorBoundary: 'error-boundary',
  CanvasShimmerSkeleton: 'canvas-shimmer-skeleton',
};

// Showcases whose implementation is not a file named after them. The GraphKit
// charts are five gallery entries over one kit file, so without this each one
// would fall back to shipping its own showcase plus GraphKitFrame, a docs-only
// scaffold nobody should install.
const IMPLEMENTATION_ALIAS = {
  DotPlanChart: 'GraphKit',
  AreaChart: 'GraphKit',
  GrowthChart: 'GraphKit',
  GlowCashChart: 'GraphKit',
  TrafficGlobe: 'GraphKit',
  DitherEffort: 'ThinkingEffort',
  LiquidEffort: 'ThinkingEffort',
};

const EXTS = ['.tsx', '.jsx', '.ts', '.js'];

function findFile(baseName) {
  for (const ext of EXTS) {
    const p = path.join(UI_DIR, `${baseName}${ext}`);
    if (fs.existsSync(p)) return p;
  }
  return null;
}

function extractDependencies(source) {
  const deps = new Set();
  const registryDeps = new Set();
  // Local helper modules the implementation imports (e.g. status-core). They
  // are not components of their own, so they ship as extra files alongside it
  // rather than as a registry dependency - without this, installing a
  // component that imports one would land a broken file.
  const localFiles = new Set();
  const importRegex = /(?:^|\n)\s*import[^'"]*from\s+['"]([^'"]+)['"]/g;
  let m;
  while ((m = importRegex.exec(source)) !== null) {
    const spec = m[1];
    if (spec.startsWith('.')) {
      const base = path.basename(spec).replace(/\.(tsx|jsx|ts|js)$/, '');
      if (SHARED_FILE_TO_SLUG[base]) {
        registryDeps.add(SHARED_FILE_TO_SLUG[base]);
      } else {
        const resolved = findFile(base);
        if (resolved) localFiles.add(path.basename(resolved));
      }
      continue;
    }
    if (spec === 'react' || spec === 'react-dom') continue;
    const root = spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0];
    deps.add(root);
  }
  return {
    npmDependencies: [...deps],
    registryDependencies: [...registryDeps],
    localFiles: [...localFiles],
  };
}

function parseMakeLazyCalls(text) {
  const calls = [];
  // Track the enclosing category's `id: '...'` as we scan top-to-bottom.
  const lineRegex = /id:\s*'([^']+)'|makeLazy\(\s*'((?:[^'\\]|\\.)*)'\s*,\s*'((?:[^'\\]|\\.)*)'\s*,\s*\(\)\s*=>\s*import\(['"]\.\/ui\/([^'"]+)['"]\)\s*,\s*'([^']+)'\s*\)/g;
  let m;
  let currentCategory = 'components';
  while ((m = lineRegex.exec(text)) !== null) {
    if (m[1]) {
      currentCategory = m[1];
      continue;
    }
    calls.push({ title: m[2], slug: m[3], importPath: m[4], fileName: m[5], category: currentCategory });
  }
  return calls;
}

function main() {
  const text = fs.readFileSync(DOCS_REGISTRY, 'utf8');
  const calls = parseMakeLazyCalls(text);
  console.log(`Found ${calls.length} components in docsRegistry.js`);

  fs.mkdirSync(REGISTRY_DIR, { recursive: true });

  const results = { written: [], skipped: [] };

  for (const { slug, fileName, category } of calls) {
    const baseName = fileName.replace(/Showcase$/, '');
    const implName = IMPLEMENTATION_ALIAS[baseName] ?? baseName;
    let sourceFile = baseName !== fileName ? findFile(implName) : null;
    let isSelfContained = false;
    if (!sourceFile) {
      sourceFile = findFile(fileName);
      isSelfContained = true;
    }

    if (!sourceFile) {
      results.skipped.push({ slug, reason: 'no source file found', fileName });
      continue;
    }

    const source = fs.readFileSync(sourceFile, 'utf8');
    const { npmDependencies, registryDependencies, localFiles } =
      extractDependencies(source);
    const targetName = path.basename(sourceFile);

    const manifest = {
      name: slug,
      category,
      npmDependencies,
      registryDependencies,
      files: [
        {
          source: `src/components/ui/${targetName}`,
          target: targetName,
        },
        ...localFiles
          .filter((f) => f !== targetName)
          .map((f) => ({ source: `src/components/ui/${f}`, target: f })),
      ],
    };

    const outPath = path.join(REGISTRY_DIR, `${slug}.json`);
    fs.writeFileSync(outPath, JSON.stringify(manifest, null, 2) + '\n', 'utf8');
    results.written.push({ slug, targetName, isSelfContained, npmDependencies });
  }

  console.log(`\nWritten: ${results.written.length}`);
  console.log(`Skipped: ${results.skipped.length}`);
  if (results.skipped.length) {
    console.log(JSON.stringify(results.skipped, null, 2));
  }
}

main();
