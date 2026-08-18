// test_constrainers_edge.mjs — Extra edge cases for applyConstrainers:
// very high effMult, extreme values that break constrainers, safety net.

import { strict as assert } from 'node:assert';
import { computeRanges, applyDynamicSteps, applyConstrainers } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

// Walk every leaf with {min,max[,step]} and check min < max.
function noInvertedRanges(r) {
  const issues = [];
  const walk = (obj, path) => {
    if (obj && typeof obj === 'object' && 'min' in obj && 'max' in obj) {
      if (obj.min >= obj.max) issues.push(`${path}: min=${obj.min} >= max=${obj.max}`);
      return;
    }
    for (const k of Object.keys(obj || {})) {
      if (k.startsWith('_')) continue;
      walk(obj[k], path ? `${path}.${k}` : k);
    }
  };
  walk(r, '');
  return issues;
}

console.log('═══ applyConstrainers() edge cases ═══');

// ── effMult very high (4.0) — beyond position mode ────────────────────
t('effMult=4.0 does not crash', () => {
  let r = computeRanges(15, 'forex_major', 0, 4.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  // safety net: no inverted ranges
  const issues = noInvertedRanges(r);
  assert.equal(issues.length, 0, `inverted ranges: ${issues.join('; ')}`);
});

t('effMult=4.0 keeps cardinality-bounded steps (no blanket doubling)', () => {
  let r = computeRanges(15, 'forex_major', 0, 4.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.equal(r.cci.period.step, 1,        `cci.period.step=${r.cci.period.step}`);
  assert.equal(r.macd.fast.step, 1,         `macd.fast.step=${r.macd.fast.step}`);
  assert.equal(r.ichimoku.senkou.step, 2,   `ichimoku.senkou.step=${r.ichimoku.senkou.step}`);
});

t('effMult=4.0 saturates RSI (power-law: 14-32, not 36-84)', () => {
  let r = computeRanges(15, 'forex_major', 0, 4.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.equal(r.rsi.period.min, 14, `rsi.min=${r.rsi.period.min}`);
  assert.equal(r.rsi.period.max, 32, `rsi.max=${r.rsi.period.max}`);
});

t('effMult=10.0 (extreme) does not crash and stays consistent', () => {
  let r = computeRanges(15, 'forex_major', 0, 10.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  const issues = noInvertedRanges(r);
  assert.equal(issues.length, 0, `inverted: ${issues.join('; ')}`);
  assert.ok(r.rsi.period.max <= 45, `rsi.max=${r.rsi.period.max} should saturate below 45 (linear would be 210)`);
});

// ── W1 vs D1 must now differ (tfMult W1 = 5.0, D1 = 3.2) ─────────────
t('W1 position: effMult=5.0*3.0=15.0 does not crash', () => {
  let r = computeRanges(10080, 'forex_major', 0, 3.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  const issues = noInvertedRanges(r);
  assert.equal(issues.length, 0, `inverted: ${issues.join('; ')}`);
});

t('W1 vs D1: tfMult differs (5.0 vs 3.2) and W1 ranges are longer', () => {
  const w = computeRanges(10080, 'forex_major', 0, 3.0);
  const d = computeRanges(1440, 'forex_major', 0, 3.0);
  assert.equal(w._tfMult, 5.0, `W1 tfMult=${w._tfMult}`);
  assert.equal(d._tfMult, 3.2, `D1 tfMult=${d._tfMult}`);
  assert.ok(w.cci.period.max > d.cci.period.max, `W1 cci.max=${w.cci.period.max} should be > D1 cci.max=${d.cci.period.max}`);
});

t('W1 position saturates RSI at 47 max (power-law, was 252 linear)', () => {
  let r = computeRanges(10080, 'forex_major', 0, 3.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.equal(r.rsi.period.max, 47, `rsi.max=${r.rsi.period.max}`);
});

// ── Scalping M1 must not degenerate (power-law floor) ─────────────────
t('Scalping M1: RSI 6-13 (not 2-5), CCI 5-17 (not 2-6)', () => {
  let r = computeRanges(1, 'forex_major', 0, 0.5);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.equal(r.rsi.period.min, 6, `rsi.min=${r.rsi.period.min}`);
  assert.equal(r.rsi.period.max, 13, `rsi.max=${r.rsi.period.max}`);
  assert.equal(r.cci.period.min, 5, `cci.min=${r.cci.period.min}`);
});

// ── Cardinality threshold: spread/step > 60 refines step ──────────────
t('swing M15 MA spread 74/step1 → step refines to 2 (<=60 values)', () => {
  let r = computeRanges(15, 'forex_major', 0, 1.8);
  r = applyDynamicSteps(r);
  assert.equal(r.ma.period.step, 2, `ma.step=${r.ma.period.step}`);
});

t('day M15 MA spread 52/step1 → step stays 1 (below threshold)', () => {
  let r = computeRanges(15, 'forex_major', 0, 1.0);
  r = applyDynamicSteps(r);
  assert.equal(r.ma.period.step, 1, `ma.step=${r.ma.period.step}`);
});

// ── Constrainer invariants under stress ───────────────────────────────
t('MACD slow.min > fast.max invariant under effMult=5.0', () => {
  let r = computeRanges(15, 'forex_major', 0, 5.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.ok(r.macd.slow.min > r.macd.fast.max, `slow.min=${r.macd.slow.min} fast.max=${r.macd.fast.max}`);
});

t('Ichimoku ordering (kijun > tenkan, senkou > kijun) under effMult=5.0', () => {
  let r = computeRanges(15, 'forex_major', 0, 5.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.ok(r.ichimoku.kijun.min  > r.ichimoku.tenkan.max);
  assert.ok(r.ichimoku.senkou.min > r.ichimoku.kijun.max);
});

t('KAMA long.min > short.max invariant under effMult=5.0', () => {
  let r = computeRanges(15, 'forex_major', 0, 5.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.ok(r.kama.long.min > r.kama.short.max);
});

t('BB deviation.min < deviation.max invariant under effMult=5.0', () => {
  let r = computeRanges(15, 'forex_major', 0, 5.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.ok(r.bb.deviation.min < r.bb.deviation.max, `min=${r.bb.deviation.min} max=${r.bb.deviation.max}`);
  assert.ok(r.bb.deviation.min >= 0.5);
  assert.ok(r.bb.deviation.max <= 4);
});

t('PSAR step.max < maximum.min invariant under effMult=5.0', () => {
  let r = computeRanges(15, 'forex_major', 0, 5.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.ok(r.psar.step.max < r.psar.maximum.min, `step.max=${r.psar.step.max} maximum.min=${r.psar.maximum.min}`);
});

t('Stoch dPeriod.max <= kPeriod.max invariant under effMult=5.0', () => {
  let r = computeRanges(15, 'forex_major', 0, 5.0);
  r = applyDynamicSteps(r);
  r = applyConstrainers(r);
  assert.ok(r.stoch.dPeriod.max <= r.stoch.kPeriod.max);
});

// ── Asset-type coverage — each type should also pass invariants ──────
for (const t_ of ['forex_major','forex_minor','index','crypto','commodity','stock']) {
  t(`all invariants hold for assetType=${t_} effMult=3.0`, () => {
    let r = computeRanges(15, t_, 0, 3.0);
    r = r = applyDynamicSteps(r);
    r = r = applyConstrainers(r);
    const issues = noInvertedRanges(r);
    assert.equal(issues.length, 0, `inverted: ${issues.join('; ')}`);
  });
}

// ── Safety net: manually feed a broken ranges object ─────────────────
// If a future refactor breaks a constrain, the safety net's walk() must
// still ensure min < max for every leaf.
t('safety net: if a leaf has min >= max, walk() bumps max = min + step', () => {
  let r = {
    cci:    { period: { min: 8, max: 5, step: 1 } },  // inverted
    stoch:  { kPeriod: { min: 100, max: 50, step: 2 } },
    rsi:    { period: { min: 9, max: 21, step: 1 } },
  };
  r = applyConstrainers(r);
  const issues = noInvertedRanges(r);
  assert.equal(issues.length, 0, `safety net failed: ${issues.join('; ')}`);
  assert.equal(r.cci.period.max, 9);   // min(8) + step(1)
  assert.equal(r.stoch.kPeriod.max, 102); // min(100) + step(2)
});

t('safety net: a leaf with step=0 uses default of 1', () => {
  let r = { foo: { bar: { min: 5, max: 3, step: 0 } } };
  r = applyConstrainers(r);
  assert.equal(r.foo.bar.max, 6); // min(5) + (step||1) = 6
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
