// bsg-core.mjs — Pure ESM core for the Block Settings Generator.
//
// This is the SINGLE SOURCE OF TRUTH for the patch pipeline.
// Importable from:
//   • api/calibrate.js        (Vercel Edge runtime)
//   • api/calibrate/preview.js (Vercel Edge runtime)
//   • tests/* (Node)
//   • index.html (as data/bsg-core.js, assigned to window.BSG_CORE)
//
// Re-exports the catalog constants from data/bsg-data.mjs and adds the pure
// functions (toYahooSym, classifySym, computeRanges, buildPatchList,
// applyPatchesToXml, …) plus the ZIP helpers needed to read/write .sqb
// archives in pure ESM using only Web Standard APIs (CompressionStream /
// DecompressionStream), so the same code runs in Node, browser, and Edge.
//
// PARITY NOTE: The functions in this file must match the copies in
// tests/lib_bsg.mjs and the <script> body of index.html. Run
// `tests/test_core_parity.mjs` after edits to detect drift.

// ── Catalog constants ─────────────────────────────────────────────────────
import {
  INDICATORS,
  KITS,
  SYMBOL_LIST,
  TF_OPTIONS,
  STRATEGY_MODES,
  TYPE_NAMES,
  IND_NAME,
} from './bsg-data.mjs';

export {
  INDICATORS,
  KITS,
  SYMBOL_LIST,
  TF_OPTIONS,
  STRATEGY_MODES,
  TYPE_NAMES,
  IND_NAME,
};

// ── Symbol / asset type classification ─────────────────────────────────────
// Hardcoded futures / index / commodity maps. Mirror of index.html @ 886
// and tests/lib_bsg.mjs @ 39.
export const FUTURES_MAP = {NQ:'NQ=F',ES:'ES=F',YM:'YM=F',RTY:'RTY=F',CL:'CL=F',GC:'GC=F',SI:'SI=F',NG:'NG=F',ZB:'ZB=F',ZN:'ZN=F',MNQ:'NQ=F',MES:'ES=F',MCL:'CL=F',MGC:'GC=F','6B':'6B=F','6E':'6E=F','6J':'6J=F','6A':'6A=F','6C':'6C=F','6S':'6S=F','6M':'6M=F','6N':'6N=F',HG:'HG=F',PL:'PL=F',PA:'PA=F',ZC:'ZC=F',ZW:'ZW=F',ZS:'ZS=F',LE:'LE=F',GF:'GF=F'};
export const INDEX_MAP   = {SPX500:'^GSPC',SP500:'^GSPC',US500:'^GSPC',NDX:'^NDX',US100:'^NDX',NAS100:'^NDX',DJI:'^DJI',US30:'^DJI',DAX:'^GDAXI',GER40:'^GDAXI',FTSE:'^FTSE',UK100:'^FTSE',CAC:'^FCHI',FRA40:'^FCHI',NIKKEI:'^N225',JPN225:'^N225',HSI:'^HSI',VIX:'^VIX',AUS200:'^AXJO',ASX:'^AXJO',ESP35:'^IBEX',IBEX:'^IBEX',HK50:'^HSI',EUSTX50:'^STOXX50E',STOXX:'^STOXX50E'};
export const COMM_MAP    = {XAUUSD:'GC=F',GOLD:'GC=F',XAGUSD:'SI=F',SILVER:'SI=F',XTIUSD:'CL=F',OIL:'CL=F',WTI:'CL=F',USOIL:'CL=F',XBRUSD:'BZ=F',BRENT:'BZ=F',UKOIL:'BZ=F',NATGAS:'NG=F',XPDUSD:'PA=F',PALLADIUM:'PA=F',XPTUSD:'PL=F',PLATINUM:'PL=F',XCUUSD:'HG=F',COPPER:'HG=F'};

export function toYahooSym(raw) {
  const b = raw.trim().toUpperCase().replace(/[_\-].*$/, '');
  if (FUTURES_MAP[b]) return FUTURES_MAP[b];
  if (INDEX_MAP[b])   return INDEX_MAP[b];
  if (COMM_MAP[b])    return COMM_MAP[b];
  if (/^(BTC|ETH|XRP|SOL|DOGE|BNB|ADA|MATIC)/.test(b)) {
    const ccy = b.replace(/(USD|EUR|USDT|BUSD)$/, '');
    return ccy !== b ? ccy + '-USD' : b + '-USD';
  }
  if (b.length === 6) return b + '=X';
  return b;
}

export function classifySym(raw, quoteType) {
  const b = raw.trim().toUpperCase().replace(/[_\-].*$/, '');
  if (FUTURES_MAP[b]) {
    if (['CL','NG','MCL','HG','PL','PA','GC','SI','ZC','ZW','ZS','LE','GF'].includes(b)) return 'commodity';
    if (['6B','6E','6J','6A','6C','6S','6M','6N'].includes(b)) return 'forex_minor';
    return 'index';
  }
  if (['EURUSD','GBPUSD','USDJPY','USDCHF','AUDUSD','USDCAD','NZDUSD'].includes(b)) return 'forex_major';
  if (COMM_MAP[b]) return 'commodity';
  if (INDEX_MAP[b]) return 'index';
  if (/^(BTC|ETH|XRP|SOL|DOGE|BNB|ADA|MATIC)/.test(b)) return 'crypto';
  if (quoteType === 'CRYPTOCURRENCY') return 'crypto';
  if (quoteType === 'FUTURE' || quoteType === 'INDEX') return 'index';
  const CCY = ['USD','EUR','GBP','JPY','CHF','AUD','CAD','NZD'];
  if (b.length === 6 && CCY.some(c => b.startsWith(c)) && CCY.some(c => b.endsWith(c))) return 'forex_minor';
  return 'stock';
}

// ── Volatility regime ──────────────────────────────────────────────────────
// Compare the recent realized vol (last N closes) against the historical
// distribution and return { regime: 'low'|'normal'|'high', current, p25, p50, p75 }.
// Returns null if not enough data.
export function computeVolRegime(closes, lookback = 4) {
  if (closes.length < 30) return null;
  const rets = [];
  for (let i = 1; i < closes.length; i++) rets.push(Math.log(closes[i] / closes[i - 1]));
  const windowSize = Math.min(lookback, Math.floor(rets.length / 3));
  if (windowSize < 2) return null;
  const rolling = [];
  for (let i = windowSize; i < rets.length; i++) {
    const slice = rets.slice(i - windowSize, i);
    const mean = slice.reduce((a, b) => a + b, 0) / slice.length;
    const v = Math.sqrt(slice.reduce((a, b) => a + (b - mean) ** 2, 0) / slice.length);
    rolling.push(v);
  }
  if (rolling.length < 5) return null;
  const sorted = [...rolling].sort((a, b) => a - b);
  const pct = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))];
  const p25 = pct(0.25), p50 = pct(0.50), p75 = pct(0.75);
  const current = rolling[rolling.length - 1];
  let regime;
  if (current < p25)      regime = 'low';
  else if (current > p75) regime = 'high';
  else                    regime = 'normal';
  return { regime, current, p25, p50, p75 };
}

// ── Range resolution + patch list ──────────────────────────────────────────
export const SENTINEL_VALS = new Set(['-1000001','-1000002','-1000003','-1000004']);

export function fmtDefVal(v) {
  if (v === null || v === undefined) return '—';
  if (SENTINEL_VALS.has(v)) return '—';
  return v;
}

export function resolveRange(spec, r) {
  if (typeof spec === 'string') {
    return spec.split('.').reduce((o, k) => (o == null ? o : o[k]), r);
  }
  if (typeof spec === 'function') return spec(r);
  return spec;
}

export function buildPatchList(r, kitKey = null, overrides = null) {
  const patches = [];
  let kits = null;
  if (kitKey) kits = Array.isArray(kitKey) ? kitKey : [kitKey];
  for (const [indKey, ind] of Object.entries(INDICATORS)) {
    if (kits && !kits.some(k => (ind.kit || []).includes(k))) continue;
    for (const [param, pSpec] of Object.entries(ind.params)) {
      const override = overrides && overrides[`${indKey}.${param}`];
      const range = override || resolveRange(pSpec.range, r);
      if (!range || range.min == null || range.max == null) continue;
      const patch = {
        indKey,
        label: ind.label,
        blocks: pSpec.blocks || ind.blocks,
        param,
        range,
      };
      // Only set `overridden` when an override was actually used; matches
      // the lib_bsg.mjs output exactly when no overrides are passed.
      if (override) patch.overridden = true;
      patches.push(patch);
    }
  }
  return patches;
}

// ── Range computation ──────────────────────────────────────────────────────
// Returns a nested range object indexed by indicator → param → { min, max, step }.
// Also embeds _tfMult, _volMult, _strategyMult, _effMult for debugging.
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

// Ajusta el step de cada range de periodo entero para mantener el espacio
// de búsqueda acotado (≤ ~60 valores por parámetro). Los parámetros finos
// (psar, bb.deviation, laguerre gamma, etc.) conservan su step base.
export function applyDynamicSteps(r) {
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

export function applyConstrainers(r) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  if (r.stoch?.dPeriod && r.stoch?.kPeriod) {
    r.stoch.dPeriod.max = clamp(r.stoch.dPeriod.max, 1, r.stoch.kPeriod.max);
    if (r.stoch.dPeriod.min > r.stoch.dPeriod.max) r.stoch.dPeriod.min = 1;
  }
  if (r.macd?.slow && r.macd?.fast) {
    if (r.macd.slow.min <= r.macd.fast.max) r.macd.slow.min = r.macd.fast.max + r.macd.fast.step;
    if (r.macd.slow.max <= r.macd.slow.min)  r.macd.slow.max = r.macd.slow.min + 5;
    // Señal EMA no puede suavizar más barras que la EMA lenta
    // (evita smooth >= slow en scalping, p.ej. smooth 7-12 con slow 10-18).
    if (r.macd.smooth) {
      if (r.macd.smooth.min >= r.macd.slow.min) r.macd.smooth.min = r.macd.slow.min - r.macd.smooth.step;
      if (r.macd.smooth.max >= r.macd.slow.min) r.macd.smooth.max = Math.max(r.macd.smooth.min + r.macd.smooth.step, r.macd.slow.min - 1);
    }
  }
  if (r.ichimoku) {
    if (r.ichimoku.kijun.min  <= r.ichimoku.tenkan.max) r.ichimoku.kijun.min  = r.ichimoku.tenkan.max + r.ichimoku.tenkan.step;
    if (r.ichimoku.senkou.min <= r.ichimoku.kijun.max)  r.ichimoku.senkou.min = r.ichimoku.kijun.max  + r.ichimoku.kijun.step;
  }
  if (r.kama?.long && r.kama?.short) {
    if (r.kama.long.min <= r.kama.short.max) r.kama.long.min = r.kama.short.max + r.kama.short.step;
  }
  if (r.bb?.deviation) {
    r.bb.deviation.min = clamp(r.bb.deviation.min, 0.5, 4);
    r.bb.deviation.max = clamp(r.bb.deviation.max, 0.5, 4);
    if (r.bb.deviation.min >= r.bb.deviation.max) r.bb.deviation.min = 0.5;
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

// ── SL/TP reference ranges (Stop Loss / Take Profit) ──────────────────────
// Genera rangos de referencia para los bloques de gestión de posición de SQX
// (StopLoss.StopLoss, ProfitTarget.ProfitTarget y sus variantes FixedValue,
// PctValue y ATRBasedValue). NO parchea el .sqb: es un panel de referencia
// que deriva los rangos de la volatilidad real del símbolo (1 ATR ≈ X).
//
// Nota de mirroring: las funciones de esta sección se copian en
// tests/lib_bsg.mjs y en el script inline de index.html. Mantener idénticas
// o el test test_core_parity.mjs falla.

// Precio de referencia por tipo de activo, usado solo si Yahoo no reporta
// precio (offline / cache vieja).
export const REF_PRICE = { forex_major: 1.1, forex_minor: 100, index: 20000, crypto: 60000, commodity: 2500, stock: 200 };

// Tamaño del "pip" (o punto) por símbolo. Forex: 0.0001 (0.01 pares JPY).
// Commodities: 0.01 (convención broker, ej. XAUUSD). Resto: 1 punto de precio.
export function pipSizeFor(sym, assetType) {
  const s = String(sym || '').toUpperCase();
  if (assetType === 'forex_major' || assetType === 'forex_minor') return /JPY$/.test(s) ? 0.01 : 0.0001;
  if (assetType === 'commodity') return 0.01;
  return 1; // index, crypto, stock → puntos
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

// ── XML patcher (regex form; same logic as the browser DOMParser path) ───
export function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }

export function applyPatchesToXml(xmlString, patches) {
  let xml = xmlString;
  patches.forEach(({ blocks, param, range }) => {
    const escapedParam = escRe(param);
    blocks.forEach(blockKey => {
      const escapedKey = escRe(blockKey);
      const blockRe = new RegExp(
        `(<Block\\b[^>]*\\bkey="${escapedKey}"[^>]*>[\\s\\S]*?</Block>)`, 'g'
      );
      xml = xml.replace(blockRe, blockMatch => {
        const paramRe = new RegExp(
          `(<Param\\b(?=[^>]*\\bkey="${escapedParam}")[^/>]*/>)`, 'g'
        );
        return blockMatch.replace(paramRe, paramTag =>
          paramTag
            .replace(/\bminValue="[^"]*"/, `minValue="${range.min}"`)
            .replace(/\bmaxValue="[^"]*"/, `maxValue="${range.max}"`)
            .replace(/\bstep="[^"]*"/,     `step="${range.step}"`)
        );
      });
    });
  });
  return xml;
}

// ── ZIP helpers (Web Standard CompressionStream / DecompressionStream) ───
// These run identically in browser, Node 18+, and Vercel Edge runtime.
function u16(b, o) { return b[o] | (b[o + 1] << 8); }
function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }

async function inflate(comp) {
  const ds = new DecompressionStream('deflate-raw');
  const w = ds.writable.getWriter(); w.write(comp); w.close();
  const ch = []; for await (const c of ds.readable) ch.push(c);
  const tot = ch.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(tot); let off = 0;
  for (const c of ch) { out.set(c, off); off += c.length; }
  return out;
}

async function deflate(raw) {
  const cs = new CompressionStream('deflate-raw');
  const w = cs.writable.getWriter(); w.write(raw); w.close();
  const ch = []; for await (const c of cs.readable) ch.push(c);
  const tot = ch.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(tot); let off = 0;
  for (const c of ch) { out.set(c, off); off += c.length; }
  return out;
}

const CRC32 = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c;
  }
  return (d) => {
    let c = 0xffffffff >>> 0;
    for (const b of d) c = t[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
})();

function le16(v) { return [v & 0xff, (v >> 8) & 0xff]; }
function le32(v) { return [v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff, (v >>> 24) & 0xff]; }

// Extract a single entry from a ZIP. Returns { filename, raw }.
// The BlockSettings.zip only contains config.xml, so the first entry is
// always the one we want; if there are more, the caller can match by name.
export async function extractZipEntry(zipBytes) {
  let eocdOff = -1;
  for (let i = zipBytes.length - 22; i >= Math.max(0, zipBytes.length - 65558); i--) {
    if (u32(zipBytes, i) === 0x06054b50) { eocdOff = i; break; }
  }
  if (eocdOff < 0) throw new Error('ZIP inválido: no se encontró EOCD');
  const cdOff = u32(zipBytes, eocdOff + 16);
  if (u32(zipBytes, cdOff) !== 0x02014b50) throw new Error('ZIP central directory inválido');
  const method = u16(zipBytes, cdOff + 10);
  const compSz = u32(zipBytes, cdOff + 20);
  const cdFnLen = u16(zipBytes, cdOff + 28);
  const fn = new TextDecoder().decode(zipBytes.slice(cdOff + 46, cdOff + 46 + cdFnLen));
  const lfhOff = u32(zipBytes, cdOff + 42);
  const lfhFnLen = u16(zipBytes, lfhOff + 26);
  const lfhExLen = u16(zipBytes, lfhOff + 28);
  const dataOff = lfhOff + 30 + lfhFnLen + lfhExLen;
  const comp = zipBytes.slice(dataOff, dataOff + compSz);
  const raw = method === 0 ? comp
            : method === 8 ? await inflate(comp)
            : (() => { throw new Error(`ZIP method ${method} no soportado`); })();
  return { filename: fn, raw };
}

// Build a multi-entry ZIP archive from { filename, rawBytes }[].
// Returns a Uint8Array ready to send as application/zip.
export async function buildZip(entries) {
  const lfhBlocks = [];
  const cdBlocks = [];
  let lfhOffset = 0;

  for (const { filename, rawBytes } of entries) {
    const fnBytes = new TextEncoder().encode(filename);
    const comp = await deflate(rawBytes);
    const crc = CRC32(rawBytes);

    const lfh = [
      0x50,0x4b,0x03,0x04,  // local file header signature
      20, 0,                 // version needed
      0, 0,                  // flags
      8, 0,                  // method: DEFLATE
      0, 0,                  // last mod time
      0, 0,                  // last mod date
      ...le32(crc),
      ...le32(comp.length),
      ...le32(rawBytes.length),
      ...le16(fnBytes.length),
      ...le16(0),            // extra field length
      ...fnBytes,
    ];
    const cd = [
      0x50,0x4b,0x01,0x02,   // central directory signature
      20, 0,                  // version made by
      20, 0,                  // version needed
      0, 0,                   // flags
      8, 0,                   // method: DEFLATE
      0, 0,                   // last mod time
      0, 0,                   // last mod date
      ...le32(crc),
      ...le32(comp.length),
      ...le32(rawBytes.length),
      ...le16(fnBytes.length),
      ...le16(0),            // extra field length
      ...le16(0),            // comment length
      ...le16(0),            // disk number start
      ...le16(0),            // internal file attributes
      ...le32(0),            // external file attributes
      ...le32(lfhOffset),    // relative offset of LFH
      ...fnBytes,
    ];
    lfhBlocks.push({ lfh, comp });
    cdBlocks.push(cd);
    lfhOffset += lfh.length + comp.length;
  }

  const cdStart = lfhOffset;
  const cdSize = cdBlocks.reduce((s, cd) => s + cd.length, 0);
  const eocd = [
    0x50,0x4b,0x05,0x06,    // end of central dir signature
    0, 0, 0, 0,             // disk numbers
    entries.length, 0,      // # entries on this disk
    entries.length, 0,      // total # entries
    ...le32(cdSize),
    ...le32(cdStart),
    ...le16(0),
  ];
  const total = lfhOffset + cdSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const { lfh, comp } of lfhBlocks) {
    out.set(lfh, pos); pos += lfh.length;
    out.set(comp, pos); pos += comp.length;
  }
  for (const cd of cdBlocks) {
    out.set(cd, pos); pos += cd.length;
  }
  out.set(eocd, pos);
  return out;
}

// ── Input parsing (shared by api/calibrate.js + api/calibrate/preview.js) ─
// Accepts a plain object (req.json() output, URLSearchParams, etc.) and
// returns normalized fields with sensible defaults applied. Throws nothing:
// validation errors are returned in `errors[]`.
export function parseCalibrateInput(params) {
  const sym = String(params.sym || '').trim().toUpperCase();
  const tf = String(params.tf || '').trim().toUpperCase();
  const strategy = String(params.strategy || 'day').trim().toLowerCase();
  const kitRaw = params.kit;
  const kit = kitRaw == null || kitRaw === '' || kitRaw === 'all' ? null
            : String(kitRaw).split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const dailyVol = params.dailyVol != null && params.dailyVol !== ''
                 ? Number(params.dailyVol) : null;
  const interval = params.interval ? String(params.interval) : null;
  const period   = params.period   ? String(params.period)   : null;
  return { sym, tf, strategy, kit, dailyVol, interval, period };
}

export function validateCalibrateInput(input) {
  const errors = [];
  if (!input.sym) errors.push('sym is required');
  if (!TF_OPTIONS.find(o => o.label === input.tf)) {
    errors.push(`tf must be one of ${TF_OPTIONS.map(o => o.label).join(', ')}`);
  }
  if (!STRATEGY_MODES[input.strategy]) {
    errors.push(`strategy must be one of ${Object.keys(STRATEGY_MODES).join(', ')}`);
  }
  if (input.kit) {
    for (const k of input.kit) {
      if (!['trend','reversion','breakout','volatility'].includes(k)) {
        errors.push(`kit "${k}" must be one of trend, reversion, breakout, volatility, all`);
      }
    }
  }
  if (input.dailyVol != null && (Number.isNaN(input.dailyVol) || input.dailyVol < 0)) {
    errors.push('dailyVol must be a non-negative number');
  }
  return errors;
}
// ── High-level: build a .sqb given the original .sqb bytes and a patch list ─
// Returns { zipBytes, filename, patches, ranges } so callers (UI, API) can
// both serve the binary AND surface metadata for previews.
export async function buildSqb(originalSqbBytes, patchedXmlText, opts = {}) {
  const { includeOriginalBackup = true, outFilename = null, patches = [], ranges = null } = opts;
  const decoder = new TextDecoder();
  const patchedBytes = new TextEncoder().encode(patchedXmlText);

  // Try to pull the original config.xml out so we can include it as a backup
  // entry. The .sqb files emitted by the app always wrap a single entry,
  // so this is best-effort: if extraction fails we still ship the patched file.
  let backupEntry = null;
  try {
    const original = await extractZipEntry(originalSqbBytes);
    if (decoder.decode(original.raw) !== patchedXmlText) {
      backupEntry = { filename: 'config.original.xml', rawBytes: original.raw };
    }
  } catch (_) { /* non-fatal */ }

  const mainEntry = { filename: 'config.xml', rawBytes: patchedBytes };
  const entries = includeOriginalBackup && backupEntry
    ? [mainEntry, backupEntry]
    : [mainEntry];

  const zipBytes = await buildZip(entries);
  return { zipBytes, filename: outFilename, patches, ranges };
}

// ── SHA-256 hex (Web Crypto; available in browser, Node 18+, Edge) ────────
export async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}

// ── Default parser (extracts minValue/maxValue/step from each <Param>) ───
// Used by the API to surface "default vs calibrated" deltas in the preview.
export function parseDefaultParams(xmlString) {
  const result = {};
  const blockRe = /<Block\b[^>]*\bkey="([^"]*)"[^>]*>([\s\S]*?)<\/Block>/g;
  let m;
  while ((m = blockRe.exec(xmlString))) {
    const blockKey = m[1];
    const body = m[2];
    if (!result[blockKey]) result[blockKey] = {};
    const paramRe = /<Param\b[^>]*\bkey="([^"]*)"[^>]*\/>/g;
    let p;
    while ((p = paramRe.exec(body))) {
      const paramKey = p[1];
      const tag = p[0];
      const minM  = tag.match(/\bminValue="([^"]*)"/);
      const maxM  = tag.match(/\bmaxValue="([^"]*)"/);
      const stepM = tag.match(/\bstep="([^"]*)"/);
      if (!minM && !maxM) continue;
      result[blockKey][paramKey] = {
        min:  minM  ? minM[1]  : null,
        max:  maxM  ? maxM[1]  : null,
        step: stepM ? stepM[1] : null,
      };
    }
  }
  return result;
}