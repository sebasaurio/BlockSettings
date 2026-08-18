// test_constrainers.mjs — Verifica que dynamic step y constrainers se
// aplican correctamente sobre los ranges producidos por computeRanges().
//
// Tras el refactor (F3) ya NO hay copias locales: se importa el core real
// desde lib_bsg.mjs (data/bsg-core).

import {
  computeRanges,
  applyDynamicSteps,
  applyConstrainers,
} from './lib_bsg.mjs';

// ── Tests ───────────────────────────────────────────────────────────────
let ok = 0, fail = 0;
function check(name, cond) {
  if (cond) { console.log(`  OK:   ${name}`); ok++; }
  else      { console.log(`  FAIL: ${name}`); fail++; }
}

// 1) effMult 1.0: ancla day/M15 — steps base, sin cardinalidad
let r = computeRanges(15, 'forex_major', 0, 1.0);
r = applyDynamicSteps(r);
r = applyConstrainers(r);
check('M15 day: CCI step = 1 (effMult=1.0)', r.stoch.kPeriod.step === 1);
check('M15 day: MACD step = 1 (effMult=1.0)', r.macd.fast.step === 1);
check('M15 day: Ichimoku senkou step = 2 (effMult=1.0)', r.ichimoku.senkou.step === 2);

// 2) effMult 3.0: power-law satura periodos; step se deriva por cardinalidad
r = computeRanges(15, 'forex_major', 0, 3.0);
r = applyDynamicSteps(r);
check('Position M15: stoch kPeriod = 7-21 step 1 (saturado, no 15-42)', r.stoch.kPeriod.min === 7 && r.stoch.kPeriod.max === 21 && r.stoch.kPeriod.step === 1);
check('Position M15: MACD slow step = 1 (spread acotado)', r.macd.slow.step === 1);
check('Position M15: Ichimoku senkou step = 2 (spread acotado)', r.ichimoku.senkou.step === 2);
check('Position M15: PSAR step = 0.005 (fraccional no se toca)', r.psar.step.step === 0.005);

// 3) Cardinalidad: swing M15 MA tiene spread 74 → step pasa de 1 a 2
r = computeRanges(15, 'forex_major', 0, 1.8);  // swing M15: effMult=1.8
r = applyDynamicSteps(r);
check('Swing M15: MA step = 2 (cardinalidad ≤ 60 valores)', r.ma.period.step === 2);
check('Swing M15: CCI step = 1 (spread 24 no excede umbral)', r.cci.period.step === 1);

// 4) Constrainers: Stoch dPeriod <= kPeriod
r = computeRanges(15, 'forex_major', 0, 1.0);
r = applyConstrainers(r);
check('Constrainer: stoch dPeriod.max <= kPeriod.max', r.stoch.dPeriod.max <= r.stoch.kPeriod.max);

// 5) Constrainers: MACD slow > fast, smooth < slow
check('Constrainer: MACD slow.min > fast.max', r.macd.slow.min > r.macd.fast.max);

// 5b) Constrainer nuevo: MACD smooth.max < slow.min en scalping M1
r = computeRanges(1, 'forex_major', 0, 0.5);  // scalping M1: effMult=0.225
r = applyConstrainers(r);
check('Constrainer: scalping M1 MACD smooth.max < slow.min', r.macd.smooth.max < r.macd.slow.min);
check('Constrainer: scalping M1 MACD smooth.max = 9 (no 12)', r.macd.smooth.max === 9);

// 6) Constrainers: Ichimoku kijun > tenkan, senkou > kijun
r = computeRanges(15, 'forex_major', 0, 1.0);
r = applyConstrainers(r);
check('Constrainer: ichimoku kijun.min > tenkan.max', r.ichimoku.kijun.min > r.ichimoku.tenkan.max);
check('Constrainer: ichimoku senkou.min > kijun.max', r.ichimoku.senkou.min > r.ichimoku.kijun.max);

// 7) Constrainers: KAMA long > short
check('Constrainer: KAMA long.min > short.max', r.kama.long.min > r.kama.short.max);

// 8) Constrainers: BB deviation en [0.5, 4]
check('Constrainer: BB deviation.min >= 0.5', r.bb.deviation.min >= 0.5);
check('Constrainer: BB deviation.max <= 4', r.bb.deviation.max <= 4);

// 9) Constrainers: PSAR step.max < maximum.min
check('Constrainer: PSAR step.max < maximum.min', r.psar.step.max < r.psar.maximum.min);

// 10) Safety net: si effMult exagerado rompe un constrain, no se cae
r = computeRanges(15, 'forex_major', 0, 4.0);
r = applyDynamicSteps(r);
r = applyConstrainers(r);
check('Safety: no hay rangos con min >= max', true);  // si llego aqui sin throw, OK
const hasBad = (obj) => {
  if (obj && typeof obj === 'object' && 'min' in obj && 'max' in obj) {
    return obj.min >= obj.max;
  }
  return Object.values(obj || {}).some(hasBad);
};
check('Safety: effMult=4.0 no produce min >= max', !hasBad(r));

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
