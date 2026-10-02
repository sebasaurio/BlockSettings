// tests/test_validation_ranges.mjs — Tests unitarios para computeValidationRanges()
// Valida que los rangos de IIS y OOS no sean genéricos sino adaptativos según
// timeframe, símbolo, dirección, filosofía de trading y objetivo.

import assert from 'node:assert/strict';
import {
  computeValidationRanges,
  buildOutOfSampleXml,
  TIMEFRAME_VALIDATION_SPECS,
  ASSET_ARCHETYPE_SPECS,
  OBJECTIVE_VALIDATION_SPECS,
  normalizeTimeframeKey,
  formatSqxDate,
  parseSqxDate,
} from '../data/bsg-core/validation.mjs';
import * as core from '../data/bsg-core/index.mjs';

function t(name, fn) {
  try {
    fn();
    console.log(`  OK   ${name}`);
  } catch (err) {
    console.error(`  FAIL ${name}`);
    throw err;
  }
}

console.log('═══ computeValidationRanges() — Timeframe Scaling (No genérico) ═══');

t('M15 vs H1 vs D1 producen rangos de IIS y OOS radicalmente distintos', () => {
  const m15 = computeValidationRanges({ sym: 'NAS100', tf: 'M15', direction: 'long', strategy: 'day', objective: 'prop_pass' });
  const h1  = computeValidationRanges({ sym: 'NAS100', tf: 'H1',  direction: 'long', strategy: 'day', objective: 'prop_pass' });
  const d1  = computeValidationRanges({ sym: 'NAS100', tf: 'D1',  direction: 'long', strategy: 'day', objective: 'prop_pass' });

  // M15 debe ser significativamente más compacto que H1, y H1 más compacto que D1
  assert.ok(m15.fullHistory.totalMonths < h1.fullHistory.totalMonths, `M15 (${m15.fullHistory.totalMonths}m) >= H1 (${h1.fullHistory.totalMonths}m)`);
  assert.ok(h1.fullHistory.totalMonths < d1.fullHistory.totalMonths, `H1 (${h1.fullHistory.totalMonths}m) >= D1 (${d1.fullHistory.totalMonths}m)`);

  // IIS meses escalan con la temporalidad
  assert.ok(m15.iis.months < h1.iis.months, 'M15 IIS debe ser menor que H1 IIS');
  assert.ok(h1.iis.months < d1.iis.months, 'H1 IIS debe ser menor que D1 IIS');

  // M15 no debe arrastrar 10 años de historia (ruido de microestructura)
  assert.ok(m15.fullHistory.totalMonths <= 55, 'M15 no debe exceder ~4.5 años');
  assert.ok(d1.fullHistory.totalMonths >= 100, 'D1 debe tener al menos 8-10 años');

  // Barras estimadas
  assert.ok(m15.metrics.barsPerDay === 96, 'M15 tiene 96 barras/día');
  assert.ok(h1.metrics.barsPerDay === 24, 'H1 tiene 24 barras/día');
  assert.ok(d1.metrics.barsPerDay === 1, 'D1 tiene 1 barra/día');
});

t('M1 y M5 tienen horizontes ultracortos para scalping', () => {
  const m1 = computeValidationRanges({ sym: 'EURUSD', tf: 'M1', strategy: 'scalping', objective: 'machine_gun' });
  const m5 = computeValidationRanges({ sym: 'EURUSD', tf: 'M5', strategy: 'scalping', objective: 'machine_gun' });

  assert.ok(m1.fullHistory.totalMonths <= 12, 'M1 total span debe ser <= 12 meses');
  assert.ok(m1.oos.months <= 4, 'M1 OOS debe ser <= 4 meses');
  assert.ok(m5.fullHistory.totalMonths > m1.fullHistory.totalMonths, 'M5 debe tener mayor span que M1');
  assert.equal(m1.metrics.recommendedPrecision, 'Tick', 'M1 recomienda precisión Tick');
  assert.equal(m5.metrics.recommendedPrecision, '1 Minute', 'M5 recomienda precisión 1 Minute');
});

console.log('═══ Símbolo & Arquetipo de Activo ═══');

t('Crypto (BTCUSD) amplía span para cubrir ciclo cuatrienal de Halving', () => {
  const btcH1 = computeValidationRanges({ sym: 'BTCUSD', tf: 'H1', objective: 'institutional' });
  const eurusdH1 = computeValidationRanges({ sym: 'EURUSD', tf: 'H1', objective: 'institutional' });

  assert.equal(btcH1.assetType, 'crypto');
  assert.equal(eurusdH1.assetType, 'forex_major');
  assert.ok(btcH1.fullHistory.totalMonths > eurusdH1.fullHistory.totalMonths, 'BTCUSD debe tener mayor span que EURUSD');
  assert.ok(btcH1.rationales.some(r => r.includes('Halving') || r.includes('crypto')), 'Rationale debe mencionar ciclo crypto');
});

t('Índices bursátiles (NAS100) incluyen tesis de deriva secular y mercado bajista', () => {
  const nas = computeValidationRanges({ sym: 'NAS100', tf: 'H1', direction: 'long' });
  assert.equal(nas.assetType, 'index');
  assert.ok(nas.rationales.some(r => r.includes('alcista') || r.includes('Equity Risk Premium')), 'Debe mencionar sesgo alcista');
});

console.log('═══ Dirección (Long vs Short) ═══');

t('Dirección SHORT en índices amplía span y añade advertencia cualitativa', () => {
  const longIdx = computeValidationRanges({ sym: 'NAS100', tf: 'H1', direction: 'long' });
  const shortIdx = computeValidationRanges({ sym: 'NAS100', tf: 'H1', direction: 'short' });

  assert.ok(shortIdx.fullHistory.totalMonths >= longIdx.fullHistory.totalMonths, 'Short en índice requiere span igual o mayor para capturar suficientes episodios bajistas');
  assert.ok(shortIdx.rationales.some(r => r.includes('SHORT') && r.includes('pánico')), 'Debe advertir sobre singularidad de episodios correctivos');
});

console.log('═══ Filosofía y Objetivos de Trading ═══');

t('Prop Firm Pass se enfoca en OOS corto/reciente vs Institutional en OOS multianual', () => {
  const pass = computeValidationRanges({ sym: 'NAS100', tf: 'H1', objective: 'prop_pass' });
  const inst = computeValidationRanges({ sym: 'NAS100', tf: 'H1', objective: 'institutional' });

  // PropPass busca validar que el edge funcione en la actualidad inmediata (3-6 meses)
  assert.ok(pass.oos.months <= 6, `PropPass OOS (${pass.oos.months}m) debe ser <= 6 meses`);
  // Institutional exige OOS prolongado (≥12 meses)
  assert.ok(inst.oos.months >= 12, `Institutional OOS (${inst.oos.months}m) debe ser >= 12 meses`);
  assert.ok(inst.fullHistory.totalMonths > pass.fullHistory.totalMonths, 'Institutional requiere más historial total');
});

t('Convexity Tail Hunter amplía historial total para acumular eventos de cola raros', () => {
  const tail = computeValidationRanges({ sym: 'XAUUSD', tf: 'H1', objective: 'convexity_tail' });
  const pass = computeValidationRanges({ sym: 'XAUUSD', tf: 'H1', objective: 'prop_pass' });

  assert.ok(tail.fullHistory.totalMonths > pass.fullHistory.totalMonths, 'Convexity tail debe tener mayor historial');
  assert.ok(tail.rationales.some(r => r.includes('eventos de cola') || r.includes('asimetrías')), 'Rationale de cola presente');
});

console.log('═══ Invariantes de Fechas y XML SQX ═══');

t('Invariante de frontera SQX: IIS termina exactamente 1 día antes que inicio de OOS', () => {
  const res = computeValidationRanges({ sym: 'NAS100', tf: 'H1', anchorDate: '2026.09.24' });
  const dIisTo = parseSqxDate(res.iis.dateTo);
  const dOosFrom = parseSqxDate(res.oos.dateFrom);
  const diffDays = Math.round((dOosFrom.getTime() - dIisTo.getTime()) / 86400000);

  assert.equal(diffDays, 1, `La diferencia entre iis.dateTo (${res.iis.dateTo}) y oos.dateFrom (${res.oos.dateFrom}) debe ser exactamente 1 día`);
  assert.equal(res.oos.dateTo, '2026.09.24', 'La fecha final debe ser la fecha ancla');
});

t('Generación de XML OutOfSample válido con atributo isv', () => {
  const res = computeValidationRanges({ sym: 'NAS100', tf: 'H1', anchorDate: '2026.09.24' });
  assert.ok(res.sqxXml.includes('<OutOfSample showGraph="true">'), 'Tag OutOfSample presente');
  assert.ok(res.sqxXml.includes('type="isv"'), 'Primer Range marcado como isv');
  assert.ok(res.sqxXml.includes(`dateTo="${res.oos.dateTo}"`), 'Fecha final en OOS');

  const customXml = buildOutOfSampleXml('2020.01.01', '2025.12.31', '2026.01.01', '2026.09.24');
  assert.ok(customXml.includes('dateFrom="2020.01.01" dateTo="2025.12.31" type="isv"'));
  assert.ok(customXml.includes('dateFrom="2026.01.01" dateTo="2026.09.24"'));
});

console.log('═══ Paridad con Barrel index.mjs ═══');

t('Funciones y constantes exportadas están presentes en index.mjs', () => {
  assert.equal(typeof core.computeValidationRanges, 'function');
  assert.equal(typeof core.buildOutOfSampleXml, 'function');
  assert.ok(core.TIMEFRAME_VALIDATION_SPECS);
  assert.ok(core.ASSET_ARCHETYPE_SPECS);
  assert.ok(core.OBJECTIVE_VALIDATION_SPECS);
  assert.ok(core.STRATEGY_MODE_VALIDATION_SPECS);
});

console.log('\nAll validation range tests passed.');
