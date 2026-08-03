// tests/test_sltp_ranges.mjs — SL/TP reference ranges (panel de referencia).
//
// Cubre computeSltpRanges(), SLTP_PROFILES, pipSizeFor() y la derivación
// de pips / percent desde la volatilidad real del símbolo.
// Run: node tests/test_sltp_ranges.mjs

import assert from 'node:assert/strict';
import {
  SLTP_PROFILES,
  SLTP_SQX_DEFAULTS,
  pipSizeFor,
  computeSltpRanges,
  REF_PRICE,
} from './lib_bsg.mjs';

let n = 0;
const t = (name, fn) => { fn(); n++; console.log(`  ✓ ${name}`); };

const r = (tf = 15, asset = 'forex_major', vol = 0.006, mult = 1.0, opts = {}) =>
  computeSltpRanges(tf, asset, vol, mult, opts);

// ── Perfiles ───────────────────────────────────────────────────────────────
t('SLTP_PROFILES: 8 perfiles con shape completo y orden creciente de stop', () => {
  assert.equal(SLTP_PROFILES.length, 8);
  for (const p of SLTP_PROFILES) {
    assert.ok(p.key && p.label && p.icon && p.desc, `perfil ${p.key} incompleto`);
    assert.ok(Array.isArray(p.sl.mult) && p.sl.mult.length === 2, `sl.mult de ${p.key}`);
    assert.ok(Array.isArray(p.tp.mult) && p.tp.mult.length === 2, `tp.mult de ${p.key}`);
    assert.ok(Array.isArray(p.sl.period) && Array.isArray(p.tp.period), `period de ${p.key}`);
    assert.ok(p.sl.mult[0] < p.sl.mult[1] && p.sl.period[0] < p.sl.period[1], `rangos válidos ${p.key}`);
  }
  for (let i = 1; i < SLTP_PROFILES.length; i++) {
    assert.ok(SLTP_PROFILES[i].sl.mult[0] > SLTP_PROFILES[i - 1].sl.mult[0],
      `SLTP_PROFILES debe estar ordenado por stop creciente (${SLTP_PROFILES[i].key})`);
  }
});

t('recommended usa ATR 1.5-2.5× y periodo 14-21 (alineado a SQX)', () => {
  const rec = SLTP_PROFILES.find(p => p.key === 'recommended');
  assert.deepEqual(rec.sl.mult, [1.5, 2.5]);
  assert.deepEqual(rec.tp.mult, [3.0, 6.0]);
  assert.deepEqual(rec.sl.period, [14, 21]);
});

t('SLTP_SQX_DEFAULTS refleja la plantilla (FixedPips 5-500, ATR 1-5, periodo 14-50)', () => {
  assert.equal(SLTP_SQX_DEFAULTS.fixedPips.min, 5);
  assert.equal(SLTP_SQX_DEFAULTS.fixedPips.max, 500);
  assert.equal(SLTP_SQX_DEFAULTS.atrMult.min, 1);
  assert.equal(SLTP_SQX_DEFAULTS.atrMult.max, 5);
  assert.equal(SLTP_SQX_DEFAULTS.atrPeriod.min, 14);
  assert.equal(SLTP_SQX_DEFAULTS.atrPeriod.max, 50);
});

// ── pipSizeFor ─────────────────────────────────────────────────────────────
t('pipSizeFor: JPY=0.01, EURUSD=0.0001, crypto/index/stock=1, commodity=0.01', () => {
  assert.equal(pipSizeFor('USDJPY', 'forex_major'), 0.01);
  assert.equal(pipSizeFor('EURJPY', 'forex_minor'), 0.01);
  assert.equal(pipSizeFor('EURUSD', 'forex_major'), 0.0001);
  assert.equal(pipSizeFor('GBPUSD', 'forex_major'), 0.0001);
  assert.equal(pipSizeFor('BTCUSD', 'crypto'), 1);
  assert.equal(pipSizeFor('NQ', 'index'), 1);
  assert.equal(pipSizeFor('AAPL', 'stock'), 1);
  assert.equal(pipSizeFor('XAUUSD', 'commodity'), 0.01);
});

// ── Estructura de salida ───────────────────────────────────────────────────
t('computeSltpRanges devuelve _meta + 8 perfiles con sl/tp completos', () => {
  const out = r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 });
  assert.ok(out._meta, 'meta ausente');
  assert.equal(Object.keys(out.profiles).length, 8);
  for (const p of SLTP_PROFILES) {
    const prof = out.profiles[p.key];
    assert.ok(prof, `perfil ${p.key} ausente`);
    for (const side of ['sl', 'tp']) {
      const s = prof[side];
      for (const method of ['fixed', 'pct', 'mult']) {
        assert.ok(s[method].min <= s[method].max, `${p.key}.${side}.${method}: min<=max`);
        assert.ok(s[method].step > 0, `${p.key}.${side}.${method}: step>0`);
      }
      assert.ok(s.period.min <= s.period.max, `${p.key}.${side}.period`);
    }
    assert.ok(prof.rr >= 1.5 && prof.rr <= 4, `${p.key} R:R plausible`);
  }
});

t('meta: unit="pips" en forex, "points" en el resto; atrPips>0', () => {
  const fx = r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 });
  const btc = r(240, 'crypto', 0.04, 1.8, { sym: 'BTCUSD', lastPrice: 60000 });
  const nq = r(30, 'index', 0.012, 1.0, { sym: 'NQ', lastPrice: 20000 });
  assert.equal(fx._meta.unit, 'pips');
  assert.equal(btc._meta.unit, 'points');
  assert.equal(nq._meta.unit, 'points');
  assert.ok(fx._meta.atrPips > 0 && btc._meta.atrPips > 0 && nq._meta.atrPips > 0);
  assert.equal(fx._meta.pip, 0.0001);
  assert.equal(fx._meta.price, 1.1);
});

t('meta: useRefPrice=false con lastPrice real, true sin él', () => {
  assert.equal(r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 })._meta.useRefPrice, false);
  assert.equal(r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD' })._meta.useRefPrice, true);
  assert.equal(r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD' })._meta.price, REF_PRICE.forex_major);
});

// ── Escalamiento por volatilidad / timeframe ──────────────────────────────
t('más volatilidad → más pips (fixed) en el mismo perfil', () => {
  const low = r(15, 'forex_major', 0.004, 1.0, { sym: 'EURUSD', lastPrice: 1.1 }).profiles.recommended.sl.fixed;
  const high = r(15, 'forex_major', 0.020, 1.0, { sym: 'EURUSD', lastPrice: 1.1 }).profiles.recommended.sl.fixed;
  assert.ok(high.min > low.min, `high.min=${high.min} debería ser > low.min=${low.min}`);
  assert.ok(high.max > low.max, `high.max=${high.max} debería ser > low.max=${low.max}`);
});

t('timeframe más alto → más pips y más % por barra', () => {
  const m1 = r(1, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 }).profiles.recommended;
  const h4 = r(240, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 }).profiles.recommended;
  assert.ok(h4.sl.fixed.max > m1.sl.fixed.max, `H4=${h4.sl.fixed.max} > M1=${m1.sl.fixed.max}`);
  assert.ok(h4.sl.pct.max > m1.sl.pct.max, `H4 pct=${h4.sl.pct.max} > M1 pct=${m1.sl.pct.max}`);
});

t('percent ≈ ATR% × múltiplo (consistencia entre métodos)', () => {
  const out = r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 });
  const atrPct = out._meta.atrPct;
  const rec = out.profiles.recommended;
  // min/max percent derivan del mismo ATR% que el múltiplo: margen de ±1 paso
  assert.ok(Math.abs(rec.sl.pct.min - atrPct * rec.sl.mult.min * 100) <= 0.02, 'sl pct.min ≈ atr%×mult.min');
  assert.ok(Math.abs(rec.sl.pct.max - atrPct * rec.sl.mult.max * 100) <= 0.02, 'sl pct.max ≈ atr%×mult.max');
  assert.ok(Math.abs(rec.tp.pct.min - atrPct * rec.tp.mult.min * 100) <= 0.02, 'tp pct.min ≈ atr%×mult.min');
});

t('sin NaN / Infinity en ningún perfil ni método (con y sin precio)', () => {
  for (const asset of ['forex_major', 'forex_minor', 'index', 'crypto', 'commodity', 'stock']) {
    const out = r(60, asset, 0.01, 1.8, { sym: 'EURUSD', lastPrice: 1.1 });
    const outRef = r(60, asset, 0, 1.0, {});
    for (const o of [out, outRef]) {
      for (const p of SLTP_PROFILES) {
        const prof = o.profiles[p.key];
        for (const side of ['sl', 'tp']) {
          for (const method of ['fixed', 'pct', 'mult', 'period']) {
            for (const k of ['min', 'max', 'step']) {
              const v = prof[side][method][k];
              assert.ok(Number.isFinite(v), `${asset}.${p.key}.${side}.${method}.${k}=${v} no finito`);
            }
          }
        }
        assert.ok(Number.isFinite(o._meta.atrPips) && o._meta.atrPips > 0, `${asset} atrPips`);
      }
    }
  }
});

console.log(`\n${n} assertions passed.`);
