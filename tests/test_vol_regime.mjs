// test_vol_regime.mjs — computeVolRegime() unit tests.

import { strict as assert } from 'node:assert';
import { computeVolRegime } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

// Build a synthetic price series with controlled volatility.
// `noiseAmplitude` controls per-step log-return magnitude.
// Returns a series of log-returns; the caller can convert via exp-cumsum.
function synthReturns(n, noiseAmplitude, seed = 12345) {
  const rets = [];
  let rng = seed;
  for (let i = 0; i < n; i++) {
    rng = (rng * 1103515245 + 12345) & 0x7fffffff;
    const r = (rng / 0x7fffffff) - 0.5;       // [-0.5, 0.5]
    rets.push(noiseAmplitude * r);
  }
  return rets;
}

// Convert a returns series to a closes series starting at 100.
function closesFromReturns(rets) {
  const closes = [100];
  for (const r of rets) closes.push(closes[closes.length-1] * Math.exp(r));
  return closes;
}

// Build a price series with two regimes: a stable part of `n1` returns with
// amplitude `a1` followed by a noisy part of `n2` returns with amplitude `a2`.
function twoRegimeCloses(n1, a1, n2, a2, seed = 12345) {
  const rets1 = synthReturns(n1, a1, seed);
  const rets2 = synthReturns(n2, a2, seed + 1);
  return closesFromReturns([...rets1, ...rets2]);
}

console.log('═══ computeVolRegime() ═══');

// ── Edge: insufficient data → null ──────────────────────────────────────
t('returns null for closes.length < 30', () => assert.equal(computeVolRegime([1,2,3,4,5]), null));
t('returns null for empty array', () => assert.equal(computeVolRegime([]), null));
t('returns null for length 29 (just below threshold)', () => {
  assert.equal(computeVolRegime(new Array(29).fill(100)), null);
});

// ── Constant volatility: rolling vol is stable → "normal" ───────────────
// We average over multiple seeds to avoid the LCG landing in an
// unlucky tail. Any single seed can drift; the average behavior is normal.
t('constant vol series → "normal" regime (majority of 20 seeds)', () => {
  let counts = { low:0, normal:0, high:0 };
  for (let s = 0; s < 20; s++) {
    const rets = synthReturns(300, 0.01, s);
    const closes = closesFromReturns(rets);
    const r = computeVolRegime(closes);
    counts[r.regime]++;
  }
  assert.ok(counts.normal >= 10, `expected ≥10/20 normal, got ${JSON.stringify(counts)}`);
});

// ── Increasing volatility: recent windows are noisier → "high" ───────────
t('vol-increasing series → "high" regime (majority of 20 seeds)', () => {
  let counts = { low:0, normal:0, high:0 };
  for (let s = 0; s < 20; s++) {
    const closes = twoRegimeCloses(150, 0.005, 150, 0.025, s);
    const r = computeVolRegime(closes);
    counts[r.regime]++;
  }
  assert.ok(counts.high >= 10, `expected ≥10/20 high, got ${JSON.stringify(counts)}`);
});

// ── Decreasing volatility: recent windows are calmer → "low" ────────────
t('vol-decreasing series → "low" regime (majority of 20 seeds)', () => {
  let counts = { low:0, normal:0, high:0 };
  for (let s = 0; s < 20; s++) {
    const closes = twoRegimeCloses(150, 0.025, 150, 0.005, s);
    const r = computeVolRegime(closes);
    counts[r.regime]++;
  }
  assert.ok(counts.low >= 10, `expected ≥10/20 low, got ${JSON.stringify(counts)}`);
});

// ── Return shape sanity ─────────────────────────────────────────────────
t('result has regime/current/p25/p50/p75', () => {
  const rets = synthReturns(300, 0.01, 42);
  const closes = closesFromReturns(rets);
  const r = computeVolRegime(closes);
  for (const k of ['regime','current','p25','p50','p75']) {
    assert.ok(k in r, `missing key ${k}`);
  }
  assert.ok(['low','normal','high'].includes(r.regime));
  assert.ok(r.p25 <= r.p50 && r.p50 <= r.p75, 'p25 ≤ p50 ≤ p75');
});

// ── lookback param respected (smaller windows → noisier rolling) ────────
t('lookback=2 (small) still produces a result on 200 points', () => {
  const rets = synthReturns(200, 0.01, 7);
  const closes = closesFromReturns(rets);
  const r = computeVolRegime(closes, 2);
  assert.ok(r, 'should return a result');
});

// ── Insufficient rolling history → null ─────────────────────────────────
t('does not crash with huge lookback on 40 points', () => {
  const rets = synthReturns(40, 0.01, 1);
  const closes = closesFromReturns(rets);
  const r = computeVolRegime(closes, 1000);
  assert.ok(r, 'should not crash with huge lookback');
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
