// test_indicators_meta.mjs — Validate the INDICATORS table:
//   - every indicator has label/blocks/kit/params
//   - every block name referenced exists in extracted/config.xml
//   - every param has a valid range spec

import { strict as assert } from 'node:assert';
import { INDICATORS, KITS, loadConfigXml } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

// Pre-scan: collect all block keys defined in config.xml.
const xml = loadConfigXml();
const blockKeyRe = /<Block\b[^>]*\bkey="([^"]*)"/g;
const configBlockKeys = new Set();
let m;
while ((m = blockKeyRe.exec(xml))) configBlockKeys.add(m[1]);

// Also collect all "param override" blocks: the inner `blocks` arrays on
// pSpec entries. Those must exist too.
const allReferencedBlocks = new Set();
for (const [ik, ind] of Object.entries(INDICATORS)) {
  for (const b of ind.blocks) allReferencedBlocks.add(b);
  for (const [pk, pSpec] of Object.entries(ind.params)) {
    for (const b of (pSpec.blocks || [])) allReferencedBlocks.add(b);
  }
}

console.log('═══ INDICATORS metadata ═══');

t('INDICATORS has at least 20 indicators', () => {
  assert.ok(Object.keys(INDICATORS).length >= 20, `count=${Object.keys(INDICATORS).length}`);
});

// Per-indicator structural checks ──────────────────────────────────────
let indicatorsChecked = 0;
for (const [key, ind] of Object.entries(INDICATORS)) {
  t(`[${key}] has non-empty string label`, () => {
    assert.equal(typeof ind.label, 'string');
    assert.ok(ind.label.length > 0, `label empty for ${key}`);
  });
  t(`[${key}] has non-empty blocks array of strings`, () => {
    assert.ok(Array.isArray(ind.blocks), `blocks not array for ${key}`);
    assert.ok(ind.blocks.length > 0,    `blocks empty for ${key}`);
    for (const b of ind.blocks) assert.equal(typeof b, 'string');
  });
  t(`[${key}] has kit (array of ≥1 string)`, () => {
    assert.ok(Array.isArray(ind.kit), `kit not array for ${key}`);
    assert.ok(ind.kit.length >= 1,    `kit empty for ${key}`);
    for (const k of ind.kit) {
      assert.equal(typeof k, 'string', `kit entry not string for ${key}: ${k}`);
      assert.ok(KITS[k], `kit entry "${k}" not declared in KITS (indicator=${key})`);
    }
  });
  t(`[${key}] has params (≥1 with valid range)`, () => {
    assert.ok(ind.params, `params missing for ${key}`);
    assert.ok(Object.keys(ind.params).length >= 1, `params empty for ${key}`);
    for (const [pk, pSpec] of Object.entries(ind.params)) {
      assert.ok('range' in pSpec, `param ${pk} of ${key} has no range spec`);
      const spec = pSpec.range;
      const isString = typeof spec === 'string';
      const isFunc   = typeof spec === 'function';
      const isObject = spec && typeof spec === 'object' && 'min' in spec && 'max' in spec;
      assert.ok(isString || isFunc || isObject,
        `param ${pk} of ${key} has unusable range: ${JSON.stringify(spec)}`);
    }
  });
  indicatorsChecked++;
}
t('checked every indicator in the table', () => {
  assert.equal(indicatorsChecked, Object.keys(INDICATORS).length);
});

// ── Block-name integrity: every block referenced must exist in config ──
console.log('\n═══ block-name integrity (referenced blocks must exist in config.xml) ═══');

let missingBlocks = [];
for (const b of allReferencedBlocks) {
  if (!configBlockKeys.has(b)) missingBlocks.push(b);
}
t('all INDICATORS-referenced blocks exist in extracted/config.xml', () => {
  assert.deepEqual(missingBlocks, [], `missing blocks: ${missingBlocks.join(', ')}`);
});

t(`config.xml contains ${configBlockKeys.size} unique block keys (informational)`, () => {
  assert.ok(configBlockKeys.size > 500, `only ${configBlockKeys.size} blocks — expected > 500`);
});

// ── Cross-check: indicators.kit aligns with the kit filter in buildPatchList
// (i.e. an indicator listed in a kit is actually included by buildPatchList)
console.log('\n═══ INDICATORS[i].kit ⇔ KITS[k].indicatorKeys cross-check ═══');
t('every indicator.kit entry is in KITS', () => {
  for (const [ik, ind] of Object.entries(INDICATORS)) {
    for (const k of ind.kit) {
      assert.ok(KITS[k], `indicator ${ik} declares unknown kit ${k}`);
    }
  }
});

t('KITS[k].indicatorKeys covers every indicator that declares k', () => {
  for (const [k, kit] of Object.entries(KITS)) {
    const derived = Object.keys(INDICATORS).filter(ik => INDICATORS[ik].kit?.includes(k));
    assert.deepEqual([...kit.indicatorKeys].sort(), derived.sort(),
      `kit=${k} indicatorKeys mismatch`);
  }
});

t('KITS[k].indicatorKeys is non-empty for every kit', () => {
  for (const [k, kit] of Object.entries(KITS)) {
    assert.ok(kit.indicatorKeys.length > 0, `kit ${k} has no indicators`);
  }
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
