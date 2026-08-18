// tests/test_sltp_analyze.mjs — Análisis de block settings SQX (F5).
// parseSltpBlockValues + analyzeSltpFromBlocks sobre el config.xml real
// y sobre fixtures sintéticos con #Value# duplicado en sub-valores.

import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  parseSltpBlockValues,
  analyzeSltpFromBlocks,
  computeSltpRanges,
  computeExitAfterBarsRange,
  suggestSl2bePips,
} from './lib_bsg.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const xmlReal = readFileSync(resolve(__dirname, '../extracted/config.xml'), 'utf-8');

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); ok++; console.log(`  OK   ${name}`); }
  catch (e) { fail++; console.error(`  FAIL ${name}: ${e.message}`); }
}

const metaUsdJpy = () => computeSltpRanges(15, 'forex_major', 0.006, 1.0, { sym: 'USDJPY', lastPrice: 150 })._meta;
const profRecommended = () => computeSltpRanges(15, 'forex_major', 0.006, 1.0, { sym: 'USDJPY', lastPrice: 150 }).profiles.recommended;

// ── parseSltpBlockValues contra la plantilla real ────────────────────────
const parsed = parseSltpBlockValues(xmlReal);

t('template real: parsea los 4 exit blocks + 4 order blocks', () => {
  for (const k of ['StopLoss.StopLoss', 'ProfitTarget.ProfitTarget', 'TrailingStop.TrailingStop', 'TrailingStop.TrailingActivation',
                   'EnterAtMarket', 'EnterAtLimit', 'EnterAtStop', 'EnterReverseAtMarket']) {
    assert.ok(parsed[k], `falta ${k}`);
  }
});

t('template real: scoping por <Value> — FixedValue y ATRBasedValue separados', () => {
  const sl = parsed['StopLoss.StopLoss'];
  assert.ok(sl['SQ.Formulas.SLPT.FixedValue']?.['#Value#']);
  assert.ok(sl['SQ.Formulas.SLPT.ATRBasedValue']?.['#Value#']);
  assert.ok(sl['SQ.Formulas.SLPT.ATRBasedValue']?.['#AtrPeriod#']);
  // El #Value# de ATRBasedValue tiene step 0.1 (multiplicador), el de
  // FixedValue step 5 (pips) — si no hubiera scoping se confundirían.
  assert.equal(sl['SQ.Formulas.SLPT.ATRBasedValue']['#Value#'].step, 0.1);
  assert.equal(sl['SQ.Formulas.SLPT.FixedValue']['#Value#'].step, 5);
});

t('template real: sentinels SL/PT detectados; Trailing/ExitAfterBars con valores reales', () => {
  assert.equal(parsed['StopLoss.StopLoss']['SQ.Formulas.SLPT.FixedValue']['#Value#'].sentinel, true);
  assert.equal(parsed['TrailingStop.TrailingStop']['SQ.Formulas.RangeLevel.ATRBasedValue']['#Value#'].sentinel, false);
  assert.equal(parsed['EnterAtMarket']['#ExitAfterBars.ExitAfterBars#'].sentinel, false);
  assert.deepEqual(
    { min: parsed['EnterAtMarket']['#ExitAfterBars.ExitAfterBars#'].min,
      max: parsed['EnterAtMarket']['#ExitAfterBars.ExitAfterBars#'].max },
    { min: 5, max: 20 }
  );
});

// ── analyzeSltpFromBlocks ─────────────────────────────────────────────────
t('análisis del template: SL/PT unset, trailing ok, exitAfterBars ok', () => {
  const a = analyzeSltpFromBlocks(parsed, metaUsdJpy(), profRecommended());
  assert.ok(a.rows.length >= 10);
  const slFixed = a.rows.find(r => r.group === 'SL' && r.valueKey === 'FixedValue');
  assert.equal(slFixed.status, 'unset');
  assert.equal(slFixed.actualUnits.minPips, null);
  const trailing = a.rows.find(r => r.group === 'Trailing' && r.valueKey === 'ATRBasedValue');
  assert.equal(trailing.status, 'ok');
  const exit = a.rows.find(r => r.group === 'Time');
  assert.equal(exit.status, 'ok');
});

const xmlSynthetic = (() => {
  const slFixedRe = /<Block key="StopLoss\.StopLoss"[\s\S]*?<Value key="SQ\.Formulas\.SLPT\.FixedValue"[\s\S]*?minValue="[^"]*" maxValue="[^"]*"/;
  let x = xmlReal.replace(slFixedRe, (m) => m.replace(/minValue="[^"]*" maxValue="[^"]*"/, 'minValue="30" maxValue="50"'));
  const ptAtrValueRe = /(<Block key="ProfitTarget\.ProfitTarget"[\s\S]*?<Value key="SQ\.Formulas\.SLPT\.ATRBasedValue"[^>]*>\s*<Generated weight="1">\s*)<Param key="#Value#"[^>]*\/>/;
  x = x.replace(ptAtrValueRe, '$1<Param key="#Value#" name="Value" type="double" paramType="null" generation="random" minValue="2" maxValue="4" step="0.1"/>');
  return x;
})();

t('synthetic: SL FixedValue 30-50 pips → ~2.0-3.4×ATR (USDJPY M15)', () => {
  const a = analyzeSltpFromBlocks(parseSltpBlockValues(xmlSynthetic), metaUsdJpy(), profRecommended());
  const sl = a.rows.find(r => r.group === 'SL' && r.valueKey === 'FixedValue');
  assert.equal(sl.status, 'ok');
  assert.equal(sl.actualUnits.minPips, 30);
  assert.equal(sl.actualUnits.maxPips, 50);
  assert.ok(sl.actualUnits.minAtr > 1.8 && sl.actualUnits.minAtr < 2.3, `minAtr=${sl.actualUnits.minAtr}`);
  assert.ok(sl.actualUnits.maxAtr > 3.2 && sl.actualUnits.maxAtr < 3.6, `maxAtr=${sl.actualUnits.maxAtr}`);
});

t('synthetic: TP ATRBasedValue 2-4× no toca FixedValue (scoping)', () => {
  const p = parseSltpBlockValues(xmlSynthetic);
  const ptFixed = p['ProfitTarget.ProfitTarget']['SQ.Formulas.SLPT.FixedValue']['#Value#'];
  const ptAtr = p['ProfitTarget.ProfitTarget']['SQ.Formulas.SLPT.ATRBasedValue']['#Value#'];
  assert.equal(ptFixed.sentinel, true, 'FixedValue del PT sigue en sentinel');
  assert.deepEqual({ min: ptAtr.min, max: ptAtr.max }, { min: 2, max: 4 });
});

t('warn: SL > 3.5×ATR dispara flag y status warn', () => {
  const slFixedRe = /<Block key="StopLoss\.StopLoss"[\s\S]*?<Value key="SQ\.Formulas\.SLPT\.FixedValue"[\s\S]*?minValue="[^"]*" maxValue="[^"]*"/;
  const x = xmlReal.replace(slFixedRe, (m) => m.replace(/minValue="[^"]*" maxValue="[^"]*"/, 'minValue="70" maxValue="90"'));
  const a = analyzeSltpFromBlocks(parseSltpBlockValues(x), metaUsdJpy(), profRecommended());
  const sl = a.rows.find(r => r.group === 'SL' && r.valueKey === 'FixedValue');
  assert.equal(sl.status, 'warn');
  assert.ok(a.flags.some(f => f.includes('amplio')));
});

t('R:R implícita se calcula cuando SL y TP tienen valores', () => {
  const a = analyzeSltpFromBlocks(parseSltpBlockValues(xmlSynthetic), metaUsdJpy(), profRecommended());
  const rr = a.rows.find(r => r.group === 'Resumen');
  assert.ok(rr, 'fila de resumen presente');
  assert.ok(rr.actual.min > 0 && rr.actual.min < 5, `rr=${rr.actual.min}`);
});

t('computeExitAfterBarsRange: más barras en TF bajo, menos en TF alto', () => {
  const m15 = computeExitAfterBarsRange(15);
  const d1 = computeExitAfterBarsRange(1440);
  const m1 = computeExitAfterBarsRange(1);
  assert.deepEqual(m15, { min: 5, max: 20, step: 1 }, 'ancla M15 conserva 5-20 del template');
  assert.ok(d1.max < m15.max, 'D1 debe permitir menos barras');
  assert.ok(m1.max >= m15.max, 'M1 debe permitir más barras');
});

t('suggestSl2bePips: BE add ≈ 0.25-0.5×ATR en pips', () => {
  const meta = metaUsdJpy();
  const sug = suggestSl2bePips(meta.atrPips);
  assert.ok(sug.min > 0 && sug.max > sug.min);
  assert.ok(sug.max <= meta.atrPips * 0.75, 'BE add no debería superar ~0.75×ATR');
});

t('analysis rows: todas las filas tienen status válido', () => {
  for (const xml of [xmlReal, xmlSynthetic]) {
    const a = analyzeSltpFromBlocks(parseSltpBlockValues(xml), metaUsdJpy(), profRecommended());
    for (const r of a.rows) {
      assert.ok(['ok', 'warn', 'unset'].includes(r.status), `status inválido ${r.status}`);
    }
  }
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
