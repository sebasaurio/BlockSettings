// validate_patcher.mjs — Test the BSG patcher against the real config.xml
// from BlockSettings.zip. Usa las funciones reales de tests/lib_bsg.mjs
// (la copia espejo verificada por test_core_parity.mjs) en vez de replicas
// locales — las replicas locales divergieron del canonical y rompían la
// regresión (drift pre-existente corregido en feat/refinar-rangos-indicadores).

import { readFileSync, writeFileSync } from 'node:fs';
import {
  INDICATORS, KITS, STRATEGY_MODES,
  computeRanges, applyDynamicSteps, applyConstrainers,
  buildPatchList, applyPatchesToXml, escRe,
} from './lib_bsg.mjs';

// ── Load & test ─────────────────────────────────────────────────────────
const xmlOrig = readFileSync('D:/Trading/Code/BlocksSettings/extracted/config.xml', 'utf-8');

// Test cases
const cases = [
  { sym:'USDJPY', tf:15, type:'forex_major' },
  { sym:'NZDCAD', tf:15, type:'forex_minor' },
  { sym:'6E',     tf:60, type:'forex_minor' },
  { sym:'EURUSD', tf:60, type:'forex_major' },
  { sym:'BTCUSD', tf:240,type:'crypto'      },
  { sym:'HG',     tf:240,type:'commodity'   },
  { sym:'XAUUSD', tf:1440,type:'commodity'  },
  { sym:'NFLX',   tf:1440,type:'stock'      },
];

for (const c of cases) {
  const r = computeRanges(c.tf, c.type, 0);
  applyDynamicSteps(r);
  applyConstrainers(r);
  const patches = buildPatchList(r);
  const mod = applyPatchesToXml(xmlOrig, patches);

  // Count changed params per indicator
  const expectedKeys = new Set();
  for (const p of patches) for (const b of p.blocks) expectedKeys.add(b);

  const hits = {};
  for (const key of expectedKeys) {
    const blockRe = new RegExp(`<Block\\b[^>]*\\bkey="${escRe(key)}"[^>]*>([\\s\\S]*?)</Block>`, 'g');
    let m;
    while ((m = blockRe.exec(mod))) {
      const body = m[1];
      // Find all <Param .../> tags
      const paramRe = /<Param\b[^/>]*\/>/g;
      let p;
      while ((p = paramRe.exec(body))) {
        const tag = p[0];
        const keyM  = tag.match(/\bkey="([^"]*)"/);
        const minM  = tag.match(/\bminValue="([^"]*)"/);
        const maxM  = tag.match(/\bmaxValue="([^"]*)"/);
        const stepM = tag.match(/\bstep="([^"]*)"/);
        if (!keyM) continue;
        // Only count params that actually have numeric min/max/step (i.e. were patched)
        const hasNumeric = (minM && minM[1] !== 'null') || (maxM && maxM[1] !== 'null') || (stepM && stepM[1] !== 'null');
        if (!hasNumeric) continue;
        const k = `${key}|${keyM[1]}`;
        if (!hits[k]) hits[k] = { count:0, samples:[] };
        hits[k].count++;
        if (hits[k].samples.length < 2) {
          hits[k].samples.push({min:minM?minM[1]:null,max:maxM?maxM[1]:null,step:stepM?stepM[1]:null});
        }
      }
    }
  }

  console.log(`\n══ ${c.sym} @ ${c.tf}m (${c.type})  tfMult=${r._tfMult.toFixed(2)} volMult=${r._volMult.toFixed(2)} ══`);
  console.log(`Patches: ${patches.length} rules covering ${expectedKeys.size} block keys`);
  console.log(`Distinct param/keys actually updated: ${Object.keys(hits).length}`);
  console.log('\nSample ranges per indicator:');
  const grouped = {};
  for (const k of Object.keys(hits)) {
    const [block, param] = k.split('|');
    const baseInd = block.replace(/^Indicators\./,'').replace(/^Stop\/Limit Price (Levels|Ranges)\./,'');
    if (!grouped[baseInd]) grouped[baseInd] = [];
    grouped[baseInd].push({param, ...hits[k]});
  }
  for (const ind of Object.keys(grouped).sort()) {
    const list = grouped[ind];
    const sample = list[0].samples[0];
    console.log(`  ${ind.padEnd(22)}  e.g. ${list[0].param.padEnd(15)} min=${String(sample.min).padEnd(6)} max=${String(sample.max).padEnd(6)} step=${sample.step}   (${list[0].count} params patched)`);
  }

  // Save the first case for inspection
  if (c.sym === 'USDJPY' && c.tf === 15) {
    writeFileSync('D:/Trading/Code/BlocksSettings/extracted/USDJPY_M15_patched.xml', mod);
    console.log('\n  → Patched XML written to extracted/USDJPY_M15_patched.xml');
  }
}

// ── STRATEGY MODE TEST ───────────────────────────────────────────────────
console.log('\n\n═══ STRATEGY MODE COMPARISON (USDJPY M15, day/forex_major) ═══');
for (const [key, mode] of Object.entries(STRATEGY_MODES)) {
  const r = computeRanges(15, 'forex_major', 0, mode.mult);
  applyDynamicSteps(r);
  applyConstrainers(r);
  console.log(`  ${mode.label.padEnd(12)} sm=${mode.mult}x  effMult=${r._effMult.toFixed(2)}  CCI period: ${r.cci.period.min}-${r.cci.period.max}, RSI: ${r.rsi.period.min}-${r.rsi.period.max}, MA: ${r.ma.period.min}-${r.ma.period.max}`);
}

// ── KIT FILTER TEST ──────────────────────────────────────────────────────
console.log('\n\n═══ KIT FILTER COMPARISON (USDJPY M15) ═══');
for (const [key, kit] of Object.entries(KITS)) {
  const r = computeRanges(15, 'forex_major', 0, 1.0);
  applyDynamicSteps(r);
  applyConstrainers(r);
  const patches = buildPatchList(r, kit.key);
  const blockKeys = new Set();
  for (const p of patches) for (const b of p.blocks) blockKeys.add(b);
  const indCount = Object.keys(INDICATORS).filter(k => INDICATORS[k].kit?.includes(kit.key)).length;
  console.log(`  ${kit.label.padEnd(20)} ${patches.length} patches  ${blockKeys.size} block keys  (${indCount} indicators in kit)`);
}
const rAll = computeRanges(15, 'forex_major', 0, 1.0);
applyDynamicSteps(rAll);
applyConstrainers(rAll);
const allPatches = buildPatchList(rAll);
const allKeys = new Set();
for (const p of allPatches) for (const b of p.blocks) allKeys.add(b);
console.log('  ' + 'Todos (sin kit)'.padEnd(20) + `${allPatches.length} patches  ${allKeys.size} block keys`);
