// test_build_patch_list.mjs — buildPatchList() structure and
// canonical counts (41 patches / 118 block keys without kit).

import { strict as assert } from 'node:assert';
import { buildPatchList, computeRanges, applyDynamicSteps, applyConstrainers, INDICATORS } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

function freshRanges() {
  const r = computeRanges(15, 'forex_major', 0, 1.0);
  applyDynamicSteps(r);
  applyConstrainers(r);
  return r;
}

console.log('═══ buildPatchList() ═══');

// ── Canonical regression: 57 patches and 332 block keys, no kit ─────────
// Updated 2026-07-09 (F0.6): entradas con bloques non-calibratables (awo,
// fractals, trueRange, volumeProfile, pivots, fibo, priceAction) fueron
// removidas de INDICATORS y sus bloques movidos a BLOCK_CATALOG.indicatorFamilyAux.
t('canonical: 57 patches with no kit (USDJPY M15, day, no vol)', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  assert.equal(patches.length, 57, `expected 57 patches, got ${patches.length}`);
});

t('canonical: 332 unique block keys with no kit', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  const keys = new Set();
  for (const p of patches) for (const b of p.blocks) keys.add(b);
  assert.equal(keys.size, 332, `expected 332 unique block keys, got ${keys.size}`);
});

// ── Each patch has the right shape ──────────────────────────────────────
t('every patch has indKey/label/blocks/param/range fields', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  for (const p of patches) {
    for (const k of ['indKey','label','blocks','param','range']) {
      assert.ok(k in p, `patch ${JSON.stringify(p)} missing field ${k}`);
    }
  }
});

t('every patch.range has min, max, step (all finite)', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  for (const p of patches) {
    assert.ok('min' in p.range,  `${p.indKey}/${p.param} range missing min`);
    assert.ok('max' in p.range,  `${p.indKey}/${p.param} range missing max`);
    assert.ok('step' in p.range,`${p.indKey}/${p.param} range missing step`);
    assert.ok(Number.isFinite(p.range.min),  `${p.indKey}/${p.param} min not finite: ${p.range.min}`);
    assert.ok(Number.isFinite(p.range.max),  `${p.indKey}/${p.param} max not finite: ${p.range.max}`);
    assert.ok(Number.isFinite(p.range.step), `${p.indKey}/${p.param} step not finite: ${p.range.step}`);
  }
});

t('every patch.blocks is a non-empty array of strings', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  for (const p of patches) {
    assert.ok(Array.isArray(p.blocks), `${p.indKey}/${p.param} blocks not array`);
    assert.ok(p.blocks.length > 0,    `${p.indKey}/${p.param} blocks empty`);
    for (const b of p.blocks) assert.equal(typeof b, 'string', `${p.indKey}/${p.param} block not string: ${b}`);
  }
});

// ── Per-param override (e.g. CCI #Level#) uses pSpec.blocks, not ind.blocks
t('CCI #Level# patches only the 4 cross-comparison blocks (not all CCI blocks)', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  const cciLevel = patches.filter(p => p.indKey === 'cci' && p.param === '#Level#');
  assert.equal(cciLevel.length, 1, 'expected exactly one #Level# patch for CCI');
  assert.deepEqual(cciLevel[0].blocks.sort(), ['CCICrossDown','CCICrossUp','CCIHigher','CCILower'].sort());
});

// ── Kit filter: only emits patches for indicators in the kit ────────────
t('kit=trend includes cci (which lists trend) but excludes stoch (reversion-only)', () => {
  const r = freshRanges();
  const patches = buildPatchList(r, 'trend');
  const indKeys = new Set(patches.map(p => p.indKey));
  assert.ok(indKeys.has('cci'),    'cci should be in trend kit');
  assert.ok(indKeys.has('ma'),     'ma should be in trend kit');
  assert.ok(!indKeys.has('stoch'), 'stoch should NOT be in trend kit');
  assert.ok(!indKeys.has('laguerre'),'laguerre should NOT be in trend kit');
});

t('kit=reversion includes stoch but excludes psar (trend-only)', () => {
  const r = freshRanges();
  const patches = buildPatchList(r, 'reversion');
  const indKeys = new Set(patches.map(p => p.indKey));
  assert.ok(indKeys.has('stoch'),  'stoch should be in reversion kit');
  assert.ok(!indKeys.has('psar'),  'psar should NOT be in reversion kit');
});

t('kit=breakout: VWAP, AnchoredVWAP, BB present', () => {
  const r = freshRanges();
  const patches = buildPatchList(r, 'breakout');
  const indKeys = new Set(patches.map(p => p.indKey));
  assert.ok(indKeys.has('vwap'),   'vwap in breakout');
  assert.ok(indKeys.has('avwap'),  'avwap in breakout');
  assert.ok(indKeys.has('bb'),     'bb in breakout');
});

t('kit=volatility: WaveTrend, QQE present', () => {
  const r = freshRanges();
  const patches = buildPatchList(r, 'volatility');
  const indKeys = new Set(patches.map(p => p.indKey));
  assert.ok(indKeys.has('wavetrend'), 'wavetrend in volatility');
  assert.ok(indKeys.has('qqe'),       'qqe in volatility');
});

t('null kitKey == no filter', () => {
  const r = freshRanges();
  assert.equal(buildPatchList(r, null).length, 57);
});

t('unknown kitKey produces empty patch list', () => {
  const r = freshRanges();
  assert.equal(buildPatchList(r, 'nonsense').length, 0);
});

// ── Param override: KeltnerChannel's #Period# uses atr.period, etc. ───
t('KC #Period# emits values from atr.period (not bb.period)', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  const kc = patches.filter(p => p.indKey === 'kc' && p.param === '#Period#');
  assert.equal(kc.length, 1);
  assert.equal(kc[0].range.min, r.atr.period.min,  'KC #Period#.min should equal atr.period.min');
  assert.equal(kc[0].range.max, r.atr.period.max,  'KC #Period#.max should equal atr.period.max');
});

// ── Patch count per indicator (sanity) ─────────────────────────────────
t('per-indicator patch counts: cci=2, rsi=1, stoch=3, macd=3, bb=2, atr=1, ma=1, adx=1', () => {
  const r = freshRanges();
  const patches = buildPatchList(r);
  const counts = {};
  for (const p of patches) counts[p.indKey] = (counts[p.indKey] || 0) + 1;
  // These are the param counts per indicator (each param = 1 patch)
  assert.equal(counts.cci, 2,  `cci=${counts.cci}`);
  assert.equal(counts.rsi, 1,  `rsi=${counts.rsi}`);
  assert.equal(counts.stoch, 3,`stoch=${counts.stoch}`);
  assert.equal(counts.macd, 3, `macd=${counts.macd}`);
  assert.equal(counts.bb, 2,   `bb=${counts.bb}`);
  assert.equal(counts.atr, 1,  `atr=${counts.atr}`);
  assert.equal(counts.ma, 1,   `ma=${counts.ma}`);
  assert.equal(counts.adx, 1,  `adx=${counts.adx}`);
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
