// test_direction.mjs — Clasificador y filtro de dirección (Long / Short / Both)
// del builder SQX. Cubre blockDirection(), filterPatchesByDirection() y el
// parámetro `direction` de buildPatchList().

import { strict as assert } from 'node:assert';
import {
  buildPatchList, computeRanges, applyDynamicSteps, applyConstrainers,
  blockDirection, filterPatchesByDirection, INDICATORS, DIRECTION_OPTIONS,
} from './lib_bsg.mjs';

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

console.log('═══ blockDirection() ═══');

t('CCIRising → long', () => { assert.equal(blockDirection('CCIRising'), 'long'); });
t('CCIFalling → short', () => { assert.equal(blockDirection('CCIFalling'), 'short'); });
t('Indicators.RSI (calculadora) → both', () => { assert.equal(blockDirection('Indicators.RSI'), 'both'); });
t('CrossesAbove (comparador lógico) → both', () => { assert.equal(blockDirection('CrossesAbove'), 'both'); });
t('BarClosesAboveSuperTrend → long', () => { assert.equal(blockDirection('BarClosesAboveSuperTrend'), 'long'); });
t('BarClosesBelowSuperTrend → short', () => { assert.equal(blockDirection('BarClosesBelowSuperTrend'), 'short'); });
t('MACDMainCrossAboveZero → long', () => { assert.equal(blockDirection('MACDMainCrossAboveZero'), 'long'); });
t('MACDMainCrossBelowZero → short', () => { assert.equal(blockDirection('MACDMainCrossBelowZero'), 'short'); });
t('StochSlowDRising (override) → long', () => { assert.equal(blockDirection('StochSlowDRising'), 'long'); });
t('StochSlowDFalling (override) → short', () => { assert.equal(blockDirection('StochSlowDFalling'), 'short'); });
t('CrossesBelow (override) → both', () => { assert.equal(blockDirection('CrossesBelow'), 'both'); });
t('StopLoss.StopLoss → both', () => { assert.equal(blockDirection('StopLoss.StopLoss'), 'both'); });

console.log('═══ filterPatchesByDirection() ═══');

t('direction both deja la lista intacta', () => {
  const p = [{ blocks: ['CCIRising', 'CCIFalling'], range: { min: 1, max: 2 } }];
  assert.equal(filterPatchesByDirection(p, 'both'), p);
});
t('direction long conserva long + both y descarta short', () => {
  const p = [{ blocks: ['CCIRising', 'CCIFalling', 'Indicators.RSI'], range: { min: 1, max: 2 } }];
  const out = filterPatchesByDirection(p, 'long');
  assert.deepEqual(out[0].blocks, ['CCIRising', 'Indicators.RSI']);
});
t('direction short conserva short + both y descarta long', () => {
  const p = [{ blocks: ['CCIRising', 'CCIFalling', 'Indicators.RSI'], range: { min: 1, max: 2 } }];
  const out = filterPatchesByDirection(p, 'short');
  assert.deepEqual(out[0].blocks, ['CCIFalling', 'Indicators.RSI']);
});
t('parche sin bloques de la dirección se descarta', () => {
  const p = [{ blocks: ['CCIRising'], range: { min: 1, max: 2 } }];
  assert.equal(filterPatchesByDirection(p, 'short').length, 0);
});
t('range del parche NO cambia al filtrar', () => {
  const p = [{ blocks: ['CCIRising', 'CCIFalling'], range: { min: 10, max: 90, step: 5 } }];
  const out = filterPatchesByDirection(p, 'long');
  assert.deepEqual(out[0].range, { min: 10, max: 90, step: 5 });
});

console.log('═══ buildPatchList(direction) ═══');

t('direction both == sin filtro (57 patches / 332 keys canónicos)', () => {
  const r = freshRanges();
  const p = buildPatchList(r, null, null, 'both');
  assert.equal(p.length, 57);
  const keys = new Set(); for (const x of p) for (const b of x.blocks) keys.add(b);
  assert.equal(keys.size, 332);
});
t('direction null == sin filtro', () => {
  const r = freshRanges();
  assert.equal(buildPatchList(r, null, null, null).length, 57);
});
t('long filtra: menos keys que both y sin bloques short', () => {
  const r = freshRanges();
  const both = buildPatchList(r);
  const long = buildPatchList(r, null, null, 'long');
  const bothKeys = new Set(); for (const x of both) for (const b of x.blocks) bothKeys.add(b);
  const longKeys = new Set(); for (const x of long) for (const b of x.blocks) longKeys.add(b);
  assert.ok(longKeys.size < bothKeys.size, 'long debe tener menos keys que both');
  assert.ok(longKeys.has('CCIRising'), 'CCIRising presente en long');
  assert.ok(!longKeys.has('CCIFalling'), 'CCIFalling NO debe estar en long');
});
t('short filtra: sin bloques long', () => {
  const r = freshRanges();
  const short = buildPatchList(r, null, null, 'short');
  const shortKeys = new Set(); for (const x of short) for (const b of x.blocks) shortKeys.add(b);
  assert.ok(shortKeys.has('CCIFalling'), 'CCIFalling presente en short');
  assert.ok(!shortKeys.has('CCIRising'), 'CCIRising NO debe estar en short');
});
t('dirección se combina con kit', () => {
  const r = freshRanges();
  const longTrend = buildPatchList(r, 'trend', null, 'long');
  assert.ok(longTrend.length > 0, 'trend+long produce parches');
  for (const p of longTrend) {
    for (const b of p.blocks) {
      assert.notEqual(blockDirection(b), 'short', `bloque short ${b} no debe estar en long`);
    }
  }
});
t('DIRECTION_OPTIONS expone both/long/short', () => {
  assert.deepEqual(DIRECTION_OPTIONS.map(d => d.key), ['both', 'long', 'short']);
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
