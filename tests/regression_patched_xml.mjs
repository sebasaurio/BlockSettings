// regression_patched_xml.mjs — End-to-end regression test for the
// calibrator's XML output. Recomputes the USDJPY M15 day/forex_major
// calibration (with dailyVol=0 to avoid any Yahoo call) and applies
// the patches to extracted/config.xml, then compares byte-for-byte
// against the committed extracted/USDJPY_M15_patched.xml.
//
// If this test fails, the calibrator's output drifted from the
// canonical reference. Inspect the diff BEFORE updating the canonical
// file — the test is the canary, not the other way around.

import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import {
  computeRanges, normalizeRanges,
  buildPatchList, applyPatchesToXml, loadConfigXml,
  CONFIG_XML_PATH, PATCHED_XML_PATH,
} from './lib_bsg.mjs';

const xml = loadConfigXml();

// ── Recompute the canonical calibration (matches validate_patcher.mjs) ─
const r = normalizeRanges(computeRanges(15, 'forex_major', 0, 1.0));
const patches = buildPatchList(r);

console.log(`recomputing USDJPY M15 day calibration: ${patches.length} patches`);

// ── Apply (regex path, so no DOMParser required) ───────────────────────
const fresh = applyPatchesToXml(xml, patches).xmlString;

// ── Load the committed canonical output ───────────────────────────────
const canonical = readFileSync(PATCHED_XML_PATH, 'utf-8');

// ── Compare byte-for-byte (EOL-normalizado) ────────────────────────────
// Con core.autocrlf=true (Windows) el checkout puede traer CRLF en el
// working tree mientras el blob git es LF; comparamos sobre LF para que
// la regresión sea estable entre plataformas.
const eol = (s) => s.replace(/\r\n/g, '\n');
const freshN = eol(fresh);
const canonicalN = eol(canonical);

if (freshN === canonicalN) {
  console.log('OK: fresh output matches committed canonical byte-for-byte');
  console.log(`(${fresh.length} bytes, ${patches.length} patches, ${new Set(patches.flatMap(p => p.blocks)).size} block keys)`);
  process.exit(0);
}

// ── --update: regenerate the canonical from the current logic ─────────
// Útil cuando la lógica de calibración cambia a propósito (p.ej.
// feat/refinar-rangos-indicadores). Revisar el diff de abajo antes de
// actualizar: la regresión es el canario, no al revés.
if (process.argv.includes('--update')) {
  const { writeFileSync } = await import('node:fs');
  writeFileSync(PATCHED_XML_PATH, fresh, 'utf-8');
  console.log('UPDATE: canonical extracted/USDJPY_M15_patched.xml regenerated');
  process.exit(0);
}

// ── If they differ, show a focused diff to help diagnose ──────────────
console.log('FAIL: fresh output differs from committed canonical');
console.log(`  fresh:     ${fresh.length} bytes`);
console.log(`  canonical: ${canonical.length} bytes`);

// Find the first divergence
let i = 0;
while (i < fresh.length && i < canonical.length && fresh[i] === canonical[i]) i++;
console.log(`  first diff at byte ${i}`);

// Show a window of context around the divergence
const win = 80;
const ctxFresh     = fresh.substring(Math.max(0, i - win),     Math.min(fresh.length,     i + win));
const ctxCanonical = canonical.substring(Math.max(0, i - win), Math.min(canonical.length, i + win));
console.log('  fresh context:     ' + JSON.stringify(ctxFresh));
console.log('  canonical context: ' + JSON.stringify(ctxCanonical));

// Count parametric differences (blockKey|paramKey tuples with different
// min/max/step). This is a faster signal of "what did the calibrator
// change" without dumping the whole XML.
const extractTriples = (s) => {
  const out = new Map();
  const blockRe = /<Block\b[^>]*\bkey="([^"]*)"[^>]*>([\s\S]*?)<\/Block>/g;
  const paramRe = /<Param\b[^>]*\bkey="([^"]*)"[^>]*\bminValue="([^"]*)"[^>]*\bmaxValue="([^"]*)"[^>]*\bstep="([^"]*)"[^>]*\/>/g;
  let m;
  while ((m = blockRe.exec(s))) {
    const blockKey = m[1], body = m[2];
    let p;
    paramRe.lastIndex = 0;
    while ((p = paramRe.exec(body))) {
      out.set(`${blockKey}|${p[1]}`, `${p[2]}|${p[3]}|${p[4]}`);
    }
  }
  return out;
};

const freshMap = extractTriples(fresh);
const canonMap = extractTriples(canonical);

const differingKeys = [];
for (const k of freshMap.keys()) {
  if (canonMap.get(k) !== freshMap.get(k)) differingKeys.push(k);
}
console.log(`\n  ${differingKeys.length} (blockKey|paramKey) triples differ:`);
for (const k of differingKeys.slice(0, 20)) {
  console.log(`    ${k.padEnd(60)} fresh=${freshMap.get(k)}  canon=${canonMap.get(k)}`);
}
if (differingKeys.length > 20) {
  console.log(`    ... and ${differingKeys.length - 20} more`);
}

assert.fail('regression: fresh patched XML differs from committed canonical');
