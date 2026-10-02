// data/bsg-core/market.mjs — Análisis de mercado para perfiles SL/TP dinámicos.
// Parte del split de bsg-core.mjs (Fase refactor).
//
// Funciones PURAS sobre barras OHLC ({o,h,l,c}) del timeframe de trading (las
// mismas que fetchSltpRealAtr ya descarga para el ATR real). Generan las
// métricas que alimentan los perfiles dinámicos 'adaptive' y 'structure':
//   • ADX(14): fuerza y dirección de tendencia (Wilder DI+/DI-).
//   • Bollinger width percentile: squeeze (<25) vs expansión (>75).
//   • Swing range: rango del último swing high/low en múltiplos de ATR.
//   • Vol percentile + cambio reciente: ATR actual vs su distribución
//     histórica intraday y ratio de las últimas lecturas (volChange).
//
// Este módulo NO importa de sltp.mjs (evitar ciclo): recibe el ATR de
// referencia por parámetro y mantiene su propia serie ATR interna.

const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const r2 = (v) => parseFloat(v.toFixed(2));

// pctRank: percentil de v dentro de la distribución sample (0-1), con rank de
// punto medio para empates (distribución plana → 0.5, neutro). Null si la
// muestra es insuficiente.
function pctRank(sample, v) {
  if (!Array.isArray(sample) || sample.length < 5) return null;
  let less = 0, equal = 0;
  for (const x of sample) {
    if (x < v) less++;
    else if (x === v) equal++;
  }
  return (less + 0.5 * equal) / sample.length;
}

// atrSeries: ATR de Wilder por barra (misma matemática que computeWilderAtr
// pero devolviendo la serie completa, para percentiles).
function atrSeries(bars, period = 14) {
  if (!bars || bars.length < period + 1) return [];
  let prevClose = bars[0].c;
  const trs = [];
  for (let i = 1; i < bars.length; i++) {
    const b = bars[i];
    trs.push(Math.max(b.h - b.l, Math.abs(b.h - prevClose), Math.abs(b.l - prevClose)));
    prevClose = b.c;
  }
  const out = [];
  let atr = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;
  out.push(atr);
  for (let i = period; i < trs.length; i++) {
    atr = (atr * (period - 1) + trs[i]) / period;
    out.push(atr);
  }
  return out;
}

// computeAdx: ADX de Wilder con DI+/DI-. Devuelve null si faltan barras
// (necesita ~2×period para el suavizado de DX + period para ADX).
export function computeAdx(bars, period = 14) {
  if (!bars || bars.length < period * 2 + 2) return null;
  const trs = [], plus = [], minus = [];
  for (let i = 1; i < bars.length; i++) {
    const b = bars[i], pb = bars[i - 1];
    const up = b.h - pb.h, dn = pb.l - b.l;
    plus.push(up > dn && up > 0 ? up : 0);
    minus.push(dn > up && dn > 0 ? dn : 0);
    trs.push(Math.max(b.h - b.l, Math.abs(b.h - pb.c), Math.abs(b.l - pb.c)));
  }
  const wilder = (arr) => {
    let sm = arr.slice(0, period).reduce((a, b) => a + b, 0) / period;
    const out = [sm];
    for (let i = period; i < arr.length; i++) {
      sm = (sm * (period - 1) + arr[i]) / period;
      out.push(sm);
    }
    return out;
  };
  const trS = wilder(trs), pS = wilder(plus), mS = wilder(minus);
  const dx = [];
  for (let i = 0; i < trS.length; i++) {
    const tr = trS[i];
    if (tr <= 0) { dx.push(0); continue; }
    const pdi = 100 * pS[i] / tr, mdi = 100 * mS[i] / tr;
    const sum = pdi + mdi;
    dx.push(sum > 0 ? 100 * Math.abs(pdi - mdi) / sum : 0);
  }
  if (dx.length < period) return null;
  let adx = dx.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < dx.length; i++) adx = (adx * (period - 1) + dx[i]) / period;
  const trLast = trS[trS.length - 1];
  const diPlus = trLast > 0 ? 100 * pS[pS.length - 1] / trLast : 0;
  const diMinus = trLast > 0 ? 100 * mS[mS.length - 1] / trLast : 0;
  return { adx, diPlus, diMinus };
}

// computeBbWidthPct: ancho de Bollinger (2·dev·σ / SMA) por ventana móvil y
// percentil del ancho actual dentro de la distribución histórica. Devuelve
// { width, pct } o null si faltan barras.
export function computeBbWidthPct(bars, period = 20, dev = 2) {
  if (!bars || bars.length < period + 20) return null;
  const widths = [];
  for (let i = period - 1; i < bars.length; i++) {
    let sum = 0;
    for (let j = i - period + 1; j <= i; j++) sum += bars[j].c;
    const mean = sum / period;
    if (mean <= 0) continue;
    let sq = 0;
    for (let j = i - period + 1; j <= i; j++) sq += (bars[j].c - mean) ** 2;
    widths.push(2 * dev * Math.sqrt(sq / period) / mean);
  }
  if (widths.length < 20) return null;
  const cur = widths[widths.length - 1];
  return { width: cur, pct: pctRank(widths.slice(0, -1), cur) };
}

// computeSwingRange: extremos estructurales (swing high/low) de la ventana
// reciente — el high/low extremo de las últimas `lookback` barras, base tipo
// Donchian para colocar el SL más allá de la estructura. Devuelve
// { high, low, rangeAtr } (rango en múltiplos de ATR) o null.
export function computeSwingRange(bars, atr, lookback = 20) {
  if (!bars || bars.length < lookback + 5 || !(atr > 0)) return null;
  const win = bars.slice(bars.length - lookback);
  const hi = Math.max(...win.map((b) => b.h));
  const lo = Math.min(...win.map((b) => b.l));
  const rangeAtr = (hi - lo) / atr;
  if (!Number.isFinite(rangeAtr) || rangeAtr <= 0) return null;
  return { high: hi, low: lo, rangeAtr };
}

// computeExcursions: distribución empírica de MFE/MAE (Maximum Favorable /
// Adverse Excursion) sobre TODO el historial descargado. Para cada barra i
// (con ATR(14) propio disponible) mide cuánto llegó a moverse el precio a
// favor y en contra del close dentro de las siguientes `horizon` barras,
// normalizado por el ATR de esa barra. Cada barra del historial aporta una
// muestra (ventanas solapadas): 60d de M15 ≈ miles de muestras aunque Yahoo
// limite la historia intraday.
// Cuantiles apareados para TP/SL con R:R sano:
//   • TP: MFE p45-p65 — niveles que el mercado SÍ alcanzó a favor.
//   • SL: MAE p30-p50 — más allá del ruido adverso típico (no de la cola,
//     que invertiría el R:R).
// Devuelve { samples, mfeP45, mfeP65, maeP30, maeP50 } en múltiplos de ATR,
// o null si no hay ≥100 muestras válidas.
export function computeExcursions(bars, horizon = 12, direction = 'long') {
  if (!Array.isArray(bars) || bars.length < 114 + horizon) return null;
  const atrs = atrSeries(bars, 14);
  const mfeLong = [], maeLong = [];
  const mfeShort = [], maeShort = [];
  for (let i = 14; i + horizon < bars.length; i++) {
    const a = atrs[i - 14];
    if (!(a > 0)) continue;
    let hi = -Infinity, lo = Infinity;
    for (let j = i + 1; j <= i + horizon; j++) {
      if (bars[j].h > hi) hi = bars[j].h;
      if (bars[j].l < lo) lo = bars[j].l;
    }
    const c = bars[i].c;
    if (direction === 'long' || direction === 'both') {
      mfeLong.push((hi - c) / a);
      maeLong.push((c - lo) / a);
    }
    if (direction === 'short' || direction === 'both') {
      mfeShort.push((c - lo) / a);
      maeShort.push((hi - c) / a);
    }
  }
  let mfe, mae;
  if (direction === 'long') {
    mfe = mfeLong; mae = maeLong;
  } else if (direction === 'short') {
    mfe = mfeShort; mae = maeShort;
  } else {
    mfe = [...mfeLong, ...mfeShort];
    mae = [...maeLong, ...maeShort];
  }
  if (mfe.length < 100) return null;
  const qs = (arr, ps) => {
    const s = [...arr].sort((a, b) => a - b);
    return ps.map((p) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]);
  };
  const pList = [0.10, 0.15, 0.20, 0.25, 0.30, 0.35, 0.40, 0.45, 0.50, 0.55, 0.60, 0.65, 0.70, 0.75, 0.80, 0.85, 0.90, 0.95];
  const mfeQs = qs(mfe, pList);
  const maeQs = qs(mae, pList);
  const mfeObj = {};
  const maeObj = {};
  pList.forEach((p, idx) => {
    const k = `p${Math.round(p * 100)}`;
    mfeObj[k] = mfeQs[idx];
    maeObj[k] = maeQs[idx];
  });
  const [mfeP45, mfeP65] = qs(mfe, [0.45, 0.65]);
  const [maeP30, maeP50] = qs(mae, [0.30, 0.50]);
  return { samples: mfe.length, direction, mfe: mfeObj, mae: maeObj, mfeP45, mfeP65, maeP30, maeP50 };
}

// volChange: ratio del ATR medio de las últimas 10 lecturas vs las 10 previas
// (>1 vol subiendo/transición, <1 calmando). Null con serie corta.
function volChange(series) {
  if (!series || series.length < 21) return null;
  const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
  const prev = mean(series.slice(-20, -10));
  return prev > 0 ? mean(series.slice(-10)) / prev : null;
}

// computeVolPct: percentil del ATR actual frente a su distribución histórica
// (0-1) + cambio reciente de volatilidad. Devuelve { atr, pct, change } o
// null si faltan barras (<30 lecturas).
export function computeVolPct(bars, period = 14) {
  const series = atrSeries(bars, period);
  if (series.length < 30) return null;
  const cur = series[series.length - 1];
  return { atr: cur, pct: pctRank(series.slice(0, -1), cur), change: volChange(series) };
}

// computeMarketMetrics: combina las métricas sobre las barras del TF de
// trading. atr = ATR de referencia ya calculado (real o estimado); si falta,
// usa el último de la serie propia. opts.horizon = horizonte de salida en
// barras (midpoint del rango ExitAfterBars) para el análisis MFE/MAE.
// Devuelve null con <60 barras (métricas poco fiables).
export function computeMarketMetrics(bars, atr = 0, opts = {}) {
  if (!Array.isArray(bars) || bars.length < 60) return null;
  const vol = computeVolPct(bars, 14);
  const effAtr = atr > 0 ? atr : (vol ? vol.atr : 0);
  const adx = computeAdx(bars, 14);
  const bb = computeBbWidthPct(bars, 20, 2);
  const swing = computeSwingRange(bars, effAtr, 20);
  const exc = computeExcursions(bars, opts.horizon || 12, opts.direction || 'long');
  const trend = adx
    ? { strength: adx.adx, dir: adx.diPlus >= adx.diMinus ? 'up' : 'down', diPlus: adx.diPlus, diMinus: adx.diMinus }
    : null;
  return {
    bars: bars.length,
    adx: adx ? adx.adx : null,
    trend,
    bbPct: bb ? bb.pct : null,
    volPct: vol ? vol.pct : null,
    volChange: vol ? vol.change : null,
    swingAtr: swing ? swing.rangeAtr : null,
    mfeP45: exc ? exc.mfeP45 : null,
    mfeP65: exc ? exc.mfeP65 : null,
    maeP30: exc ? exc.maeP30 : null,
    maeP50: exc ? exc.maeP50 : null,
    mfeSamples: exc ? exc.samples : 0,
    excursions: exc || null,
    squeeze: bb ? bb.pct < 0.25 : false,
    hasData: Boolean(adx || bb || vol),
  };
}

// ── Perfiles dinámicos SL/TP (opciones nuevas del panel) ──────────────────
// Meta de los perfiles dinámicos para la UI (botones del panel). Los rangos
// los genera computeSltpRanges según las métricas del símbolo/TF activo.
export const SLTP_DYNAMIC_PROFILES = [
  { key: 'adaptive',  label: 'Adaptativo (Análisis)', icon: '🧠', desc: 'SL del mercado real (ADX/squeeze/vol) y TP = SL × R:R seleccionado (±15%), con tope MFE.' },
  { key: 'structure', label: 'Estructura (MFE/MAE)',  icon: '📐', desc: 'SL empírico (MAE p30-p50) y TP = SL × R:R seleccionado, tope MFE. Fallback: swing ~1.4×ATR.' },
];

// applyRrToSl: TP = SL × rr, con tope MFE. Devuelve { sl, tp } coherentes:
// si el mercado (MFE p65) no da para el R:R pedido, el TP se capea Y el SL se
// encoge en la misma proporción para conservar R:R ≈ rr — nunca se invierte la
// expectancy (TP por debajo del SL). opts.band: Adaptativo usa ±15% alrededor.
export function mfeStretch(rr) {
  if (rr <= 1.5) return 1.00;
  if (rr <= 2.0) return 1.15;
  if (rr <= 2.5) return 1.30;
  if (rr <= 3.0) return 1.50;
  return 1.80;
}
export function applyRrToSl(sl, rr, metrics, opts = {}) {
  const r = Number(rr) > 0 ? Number(rr) : 2.0;
  const loF = opts.band ? 0.85 : 1;
  const hiF = opts.band ? 1.15 : 1;
  let slLo = sl[0], slHi = sl[1];
  let tpLo = slLo * r * loF, tpHi = slHi * r * hiF;
  if (metrics && metrics.mfeP65 != null) {
    const cap = metrics.mfeP65 * mfeStretch(r);
    if (tpHi > cap) {
      tpHi = cap;
      slHi = Math.min(slHi, tpHi / (r * hiF));
      slLo = Math.min(slLo, slHi);
      tpLo = slLo * r * loF;
      if (tpHi < tpLo) tpLo = tpHi / 1.25;
    }
  }
  const slBounds = opts.slBounds || [0.3, 4.5];
  const tpBounds = opts.tpBounds || [0.5, 12];
  slLo = clamp(r2(slLo), slBounds[0], slBounds[1]);
  slHi = clamp(r2(slHi), slLo + 0.05, slBounds[1]);
  if (slHi <= slLo) slHi = r2(Math.min(slBounds[1], slLo * 1.25));
  tpLo = clamp(r2(tpLo), tpBounds[0], tpBounds[1]);
  tpHi = clamp(r2(tpHi), tpLo + 0.05, tpBounds[1]);
  if (tpHi <= tpLo) tpHi = r2(Math.min(tpBounds[1], tpLo * 1.25));
  return { sl: [slLo, slHi], tp: [tpLo, tpHi] };
}

// Bucket base por timeframe (SL/TP en múltiplos de ATR, periodo ATR en barras).
// Escala con el TF real: M1-M5 apretado, D1+ amplio. Periodo con floor ~8:
// ATR <8 barras hace el stop inestable (se encoge con barras tranquilas).
function tfBucket(tfMins) {
  const m = Math.max(1, tfMins || 15);
  if (m <= 5)   return { sl: [0.6, 1.0], tp: [1.2, 2.4], period: [8, 14] };   // M1-M5
  if (m <= 30)  return { sl: [1.0, 1.8], tp: [2.0, 4.0], period: [12, 21] };  // M15-M30
  if (m <= 240) return { sl: [1.4, 2.4], tp: [2.8, 5.5], period: [14, 26] };  // H1-H4
  return { sl: [1.8, 3.0], tp: [3.5, 7.0], period: [16, 32] };                // D1+
}

// volAdjustedPeriod: rango de periodo ATR (barras) calculado de la volatilidad
// real del mercado sobre la base del bucket TF — nada de valores duros:
//   • vol alta (volPct>0.75) → más corto: el ATR largo se queda corto tras un
//     pico de vol y el stop queda estrecho para las condiciones reales.
//   • vol baja (<0.25) → más largo: suaviza el ruido y evita stops que
//     colapsan con un par de barras tranquilas.
//   • vol subiendo (change>1.3, transición) → aún más corto (reacción rápida).
//   • vol calmando (change<0.75) → más largo (el régimen nuevo es más calmado).
// Devuelve [lo, hi] redondeado, floor 6 y clamp 50 (rango SQX).
function volAdjustedPeriod(base, metrics, adx) {
  let [lo, hi] = base;
  if (metrics && metrics.hasData) {
    if (metrics.volPct != null) {
      if (metrics.volPct > 0.75)      { lo *= 0.85; hi *= 0.8; }
      else if (metrics.volPct < 0.25) { lo *= 1.15; hi *= 1.2; }
    }
    if (metrics.volChange != null) {
      if (metrics.volChange > 1.3)       { lo *= 0.85; hi *= 0.85; }
      else if (metrics.volChange < 0.75) { lo *= 1.1;  hi *= 1.1; }
    }
  }
  lo = clamp(Math.round(lo), 6, 50);
  hi = clamp(Math.round(hi), lo + 1, 50);
  return [lo, hi];
}

// buildAdaptiveProfile: SL base por TF ajustado por análisis — squeeze amplía
// el SL (riesgo de breakout), vol alta/baja lo ensancha/estrecha. TP = SL ×
// R:R seleccionado (banda ±15%) con tope MFE. Sin métricas devuelve el base
// del bucket como fallback.
export function buildAdaptiveProfile(metrics, tfMins, strategyKey, rr = 2.0) {
  const base = tfBucket(tfMins);
  const sl = [...base.sl];
  const adx = metrics && metrics.hasData ? metrics.adx : null;
  if (metrics && metrics.hasData) {
    if (metrics.squeeze) { sl[0] *= 1.15; sl[1] *= 1.15; }
    if (metrics.volPct != null) {
      if (metrics.volPct > 0.75)      { sl[0] *= 1.1; sl[1] *= 1.1; }
      else if (metrics.volPct < 0.25) { sl[0] *= 0.9; sl[1] *= 0.9; }
    }
  }
  const period = volAdjustedPeriod(base.period, metrics, adx);
  const adj = applyRrToSl(sl, rr, metrics, { band: true });
  const out = {
    key: 'adaptive',
    sl: { mult: [clamp(r2(adj.sl[0]), 0.3, 4.0), clamp(r2(adj.sl[1]), 0.35, 4.5)], period: [period[0], period[1]] },
    tp: { mult: adj.tp, period: [period[0], period[1]] },
  };
  if (out.sl.mult[1] <= out.sl.mult[0]) out.sl.mult[1] = r2(out.sl.mult[0] * 1.25);
  if (out.tp.mult[1] <= out.tp.mult[0]) out.tp.mult[1] = r2(out.tp.mult[0] * 1.25);
  return out;
}

// buildStructureProfile: SL empírico (MAE p30-p50 + buffer) y TP = SL × R:R
// seleccionado con tope MFE. Fallback sin MFE/MAE: swing reciente +buffer y
// TP = SL × rr (R:R 2-3 clásico si no se especifica).
export function buildStructureProfile(metrics, rr = 2.0) {
  const adx = metrics && metrics.adx != null ? metrics.adx : null;
  const period = volAdjustedPeriod([12, 24], metrics, adx);
  let sl;
  if (metrics && metrics.maeP50 != null) {
    sl = [
      clamp(r2(metrics.maeP30 * 1.05), 0.4, 4.0),
      clamp(r2(metrics.maeP50 * 1.05), 0.55, 4.5),
    ];
    if (sl[1] <= sl[0]) sl[1] = r2(sl[0] * 1.25);
  } else {
    const swingAtr = metrics && metrics.swingAtr > 0 ? metrics.swingAtr : 1.4;
    sl = [
      clamp(r2(swingAtr * 1.05), 0.4, 4.0),
      clamp(r2(swingAtr * 1.35), 0.55, 4.5),
    ];
    if (sl[1] <= sl[0]) sl[1] = r2(sl[0] * 1.25);
  }
  const adj = applyRrToSl(sl, rr, metrics, {});
  return {
    key: 'structure',
    sl: { mult: adj.sl, period: [period[0], period[1]] },
    tp: { mult: adj.tp, period: [period[0], period[1]] },
  };
}

// buildDynamicProfiles: defs dinámicos con meta (label/icon/desc) para que
// computeSltpRanges los procese igual que los estáticos. rr = R:R seleccionado.
export function buildDynamicProfiles(metrics, tfMins, strategyKey, rr = 2.0) {
  const defs = [
    buildAdaptiveProfile(metrics, tfMins, strategyKey, rr),
    buildStructureProfile(metrics, rr),
  ];
  return defs.map((d) => {
    const meta = SLTP_DYNAMIC_PROFILES.find((p) => p.key === d.key) || {};
    return { ...meta, ...d };
  });
}

// computeEmpiricalBounds: límites empíricos para clamp de SL y TP
export function computeEmpiricalBounds(exc) {
  if (!exc || !exc.mae || !exc.mfe) return { sl: [0.3, 4.5], tp: [0.5, 12] };
  return {
    sl: [clamp(r2(exc.mae.p10 * 0.8), 0.1, 2.0), clamp(r2(exc.mae.p95 * 1.2), 1.0, 8.0)],
    tp: [clamp(r2(exc.mfe.p10 * 0.8), 0.2, 3.0), clamp(r2(exc.mfe.p95 * 1.2), 2.0, 20.0)],
  };
}

// computeMarketDerivedRanges: deriva rangos de SL/TP basados en percentiles de excursión
export function computeMarketDerivedRanges(exc, percentileSpec, rr = 2.0, opts = {}) {
  if (!exc || !exc.mae || !exc.mfe) return null;
  const slSpec = percentileSpec.sl;
  const tpSpec = percentileSpec.tp;
  const slLo = exc.mae[slSpec.lo || slSpec[0]];
  const slHi = exc.mae[slSpec.hi || slSpec[1]];
  let tpLo, tpHi;
  if (tpSpec) {
    tpLo = exc.mfe[tpSpec.lo || tpSpec[0]];
    tpHi = exc.mfe[tpSpec.hi || tpSpec[1]];
  } else {
    // derive from SL × rr
    tpLo = slLo * rr;
    tpHi = slHi * rr;
  }
  // Ensure minimum R:R
  const minRr = opts.minRr || 1.0;
  if (tpLo / slHi < minRr) {
    tpLo = slHi * minRr;
  }
  const bounds = opts.bounds || computeEmpiricalBounds(exc);
  return {
    sl: [clamp(r2(slLo), bounds.sl[0], bounds.sl[1]), clamp(r2(slHi), bounds.sl[0], bounds.sl[1])],
    tp: [clamp(r2(tpLo), bounds.tp[0], bounds.tp[1]), clamp(r2(tpHi), bounds.tp[0], bounds.tp[1])],
    source: 'market',
    rr: r2(((tpLo + tpHi) / 2) / ((slLo + slHi) / 2)),
  };
}

export const PERCENTILE_SPECS = {
  ultra_tight:  { sl: ['p10', 'p20'], tp: ['p20', 'p40'] },
  aggressive:   { sl: ['p20', 'p35'], tp: ['p45', 'p70'] },
  tight:        { sl: ['p25', 'p40'], tp: ['p40', 'p60'] },
  medium:       { sl: ['p30', 'p45'], tp: ['p45', 'p65'] },
  recommended:  { sl: ['p30', 'p50'], tp: ['p45', 'p65'] },
  high:         { sl: ['p40', 'p60'], tp: ['p55', 'p75'] },
  conservative: { sl: ['p50', 'p75'], tp: ['p60', 'p80'] },
  ultra_wide:   { sl: ['p65', 'p85'], tp: ['p70', 'p90'] },
  high_winrate: { sl: ['p40', 'p55'], tp: ['p35', 'p50'] },
  max_payoff:   { sl: ['p30', 'p45'], tp: ['p80', 'p95'] },
  breakeven_focused: { sl: ['p20', 'p35'], tp: ['p55', 'p80'] },
  low_drawdown:      { sl: ['p15', 'p30'], tp: ['p35', 'p55'] },
  news_safe:         { sl: ['p65', 'p85'], tp: ['p55', 'p75'] },
};

// ── Tags de mercado auto-detectados ───────────────────────────────────────
// Analizan las métricas del símbolo/TF y producen tags contextuales que
// informan al usuario y ajustan la interpretación de los perfiles.
export function detectMarketTags(metrics) {
  if (!metrics || !metrics.hasData) return [];
  const tags = [];
  // Tendencia fuerte: ADX > 25 con DI+/DI- divergentes
  if (metrics.adx != null && metrics.adx > 25) {
    const dir = metrics.trend ? metrics.trend.dir : 'up';
    tags.push({
      key: 'trending', label: `Tendencia ${dir === 'up' ? 'alcista' : 'bajista'}`,
      icon: dir === 'up' ? '📈' : '📉',
      effect: 'TP +1 banda de percentiles, periodo ATR más corto',
      adx: metrics.adx, dir,
    });
  }
  // Rango / lateralización: ADX < 20 con squeeze de BB
  if (metrics.adx != null && metrics.adx < 20 && metrics.squeeze) {
    tags.push({
      key: 'ranging', label: 'Lateral (squeeze)',
      icon: '↔️',
      effect: 'SL -10%, TP -15%, reducir holding period',
    });
  }
  // Volatilidad alta
  if (metrics.volPct != null && metrics.volPct > 0.75) {
    tags.push({
      key: 'volatile', label: 'Volatilidad alta',
      icon: '⚡',
      effect: 'SL +10%, periodo ATR más corto, horizonte de excursión reducido',
      volPct: metrics.volPct,
    });
  }
  // Volatilidad baja / calmado
  if (metrics.volPct != null && metrics.volPct < 0.25) {
    tags.push({
      key: 'calm', label: 'Mercado calmado',
      icon: '😴',
      effect: 'SL -10%, periodo ATR más largo, reducir ruido',
      volPct: metrics.volPct,
    });
  }
  // Volatilidad en transición (subiendo rápido)
  if (metrics.volChange != null && metrics.volChange > 1.3) {
    tags.push({
      key: 'vol_rising', label: 'Vol. en expansión',
      icon: '🔺',
      effect: 'Periodo ATR corto, reacción rápida al nuevo régimen',
      volChange: metrics.volChange,
    });
  }
  // Squeeze de Bollinger (sin overlap con ranging)
  if (metrics.squeeze && !(metrics.adx != null && metrics.adx < 20)) {
    tags.push({
      key: 'squeeze', label: 'Squeeze (contracción)',
      icon: '🔄',
      effect: 'SL más ancho (breakout inminente), TP amplio',
    });
  }
  // MFE/MAE disponible — data quality indicator
  if (metrics.mfeSamples > 0) {
    tags.push({
      key: 'mfe_available', label: `MFE/MAE (${metrics.mfeSamples} muestras)`,
      icon: '📊',
      effect: 'Rangos market-derived activados',
      samples: metrics.mfeSamples,
    });
  }
  return tags;
}

// ── Rangos sugeridos de Trailing Stop (derivados de MFE/MAE) ─────────────
// Genera rangos para: trailing distance, trailing activation y move-SL-to-BE
// trigger. Todos en múltiplos de ATR (×ATR), con conversión a pips.
// exc = excursiones expandidas de computeExcursions, atrPrice = ATR en precio,
// pip = tamaño de pip del símbolo.
export function computeTrailingRanges(exc, atrPrice = 0, pip = 1) {
  const r2 = (v) => parseFloat(v.toFixed(2));
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));

  // Defaults si no hay datos
  const defaults = {
    trailingDistance: { mult: { min: 0.5, max: 1.5, step: 0.1 }, pips: null },
    trailingActivation: { mult: { min: 1.0, max: 2.5, step: 0.1 }, pips: null },
    sl2beTrigger: { mult: { min: 0.3, max: 0.8, step: 0.1 }, pips: null },
    source: 'fallback',
  };

  if (!exc || !exc.mae || !exc.mfe) {
    if (atrPrice > 0 && pip > 0) {
      for (const k of ['trailingDistance', 'trailingActivation', 'sl2beTrigger']) {
        const m = defaults[k].mult;
        defaults[k].pips = {
          min: Math.max(1, Math.round(m.min * atrPrice / pip)),
          max: Math.max(2, Math.round(m.max * atrPrice / pip)),
          step: Math.max(1, Math.round(0.1 * atrPrice / pip)) || 1,
        };
      }
    }
    return defaults;
  }

  // Market-derived: trailing distance entre el ruido (MAE) y el SL
  const trailDistLo = clamp(r2(exc.mae.p30), 0.3, 3.0);  // No más tight que el ruido
  const trailDistHi = clamp(r2(exc.mae.p50), trailDistLo + 0.1, 4.0);

  // Trailing activation: cuánto profit mínimo antes de activar
  const trailActLo = clamp(r2(exc.mfe.p25), 0.5, 3.0);
  const trailActHi = clamp(r2(exc.mfe.p45), trailActLo + 0.1, 5.0);

  // Move SL to BE trigger: activar cuando el MFE supera este nivel
  const beLo = clamp(r2(exc.mfe.p15), 0.2, 2.0);
  const beHi = clamp(r2(exc.mfe.p30), beLo + 0.05, 3.0);

  const toPips = (lo, hi) => {
    if (!(atrPrice > 0) || !(pip > 0)) return null;
    return {
      min: Math.max(1, Math.round(lo * atrPrice / pip)),
      max: Math.max(2, Math.round(hi * atrPrice / pip)),
      step: Math.max(1, Math.round(0.1 * atrPrice / pip)) || 1,
    };
  };

  return {
    trailingDistance: {
      mult: { min: trailDistLo, max: trailDistHi, step: 0.1 },
      pips: toPips(trailDistLo, trailDistHi),
    },
    trailingActivation: {
      mult: { min: trailActLo, max: trailActHi, step: 0.1 },
      pips: toPips(trailActLo, trailActHi),
    },
    sl2beTrigger: {
      mult: { min: beLo, max: beHi, step: 0.1 },
      pips: toPips(beLo, beHi),
    },
    source: 'market',
  };
}
