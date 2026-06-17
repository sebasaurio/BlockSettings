// test_yahoo_cache.mjs — Round-trip, TTL, and trim behavior of the
// Yahoo cache functions (getYahooCache / setYahooCache / clearYahooCache).
//
// In production, the cache uses localStorage. In Node we inject a
// in-memory key/value store that follows the same API surface.

import { strict as assert } from 'node:assert';
import { _makeCacheBackend, YAHOO_CACHE_KEY, YAHOO_CACHE_MAX, YAHOO_CACHE_TTL } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

// A minimal localStorage shim that keeps the same surface.
function makeStore() {
  const m = new Map();
  return {
    getItem(k)    { return m.has(k) ? m.get(k) : null; },
    setItem(k, v) { m.set(k, String(v)); },
    removeItem(k) { m.delete(k); },
    _raw: m,
  };
}

console.log('═══ Yahoo cache ═══');

// ── Round-trip: set then get returns same data ──────────────────────────
t('round-trip: set then get returns identical data', () => {
  const store = makeStore();
  const c = _makeCacheBackend(store);
  const data = { found:true, yahooSym:'USDJPY=X', annualVol:.006, dailyVol:.0005 };
  c.setYahooCache('USDJPY=X', '1d', '5y', data);
  const got = c.getYahooCache('USDJPY=X', '1d', '5y');
  assert.deepEqual(got, data);
});

// ── Key construction: same sym/interval/range hits the same slot ───────
t('set + get uses key (sym|interval|range)', () => {
  const store = makeStore();
  const c = _makeCacheBackend(store);
  c.setYahooCache('EURUSD=X', '1d', '5y', { tag:'A' });
  c.setYahooCache('EURUSD=X', '1d', '2y', { tag:'B' });
  c.setYahooCache('EURUSD=X', '1wk', '5y', { tag:'C' });
  assert.deepEqual(c.getYahooCache('EURUSD=X', '1d', '5y'), { tag:'A' });
  assert.deepEqual(c.getYahooCache('EURUSD=X', '1d', '2y'), { tag:'B' });
  assert.deepEqual(c.getYahooCache('EURUSD=X', '1wk', '5y'), { tag:'C' });
});

// ── Missing key → null ──────────────────────────────────────────────────
t('get on missing key returns null', () => {
  const store = makeStore();
  const c = _makeCacheBackend(store);
  assert.equal(c.getYahooCache('XYZ', '1d', '5y'), null);
});

// ── TTL expiry: entries older than 24h are treated as missing ──────────
t('entry older than TTL is treated as miss (returns null)', () => {
  const store = makeStore();
  // Pre-seed with an entry whose ts is older than TTL.
  const oldTs = Date.now() - YAHOO_CACHE_TTL - 1000;
  store.setItem(YAHOO_CACHE_KEY, JSON.stringify({
    'EURUSD=X|1d|5y': { ts: oldTs, data: { stale:true } }
  }));
  const c = _makeCacheBackend(store);
  assert.equal(c.getYahooCache('EURUSD=X', '1d', '5y'), null);
});

t('entry within TTL is returned (just-barely)', () => {
  const store = makeStore();
  const freshTs = Date.now() - (YAHOO_CACHE_TTL - 60_000);
  store.setItem(YAHOO_CACHE_KEY, JSON.stringify({
    'USDJPY=X|1d|5y': { ts: freshTs, data: { tag:'fresh' } }
  }));
  const c = _makeCacheBackend(store);
  assert.deepEqual(c.getYahooCache('USDJPY=X', '1d', '5y'), { tag:'fresh' });
});

// ── Trim to 50: writing the 51st entry evicts the oldest ────────────────
t('writing 51 entries evicts the oldest (LRU-by-ts)', () => {
  const store = makeStore();
  const c = _makeCacheBackend(store);
  // Pre-seed 50 entries with distinct timestamps via setItem, so the
  // first one written has the smallest ts.
  const all = {};
  for (let i = 0; i < 50; i++) {
    const k = `SYM${i}|1d|5y`;
    all[k] = { ts: 1_000_000 + i, data: { i } };
  }
  store.setItem(YAHOO_CACHE_KEY, JSON.stringify(all));
  // Now write the 51st — this should trigger the trim.
  c.setYahooCache('NEW', '1d', '5y', { i: 999 });
  const raw = JSON.parse(store.getItem(YAHOO_CACHE_KEY));
  assert.equal(Object.keys(raw).length, YAHOO_CACHE_MAX, `expected ${YAHOO_CACHE_MAX}, got ${Object.keys(raw).length}`);
  assert.equal(raw['SYM0|1d|5y'], undefined, 'oldest entry (SYM0) should be evicted');
  assert.ok(raw['NEW|1d|5y'], 'new entry should be present');
  assert.ok(raw['SYM1|1d|5y'], 'next-oldest entry should still be present');
});

// ── Trim keeps exactly 50 even with many writes ─────────────────────────
t('trim holds the cache at exactly 50 entries after many writes', () => {
  const store = makeStore();
  const c = _makeCacheBackend(store);
  for (let i = 0; i < 100; i++) {
    c.setYahooCache(`SYM${i}`, '1d', '5y', { i });
  }
  const raw = JSON.parse(store.getItem(YAHOO_CACHE_KEY));
  assert.equal(Object.keys(raw).length, YAHOO_CACHE_MAX);
});

// ── clearYahooCache wipes everything ────────────────────────────────────
t('clearYahooCache removes the entire cache', () => {
  const store = makeStore();
  const c = _makeCacheBackend(store);
  c.setYahooCache('USDJPY=X', '1d', '5y', { x:1 });
  c.setYahooCache('EURUSD=X', '1d', '5y', { x:2 });
  assert.equal(Object.keys(JSON.parse(store.getItem(YAHOO_CACHE_KEY))).length, 2);
  c.clearYahooCache();
  assert.equal(store.getItem(YAHOO_CACHE_KEY), null);
  assert.equal(c.getYahooCache('USDJPY=X', '1d', '5y'), null);
});

// ── Survives corrupted JSON in storage ─────────────────────────────────
t('returns null when stored JSON is corrupt (graceful degradation)', () => {
  const store = makeStore();
  store.setItem(YAHOO_CACHE_KEY, '{not valid json');
  const c = _makeCacheBackend(store);
  assert.equal(c.getYahooCache('USDJPY=X', '1d', '5y'), null);
});

// ── Multiple sets to same key update ts in place ───────────────────────
t('setting same key twice overwrites ts and data', () => {
  const store = makeStore();
  const c = _makeCacheBackend(store);
  c.setYahooCache('X', '1d', '5y', { v:1 });
  c.setYahooCache('X', '1d', '5y', { v:2 });
  const got = c.getYahooCache('X', '1d', '5y');
  assert.deepEqual(got, { v:2 });
  // The cache should still only have 1 entry (no duplication on overwrite).
  const raw = JSON.parse(store.getItem(YAHOO_CACHE_KEY));
  assert.equal(Object.keys(raw).length, 1);
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
