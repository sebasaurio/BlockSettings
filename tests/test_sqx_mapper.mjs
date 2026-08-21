// test_sqx_mapper.mjs — parseCsv(), cleanInstrument(), mapSymbolToSqx() unit tests.
//
// La fuente de verdad es data/sqx-mapper.js; data/sqx-mapper.mjs solo re-exporta.
// Estos tests cubren el mapeo MT5 → formulario "Add Instrument" de SQX.

import { strict as assert } from 'node:assert';
import { parseCsv, cleanInstrument, mapSymbolToSqx, mapDataType, convertToUSD, fmtJavaDouble, buildInstrumentsXml, DATATYPE_XML_INT, SQX_FIELDS } from '../data/sqx-mapper.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); console.log(`  OK   ${name}`); ok++; }
  catch (e) { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; }
}

// ── CSV de ejemplo real (XAUUSDm, del CSV que generó el script MQL5) ──────
const XAUUSD_CSV = [
  'Symbol,Type,Property,Value',
  'XAUUSDm,Integer,SYMBOL_SELECT,1',
  'XAUUSDm,Integer,SYMBOL_DIGITS,3',
  'XAUUSDm,Integer,SYMBOL_SPREAD,260',
  'XAUUSDm,Integer,SYMBOL_TRADE_STOPS_LEVEL,0',
  'XAUUSDm,Integer,SYMBOL_SWAP_MODE,1',
  'XAUUSDm,Integer,SYMBOL_SWAP_ROLLOVER3DAYS,3',
  'XAUUSDm,Integer,SYMBOL_TRADE_CALC_MODE,1',
  'XAUUSDm,Double,SYMBOL_POINT,0.001',
  'XAUUSDm,Double,SYMBOL_TRADE_TICK_SIZE,0.001',
  'XAUUSDm,Double,SYMBOL_TRADE_TICK_VALUE,0.1',
  'XAUUSDm,Double,SYMBOL_TRADE_CONTRACT_SIZE,100',
  'XAUUSDm,Double,SYMBOL_VOLUME_STEP,0.01',
  'XAUUSDm,Double,SYMBOL_SWAP_LONG,-523.8',
  'XAUUSDm,Double,SYMBOL_SWAP_SHORT,0',
  'XAUUSDm,String,SYMBOL_DESCRIPTION,Gold vs US Dollar',
  'XAUUSDm,String,SYMBOL_CURRENCY_BASE,XAU',
  'XAUUSDm,String,SYMBOL_CURRENCY_PROFIT,USD',
  'XAUUSDm,String,SYMBOL_CATEGORY,Metals',
].join('\n');

// EURUSD 5-digit típico: 1 pip = 10 ticks.
const EURUSD_CSV = [
  'Symbol,Type,Property,Value',
  'EURUSD,Integer,SYMBOL_DIGITS,5',
  'EURUSD,Integer,SYMBOL_SPREAD,10',
  'EURUSD,Integer,SYMBOL_SWAP_MODE,1',
  'EURUSD,Integer,SYMBOL_SWAP_ROLLOVER3DAYS,3',
  'EURUSD,Double,SYMBOL_POINT,0.00001',
  'EURUSD,Double,SYMBOL_TRADE_TICK_SIZE,0.00001',
  'EURUSD,Double,SYMBOL_TRADE_TICK_VALUE,1.0',
  'EURUSD,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'EURUSD,Double,SYMBOL_SWAP_LONG,-7.5',
  'EURUSD,Double,SYMBOL_SWAP_SHORT,1.5',
  'EURUSD,String,SYMBOL_DESCRIPTION,Euro vs US Dollar',
  'EURUSD,String,SYMBOL_CURRENCY_BASE,EUR',
  'EURUSD,String,SYMBOL_CURRENCY_PROFIT,USD',
  'EURUSD,String,SYMBOL_CATEGORY,Currency',
].join('\n');

// EURGBP 5-digit: par de divisas SIN dólar (quote = GBP). Requiere conversión FX.
const EURGBP_CSV = [
  'Symbol,Type,Property,Value',
  'EURGBP,Integer,SYMBOL_DIGITS,5',
  'EURGBP,Integer,SYMBOL_SPREAD,8',
  'EURGBP,Integer,SYMBOL_SWAP_MODE,1',
  'EURGBP,Integer,SYMBOL_SWAP_ROLLOVER3DAYS,3',
  'EURGBP,Double,SYMBOL_POINT,0.00001',
  'EURGBP,Double,SYMBOL_TRADE_TICK_SIZE,0.00001',
  'EURGBP,Double,SYMBOL_TRADE_TICK_VALUE,1.0',
  'EURGBP,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'EURGBP,Double,SYMBOL_SWAP_LONG,-7.5',
  'EURGBP,Double,SYMBOL_SWAP_SHORT,1.5',
  'EURGBP,String,SYMBOL_DESCRIPTION,Euro vs British Pound',
  'EURGBP,String,SYMBOL_CURRENCY_BASE,EUR',
  'EURGBP,String,SYMBOL_CURRENCY_PROFIT,GBP',
  'EURGBP,String,SYMBOL_CURRENCY_MARGIN,EUR',
  'EURGBP,String,SYMBOL_CATEGORY,Currency',
].join('\n');

// USDCHF 5-digit: par CON dólar, pero moneda de beneficio = CHF.
// Es el ejemplo del staff de SQX: 100000 CHF → 114000 USD.
const USDCHF_CSV = [
  'Symbol,Type,Property,Value',
  'USDCHF,Integer,SYMBOL_DIGITS,5',
  'USDCHF,Integer,SYMBOL_SWAP_MODE,1',
  'USDCHF,Integer,SYMBOL_SWAP_ROLLOVER3DAYS,3',
  'USDCHF,Double,SYMBOL_POINT,0.00001',
  'USDCHF,Double,SYMBOL_TRADE_TICK_SIZE,0.00001',
  'USDCHF,Double,SYMBOL_TRADE_TICK_VALUE,0.9',
  'USDCHF,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'USDCHF,Double,SYMBOL_SWAP_LONG,-9.3',
  'USDCHF,Double,SYMBOL_SWAP_SHORT,0',
  'USDCHF,String,SYMBOL_CURRENCY_BASE,USD',
  'USDCHF,String,SYMBOL_CURRENCY_PROFIT,CHF',
  'USDCHF,String,SYMBOL_CURRENCY_MARGIN,USD',
  'USDCHF,String,SYMBOL_CATEGORY,Currency',
].join('\n');

// EURGBP con SWAP_MODE=3 (CURRENCY_MARGIN): swap en dinero, denominado en EUR.
const EURGBP_M3_CSV = [
  'Symbol,Type,Property,Value',
  'EURGBP,Integer,SYMBOL_SWAP_MODE,3',
  'EURGBP,Integer,SYMBOL_SWAP_ROLLOVER3DAYS,3',
  'EURGBP,Double,SYMBOL_POINT,0.00001',
  'EURGBP,Double,SYMBOL_TRADE_TICK_SIZE,0.00001',
  'EURGBP,Double,SYMBOL_TRADE_TICK_VALUE,1.0',
  'EURGBP,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'EURGBP,Double,SYMBOL_SWAP_LONG,-7.5',
  'EURGBP,Double,SYMBOL_SWAP_SHORT,1.5',
  'EURGBP,String,SYMBOL_CURRENCY_BASE,EUR',
  'EURGBP,String,SYMBOL_CURRENCY_PROFIT,GBP',
  'EURGBP,String,SYMBOL_CURRENCY_MARGIN,EUR',
  'EURGBP,String,SYMBOL_CATEGORY,Currency',
].join('\n');

// EURUSD con SWAP_MODE=7 (INTEREST_OPEN): swap en porcentaje anual.
const EURUSD_M7_CSV = [
  'Symbol,Type,Property,Value',
  'EURUSD,Integer,SYMBOL_SWAP_MODE,7',
  'EURUSD,Integer,SYMBOL_SWAP_ROLLOVER3DAYS,5',
  'EURUSD,Double,SYMBOL_POINT,0.00001',
  'EURUSD,Double,SYMBOL_TRADE_TICK_SIZE,0.00001',
  'EURUSD,Double,SYMBOL_TRADE_TICK_VALUE,1.0',
  'EURUSD,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'EURUSD,Double,SYMBOL_SWAP_LONG,2.5',
  'EURUSD,Double,SYMBOL_SWAP_SHORT,-1.5',
  'EURUSD,String,SYMBOL_CURRENCY_BASE,EUR',
  'EURUSD,String,SYMBOL_CURRENCY_PROFIT,USD',
  'EURUSD,String,SYMBOL_CATEGORY,Currency',
].join('\n');

// US500 índice: contractSize=1 pero tickValue/tickSize=10. Con el enfoque
// híbrido, el point value debe usar tickValue/tickSize (no contractSize).
const US500_CSV = [
  'Symbol,Type,Property,Value',
  'US500,Integer,SYMBOL_SWAP_MODE,1',
  'US500,Integer,SYMBOL_SWAP_ROLLOVER3DAYS,3',
  'US500,Double,SYMBOL_POINT,0.01',
  'US500,Double,SYMBOL_TRADE_TICK_SIZE,0.01',
  'US500,Double,SYMBOL_TRADE_TICK_VALUE,0.1',
  'US500,Double,SYMBOL_TRADE_CONTRACT_SIZE,1',
  'US500,Double,SYMBOL_VOLUME_STEP,0.1',
  'US500,Double,SYMBOL_SWAP_LONG,-5.2',
  'US500,Double,SYMBOL_SWAP_SHORT,0',
  'US500,String,SYMBOL_CURRENCY_BASE,USD',
  'US500,String,SYMBOL_CURRENCY_PROFIT,USD',
  'US500,String,SYMBOL_CATEGORY,Indices',
].join('\n');

// EURUSD de broker de 4 dígitos: 1 pip = 1 tick (SYMBOL_DIGITS=4).
const EURUSD4_CSV = [
  'Symbol,Type,Property,Value',
  'EURUSD4,Integer,SYMBOL_DIGITS,4',
  'EURUSD4,Integer,SYMBOL_SPREAD,10',
  'EURUSD4,Integer,SYMBOL_SWAP_MODE,1',
  'EURUSD4,Double,SYMBOL_POINT,0.0001',
  'EURUSD4,Double,SYMBOL_TRADE_TICK_SIZE,0.0001',
  'EURUSD4,Double,SYMBOL_TRADE_TICK_VALUE,10.0',
  'EURUSD4,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'EURUSD4,String,SYMBOL_CURRENCY_BASE,EUR',
  'EURUSD4,String,SYMBOL_CURRENCY_PROFIT,USD',
  'EURUSD4,String,SYMBOL_CATEGORY,Currency',
].join('\n');

// USDJPY de 3 dígitos: 1 pip = 10 ticks. El ejemplo del staff SQX: 100000 JPY → 972 USD.
const USDJPY3_CSV = [
  'Symbol,Type,Property,Value',
  'USDJPY3,Integer,SYMBOL_DIGITS,3',
  'USDJPY3,Integer,SYMBOL_SPREAD,8',
  'USDJPY3,Integer,SYMBOL_SWAP_MODE,1',
  'USDJPY3,Double,SYMBOL_POINT,0.001',
  'USDJPY3,Double,SYMBOL_TRADE_TICK_SIZE,0.001',
  'USDJPY3,Double,SYMBOL_TRADE_TICK_VALUE,100.0',
  'USDJPY3,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'USDJPY3,String,SYMBOL_CURRENCY_BASE,USD',
  'USDJPY3,String,SYMBOL_CURRENCY_PROFIT,JPY',
  'USDJPY3,String,SYMBOL_CURRENCY_MARGIN,USD',
  'USDJPY3,String,SYMBOL_CATEGORY,Currency',
].join('\n');

// USDJPY de 2 dígitos: 1 pip = 1 tick (SYMBOL_DIGITS=2).
const USDJPY2_CSV = [
  'Symbol,Type,Property,Value',
  'USDJPY2,Integer,SYMBOL_DIGITS,2',
  'USDJPY2,Integer,SYMBOL_SPREAD,8',
  'USDJPY2,Integer,SYMBOL_SWAP_MODE,1',
  'USDJPY2,Double,SYMBOL_POINT,0.01',
  'USDJPY2,Double,SYMBOL_TRADE_TICK_SIZE,0.01',
  'USDJPY2,Double,SYMBOL_TRADE_TICK_VALUE,100.0',
  'USDJPY2,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000',
  'USDJPY2,String,SYMBOL_CURRENCY_BASE,USD',
  'USDJPY2,String,SYMBOL_CURRENCY_PROFIT,JPY',
  'USDJPY2,String,SYMBOL_CURRENCY_MARGIN,USD',
  'USDJPY2,String,SYMBOL_CATEGORY,Currency',
].join('\n');

console.log('═══ parseCsv() ═══');

t('parsea CSV de XAUUSDm → 1 símbolo', () => {
  const map = parseCsv(XAUUSD_CSV);
  assert.equal(map.size, 1);
  assert.ok(map.has('XAUUSDm'));
  assert.equal(map.get('XAUUSDm').size, 18);
});
t('agrupa propiedades correctamente', () => {
  const map = parseCsv(XAUUSD_CSV);
  const sym = map.get('XAUUSDm');
  assert.equal(sym.get('SYMBOL_SPREAD').value, '260');
  assert.equal(sym.get('SYMBOL_DESCRIPTION').value, 'Gold vs US Dollar');
  assert.equal(sym.get('SYMBOL_TRADE_TICK_SIZE').type, 'Double');
});
t('mantiene orden de aparición de símbolos', () => {
  const map = parseCsv(EURUSD_CSV + '\n' + XAUUSD_CSV.split('\n').slice(1).join('\n'));
  assert.deepEqual([...map.keys()], ['EURUSD', 'XAUUSDm']);
});
t('soporta separador punto-y-coma', () => {
  const text = 'Symbol;Type;Property;Value\nAUDUSD;Integer;SYMBOL_DIGITS;5\nAUDUSD;String;SYMBOL_CURRENCY_BASE;AUD';
  const map = parseCsv(text);
  assert.equal(map.get('AUDUSD').get('SYMBOL_DIGITS').value, '5');
});
t('soporta campos entre comillas con comas', () => {
  const text = 'Symbol,Type,Property,Value\nAAA,Double,SYMBOL_TRADE_TICK_SIZE,"0.001"\nAAA,String,SYMBOL_DESCRIPTION,"Foo, Bar & Baz"';
  const map = parseCsv(text);
  assert.equal(map.get('AAA').get('SYMBOL_DESCRIPTION').value, 'Foo, Bar & Baz');
});
t('lanza error si falta el encabezado', () => {
  assert.throws(() => parseCsv('foo,bar\n1,2'), /CSV inválido/);
});
t('lanza error si el CSV está vacío', () => {
  assert.throws(() => parseCsv(''), /CSV sin datos/);
});
t('lanza error si no hay filas de datos', () => {
  assert.throws(() => parseCsv('Symbol,Type,Property,Value\n,,,\n'), /CSV/);
});

console.log('\n═══ cleanInstrument() ═══');

t('XAUUSDm → XAUUSD (toggle ON)', () => assert.equal(cleanInstrument('XAUUSDm', true), 'XAUUSD'));
t('EURUSD → EURUSD (sin cambios)', () => assert.equal(cleanInstrument('EURUSD', true), 'EURUSD'));
t('BTCUSD.i → BTCUSD', () => assert.equal(cleanInstrument('BTCUSD.i', true), 'BTCUSD'));
t('EURUSD_m → EURUSD', () => assert.equal(cleanInstrument('EURUSD_m', true), 'EURUSD'));
t('XAUUSDm → XAUUSDm (toggle OFF)', () => assert.equal(cleanInstrument('XAUUSDm', false), 'XAUUSDm'));
t('no daña tickers cortos (6E, OIL, US500)', () => {
  assert.equal(cleanInstrument('6E', true), '6E');
  assert.equal(cleanInstrument('OIL', true), 'OIL');
  assert.equal(cleanInstrument('US500', true), 'US500');
});

console.log('\n═══ mapSymbolToSqx() ═══');

function rowToData(csvText, symbol) {
  return parseCsv(csvText).get(symbol);
}

t('XAUUSDm → instrument limpio', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'), { cleanSuffix: true });
  assert.equal(r.instrument, 'XAUUSD');
});
t('XAUUSDm → instrument sin limpiar (toggle OFF)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'), { cleanSuffix: false });
  assert.equal(r.instrument, 'XAUUSDm');
});
t('XAUUSDm → description', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.description, 'Gold vs US Dollar');
});
t('XAUUSDm → dataType = Commodities (categoría Metals)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.dataType, 'Commodities');
});
t('EURUSD → dataType = Forex', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.dataType, 'Forex');
});
t('XAUUSDm → pip/tick size 0.001 (no-forex: 1 pip = 1 tick)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.pipTickSize, '0.001');
  assert.equal(r.pipTickStep, '0.001');
});
t('EURUSD → pip/tick size 0.0001 (divisas: 1 pip = 10 ticks)', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.pipTickSize, '0.0001');
  assert.equal(r.pipTickStep, '0.00001');
});
t('XAUUSDm → point value $ = tickValue/tickSize = 100', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.pointValueUSD, '100');
});
t('EURUSD → point value $ = 100000', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.pointValueUSD, '100000');
});
t('XAUUSDm → spread 260 puntos → 260 pips (no-forex: 1 t/pip)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.defaultSpreadPips, '260');
});
t('EURUSD → spread 10 puntos → 1 pip (divisas)', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.defaultSpreadPips, '1');
});
t('EURUSD 4 dígitos → 1 pip = 1 tick, spread 10 puntos → 10 pips', () => {
  const r = mapSymbolToSqx('EURUSD4', rowToData(EURUSD4_CSV, 'EURUSD4'));
  assert.equal(r.pipTickSize, '0.0001');
  assert.equal(r.pipTickStep, '0.0001');
  assert.equal(r.defaultSpreadPips, '10');
});
t('USDJPY 3 dígitos → 1 pip = 10 ticks, spread 8 puntos → 0.8 pips', () => {
  const r = mapSymbolToSqx('USDJPY3', rowToData(USDJPY3_CSV, 'USDJPY3'));
  assert.equal(r.pipTickSize, '0.01');
  assert.equal(r.pipTickStep, '0.001');
  assert.equal(r.defaultSpreadPips, '0.8');
});
t('USDJPY 2 dígitos → 1 pip = 1 tick, spread 8 puntos → 8 pips', () => {
  const r = mapSymbolToSqx('USDJPY2', rowToData(USDJPY2_CSV, 'USDJPY2'));
  assert.equal(r.pipTickSize, '0.01');
  assert.equal(r.pipTickStep, '0.01');
  assert.equal(r.defaultSpreadPips, '8');
});
t('US100 (índice, 2 dígitos) → 1 pip = 1 tick (0.01/0.01)', () => {
  const csv = US500_CSV
    .replace('Symbol,Type,Property,Value', 'Symbol,Type,Property,Value\nUS500,Integer,SYMBOL_DIGITS,2')
    .replace(/US500/g, 'US100');
  const r = mapSymbolToSqx('US100', rowToData(csv, 'US100'));
  assert.equal(r.dataType, 'Indices');
  assert.equal(r.pipTickSize, '0.01');
  assert.equal(r.pipTickStep, '0.01');
});
t('índice sin SYMBOL_DIGITS → se deja en 1 tick/pip', () => {
  const r = mapSymbolToSqx('US500', rowToData(US500_CSV, 'US500'));
  assert.equal(r.pipTickSize, '0.01');
  assert.equal(r.pipTickStep, '0.01');
});
t('US30m (índice, 1 dígito) → 1 pip = 1 tick (0.1/0.1, como SQXInfoScript)', () => {
  const csv = US500_CSV
    .replace('Symbol,Type,Property,Value', 'Symbol,Type,Property,Value\nUS500,Integer,SYMBOL_DIGITS,1')
    .replace('US500,Double,SYMBOL_POINT,0.01', 'US500,Double,SYMBOL_POINT,0.1')
    .replace('US500,Double,SYMBOL_TRADE_TICK_SIZE,0.01', 'US500,Double,SYMBOL_TRADE_TICK_SIZE,0.1')
    .replace('US500,Double,SYMBOL_TRADE_TICK_VALUE,0.1', 'US500,Double,SYMBOL_TRADE_TICK_VALUE,1.0')
    .replace(/US500/g, 'US30m');
  const r = mapSymbolToSqx('US30m', rowToData(csv, 'US30m'));
  assert.equal(r.dataType, 'Indices');
  assert.equal(r.pipTickSize, '0.1');
  assert.equal(r.pipTickStep, '0.1');
});
// CSV con los campos SQX_* que ya calcula el script MT5 (SQXInfoScript):
// el bróker declara pip 0.1 con 10 ticks en 2 dígitos (p. ej. US100 Exness).
const US100_SQX_CSV = US500_CSV
  .replace('Symbol,Type,Property,Value',
    'Symbol,Type,Property,Value\n' +
    'US500,Integer,SYMBOL_DIGITS,2\n' +
    'US500,Integer,SQX_DIGITS,2\n' +
    'US500,Double,SQX_TICK_STEP,0.01\n' +
    'US500,Integer,SQX_TICKS_PER_PIP,10\n' +
    'US500,Double,SQX_PIP_SIZE,0.1')
  .replace(/US500/g, 'US100');
t('campos SQX_* del script MT5 → fuente de verdad (US100: 0.1/0.01, 10 t/pip)', () => {
  const r = mapSymbolToSqx('US100', rowToData(US100_SQX_CSV, 'US100'));
  assert.equal(r.dataType, 'Indices');
  assert.equal(r.pipTickSize, '0.1');
  assert.equal(r.pipTickStep, '0.01');
  assert.equal(r.decimals, '2');
  assert.equal(r.note.pipTickSize, 'tickSize 0.01 × 10');
});
t('XAU 2 dígitos (Dukascopy) → 1 pip = 1 tick, spread 60 → 60 pips', () => {
  const csv = XAUUSD_CSV
    .replace('XAUUSDm,Integer,SYMBOL_DIGITS,3', 'XAUUSDm,Integer,SYMBOL_DIGITS,2')
    .replace('XAUUSDm,Integer,SYMBOL_SPREAD,260', 'XAUUSDm,Integer,SYMBOL_SPREAD,60')
    .replace('XAUUSDm,Double,SYMBOL_POINT,0.001', 'XAUUSDm,Double,SYMBOL_POINT,0.01')
    .replace('XAUUSDm,Double,SYMBOL_TRADE_TICK_SIZE,0.001', 'XAUUSDm,Double,SYMBOL_TRADE_TICK_SIZE,0.01');
  const r = mapSymbolToSqx('XAUUSDm', rowToData(csv, 'XAUUSDm'));
  assert.equal(r.pipTickSize, '0.01');
  assert.equal(r.pipTickStep, '0.01');
  assert.equal(r.defaultSpreadPips, '60');
});
t('USDJPY 3 dígitos → point value 100000 JPY → 972 USD (ejemplo staff SQX)', () => {
  const r = mapSymbolToSqx('USDJPY3', rowToData(USDJPY3_CSV, 'USDJPY3'), { fxRates: { JPY: 0.00972 } });
  assert.equal(r.pointValueUSD, '972');
});
t('defaultSlippagePips fijo en 0', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.defaultSlippagePips, '0');
});
t('orderSizeMultiplier fijo en 1', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.orderSizeMultiplier, '1');
});
t('XAUUSDm → orderSizeStep = volume step 0.01', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.orderSizeStep, '0.01');
});
t('XAUUSDm → swap LONG -523.8 pts → -523.8 (points, sin conversión)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.swapLongUSD, '-523.8');
  assert.equal(r.swapShortUSD, '0');
  assert.equal(r.swapUse, 'true');
  assert.equal(r.swapType, 'points');
});
t('EURUSD → swap -7.5 pts → -7.5 (points, sin conversión)', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.swapLongUSD, '-7.5');
  assert.equal(r.swapShortUSD, '1.5');
});
t('triple swap on = WEDNESDAY (rollover3days=3)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.tripleSwapOn, 'WEDNESDAY');
});
t('rollout hour default 23:00', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.rolloutHour, '23:00');
});
t('rollout hour custom por opts', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'), { defaultRolloutHour: '22:00' });
  assert.equal(r.rolloutHour, '22:00');
});

console.log('\n═══ convertToUSD() / conversión FX ═══');

t('convertToUSD sin fxRates → deja el valor igual', () => {
  assert.equal(convertToUSD(100, 'GBP', undefined, true), 100);
  assert.equal(convertToUSD(100, 'GBP', {}, true), 100);
});
t('convertToUSD con USD → sin conversión', () => {
  assert.equal(convertToUSD(100, 'USD', { USD: 1 }, true), 100);
});
t('convertToUSD GBP→USD (1.27) → 127', () => {
  assert.equal(convertToUSD(100, 'GBP', { GBP: 1.27 }, true), 127);
});
t('convertToUSD deshabilitado → sin conversión', () => {
  assert.equal(convertToUSD(100, 'GBP', { GBP: 1.27 }, false), 100);
});
t('convertToUSD con moneda sin tasa → sin conversión', () => {
  assert.equal(convertToUSD(100, 'JPY', { GBP: 1.27 }, true), 100);
});
t('convertToUSD tasa no numérica → sin conversión', () => {
  assert.equal(convertToUSD(100, 'GBP', { GBP: 'n/a' }, true), 100);
});

t('EURGBP → point value 100000 GBP → 127000 USD (fxRates GBP=1.27)', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_CSV, 'EURGBP'), { fxRates: { GBP: 1.27 } });
  assert.equal(r.pointValueUSD, '127000');
});
t('EURGBP → swap en puntos -7.5 → -7.5 (points: sin conversión FX aunque haya fxRates)', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_CSV, 'EURGBP'), { fxRates: { GBP: 1.27 } });
  assert.equal(r.swapLongUSD, '-7.5');
  assert.equal(r.swapShortUSD, '1.5');
});
t('EURGBP sin fxRates → point value se queda en 100000 (sin convertir)', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_CSV, 'EURGBP'));
  assert.equal(r.pointValueUSD, '100000');
});
t('EURUSD con fxRates → no convierte (quote USD)', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'), { fxRates: { GBP: 1.27 } });
  assert.equal(r.pointValueUSD, '100000');
  assert.equal(r.swapLongUSD, '-7.5');
});
t('XAUUSDm (quote USD) → no convierte aunque haya fxRates', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'), { fxRates: { GBP: 1.27 } });
  assert.equal(r.pointValueUSD, '100');
});
t('EURGBP → convertToUSD=false desactiva la conversión', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_CSV, 'EURGBP'), { fxRates: { GBP: 1.27 }, convertToUSD: false });
  assert.equal(r.pointValueUSD, '100000');
});
t('USDCHF → point value = contractSize 100000 CHF → 114000 USD (ejemplo staff SQX)', () => {
  const r = mapSymbolToSqx('USDCHF', rowToData(USDCHF_CSV, 'USDCHF'), { fxRates: { CHF: 1.14 } });
  assert.equal(r.pointValueUSD, '114000');
});
t('USDCHF → swap en puntos: -9.3 → -9.3 (points: sin conversión FX)', () => {
  const r = mapSymbolToSqx('USDCHF', rowToData(USDCHF_CSV, 'USDCHF'), { fxRates: { CHF: 1.14 } });
  assert.equal(r.swapLongUSD, '-9.3');
  assert.equal(r.swapShortUSD, '0');
});
t('US500 (índice) → point value usa tickValue/tickSize = 10, no contractSize=1', () => {
  const r = mapSymbolToSqx('US500', rowToData(US500_CSV, 'US500'), { fxRates: { EUR: 1.09 } });
  assert.equal(r.dataType, 'Indices');
  assert.equal(r.pointValueUSD, '10');
});
t('US500 (índice) → swap en puntos: -5.2 → -5.2 (points, sin conversión)', () => {
  const r = mapSymbolToSqx('US500', rowToData(US500_CSV, 'US500'), { fxRates: { EUR: 1.09 } });
  assert.equal(r.swapLongUSD, '-5.2');
  assert.equal(r.swapType, 'points');
});
t('EURGBP swap mode 3 (CURRENCY_MARGIN) → type money, swap en EUR → USD', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_M3_CSV, 'EURGBP'), { fxRates: { EUR: 1.09, GBP: 1.27 } });
  assert.equal(r.swapType, 'money');
  assert.equal(r.swapLongUSD, '-8.175');
  assert.equal(r.swapShortUSD, '1.635');
  assert.equal(r.pointValueUSD, '127000');
  assert.equal(r.note.swapLongUSD, '-7.5 EUR→USD');
});
t('EURUSD swap mode 7 (INTEREST_OPEN) → type percentage, valor crudo', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_M7_CSV, 'EURUSD'));
  assert.equal(r.swapType, 'percentage');
  assert.equal(r.swapLongUSD, '2.5');
  assert.equal(r.swapShortUSD, '-1.5');
  assert.equal(r.swapUse, 'true');
  assert.equal(r.note.swapLongUSD, '2.5 %');
});
t('EURUSD swap mode 7 → triple swap on = FRIDAY (rollover3days=5)', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_M7_CSV, 'EURUSD'));
  assert.equal(r.tripleSwapOn, 'FRIDAY');
});
t('swap mode 0 (disabled) → type disabled y swapUse false', () => {
  const csv = EURUSD_CSV.replace('EURUSD,Integer,SYMBOL_SWAP_MODE,1', 'EURUSD,Integer,SYMBOL_SWAP_MODE,0');
  const r = mapSymbolToSqx('EURUSD', rowToData(csv, 'EURUSD'));
  assert.equal(r.swapType, 'disabled');
  assert.equal(r.swapUse, 'false');
});
t('swap mode 6 (INTEREST_CURRENT) → type percentage', () => {
  const csv = EURUSD_CSV.replace('EURUSD,Integer,SYMBOL_SWAP_MODE,1', 'EURUSD,Integer,SYMBOL_SWAP_MODE,6');
  const r = mapSymbolToSqx('EURUSD', rowToData(csv, 'EURUSD'));
  assert.equal(r.swapType, 'percentage');
});

console.log('\n═══ notas de cálculo (UI) ═══');

t('XAUUSDm → nota del spread muestra la división (260 pts ÷ 1 t/pip)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.note.defaultSpreadPips, '260 pts ÷ 1 t/pip');
  assert.equal(r.note.minDistance, '0 pts ÷ 1 t/pip');
});
t('EURUSD → nota del spread muestra la división por 10 t/pip', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.note.defaultSpreadPips, '10 pts ÷ 10 t/pip');
});
t('EURUSD 4 dígitos → nota del spread divide por 1 t/pip', () => {
  const r = mapSymbolToSqx('EURUSD4', rowToData(EURUSD4_CSV, 'EURUSD4'));
  assert.equal(r.note.defaultSpreadPips, '10 pts ÷ 1 t/pip');
});
t('EURGBP → nota del point value muestra contractSize GBP→USD', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_CSV, 'EURGBP'), { fxRates: { GBP: 1.27 } });
  assert.equal(r.note.pointValueUSD, 'contractSize 100000 GBP→USD');
});
t('US500 → nota del point value muestra tickValue/tickSize', () => {
  const r = mapSymbolToSqx('US500', rowToData(US500_CSV, 'US500'));
  assert.equal(r.note.pointValueUSD, 'tickValue/tickSize 0.1 ÷ 0.01');
});
t('EURUSD swap en puntos → nota muestra pts (unidad nativa)', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.note.swapLongUSD, '-7.5 pts');
});
t('no incluye commissionType (queda vacío en SQX)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.ok(!('commissionType' in r));
});
t('18 campos en SQX_FIELDS (incluye digits)', () => {
  assert.equal(SQX_FIELDS.length, 18);
  assert.ok(SQX_FIELDS.some(f => f.key === 'decimals'));
  assert.ok(!SQX_FIELDS.some(f => f.key === 'commissionType'));
});
t('cada campo SQX tiene descripción no vacía', () => {
  for (const f of SQX_FIELDS) {
    assert.ok(typeof f.desc === 'string' && f.desc.trim().length > 0,
      `SQX_FIELDS[${f.key}] sin desc`);
  }
});

console.log('\n═══ mapDataType() ═══');

t('Metals → Commodities', () => assert.equal(mapDataType('Metals', 'XAU', 'USD'), 'Commodities'));
t('Currency → Forex', () => assert.equal(mapDataType('Currency', 'EUR', 'USD'), 'Forex'));
t('Indices → Indices', () => assert.equal(mapDataType('Indices', 'US500', 'USD'), 'Indices'));
t('Cryptocurrencies → Crypto', () => assert.equal(mapDataType('Cryptocurrencies', 'BTC', 'USD'), 'Crypto'));
t('Stocks → Stocks', () => assert.equal(mapDataType('Stocks', 'AAPL', 'USD'), 'Stocks'));
t('fallback base metal sin categoría → Commodities', () => assert.equal(mapDataType('', 'XAU', 'USD'), 'Commodities'));
t('fallback par de divisas sin categoría → Forex', () => assert.equal(mapDataType('', 'EUR', 'USD'), 'Forex'));
t('fallback base crypto sin categoría → Crypto', () => assert.equal(mapDataType('', 'BTC', 'USD'), 'Crypto'));
t('sin pistas → CFD', () => assert.equal(mapDataType('', 'FOO', 'BAR'), 'CFD'));

console.log('\n═══ fmtJavaDouble() (formato Java Double.toString) ═══');

t('0 → 0.0', () => assert.equal(fmtJavaDouble(0), '0.0'));
t('0.0001 → 1.0E-4', () => assert.equal(fmtJavaDouble(0.0001), '1.0E-4'));
t('0.00001 → 1.0E-5', () => assert.equal(fmtJavaDouble(0.00001), '1.0E-5'));
t('0.00005 → 5.0E-5', () => assert.equal(fmtJavaDouble(0.00005), '5.0E-5'));
t('0.000015 → 1.5E-5', () => assert.equal(fmtJavaDouble(0.000015), '1.5E-5'));
t('0.001 → 0.001', () => assert.equal(fmtJavaDouble(0.001), '0.001'));
t('0.01 → 0.01', () => assert.equal(fmtJavaDouble(0.01), '0.01'));
t('36 → 36.0', () => assert.equal(fmtJavaDouble(36), '36.0'));
t('2.4 → 2.4', () => assert.equal(fmtJavaDouble(2.4), '2.4'));
t('100 → 100.0', () => assert.equal(fmtJavaDouble(100), '100.0'));
t('100000 → 100000.0', () => assert.equal(fmtJavaDouble(100000), '100000.0'));
t('-599 → -599.0', () => assert.equal(fmtJavaDouble(-599), '-599.0'));
t('string "0.0001" → 1.0E-4', () => assert.equal(fmtJavaDouble('0.0001'), '1.0E-4'));
t('string "36" → 36.0', () => assert.equal(fmtJavaDouble('36'), '36.0'));
t('sin ruido de precisión: 0.0001 no es 1.0000000000000002E-4', () => {
  assert.equal(fmtJavaDouble(0.0001), '1.0E-4');
});

console.log('\n═══ buildInstrumentsXml() ═══');

function bySymbolOf(csvText, opts) {
  const data = parseCsv(csvText);
  const by = {};
  for (const s of data.keys()) by[s] = mapSymbolToSqx(s, data.get(s), { cleanSuffix: true, ...opts });
  return by;
}

const EXNESS_BROKER = { id: 12, name: '[Exness]', description: 'Exness', timezone: 'Etc/UTC', postfix: '_exness', mtUse: true, spUse: true };

t('XAUUSDm → línea InstrumentInfo completa (formato Exness)', () => {
  const xml = buildInstrumentsXml(bySymbolOf(XAUUSD_CSV), EXNESS_BROKER);
  const line = xml.split('\n').find((l) => l.includes('<InstrumentInfo'));
  assert.equal(line,
    '  <InstrumentInfo instrument="XAUUSD_exness" description="Gold vs US Dollar" ' +
    'tickSize="0.001" tickStep="0.001" minDistance="0.0" tickValueInMoney="0.0" ' +
    'dateFrom="0" dateTo="0" rows="0" totalDays="0" defaultSpread="260.0" defaultSlippage="0.0" ' +
    'decimals="3" commissions="&lt;Method type=&quot;None&quot; use=&quot;true&quot;&gt;&lt;Params/&gt;&lt;/Method&gt;" ' +
    'pointValue="100.0" dataType="3" recognizedFromOrders="false" exchange="" country="" sector="" ' +
    'swap="&lt;Swap use=&quot;true&quot; type=&quot;points&quot; long=&quot;-523.8&quot; short=&quot;0&quot; ' +
    'tripleSwapOn=&quot;WEDNESDAY&quot; rolloutHour=&quot;23:00&quot;/&gt;" ' +
    'orderSizeMultiplier="1.0" orderSizeStep="0.01" broker="12" />');
});
t('EURUSD → tickSize/tickStep en notación Java (1.0E-4 / 1.0E-5)', () => {
  const xml = buildInstrumentsXml(bySymbolOf(EURUSD_CSV), EXNESS_BROKER);
  const line = xml.split('\n').find((l) => l.includes('<InstrumentInfo'));
  assert.ok(line.includes('tickSize="1.0E-4"'));
  assert.ok(line.includes('tickStep="1.0E-5"'));
  assert.ok(line.includes('pointValue="100000.0"'));
  assert.ok(line.includes('defaultSpread="1.0"'));
  assert.ok(line.includes('decimals="5"'));
  assert.ok(line.includes('dataType="3"'));
});
t('línea <Broker> con la configuración del broker', () => {
  const xml = buildInstrumentsXml(bySymbolOf(XAUUSD_CSV), EXNESS_BROKER);
  const line = xml.split('\n').find((l) => l.includes('<Broker'));
  assert.equal(line,
    '  <Broker id="12" name="[Exness]" description="Exness" timezone="Etc/UTC" ' +
    'postfix="_exness" mtUse="true" spUse="true" />');
});
t('envoltorio <Instruments> con encabezado y cierre', () => {
  const xml = buildInstrumentsXml(bySymbolOf(XAUUSD_CSV), EXNESS_BROKER);
  assert.ok(xml.startsWith('<Instruments>\n'));
  assert.ok(xml.trimEnd().endsWith('</Instruments>'));
});
t('un InstrumentInfo por símbolo, en orden de aparición', () => {
  const csv = EURUSD_CSV + '\n' + XAUUSD_CSV.split('\n').slice(1).join('\n');
  const xml = buildInstrumentsXml(bySymbolOf(csv), EXNESS_BROKER);
  const lines = xml.split('\n').filter((l) => l.includes('<InstrumentInfo'));
  assert.equal(lines.length, 2);
  assert.ok(lines[0].includes('instrument="EURUSD_exness"'));
  assert.ok(lines[1].includes('instrument="XAUUSD_exness"'));
});
t('postfix vacío → instrument sin sufijo', () => {
  const xml = buildInstrumentsXml(bySymbolOf(XAUUSD_CSV), { ...EXNESS_BROKER, postfix: '' });
  const line = xml.split('\n').find((l) => l.includes('<InstrumentInfo'));
  assert.ok(line.includes('instrument="XAUUSD"'));
});
t('filtrar por símbolos → solo los seleccionados, en el orden pedido', () => {
  const csv = EURUSD_CSV + '\n' + XAUUSD_CSV.split('\n').slice(1).join('\n');
  const all = bySymbolOf(csv);
  const xml = buildInstrumentsXml(all, EXNESS_BROKER, ['XAUUSDm']);
  const lines = xml.split('\n').filter((l) => l.includes('<InstrumentInfo'));
  assert.equal(lines.length, 1);
  assert.ok(lines[0].includes('instrument="XAUUSD_exness"'));
});
t('filtrar por símbolos → orden = el de la lista, no el del CSV', () => {
  const csv = EURUSD_CSV + '\n' + XAUUSD_CSV.split('\n').slice(1).join('\n');
  const xml = buildInstrumentsXml(bySymbolOf(csv), EXNESS_BROKER, ['XAUUSDm', 'EURUSD']);
  const lines = xml.split('\n').filter((l) => l.includes('<InstrumentInfo'));
  assert.ok(lines[0].includes('instrument="XAUUSD_exness"'));
  assert.ok(lines[1].includes('instrument="EURUSD_exness"'));
});
t('filtrar con símbolo inexistente → se ignora sin error', () => {
  const xml = buildInstrumentsXml(bySymbolOf(EURUSD_CSV), EXNESS_BROKER, ['NOSUCH']);
  assert.ok(!xml.split('\n').some((l) => l.includes('<InstrumentInfo')));
});
t('lista vacía o sin argumento → todos los símbolos', () => {
  const bySym = bySymbolOf(EURUSD_CSV);
  const a = buildInstrumentsXml(bySym, EXNESS_BROKER, []);
  const b = buildInstrumentsXml(bySym, EXNESS_BROKER);
  assert.equal(a, b);
});
t('dataType de Indices → 6, Crypto → 7, Stocks → 1 (mapa DATATYPE_XML_INT)', () => {
  assert.equal(DATATYPE_XML_INT.Indices, 6);
  assert.equal(DATATYPE_XML_INT.Crypto, 7);
  assert.equal(DATATYPE_XML_INT.Stocks, 1);
  assert.equal(DATATYPE_XML_INT.Forex, 3);
  assert.equal(DATATYPE_XML_INT.Commodities, 3);
  assert.equal(DATATYPE_XML_INT.CFD, 4);
});
t('swap tipo money (mode 3) → long/short en USD', () => {
  const xml = buildInstrumentsXml(bySymbolOf(EURGBP_M3_CSV, { fxRates: { EUR: 1.09, GBP: 1.27 } }), EXNESS_BROKER);
  const line = xml.split('\n').find((l) => l.includes('<InstrumentInfo'));
  assert.ok(line.includes('type=&quot;money&quot;'));
  assert.ok(line.includes('long=&quot;-8.175&quot;'));
  assert.ok(line.includes('short=&quot;1.635&quot;'));
});
t('swap tipo percentage (mode 7) → valor crudo en porcentaje', () => {
  const xml = buildInstrumentsXml(bySymbolOf(EURUSD_M7_CSV), EXNESS_BROKER);
  const line = xml.split('\n').find((l) => l.includes('<InstrumentInfo'));
  assert.ok(line.includes('type=&quot;percentage&quot;'));
  assert.ok(line.includes('long=&quot;2.5&quot;'));
  assert.ok(line.includes('short=&quot;-1.5&quot;'));
});

console.log('\n═══ check de spread (regla SQX) ═══');

// Helper: añade BID/ASK a un CSV existente reemplazando la línea de un símbolo.
function withAskBid(csvText, symbol, bid, ask) {
  const rows = csvText.split('\n');
  const out = [];
  for (const line of rows) {
    if (line.startsWith(symbol + ',')) {
      out.push(line);
      out.push(`${symbol},Double,SYMBOL_BID,${bid}`);
      out.push(`${symbol},Double,SYMBOL_ASK,${ask}`);
    } else {
      out.push(line);
    }
  }
  return out.join('\n');
}

t('XAUUSDm con Ask/Bid → spread SQX = (Ask−Bid)/PipSize y coste $/lote', () => {
  const csv = withAskBid(XAUUSD_CSV, 'XAUUSDm', '2365.20', '2365.46');
  const r = mapSymbolToSqx('XAUUSDm', rowToData(csv, 'XAUUSDm'));
  const c = r.spreadCheck;
  assert.equal(c.source, 'askbid');
  assert.equal(c.bid, '2365.2');
  assert.equal(c.ask, '2365.46');
  assert.equal(c.spreadRealPrice, '0.26');   // 2365.46 − 2365.20
  assert.equal(c.pipSize, '0.001');
  assert.equal(c.spreadSQX, '260');          // 0.26 / 0.001
  assert.equal(c.defaultSpreadPips, '260');  // coincide con SYMBOL_SPREAD
  assert.equal(c.pointValueUSD, '100');
  assert.equal(c.costUSD, '26');             // 260 × 100 × 0.001 = $26/lote
  assert.equal(c.coherent, true);
});

t('EURUSD con Ask/Bid coherente → spread SQX = defaultSpreadPips', () => {
  // EURUSD 5 dígitos: SYMBOL_SPREAD 10 puntos = 1 pip (0.0001). Ask−Bid = 10 ticks.
  const csv = withAskBid(EURUSD_CSV, 'EURUSD', '1.08500', '1.08510');
  const r = mapSymbolToSqx('EURUSD', rowToData(csv, 'EURUSD'));
  const c = r.spreadCheck;
  assert.equal(c.spreadRealPrice, '0.0001'); // 1.08510 − 1.08500
  assert.equal(c.pipSize, '0.0001');
  assert.equal(c.spreadSQX, '1');            // 0.0001 / 0.0001
  assert.equal(c.defaultSpreadPips, '1');
  assert.equal(c.costUSD, '10');             // 1 × 100000 × 0.0001 = $10/lote
  assert.equal(c.coherent, true);
});

t('EURUSD con Ask/Bid incoherente → coherent=false (detecta discrepancia)', () => {
  // SYMBOL_SPREAD declara 10 pts (1 pip) pero Ask−Bid = 25 pts (2.5 pips).
  const csv = withAskBid(EURUSD_CSV, 'EURUSD', '1.08500', '1.08525');
  const r = mapSymbolToSqx('EURUSD', rowToData(csv, 'EURUSD'));
  const c = r.spreadCheck;
  assert.equal(c.spreadSQX, '2.5');          // 0.00025 / 0.0001
  assert.equal(c.defaultSpreadPips, '1');
  assert.equal(c.coherent, false);
  assert.equal(c.costUSD, '25');
});

t('sin Ask/Bid → fallback a SYMBOL_SPREAD (source=spread, coherente)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  const c = r.spreadCheck;
  assert.equal(c.source, 'spread');
  assert.equal(c.bid, '0');
  assert.equal(c.ask, '0');
  assert.equal(c.spreadSQX, '260');
  assert.equal(c.defaultSpreadPips, '260');
  assert.equal(c.coherent, true);
});

t('coste $/lote = Spread real × Point Value (el Pip Size se cancela)', () => {
  const csv = withAskBid(XAUUSD_CSV, 'XAUUSDm', '2365.20', '2365.46');
  const r = mapSymbolToSqx('XAUUSDm', rowToData(csv, 'XAUUSDm'));
  const c = r.spreadCheck;
  const real = parseFloat(c.spreadRealPrice);   // 0.26
  const pv = parseFloat(c.pointValueUSD);       // 100
  assert.equal(c.costUSD, String(real * pv));   // 26
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
