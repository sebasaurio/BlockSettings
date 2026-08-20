// tests/test_core_parity.mjs — Guard de drift entre las FUENTES ESM y el
// bundle browser GENERADO (data/dist/bsg-core.js).
//
// Tras el refactor (F3): ya no hay copias manuales del core (lib_bsg.mjs,
// index.html, test_constrainers.mjs) que sincronizar a mano. El único
// artefacto derivado es el dist, generado por tools/build-dist.mjs. Este
// test:
//   1. Verifica que el dist commiteado está al día (build-dist --check).
//   2. Ejecuta el dist en un sandbox vm y compara SU salida contra las
//      fuentes ESM sobre una matriz de inputs (paridad funcional real).
//   3. Mantiene los smoke tests de ZIP/roundtrip del core.
//
// Run with: node tests/test_core_parity.mjs

import assert from 'node:assert/strict';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

// ── Importar fuentes ESM ─────────────────────────────────────────────────
const core = await import(pathToFileURL(resolve(REPO_ROOT, 'data/bsg-core.mjs')).href);

// ── 1. El dist commiteado debe estar al día ───────────────────────────────
{
  execFileSync('node', ['tools/build-dist.mjs', '--check'], { cwd: REPO_ROOT, stdio: 'inherit' });
  console.log('  ✓ dist/bsg-core.js + dist/sqx-mapper.js up to date (build-dist --check)');
}

// ── 2. Cargar el dist en un sandbox browser-like ──────────────────────────
function loadDist(file) {
  const code = readFileSync(resolve(REPO_ROOT, file), 'utf8');
  const sandbox = {
    window: {},
    crypto: globalThis.crypto,
    TextEncoder,
    TextDecoder,
    CompressionStream: globalThis.CompressionStream,
    DecompressionStream: globalThis.DecompressionStream,
    console,
  };
  vm.createContext(sandbox);
  vm.runInContext(code, sandbox, { filename: file });
  return sandbox;
}

const sandbox = loadDist('data/dist/bsg-core.js');
const dist = sandbox.BSG_CORE;
assert.ok(dist, 'BSG_CORE global missing in dist');
const distData = sandbox.window.BSG_DATA;
assert.ok(distData, 'BSG_DATA compat global missing in dist');
console.log('  ✓ dist loads in vm sandbox → window.BSG_CORE + window.BSG_DATA');

// ── 3. Superficie de exports idéntica ─────────────────────────────────────
{
  const coreKeys = Object.keys(core).sort();
  const distKeys = Object.keys(dist).sort();
  const missing = coreKeys.filter(k => !distKeys.includes(k));
  assert.deepStrictEqual(missing, [], 'dist missing exports present in source');
  for (const k of ['INDICATORS', 'KITS', 'SYMBOL_LIST', 'TF_OPTIONS', 'STRATEGY_MODES', 'TYPE_NAMES', 'IND_NAME', 'BLOCK_CATALOG']) {
    // JSON.stringify omite functions (p.ej. range specs `(r) => ...`) —
    // comparamos la parte estructural; las functions specs se ejercitan
    // vía buildPatchList en la matriz de abajo.
    assert.strictEqual(JSON.stringify(dist[k]), JSON.stringify(core[k]), `dist constant ${k} differs`);
    assert.strictEqual(JSON.stringify(distData[k]), JSON.stringify(core[k]), `BSG_DATA compat ${k} differs`);
  }
  console.log(`  ✓ export surface parity (${coreKeys.length} exports)`);
}

// ── 4. computeRanges + normalizeRanges parity over a matrix ───────────────
const ASSETS = ['forex_major', 'forex_minor', 'index', 'crypto', 'commodity', 'stock'];
const TFS    = [1, 5, 15, 30, 60, 240, 1440, 10080];
const STRA   = [0.5, 1.0, 1.8, 3.0];
const VOLS   = [0, 0.005, 0.012, 0.04];

let n = 0;
for (const asset of ASSETS) {
  for (const tf of TFS) {
    for (const mult of STRA) {
      for (const vol of VOLS) {
        const a = core.normalizeRanges(core.computeRanges(tf, asset, vol, mult));
        const b = dist.normalizeRanges(dist.computeRanges(tf, asset, vol, mult));
        assert.strictEqual(JSON.stringify(b), JSON.stringify(a), `ranges diverged: ${asset} tf=${tf} mult=${mult} vol=${vol}`);
        n++;
      }
    }
  }
}
console.log(`  ✓ computeRanges + normalizeRanges parity across ${n} inputs`);

// ── 5. buildPatchList parity (with and without kit, dist vs source) ───────
{
  const a = core.buildPatchList(core.normalizeRanges(core.computeRanges(60, 'forex_minor', 0.012, 1.8)));
  const b = dist.buildPatchList(dist.normalizeRanges(dist.computeRanges(60, 'forex_minor', 0.012, 1.8)));
  assert.strictEqual(JSON.stringify(b), JSON.stringify(a), 'buildPatchList (all) diverged');
  for (const k of ['trend', 'reversion', 'breakout', 'volatility']) {
    const ak = core.buildPatchList(core.normalizeRanges(core.computeRanges(60, 'forex_minor', 0.012, 1.8)), k);
    const bk = dist.buildPatchList(dist.normalizeRanges(dist.computeRanges(60, 'forex_minor', 0.012, 1.8)), k);
    assert.strictEqual(JSON.stringify(bk), JSON.stringify(ak), `buildPatchList kit=${k} diverged`);
  }
  for (const dir of ['long', 'short', 'both']) {
    const ad = core.buildPatchList(core.normalizeRanges(core.computeRanges(60, 'forex_minor', 0.012, 1.8)), null, null, dir);
    const bd = dist.buildPatchList(dist.normalizeRanges(dist.computeRanges(60, 'forex_minor', 0.012, 1.8)), null, null, dir);
    assert.strictEqual(JSON.stringify(bd), JSON.stringify(ad), `buildPatchList direction=${dir} diverged`);
  }
  console.log('  ✓ buildPatchList parity (all kits + directions)');
}

// ── 6. computeSltpRanges parity ───────────────────────────────────────────
const SLTP_SYMS = [
  { sym: 'EURUSD', asset: 'forex_major' },
  { sym: 'USDJPY', asset: 'forex_major' },
  { sym: 'EURJPY', asset: 'forex_minor' },
  { sym: 'BTCUSD', asset: 'crypto' },
  { sym: 'NQ',     asset: 'index' },
  { sym: 'XAUUSD', asset: 'commodity' },
  { sym: 'AAPL',   asset: 'stock' },
];
let sltpN = 0;
for (const { sym, asset } of SLTP_SYMS) {
  for (const tf of [1, 15, 240, 1440]) {
    for (const mult of [0.5, 1.0, 1.8, 3.0]) {
      for (const vol of [0, 0.005, 0.04]) {
        for (const withPrice of [false, true]) {
          const opts = { sym, lastPrice: withPrice ? 12345 : 0 };
          const a = core.computeSltpRanges(tf, asset, vol, mult, opts);
          const b = dist.computeSltpRanges(tf, asset, vol, mult, opts);
          assert.strictEqual(JSON.stringify(b), JSON.stringify(a), `computeSltpRanges diverged: ${sym} tf=${tf} mult=${mult} vol=${vol} price=${withPrice}`);
          sltpN++;
          const optsAtr = { ...opts, atr: 1.5, atrPeriod: 21 };
          const aAtr = core.computeSltpRanges(tf, asset, vol, mult, optsAtr);
          const bAtr = dist.computeSltpRanges(tf, asset, vol, mult, optsAtr);
          assert.strictEqual(JSON.stringify(bAtr), JSON.stringify(aAtr), `computeSltpRanges(atr) diverged: ${sym} tf=${tf}`);
          sltpN++;
        }
      }
    }
  }
}
console.log(`  ✓ computeSltpRanges parity across ${sltpN} inputs`);

// ── 7. Helpers SL/TP + símbolos + vol regime ─────────────────────────────
{
  const bars = Array.from({ length: 60 }, (_, i) => ({
    o: 100 + i * 0.1, h: 100 + i * 0.1 + 1.5, l: 100 + i * 0.1 - 1, c: 100 + i * 0.1 + 0.5,
  }));
  for (const period of [1, 5, 14]) {
    assert.strictEqual(dist.computeWilderAtr(bars, period), core.computeWilderAtr(bars, period), `computeWilderAtr period=${period} diverged`);
  }
  assert.strictEqual(JSON.stringify(dist.resampleBars(bars, 4)), JSON.stringify(core.resampleBars(bars, 4)), 'resampleBars diverged');
  for (const tf of [1, 5, 15, 30, 60, 120, 240, 1440, 10080]) {
    assert.strictEqual(JSON.stringify(dist.sltpIntervalFor(tf)), JSON.stringify(core.sltpIntervalFor(tf)), `sltpIntervalFor tf=${tf} diverged`);
  }
  for (const strat of ['scalping', 'day', 'swing', 'position', 'bogus']) {
    for (const regime of [null, 'low', 'normal', 'high']) {
      assert.strictEqual(dist.recommendSltpProfile(strat, regime), core.recommendSltpProfile(strat, regime),
        `recommendSltpProfile ${strat}/${regime} diverged`);
    }
  }
  for (const sym of ['EURUSD', 'XAUUSD', 'BTCUSD', 'NQ', 'AAPL', 'EURGBP', 'ZZZZZZ']) {
    assert.strictEqual(dist.toYahooSym(sym), core.toYahooSym(sym), `toYahooSym ${sym} diverged`);
    assert.strictEqual(dist.classifySym(sym, null), core.classifySym(sym, null), `classifySym ${sym} diverged`);
  }
  const closes = Array.from({ length: 120 }, (_, i) => 100 + Math.sin(i / 7) * 3 + i * 0.02);
  assert.strictEqual(JSON.stringify(dist.computeVolRegime(closes)), JSON.stringify(core.computeVolRegime(closes)), 'computeVolRegime diverged');
  console.log('  ✓ helpers parity (ATR, resample, sltpInterval, recommend, symbols, volRegime)');
}

// ── 8. applyPatchesToXml parity contra fixture real (path regex en Node) ──
{
  const xml = readFileSync(resolve(REPO_ROOT, 'extracted/config.xml'), 'utf-8');
  const ranges = core.normalizeRanges(core.computeRanges(15, 'forex_major', 0, 1.0));
  const patches = core.buildPatchList(ranges, 'reversion');
  const a = core.applyPatchesToXml(xml, patches).xmlString;
  const b = dist.applyPatchesToXml(xml, patches).xmlString;
  assert.strictEqual(b, a, 'applyPatchesToXml diverged on real config.xml (reversion kit)');
  console.log('  ✓ applyPatchesToXml parity on extracted/config.xml (reversion)');
}

// ── 9. ZIP round-trip: extract config.xml from the real template via core ─
{
  const sqbTemplate = readFileSync(resolve(REPO_ROOT, 'BlockSettings.zip'));
  const sqbBytes = new Uint8Array(sqbTemplate);
  const { filename: f1, raw: r1 } = await core.extractZipEntry(sqbBytes);
  assert.strictEqual(f1, 'config.xml', 'first entry of BlockSettings.zip must be config.xml');
  assert.ok(r1.length > 10000, 'config.xml must be non-trivial');
  console.log(`  ✓ extractZipEntry parsed BlockSettings.zip → ${f1} (${r1.length} bytes)`);
}

// ── 10. End-to-end: build a .sqb via core and verify roundtrip ────────────
{
  const sqbTemplate = readFileSync(resolve(REPO_ROOT, 'BlockSettings.zip'));
  const sqbBytes = new Uint8Array(sqbTemplate);
  const entry = await core.extractZipEntry(sqbBytes);
  const xmlText = new TextDecoder().decode(entry.raw);
  const ranges = core.normalizeRanges(core.computeRanges(15, 'forex_major', 0, 1.0));
  const patches = core.buildPatchList(ranges, 'reversion');
  const patched = core.applyPatchesToXml(xmlText, patches).xmlString;

  const sqbOut = await core.buildSqb(sqbBytes, patched, { includeOriginalBackup: true });
  const { raw: outConfig } = await core.extractZipEntry(sqbOut.zipBytes);
  const outText = new TextDecoder().decode(outConfig);
  assert.strictEqual(outText, patched, 'embedded config.xml in built .sqb does not match patched XML');
  const sqbText = new TextDecoder().decode(sqbOut.zipBytes);
  assert.ok(sqbText.includes('config.original.xml'),
    'expected config.original.xml backup entry in built .sqb');
  console.log(`  ✓ buildSqb round-trip: ${sqbOut.zipBytes.length} bytes, embedded config.xml + backup match`);
}

// ── 11. Dist sqx-mapper: misma superficie + parseCsv parity ───────────────
{
  const sqxSandbox = loadDist('data/dist/sqx-mapper.js');
  const sqxDist = sqxSandbox.SQX_MAPPER;
  assert.ok(sqxDist, 'SQX_MAPPER global missing in dist');
  const sqxSrc = await import(pathToFileURL(resolve(REPO_ROOT, 'data/sqx-mapper.mjs')).href);
  for (const k of Object.keys(sqxSrc)) {
    assert.ok(k in sqxDist, `sqx dist missing export ${k}`);
  }
  const CSV = 'Symbol,Type,Property,Value\nEURUSDm,Double,SYMBOL_TRADE_TICK_SIZE,0.00001\n';
  assert.strictEqual(JSON.stringify(sqxDist.parseCsv(CSV)), JSON.stringify(sqxSrc.parseCsv(CSV)), 'sqx parseCsv diverged');
  console.log('  ✓ data/dist/sqx-mapper.js parity (export surface + parseCsv)');
}

console.log(`\n${n + sltpN + 10} parity assertions passed.`);
