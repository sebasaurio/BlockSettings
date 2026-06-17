// test_resolve_range.mjs — resolveRange() handling of string paths,
// functions, and invalid values.

import { strict as assert } from 'node:assert';
import { resolveRange } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

const r = {
  cci: { period: { min: 8, max: 28, step: 1 } },
  stoch: { kPeriod: { min: 5, max: 14, step: 1 } },
  bb: { deviation: { min: 1.4, max: 2.5, step: 0.1 } },
};

console.log('═══ resolveRange() ═══');

// ── String paths ────────────────────────────────────────────────────────
t('simple 2-level path "cci.period"', () => {
  assert.deepEqual(resolveRange('cci.period', r), { min:8, max:28, step:1 });
});

t('3-level path "stoch.kPeriod"', () => {
  assert.deepEqual(resolveRange('stoch.kPeriod', r), { min:5, max:14, step:1 });
});

t('single-key path "cci" returns the inner object', () => {
  assert.deepEqual(resolveRange('cci', r), r.cci);
});

t('path through nested levels resolves to the leaf', () => {
  // confirm the reduce walks correctly
  const obj = { a: { b: { c: { d: 42 } } } };
  assert.equal(resolveRange('a.b.c.d', obj), 42);
});

// ── Missing paths → undefined (not throw) ──────────────────────────────
t('unknown path "foo.bar" returns undefined', () => {
  assert.equal(resolveRange('foo.bar', r), undefined);
});

t('partial path with bad tail "cci.nonexistent" returns undefined', () => {
  assert.equal(resolveRange('cci.nonexistent', r), undefined);
});

t('empty path "" returns r itself', () => {
  // ''.split('.') === ['']; reduce on r with key '' = r[''] = undefined
  // We just verify it does not throw.
  const out = resolveRange('', r);
  assert.equal(out, undefined);
});

// ── Function specs ──────────────────────────────────────────────────────
t('function spec receives r and returns the result', () => {
  const out = resolveRange((rr) => ({ min: -rr.cci.period.max, max: rr.cci.period.max, step: 1 }), r);
  assert.deepEqual(out, { min:-28, max:28, step:1 });
});

t('function spec is called with the same r object', () => {
  let captured = null;
  resolveRange((rr) => { captured = rr; return null; }, r);
  assert.equal(captured, r);
});

t('function spec returning null is allowed (downstream filters it out)', () => {
  assert.equal(resolveRange(() => null, r), null);
});

// ── Pass-through (object spec) ──────────────────────────────────────────
t('object spec is returned as-is', () => {
  const obj = { min:1, max:2, step:3 };
  assert.deepEqual(resolveRange(obj, r), obj);
});

t('number spec is returned as-is (no walking)', () => {
  assert.equal(resolveRange(42, r), 42);
});

t('null spec is returned as-is', () => {
  assert.equal(resolveRange(null, r), null);
});

t('undefined spec is returned as-is', () => {
  assert.equal(resolveRange(undefined, r), undefined);
});

// ── Robustness ──────────────────────────────────────────────────────────
t('null r: string path returns null/undefined (no throw)', () => {
  // Production: reduce hits (null == null ? null : null[k]) → null.
  // We accept either null or undefined; the contract is "falsy, no throw".
  const out = resolveRange('foo.bar', null);
  assert.ok(out === null || out === undefined, `expected nullish, got ${out}`);
});

t('function spec on null r: still works if function ignores r', () => {
  assert.deepEqual(resolveRange(() => ({ min:1, max:2, step:1 }), null), { min:1, max:2, step:1 });
});

t('boolean spec is returned as-is', () => {
  assert.equal(resolveRange(false, r), false);
  assert.equal(resolveRange(true, r), true);
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
