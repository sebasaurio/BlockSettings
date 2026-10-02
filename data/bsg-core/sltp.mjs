// data/bsg-core/sltp.mjs — Rangos de referencia SL/TP (Stop Loss / Take Profit).
// Parte del split de bsg-core.mjs (Fase refactor).
//
// Genera rangos de referencia para los bloques de gestión de posición de SQX
// (StopLoss.StopLoss, ProfitTarget.ProfitTarget y sus variantes FixedValue,
// PctValue y ATRBasedValue). NO parchea el .sqb: es un panel de referencia
// que deriva los rangos de la volatilidad real del símbolo (1 ATR ≈ X).
//
// F5 (afinación): pip/tick por símbolo real, volatilidad escalada por sesión
// de trading, periodos ATR adaptativos al timeframe, variantes por régimen
// de volatilidad y análisis de block settings SQX (parse + interpretación).

import { pipSizeFor } from './symbols.mjs';
import { tfMult, BASE_VOL } from './ranges.mjs';
import { computeMarketMetrics, buildDynamicProfiles, applyRrToSl, computeMarketDerivedRanges, computeEmpiricalBounds, PERCENTILE_SPECS, detectMarketTags, computeTrailingRanges } from './market.mjs';

// Precio de referencia por tipo de activo, usado solo si Yahoo no reporta
// precio (offline / cache vieja).
export const REF_PRICE = { forex_major: 1.1, forex_minor: 100, index: 20000, crypto: 60000, commodity: 2500, stock: 200 };

// ── Pip/tick por símbolo (convención de broker) ────────────────────────────
// Fuente de verdad para instrumentos con convención NO derivable del tipo de
// activo. La UI puede overridear por ticker (localStorage bsg.customPips.v1).
export const PIP_SIZES = {
  // Metales / energías CFD
  XAUUSD: 0.01, GOLD: 0.01,
  XAGUSD: 0.001, SILVER: 0.001,
  XTIUSD: 0.01, OIL: 0.01, WTI: 0.01, USOIL: 0.01,
  XBRUSD: 0.01, BRENT: 0.01, UKOIL: 0.01,
  NATGAS: 0.001, NG: 0.001,
  XPDUSD: 0.01, PALLADIUM: 0.01,
  XPTUSD: 0.01, PLATINUM: 0.01,
  XCUUSD: 0.001, COPPER: 0.001,
  // Futuros (tick estándar del contrato)
  CL: 0.01, MCL: 0.01,
  GC: 0.1, MGC: 0.1,
  SI: 0.005,
  HG: 0.0005,
  PL: 0.1, PA: 0.1,
  ZB: 0.03125, ZN: 0.015625,
  ZC: 0.25, ZW: 0.25, ZS: 0.25,
  LE: 0.025, GF: 0.025,
  // Futuros de índice (tick del contrato)
  ES: 0.25, MES: 0.25, NQ: 0.25, MNQ: 0.25, YM: 1, RTY: 0.1,
  // Currency futures: 1 pip = 0.0001 (JPY: 0.01)
  '6B': 0.0001, '6E': 0.0001, '6J': 0.01, '6A': 0.0001, '6C': 0.0001,
  '6S': 0.0001, '6M': 0.0001, '6N': 0.0001,
};

// Sesión de trading en minutos por tipo de activo (para escalar σ intraday).
// Equities/índices 390 (6.5h), commodities ~23h (1380), forex/crypto 24h.
export const SLTP_SESSION_MIN = { stock: 390, index: 390, forex_major: 1440, forex_minor: 1440, crypto: 1440, commodity: 1380 };

// pipSizeFor extendido: override por ticker > tabla PIP_SIZES > convención base.
export function sltpPipSize(sym, assetType, overrides = null) {
  const s = String(sym || '').toUpperCase().trim().replace(/[_\-].*$/, '');
  if (overrides && overrides[s]) return overrides[s];
  if (PIP_SIZES[s]) return PIP_SIZES[s];
  return pipSizeFor(s, assetType);
}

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

export const SLTP_OBJECTIVE_PROFILES = [
  { key: 'high_winrate', label: 'Alta Tasa de Acierto', icon: '🎯', desc: 'SL ≈ TP (R:R ~1:1), optimizado para win rate >55%.', sl: { mult: [0.8, 1.5], period: [10, 18] }, tp: { mult: [0.8, 1.5], period: [10, 18] } },
  { key: 'max_payoff',   label: 'Máximo Payoff',        icon: '💰', desc: 'SL moderado, TP máximo: deja correr ganadores.',    sl: { mult: [1.0, 1.8], period: [12, 20] }, tp: { mult: [3.5, 7.0], period: [12, 20] } },
  { key: 'breakeven_focused', label: 'Foco en BE',       icon: '🔄', desc: 'SL tight + BE trigger bajo, luego deja correr TP.',  sl: { mult: [0.7, 1.2], period: [10, 16] }, tp: { mult: [2.5, 5.0], period: [10, 16] } },
  { key: 'low_drawdown',      label: 'Bajo Drawdown',     icon: '📉', desc: 'SL ajustado para minimizar drawdown del equity.',   sl: { mult: [0.5, 1.0], period: [8, 14] },  tp: { mult: [1.2, 2.5], period: [8, 14] } },
  { key: 'news_safe',         label: 'Resistente a News', icon: '📰', desc: 'SL amplio para resistir spikes de noticias.',       sl: { mult: [2.0, 3.5], period: [14, 28] }, tp: { mult: [3.0, 6.0], period: [14, 28] } },
];

// @deprecated — Los rangos ahora se derivan del mercado (MFE/MAE). Esta
// constante se mantiene para compatibilidad de tests/UI existentes pero
// NO debe usarse como referencia para cálculos nuevos.
export const SLTP_SQX_DEFAULTS = {
  fixedPips: { min: 5, max: 500, step: 5 },
  atrMult:   { min: 1, max: 5, step: 0.1 },
  atrPeriod: { min: 14, max: 50, step: 5 },
  blocks: ['Stop/Limit Price Ranges.FixedPips', 'StopLoss.StopLoss', 'ProfitTarget.ProfitTarget'],
};

// ── Selector de R:R (TP = SL × rr) ──────────────────────────────────────────
export const SLTP_RR_OPTIONS = [
  { key: '1.5', value: 1.5, label: '1 : 1.5', desc: 'Alta tasa de acierto, TP cercano (scalping).' },
  { key: '2.0', value: 2.0, label: '1 : 2',   desc: 'Clásico day trading.' },
  { key: '2.5', value: 2.5, label: '1 : 2.5', desc: 'Default SQX / recommended.' },
  { key: '3.0', value: 3.0, label: '1 : 3',   desc: 'Swing, menos hits, más payoff.' },
  { key: '4.0', value: 4.0, label: '1 : 4',   desc: 'Agresivo, TP lejano.' },
];
// R:R por defecto según el modo de estrategia (si el usuario no eligió a mano).
export const SLTP_RR_DEFAULT = { scalping: 1.5, day: 2.0, swing: 2.5, position: 3.0 };

// Escala del ancho del SL según el timeframe (M15 = ancla 1.0).
export function tfScale(tfMins) {
  const m = Math.max(1, tfMins || 15);
  if (m <= 1)   return 0.70;
  if (m <= 5)   return 0.85;
  if (m <= 15)  return 1.00;
  if (m <= 30)  return 1.15;
  if (m <= 60)  return 1.35;
  if (m <= 240) return 1.55;
  return 1.75;
}
// Escala del ancho del SL según el modo de estrategia.
export const STRATEGY_SCALE = { scalping: 0.75, day: 1.00, swing: 1.25, position: 1.50 };
export const SLTP_STRATEGY_SCALE = STRATEGY_SCALE;

// ── Spread guard: viabilidad del SL respecto al spread ────────────────────
// Verifica que el SL no sea tan tight que el spread consuma un % excesivo.
// spreadPips = spread del símbolo en pips; slPips = SL medio del perfil en pips.
export function spreadGuard(slPips, spreadPips) {
  if (!(spreadPips > 0) || !(slPips > 0)) return { viable: true, warning: false, blocked: false, ratio: 0, minViableSl: 0 };
  const ratio = parseFloat((spreadPips / slPips).toFixed(3));
  return {
    viable: ratio < 0.20,
    warning: ratio >= 0.15 && ratio < 0.30,
    blocked: ratio >= 0.30,
    ratio,
    minViableSl: parseFloat((spreadPips * 5).toFixed(2)),
  };
}

function sltpNiceStep(v) {
  if (v <= 1) return 0.25;
  if (v <= 5) return 0.5;
  if (v <= 20) return 1;
  if (v <= 100) return 5;
  if (v <= 500) return 10;
  if (v <= 2000) return 25;
  return 50;
}
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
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

// ATR ≈ 1.6 × σ_bar. σ_bar = σ_diaria × √(tfMins / session) con session = minutos
// de sesión de trading del activo (390 acciones/índices, 1380 commodities,
// 1440 forex/crypto) — la volatilidad intraday se concentra en la sesión.
// De ahí: atrPct (fracción del precio), atrPrice y atrPips (precio / pip).
// Si opts.atr > 0 (ATR real de Wilder en unidades de precio), se prefiere
// ese valor sobre la estimación; _meta.atrSource lo refleja ('intraday',
// 'daily' o 'estimate').
export function computeSltpRanges(tfMins, assetType, dailyVol = 0, strategyMult = 1.0, opts = {}) {
  const sym         = opts.sym || '';
  const price       = opts.lastPrice > 0 ? opts.lastPrice : REF_PRICE[assetType] || 100;
  const useRefPrice = !(opts.lastPrice > 0);
  const pipOverride = opts.pipOverride || null;
  // pipOverride: número > 0 (valor directo) o mapa { SYM: valor }.
  const pip         = typeof pipOverride === 'number' && pipOverride > 0
    ? pipOverride
    : sltpPipSize(sym, assetType, typeof pipOverride === 'object' && pipOverride ? pipOverride : null);
  const unit        = (assetType === 'forex_major' || assetType === 'forex_minor') ? 'pips' : 'points';
  const sigma       = dailyVol > 0 ? dailyVol : BASE_VOL[assetType] || 0.01;
  const realAtr     = opts.atr > 0 ? opts.atr : 0;
  const atrPeriod   = opts.atrPeriod || 14;
  const session     = opts.sessionMin || SLTP_SESSION_MIN[assetType] || 1440;
  const tfM         = Math.max(1, tfMins);
  const atrPct      = realAtr > 0 ? realAtr / price : sigma * Math.sqrt(tfM / session) * 1.6;
  const atrPrice    = atrPct * price;
  const atrPips     = atrPrice / pip;
  const effMult     = tfMult(tfMins) * strategyMult;
  const pipsStep    = sltpNiceStep(atrPips);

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

  // R:R seleccionado (opts.rr) o el default del modo de estrategia.
  const rr = opts.rr > 0 ? opts.rr : (SLTP_RR_DEFAULT[opts.strategyKey] || 2.0);

  // Análisis de mercado de las barras del TF de trading (opts.bars): ADX, vol,
  // squeeze, swing y MFE/MAE sobre el horizonte de salida. null → fallback.
  const exitBarsRng = computeExitAfterBarsRange(tfMins);
  const horizon = Math.max(4, Math.round((exitBarsRng.min + exitBarsRng.max) / 2));
  const metrics = Array.isArray(opts.bars) && opts.bars.length >= 60
    ? computeMarketMetrics(opts.bars, realAtr > 0 ? realAtr : atrPrice, { horizon, direction: opts.direction || 'long' })
    : null;

  // ── Excursiones expandidas para rangos market-driven ──────────────────
  const exc = metrics && metrics.excursions ? metrics.excursions : null;
  const empBounds = exc ? computeEmpiricalBounds(exc) : null;

  // Escala del ancho del SL: tightness base (M15/day) × TF × estrategia × vol.
  const ts = tfScale(tfMins);
  const sts = STRATEGY_SCALE[opts.strategyKey] || 1.0;
  let volS = 1.0;
  if (metrics && metrics.hasData) {
    if (metrics.squeeze) volS *= 1.15;
    if (metrics.volPct != null) {
      if (metrics.volPct > 0.75) volS *= 1.1;
      else if (metrics.volPct < 0.25) volS *= 0.9;
    }
  }
  const marketMult = ts * sts * volS;

  // Periodo ATR adaptativo al timeframe (ancla M15): clamp al rango SQX
  // (6-50 barras; floor 6 — periodos menores encogen el stop con un par de
  // barras tranquilas).
  const tfm = tfMult(tfMins);
  const scalePeriod = ([lo, hi]) => {
    const min = Math.min(50, Math.max(6, Math.round(lo * tfm)));
    const max = Math.min(50, Math.max(min + 1, Math.round(hi * tfm)));
    return { min, max, step: 1 };
  };

  // Ancla del SL al ruido real (MAE p30-p50) si hay historial: no meter el
  // stop dentro del ruido (floor) ni dispararlo (cap).
  const anchorSl = (sl) => {
    if (!(metrics && metrics.maeP50 != null)) return sl;
    const lo = Math.max(sl[0], metrics.maeP30 * 0.9);
    const hi = Math.min(sl[1], metrics.maeP50 * 1.8);
    let out = [lo, hi];
    if (out[1] <= out[0]) out[1] = out[0] * 1.25;
    return [clamp(parseFloat(out[0].toFixed(2)), 0.3, 4.5), clamp(parseFloat(out[1].toFixed(2)), 0.3, 4.5)];
  };

  const profiles = {};
  for (const p of SLTP_PROFILES) {
    // Market-derived: usar percentiles MFE/MAE si hay datos
    const spec = PERCENTILE_SPECS ? PERCENTILE_SPECS[p.key] : null;
    const mdr = (exc && spec && typeof computeMarketDerivedRanges === 'function') ? computeMarketDerivedRanges(exc, spec, rr, {
      bounds: empBounds,
      minRr: 1.0,
    }) : null;

    let sl, adj;
    if (mdr) {
      // Market-driven: SL/TP vienen de la distribución empírica
      sl = mdr.sl;
      adj = { sl: mdr.sl, tp: mdr.tp };
    } else {
      // Fallback: multiplicadores estáticos + marketMult (comportamiento original)
      const slRaw = [p.sl.mult[0] * marketMult, p.sl.mult[1] * marketMult];
      sl = anchorSl(slRaw);
      adj = applyRrToSl(sl, rr, metrics, {});
    }
    const slProf = build(adj.sl);
    const tpProf = build(adj.tp);
    const effRr = ((adj.tp[0] + adj.tp[1]) / 2) / ((adj.sl[0] + adj.sl[1]) / 2);
    profiles[p.key] = {
      key: p.key, label: p.label, icon: p.icon, desc: p.desc,
      rr: parseFloat(effRr.toFixed(2)),
      rangeSource: mdr ? 'market' : 'estimate',  // NEW: indicates source
      sl: { ...slProf, period: scalePeriod(p.sl.period), periodBase: { min: p.sl.period[0], max: p.sl.period[1], step: 1 } },
      tp: { ...tpProf, period: scalePeriod(p.tp.period), periodBase: { min: p.tp.period[0], max: p.tp.period[1], step: 1 } },
    };
  }

  // Perfiles de objetivo (high_winrate, max_payoff)
  const OBJ_RR = { high_winrate: 1.0, max_payoff: null, breakeven_focused: null, low_drawdown: null, news_safe: null };
  const OBJ_MIN_RR = { high_winrate: 0.8, max_payoff: 1.5, breakeven_focused: 1.5, low_drawdown: 1.0, news_safe: 1.0 };
  for (const p of SLTP_OBJECTIVE_PROFILES) {
    const spec = PERCENTILE_SPECS ? PERCENTILE_SPECS[p.key] : null;
    const objRr = OBJ_RR[p.key] != null ? OBJ_RR[p.key] : (rr > 3 ? rr : rr || 2.0);
    const mdr = (exc && spec && typeof computeMarketDerivedRanges === 'function') ? computeMarketDerivedRanges(exc, spec, objRr, {
      bounds: empBounds,
      minRr: OBJ_MIN_RR[p.key] || 1.0,
    }) : null;

    let adj;
    if (mdr) {
      adj = { sl: mdr.sl, tp: mdr.tp };
    } else {
      const slRaw = [p.sl.mult[0] * marketMult, p.sl.mult[1] * marketMult];
      const sl = anchorSl(slRaw);
      adj = applyRrToSl(sl, objRr, metrics, {});
    }
    const slProf = build(adj.sl);
    const tpProf = build(adj.tp);
    const effRr = ((adj.tp[0] + adj.tp[1]) / 2) / ((adj.sl[0] + adj.sl[1]) / 2);
    profiles[p.key] = {
      key: p.key, label: p.label, icon: p.icon, desc: p.desc,
      rr: parseFloat(effRr.toFixed(2)),
      rangeSource: mdr ? 'market' : 'estimate',
      sl: { ...slProf, period: scalePeriod(p.sl.period), periodBase: { min: p.sl.period[0], max: p.sl.period[1], step: 1 } },
      tp: { ...tpProf, period: scalePeriod(p.tp.period), periodBase: { min: p.tp.period[0], max: p.tp.period[1], step: 1 } },
    };
  }

  // Perfiles dinámicos (Adaptativo/Estructura): SL del mercado + TP = SL × rr.
  const clampPeriod = ([lo, hi]) => ({
    min: Math.min(50, Math.max(2, Math.round(lo))),
    max: Math.min(50, Math.max(3, Math.round(hi))),
    step: 1,
  });
  for (const def of buildDynamicProfiles(metrics, tfMins, opts.strategyKey, rr)) {
    const slProf = build(def.sl.mult);
    const tpProf = build(def.tp.mult);
    const effRr = ((def.tp.mult[0] + def.tp.mult[1]) / 2) / ((def.sl.mult[0] + def.sl.mult[1]) / 2);
    profiles[def.key] = {
      key: def.key, label: def.label, icon: def.icon, desc: def.desc,
      rr: parseFloat(effRr.toFixed(2)),
      sl: { ...slProf, period: clampPeriod(def.sl.period), periodBase: { min: def.sl.period[0], max: def.sl.period[1], step: 1 } },
      tp: { ...tpProf, period: clampPeriod(def.tp.period), periodBase: { min: def.tp.period[0], max: def.tp.period[1], step: 1 } },
    };
  }

  // Variantes por régimen de volatilidad (perfil sugerido): siempre la escalera
  // de tightness (estrategia + régimen), nunca fuerza 'adaptive'.
  const suggestion = {};
  if (opts.strategyKey) {
    for (const regime of ['low', 'normal', 'high']) {
      suggestion[regime] = recommendSltpProfile(opts.strategyKey, regime);
    }
  }

  // Tags de mercado auto-detectados
  const marketTags = (typeof detectMarketTags === 'function' && metrics)
    ? detectMarketTags(metrics) : [];

  // Rangos de trailing stop sugeridos
  const trailing = (typeof computeTrailingRanges === 'function')
    ? computeTrailingRanges(exc, atrPrice, pip) : null;

  return {
    _meta: {
      direction: opts.direction || 'long',
      rangeSource: exc ? 'market' : 'estimate',
      spread: {
        pips: atrPips > 0 ? parseFloat((opts.spreadPips || 0).toFixed(2)) : 0,
        guard: spreadGuard(atrPips * 1.5, opts.spreadPips || 0),  // SL mid ≈ 1.5×ATR
      },
      sym, assetType, tfMins, strategyMult, effMult, rr,
      sigma: parseFloat(sigma.toFixed(6)),
      price, useRefPrice, pip, unit, session,
      pipOverride: Boolean(pipOverride),
      atrPct: parseFloat(atrPct.toFixed(6)),
      atrPips: parseFloat(atrPips.toFixed(4)),
      atrSource: realAtr > 0 ? (opts.atrSource || 'real') : 'estimate',
      atrPeriod,
      metrics: metrics ? {
        bars: metrics.bars,
        adx: metrics.adx != null ? parseFloat(metrics.adx.toFixed(1)) : null,
        trendDir: metrics.trend ? metrics.trend.dir : null,
        bbPct: metrics.bbPct != null ? parseFloat(metrics.bbPct.toFixed(2)) : null,
        volPct: metrics.volPct != null ? parseFloat(metrics.volPct.toFixed(2)) : null,
        volChange: metrics.volChange != null ? parseFloat(metrics.volChange.toFixed(2)) : null,
        swingAtr: metrics.swingAtr != null ? parseFloat(metrics.swingAtr.toFixed(2)) : null,
        mfeP65: metrics.mfeP65 != null ? parseFloat(metrics.mfeP65.toFixed(2)) : null,
        mfeSamples: metrics.mfeSamples || 0,
        squeeze: metrics.squeeze,
      } : null,
    },
    profiles,
    suggestion,
    marketTags,
    trailing,
  };
}

// ── SL/TP auto-recommendation ──────────────────────────────────────────────
// Orden de perfiles de stop más ajustado a más amplio (usado para subir/bajar
// un escalón según régimen de volatilidad).
export const SLTP_PROFILE_ORDER = [
  'ultra_tight', 'aggressive', 'tight', 'medium',
  'recommended', 'high', 'conservative', 'ultra_wide',
];
export const SLTP_ALL_PROFILE_KEYS = [
  ...SLTP_PROFILE_ORDER, 'high_winrate', 'max_payoff', 'breakeven_focused', 'low_drawdown', 'news_safe', 'adaptive', 'structure',
];

// Base por modo de estrategia (strategyKey de STRATEGY_MODES).
const SLTP_STRAT_BASE = {
  scalping: 'tight',
  day: 'recommended',
  swing: 'high',
  position: 'conservative',
};

// recommendSltpProfile: elige el perfil de tightness sugerido según el modo de
// estrategia y el régimen de volatilidad ('low' | 'normal' | 'high' | null).
// Vol alta → un escalón más amplio; vol baja → un escalón más ajustado.
export function recommendSltpProfile(strategyKey, regime, opts = {}) {
  const base = SLTP_STRAT_BASE[strategyKey] || 'recommended';
  let idx = SLTP_PROFILE_ORDER.indexOf(base);
  if (regime === 'high') idx = Math.min(SLTP_PROFILE_ORDER.length - 1, idx + 1);
  else if (regime === 'low') idx = Math.max(0, idx - 1);
  return SLTP_PROFILE_ORDER[idx];
}

// ── Análisis de block settings SQX (F5: no patchea, solo interpreta) ──────
// parseSltpBlockValues() extrae los parámetros SL/TP reales de un config.xml
// (template o calibrado) con scoping por <Value> — el <Param key="#Value#">
// aparece en varios sub-valores (FixedValue=pips, ATRBasedValue=×ATR) y cada
// uno se interpreta distinto.
// analyzeSltpFromBlocks() los convierte a pips/ATR/% usando el meta del
// símbolo activo y los compara contra el perfil sugerido.

export const SLTP_SENTINELS = new Set([
  '-1000001','-1000002','-1000003','-1000004','-1000005','-1000006','-1000007','-1000008',
  '-1000009','-1000010','-1000011','-1000012','-1000013','-1000014','-1000015','-1000016',
]);

const numOrNull = (v) => {
  if (v == null || v === '' || v === 'undefined' || v === 'null') return null;
  const n = parseFloat(v);
  return Number.isFinite(n) ? n : null;
};

const pickAttr = (tag, name) => (tag.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1];

// Rango sugerido de "Exit after bars" (time exit) por timeframe: el template
// SQX trae 5-20; en TFs altos pocas barras bastan, en TFs bajos se permite más.
export function computeExitAfterBarsRange(tfMins) {
  const tfm = tfMult(tfMins);
  const lo = Math.min(15, Math.max(2, Math.round(5 / tfm)));
  const hi = Math.min(30, Math.max(lo + 1, Math.round(20 / tfm)));
  return { min: lo, max: hi, step: 1 };
}

// Sugerencia "Move SL to BE add pips" (referencia; SQX no expone rangos).
export function suggestSl2bePips(atrPips) {
  const lo = sltpRound(atrPips * 0.25, 1);
  const hi = Math.max(lo + 1, sltpRound(atrPips * 0.5, 1));
  return { min: lo, max: hi, step: 1 };
}

export function parseSltpBlockValues(xmlString) {
  const out = {};
  const blockRe = /<Block\b[^>]*\bkey="(StopLoss\.StopLoss|ProfitTarget\.ProfitTarget|TrailingStop\.TrailingStop|TrailingStop\.TrailingActivation)"[^>]*>([\s\S]*?)<\/Block>/g;
  let m;
  while ((m = blockRe.exec(xmlString))) {
    const blockKey = m[1];
    const values = {};
    const valueRe = /<Value\b[^>]*\bkey="(SQ\.Formulas\.[^"]*)"[^>]*>([\s\S]*?)<\/Value>/g;
    let v;
    while ((v = valueRe.exec(m[2]))) {
      const params = {};
      const paramRe = /<Param\b[^>]*\bkey="([^"]*)"[^>]*\/>/g;
      let p;
      while ((p = paramRe.exec(v[2]))) {
        const tag = p[0];
        const rawMin = pickAttr(tag, 'minValue');
        const rawMax = pickAttr(tag, 'maxValue');
        params[p[1]] = {
          min: numOrNull(rawMin),
          max: numOrNull(rawMax),
          step: numOrNull(pickAttr(tag, 'step')),
          sentinel: SLTP_SENTINELS.has(rawMin) || SLTP_SENTINELS.has(rawMax),
        };
      }
      values[v[1]] = params;
    }
    out[blockKey] = values;
  }
  // Order blocks: #ExitAfterBars.ExitAfterBars#
  const orderRe = /<Block\b[^>]*\bkey="(EnterAtMarket|EnterAtLimit|EnterAtStop|EnterReverseAtMarket)"[^>]*>([\s\S]*?)<\/Block>/g;
  while ((m = orderRe.exec(xmlString))) {
    const blockKey = m[1];
    const p = /<Param\b[^>]*\bkey="#ExitAfterBars\.ExitAfterBars#"[^>]*\/>/g.exec(m[2]);
    if (p) {
      const tag = p[0];
      const rawMin = pickAttr(tag, 'minValue');
      const rawMax = pickAttr(tag, 'maxValue');
      out[blockKey] = {
        '#ExitAfterBars.ExitAfterBars#': {
          min: numOrNull(rawMin), max: numOrNull(rawMax),
          step: numOrNull(pickAttr(tag, 'step')),
          sentinel: SLTP_SENTINELS.has(rawMin) || SLTP_SENTINELS.has(rawMax),
        },
      };
    }
  }
  return out;
}

// Interpreta un rango de block setting según su semántica y devuelve la fila
// de análisis. meta = _meta de computeSltpRanges; profile = perfiles[key].
export function analyzeSltpFromBlocks(blockValues, meta, profile) {
  const rows = [];
  const flags = [];
  const atrPips = meta && meta.atrPips > 0 ? meta.atrPips : 0;
  const price = meta && meta.price > 0 ? meta.price : 1;
  const pip = meta && meta.pip > 0 ? meta.pip : 1;

  const toUnits = (value, kind) => {
    // kind: 'pips' | 'atrMult' | 'bars'
    if (kind === 'pips') return { pips: value, atrMult: atrPips ? value / atrPips : null, pct: (value * pip / price) * 100 };
    if (kind === 'atrMult') return { pips: atrPips ? value * atrPips : null, atrMult: value, pct: atrPips ? (value * atrPips * pip / price) * 100 : null };
    return { pips: null, atrMult: null, pct: null, bars: value };
  };

  const fmt2 = (v) => (v == null ? null : parseFloat(v.toFixed(2)));

  const push = (group, block, valueKey, param, kind, range, suggested, note) => {
    if (!range) return;
    const actual = { min: range.min, max: range.max, step: range.step };
    const units = range.sentinel ? {} : {
      min: toUnits(range.min, kind), max: toUnits(range.max, kind),
    };
    let status = 'ok';
    if (range.sentinel) {
      status = 'unset';
    } else if (kind === 'atrMult' && group === 'SL' && (range.max > 3.5 || range.min < 0.4)) {
      status = 'warn';
    } else if (kind === 'pips' && group === 'SL' && atrPips && (range.max / atrPips > 3.5)) {
      status = 'warn';
    } else if (kind === 'bars' && suggested && (range.min < suggested.min || range.max > suggested.max)) {
      status = 'warn';
    }
    if (status === 'warn') flags.push(note);
    rows.push({
      group, block, valueKey, param, kind,
      actual,
      actualUnits: {
        minPips: units.min ? fmt2(units.min.pips) : null,
        maxPips: units.max ? fmt2(units.max.pips) : null,
        minAtr: units.min ? fmt2(units.min.atrMult) : null,
        maxAtr: units.max ? fmt2(units.max.atrMult) : null,
        minPct: units.min ? fmt2(units.min.pct) : null,
        maxPct: units.max ? fmt2(units.max.pct) : null,
      },
      suggested: suggested ? { ...suggested } : null,
      status,
      note: status === 'warn' ? note : (range.sentinel ? 'Sin definir en el .sqb (sentinel SQX)' : ''),
    });
  };

  const slBlock = blockValues['StopLoss.StopLoss'] || {};
  const ptBlock = blockValues['ProfitTarget.ProfitTarget'] || {};
  const tsBlock = blockValues['TrailingStop.TrailingStop'] || {};
  const taBlock = blockValues['TrailingStop.TrailingActivation'] || {};
  const exitBars = blockValues['EnterAtMarket']?.['#ExitAfterBars.ExitAfterBars#']
    || blockValues['EnterAtLimit']?.['#ExitAfterBars.ExitAfterBars#']
    || blockValues['EnterAtStop']?.['#ExitAfterBars.ExitAfterBars#']
    || blockValues['EnterReverseAtMarket']?.['#ExitAfterBars.ExitAfterBars#'];
  const exitBarsSug = computeExitAfterBarsRange(meta ? meta.tfMins : 15);

  const slFixed = slBlock['SQ.Formulas.SLPT.FixedValue']?.['#Value#'];
  push('SL', 'StopLoss.StopLoss', 'FixedValue', '#Value#', 'pips', slFixed,
    profile ? profile.sl.fixed : null, 'Stop Loss (pips) muy amplio: > 3.5×ATR');

  const slAtrV = slBlock['SQ.Formulas.SLPT.ATRBasedValue']?.['#Value#'];
  push('SL', 'StopLoss.StopLoss', 'ATRBasedValue', '#Value#', 'atrMult', slAtrV,
    profile ? profile.sl.mult : null, 'Stop Loss ATR fuera de 0.4-3.5×ATR');

  const slAtrP = slBlock['SQ.Formulas.SLPT.ATRBasedValue']?.['#AtrPeriod#'];
  push('SL', 'StopLoss.StopLoss', 'ATRBasedValue', '#AtrPeriod#', 'bars', slAtrP,
    profile ? profile.sl.period : null, 'ATR period del SL fuera del rango sugerido');

  const ptFixed = ptBlock['SQ.Formulas.SLPT.FixedValue']?.['#Value#'];
  push('TP', 'ProfitTarget.ProfitTarget', 'FixedValue', '#Value#', 'pips', ptFixed,
    profile ? profile.tp.fixed : null, null);

  const ptAtrV = ptBlock['SQ.Formulas.SLPT.ATRBasedValue']?.['#Value#'];
  push('TP', 'ProfitTarget.ProfitTarget', 'ATRBasedValue', '#Value#', 'atrMult', ptAtrV,
    profile ? profile.tp.mult : null, null);

  const ptAtrP = ptBlock['SQ.Formulas.SLPT.ATRBasedValue']?.['#AtrPeriod#'];
  push('TP', 'ProfitTarget.ProfitTarget', 'ATRBasedValue', '#AtrPeriod#', 'bars', ptAtrP,
    profile ? profile.tp.period : null, 'ATR period del TP fuera del rango sugerido');

  const tsAtrV = tsBlock['SQ.Formulas.RangeLevel.ATRBasedValue']?.['#Value#'];
  push('Trailing', 'TrailingStop.TrailingStop', 'ATRBasedValue', '#Value#', 'atrMult', tsAtrV,
    null, null);

  const tsFixed = tsBlock['SQ.Formulas.RangeLevel.FixedValue']?.['#Value#'];
  push('Trailing', 'TrailingStop.TrailingStop', 'FixedValue', '#Value#', 'pips', tsFixed,
    null, null);

  const taAtrV = taBlock['SQ.Formulas.Range.ATRBasedValue']?.['#Value#'];
  push('Trailing', 'TrailingStop.TrailingActivation', 'ATRBasedValue', '#Value#', 'atrMult', taAtrV,
    null, null);

  const taFixed = taBlock['SQ.Formulas.Range.FixedValue']?.['#Value#'];
  push('Trailing', 'TrailingStop.TrailingActivation', 'FixedValue', '#Value#', 'pips', taFixed,
    null, null);

  push('Time', 'Order blocks', null, '#ExitAfterBars#', 'bars', exitBars,
    exitBarsSug, 'Exit after bars fuera del rango sugerido para este TF');

  // R:R global usando los mid-points disponibles (ATRBasedValue preferido,
  // FixedValue como fallback).
  const mid = (r) => (r && !r.sentinel && r.min != null && r.max != null ? (r.min + r.max) / 2 : null);
  const slMid = mid(slAtrV) != null ? { mult: mid(slAtrV) } : (mid(slFixed) != null && atrPips ? { pips: mid(slFixed) } : null);
  const tpMid = mid(ptAtrV) != null ? { mult: mid(ptAtrV) } : (mid(ptFixed) != null && atrPips ? { pips: mid(ptFixed) } : null);
  if (slMid && tpMid) {
    const slN = slMid.mult != null ? slMid.mult : slMid.pips / atrPips;
    const tpN = tpMid.mult != null ? tpMid.mult : tpMid.pips / atrPips;
    if (slN > 0) {
      const rr = parseFloat((tpN / slN).toFixed(2));
      rows.push({
        group: 'Resumen', block: 'R:R', valueKey: null, param: 'implied', kind: 'rr',
        actual: { min: rr, max: rr, step: null }, actualUnits: {},
        suggested: profile ? { min: profile.rr, max: profile.rr, step: null } : null,
        status: rr < 1.5 ? 'warn' : 'ok',
        note: rr < 1.5 ? 'R:R implícita < 1.5 — revisar SL/TP' : '',
      });
      if (rr < 1.5) flags.push('R:R implícita < 1.5 — revisar SL/TP');
    }
  }

  return { rows, flags };
}
