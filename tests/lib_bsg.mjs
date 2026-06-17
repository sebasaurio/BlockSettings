// lib_bsg.mjs — Replicas of in-page BSG logic for the Node test suite.
//
// BLOCKSETTINGS.HTML IS NOT IMPORTABLE AS A MODULE (it is a self-contained
// HTML+Vue app). We re-implement the relevant functions here so the tests
// can exercise them with `node:assert`.
//
// CRITICAL: every replica must stay in parity with BlockSettings.html.
// Whenever a function in the HTML changes, update the corresponding
// replica below. Tests for this invariant are in test_lib_parity.mjs
// (asserts the shape of known fixtures).

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);
export const REPO_ROOT       = resolve(__dirname, '..');
export const CONFIG_XML_PATH = resolve(REPO_ROOT, 'extracted/config.xml');
export const PATCHED_XML_PATH= resolve(REPO_ROOT, 'extracted/USDJPY_M15_patched.xml');

// ── INDICATORS / KITS (mirror of BlockSettings.html @ lines 614, 804) ─────
export const INDICATORS = {
  cci: {
    label: 'CCI',
    blocks: ['CCIChangesDown','CCIChangesUp','CCIRising','CCIFalling','CCIHigher','CCILower','CCICrossUp','CCICrossDown','Indicators.CCI','WoodiesCCIZeroLineBreakDown','WoodiesCCIZeroLineBreakUP'],
    kit: ['trend', 'reversion'],
    params: {
      '#Period#': { range: 'cci.period' },
      '#Level#':  { blocks: ['CCIHigher','CCILower','CCICrossUp','CCICrossDown'],
                    range: (r) => ({ min: -r.cci.level.max, max: r.cci.level.max, step: r.cci.level.step }) },
    },
  },
  rsi: {
    label: 'RSI',
    blocks: ['RSIChangesDown','RSIChangesUp','RSIRising','RSIFalling','RSIHigher','RSILower','RSICrossUp','RSICrossDown','Indicators.RSI'],
    kit: ['trend', 'reversion'],
    params: { '#Period#': { range: 'rsi.period' } },
  },
  stoch: {
    label: 'Stochastic',
    blocks: ['StochFastKDown','StochFastKUp','StochSlowDChangesDown','StochSlowDChangesUp','StochSlowDRising','StochSlowDFalling','StochSlowDHigher','StochSlowDLower','StochFastKCrossUp','StochFastKCrossDown','StochSlowDCrossUp','StochSlowDCrossDown','Indicators.Stochastic'],
    kit: ['reversion'],
    params: {
      '#KPeriod#': { range: 'stoch.kPeriod' },
      '#DPeriod#': { range: 'stoch.dPeriod' },
      '#Slowing#': { range: 'stoch.slowing' },
    },
  },
  macd: {
    label: 'MACD',
    blocks: ['MACDMainChangesDown','MACDMainChangesUp','MACDMainCrossAbove','MACDMainCrossBelow','MACDMainCrossAboveSignal','MACDMainCrossBelowSignal','MACDMainCrossAboveZero','MACDMainCrossBelowZero','MACDMainFalling','MACDMainRising','MACDMainHigher','MACDMainLower','MACDSignalFalling','MACDSignalRising','Indicators.MACD'],
    kit: ['trend'],
    params: {
      '#Fast#':   { range: 'macd.fast' },
      '#Slow#':   { range: 'macd.slow' },
      '#Smooth#': { range: 'macd.smooth' },
    },
  },
  bb: {
    label: 'BollingerBands',
    blocks: ['Indicators.BollingerBands','Stop/Limit Price Levels.BollingerBands'],
    kit: ['trend', 'reversion', 'breakout', 'volatility'],
    params: {
      '#Period#':    { range: 'bb.period' },
      '#Deviation#': { range: 'bb.deviation' },
    },
  },
  atr: {
    label: 'ATR',
    blocks: ['ATRChangesDown','ATRChangesUp','ATRRising','ATRFalling','ATRHigher','ATRLower','ATRCrossUp','ATRCrossDown','Indicators.ATR','Indicators.MTATR','Stop/Limit Price Ranges.ATR','Stop/Limit Price Ranges.MTATR'],
    kit: ['trend', 'breakout', 'volatility'],
    params: { '#Period#': { range: 'atr.period' } },
  },
  ma: {
    label: 'Moving Averages',
    blocks: ['Indicators.SMA','Indicators.EMA','Indicators.TEMA'],
    kit: ['trend'],
    params: { '#Period#': { range: 'ma.period' } },
  },
  adx: {
    label: 'ADX',
    blocks: ['ADXChangesDown','ADXChangesUp','ADXRising','ADXFalling','ADXHigher','ADXLower','ADXCrossUp','ADXCrossDown','Indicators.ADX'],
    kit: ['trend'],
    params: { '#Period#': { range: 'adx.period' } },
  },
  vwap: {
    label: 'VWAP',
    blocks: ['Indicators.VWAP','CloseAboveVWAP','CloseBelowVWAP','VWAPFalling','VWAPRising','FastVWAPAboveSlowVWAP','FastVWAPBelowSlowVWAP'],
    kit: ['breakout'],
    params: { '#VWAPPeriod#': { range: 'vwap.period' } },
  },
  avwap: {
    label: 'AnchoredVWAP',
    blocks: ['Indicators.AnchoredVWAP','AnchoredVWAPFalling','AnchoredVWAPRising','CloseAboveAnchoredVWAP','CloseBelowAnchoredVWAP','FastAnchoredVWAPAboveSlowAnchoredVWAP','FastAnchoredVWAPBelowSlowAnchoredVWAP'],
    kit: ['breakout', 'volatility'],
    params: { '#StdDevMult#': { range: 'avwap.stdDev' } },
  },
  psar: {
    label: 'ParabolicSAR',
    blocks: ['Indicators.ParabolicSAR','PSARBarHigher','PSARBarLower','Stop/Limit Price Levels.ParabolicSAR'],
    kit: ['trend'],
    params: {
      '#Step#':    { range: 'psar.step' },
      '#Maximum#': { range: 'psar.maximum' },
    },
  },
  generic: {
    label: 'Generic Oscillators',
    blocks: ['Indicators.DeMarker','Indicators.GannHiLo','Indicators.ROC','Indicators.WilliamsPR','Indicators.Reflex','Indicators.UlcerIndex','Indicators.BearsPower','Indicators.BullsPower','Indicators.Momentum','Indicators.StdDev','Indicators.Vortex','Indicators.Aroon'],
    kit: ['reversion', 'breakout', 'volatility'],
    params: { '#Period#': { range: 'generic.period' } },
  },
  maAdvanced: {
    label: 'MA Advanced',
    blocks: ['Indicators.LinearRegression','Indicators.LWMA','Indicators.SMMA','Indicators.HullMovingAverage'],
    kit: ['trend'],
    params: { '#Period#': { range: 'ma.period' } },
  },
  osma: {
    label: 'OSMA',
    blocks: ['Indicators.OSMA'],
    kit: ['trend'],
    params: {
      '#FastEMA#':     { range: 'macd.fast' },
      '#SlowEMA#':     { range: 'macd.slow' },
      '#SignalPeriod#': { range: 'macd.smooth' },
    },
  },
  qqe: {
    label: 'QQE',
    blocks: ['Indicators.QQE'],
    kit: ['volatility'],
    params: { '#RSIPeriod#': { range: 'rsi.period' } },
  },
  supertrend: {
    label: 'SuperTrend',
    blocks: ['Indicators.SuperTrend'],
    kit: ['trend'],
    params: { '#ATRPeriod#': { range: 'atr.period' } },
  },
  kc: {
    label: 'KeltnerChannel',
    blocks: ['Indicators.KeltnerChannel'],
    kit: ['reversion', 'breakout', 'volatility'],
    params: {
      '#Period#':    { range: 'atr.period' },
      '#Deviation#': { range: 'bb.deviation' },
    },
  },
  wavetrend: {
    label: 'WaveTrend',
    blocks: ['Indicators.WaveTrend'],
    kit: ['volatility'],
    params: {
      '#ChannelLength#': { range: 'wavetrend.channel' },
      '#AverageLength#': { range: 'wavetrend.average' },
    },
  },
  ichimoku: {
    label: 'Ichimoku',
    blocks: ['Indicators.Ichimoku'],
    kit: ['trend'],
    params: {
      '#TenkanPeriod#': { range: 'ichimoku.tenkan' },
      '#KijunPeriod#':  { range: 'ichimoku.kijun' },
      '#SenkouPeriod#': { range: 'ichimoku.senkou' },
    },
  },
  kama: {
    label: 'KAMA',
    blocks: ['Indicators.KAMA'],
    kit: ['trend'],
    params: {
      '#ERPeriod#':    { range: 'kama.er' },
      '#ShortPeriod#': { range: 'kama.short' },
      '#LongPeriod#':  { range: 'kama.long' },
    },
  },
  stc: {
    label: 'SchaffTrendCycle',
    blocks: ['Indicators.SchaffTrendCycle'],
    kit: ['reversion'],
    params: {
      '#StochPeriod#': { range: 'stc.stoch' },
      '#FastPeriod#':  { range: 'stc.fast' },
      '#SlowPeriod#':  { range: 'stc.slow' },
    },
  },
  laguerre: {
    label: 'LaguerreRSI',
    blocks: ['Indicators.LaguerreRSI'],
    kit: ['reversion'],
    params: { '#Gamma#': { range: 'laguerre.gamma' } },
  },
  srpercentrank: {
    label: 'SRPercentRank',
    blocks: ['Indicators.SRPercentRank'],
    kit: ['reversion'],
    params: {
      '#Length#':    { range: 'generic.period' },
      '#ATRPeriod#': { range: 'atr.period' },
    },
  },
};

export const KITS = {
  trend:      { key:'trend',      label:'Trend Following' },
  reversion:  { key:'reversion',  label:'Mean Reversion' },
  breakout:   { key:'breakout',   label:'Breakout' },
  volatility: { key:'volatility', label:'Volatility' },
};
// Auto-derive indicatorKeys per kit (mirror of HTML @ 824)
for (const kit of Object.values(KITS)) {
  kit.indicatorKeys = Object.keys(INDICATORS).filter(k => INDICATORS[k].kit?.includes(kit.key));
}

// ── FUTURES / INDEX / COMM MAPS (mirror of BlockSettings.html @ 886) ──────
export const FUTURES_MAP = {NQ:'NQ=F',ES:'ES=F',YM:'YM=F',RTY:'RTY=F',CL:'CL=F',GC:'GC=F',SI:'SI=F',NG:'NG=F',ZB:'ZB=F',ZN:'ZN=F',MNQ:'NQ=F',MES:'ES=F',MCL:'CL=F',MGC:'GC=F','6B':'6B=F','6E':'6E=F','6J':'6J=F','6A':'6A=F','6C':'6C=F','6S':'6S=F','6M':'6M=F','6N':'6N=F',HG:'HG=F',PL:'PL=F',PA:'PA=F',ZC:'ZC=F',ZW:'ZW=F',ZS:'ZS=F',LE:'LE=F',GF:'GF=F'};
export const INDEX_MAP   = {SPX500:'^GSPC',SP500:'^GSPC',US500:'^GSPC',NDX:'^NDX',US100:'^NDX',NAS100:'^NDX',DJI:'^DJI',US30:'^DJI',DAX:'^GDAXI',GER40:'^GDAXI',FTSE:'^FTSE',UK100:'^FTSE',CAC:'^FCHI',FRA40:'^FCHI',NIKKEI:'^N225',JPN225:'^N225',HSI:'^HSI',VIX:'^VIX',AUS200:'^AXJO',ASX:'^AXJO',ESP35:'^IBEX',IBEX:'^IBEX',HK50:'^HSI',EUSTX50:'^STOXX50E',STOXX:'^STOXX50E'};
export const COMM_MAP    = {XAUUSD:'GC=F',GOLD:'GC=F',XAGUSD:'SI=F',SILVER:'SI=F',XTIUSD:'CL=F',OIL:'CL=F',WTI:'CL=F',USOIL:'CL=F',XBRUSD:'BZ=F',BRENT:'BZ=F',UKOIL:'BZ=F',NATGAS:'NG=F',XPDUSD:'PA=F',PALLADIUM:'PA=F',XPTUSD:'PL=F',PLATINUM:'PL=F',XCUUSD:'HG=F',COPPER:'HG=F'};

// ── SENTINEL_VALS (mirror of HTML @ 1218) ────────────────────────────────
export const SENTINEL_VALS = new Set(['-1000001','-1000002','-1000003','-1000004']);

// ── Yahoo cache constants (mirror of HTML @ 851) ─────────────────────────
export const YAHOO_CACHE_KEY = 'bsg.yahoo.v1';
export const YAHOO_CACHE_TTL = 24 * 60 * 60 * 1000;
export const YAHOO_CACHE_MAX = 50;

// ── toYahooSym (mirror of HTML @ 890) ────────────────────────────────────
export function toYahooSym(raw) {
  const b = raw.trim().toUpperCase().replace(/[_\-].*$/,'');
  if (FUTURES_MAP[b]) return FUTURES_MAP[b];
  if (INDEX_MAP[b])   return INDEX_MAP[b];
  if (COMM_MAP[b])    return COMM_MAP[b];
  if (/^(BTC|ETH|XRP|SOL|DOGE|BNB|ADA|MATIC)/.test(b)) {
    const ccy = b.replace(/(USD|EUR|USDT|BUSD)$/,'');
    return ccy !== b ? ccy+'-USD' : b+'-USD';
  }
  if (b.length===6) return b+'=X';
  return b;
}

// ── classifySym (mirror of HTML @ 948) ────────────────────────────────────
export function classifySym(raw, quoteType) {
  const b = raw.trim().toUpperCase().replace(/[_\-].*$/,'');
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

// ── computeVolRegime (mirror of HTML @ 1119) ─────────────────────────────
export function computeVolRegime(closes, lookback = 4) {
  if (closes.length < 30) return null;
  const rets = [];
  for (let i = 1; i < closes.length; i++) rets.push(Math.log(closes[i]/closes[i-1]));
  const windowSize = Math.min(lookback, Math.floor(rets.length / 3));
  if (windowSize < 2) return null;
  const rolling = [];
  for (let i = windowSize; i < rets.length; i++) {
    const slice = rets.slice(i - windowSize, i);
    const mean  = slice.reduce((a,b)=>a+b,0) / slice.length;
    const v     = Math.sqrt(slice.reduce((a,b)=>a+(b-mean)**2,0) / slice.length);
    rolling.push(v);
  }
  if (rolling.length < 5) return null;
  const sorted = [...rolling].sort((a,b)=>a-b);
  const pct = (p) => sorted[Math.min(sorted.length-1, Math.floor(p * sorted.length))];
  const p25 = pct(0.25), p50 = pct(0.50), p75 = pct(0.75);
  const current = rolling[rolling.length - 1];
  let regime;
  if (current < p25)      regime = 'low';
  else if (current > p75) regime = 'high';
  else                    regime = 'normal';
  return { regime, current, p25, p50, p75 };
}

// ── Yahoo cache impl. backed by an in-memory map (HTML uses localStorage) ─
// We expose a `store` parameter so tests can inject a fake storage.
export function _makeCacheBackend(store) {
  return {
    getYahooCache(yahooSym, interval, range) {
      try {
        const all = JSON.parse(store.getItem(YAHOO_CACHE_KEY) || '{}');
        const k = `${yahooSym}|${interval}|${range}`;
        const entry = all[k];
        if (!entry) return null;
        if (Date.now() - entry.ts > YAHOO_CACHE_TTL) return null;
        return entry.data;
      } catch (_) { return null; }
    },
    setYahooCache(yahooSym, interval, range, data) {
      try {
        const all = JSON.parse(store.getItem(YAHOO_CACHE_KEY) || '{}');
        const k = `${yahooSym}|${interval}|${range}`;
        all[k] = { ts: Date.now(), data };
        const keys = Object.keys(all);
        if (keys.length > YAHOO_CACHE_MAX) {
          keys.sort((a, b) => all[a].ts - all[b].ts);
          keys.slice(0, keys.length - YAHOO_CACHE_MAX).forEach(kk => delete all[kk]);
        }
        store.setItem(YAHOO_CACHE_KEY, JSON.stringify(all));
      } catch (_) { /* ignore */ }
    },
    clearYahooCache() {
      try { store.removeItem(YAHOO_CACHE_KEY); } catch (_) {}
    },
  };
}

// ── fmtDefVal (mirror of HTML @ 1249) ─────────────────────────────────────
export function fmtDefVal(v) {
  if (v === null || v === undefined) return '—';
  if (SENTINEL_VALS.has(v)) return '—';
  return v;
}

// ── resolveRange (mirror of HTML @ 1087) ──────────────────────────────────
export function resolveRange(spec, r) {
  if (typeof spec === 'string') {
    return spec.split('.').reduce((o, k) => (o == null ? o : o[k]), r);
  }
  if (typeof spec === 'function') return spec(r);
  return spec;
}

// ── buildPatchList (mirror of HTML @ 1097) ─────────────────────────────────
export function buildPatchList(r, kitKey = null) {
  const patches = [];
  for (const [indKey, ind] of Object.entries(INDICATORS)) {
    if (kitKey && !(ind.kit || []).includes(kitKey)) continue;
    for (const [param, pSpec] of Object.entries(ind.params)) {
      const range = resolveRange(pSpec.range, r);
      if (!range || range.min == null || range.max == null) continue;
      patches.push({
        indKey,
        label: ind.label,
        blocks: pSpec.blocks || ind.blocks,
        param,
        range,
      });
    }
  }
  return patches;
}

// ── computeRanges (mirror of HTML @ 977) ──────────────────────────────────
export const BASE_VOL  = {forex_major:.006,forex_minor:.009,index:.012,crypto:.04,commodity:.011,stock:.015};
export const BASE_VMUL = {forex_major:1.0,forex_minor:1.2,index:1.5,crypto:2.2,commodity:1.3,stock:1.2};

export function tfMult(m) {
  if(m<=1)return.45;if(m<=3)return.60;if(m<=5)return.72;if(m<=10)return.88;
  if(m<=15)return 1.0;if(m<=20)return 1.12;if(m<=30)return 1.28;if(m<=60)return 1.65;
  if(m<=120)return 2.0;if(m<=240)return 2.6;if(m<=480)return 3.2;return 4.0;
}

export function computeRanges(tfMins, assetType, dailyVol=0, strategyMult=1.0) {
  const tm = tfMult(tfMins);
  const em = tm * strategyMult;
  let vm = BASE_VMUL[assetType] || 1.0;
  if (dailyVol > 0) {
    const exp = BASE_VOL[assetType] || .01;
    const adj = Math.max(.5, Math.min(2.5, dailyVol/exp));
    vm = vm*.5 + adj*vm*.5;
  }
  const sn = (v, s=1) => Math.max(s, Math.round(v/s)*s);
  const fn = (v, d=2)  => parseFloat(v.toFixed(d));
  const session = Math.max(2, Math.round(390/Math.max(1, tfMins)));
  return {
    _tfMult: tm, _volMult: vm, _strategyMult: strategyMult, _effMult: em,
    cci:      {period:{min:sn(8*em),max:sn(28*em),step:1},level:{min:sn(70*vm,5),max:sn(140*vm,5),step:5}},
    rsi:      {period:{min:sn(9*em),max:sn(21*em),step:1}},
    stoch:    {kPeriod:{min:sn(5*em),max:sn(14*em),step:1},dPeriod:{min:3,max:5,step:1},slowing:{min:3,max:5,step:1}},
    macd:     {fast:{min:sn(8*em),max:sn(16*em),step:1},slow:{min:sn(18*em),max:sn(32*em),step:1},smooth:{min:7,max:12,step:1}},
    bb:       {period:{min:sn(15*em),max:sn(30*em),step:1},deviation:{min:fn(Math.max(.5,1.4*vm*.7)),max:fn(Math.min(4,2.5*vm)),step:.1}},
    atr:      {period:{min:sn(10*em),max:sn(20*em),step:1}},
    ma:       {period:{min:sn(8*em),max:sn(60*em,5),step:Math.max(1,sn(em*.5))}},
    adx:      {period:{min:sn(10*em),max:sn(18*em),step:1}},
    vwap:     {period:{min:sn(session*.5),max:sn(session*2,2),step:Math.max(1,sn(session*.15))}},
    avwap:    {stdDev:{min:fn(Math.max(.5,.8/vm)),max:fn(Math.min(4,2.5*vm)),step:.25}},
    psar:     {step:{min:fn(Math.max(.005,.01/vm),3),max:fn(Math.min(.06,.025*vm),3),step:.005},maximum:{min:fn(Math.max(.1,.15/vm)),max:fn(Math.min(.5,.2*vm+.1)),step:.05}},
    generic:  {period:{min:sn(9*em),max:sn(21*em),step:1}},
    ichimoku: {tenkan:{min:sn(6*em),max:sn(12*em),step:1},kijun:{min:sn(18*em),max:sn(34*em),step:1},senkou:{min:sn(40*em,2),max:sn(64*em,2),step:2}},
    kama:     {er:{min:sn(7*em),max:sn(15*em),step:1},short:{min:2,max:4,step:1},long:{min:sn(22*em,2),max:sn(40*em,2),step:2}},
    wavetrend:{channel:{min:sn(6*em),max:sn(14*em),step:1},average:{min:sn(18*em,2),max:sn(30*em,2),step:2}},
    stc:      {stoch:{min:sn(8*em),max:sn(14*em),step:1},fast:{min:sn(18*em),max:sn(28*em),step:1},slow:{min:sn(30*em,2),max:sn(52*em,2),step:2}},
    laguerre: {gamma:{min:.1,max:.9,step:.05}},
  };
}

export function dynStep(baseStep, effMult) {
  if (effMult > 2.5) return baseStep * 2;
  return baseStep;
}

export function applyDynamicSteps(r) {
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

export function applyConstrainers(r) {
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  if (r.stoch?.dPeriod && r.stoch?.kPeriod) {
    r.stoch.dPeriod.max = clamp(r.stoch.dPeriod.max, 1, r.stoch.kPeriod.max);
    if (r.stoch.dPeriod.min > r.stoch.dPeriod.max) r.stoch.dPeriod.min = 1;
  }
  if (r.macd?.slow && r.macd?.fast) {
    if (r.macd.slow.min <= r.macd.fast.max) r.macd.slow.min = r.macd.fast.max + r.macd.fast.step;
    if (r.macd.slow.max <= r.macd.slow.min)  r.macd.slow.max = r.macd.slow.min + 5;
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

// ── XML patcher (regex form, used in tests since DOMParser is browser-only)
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

// ── Convenience: load the real config.xml once
let _configXmlCache = null;
export function loadConfigXml() {
  if (_configXmlCache === null) _configXmlCache = readFileSync(CONFIG_XML_PATH, 'utf-8');
  return _configXmlCache;
}
