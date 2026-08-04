// tests/test_core_parity.mjs — Verify that data/bsg-core.mjs produces the
// SAME output as tests/lib_bsg.mjs for the same inputs. Catches drift if
// either copy is edited without updating the other.
//
// Run with: node tests/test_core_parity.mjs

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

// ── Import both copies ────────────────────────────────────────────────────
const lib = await import(pathToFileURL(resolve(REPO_ROOT, 'tests/lib_bsg.mjs')).href);
const core = await import(pathToFileURL(resolve(REPO_ROOT, 'data/bsg-core.mjs')).href);

// ── 1. Constants must be the same identity ────────────────────────────────
for (const k of ['INDICATORS', 'KITS', 'SYMBOL_LIST', 'TF_OPTIONS', 'STRATEGY_MODES', 'TYPE_NAMES', 'IND_NAME']) {
  assert.strictEqual(core[k], lib[k], `constant ${k} differs`);
}
for (const k of ['SLTP_PROFILES', 'REF_PRICE', 'SLTP_SQX_DEFAULTS', 'SLTP_PROFILE_ORDER']) {
  assert.deepStrictEqual(core[k], lib[k], `SL/TP constant ${k} differs`);
}
for (const f of ['computeWilderAtr', 'resampleBars', 'sltpIntervalFor', 'recommendSltpProfile']) {
  assert.strictEqual(typeof core[f], 'function', `core.${f} missing`);
  assert.strictEqual(typeof lib[f], 'function', `lib.${f} missing`);
}

// ── 2. computeRanges parity over a matrix of inputs ──────────────────────
const ASSETS = ['forex_major', 'forex_minor', 'index', 'crypto', 'commodity', 'stock'];
const TFS    = [1, 5, 15, 30, 60, 240, 1440, 10080];
const STRA   = [0.5, 1.0, 1.8, 3.0];
const VOLS   = [0, 0.005, 0.012, 0.04];

let n = 0;
for (const asset of ASSETS) {
  for (const tf of TFS) {
    for (const mult of STRA) {
      for (const vol of VOLS) {
        const a = lib.computeRanges(tf, asset, vol, mult);
        const b = core.computeRanges(tf, asset, vol, mult);
        assert.deepStrictEqual(b, a, `computeRanges diverged: ${asset} tf=${tf} mult=${mult} vol=${vol}`);
        n++;
      }
    }
  }
}
console.log(`  ✓ computeRanges parity across ${n} inputs`);

// ── 3. applyDynamicSteps + applyConstrainers parity ──────────────────────
const libR = lib.computeRanges(60, 'forex_minor', 0.012, 1.8);
const coreR = core.computeRanges(60, 'forex_minor', 0.012, 1.8);
lib.applyDynamicSteps(libR);  core.applyDynamicSteps(coreR);
lib.applyConstrainers(libR);  core.applyConstrainers(coreR);
assert.deepStrictEqual(coreR, libR, 'applyDynamicSteps + applyConstrainers diverged');
console.log('  ✓ applyDynamicSteps + applyConstrainers parity');

// ── 4. buildPatchList parity (with and without kit) ──────────────────────
const kits = [null, 'trend', 'reversion', 'breakout', 'volatility'];
for (const k of kits) {
  const a = lib.buildPatchList(libR, k);
  const b = core.buildPatchList(coreR, k);
  assert.strictEqual(b.length, a.length, `buildPatchList length diverged for kit=${k}`);
  for (let i = 0; i < a.length; i++) {
    assert.deepStrictEqual(b[i], a[i], `buildPatchList[${i}] diverged for kit=${k}`);
  }
}
console.log('  ✓ buildPatchList parity (all kits)');

// ── 4b. computeSltpRanges parity (SL/TP reference ranges) ────────────────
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
          const a = lib.computeSltpRanges(tf, asset, vol, mult, opts);
          const b = core.computeSltpRanges(tf, asset, vol, mult, opts);
          assert.deepStrictEqual(b, a, `computeSltpRanges diverged: ${sym} tf=${tf} mult=${mult} vol=${vol} price=${withPrice}`);
          sltpN++;
          // Con ATR real también
          const optsAtr = { ...opts, atr: 1.5, atrPeriod: 21 };
          const aAtr = lib.computeSltpRanges(tf, asset, vol, mult, optsAtr);
          const bAtr = core.computeSltpRanges(tf, asset, vol, mult, optsAtr);
          assert.deepStrictEqual(bAtr, aAtr, `computeSltpRanges(atr) diverged: ${sym} tf=${tf}`);
          sltpN++;
        }
      }
    }
  }
}
console.log(`  ✓ computeSltpRanges parity across ${sltpN} inputs`);

// ── 4c. New SL/TP helpers parity ───────────────────────────────────────────
const bars = Array.from({ length: 60 }, (_, i) => ({
  o: 100 + i * 0.1, h: 100 + i * 0.1 + 1.5, l: 100 + i * 0.1 - 1, c: 100 + i * 0.1 + 0.5,
}));
for (const period of [1, 5, 14]) {
  assert.strictEqual(core.computeWilderAtr(bars, period), lib.computeWilderAtr(bars, period), `computeWilderAtr period=${period} diverged`);
}
assert.deepStrictEqual(core.resampleBars(bars, 4), lib.resampleBars(bars, 4), 'resampleBars diverged');
for (const tf of [1, 5, 15, 30, 60, 120, 240, 1440, 10080]) {
  assert.deepStrictEqual(core.sltpIntervalFor(tf), lib.sltpIntervalFor(tf), `sltpIntervalFor tf=${tf} diverged`);
}
for (const strat of ['scalping', 'day', 'swing', 'position', 'bogus']) {
  for (const regime of [null, 'low', 'normal', 'high']) {
    assert.strictEqual(core.recommendSltpProfile(strat, regime), lib.recommendSltpProfile(strat, regime),
      `recommendSltpProfile ${strat}/${regime} diverged`);
  }
}
console.log('  ✓ SL/TP helpers parity (computeWilderAtr, resampleBars, sltpIntervalFor, recommendSltpProfile)');

// ── 5. applyPatchesToXml parity against a real fixture ───────────────────
const xmlPath = resolve(REPO_ROOT, 'extracted/config.xml');
const xml = readFileSync(xmlPath, 'utf-8');
const aXml = lib.applyPatchesToXml(xml, lib.buildPatchList(libR, 'reversion'));
const bXml = core.applyPatchesToXml(xml, core.buildPatchList(coreR, 'reversion'));
assert.strictEqual(bXml, aXml, 'applyPatchesToXml diverged on real config.xml (reversion kit)');
console.log('  ✓ applyPatchesToXml parity on extracted/config.xml (reversion)');

// ── 6. ZIP round-trip: extract config.xml from the real template via core ─
const sqbTemplate = readFileSync(resolve(REPO_ROOT, 'BlockSettings.zip'));
const sqbBytes = new Uint8Array(sqbTemplate);
const { filename: f1, raw: r1 } = await core.extractZipEntry(sqbBytes);
assert.strictEqual(f1, 'config.xml', 'first entry of BlockSettings.zip must be config.xml');
assert.ok(r1.length > 10000, 'config.xml must be non-trivial');
console.log(`  ✓ extractZipEntry parsed BlockSettings.zip → ${f1} (${r1.length} bytes)`);

// ── 7. End-to-end: build a .sqb via core and verify the embedded config.xml
// matches the patched XML we already proved parity on in step 5.
const sqbOut = await core.buildSqb(sqbBytes, bXml, { includeOriginalBackup: true });
const { raw: outConfig } = await core.extractZipEntry(sqbOut.zipBytes);
const outText = new TextDecoder().decode(outConfig);
assert.strictEqual(outText, bXml, 'embedded config.xml in built .sqb does not match patched XML');
console.log(`  ✓ buildSqb round-trip: ${sqbOut.zipBytes.length} bytes, embedded config.xml matches`);

// ── 8. The .sqb must also contain the original config.xml as a backup entry
// (extractZipEntry returns the first entry; verify the second by scanning
// the EOCD central directory for both filenames).
const sqbText = new TextDecoder().decode(sqbOut.zipBytes);
// Check that the literal bytes "config.original.xml" appear in the central dir.
assert.ok(sqbText.includes('config.original.xml'),
  'expected config.original.xml backup entry in built .sqb');
console.log('  ✓ buildSqb includes config.original.xml backup entry');

console.log(`\n${n + sltpN + 9} parity assertions passed.`);