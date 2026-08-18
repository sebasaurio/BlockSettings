// tests/test_sltp_pip_sizes.mjs — Convenciones de pip/tick por símbolo (F5).

import { strict as assert } from 'node:assert';
import { sltpPipSize, PIP_SIZES, SLTP_SESSION_MIN } from './lib_bsg.mjs';

let ok = 0, fail = 0;
function t(name, fn) {
  try { fn(); ok++; console.log(`  OK   ${name}`); }
  catch (e) { fail++; console.error(`  FAIL ${name}: ${e.message}`); }
}

t('forex: JPY 0.01, resto 0.0001 (sin override)', () => {
  assert.equal(sltpPipSize('USDJPY', 'forex_major'), 0.01);
  assert.equal(sltpPipSize('EURJPY', 'forex_minor'), 0.01);
  assert.equal(sltpPipSize('EURUSD', 'forex_major'), 0.0001);
});

t('metales CFD: oro 0.01, plata 0.001, cobre 0.001', () => {
  assert.equal(sltpPipSize('XAUUSD', 'commodity'), 0.01);
  assert.equal(sltpPipSize('XAGUSD', 'commodity'), 0.001);
  assert.equal(sltpPipSize('XCUUSD', 'commodity'), 0.001);
});

t('energías: WTI/Brent 0.01, NatGas 0.001', () => {
  assert.equal(sltpPipSize('XTIUSD', 'commodity'), 0.01);
  assert.equal(sltpPipSize('XBRUSD', 'commodity'), 0.01);
  assert.equal(sltpPipSize('NATGAS', 'commodity'), 0.001);
});

t('futuros: CL 0.01, GC 0.1, SI 0.005, HG 0.0005, ZB 1/32', () => {
  assert.equal(sltpPipSize('CL', 'commodity'), 0.01);
  assert.equal(sltpPipSize('GC', 'commodity'), 0.1);
  assert.equal(sltpPipSize('SI', 'commodity'), 0.005);
  assert.equal(sltpPipSize('HG', 'commodity'), 0.0005);
  assert.equal(sltpPipSize('ZB', 'index'), 0.03125);
});

t('futuros de índice: ES/NQ 0.25, YM 1, RTY 0.1', () => {
  assert.equal(sltpPipSize('ES', 'index'), 0.25);
  assert.equal(sltpPipSize('NQ', 'index'), 0.25);
  assert.equal(sltpPipSize('YM', 'index'), 1);
  assert.equal(sltpPipSize('RTY', 'index'), 0.1);
});

t('currency futures: 6E 0.0001, 6J 0.01', () => {
  assert.equal(sltpPipSize('6E', 'forex_minor'), 0.0001);
  assert.equal(sltpPipSize('6J', 'forex_minor'), 0.01);
});

t('índices CFD y stocks: punto = 1', () => {
  assert.equal(sltpPipSize('GER40', 'index'), 1);
  assert.equal(sltpPipSize('AAPL', 'stock'), 1);
  assert.equal(sltpPipSize('BTCUSD', 'crypto'), 1);
});

t('override por ticker gana sobre tabla y convención', () => {
  assert.equal(sltpPipSize('XAUUSD', 'commodity', { XAUUSD: 0.1 }), 0.1);
  assert.equal(sltpPipSize('EURUSD', 'forex_major', { EURUSD: 0.001 }), 0.001);
});

t('símbolos con sufijos (EURUSD=X, XAUUSD.cash) normalizan', () => {
  assert.equal(sltpPipSize('XAUUSD.cash', 'commodity'), 0.01);
  assert.equal(sltpPipSize('EURUSD=X', 'forex_major'), 0.0001);
});

t('fallback por tipo: commodity genérico 0.01, desconocido 1', () => {
  assert.equal(sltpPipSize('SOMECOMM', 'commodity'), 0.01);
  assert.equal(sltpPipSize('ZZZ', 'stock'), 1);
});

t('SLTP_SESSION_MIN: acciones/índices 390, commodities 1380, forex/crypto 1440', () => {
  assert.equal(SLTP_SESSION_MIN.stock, 390);
  assert.equal(SLTP_SESSION_MIN.index, 390);
  assert.equal(SLTP_SESSION_MIN.commodity, 1380);
  assert.equal(SLTP_SESSION_MIN.forex_major, 1440);
  assert.equal(SLTP_SESSION_MIN.crypto, 1440);
});

t('PIP_SIZES expone tabla de convenciones', () => {
  assert.ok(Object.keys(PIP_SIZES).length >= 30);
  for (const v of Object.values(PIP_SIZES)) assert.ok(v > 0);
});

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
