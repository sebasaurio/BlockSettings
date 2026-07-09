// Reproduce exact download flow from index.html in Node, to find download errors.
// Mirrors lines 2292-2340 of index.html (the `download()` function).

import { readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import {
  extractZipEntry,
  buildZip,
  applyPatchesToXml,
} from '../data/bsg-core.mjs';
import { INDICATORS } from '../data/bsg-data.mjs';

// Rango de prueba USDJPY M15 day
const r = {
  cci:   { period: { min: 10, max: 50, step: 1 }, level: { max: 200, step: 1 } },
  rsi:   { period: { min: 5, max: 30, step: 1 } },
  stoch: { kPeriod:{ min: 5, max: 30, step: 1 }, dPeriod:{ min: 3, max: 10, step: 1 }, slowing:{ min: 1, max: 5, step: 1 } },
  macd:  { fast: { min: 5, max: 20, step: 1 }, slow: { min: 20, max: 50, step: 1 }, smooth: { min: 5, max: 15, step: 1 } },
  bb:    { period: { min: 10, max: 50, step: 1 }, deviation: { min: 1.5, max: 2.5, step: 0.1 } },
  atr:   { period: { min: 10, max: 30, step: 1 } },
  ma:    { period: { min: 5, max: 100, step: 1 } },
  adx:   { period: { min: 10, max: 30, step: 1 } },
  vwap:  { period: { min: 5, max: 50, step: 1 } },
  avwap: { stdDev: { min: 0.8, max: 2.5, step: 0.25 } },
  psar:  { step: { min: 0.01, max: 0.10, step: 0.005 }, maximum: { min: 0.1, max: 0.5, step: 0.05 } },
  generic: { period: { min: 5, max: 50, step: 1 } },
  wavetrend: { channel: { min: 5, max: 30, step: 1 }, average: { min: 5, max: 30, step: 1 } },
  ichimoku: { tenkan:{ min: 5, max: 15, step: 1 }, kijun:{ min: 15, max: 30, step: 1 }, senkou:{ min: 30, max: 60, step: 1 } },
  kama:  { er:{ min: 5, max: 20, step: 1 }, short:{ min: 5, max: 15, step: 1 }, long:{ min: 20, max: 50, step: 1 } },
  stc:   { stoch:{ min: 5, max: 30, step: 1 }, fast:{ min: 15, max: 50, step: 1 }, slow:{ min: 30, max: 80, step: 1 } },
  laguerre: { gamma: { min: 0.5, max: 0.9, step: 0.05 } },
};

function buildPatchListLocal(r, kitKey = null) {
  const patches = [];
  const kits = kitKey === null ? null : (Array.isArray(kitKey) ? kitKey : [kitKey]);
  for (const [ik, ind] of Object.entries(INDICATORS)) {
    if (kits && !kits.some(k => (ind.kit || []).includes(k))) continue;
    for (const [pkey, pspec] of Object.entries(ind.params)) {
      const range = typeof pspec.range === 'function'
        ? pspec.range(r)
        : (() => { const parts = pspec.range.split('.'); return r[parts[0]]?.[parts[1]]; })();
      if (!range || range.min == null || range.max == null) continue;
      patches.push({
        indKey: ik, label: ind.label,
        blocks: pspec.blocks || ind.blocks,
        param: pkey, range,
      });
    }
  }
  return patches;
}

// --- Reproduce the flow ---
console.log('━━━ download() reproduction ━━━');
const zipBytes = await readFile('./BlockSettings.zip');
console.log('BlockSettings.zip size:', zipBytes.length);

const { filename, raw } = await extractZipEntry(zipBytes);
const xmlString = new TextDecoder('utf-8').decode(raw);
console.log('config.xml entry:', filename, '— raw size:', raw.length);

const patches = buildPatchListLocal(r, null);
console.log('patches generated:', patches.length, '(blocks touched:', new Set(patches.flatMap(p=>p.blocks)).size, ')');

// Sanity: list patch.indKey distribution
const byInd = {};
for (const p of patches) byInd[p.indKey] = (byInd[p.indKey]||0)+1;
console.log('per-indicator patch counts:');
for (const [k,v] of Object.entries(byInd).sort()) console.log(`  ${k}: ${v}`);

let modXml;
try {
  // bsg-core.mjs's applyPatchesToXml returns a string (the wrapper in
  // index.html returns { xmlString, doc } but the regex path is identical).
  modXml = applyPatchesToXml(xmlString, patches);
  console.log('\n[OK] applyPatchesToXml returned. xmlString diff:', modXml.length - xmlString.length, 'bytes');
} catch (e) {
  console.log('\n[FAIL] applyPatchesToXml threw:', e.message);
  console.log(e.stack);
  process.exit(1);
}
const modResult = { xmlString: modXml, doc: null };

// Replicate the browser-side validation: fetch defaults + check post-patch
// We can't import validatePatchedDoc (it's defined inline in index.html),
// but we can do the equivalent checks here.
const issues = [];
const SENTINELS = new Set(['-1000001','-1000002','-1000003','-1000004']);
const isNum = v => v != null && v !== '' && !isNaN(parseFloat(v)) && isFinite(v);

// 1. Block existence in patched XML
const blockRe = /<Block\b[^>]*\bkey="([^"]+)"[^>]*>/g;
const sqbBlocks = new Set();
let m;
while ((m = blockRe.exec(modResult.xmlString))) sqbBlocks.add(m[1]);
for (const p of patches) {
  for (const b of p.blocks) {
    if (!sqbBlocks.has(b)) issues.push(`Block not in XML: ${b}`);
  }
}
console.log('block-existence issues:', issues.length);
if (issues.length > 0) {
  console.log('samples:', issues.slice(0,5).join(' / '));
}

// 2. Range validity
for (const p of patches) {
  for (const attr of ['min','max','step']) {
    const v = p.range[attr];
    if (!isNum(v) && !SENTINELS.has(String(v))) {
      issues.push(`Bad range ${p.indKey}/${p.param}.${attr}=${v}`);
    }
  }
  if (isNum(p.range.min) && isNum(p.range.max) && p.range.min > p.range.max) {
    issues.push(`Range inversion ${p.indKey}/${p.param}: min=${p.range.min} > max=${p.range.max}`);
  }
}

// 3. Constrainers
const getRange = (indKey, paramKey) => patches.find(p => p.indKey === indKey && p.param === paramKey)?.range;
const order = (a, b, label, strict=false) => {
  if (!a || !b) return;
  const cmp = strict ? (x,y) => x<y : (x,y) => x<=y;
  if (!cmp(a.max, b.min)) issues.push(`${label}: ${a.indKey}.max=${a.max} !${strict?'<':'<='} ${b.indKey}.min=${b.min}`);
};
const stochD = getRange('stoch','dPeriod'), stochK = getRange('stoch','kPeriod');
if (stochD && stochK && stochD.max > stochK.min) issues.push(`Stoch dPeriod.max > kPeriod.min`);
const macdF = getRange('macd','fast'), macdS = getRange('macd','slow');
if (macdF && macdS && macdF.max >= macdS.min) issues.push(`MACD fast >= slow`);
const ichT = getRange('ichimoku','tenkan'), ichK = getRange('ichimoku','kijun');
if (ichT && ichK && ichT.max >= ichK.min) issues.push(`Ichimoku tenkan >= kijun`);
const ichK2 = getRange('ichimoku','kijun'), ichSe = getRange('ichimoku','senkou');
if (ichK2 && ichSe && ichK2.max >= ichSe.min) issues.push(`Ichimoku kijun >= senkou`);
const kamaS = getRange('kama','short'), kamaL = getRange('kama','long');
if (kamaS && kamaL && kamaS.max >= kamaL.min) issues.push(`KAMA short >= long`);
const bb = getRange('bb','deviation');
if (bb && !SENTINELS.has(String(bb.min)) && (parseFloat(bb.min) < 0.5 || parseFloat(bb.max) > 4)) {
  issues.push(`BB deviation fuera de [0.5, 4]: ${bb.min}-${bb.max}`);
}

console.log('Total validation issues:', issues.length);
if (issues.length) {
  console.log('\nSamples:');
  issues.slice(0, 10).forEach(i => console.log('  -', i));
}

// Try to build the new zip
try {
  const modBytes = new TextEncoder().encode(modResult.xmlString);
  const newZip = await buildZip([
    { filename, rawBytes: modBytes },
    { filename: 'config.original.xml', rawBytes: raw },
  ]);
  console.log('\n[OK] buildZip:', newZip.length, 'bytes');
  // Self-test: extract it back
  const { raw: roundtrip } = await extractZipEntry(newZip);
  const rtXml = new TextDecoder('utf-8').decode(roundtrip);
  console.log('[OK] roundtrip extract:', rtXml.length, 'bytes; matches patched:', rtXml === modResult.xmlString);
  await writeFile('/tmp/blocksettings_roundtrip.sqb', newZip);
  console.log('saved /tmp/blocksettings_roundtrip.sqb');
} catch (e) {
  console.log('\n[FAIL] buildZip/extractZipEntry:', e.message);
  console.log(e.stack);
  process.exit(1);
}

if (issues.length) {
  console.log('\n!!! DOWNLOAD WOULD FAIL with these issues. !!!');
  process.exit(2);
}
console.log('\n✓ Flow complete with no blockers.');
