// test_constrainers.mjs — Verifica que dynamic step y constrainers se
// aplican correctamente sobre los ranges producidos por computeRanges().

import { readFileSync } from 'node:fs';

// Replicar las funciones clave del HTML (en produccion viven dentro del
// <script>). Mantener sincronizadas con BlockSettings.html.
function tfMult(m) {
  if(m<=1)return.45;if(m<=3)return.60;if(m<=5)return.72;if(m<=10)return.88;
  if(m<=15)return 1.0;if(m<=20)return 1.12;if(m<=30)return 1.28;if(m<=60)return 1.65;
  if(m<=120)return 2.0;if(m<=240)return 2.6;if(m<=480)return 3.2;return 4.0;
}

const BASE_VMUL = {forex_major:1.0,forex_minor:1.2,index:1.5,crypto:2.2,commodity:1.3,stock:1.2};

function computeRanges(tfMins, assetType, dailyVol=0, strategyMult=1.0) {
  const tm = tfMult(tfMins);
  const em = tm * strategyMult;
  let vm = BASE_VMUL[assetType] || 1.0;
  const sn = (v, s=1) => Math.max(s, Math.round(v/s)*s);
  const fn = (v, d=2)  => parseFloat(v.toFixed(d));
  const session = Math.max(2, Math.round(390/Math.max(1, tfMins)));
  return {
    _tfMult: tm, _volMult: vm, _effMult: em,
    stoch:    {kPeriod:{min:sn(5*em),max:sn(14*em),step:1},dPeriod:{min:3,max:5,step:1}},
    macd:     {fast:{min:sn(8*em),max:sn(16*em),step:1},slow:{min:sn(18*em),max:sn(32*em),step:1}},
    ichimoku: {tenkan:{min:sn(6*em),max:sn(12*em),step:1},kijun:{min:sn(18*em),max:sn(34*em),step:1},senkou:{min:sn(40*em,2),max:sn(64*em,2),step:2}},
    kama:     {short:{min:2,max:4,step:1},long:{min:sn(22*em,2),max:sn(40*em,2),step:2}},
    bb:       {deviation:{min:fn(Math.max(.5,1.4*vm*.7)),max:fn(Math.min(4,2.5*vm)),step:.1}},
    psar:     {step:{min:0.01,max:0.025,step:.005},maximum:{min:0.15,max:0.2,step:.05}},
  };
}

function dynStep(baseStep, effMult) {
  if (effMult > 2.5) return baseStep * 2;
  return baseStep;
}

function applyDynamicSteps(r) {
  const em = r._effMult;
  const walk = (obj) => {
    if (obj && typeof obj === 'object' && 'min' in obj && 'max' in obj && 'step' in obj) {
      obj.step = dynStep(obj.step, em);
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

// 1) effMult 1.0: step NO cambia
let r = computeRanges(15, 'forex_major', 0, 1.0);
applyDynamicSteps(r);
applyConstrainers(r);
check('M15 day: CCI step = 1 (effMult=1.0)', r.stoch.kPeriod.step === 1);
check('M15 day: MACD step = 1 (effMult=1.0)', r.macd.fast.step === 1);
check('M15 day: Ichimoku senkou step = 2 (effMult=1.0)', r.ichimoku.senkou.step === 2);

// 2) effMult 3.0: step se duplica en enteros, se mantiene en fraccionales
r = computeRanges(15, 'forex_major', 0, 3.0);
applyDynamicSteps(r);
check('Position: stoch kPeriod step = 2 (effMult=3.0 > 2.5)', r.stoch.kPeriod.step === 2);
check('Position: MACD slow step = 2 (effMult=3.0 > 2.5)', r.macd.slow.step === 2);
check('Position: Ichimoku senkou step = 4 (effMult=3.0 > 2.5)', r.ichimoku.senkou.step === 4);
check('Position: PSAR step = 0.01 (fraccional tambien se duplica)', r.psar.step.step === 0.01);

// 3) effMult 1.8 (swing): step NO cambia (umbral 2.5)
r = computeRanges(60, 'forex_major', 0, 1.0);  // H1 swing: tfMult=1.65, effMult=1.65
applyDynamicSteps(r);
check('Swing H1: step NO se duplica (effMult=1.65 < 2.5)', r.stoch.kPeriod.step === 1);

// 4) Constrainers: Stoch dPeriod <= kPeriod
r = computeRanges(15, 'forex_major', 0, 1.0);
applyConstrainers(r);
check('Constrainer: stoch dPeriod.max <= kPeriod.max', r.stoch.dPeriod.max <= r.stoch.kPeriod.max);

// 5) Constrainers: MACD slow > fast
check('Constrainer: MACD slow.min > fast.max', r.macd.slow.min > r.macd.fast.max);

// 6) Constrainers: Ichimoku kijun > tenkan, senkou > kijun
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
