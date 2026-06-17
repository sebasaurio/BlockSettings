// test_sentinel_fmt.mjs — SENTINEL_VALS contents and fmtDefVal behavior.

import { strict as assert } from 'node:assert';
import { SENTINEL_VALS, fmtDefVal } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

console.log('═══ SENTINEL_VALS ═══');

t('SENTINEL_VALS is a Set', () => assert.ok(SENTINEL_VALS instanceof Set));

t('contains -1000001', () => assert.ok(SENTINEL_VALS.has('-1000001')));
t('contains -1000002', () => assert.ok(SENTINEL_VALS.has('-1000002')));
t('contains -1000003', () => assert.ok(SENTINEL_VALS.has('-1000003')));
t('contains -1000004', () => assert.ok(SENTINEL_VALS.has('-1000004')));

t('does NOT contain -1000000 (off by one)', () => assert.ok(!SENTINEL_VALS.has('-1000000')));
t('does NOT contain -1000005', () => assert.ok(!SENTINEL_VALS.has('-1000005')));
t('does NOT contain 0',     () => assert.ok(!SENTINEL_VALS.has('0')));
t('does NOT contain "null"', () => assert.ok(!SENTINEL_VALS.has('null')));

// Note: SENTINEL_VALS stores STRINGS (not numbers), matching how XML
// attributes come back. fmtDefVal is fed string values from config.xml.
t('stores strings, not numbers', () => {
  // SENTINEL_VALS.has(-1000001) (number) should be false.
  assert.equal(SENTINEL_VALS.has(-1000001), false,
    'SENTINEL_VALS holds string keys; numeric lookup must miss');
});

console.log('\n═══ fmtDefVal() ═══');

// ── Sentinel values → em-dash ─────────────────────────────────────────
t('"-1000001" → "—"', () => assert.equal(fmtDefVal('-1000001'), '—'));
t('"-1000002" → "—"', () => assert.equal(fmtDefVal('-1000002'), '—'));
t('"-1000003" → "—"', () => assert.equal(fmtDefVal('-1000003'), '—'));
t('"-1000004" → "—"', () => assert.equal(fmtDefVal('-1000004'), '—'));

// ── null / undefined → em-dash ────────────────────────────────────────
t('null → "—"',         () => assert.equal(fmtDefVal(null), '—'));
t('undefined → "—"',    () => assert.equal(fmtDefVal(undefined), '—'));

// ── Regular values pass through unchanged ────────────────────────────
t('"5" → "5"',          () => assert.equal(fmtDefVal('5'), '5'));
t('"100" → "100"',      () => assert.equal(fmtDefVal('100'), '100'));
t('"1.5" → "1.5"',      () => assert.equal(fmtDefVal('1.5'), '1.5'));
t('"-50" → "-50" (negative not in SENTINEL_VALS)', () => assert.equal(fmtDefVal('-50'), '-50'));

// ── Edge: empty string passes through (not a sentinel) ────────────────
t('"" → "" (empty string is not a sentinel)', () => assert.equal(fmtDefVal(''), ''));

// ── Edge: case-sensitive on sentinel values (SENTINEL_VALS has "X" form)
t('"null" → "null" (string "null" is not the same as null)', () => assert.equal(fmtDefVal('null'), 'null'));

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
