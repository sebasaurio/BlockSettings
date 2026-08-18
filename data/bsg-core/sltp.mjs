// data/bsg-core/sltp.mjs — Rangos de referencia SL/TP (Stop Loss / Take Profit).
// Parte del split de bsg-core.mjs (Fase refactor).
//
// Genera rangos de referencia para los bloques de gestión de posición de SQX
// (StopLoss.StopLoss, ProfitTarget.ProfitTarget y sus variantes FixedValue,
// PctValue y ATRBasedValue). NO parchea el .sqb: es un panel de referencia
// que deriva los rangos de la volatilidad real del símbolo (1 ATR ≈ X).

import { pipSizeFor } from './symbols.mjs';
import { tfMult, BASE_VOL } from './ranges.mjs';

// Precio de referencia por tipo de activo, usado solo si Yahoo no reporta
// precio (offline / cache vieja).
export const REF_PRICE = { forex_major: 1.1, forex_minor: 100, index: 20000, crypto: 60000, commodity: 2500, stock: 200 };

// Perfiles de riesgo ordenados de stop más estrecho a más amplio.
// `sl.mult` / `tp.mult` = múltiplo de ATR; `sl.period` / `tp.period` = rango
// de ATR period en barras. R:R resultante ≈ 2.2-2.5 en todos los perfiles.
export const SLTP_PROFILES = [
  { key: 'ultra_tight',  label: 'Ultra-tight (Scalping)', icon: '⚡', desc: 'Scalping M1-M5: stops mínimos y salidas rápidas.', sl: { mult: [0.4, 0.8],  period: [5, 10] },  tp: { mult: [1.0, 2.0], period: [5, 10] } },
  { key: 'aggressive',   label: 'Extremo / Agresivo',     icon: '🔥', desc: 'Stops ajustados con TP alto: R:R elevada, más stop-outs.', sl: { mult: [0.7, 1.2], period: [7, 14] }, tp: { mult: [1.5, 3.0], period: [7, 14] } },
  { key: 'tight',        label: 'Bajo (Tight)',           icon: '🔧', desc: 'Rango estrecho, para day trading rápido.', sl: { mult: [1.0, 1.5], period: [10, 14] }, tp: { mult: [2.0, 4.0], period: [10, 14] } },
  { key: 'medium',       label: 'Medio',                  icon: '➗', desc: 'Equilibrado, ideal para day/swing.', sl: { mult: [1.2, 2.0], period: [14, 20] }, tp: { mult: [2.5, 5.0], period: [14, 20] } },
  { key: 'recommended',  label: 'Recomendado',            icon: '⭐', desc: 'Alineado al default SQX: ATR 14-21, R:R ≈ 2.3.', sl: { mult: [1.5, 2.5], period: [14, 21] }, tp: { mult: [3.0, 6.0], period: [14, 21] } },
  { key: 'high',         label: 'Alto',                   icon: '📈', desc: 'Stops amplios para swing/position.', sl: { mult: [2.0, 3.5], period: [14, 28] }, tp: { mult: [4.0, 8.0], period: [14, 28] } },
  { key: 'conservative', label: 'Conservador',            icon: '🛡', desc: 'Máxima cobertura: menos stop-outs, más pérdida por trade.', sl: { mult: [2.5, 4.0], period: [14, 35] }, tp: { mult: [5.0, 10.0], period: [14, 35] } },
  { key: 'ultra_wide',   label: 'Ultra-amplio',           icon: '🐢', desc: 'Rango máximo SQX (ATR hasta 5×, periodo hasta 50).', sl: { mult: [3.0, 5.0], period: [14, 50] }, tp: { mult: [6.0, 12.0], period: [14, 50] } },
];

// Defaults que SQX trae en config.xml para los bloques de SL/TP (referencia).
export const SLTP_SQX_DEFAULTS = {
  fixedPips: { min: 5, max: 500, step: 5 },
  atrMult:   { min: 1, max: 5, step: 0.1 },
  atrPeriod: { min: 14, max: 50, step: 5 },
  blocks: ['Stop/Limit Price Ranges.FixedPips', 'StopLoss.StopLoss', 'ProfitTarget.ProfitTarget'],
};

function sltpNiceStep(v) {
  if (v <= 1) return 0.25;
  if (v <= 5) return 0.5;
  if (v <= 20) return 1;
  if (v <= 100) return 5;
  if (v <= 500) return 10;
  if (v <= 2000) return 25;
  return 50;
}
function sltpRound(v, step) { return Math.max(0, Math.round(v / step) * step); }
function sltpRoundPct(v) { return parseFloat(Math.max(0.01, Math.round(v * 100) / 100).toFixed(2)); }

// ── Real ATR (Wilder) + fetch helpers ──────────────────────────────────────
// computeWilderAtr: ATR de Wilder sobre barras {o,h,l,c}. Devuelve 0 si faltan
// barras. period por defecto 14 (default SQX).
export function computeWilderAtr(bars, period = 14) {
  if (!bars || bars.length < period + 1) return 0;
  let prevClose = bars[0].c;
  const trs = [];
  for (let i = 1; i < bars.length; i++) {
    const b = bars[i];
    const tr = Math.max(b.h - b.l, Math.abs(b.h - prevClose), Math.abs(b.l - prevClose));
    trs.push(tr);
    prevClose = b.c;
  }
  let atr = trs.slice(0, period).reduce((a, b) => a + b, 0) / period;
  for (let i = period; i < trs.length; i++) atr = (atr * (period - 1) + trs[i]) / period;
  return atr;
}

// resampleBars: agrupa barras finas en barras más gruesas (o=primero, h=max,
// l=min, c=último). factor = tfMins_objetivo / mins_barra. Devuelve las mismas
// barras si factor <= 1.
export function resampleBars(bars, factor) {
  if (factor <= 1 || !bars || !bars.length) return bars;
  const out = [];
  for (let i = 0; i < bars.length; i += factor) {
    const slice = bars.slice(i, i + factor);
    if (!slice.length) continue;
    out.push({
      o: slice[0].o,
      h: Math.max(...slice.map(b => b.h)),
      l: Math.min(...slice.map(b => b.l)),
      c: slice[slice.length - 1].c,
    });
  }
  return out;
}

// sltpIntervalFor: mapea un timeframe (min) al intervalo+range de Yahoo y al
// factor de resample (si Yahoo no tiene el timeframe directo, p.ej. H4).
export function sltpIntervalFor(tfMins) {
  const m = Math.max(1, tfMins);
  if (m <= 1)    return { interval: '1m',  range: '7d' };
  if (m <= 5)    return { interval: '5m',  range: '60d' };
  if (m <= 15)   return { interval: '15m', range: '60d' };
  if (m <= 30)   return { interval: '30m', range: '60d' };
  if (m <= 60)    return { interval: '60m', range: '730d' };
  if (m <= 240)   return { interval: '60m', range: '730d', resample: Math.round(m / 60) }; // H2/H4
  if (m <= 1440)  return { interval: '1d', range: '5y' };                                  // D1
  return { interval: '1wk', range: '10y' };                                                // W1+
}

// ATR ≈ 1.6 × σ_bar. σ_bar = σ_diaria × √(tfMins / 1440).
// De ahí: atrPct (fracción del precio), atrPrice y atrPips (precio / pip).
// Si opts.atr > 0 (ATR real de Wilder en unidades de precio), se prefiere
// ese valor sobre la estimación; _meta.atrSource lo refleja.
export function computeSltpRanges(tfMins, assetType, dailyVol = 0, strategyMult = 1.0, opts = {}) {
  const sym      = opts.sym || '';
  const price    = opts.lastPrice > 0 ? opts.lastPrice : REF_PRICE[assetType] || 100;
  const useRefPrice = !(opts.lastPrice > 0);
  const pip      = pipSizeFor(sym, assetType);
  const unit     = (assetType === 'forex_major' || assetType === 'forex_minor') ? 'pips' : 'points';
  const sigma    = dailyVol > 0 ? dailyVol : BASE_VOL[assetType] || 0.01;
  const realAtr  = opts.atr > 0 ? opts.atr : 0;
  const atrPeriod = opts.atrPeriod || 14;
  const atrPct   = realAtr > 0 ? realAtr / price : sigma * Math.sqrt(Math.max(1, tfMins) / 1440) * 1.6;
  const atrPrice = atrPct * price;
  const atrPips  = atrPrice / pip;
  const effMult  = tfMult(tfMins) * strategyMult;
  const pipsStep = sltpNiceStep(atrPips);

  const build = (mult) => {
    const fixed = {
      min: sltpRound(atrPips * mult[0], pipsStep),
      max: sltpRound(atrPips * mult[1], pipsStep),
      step: pipsStep,
    };
    if (fixed.max <= fixed.min) fixed.max = fixed.min + fixed.step;
    const pct = {
      min: sltpRoundPct(atrPct * mult[0] * 100),
      max: sltpRoundPct(atrPct * mult[1] * 100),
      step: 0.01,
    };
    if (pct.max <= pct.min) pct.max = sltpRoundPct(pct.min + 0.01);
    return { fixed, pct, mult: { min: mult[0], max: mult[1], step: 0.1 } };
  };

  const profiles = {};
  for (const p of SLTP_PROFILES) {
    const sl = build(p.sl.mult);
    const tp = build(p.tp.mult);
    const rr = ((tp.mult.min + tp.mult.max) / 2) / ((sl.mult.min + sl.mult.max) / 2);
    profiles[p.key] = {
      key: p.key, label: p.label, icon: p.icon, desc: p.desc,
      rr: parseFloat(rr.toFixed(2)),
      sl: { ...sl, period: { min: p.sl.period[0], max: p.sl.period[1], step: 1 } },
      tp: { ...tp, period: { min: p.tp.period[0], max: p.tp.period[1], step: 1 } },
    };
  }

  return {
    _meta: {
      sym, assetType, tfMins, strategyMult, effMult,
      sigma: parseFloat(sigma.toFixed(6)),
      price, useRefPrice, pip, unit,
      atrPct: parseFloat(atrPct.toFixed(6)),
      atrPips: parseFloat(atrPips.toFixed(4)),
      atrSource: realAtr > 0 ? 'real' : 'estimate',
      atrPeriod,
    },
    profiles,
  };
}

// ── SL/TP auto-recommendation ──────────────────────────────────────────────
// Orden de perfiles de stop más ajustado a más amplio (usado para subir/bajar
// un escalón según régimen de volatilidad).
export const SLTP_PROFILE_ORDER = [
  'ultra_tight', 'aggressive', 'tight', 'medium',
  'recommended', 'high', 'conservative', 'ultra_wide',
];

// Base por modo de estrategia (strategyKey de STRATEGY_MODES).
const SLTP_STRAT_BASE = {
  scalping: 'tight',
  day: 'recommended',
  swing: 'high',
  position: 'conservative',
};

// recommendSltpProfile: elige el perfil sugerido según el modo de estrategia
// y el régimen de volatilidad ('low' | 'normal' | 'high' | null).
// Vol alta → un escalón más amplio; vol baja → un escalón más ajustado.
export function recommendSltpProfile(strategyKey, regime) {
  const base = SLTP_STRAT_BASE[strategyKey] || 'recommended';
  let idx = SLTP_PROFILE_ORDER.indexOf(base);
  if (regime === 'high') idx = Math.min(SLTP_PROFILE_ORDER.length - 1, idx + 1);
  else if (regime === 'low') idx = Math.max(0, idx - 1);
  return SLTP_PROFILE_ORDER[idx];
}
