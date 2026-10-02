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
  PARQUET_CATALOG,
  getParquetDateSpanFromBuffer,
  getParquetDateSpan,
  findAvailableParquetDataSpan,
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

t('Objetivos nuevos (breakeven_focused, news_safe, adaptive, structure) tienen especificaciones dedicadas', () => {
  const be = computeValidationRanges({ sym: 'EURUSD', tf: 'M15', objective: 'breakeven_focused' });
  const news = computeValidationRanges({ sym: 'EURUSD', tf: 'H1', objective: 'news_safe' });
  const adapt = computeValidationRanges({ sym: 'EURUSD', tf: 'H1', objective: 'adaptive' });
  const struct = computeValidationRanges({ sym: 'EURUSD', tf: 'H1', objective: 'structure' });

  assert.equal(be.objective, 'breakeven_focused');
  assert.ok(be.rationales.some(r => r.includes('Break-Even')), 'Rationale de Break-Even');
  assert.ok(news.fullHistory.totalMonths > be.fullHistory.totalMonths, 'News safe requiere más historial');
  assert.ok(news.rationales.some(r => r.includes('macro') || r.includes('Noticias')), 'Rationale de noticias');
  assert.equal(adapt.objective, 'adaptive');
  assert.equal(struct.objective, 'structure');
});

console.log('═══ Tipo de Estrategia / Kits (Trend vs Reversion vs Breakout vs Volatility) ═══');

t('Trend Following incrementa el span total y el umbral de operaciones mínimas recomendadas', () => {
  const dayBase = computeValidationRanges({ sym: 'NAS100', tf: 'M15', strategy: 'day' });
  const trendStrat = computeValidationRanges({ sym: 'NAS100', tf: 'M15', strategy: 'day', kit: 'trend' });

  assert.ok(trendStrat.fullHistory.totalMonths > dayBase.fullHistory.totalMonths, 'Trend Following debe ampliar el span total para cruzar fases tendenciales y de consolidación');
  assert.ok(trendStrat.metrics.minTradesRecommended > dayBase.metrics.minTradesRecommended, 'Trend Following requiere mayor muestra de trades');
  assert.ok(trendStrat.rationales.some(r => r.includes('Trend Following') && (r.includes('payoffs') || r.includes('tendencia'))), 'Rationale de Trend Following');
});

t('Mean Reversion acorta el historial priorizando recencia para evitar sesgos de microestructura extinta', () => {
  const dayBase = computeValidationRanges({ sym: 'EURUSD', tf: 'M15', strategy: 'day' });
  const revStrat = computeValidationRanges({ sym: 'EURUSD', tf: 'M15', strategy: 'day', kit: 'reversion' });

  assert.ok(revStrat.fullHistory.totalMonths < dayBase.fullHistory.totalMonths, 'Mean Reversion debe priorizar recencia microestructural');
  assert.ok(revStrat.metrics.decayHorizonMonths < dayBase.metrics.decayHorizonMonths, 'Vida media de Mean Reversion decae más rápido');
  assert.ok(revStrat.rationales.some(r => r.includes('Mean Reversion') && r.includes('recencia')), 'Rationale de Mean Reversion');
});

t('Breakout y Volatility integran requerimientos de cambio de régimen de compresión a expansión', () => {
  const boStrat = computeValidationRanges({ sym: 'XAUUSD', tf: 'H1', kit: 'breakout' });
  const volStrat = computeValidationRanges({ sym: 'XAUUSD', tf: 'H1', kit: 'volatility' });
  const multiKit = computeValidationRanges({ sym: 'XAUUSD', tf: 'H1', kit: ['trend', 'breakout'] });

  assert.ok(boStrat.rationales.some(r => r.includes('Breakout') && r.includes('squeeze')), 'Breakout menciona squeeze');
  assert.ok(volStrat.rationales.some(r => r.includes('Volatilidad')), 'Volatility menciona clusters/choques');
  assert.equal(multiKit.activeKits.length, 2, 'Multi-kit debe reconocer ambos arquetipos');
  assert.ok(multiKit.rationales.some(r => r.includes('Trend Following')) && multiKit.rationales.some(r => r.includes('Breakout')), 'Multi-kit incluye ambas justificaciones');
});

console.log('═══ Asimetría Direccional Expandida (Crypto, Commodities, Forex) ═══');

t('SHORT en Crypto advierte sobre alto riesgo asimétrico y liquidación en rallies post-halving', () => {
  const cryptoLong = computeValidationRanges({ sym: 'BTCUSD', tf: 'H1', direction: 'long' });
  const cryptoShort = computeValidationRanges({ sym: 'BTCUSD', tf: 'H1', direction: 'short' });

  assert.ok(cryptoShort.fullHistory.totalMonths >= cryptoLong.fullHistory.totalMonths, 'Short en crypto requiere historial amplio para auditar riesgo de quiebra');
  assert.ok(cryptoShort.rationales.some(r => r.includes('SHORT en criptoactivos') && r.includes('asimétrico')), 'Advertencia de riesgo asimétrico en short de crypto');
  assert.ok(cryptoLong.rationales.some(r => r.includes('LONG en criptoactivos') && r.includes('Criptoinvierno')), 'Long en crypto exige cruzar Criptoinvierno');
});

t('Commodities y Forex manejan notas direccionales contextuales para coberturas y Carry Trade', () => {
  const commLong = computeValidationRanges({ sym: 'XAUUSD', tf: 'H1', direction: 'long' });
  const commShort = computeValidationRanges({ sym: 'XAUUSD', tf: 'H1', direction: 'short' });
  const fxBoth = computeValidationRanges({ sym: 'EURUSD', tf: 'H1', direction: 'both' });

  assert.ok(commLong.rationales.some(r => r.includes('inflación') || r.includes('cobertura')), 'Commodity long destaca cobertura');
  assert.ok(commShort.rationales.some(r => r.includes('contra-estacionales') || r.includes('shocks')), 'Commodity short destaca shocks');
  assert.ok(fxBoth.rationales.some(r => r.includes('suma cero') || r.includes('paridades')), 'Forex both destaca equilibrio macro');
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

t('Generación de XML OutOfSample y Setup válidos con sintaxis estricta y tags bien cerrados', () => {
  const res = computeValidationRanges({ sym: 'NAS100', tf: 'H1', anchorDate: '2026.09.24' });
  assert.ok(res.sqxXml.includes('<OutOfSample showGraph="true">'), 'Tag OutOfSample presente');
  assert.ok(res.sqxXml.includes('type="isv"'), 'Primer Range marcado como isv');
  assert.ok(res.sqxXml.includes(`dateTo="${res.oos.dateTo}"`), 'Fecha final en OOS');
  assert.ok(res.sqxXml.endsWith('</OutOfSample>'), 'OutOfSample debe cerrar con </OutOfSample>');

  // sqxSetupXml DEBE cerrar con </Setup>, NO con </OutOfSample>
  assert.ok(res.sqxSetupXml.startsWith('<Setup dateFrom="'), 'Setup tag abre correctamente');
  assert.ok(res.sqxSetupXml.endsWith('</Setup>'), 'Setup XML DEBE cerrar con </Setup> y no quedar malformado');
  assert.ok(!res.sqxSetupXml.includes('</OutOfSample>'), 'Setup XML no debe contener tag de cierre huérfano </OutOfSample>');

  const customXml = buildOutOfSampleXml('2020.01.01', '2025.12.31', '2026.01.01', '2026.09.24');
  assert.ok(customXml.includes('dateFrom="2020.01.01" dateTo="2025.12.31" type="isv"'));
  assert.ok(customXml.includes('dateFrom="2026.01.01" dateTo="2026.09.24"'));
});

console.log('═══ Robustez de Helpers (normalizeTimeframeKey & parseSqxDate) ═══');

t('normalizeTimeframeKey maneja números en string, sufijos de minutos y mayúsculas/minúsculas', () => {
  assert.equal(normalizeTimeframeKey('15'), 'M15', 'String "15" -> M15');
  assert.equal(normalizeTimeframeKey('60'), 'H1', 'String "60" -> H1');
  assert.equal(normalizeTimeframeKey('240'), 'H4', 'String "240" -> H4');
  assert.equal(normalizeTimeframeKey('1440'), 'D1', 'String "1440" -> D1');
  assert.equal(normalizeTimeframeKey('15m'), 'M15', 'String "15m" -> M15');
  assert.equal(normalizeTimeframeKey('15min'), 'M15', 'String "15min" -> M15');
  assert.equal(normalizeTimeframeKey('1h'), 'H1', 'String "1h" -> H1');
  assert.equal(normalizeTimeframeKey('4h'), 'H4', 'String "4h" -> H4');
  assert.equal(normalizeTimeframeKey('1d'), 'D1', 'String "1d" -> D1');
});

t('parseSqxDate parsea ISO strings con ms, objetos Date y rechaza fechas imposibles', () => {
  const dt1 = parseSqxDate('2026-09-24T12:00:00.000Z');
  assert.ok(dt1 instanceof Date, 'ISO con ms debe ser reconocido');
  assert.equal(formatSqxDate(dt1), '2026.09.24', 'Debe formatear a 2026.09.24');

  const dt2 = parseSqxDate(new Date(Date.UTC(2025, 5, 15)));
  assert.equal(formatSqxDate(dt2), '2025.06.15', 'Objeto Date debe ser reconocido');

  const invalid1 = parseSqxDate('nonsense');
  assert.strictEqual(invalid1, null, 'Texto inválido retorna null');

  const invalid2 = parseSqxDate('2026.14.99');
  assert.strictEqual(invalid2, null, 'Mes y día fuera de rango retornan null');
});

console.log('═══ Detección e Integración Dinámica de Parquet ═══');

t('PARQUET_CATALOG indexa correctamente los datasets conocidos', () => {
  assert.ok(PARQUET_CATALOG.NAS100_M15, 'NAS100_M15 debe estar en catálogo');
  assert.equal(PARQUET_CATALOG.NAS100_M15.first, '2020.01.01');
  assert.equal(PARQUET_CATALOG.NAS100_M15.last, '2026.10.02');
  assert.ok(PARQUET_CATALOG.XAUUSD_M15, 'XAUUSD_M15 debe estar en catálogo');
  assert.equal(PARQUET_CATALOG.XAUUSD_M15.last, '2026.10.02');
  assert.ok(PARQUET_CATALOG.EURUSD_M15, 'EURUSD_M15 debe estar en catálogo');
  assert.equal(PARQUET_CATALOG.EURUSD_M15.last, '2026.09.25');
});

t('getParquetDateSpanFromBuffer maneja buffers vacíos y corrompidos con elegancia', () => {
  assert.strictEqual(getParquetDateSpanFromBuffer(null), null);
  assert.strictEqual(getParquetDateSpanFromBuffer(Buffer.alloc(0)), null);
  assert.strictEqual(getParquetDateSpanFromBuffer(Buffer.from('not a parquet file')), null);
});

t('getParquetDateSpan extrae rango real exacto de archivo parquet local', () => {
  const span = getParquetDateSpan('data/NAS100_M15.parquet');
  if (span) {
    assert.equal(span.first, '2020.01.01');
    assert.equal(span.last, '2026.10.02');
    assert.ok(span.firstMs > 0 && span.lastMs > span.firstMs);
  }
});

t('findAvailableParquetDataSpan resuelve archivos exactos y alias por símbolo', () => {
  const exact = findAvailableParquetDataSpan('NAS100', 'M15');
  if (exact) {
    assert.equal(exact.first, '2020.01.01');
    assert.equal(exact.last, '2026.10.02');
  }
  const alias = findAvailableParquetDataSpan('NAS100', 'H1');
  if (alias) {
    assert.equal(alias.first, '2020.01.01');
    assert.equal(alias.last, '2026.10.02');
  }
});

t('computeValidationRanges con useParquetRange:true utiliza 100% del rango del parquet', () => {
  const res = computeValidationRanges({ sym: 'NAS100', tf: 'H1', useParquetRange: true });
  assert.equal(res.fullHistory.dateFrom, '2020.01.01');
  assert.equal(res.fullHistory.dateTo, '2026.10.02');
  assert.ok(res.dataSource.isFullRange, 'dataSource debe marcar isFullRange como true');
  assert.ok(res.fullHistory.totalMonths >= 80, 'Rango completo 2020 a 2026 debe abarcar ~81 meses');

  // Invariante de frontera SQX
  const dIisTo = parseSqxDate(res.iis.dateTo);
  const dOosFrom = parseSqxDate(res.oos.dateFrom);
  const diffDays = Math.round((dOosFrom.getTime() - dIisTo.getTime()) / 86400000);
  assert.equal(diffDays, 1, 'iis.dateTo debe ser exactamente 1 día antes que oos.dateFrom');
  assert.equal(res.oos.dateTo, '2026.10.02');
});

t('computeValidationRanges acepta dataSpan explícito personalizado sin truncamiento', () => {
  const customSpan = { first: '2018.06.01', last: '2026.10.02' };
  const res = computeValidationRanges({ sym: 'CUSTOM', tf: 'H1', dataSpan: customSpan });
  assert.equal(res.fullHistory.dateFrom, '2018.06.01');
  assert.equal(res.fullHistory.dateTo, '2026.10.02');
  assert.ok(res.dataSource.isFullRange);
  assert.ok(res.fullHistory.totalMonths > 95);
});

t('computeValidationRanges prioriza la fecha de fin del parquet cuando useParquetRange:true aunque anchorDate difiera', () => {
  const res = computeValidationRanges({ sym: 'EURUSD', tf: 'M15', useParquetRange: true, anchorDate: '2026.10.02' });
  assert.equal(res.fullHistory.dateFrom, '2020.01.01');
  assert.equal(res.fullHistory.dateTo, '2026.09.25', 'EURUSD debe usar 2026.09.25 del parquet en vez de anchorDate 2026.10.02');
  assert.equal(res.oos.dateTo, '2026.09.25');
  assert.ok(res.dataSource.isFullRange);
});

console.log('═══ Paridad con Barrel index.mjs ═══');

t('Funciones y constantes exportadas están presentes en index.mjs', () => {
  assert.equal(typeof core.computeValidationRanges, 'function');
  assert.equal(typeof core.buildOutOfSampleXml, 'function');
  assert.ok(core.TIMEFRAME_VALIDATION_SPECS);
  assert.ok(core.ASSET_ARCHETYPE_SPECS);
  assert.ok(core.OBJECTIVE_VALIDATION_SPECS);
  assert.ok(core.STRATEGY_MODE_VALIDATION_SPECS);
  assert.ok(core.STRATEGY_TYPE_VALIDATION_SPECS);
  assert.ok(core.PARQUET_CATALOG);
  assert.equal(typeof core.getParquetDateSpanFromBuffer, 'function');
  assert.equal(typeof core.getParquetDateSpan, 'function');
  assert.equal(typeof core.findAvailableParquetDataSpan, 'function');
});

console.log('\nAll validation range tests passed.');
