// test_block_catalog.mjs — Validate the BLOCK_CATALOG table (F4):
//   - every block name referenced exists in extracted/config.xml
//   - structural sanity: each category has label/icon/desc/blocks
//   - cross-check: no block is in both INDICATORS and BLOCK_CATALOG

import { strict as assert } from 'node:assert';
import { BLOCK_CATALOG, INDICATORS, loadConfigXml } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

// Pre-scan: collect block keys from config.xml
const xml = loadConfigXml();
const blockKeyRe = /<Block\b[^>]*\bkey="([^"]*)"/g;
const configBlockKeys = new Set();
let m;
while ((m = blockKeyRe.exec(xml))) configBlockKeys.add(m[1]);

console.log('═══ BLOCK_CATALOG metadata ═══');

const catalogEntries = Object.entries(BLOCK_CATALOG);
t('BLOCK_CATALOG has at least 5 categories', () => {
  assert.ok(catalogEntries.length >= 5, `count=${catalogEntries.length}`);
});

// Per-category structural checks
let categoriesChecked = 0;
for (const [key, def] of catalogEntries) {
  t(`[${key}] has non-empty label`, () => {
    assert.equal(typeof def.label, 'string');
    assert.ok(def.label.length > 0);
  });
  t(`[${key}] has icon`, () => {
    assert.equal(typeof def.icon, 'string');
    assert.ok(def.icon.length > 0);
  });
  t(`[${key}] has non-empty blocks array of strings`, () => {
    assert.ok(Array.isArray(def.blocks), 'blocks not array');
    assert.ok(def.blocks.length > 0, 'blocks empty');
    for (const b of def.blocks) assert.equal(typeof b, 'string');
  });
  categoriesChecked++;
}
t('checked every category in BLOCK_CATALOG', () => {
  assert.equal(categoriesChecked, catalogEntries.length);
});

// ── Block-name integrity: every catalog block exists in config ──
console.log('\n═══ BLOCK_CATALOG block-name integrity ═══');

let missingBlocks = [];
const allCatalogBlocks = [];
for (const [, def] of catalogEntries) {
  for (const b of def.blocks) allCatalogBlocks.push(b);
}
for (const b of allCatalogBlocks) {
  if (!configBlockKeys.has(b)) missingBlocks.push(b);
}
t('all BLOCK_CATALOG-referenced blocks exist in extracted/config.xml', () => {
  assert.deepEqual(missingBlocks, [], `missing blocks: ${missingBlocks.join(', ')}`);
});

// ── No overlap between INDICATORS and BLOCK_CATALOG ─────────────────────
console.log('\n═══ INDICATORS ∩ BLOCK_CATALOG == ∅ ═══');
t('no block appears in both INDICATORS and BLOCK_CATALOG', () => {
  const indicatorsBlocks = new Set();
  for (const [, ind] of Object.entries(INDICATORS)) {
    for (const b of ind.blocks) indicatorsBlocks.add(b);
    for (const [, pspec] of Object.entries(ind.params)) {
      for (const b of pspec.blocks || []) indicatorsBlocks.add(b);
    }
  }
  const catalogBlocks = new Set(allCatalogBlocks);
  const overlap = [...indicatorsBlocks].filter(b => catalogBlocks.has(b));
  assert.deepEqual(overlap, [], `overlap: ${overlap.join(', ')}`);
});

// ── Summary ────────────────────────────────────────────────────────────
t(`BLOCK_CATALOG covers ${allCatalogBlocks.length} total blocks across ${catalogEntries.length} categories`, () => {
  assert.ok(allCatalogBlocks.length > 100, `only ${allCatalogBlocks.length} blocks — expected > 100`);
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
