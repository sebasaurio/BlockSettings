// validate_patcher.mjs — Test the BSG patcher against the real config.xml
// from BlockSettings.zip. Mirrors the JS logic in BlockSettings.html.

import { readFileSync, writeFileSync } from 'node:fs';

// ── Replicas of the in-page functions ───────────────────────────────────
const BASE_VOL  = {forex_major:.006,forex_minor:.009,index:.012,crypto:.04,commodity:.011,stock:.015};
const BASE_VMUL = {forex_major:1.0,forex_minor:1.2,index:1.5,crypto:2.2,commodity:1.3,stock:1.2};

function tfMult(m) {
  if(m<=1)return.45;if(m<=3)return.60;if(m<=5)return.72;if(m<=10)return.88;
  if(m<=15)return 1.0;if(m<=20)return 1.12;if(m<=30)return 1.28;if(m<=60)return 1.65;
  if(m<=120)return 2.0;if(m<=240)return 2.6;if(m<=480)return 3.2;return 4.0;
}

function computeRanges(tfMins, assetType, dailyVol=0, strategyMult=1.0) {
  const tm = tfMult(tfMins);
  const em = tm * strategyMult;
  let vm  = BASE_VMUL[assetType] || 1.0;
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
    if (r.macd.slow.max <= r.macd.slow.min)  r.macd.slow.max = r.macd.slow.min + 5;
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

function buildPatchList(r, kitKey=null) {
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

function resolveRange(spec, r) {
  if (typeof spec === 'string') {
    return spec.split('.').reduce((o, k) => (o == null ? o : o[k]), r);
  }
  if (typeof spec === 'function') return spec(r);
  return spec;
}

// ── Tabla declarativa de indicadores (espejo de BlockSettings.html) ─────
const INDICATORS = {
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

const KITS = {
  trend:      { key:'trend',      label:'Trend Following' },
  reversion:  { key:'reversion',  label:'Mean Reversion' },
  breakout:   { key:'breakout',   label:'Breakout' },
  volatility: { key:'volatility', label:'Volatility' },
};

function escRe(s){ return s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&'); }

const STRATEGY_MODES = {
  scalping: { key:'scalping', label:'Scalping',    mult:0.5, suggestedTF:'M1-M5' },
  day:      { key:'day',      label:'Day Trading', mult:1.0, suggestedTF:'M15-H1' },
  swing:    { key:'swing',    label:'Swing',       mult:1.8, suggestedTF:'H4-D1' },
  position: { key:'position', label:'Position',    mult:3.0, suggestedTF:'W1+' },
};

function applyPatchesToXml(xmlString, patches) {
  let xml = xmlString;
  patches.forEach(({blocks, param, range}) => {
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

// ── Load & test ─────────────────────────────────────────────────────────
const xmlOrig = readFileSync('D:/Trading/Code/BlocksSettings/extracted/config.xml', 'utf-8');

// Test cases
const cases = [
  { sym:'USDJPY', tf:15, type:'forex_major' },
  { sym:'NZDCAD', tf:15, type:'forex_minor' },
  { sym:'6E',     tf:60, type:'forex_minor' },
  { sym:'EURUSD', tf:60, type:'forex_major' },
  { sym:'BTCUSD', tf:240,type:'crypto'      },
  { sym:'HG',     tf:240,type:'commodity'   },
  { sym:'XAUUSD', tf:1440,type:'commodity'  },
  { sym:'NFLX',   tf:1440,type:'stock'      },
];

for (const c of cases) {
  const r = computeRanges(c.tf, c.type, 0);
  applyDynamicSteps(r);
  applyConstrainers(r);
  const patches = buildPatchList(r);
  const mod = applyPatchesToXml(xmlOrig, patches);

  // Count changed params per indicator
  const expectedKeys = new Set();
  for (const p of patches) for (const b of p.blocks) expectedKeys.add(b);

  const hits = {};
  for (const key of expectedKeys) {
    const blockRe = new RegExp(`<Block\\b[^>]*\\bkey="${escRe(key)}"[^>]*>([\\s\\S]*?)</Block>`, 'g');
    let m;
    while ((m = blockRe.exec(mod))) {
      const body = m[1];
      // Find all <Param .../> tags
      const paramRe = /<Param\b[^/>]*\/>/g;
      let p;
      while ((p = paramRe.exec(body))) {
        const tag = p[0];
        const keyM  = tag.match(/\bkey="([^"]*)"/);
        const minM  = tag.match(/\bminValue="([^"]*)"/);
        const maxM  = tag.match(/\bmaxValue="([^"]*)"/);
        const stepM = tag.match(/\bstep="([^"]*)"/);
        if (!keyM) continue;
        // Only count params that actually have numeric min/max/step (i.e. were patched)
        const hasNumeric = (minM && minM[1] !== 'null') || (maxM && maxM[1] !== 'null') || (stepM && stepM[1] !== 'null');
        if (!hasNumeric) continue;
        const k = `${key}|${keyM[1]}`;
        if (!hits[k]) hits[k] = { count:0, samples:[] };
        hits[k].count++;
        if (hits[k].samples.length < 2) {
          hits[k].samples.push({min:minM?minM[1]:null,max:maxM?maxM[1]:null,step:stepM?stepM[1]:null});
        }
      }
    }
  }

  console.log(`\n══ ${c.sym} @ ${c.tf}m (${c.type})  tfMult=${r._tfMult.toFixed(2)} volMult=${r._volMult.toFixed(2)} ══`);
  console.log(`Patches: ${patches.length} rules covering ${expectedKeys.size} block keys`);
  console.log(`Distinct param/keys actually updated: ${Object.keys(hits).length}`);
  console.log('\nSample ranges per indicator:');
  const grouped = {};
  for (const k of Object.keys(hits)) {
    const [block, param] = k.split('|');
    const baseInd = block.replace(/^Indicators\./,'').replace(/^Stop\/Limit Price (Levels|Ranges)\./,'');
    if (!grouped[baseInd]) grouped[baseInd] = [];
    grouped[baseInd].push({param, ...hits[k]});
  }
  for (const ind of Object.keys(grouped).sort()) {
    const list = grouped[ind];
    const sample = list[0].samples[0];
    console.log(`  ${ind.padEnd(22)}  e.g. ${list[0].param.padEnd(15)} min=${String(sample.min).padEnd(6)} max=${String(sample.max).padEnd(6)} step=${sample.step}   (${list[0].count} params patched)`);
  }

  // Save the first case for inspection
  if (c.sym === 'USDJPY' && c.tf === 15) {
    writeFileSync('D:/Trading/Code/BlocksSettings/extracted/USDJPY_M15_patched.xml', mod);
    console.log('\n  → Patched XML written to extracted/USDJPY_M15_patched.xml');
  }
}

// ── STRATEGY MODE TEST ───────────────────────────────────────────────────
console.log('\n\n═══ STRATEGY MODE COMPARISON (USDJPY M15, day/forex_major) ═══');
for (const [key, mode] of Object.entries(STRATEGY_MODES)) {
  const r = computeRanges(15, 'forex_major', 0, mode.mult);
  applyDynamicSteps(r);
  applyConstrainers(r);
  console.log(`  ${mode.label.padEnd(12)} sm=${mode.mult}x  effMult=${r._effMult.toFixed(2)}  CCI period: ${r.cci.period.min}-${r.cci.period.max}, RSI: ${r.rsi.period.min}-${r.rsi.period.max}, MA: ${r.ma.period.min}-${r.ma.period.max}`);
}

// ── KIT FILTER TEST ──────────────────────────────────────────────────────
console.log('\n\n═══ KIT FILTER COMPARISON (USDJPY M15) ═══');
for (const [key, kit] of Object.entries(KITS)) {
  const r = computeRanges(15, 'forex_major', 0, 1.0);
  applyDynamicSteps(r);
  applyConstrainers(r);
  const patches = buildPatchList(r, kit.key);
  const blockKeys = new Set();
  for (const p of patches) for (const b of p.blocks) blockKeys.add(b);
  const indCount = Object.keys(INDICATORS).filter(k => INDICATORS[k].kit?.includes(kit.key)).length;
  console.log(`  ${kit.label.padEnd(20)} ${patches.length} patches  ${blockKeys.size} block keys  (${indCount} indicators in kit)`);
}
const rAll = computeRanges(15, 'forex_major', 0, 1.0);
applyDynamicSteps(rAll);
applyConstrainers(rAll);
console.log('  ' + 'Todos (sin kit)'.padEnd(20) + `${buildPatchList(rAll).length} patches  118 block keys`);
