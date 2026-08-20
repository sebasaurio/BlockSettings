// tools/build-dist.mjs — Genera los artefactos browser commiteables a partir
// de las fuentes ESM (data/bsg-core/ + data/bsg-data.mjs + data/sqx-mapper.mjs).
//
// El frontend (index.html) NO tiene build step de runtime: carga los IIFE
// generados (data/dist/*.js) como scripts clásicos, compatible con file://.
// Este script es solo una herramienta de desarrollo; los dist se commitean.
//
// Uso:
//   node tools/build-dist.mjs            → regenera data/dist/*.js
//   node tools/build-dist.mjs --check    → falla si el dist no está al día
//                                          (usado por test_core_parity.mjs)

import { build } from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DIST = resolve(ROOT, 'data', 'dist');

const BANNER = `// ⚠ GENERATED FILE — DO NOT EDIT.
// Source of truth: data/bsg-core/ (barrel index.mjs) + data/bsg-data.mjs
// Regenerate with: node tools/build-dist.mjs
`;

// Backwards-compat: window.BSG_DATA = constantes de catálogo (antes en
// data/bsg-data.js, wrapper manual que generaba drift).
const BSG_DATA_FOOTER = `
(function () {
  window.BSG_DATA = {
    SYMBOL_LIST: BSG_CORE.SYMBOL_LIST,
    TF_OPTIONS: BSG_CORE.TF_OPTIONS,
    STRATEGY_MODES: BSG_CORE.STRATEGY_MODES,
    INDICATORS: BSG_CORE.INDICATORS,
    KITS: BSG_CORE.KITS,
    BLOCK_CATALOG: BSG_CORE.BLOCK_CATALOG,
    TYPE_NAMES: BSG_CORE.TYPE_NAMES,
    IND_NAME: BSG_CORE.IND_NAME,
    DIRECTION_OPTIONS: BSG_CORE.DIRECTION_OPTIONS,
  };
})();
`;

const SQX_BANNER = `// ⚠ GENERATED FILE — DO NOT EDIT.
// Source of truth: data/sqx-mapper.mjs
// Regenerate with: node tools/build-dist.mjs
`;

async function buildBundle({ entry, globalName, banner, footer, outfile, write }) {
  const result = await build({
    entryPoints: [entry],
    bundle: true,
    format: 'iife',
    globalName,
    platform: 'browser',
    target: ['es2020'],
    banner: { js: banner },
    footer: footer ? { js: footer } : undefined,
    write,
    outfile: write ? outfile : undefined,
    logLevel: 'silent',
  });
  return result;
}

export async function buildDist({ check = false } = {}) {
  mkdirSync(DIST, { recursive: true });

  const artifacts = [
    {
      entry: resolve(ROOT, 'data/bsg-core/index.mjs'),
      globalName: 'BSG_CORE',
      banner: BANNER,
      footer: BSG_DATA_FOOTER,
      outfile: resolve(DIST, 'bsg-core.js'),
    },
    {
      entry: resolve(ROOT, 'data/sqx-mapper.mjs'),
      globalName: 'SQX_MAPPER',
      banner: SQX_BANNER,
      footer: null,
      outfile: resolve(DIST, 'sqx-mapper.js'),
    },
  ];

  const problems = [];
  for (const a of artifacts) {
    const out = check ? await buildBundle({ ...a, write: false }) : await buildBundle({ ...a, write: true });
    const text = check ? out.outputFiles[0].text : readFileSync(a.outfile, 'utf8');
    if (check) {
      const existing = readFileSync(a.outfile, 'utf8');
      if (existing !== text) problems.push(a.outfile);
    }
    console.log(`${check ? 'check' : 'wrote'} ${a.outfile.replace(ROOT + '\\', '')} (${text.length} bytes)`);
  }

  if (check && problems.length) {
    console.error('\nDIST OUT OF DATE:');
    for (const p of problems) console.error('  - ' + p);
    console.error('Run: node tools/build-dist.mjs');
    process.exit(1);
  }
}

const main = async () => {
  await buildDist({ check: process.argv.includes('--check') });
};

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((e) => { console.error(e); process.exit(1); });
}
