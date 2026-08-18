// data/bsg-core/ranges.mjs — Cómputo de rangos de calibración (puro).
// Parte del split de bsg-core.mjs (Fase refactor).
//
// computeRanges() devuelve un árbol anidado indicador → param → { min, max, step }
// con _tfMult, _volMult, _strategyMult, _effMult embebidos para debug/headers.
// applyDynamicSteps() y applyConstrainers() son PURAS: reciben el árbol y
// devuelven una copia transformada (no mutan el input). normalizeRanges()
// compone ambas en el orden canónico.

export const BASE_VOL  = {forex_major:.006,forex_minor:.009,index:.012,crypto:.04,commodity:.011,stock:.015};
export const BASE_VMUL = {forex_major:1.0,forex_minor:1.2,index:1.5,crypto:2.2,commodity:1.3,stock:1.2};

export function tfMult(m) {
  if (m <= 1)  return .45;
  if (m <= 3)  return .60;
  if (m <= 5)  return .72;
  if (m <= 10) return .88;
  if (m <= 15) return 1.0;
  if (m <= 20) return 1.12;
  if (m <= 30) return 1.28;
  if (m <= 60) return 1.65;
  if (m <= 120) return 2.0;
  if (m <= 240) return 2.6;
  if (m <= 480) return 3.2;
  if (m <= 1440) return 3.2;
  return 5.0;
}

export function computeRanges(tfMins, assetType, dailyVol = 0, strategyMult = 1.0) {
  const tm = tfMult(tfMins);
  const em = tm * strategyMult;
  let vm = BASE_VMUL[assetType] || 1.0;
  if (dailyVol > 0) {
    const exp = BASE_VOL[assetType] || .01;
    const adj = Math.max(.5, Math.min(2.5, dailyVol / exp));
    vm = vm * .5 + adj * vm * .5;
  }
  const sn = (v, s = 1) => Math.max(s, Math.round(v / s) * s);
  const fn = (v, d = 2) => parseFloat(v.toFixed(d));
  // Escala power-law por familia: period = base × effMult^exp.
  // exp < 1 satura el crecimiento en estrategias largas (evita RSI ~252 en
  // position/W1) y frena la contracción en scalping M1 (evita RSI 2-5).
  // Con effMult = 1 (ancla day/M15) el resultado queda idéntico al clásico.
  const P = (base, exp, step = 1) => Math.max(step, Math.round((base * Math.pow(Math.max(em, .2), exp)) / step) * step);
  // Sesión de trading en minutos por tipo de activo (para VWAP):
  // equities/índices 390 (6.5h), forex/crypto 1440 (24h), commodities ~23h.
  const SESSION_MIN = {stock:390,index:390,forex_major:1440,forex_minor:1440,crypto:1440,commodity:1380};
  const session = Math.max(2, Math.round((SESSION_MIN[assetType] || 390) / Math.max(1, tfMins)));
  return {
    _tfMult: tm, _volMult: vm, _strategyMult: strategyMult, _effMult: em,
    cci:      { period: { min: P(8, .35),  max: P(28, .35), step: 1 }, level: { min: sn(70 * vm, 5), max: sn(140 * vm, 5), step: 5 } },
    rsi:      { period: { min: P(9, .30),  max: P(21, .30), step: 1 } },
    stoch:    { kPeriod: { min: P(5, .35),  max: P(14, .35), step: 1 }, dPeriod: { min: 3, max: 5, step: 1 }, slowing: { min: 3, max: 5, step: 1 } },
    macd:     { fast: { min: P(8, .40),  max: P(16, .40), step: 1 }, slow: { min: P(18, .40), max: P(32, .40), step: 1 }, smooth: { min: 7, max: 12, step: 1 } },
    bb:       { period: { min: P(15, .50), max: P(30, .50), step: 1 }, deviation: { min: fn(Math.max(.5, 1.4 * vm * .7)), max: fn(Math.min(4, 2.5 * vm)), step: .1 } },
    atr:      { period: { min: P(10, .45), max: P(20, .45), step: 1 } },
    ma:       { period: { min: P(8, .60),  max: P(60, .60), step: Math.max(1, sn(em * .5)) } },
    adx:      { period: { min: P(10, .40), max: P(18, .40), step: 1 } },
    vwap:     { period: { min: sn(session * .5), max: sn(session * 2, 2), step: Math.max(1, sn(session * .15)) } },
    avwap:    { stdDev: { min: fn(Math.max(.5, .8 / vm)), max: fn(Math.min(4, 2.5 * vm)), step: .25 } },
    psar:     { step: { min: fn(Math.max(.005, .01 / vm), 3), max: fn(Math.min(.06, .025 * vm), 3), step: .005 }, maximum: { min: fn(Math.max(.1, .15 / vm)), max: fn(Math.min(.5, .2 * vm + .1)), step: .05 } },
    generic:  { period: { min: P(9, .35),  max: P(21, .35), step: 1 } },
    ichimoku: { tenkan: { min: P(6, .40),  max: P(12, .40), step: 1 }, kijun: { min: P(18, .40), max: P(34, .40), step: 1 }, senkou: { min: P(40, .40, 2), max: P(64, .40, 2), step: 2 } },
    kama:     { er: { min: P(7, .35), max: P(15, .35), step: 1 }, short: { min: 2, max: 4, step: 1 }, long: { min: P(22, .45, 2), max: P(40, .45, 2), step: 2 } },
    wavetrend:{ channel: { min: P(6, .35),  max: P(14, .35), step: 1 }, average: { min: P(18, .45, 2), max: P(30, .45, 2), step: 2 } },
    stc:      { stoch: { min: P(8, .35), max: P(14, .35), step: 1 }, fast: { min: P(18, .40), max: P(28, .40), step: 1 }, slow: { min: P(30, .45, 2), max: P(52, .45, 2), step: 2 } },
    laguerre: { gamma: { min: .1, max: .9, step: .05 } },
  };
}

// Redondea a un step "bonito" (1/2/5×10^n) para acotar la cardinalidad.
export function niceStep(raw) {
  if (raw <= 1) return 1;
  if (raw <= 2) return 2;
  if (raw <= 5) return 5;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / pow;
  return (m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}

// ── Transformaciones puras del árbol de rangos ────────────────────────────
const isRange = (o) => o && typeof o === 'object' && 'min' in o && 'max' in o && 'step' in o;

// Recorre el árbol aplicando fn a cada nodo hoja tipo range. Claves "_*"
// (metadata) se conservan sin recorrer.
const mapTree = (node, fn) => {
  if (isRange(node)) return fn(node);
  if (Array.isArray(node)) return node.map((x) => mapTree(x, fn));
  if (node && typeof node === 'object') {
    const out = {};
    for (const k of Object.keys(node)) {
      out[k] = k.startsWith('_') ? node[k] : mapTree(node[k], fn);
    }
    return out;
  }
  return node;
};

const cloneRanges = (r) => mapTree(r, (o) => ({ ...o }));

// Ajusta el step de cada range de periodo entero para mantener el espacio
// de búsqueda acotado (≤ ~60 valores por parámetro). Los parámetros finos
// (psar, bb.deviation, laguerre gamma, etc.) conservan su step base.
// Pura: devuelve una copia.
export function applyDynamicSteps(r) {
  return mapTree(r, (range) => {
    const out = { ...range };
    if (Number.isInteger(out.step) && out.step >= 1) {
      const spread = out.max - out.min;
      if (spread / out.step > 60) out.step = niceStep(spread / 60);
    }
    return out;
  });
}

// Constrainers globales de coherencia entre params de la misma familia.
// Pura: devuelve una copia.
export function applyConstrainers(r) {
  const out = cloneRanges(r);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  if (out.stoch?.dPeriod && out.stoch?.kPeriod) {
    out.stoch.dPeriod.max = clamp(out.stoch.dPeriod.max, 1, out.stoch.kPeriod.max);
    if (out.stoch.dPeriod.min > out.stoch.dPeriod.max) out.stoch.dPeriod.min = 1;
  }
  if (out.macd?.slow && out.macd?.fast) {
    if (out.macd.slow.min <= out.macd.fast.max) out.macd.slow.min = out.macd.fast.max + out.macd.fast.step;
    if (out.macd.slow.max <= out.macd.slow.min)  out.macd.slow.max = out.macd.slow.min + 5;
    // Señal EMA no puede suavizar más barras que la EMA lenta
    // (evita smooth >= slow en scalping, p.ej. smooth 7-12 con slow 10-18).
    if (out.macd.smooth) {
      if (out.macd.smooth.min >= out.macd.slow.min) out.macd.smooth.min = out.macd.slow.min - out.macd.smooth.step;
      if (out.macd.smooth.max >= out.macd.slow.min) out.macd.smooth.max = Math.max(out.macd.smooth.min + out.macd.smooth.step, out.macd.slow.min - 1);
    }
  }
  if (out.ichimoku) {
    if (out.ichimoku.kijun.min  <= out.ichimoku.tenkan.max) out.ichimoku.kijun.min  = out.ichimoku.tenkan.max + out.ichimoku.tenkan.step;
    if (out.ichimoku.senkou.min <= out.ichimoku.kijun.max)  out.ichimoku.senkou.min = out.ichimoku.kijun.max  + out.ichimoku.kijun.step;
  }
  if (out.kama?.long && out.kama?.short) {
    if (out.kama.long.min <= out.kama.short.max) out.kama.long.min = out.kama.short.max + out.kama.short.step;
  }
  if (out.bb?.deviation) {
    out.bb.deviation.min = clamp(out.bb.deviation.min, 0.5, 4);
    out.bb.deviation.max = clamp(out.bb.deviation.max, 0.5, 4);
    if (out.bb.deviation.min >= out.bb.deviation.max) out.bb.deviation.min = 0.5;
  }
  if (out.psar?.step && out.psar?.maximum) {
    if (out.psar.step.max >= out.psar.maximum.min) {
      out.psar.step.max = Math.max(out.psar.step.min, out.psar.maximum.min - out.psar.step.step);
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
  walk(out);
  return out;
}

// Pipeline canónica: computeRanges → applyDynamicSteps → applyConstrainers.
export function normalizeRanges(r) {
  return applyConstrainers(applyDynamicSteps(r));
}
