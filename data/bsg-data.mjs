// ── BSG-DATA: fuente única de verdad para constantes del proyecto ─────────
// Este archivo se importa desde:
//   • index.html  → vía data/bsg-data.js (browser, asigna window.BSG_DATA)
//   • tests/lib_bsg.mjs → vía `import { ... } from '../data/bsg-data.mjs'`
//
// Antes de este refactor (F3.1) las constantes estaban duplicadas en
// index.html (L489-988) y en tests/lib_bsg.mjs (L23-205). Un cambio en
// una debía replicarse en la otra, con riesgo de drift.
//
// Editar SOLO este archivo. La forma de cada constante está documentada
// en docs/INDICATORS.md (INDICATORS) y en el bloque de comentarios de
// cada sección abajo.

// ── SYMBOL_LIST ────────────────────────────────────────────────────────────
// Categorías de activos hardcoded. Para añadir un símbolo custom sin editar
// este archivo, usar la UI de F1.1 (input ⭐ Ticker libre) — persiste en
// localStorage bajo bsg.customSyms.v1.
export const SYMBOL_LIST = {
  'Forex Majors': [
    {sym:'EURUSD',name:'Euro / US Dollar',       type:'forex_major'},
    {sym:'GBPUSD',name:'Pound / US Dollar',      type:'forex_major'},
    {sym:'USDJPY',name:'US Dollar / Yen',        type:'forex_major'},
    {sym:'USDCHF',name:'US Dollar / Franc',      type:'forex_major'},
    {sym:'AUDUSD',name:'Australian / US Dollar', type:'forex_major'},
    {sym:'USDCAD',name:'US Dollar / Canadian',   type:'forex_major'},
    {sym:'NZDUSD',name:'New Zealand / US Dollar',type:'forex_major'},
  ],
  'Forex Menores': [
    {sym:'EURGBP',name:'Euro / Pound',      type:'forex_minor'},
    {sym:'EURJPY',name:'Euro / Yen',        type:'forex_minor'},
    {sym:'GBPJPY',name:'Pound / Yen',       type:'forex_minor'},
    {sym:'EURCHF',name:'Euro / Franc',      type:'forex_minor'},
    {sym:'AUDCAD',name:'AUD / Canadian',    type:'forex_minor'},
    {sym:'AUDNZD',name:'AUD / NZD',         type:'forex_minor'},
    {sym:'CADJPY',name:'Canadian / Yen',    type:'forex_minor'},
    {sym:'GBPCHF',name:'Pound / Franc',     type:'forex_minor'},
    {sym:'NZDCAD',name:'NZD / Canadian',    type:'forex_minor'},
    {sym:'NZDCHF',name:'NZD / Franc',       type:'forex_minor'},
    {sym:'NZDJPY',name:'NZD / Yen',         type:'forex_minor'},
    {sym:'AUDJPY',name:'AUD / Yen',         type:'forex_minor'},
    {sym:'AUDCHF',name:'AUD / Franc',       type:'forex_minor'},
    {sym:'CADCHF',name:'Canadian / Franc',  type:'forex_minor'},
    {sym:'EURCAD',name:'Euro / Canadian',   type:'forex_minor'},
    {sym:'EURNZD',name:'Euro / NZD',        type:'forex_minor'},
    {sym:'GBPCAD',name:'Pound / Canadian',  type:'forex_minor'},
  ],
  'Futuros': [
    {sym:'NQ',  name:'Nasdaq 100 Futures',  type:'index'},
    {sym:'ES',  name:'S&P 500 Futures',     type:'index'},
    {sym:'YM',  name:'Dow Jones Futures',   type:'index'},
    {sym:'RTY', name:'Russell 2000 Futures',type:'index'},
    {sym:'CL',  name:'Crude Oil Futures',   type:'commodity'},
    {sym:'GC',  name:'Gold Futures',        type:'commodity'},
    {sym:'SI',  name:'Silver Futures',      type:'commodity'},
    {sym:'NG',  name:'Natural Gas Futures', type:'commodity'},
    {sym:'ZB',  name:'T-Bond Futures',      type:'index'},
    {sym:'MNQ', name:'Micro Nasdaq Futures',type:'index'},
    {sym:'MES', name:'Micro S&P Futures',   type:'index'},
    {sym:'6B',  name:'British Pound Futures',type:'forex_minor'},
    {sym:'6E',  name:'Euro FX Futures',      type:'forex_minor'},
    {sym:'6J',  name:'Japanese Yen Futures', type:'forex_minor'},
    {sym:'6A',  name:'Australian Dollar Futures',type:'forex_minor'},
    {sym:'6C',  name:'Canadian Dollar Futures', type:'forex_minor'},
    {sym:'HG',  name:'Copper Futures',      type:'commodity'},
    {sym:'PL',  name:'Platinum Futures',    type:'commodity'},
    {sym:'PA',  name:'Palladium Futures',   type:'commodity'},
  ],
  'Crypto': [
    {sym:'BTCUSD',name:'Bitcoin / USD',  type:'crypto'},
    {sym:'ETHUSD',name:'Ethereum / USD', type:'crypto'},
    {sym:'XRPUSD',name:'Ripple / USD',   type:'crypto'},
    {sym:'SOLUSD',name:'Solana / USD',   type:'crypto'},
    {sym:'BNBUSD',name:'BNB / USD',      type:'crypto'},
    {sym:'ADAUSD',name:'Cardano / USD',  type:'crypto'},
  ],
  'Índices CFD': [
    {sym:'SPX500',name:'S&P 500 CFD',    type:'index'},
    {sym:'US100', name:'Nasdaq 100 CFD', type:'index'},
    {sym:'US30',  name:'Dow Jones CFD',  type:'index'},
    {sym:'GER40', name:'DAX 40 CFD',     type:'index'},
    {sym:'UK100', name:'FTSE 100 CFD',   type:'index'},
    {sym:'JPN225',name:'Nikkei 225 CFD', type:'index'},
    {sym:'FRA40', name:'CAC 40 CFD',     type:'index'},
    {sym:'AUS200',name:'ASX 200 CFD',    type:'index'},
    {sym:'ESP35', name:'IBEX 35 CFD',    type:'index'},
    {sym:'HK50',  name:'Hang Seng CFD',  type:'index'},
    {sym:'EUSTX50',name:'Euro Stoxx 50 CFD', type:'index'},
  ],
  'Materias Primas': [
    {sym:'XAUUSD',name:'Gold / USD',       type:'commodity'},
    {sym:'XAGUSD',name:'Silver / USD',     type:'commodity'},
    {sym:'XTIUSD',name:'WTI Oil / USD',    type:'commodity'},
    {sym:'XBRUSD',name:'Brent Oil / USD',  type:'commodity'},
    {sym:'NATGAS',name:'Natural Gas',      type:'commodity'},
    {sym:'XPDUSD',name:'Palladium / USD',  type:'commodity'},
    {sym:'XPTUSD',name:'Platinum / USD',   type:'commodity'},
    {sym:'XCUUSD',name:'Copper / USD',     type:'commodity'},
  ],
  'Acciones': [
    {sym:'AAPL', name:'Apple Inc.',         type:'stock'},
    {sym:'TSLA', name:'Tesla Inc.',         type:'stock'},
    {sym:'MSFT', name:'Microsoft Corp.',    type:'stock'},
    {sym:'GOOGL',name:'Alphabet (Google)',  type:'stock'},
    {sym:'AMZN', name:'Amazon.com Inc.',    type:'stock'},
    {sym:'NVDA', name:'NVIDIA Corp.',       type:'stock'},
    {sym:'META', name:'Meta Platforms',     type:'stock'},
    {sym:'NFLX', name:'Netflix Inc.',       type:'stock'},
    {sym:'AMD',  name:'Advanced Micro Devices',type:'stock'},
    {sym:'JPM',  name:'JPMorgan Chase',     type:'stock'},
    {sym:'V',    name:'Visa Inc.',          type:'stock'},
    {sym:'JNJ',  name:'Johnson & Johnson',  type:'stock'},
    {sym:'KO',   name:'Coca-Cola Co.',      type:'stock'},
    {sym:'DIS',  name:'Walt Disney Co.',    type:'stock'},
    {sym:'INTC', name:'Intel Corp.',        type:'stock'},
  ],
};

// ── TF_OPTIONS ─────────────────────────────────────────────────────────────
// Timeframes disponibles. El campo `mins` se usa para computar tfMult en
// computeRanges(). Añadir un nuevo TF requiere también actualizar
// recommendedTFs en los strategy modes si querés sugerencia automática.
export const TF_OPTIONS = [
  {label:'M1',mins:1},{label:'M5',mins:5},{label:'M15',mins:15},
  {label:'M30',mins:30},{label:'H1',mins:60},{label:'H4',mins:240},
  {label:'D1',mins:1440},{label:'W1',mins:10080},
];

// ── STRATEGY MODES ─────────────────────────────────────────────────────────
// Multiplicador de periodos: scalping usa periodos cortos, position usa largos.
// Se combina con tfMult: effMult = tfMult * strategyMult
// suggestedTF acepta "M1-M5" (rango) o "W1+" (mínimo).
export const STRATEGY_MODES = {
  scalping: { key:'scalping', label:'Scalping',    mult:0.5, suggestedTF:'M1-M5',  icon:'⚡' },
  day:      { key:'day',      label:'Day Trading', mult:1.0, suggestedTF:'M15-H1', icon:'☀'  },
  swing:    { key:'swing',    label:'Swing',       mult:1.8, suggestedTF:'H4-D1',  icon:'🌊' },
  position: { key:'position', label:'Position',    mult:3.0, suggestedTF:'W1+',    icon:'🏔' },
};

// ── INDICATORS ─────────────────────────────────────────────────────────────
// Tabla declarativa de indicadores. Ver docs/INDICATORS.md para el schema
// completo, lista de range specs disponibles en computeRanges(), y
// plantilla copy/paste para añadir uno nuevo.
//
// buildPatchList() itera esta tabla y produce la lista de patches.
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
    params: { '#VWAPPeriod#': { blocks: ['Indicators.VWAP'], range: 'vwap.period' } },
  },
  avwap: {
    label: 'AnchoredVWAP',
    blocks: ['Indicators.AnchoredVWAP','AnchoredVWAPFalling','AnchoredVWAPRising','CloseAboveAnchoredVWAP','CloseBelowAnchoredVWAP','FastAnchoredVWAPAboveSlowAnchoredVWAP','FastAnchoredVWAPBelowSlowAnchoredVWAP'],
    kit: ['breakout', 'volatility'],
    params: { '#StdDevMult#': { blocks: ['Indicators.AnchoredVWAP'], range: 'avwap.stdDev' } },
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
    // DeMarker, GannHiLo, ROC, WilliamsPR, Reflex, UlcerIndex, BearsPower,
    // BullsPower, Momentum, StdDev, Vortex, Aroon — todos comparten #Period#
    label: 'Generic Oscillators',
    blocks: ['Indicators.DeMarker','Indicators.GannHiLo','Indicators.ROC','Indicators.WilliamsPR','Indicators.Reflex','Indicators.UlcerIndex','Indicators.BearsPower','Indicators.BullsPower','Indicators.Momentum','Indicators.StdDev','Indicators.Vortex','Indicators.Aroon'],
    kit: ['reversion', 'breakout', 'volatility'],
    params: { '#Period#': { range: 'generic.period' } },
  },
  maAdvanced: {
    // LinearRegression, LWMA, SMMA, HullMovingAverage — periodo tipo MA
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

// ── INDICATOR KITS ─────────────────────────────────────────────────────────
// Metadata pura. El filtrado real usa INDICATORS[i].kit.includes(kitKey).
// indicatorKeys se deriva automáticamente después.
export const KITS = {
  trend: {
    key: 'trend', label: 'Trend Following', icon: '📈',
    desc: 'ADX, ATR, MAs, SuperTrend, Ichimoku, ParabolicSAR',
  },
  reversion: {
    key: 'reversion', label: 'Mean Reversion', icon: '🔄',
    desc: 'CCI, RSI, Stoch, BB, Williams%, DeMarker, ROC, KC',
  },
  breakout: {
    key: 'breakout', label: 'Breakout', icon: '🚀',
    desc: 'BB, ATR, KC, VWAP, AnchoredVWAP, StdDev',
  },
  volatility: {
    key: 'volatility', label: 'Volatility', icon: '〰',
    desc: 'ATR, BB, KC, StdDev, AnchoredVWAP, WaveTrend, QQE',
  },
};

// Auto-derivar la lista de indicator keys por kit
Object.values(KITS).forEach(kit => {
  kit.indicatorKeys = Object.keys(INDICATORS).filter(k => INDICATORS[k].kit?.includes(kit.key));
});

// ── TYPE_NAMES ─────────────────────────────────────────────────────────────
// Nombres legibles para el `type` de cada símbolo (usado en UI y JSON export).
export const TYPE_NAMES = {
  forex_major:'Forex Major', forex_minor:'Forex Minor', index:'Índice / Futuro',
  crypto:'Crypto', commodity:'Materia Prima', stock:'Acción',
};

// ── IND_NAME ───────────────────────────────────────────────────────────────
// Mapeo de placeholder SQX → nombre legible mostrado en la tabla UI.
// Si añadís un placeholder nuevo a INDICATORS, agregalo acá también.
export const IND_NAME = {
  '#Period#':'Período','#KPeriod#':'K Period','#DPeriod#':'D Period',
  '#Slowing#':'Slowing','#Fast#':'Fast','#Slow#':'Slow','#Smooth#':'Smooth',
  '#Deviation#':'Desviación','#FastEMA#':'Fast EMA','#SlowEMA#':'Slow EMA',
  '#SignalPeriod#':'Signal Period','#VWAPPeriod#':'VWAP Period',
  '#StdDevMult#':'StdDev Mult','#Step#':'Step','#Maximum#':'Maximum',
  '#Level#':'Level','#TenkanPeriod#':'Tenkan','#KijunPeriod#':'Kijun',
  '#SenkouPeriod#':'Senkou','#ERPeriod#':'ER Period','#ShortPeriod#':'Short',
  '#LongPeriod#':'Long','#ChannelLength#':'Channel','#AverageLength#':'Average',
  '#StochPeriod#':'Stoch Period','#FastPeriod#':'Fast Period','#SlowPeriod#':'Slow Period',
  '#Gamma#':'Gamma','#ATRPeriod#':'ATR Period','#Length#':'Length',
  '#RSIPeriod#':'RSI Period',
};