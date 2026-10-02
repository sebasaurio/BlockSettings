// tests/test_api_handlers.mjs — Invoke the shared calibration pipeline
// (api/lib/pipeline.mjs) exactly as api/calibrate.js and
// api/calibrate/preview.js do, and verify response shape, headers inputs,
// and that the .sqb produced matches the legacy reference in lib_bsg.mjs.
//
// Run with: node tests/test_api_handlers.mjs

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

import * as core from '../data/bsg-core.mjs';
import * as lib  from './lib_bsg.mjs';
import { runCalibration, assembleSqb } from '../src/lib/pipeline.mjs';

// ── Mock fetch so loadTemplateSqb() resolves from disk in Node ────────────
const templateBytes = new Uint8Array(readFileSync(resolve(REPO_ROOT, 'BlockSettings.zip')));
const realFetch = globalThis.fetch;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('/BlockSettings.zip')) {
    return { ok: true, status: 200, arrayBuffer: async () => templateBytes.slice().buffer };
  }
  return realFetch(url, init);
};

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
{
  const input = core.parseCalibrateInput({ sym:'NAS100', tf:'H1', strategy:'day', objective:'institutional', anchorDate:'2026.01.01' });
  assert.strictEqual(input.objective, 'institutional');
  assert.strictEqual(input.anchorDate, '2026.01.01');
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

// ── 2. End-to-end: run the shared pipeline exactly like /api/calibrate ────
async function buildLikeHandler(rawParams) {
  const input = core.parseCalibrateInput(rawParams);
  const errors = core.validateCalibrateInput(input);
  assert.strictEqual(errors.length, 0, errors.join('; '));

  const cal = await runCalibration(input, { requestUrl: 'https://blocksettings.example/api/calibrate' });
  const { zipBytes, sha } = await assembleSqb(templateBytes, cal.patchedXml, {
    includeOriginalBackup: true,
    outFilename: cal.filename,
    patches: cal.patches,
    ranges: cal.ranges,
  });
  return { ...cal, zipBytes, sha };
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
const { raw: originalRaw } = await core.extractZipEntry(templateBytes);
const originalXmlText = new TextDecoder().decode(originalRaw);
const expectedPatchedXml = core.applyPatchesToXml(originalXmlText, handlerOut.patches).xmlString;
assert.strictEqual(headerText, expectedPatchedXml,
  'embedded config.xml should match the patched XML we computed');
console.log('  ✓ output .sqb opens cleanly and embedded config.xml matches expected patch');

// ── 5. Preview-style response shape (pipeline + enrichment) ───────────────
{
  const input = core.parseCalibrateInput({ sym:'USDJPY', tf:'M15', strategy:'swing', kit:'reversion', dailyVol:0 });
  const errors = core.validateCalibrateInput(input);
  assert.strictEqual(errors.length, 0, errors.join('; '));

  const cal = await runCalibration(input, { requestUrl: 'https://blocksettings.example/api/calibrate/preview' });

  const enriched = cal.patches.map(p => {
    const blockDefaults = {};
    for (const b of p.blocks) {
      const d = cal.defaults[b]?.[p.param];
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

  const preview = {
    meta: { sym: input.sym, tf: input.tf, assetType: cal.assetType, effMult: cal.ranges._effMult, volMult: cal.ranges._volMult, tfMult: cal.ranges._tfMult },
    ranges: Object.fromEntries(
      Object.entries(cal.ranges).filter(([k]) => !k.startsWith('_'))
        .map(([k, ind]) => [k, Object.fromEntries(Object.entries(ind).map(([p, v]) => [p, { min: v.min, max: v.max, step: v.step }]))])
    ),
    patches: enriched,
  };

  assert.strictEqual(preview.meta.sym, 'USDJPY');
  assert.strictEqual(preview.meta.assetType, 'forex_major');
  assert.ok(preview.meta.effMult > 1.5, 'swing M15 should have effMult around 1.8');
  assert.ok(preview.patches.length > 0, 'should have patches for reversion kit');
  assert.ok(preview.patches.every(p => p.calibrated && p.calibrated.min != null), 'every patch must have calibrated range');
  assert.ok(preview.patches.every(p => Object.keys(p.defaults).length > 0), 'every patch should have at least one block default');
  assert.ok(cal.patchSummary.total === cal.patches.length, 'patchSummary.total must equal patches length');
  assert.ok(cal.validation, 'cal.validation must be present');
  assert.equal(cal.validation.strategyType, 'reversion', 'validation must reflect reversion kit');
  assert.ok(cal.validation.sqxSetupXml.endsWith('</Setup>'), 'sqxSetupXml must close properly with </Setup>');
  console.log(`  ✓ preview shape: ${preview.patches.length} patches for swing reversion`);
}

// ── 6. Cross-check vs lib: same inputs → same outputs ────────────────────
{
  const refRanges = lib.computeRanges(15, 'forex_major', 0, 1.8);
  lib.applyDynamicSteps(refRanges); lib.applyConstrainers(refRanges);
  const refPatches = lib.buildPatchList(refRanges, 'reversion');
  const cal = await runCalibration(
    core.parseCalibrateInput({ sym:'USDJPY', tf:'M15', strategy:'swing', kit:'reversion' }),
    { requestUrl: 'https://blocksettings.example/api/calibrate/preview' }
  );
  assert.strictEqual(cal.patches.length, refPatches.length,
    `patch count diverged from lib (pipeline=${cal.patches.length}, lib=${refPatches.length})`);
}
console.log('  ✓ pipeline patch count matches lib reference (kit=reversion)');

console.log('\nAll API handler tests passed.');
