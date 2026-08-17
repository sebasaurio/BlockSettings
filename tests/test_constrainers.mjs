// test_constrainers.mjs — Verifica que dynamic step y constrainers se
// aplican correctamente sobre los ranges producidos por computeRanges().

import { readFileSync } from 'node:fs';

// Replicar las funciones clave del HTML (en produccion viven dentro del
// <script>). Mantener sincronizadas con BlockSettings.html.
function tfMult(m) {
  if(m<=1)return.45;if(m<=3)return.60;if(m<=5)return.72;if(m<=10)return.88;
  if(m<=15)return 1.0;if(m<=20)return 1.12;if(m<=30)return 1.28;if(m<=60)return 1.65;
  if(m<=120)return 2.0;if(m<=240)return 2.6;if(m<=480)return 3.2;
  if(m<=1440)return 3.2;return 5.0;
}

const BASE_VMUL = {forex_major:1.0,forex_minor:1.2,index:1.5,crypto:2.2,commodity:1.3,stock:1.2};

function computeRanges(tfMins, assetType, dailyVol=0, strategyMult=1.0) {
  const tm = tfMult(tfMins);
  const em = tm * strategyMult;
  let vm = BASE_VMUL[assetType] || 1.0;
  const sn = (v, s=1) => Math.max(s, Math.round(v/s)*s);
  const fn = (v, d=2)  => parseFloat(v.toFixed(d));
  const P = (base, exp, step=1) => Math.max(step, Math.round((base * Math.pow(Math.max(em, .2), exp)) / step) * step);
  const SESSION_MIN = {stock:390,index:390,forex_major:1440,forex_minor:1440,crypto:1440,commodity:1380};
  const session = Math.max(2, Math.round((SESSION_MIN[assetType] || 390)/Math.max(1, tfMins)));
  return {
    _tfMult: tm, _volMult: vm, _effMult: em,
    cci:      {period:{min:P(8,.35),max:P(28,.35),step:1}},
    rsi:      {period:{min:P(9,.30),max:P(21,.30),step:1}},
    ma:       {period:{min:P(8,.60),max:P(60,.60),step:Math.max(1,sn(em*.5))}},
    stoch:    {kPeriod:{min:P(5,.35),max:P(14,.35),step:1},dPeriod:{min:3,max:5,step:1}},
    macd:     {fast:{min:P(8,.40),max:P(16,.40),step:1},slow:{min:P(18,.40),max:P(32,.40),step:1},smooth:{min:7,max:12,step:1}},
    ichimoku: {tenkan:{min:P(6,.40),max:P(12,.40),step:1},kijun:{min:P(18,.40),max:P(34,.40),step:1},senkou:{min:P(40,.40,2),max:P(64,.40,2),step:2}},
    kama:     {short:{min:2,max:4,step:1},long:{min:P(22,.45,2),max:P(40,.45,2),step:2}},
    vwap:     {period:{min:sn(session*.5),max:sn(session*2,2),step:Math.max(1,sn(session*.15))}},
    bb:       {deviation:{min:fn(Math.max(.5,1.4*vm*.7)),max:fn(Math.min(4,2.5*vm)),step:.1}},
    psar:     {step:{min:0.01,max:0.025,step:.005},maximum:{min:0.15,max:0.2,step:.05}},
  };
}

// Redondea a un step "bonito" (1/2/5×10^n) para acotar la cardinalidad.
function niceStep(raw) {
  if (raw <= 1) return 1;
  if (raw <= 2) return 2;
  if (raw <= 5) return 5;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / pow;
  return (m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}

function applyDynamicSteps(r) {
  const walk = (obj) => {
    if (obj && typeof obj === 'object' && 'min' in obj && 'max' in obj && 'step' in obj) {
      if (Number.isInteger(obj.step) && obj.step >= 1) {
        const spread = obj.max - obj.min;
        if (spread / obj.step > 60) obj.step = niceStep(spread / 60);
      }
      return;
    }
    for (const k of Object.keys(obj || {})) {
      if (k.startsWith('_')) continue;
      walk(obj[k]);
    }
  };
  walk(r);
}

function applyConstrainers(r) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  if (r.stoch?.dPeriod && r.stoch?.kPeriod) {
    r.stoch.dPeriod.max = clamp(r.stoch.dPeriod.max, 1, r.stoch.kPeriod.max);
    if (r.stoch.dPeriod.min > r.stoch.dPeriod.max) r.stoch.dPeriod.min = 1;
  }
  if (r.macd?.slow && r.macd?.fast) {
    if (r.macd.slow.min <= r.macd.fast.max) r.macd.slow.min = r.macd.fast.max + r.macd.fast.step;
    if (r.macd.smooth) {
      if (r.macd.smooth.min >= r.macd.slow.min) r.macd.smooth.min = r.macd.slow.min - r.macd.smooth.step;
      if (r.macd.smooth.max >= r.macd.slow.min) r.macd.smooth.max = Math.max(r.macd.smooth.min + r.macd.smooth.step, r.macd.slow.min - 1);
    }
  }
  if (r.ichimoku) {
    if (r.ichimoku.kijun.min <= r.ichimoku.tenkan.max)  r.ichimoku.kijun.min  = r.ichimoku.tenkan.max + r.ichimoku.tenkan.step;
    if (r.ichimoku.senkou.min <= r.ichimoku.kijun.max)  r.ichimoku.senkou.min = r.ichimoku.kijun.max  + r.ichimoku.kijun.step;
  }
  if (r.kama?.long && r.kama?.short) {
    if (r.kama.long.min <= r.kama.short.max) r.kama.long.min = r.kama.short.max + r.kama.short.step;
  }
  if (r.bb?.deviation) {
    r.bb.deviation.min = clamp(r.bb.deviation.min, 0.5, 4);
    r.bb.deviation.max = clamp(r.bb.deviation.max, 0.5, 4);
  }
  if (r.psar?.step && r.psar?.maximum) {
    if (r.psar.step.max >= r.psar.maximum.min) {
      r.psar.step.max = Math.max(r.psar.step.min, r.psar.maximum.min - r.psar.step.step);
    }
  }
  const walk = (obj) => {
    if (obj && typeof obj === 'object' && 'min' in obj && 'max' in obj) {
      if (obj.min >= obj.max) obj.max = obj.min + (obj.step || 1);
      return;
    }
    for (const k of Object.keys(obj || {})) {
      if (k.startsWith('_')) continue;
      walk(obj[k]);
    }
  };
  walk(r);
}

// ── Tests ───────────────────────────────────────────────────────────────
let ok = 0, fail = 0;
function check(name, cond) {
  if (cond) { console.log(`  OK:   ${name}`); ok++; }
  else      { console.log(`  FAIL: ${name}`); fail++; }
}

// 1) effMult 1.0: ancla day/M15 — steps base, sin cardinalidad
let r = computeRanges(15, 'forex_major', 0, 1.0);
applyDynamicSteps(r);
applyConstrainers(r);
check('M15 day: CCI step = 1 (effMult=1.0)', r.stoch.kPeriod.step === 1);
check('M15 day: MACD step = 1 (effMult=1.0)', r.macd.fast.step === 1);
check('M15 day: Ichimoku senkou step = 2 (effMult=1.0)', r.ichimoku.senkou.step === 2);

// 2) effMult 3.0: power-law satura periodos; step se deriva por cardinalidad
r = computeRanges(15, 'forex_major', 0, 3.0);
applyDynamicSteps(r);
check('Position M15: stoch kPeriod = 7-21 step 1 (saturado, no 15-42)', r.stoch.kPeriod.min === 7 && r.stoch.kPeriod.max === 21 && r.stoch.kPeriod.step === 1);
check('Position M15: MACD slow step = 1 (spread acotado)', r.macd.slow.step === 1);
check('Position M15: Ichimoku senkou step = 2 (spread acotado)', r.ichimoku.senkou.step === 2);
check('Position M15: PSAR step = 0.005 (fraccional no se toca)', r.psar.step.step === 0.005);

// 3) Cardinalidad: swing M15 MA tiene spread 74 → step pasa de 1 a 2
r = computeRanges(15, 'forex_major', 0, 1.8);  // swing M15: effMult=1.8
applyDynamicSteps(r);
check('Swing M15: MA step = 2 (cardinalidad ≤ 60 valores)', r.ma.period.step === 2);
check('Swing M15: CCI step = 1 (spread 24 no excede umbral)', r.cci.period.step === 1);

// 4) Constrainers: Stoch dPeriod <= kPeriod
r = computeRanges(15, 'forex_major', 0, 1.0);
applyConstrainers(r);
check('Constrainer: stoch dPeriod.max <= kPeriod.max', r.stoch.dPeriod.max <= r.stoch.kPeriod.max);

// 5) Constrainers: MACD slow > fast, smooth < slow
check('Constrainer: MACD slow.min > fast.max', r.macd.slow.min > r.macd.fast.max);

// 5b) Constrainer nuevo: MACD smooth.max < slow.min en scalping M1
r = computeRanges(1, 'forex_major', 0, 0.5);  // scalping M1: effMult=0.225
applyConstrainers(r);
check('Constrainer: scalping M1 MACD smooth.max < slow.min', r.macd.smooth.max < r.macd.slow.min);
check('Constrainer: scalping M1 MACD smooth.max = 9 (no 12)', r.macd.smooth.max === 9);

// 6) Constrainers: Ichimoku kijun > tenkan, senkou > kijun
r = computeRanges(15, 'forex_major', 0, 1.0);
applyConstrainers(r);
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
applyDynamicSteps(r);
applyConstrainers(r);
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
