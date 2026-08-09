// test_sqx_mapper.mjs — parseCsv(), cleanInstrument(), mapSymbolToSqx() unit tests.
//
// La fuente de verdad es data/sqx-mapper.js; data/sqx-mapper.mjs solo re-exporta.
// Estos tests cubren el mapeo MT5 → formulario "Add Instrument" de SQX.

import { strict as assert } from 'node:assert';
import { parseCsv, cleanInstrument, mapSymbolToSqx, mapDataType, convertToUSD, SQX_FIELDS } from '../data/sqx-mapper.mjs';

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
t('XAUUSDm → pip/tick size 0.001 (metales: 1 pip = 1 tick)', () => {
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
t('XAUUSDm → spread 260 puntos → 260 pips (metales)', () => {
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
t('XAUUSDm → swap LONG -523.8 pts → -52.38 $/día', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.equal(r.swapLongUSD, '-52.38');
  assert.equal(r.swapShortUSD, '0');
  assert.equal(r.swapUse, 'true');
  assert.equal(r.swapType, 'money');
});
t('EURUSD → swap -7.5 pts → -7.5 $/día', () => {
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
t('EURGBP → swap -7.5 GBP → -9.525 USD', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_CSV, 'EURGBP'), { fxRates: { GBP: 1.27 } });
  assert.equal(r.swapLongUSD, '-9.525');
  assert.equal(r.swapShortUSD, '1.905');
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
t('USDCHF → swap en puntos: -9.3 CHF → -10.602 USD', () => {
  const r = mapSymbolToSqx('USDCHF', rowToData(USDCHF_CSV, 'USDCHF'), { fxRates: { CHF: 1.14 } });
  assert.equal(r.swapLongUSD, '-10.602');
  assert.equal(r.swapShortUSD, '0');
});
t('US500 (índice) → point value usa tickValue/tickSize = 10, no contractSize=1', () => {
  const r = mapSymbolToSqx('US500', rowToData(US500_CSV, 'US500'), { fxRates: { EUR: 1.09 } });
  assert.equal(r.dataType, 'Indices');
  assert.equal(r.pointValueUSD, '10');
});
t('US500 (índice) → swap en puntos sin conversión FX (ya en depósito USD)', () => {
  const r = mapSymbolToSqx('US500', rowToData(US500_CSV, 'US500'), { fxRates: { EUR: 1.09 } });
  assert.equal(r.swapLongUSD, '-0.52');
  assert.equal(r.swapType, 'money');
});
t('EURGBP swap mode 3 (CURRENCY_MARGIN) → type money, swap en EUR → USD', () => {
  const r = mapSymbolToSqx('EURGBP', rowToData(EURGBP_M3_CSV, 'EURGBP'), { fxRates: { EUR: 1.09, GBP: 1.27 } });
  assert.equal(r.swapType, 'money');
  assert.equal(r.swapLongUSD, '-8.175');
  assert.equal(r.swapShortUSD, '1.635');
  assert.equal(r.pointValueUSD, '127000');
});
t('EURUSD swap mode 7 (INTEREST_OPEN) → type percentage, valor crudo', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_M7_CSV, 'EURUSD'));
  assert.equal(r.swapType, 'percentage');
  assert.equal(r.swapLongUSD, '2.5');
  assert.equal(r.swapShortUSD, '-1.5');
  assert.equal(r.swapUse, 'true');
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
t('EURUSD swap en puntos → nota muestra pts × point', () => {
  const r = mapSymbolToSqx('EURUSD', rowToData(EURUSD_CSV, 'EURUSD'));
  assert.equal(r.note.swapLongUSD, '-7.5 pts × point');
});
t('no incluye commissionType (queda vacío en SQX)', () => {
  const r = mapSymbolToSqx('XAUUSDm', rowToData(XAUUSD_CSV, 'XAUUSDm'));
  assert.ok(!('commissionType' in r));
});
t('17 campos en SQX_FIELDS', () => {
  assert.equal(SQX_FIELDS.length, 17);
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

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
