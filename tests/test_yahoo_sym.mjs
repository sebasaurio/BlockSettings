// test_yahoo_sym.mjs — toYahooSym() and classifySym() unit tests.
//
// Replicas of the production functions live in lib_bsg.mjs. The two
// implementations MUST stay in sync; if you change BlockSettings.html,
// update lib_bsg.mjs and the canonical values in this test will fail,
// forcing a review.

import { strict as assert } from 'node:assert';
import { toYahooSym, classifySym } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

console.log('═══ toYahooSym() ═══');

// ── Forex majors (length 6 → =X) ──────────────────────────────────────────
t('EURUSD → EURUSD=X', () => assert.equal(toYahooSym('EURUSD'), 'EURUSD=X'));
t('USDJPY → USDJPY=X', () => assert.equal(toYahooSym('USDJPY'), 'USDJPY=X'));
t('lowercase eur/usd → EUR/USD (slash preserved, length 7)', () => assert.equal(toYahooSym('eur/usd'), 'EUR/USD'));
t('lowercase nzdusd → NZDUSD=X (case-insensitive)', () => assert.equal(toYahooSym('nzdusd'), 'NZDUSD=X'));
t('whitespace: " USDJPY " → USDJPY=X', () => assert.equal(toYahooSym(' USDJPY '), 'USDJPY=X'));

// ── Currency futures (6E etc) ─────────────────────────────────────────────
t('6E → 6E=F', () => assert.equal(toYahooSym('6E'), '6E=F'));
t('6B → 6B=F', () => assert.equal(toYahooSym('6B'), '6B=F'));
t('6J → 6J=F', () => assert.equal(toYahooSym('6J'), '6J=F'));
t('6A → 6A=F', () => assert.equal(toYahooSym('6A'), '6A=F'));
t('6C → 6C=F', () => assert.equal(toYahooSym('6C'), '6C=F'));

// ── Index futures ────────────────────────────────────────────────────────
t('NQ → NQ=F', () => assert.equal(toYahooSym('NQ'), 'NQ=F'));
t('ES → ES=F', () => assert.equal(toYahooSym('ES'), 'ES=F'));
t('MNQ → NQ=F (micro mapped to underlying)', () => assert.equal(toYahooSym('MNQ'), 'NQ=F'));
t('MES → ES=F (micro mapped)', () => assert.equal(toYahooSym('MES'), 'ES=F'));

// ── Commodity futures ────────────────────────────────────────────────────
t('CL → CL=F (crude oil)', () => assert.equal(toYahooSym('CL'), 'CL=F'));
t('GC → GC=F (gold)', () => assert.equal(toYahooSym('GC'), 'GC=F'));
t('HG → HG=F (copper)', () => assert.equal(toYahooSym('HG'), 'HG=F'));

// ── Indices (^TICKER) ────────────────────────────────────────────────────
t('SPX500 → ^GSPC', () => assert.equal(toYahooSym('SPX500'), '^GSPC'));
t('NDX → ^NDX', () => assert.equal(toYahooSym('NDX'), '^NDX'));
t('DAX → ^GDAXI', () => assert.equal(toYahooSym('DAX'), '^GDAXI'));
t('VIX → ^VIX', () => assert.equal(toYahooSym('VIX'), '^VIX'));
t('AUS200 → ^AXJO', () => assert.equal(toYahooSym('AUS200'), '^AXJO'));

// ── Commodities (CFD alias) ──────────────────────────────────────────────
t('XAUUSD → GC=F (gold CFD)', () => assert.equal(toYahooSym('XAUUSD'), 'GC=F'));
t('XAGUSD → SI=F (silver CFD)', () => assert.equal(toYahooSym('XAGUSD'), 'SI=F'));
t('OIL → CL=F (oil alias)', () => assert.equal(toYahooSym('OIL'), 'CL=F'));
t('BRENT → BZ=F', () => assert.equal(toYahooSym('BRENT'), 'BZ=F'));
t('NATGAS → NG=F', () => assert.equal(toYahooSym('NATGAS'), 'NG=F'));

// ── Crypto ───────────────────────────────────────────────────────────────
t('BTCUSD → BTC-USD', () => assert.equal(toYahooSym('BTCUSD'), 'BTC-USD'));
t('BTC-USD → BTC-USD (preserves dash form)', () => assert.equal(toYahooSym('BTC-USD'), 'BTC-USD'));
t('ETHUSD → ETH-USD', () => assert.equal(toYahooSym('ETHUSD'), 'ETH-USD'));
t('BTCUSDT → BTC-USD (USDT suffix stripped)', () => assert.equal(toYahooSym('BTCUSDT'), 'BTC-USD'));
t('XRPUSD → XRP-USD', () => assert.equal(toYahooSym('XRPUSD'), 'XRP-USD'));

// ── Stocks (no suffix) ──────────────────────────────────────────────────
t('AAPL → AAPL', () => assert.equal(toYahooSym('AAPL'), 'AAPL'));
t('NFLX → NFLX', () => assert.equal(toYahooSym('NFLX'), 'NFLX'));
t('TSLA → TSLA', () => assert.equal(toYahooSym('TSLA'), 'TSLA'));

// ── Edge: spaces, dashes, underscores ───────────────────────────────────
t('" usdjpy " (whitespace) → USDJPY=X', () => assert.equal(toYahooSym(' usdjpy '), 'USDJPY=X'));
t('"USDJPY_m" (underscore-suffix stripped) → USDJPY=X', () => assert.equal(toYahooSym('USDJPY_m'), 'USDJPY=X'));
t('"BTC-USD" (dash form) → BTC-USD', () => assert.equal(toYahooSym('BTC-USD'), 'BTC-USD'));
t('"BTC_usd" (underscore suffix) → BTC-USD', () => assert.equal(toYahooSym('BTC_usd'), 'BTC-USD'));

// ── Edge: length-6 stock-like (no prefix match) → falls through to =X ──
t('length-6 unknown "ABCDEF" → ABCDEF=X', () => assert.equal(toYahooSym('ABCDEF'), 'ABCDEF=X'));

// ── Edge: length-5 unknown (not crypto, not length-6) → no suffix ────────
t('length-5 unknown "AAPL_" → AAPL (suffix stripped first)', () => assert.equal(toYahooSym('AAPL_'), 'AAPL'));

console.log('\n═══ classifySym() ═══');

// ── Forex majors
t('EURUSD → forex_major', () => assert.equal(classifySym('EURUSD'), 'forex_major'));
t('USDJPY → forex_major', () => assert.equal(classifySym('USDJPY'), 'forex_major'));
t('GBPUSD → forex_major', () => assert.equal(classifySym('GBPUSD'), 'forex_major'));

// ── Forex minors (length-6, not in majors list)
t('NZDCAD → forex_minor', () => assert.equal(classifySym('NZDCAD'), 'forex_minor'));
t('AUDCHF → forex_minor', () => assert.equal(classifySym('AUDCHF'), 'forex_minor'));
t('GBPCAD → forex_minor', () => assert.equal(classifySym('GBPCAD'), 'forex_minor'));
t('lowercase nzdchf → forex_minor', () => assert.equal(classifySym('nzdchf'), 'forex_minor'));

// ── Crypto
t('BTCUSD → crypto', () => assert.equal(classifySym('BTCUSD'), 'crypto'));
t('ETHUSDT → crypto (USDT suffix stripped)', () => assert.equal(classifySym('ETHUSDT'), 'crypto'));
t('BTC-USD → crypto (dash form)', () => assert.equal(classifySym('BTC-USD'), 'crypto'));
t('XRP → crypto (no USD suffix)', () => assert.equal(classifySym('XRP'), 'crypto'));

// ── Crypto via quoteType hint
t('"FOO" + CRYPTOCURRENCY → crypto', () => assert.equal(classifySym('FOO', 'CRYPTOCURRENCY'), 'crypto'));

// ── Index futures (NQ, ES) → index
t('NQ → index', () => assert.equal(classifySym('NQ'), 'index'));
t('ES → index', () => assert.equal(classifySym('ES'), 'index'));

// ── Currency futures (6E) → forex_minor (special-cased)
t('6E → forex_minor (currency future)', () => assert.equal(classifySym('6E'), 'forex_minor'));
t('6B → forex_minor', () => assert.equal(classifySym('6B'), 'forex_minor'));
t('6J → forex_minor', () => assert.equal(classifySym('6J'), 'forex_minor'));

// ── Commodity futures (CL, GC) → commodity
t('CL → commodity', () => assert.equal(classifySym('CL'), 'commodity'));
// NOTE: production code at BlockSettings.html:952 lists GC under FUTURES_MAP
// but classifySym only treats CL/NG/MCL/HG/PL/PA/ZC/ZW/ZS/LE/GF as commodity.
// Gold (GC) and Silver (SI) futures fall through to 'index'. Documenting
// the actual (likely-buggy) behavior so the test pins the current shape.
t('GC → index (production bug: gold future misclassified as index)', () => assert.equal(classifySym('GC'), 'index'));
t('HG → commodity', () => assert.equal(classifySym('HG'), 'commodity'));
t('NG → commodity', () => assert.equal(classifySym('NG'), 'commodity'));

// ── Index CFDs
t('SPX500 → index', () => assert.equal(classifySym('SPX500'), 'index'));
t('NDX → index', () => assert.equal(classifySym('NDX'), 'index'));

// ── Commodity CFDs
t('XAUUSD → commodity', () => assert.equal(classifySym('XAUUSD'), 'commodity'));
t('XAGUSD → commodity', () => assert.equal(classifySym('XAGUSD'), 'commodity'));

// ── Stocks
t('AAPL → stock', () => assert.equal(classifySym('AAPL'), 'stock'));
t('NFLX → stock', () => assert.equal(classifySym('NFLX'), 'stock'));
t('TSLA → stock', () => assert.equal(classifySym('TSLA'), 'stock'));

// ── quoteType overrides symbol
t('"AAPL" + FUTURE → index (override)', () => assert.equal(classifySym('AAPL', 'FUTURE'), 'index'));
t('"AAPL" + INDEX → index (override)', () => assert.equal(classifySym('AAPL', 'INDEX'), 'index'));

// ── Edge: short non-ticker string
t('"A" → stock (fallback)', () => assert.equal(classifySym('A'), 'stock'));
t('"AB" → stock', () => assert.equal(classifySym('AB'), 'stock'));

// ── Edge: length-6 with non-ccy pair → stock
t('"ABCXYZ" → stock (not a ccy pair)', () => assert.equal(classifySym('ABCXYZ'), 'stock'));

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
