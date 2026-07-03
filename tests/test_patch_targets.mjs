// test_patch_targets.mjs — Validates that every patch that buildPatchList()
// will emit targets a (blockKey, param) pair that ACTUALLY exists in the
// real extracted/config.xml.
//
// Why: buildPatchList() emits one patch per (indicator × param) and each
// patch carries the param's effective `blocks` list (pSpec.blocks || ind.blocks).
// If a param has no `pSpec.blocks` declaration, it falls back to ALL blocks of
// the indicator. If the indicator's blocks include variants that don't carry
// that param (e.g. FastVWAPAboveSlowVWAP doesn't have #VWAPPeriod#), then
// applyPatchesToXml silently no-ops on those blocks but validatePatchedDoc
// raises a "Param no encontrado" issue per block. Downstream: false-positive
// validation messages block the download.
//
// This test catches the data shape BEFORE runtime. It runs against the real
// extracted/config.xml and is skipped gracefully if the file isn't present.
//
// Regression target: 4 false positives in vwap/avwap (Jul 2026).

import { strict as assert } from 'node:assert';
import { readFileSync, existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { INDICATORS } from './lib_bsg.mjs';

const REPO_ROOT       = resolve(import.meta.dirname, '..');
const CONFIG_XML_PATH = resolve(REPO_ROOT, 'extracted/config.xml');

if (!existsSync(CONFIG_XML_PATH)) {
  console.log('  SKIP extracted/config.xml no disponible');
  process.exit(0);
}

const xml = readFileSync(CONFIG_XML_PATH, 'utf-8');

// ── Build a Set of "blockKey|param" pairs that exist in the real XML ───────
// We can't trust the inner structure of <Block> tags (Generated/Predefined),
// so we scan each <Block ...>...</Block> region for Param keys with a
// forgiving regex. This catches params declared at any depth under the block.

const blockRe = /<Block\b[^>]*\bkey="([^"]*)"[^>]*>([\s\S]*?)<\/Block>/g;
const presentPairs = new Set(); // "blockKey|paramKey"
const blocksByKey  = new Map(); // blockKey → array of inner XML
let m;
while ((m = blockRe.exec(xml)) !== null) {
  const [, blockKey, inner] = m;
  blocksByKey.set(blockKey, inner);
  const paramRe = /<Param\b[^>]*\bkey="([^"]*)"/g;
  let pm;
  while ((pm = paramRe.exec(inner)) !== null) {
    presentPairs.add(`${blockKey}|${pm[1]}`);
  }
}

// ── Replicate buildPatchList() effective (block, param) pairs ─────────────
// Same fallback rule as lib_bsg.mjs / index.html: pSpec.blocks || ind.blocks.
// We DON'T filter by range here — even patches whose range is null at runtime
// are still constructed by buildPatchList when overrides are present, and the
// data shape must be consistent regardless.

const targets = []; // { indKey, param, blockKey }
for (const [indKey, ind] of Object.entries(INDICATORS)) {
  for (const [param, pSpec] of Object.entries(ind.params || {})) {
    const blocks = (pSpec.blocks && pSpec.blocks.length) ? pSpec.blocks : ind.blocks;
    for (const blockKey of blocks) {
      targets.push({ indKey, param, blockKey });
    }
  }
}

// ── Tests ───────────────────────────────────────────────────────────────────

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

t('INDICATORS declares at least one indicator with params', () => {
  assert.ok(targets.length > 0, 'no targets emitted');
});

t('every targeted blockKey exists in extracted/config.xml', () => {
  const missing = [];
  const seen = new Set();
  for (const { indKey, blockKey } of targets) {
    if (seen.has(blockKey)) continue;
    seen.add(blockKey);
    if (!blocksByKey.has(blockKey)) missing.push(blockKey);
  }
  assert.deepEqual(missing, [], `missing blocks: ${missing.join(', ')}`);
});

t('every targeted (blockKey, param) pair exists in extracted/config.xml', () => {
  // This is the core invariant. A patch whose (blockKey, param) pair is not
  // present in the XML is a data bug — it will produce "Param no encontrado"
  // validation issues at download time.
  const missing = [];
  for (const { indKey, param, blockKey } of targets) {
    const key = `${blockKey}|${param}`;
    if (!presentPairs.has(key)) missing.push(`${indKey}.${param} → ${blockKey}`);
  }
  assert.deepEqual(missing, [],
    `Missing (block, param) pairs (cause false-positive validation):\n` +
    missing.map(s => '   • ' + s).join('\n'));
});

// Regression: the original report was 4 specific issues against vwap and avwap.
// We assert explicitly so a future refactor that re-introduces the bug fails
// on these specific names too, with a clear pointer.
t('[regression] vwap.#VWAPPeriod# targets only Indicators.VWAP', () => {
  const v = INDICATORS.vwap;
  assert.ok(v, 'vwap indicator missing');
  const pSpec = v.params['#VWAPPeriod#'];
  assert.ok(pSpec, '#VWAPPeriod# missing in vwap.params');
  assert.deepEqual(pSpec.blocks, ['Indicators.VWAP'],
    '#VWAPPeriod# must declare blocks explicitly to avoid the Fast/Slow variants');
});

t('[regression] avwap.#StdDevMult# targets only Indicators.AnchoredVWAP', () => {
  const a = INDICATORS.avwap;
  assert.ok(a, 'avwap indicator missing');
  const pSpec = a.params['#StdDevMult#'];
  assert.ok(pSpec, '#StdDevMult# missing in avwap.params');
  assert.deepEqual(pSpec.blocks, ['Indicators.AnchoredVWAP'],
    '#StdDevMult# must declare blocks explicitly to avoid the Fast/Slow variants');
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);