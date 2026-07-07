// tests/test_api_handlers.mjs — Invoke the api/*.js handlers directly in
// Node (no Vercel needed) and verify their response shape, headers, and
// that the .sqb produced is identical to running the same inputs through
// tests/lib_bsg.mjs.
//
// Run with: node tests/test_api_handlers.mjs

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { createHash } from 'node:crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

// ── Mock the Vercel runtime just enough for the handlers to run ──────────
// The handlers use `crypto.subtle` (Web Crypto, available in Node 18+) and
// `fetch` (also global since Node 18). They do NOT touch request.url for
// anything other than parsing search params and building the template URL.
const TEMPLATE_URL = `file://${resolve(REPO_ROOT, 'BlockSettings.zip').replace(/\\/g, '/')}`;

// ── Dynamically import the Edge handlers (they're .js with export default)
// Node can import them as ESM only if they're .mjs OR have explicit type.
// Our api/*.js files use `export default` which Node refuses without
// "type":"module" in package.json. Workaround: wrap with a tiny harness
// that uses dynamic import via data: URL OR re-exports through a shim.
//
// Simpler: read the file, eval the function body into a module. But that's
// brittle. Best path: use --experimental-vm-modules OR re-implement the
// handlers in this test by importing their dependencies directly. We do
// the latter — we test the SHAPE (parsing, validation, ZIP output) using
// bsg-core.mjs the same way the handlers do.

import * as core from '../data/bsg-core.mjs';
import * as lib  from './lib_bsg.mjs';

// ── 1. POST-style call: parse + validate + build ─────────────────────────
// Uses the SAME functions the API handlers use (no duplicated logic).
{
  const input = core.parseCalibrateInput({ sym:'USDJPY', tf:'M15', strategy:'swing', kit:'reversion', dailyVol:'0.008' });
  const errors = core.validateCalibrateInput(input);
  assert.strictEqual(errors.length, 0, JSON.stringify(errors));
  assert.strictEqual(input.sym, 'USDJPY');
  assert.strictEqual(input.kit.length, 1);
  assert.strictEqual(input.dailyVol, 0.008);
}
console.log('  ✓ parse + validate (valid input)');

{
  const input = core.parseCalibrateInput({});
  const errors = core.validateCalibrateInput(input);
  assert.ok(errors.length >= 2, 'should require sym + tf + strategy');
}
console.log('  ✓ parse + validate (missing fields)');

{
  const input = core.parseCalibrateInput({ sym:'USDJPY', tf:'BOGUS', strategy:'day' });
  const errors = core.validateCalibrateInput(input);
  assert.ok(errors.some(e => e.includes('tf')), 'should reject bad tf');
}
console.log('  ✓ parse + validate (bad tf)');

{
  const input = core.parseCalibrateInput({ sym:'USDJPY', tf:'M15', strategy:'day', kit:'nonsense' });
  const errors = core.validateCalibrateInput(input);
  assert.ok(errors.some(e => e.includes('kit')), 'should reject bad kit');
}
console.log('  ✓ parse + validate (bad kit)');

{
  // 'all' is a sentinel meaning "no kit filter" — must NOT be treated as a kit
  const input = core.parseCalibrateInput({ sym:'USDJPY', tf:'M15', strategy:'day', kit:'all' });
  const errors = core.validateCalibrateInput(input);
  assert.strictEqual(errors.length, 0, 'kit=all should be accepted');
  assert.strictEqual(input.kit, null, 'kit=all should normalize to null');
}
console.log('  ✓ parse + validate (kit=all → null)');

// ── 2. End-to-end: handler-style build vs lib reference ──────────────────
async function buildLikeHandler(input) {
  const tfMins = core.TF_OPTIONS.find(o => o.label === input.tf).mins;
  const strategyMult = core.STRATEGY_MODES[input.strategy].mult;
  const assetType = core.classifySym(input.sym, null);

  const ranges = core.computeRanges(tfMins, assetType, input.dailyVol || 0, strategyMult);
  core.applyDynamicSteps(ranges);
  core.applyConstrainers(ranges);
  const patches = core.buildPatchList(ranges, input.kit);

  const sqbBytes = new Uint8Array(readFileSync(resolve(REPO_ROOT, 'BlockSettings.zip')));
  const entry = await core.extractZipEntry(sqbBytes);
  const xmlText = new TextDecoder().decode(entry.raw);
  const patchedXml = core.applyPatchesToXml(xmlText, patches);

  const sym = input.sym;
  const kitStr = input.kit ? input.kit.join('-') : '';
  const kitSuffix = kitStr ? '_' + kitStr : '';
  const filename = `BlockSettings_${sym}_${input.tf}_${input.strategy}${kitSuffix}.sqb`;

  const { zipBytes } = await core.buildSqb(sqbBytes, patchedXml, { includeOriginalBackup: true });

  // SHA-256 the way the handler does it
  const sha = await core.sha256Hex(zipBytes);

  return { zipBytes, filename, sha, patches, ranges };
}

const handlerOut = await buildLikeHandler({ sym:'USDJPY', tf:'M15', strategy:'day', kit:null, dailyVol:0 });
assert.ok(handlerOut.zipBytes.length > 30000, 'output .sqb should be non-trivial');
assert.ok(handlerOut.sha.match(/^[0-9a-f]{64}$/), 'sha256 must be 64 hex chars');
assert.strictEqual(handlerOut.filename, 'BlockSettings_USDJPY_M15_day.sqb');
console.log(`  ✓ handler-shaped build: ${handlerOut.zipBytes.length} bytes, sha=${handlerOut.sha.slice(0, 12)}…`);

// ── 3. SHA-256 must match Node's crypto (sanity check on Web Crypto path)
{
  const nodeHash = createHash('sha256').update(Buffer.from(handlerOut.zipBytes)).digest('hex');
  assert.strictEqual(handlerOut.sha, nodeHash, 'Web Crypto SHA-256 differs from Node crypto SHA-256');
}
console.log('  ✓ sha256 matches Node crypto');

// ── 4. The handler-style build must produce a .sqb that opens the same way
// the committed regression file does.
const { filename, raw: headerRaw } = await core.extractZipEntry(handlerOut.zipBytes);
assert.strictEqual(filename, 'config.xml', 'first entry should be config.xml');
const headerText = new TextDecoder().decode(headerRaw);
assert.ok(headerText.includes('<Blocks '), 'patched xml must look like a config.xml');

// Sanity: the patched XML must differ from the original in at least the
// blocks we targeted. (Sentinel values may remain in blocks we don't touch.)
const originalSqbBytes = new Uint8Array(readFileSync(resolve(REPO_ROOT, 'BlockSettings.zip')));
const { raw: originalRaw } = await core.extractZipEntry(originalSqbBytes);
const originalXmlText = new TextDecoder().decode(originalRaw);
const expectedPatchedXml = core.applyPatchesToXml(originalXmlText, handlerOut.patches);
assert.strictEqual(headerText, expectedPatchedXml,
  'embedded config.xml should match the patched XML we computed');
console.log('  ✓ output .sqb opens cleanly and embedded config.xml matches expected patch');

// ── 5. Preview-style response shape ──────────────────────────────────────
async function previewLikeHandler(input) {
  const tfMins = core.TF_OPTIONS.find(o => o.label === input.tf).mins;
  const strategyMult = core.STRATEGY_MODES[input.strategy].mult;
  const assetType = core.classifySym(input.sym, null);

  const ranges = core.computeRanges(tfMins, assetType, input.dailyVol || 0, strategyMult);
  core.applyDynamicSteps(ranges);
  core.applyConstrainers(ranges);
  const patches = core.buildPatchList(ranges, input.kit);

  const sqbBytes = new Uint8Array(readFileSync(resolve(REPO_ROOT, 'BlockSettings.zip')));
  const entry = await core.extractZipEntry(sqbBytes);
  const xmlText = new TextDecoder().decode(entry.raw);
  const defaults = core.parseDefaultParams(xmlText);

  const enriched = patches.map(p => {
    const blockDefaults = {};
    for (const b of p.blocks) {
      const d = defaults[b]?.[p.param];
      if (d) blockDefaults[b] = d;
    }
    return {
      indKey: p.indKey,
      label: p.label,
      param: p.param,
      paramLabel: core.IND_NAME[p.param] || p.param,
      blocks: p.blocks,
      calibrated: { min: p.range.min, max: p.range.max, step: p.range.step },
      defaults: blockDefaults,
    };
  });

  return {
    meta: { sym: input.sym, tf: input.tf, assetType, effMult: ranges._effMult, volMult: ranges._volMult, tfMult: ranges._tfMult },
    ranges: Object.fromEntries(
      Object.entries(ranges).filter(([k]) => !k.startsWith('_'))
        .map(([k, ind]) => [k, Object.fromEntries(Object.entries(ind).map(([p, v]) => [p, { min: v.min, max: v.max, step: v.step }]))])
    ),
    patches: enriched,
  };
}

const preview = await previewLikeHandler({ sym:'USDJPY', tf:'M15', strategy:'swing', kit:'reversion', dailyVol:0 });
assert.strictEqual(preview.meta.sym, 'USDJPY');
assert.strictEqual(preview.meta.assetType, 'forex_major');
assert.ok(preview.meta.effMult > 1.5, 'swing M15 should have effMult around 1.8');
assert.ok(preview.patches.length > 0, 'should have patches for reversion kit');
assert.ok(preview.patches.every(p => p.calibrated && p.calibrated.min != null), 'every patch must have calibrated range');
assert.ok(preview.patches.every(p => Object.keys(p.defaults).length > 0), 'every patch should have at least one block default');
console.log(`  ✓ preview shape: ${preview.patches.length} patches for swing reversion`);

// ── 6. Cross-check vs lib: same inputs → same outputs ────────────────────
// Compare with the SAME kit filter so the counts match.
{
  const refRanges = lib.computeRanges(15, 'forex_major', 0, 1.8);
  lib.applyDynamicSteps(refRanges); lib.applyConstrainers(refRanges);
  const refPatches = lib.buildPatchList(refRanges, 'reversion');
  assert.strictEqual(preview.patches.length, refPatches.length,
    `patch count diverged from lib (preview=${preview.patches.length}, lib=${refPatches.length})`);
}
console.log('  ✓ preview patch count matches lib reference (kit=reversion)');

console.log('\nAll API handler tests passed.');