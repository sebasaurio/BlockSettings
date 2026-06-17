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

function buildPatchList(r, kitFilter=null) {
  const CCI_ALL   = ['CCIChangesDown','CCIChangesUp','CCIRising','CCIFalling','CCIHigher','CCILower','CCICrossUp','CCICrossDown','Indicators.CCI','WoodiesCCIZeroLineBreakDown','WoodiesCCIZeroLineBreakUP'];
  const RSI_ALL   = ['RSIChangesDown','RSIChangesUp','RSIRising','RSIFalling','RSIHigher','RSILower','RSICrossUp','RSICrossDown','Indicators.RSI'];
  const STOCH_ALL = ['StochFastKDown','StochFastKUp','StochSlowDChangesDown','StochSlowDChangesUp','StochSlowDRising','StochSlowDFalling','StochSlowDHigher','StochSlowDLower','StochFastKCrossUp','StochFastKCrossDown','StochSlowDCrossUp','StochSlowDCrossDown','Indicators.Stochastic'];
  const MACD_ALL  = ['MACDMainChangesDown','MACDMainChangesUp','MACDMainCrossAbove','MACDMainCrossBelow','MACDMainCrossAboveSignal','MACDMainCrossBelowSignal','MACDMainCrossAboveZero','MACDMainCrossBelowZero','MACDMainFalling','MACDMainRising','MACDMainHigher','MACDMainLower','MACDSignalFalling','MACDSignalRising','Indicators.MACD'];
  const BB_ALL    = ['Indicators.BollingerBands','Stop/Limit Price Levels.BollingerBands'];
  const ATR_ALL   = ['ATRChangesDown','ATRChangesUp','ATRRising','ATRFalling','ATRHigher','ATRLower','ATRCrossUp','ATRCrossDown','Indicators.ATR','Indicators.MTATR','Stop/Limit Price Ranges.ATR','Stop/Limit Price Ranges.MTATR'];
  const MA_ALL    = ['Indicators.SMA','Indicators.EMA','Indicators.TEMA'];
  const ADX_ALL   = ['ADXChangesDown','ADXChangesUp','ADXRising','ADXFalling','ADXHigher','ADXLower','ADXCrossUp','ADXCrossDown','Indicators.ADX'];
  const VWAP_ALL  = ['Indicators.VWAP','CloseAboveVWAP','CloseBelowVWAP','VWAPFalling','VWAPRising','FastVWAPAboveSlowVWAP','FastVWAPBelowSlowVWAP'];
  const AVWAP_ALL = ['Indicators.AnchoredVWAP','AnchoredVWAPFalling','AnchoredVWAPRising','CloseAboveAnchoredVWAP','CloseBelowAnchoredVWAP','FastAnchoredVWAPAboveSlowAnchoredVWAP','FastAnchoredVWAPBelowSlowAnchoredVWAP'];
  const PSAR_ALL  = ['Indicators.ParabolicSAR','PSARBarHigher','PSARBarLower','Stop/Limit Price Levels.ParabolicSAR'];
  const all = [
    {blocks:CCI_ALL,   param:'#Period#',    range:r.cci.period},
    {blocks:['CCIHigher','CCILower','CCICrossUp','CCICrossDown'],param:'#Level#',range:{min:-r.cci.level.max,max:r.cci.level.max,step:r.cci.level.step}},
    {blocks:RSI_ALL,   param:'#Period#',    range:r.rsi.period},
    {blocks:STOCH_ALL, param:'#KPeriod#',   range:r.stoch.kPeriod},
    {blocks:STOCH_ALL, param:'#DPeriod#',   range:r.stoch.dPeriod},
    {blocks:STOCH_ALL, param:'#Slowing#',   range:r.stoch.slowing},
    {blocks:MACD_ALL,  param:'#Fast#',      range:r.macd.fast},
    {blocks:MACD_ALL,  param:'#Slow#',      range:r.macd.slow},
    {blocks:MACD_ALL,  param:'#Smooth#',    range:r.macd.smooth},
    {blocks:BB_ALL,    param:'#Period#',    range:r.bb.period},
    {blocks:BB_ALL,    param:'#Deviation#', range:r.bb.deviation},
    {blocks:ATR_ALL,   param:'#Period#',    range:r.atr.period},
    {blocks:MA_ALL,    param:'#Period#',    range:r.ma.period},
    {blocks:ADX_ALL,   param:'#Period#',    range:r.adx.period},
    {blocks:VWAP_ALL,  param:'#VWAPPeriod#',range:r.vwap.period},
    {blocks:AVWAP_ALL, param:'#StdDevMult#',range:r.avwap.stdDev},
    {blocks:PSAR_ALL,  param:'#Step#',      range:r.psar.step},
    {blocks:PSAR_ALL,  param:'#Maximum#',   range:r.psar.maximum},
    {blocks:['Indicators.DeMarker','Indicators.GannHiLo','Indicators.ROC','Indicators.WilliamsPR','Indicators.Reflex','Indicators.UlcerIndex','Indicators.BearsPower','Indicators.BullsPower','Indicators.Momentum','Indicators.StdDev','Indicators.Vortex','Indicators.Aroon'],param:'#Period#',range:r.generic.period},
    {blocks:['Indicators.LinearRegression','Indicators.LWMA','Indicators.SMMA','Indicators.HullMovingAverage'],param:'#Period#',range:r.ma.period},
    {blocks:['Indicators.OSMA'],param:'#FastEMA#',     range:r.macd.fast},
    {blocks:['Indicators.OSMA'],param:'#SlowEMA#',     range:r.macd.slow},
    {blocks:['Indicators.OSMA'],param:'#SignalPeriod#',range:r.macd.smooth},
    {blocks:['Indicators.QQE'],        param:'#RSIPeriod#',   range:r.rsi.period},
    {blocks:['Indicators.SuperTrend'], param:'#ATRPeriod#',   range:r.atr.period},
    {blocks:['Indicators.KeltnerChannel'],param:'#Period#',   range:r.atr.period},
    {blocks:['Indicators.KeltnerChannel'],param:'#Deviation#',range:r.bb.deviation},
    {blocks:['Indicators.WaveTrend'],  param:'#ChannelLength#',range:r.wavetrend.channel},
    {blocks:['Indicators.WaveTrend'],  param:'#AverageLength#',range:r.wavetrend.average},
    {blocks:['Indicators.Ichimoku'],   param:'#TenkanPeriod#',range:r.ichimoku.tenkan},
    {blocks:['Indicators.Ichimoku'],   param:'#KijunPeriod#', range:r.ichimoku.kijun},
    {blocks:['Indicators.Ichimoku'],   param:'#SenkouPeriod#',range:r.ichimoku.senkou},
    {blocks:['Indicators.KAMA'],       param:'#ERPeriod#',    range:r.kama.er},
    {blocks:['Indicators.KAMA'],       param:'#ShortPeriod#', range:r.kama.short},
    {blocks:['Indicators.KAMA'],       param:'#LongPeriod#',  range:r.kama.long},
    {blocks:['Indicators.SchaffTrendCycle'],param:'#StochPeriod#',range:r.stc.stoch},
    {blocks:['Indicators.SchaffTrendCycle'],param:'#FastPeriod#', range:r.stc.fast},
    {blocks:['Indicators.SchaffTrendCycle'],param:'#SlowPeriod#', range:r.stc.slow},
    {blocks:['Indicators.LaguerreRSI'],param:'#Gamma#',       range:r.laguerre.gamma},
    {blocks:['Indicators.SRPercentRank'],param:'#Length#',    range:r.generic.period},
    {blocks:['Indicators.SRPercentRank'],param:'#ATRPeriod#', range:r.atr.period},
  ];
  if (!kitFilter) return all;
  return all.filter(p => patchMatchesKit(p, kitFilter));
}

function escRe(s){ return s.replace(/[.*+?^${}()|[\]\\\/]/g,'\\$&'); }

const STRATEGY_MODES = {
  scalping: { key:'scalping', label:'Scalping',    mult:0.5, suggestedTF:'M1-M5' },
  day:      { key:'day',      label:'Day Trading', mult:1.0, suggestedTF:'M15-H1' },
  swing:    { key:'swing',    label:'Swing',       mult:1.8, suggestedTF:'H4-D1' },
  position: { key:'position', label:'Position',    mult:3.0, suggestedTF:'W1+' },
};
const KITS = {
  trend:      { key:'trend',      label:'Trend Following', indicators:['ADX','ATR','SMA','EMA','TEMA','SuperTrend','Ichimoku','ParabolicSAR','Aroon','Vortex','HullMovingAverage','LinearRegression','LWMA','SMMA'] },
  reversion:  { key:'reversion',  label:'Mean Reversion', indicators:['CCI','RSI','Stochastic','BollingerBands','WilliamsPR','DeMarker','ROC','Momentum','KeltnerChannel','LaguerreRSI','SchaffTrendCycle','SRPercentRank'] },
  breakout:   { key:'breakout',   label:'Breakout',        indicators:['BollingerBands','ATR','KeltnerChannel','VWAP','AnchoredVWAP','StdDev','UlcerIndex'] },
  volatility: { key:'volatility', label:'Volatility',      indicators:['ATR','BollingerBands','KeltnerChannel','StdDev','AnchoredVWAP','UlcerIndex','MTATR','WaveTrend','QQE'] },
};
const KIT_ALIASES = {
  'MTATR': 'ATR', 'PSARBarHigher': 'ParabolicSAR', 'PSARBarLower': 'ParabolicSAR',
  'WoodiesCCIZeroLineBreakDown': 'CCI', 'WoodiesCCIZeroLineBreakUP': 'CCI',
  'StochFastKDown': 'Stochastic', 'StochFastKUp': 'Stochastic',
  'StochSlowDChangesDown': 'Stochastic', 'StochSlowDChangesUp': 'Stochastic',
  'StochSlowDRising': 'Stochastic', 'StochSlowDFalling': 'Stochastic',
  'StochSlowDHigher': 'Stochastic', 'StochSlowDLower': 'Stochastic',
  'StochFastKCrossUp': 'Stochastic', 'StochFastKCrossDown': 'Stochastic',
  'StochSlowDCrossUp': 'Stochastic', 'StochSlowDCrossDown': 'Stochastic',
};
function patchMatchesKit(patch, kitIndicators) {
  return patch.blocks.some(b => {
    const k = b.replace(/^(?:Indicators\.|Stop\/Limit Price (?:Levels|Ranges)\.)/, '');
    if (kitIndicators.includes(k)) return true;
    if (kitIndicators.some(ind => k.startsWith(ind))) return true;
    const aliased = KIT_ALIASES[k];
    return aliased ? kitIndicators.includes(aliased) : false;
  });
}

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
  console.log(`  ${mode.label.padEnd(12)} sm=${mode.mult}x  effMult=${r._effMult.toFixed(2)}  CCI period: ${r.cci.period.min}-${r.cci.period.max}, RSI: ${r.rsi.period.min}-${r.rsi.period.max}, MA: ${r.ma.period.min}-${r.ma.period.max}`);
}

// ── KIT FILTER TEST ──────────────────────────────────────────────────────
console.log('\n\n═══ KIT FILTER COMPARISON (USDJPY M15) ═══');
for (const [key, kit] of Object.entries(KITS)) {
  const r = computeRanges(15, 'forex_major', 0, 1.0);
  const patches = buildPatchList(r, kit.indicators);
  const blockKeys = new Set();
  for (const p of patches) for (const b of p.blocks) blockKeys.add(b);
  console.log(`  ${kit.label.padEnd(20)} ${patches.length} patches  ${blockKeys.size} block keys  (${kit.indicators.length} indicators in kit)`);
}
console.log('  ' + 'Todos (sin kit)'.padEnd(20) + `${buildPatchList(computeRanges(15, 'forex_major', 0, 1.0)).length} patches  118 block keys`);
