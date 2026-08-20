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
    blocks: ['MACDMainChangesDown','MACDMainChangesUp','MACDMainCrossAbove','MACDMainCrossBelow','MACDMainCrossAboveSignal','MACDMainCrossBelowSignal','MACDMainCrossAboveZero','MACDMainCrossBelowZero','MACDMainFalling','MACDMainRising','MACDMainHigher','MACDMainHigherSignal','MACDMainHigherZero','MACDMainLower','MACDMainLowerSignal','MACDMainLowerZero','MACDSignalFalling','MACDSignalRising','Indicators.MACD'],
    kit: ['trend'],
    params: {
      '#Fast#':   { range: 'macd.fast' },
      '#Slow#':   { range: 'macd.slow' },
      '#Smooth#': { range: 'macd.smooth' },
    },
  },
  bb: {
    label: 'BollingerBands',
    blocks: [
      'Indicators.BollingerBands','Stop/Limit Price Levels.BollingerBands',
      // BB bar/event blocks
      'BBBarClosesAboveUp','BBBarClosesAboveDown','BBBarClosesBelowUp','BBBarClosesBelowDown',
      'BBBarOpensAboveUp','BBBarOpensAboveUpAfterOpenBelow',
      'BBBarOpensAboveDown','BBBarOpensAboveDownAfterOpenBelow',
      'BBBarOpensBelowUp','BBBarOpensBelowUpAfterOpenAbove',
      'BBBarOpensBelowDown','BBBarOpensBelowDownAfterOpenAbove',
      // BB level falling/rising
      'BBUpperFalling','BBUpperRising','BBLowerFalling','BBLowerRising',
    ],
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
    // FastVWAPAboveSlowVWAP / FastVWAPBelowSlowVWAP removidos: tienen
    // #FastPeriod#/#SlowPeriod# propios, no #VWAPPeriod#. Movidos a
    // BLOCK_CATALOG.indicatorFamilyAux.
    blocks: ['Indicators.VWAP','CloseAboveVWAP','CloseBelowVWAP','VWAPFalling','VWAPRising'],
    kit: ['breakout'],
    params: { '#VWAPPeriod#': { blocks: ['Indicators.VWAP'], range: 'vwap.period' } },
  },
  avwap: {
    label: 'AnchoredVWAP',
    // FastAnchoredVWAP* movidos a BLOCK_CATALOG (tienen #Fast/SlowStdDevMult# propios).
    blocks: ['Indicators.AnchoredVWAP','AnchoredVWAPFalling','AnchoredVWAPRising','CloseAboveAnchoredVWAP','CloseBelowAnchoredVWAP'],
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
    // BullsPower, Momentum, StdDev, Vortex, Aroon — todos comparten #Period#.
    // Los sub-bloques directionales de cada familia están en entradas dedicadas
    // (wpr, roc_formal, momentum_signal, stdev_signal, vortex_signal, etc.);
    // aquí solo los `Indicators.X` calculator blocks sin sub-bloques dedicated.
    //
    // NOTA: bloques cross-familia o trend-helpers sin #Period# (IsDowntrend,
    // FastReflexCross*, etc.) van en BLOCK_CATALOG.indicatorFamilyAux.
    label: 'Generic Oscillators',
    blocks: [
      'Indicators.DeMarker','Indicators.GannHiLo','Indicators.ROC','Indicators.WilliamsPR',
      'Indicators.Reflex','Indicators.UlcerIndex','Indicators.BearsPower','Indicators.BullsPower',
      'Indicators.Momentum','Indicators.StdDev','Indicators.Vortex','Indicators.Aroon',
      // DeMarker sub-bloques (DEM* / DICross* / DIPlus* / DIMinus*)
      'DEMChangesDown','DEMChangesUp','DEMCrossDown','DEMCrossUp','DEMFalling','DEMRising','DEMHigher','DEMLower',
      'DICrossDown','DICrossUp',
      'DIPlusChangesDown','DIPlusChangesUp','DIPlusFalling','DIPlusRising','DIPlusHigher','DIPlusLower',
      'DIMinusChangesDown','DIMinusChangesUp','DIMinusFalling','DIMinusRising',
      // StdDev directionals
      'StdDevChangesDown','StdDevChangesUp','StdDevCrossDown','StdDevCrossUp','StdDevFalling','StdDevRising','StdDevHigher','StdDevLower',
      // Momentum directionals
      'MomChangesDown','MomChangesUp','MomCrossDown','MomCrossUp','MomFalling','MomRising','MomHigher','MomLower',
      // Reflex directionals
      'ReflexChangesDirectionDown','ReflexChangesDirectionUP','ReflexFalling','ReflexRising',
      // UlcerIndex directionals
      'UlcerIndexDownBelowSafeLevel','UlcerIndexDownRising','UlcerIndexUPBelowSafeLevel','UlcerIndexUPRising',
    ],
    kit: ['reversion', 'breakout', 'volatility'],
    params: { '#Period#': { range: 'generic.period' } },
  },
  maAdvanced: {
    // LinearRegression, LWMA, SMMA, HullMovingAverage — periodo tipo MA
    label: 'MA Advanced',
    blocks: [
      'Indicators.LinearRegression','Indicators.LWMA','Indicators.SMMA','Indicators.HullMovingAverage',
      // HMA directionals
      'HMAChangesDown','HMAChangesUP','HMAFalling','HMARising',
      // MA directionals
      'MAFalling','MARising',
      // LinReg event blocks (tienen #Period#)
      'LinRegBarClosesAbove','LinRegBarClosesBelow',
      'LinRegBarOpensAbove','LinRegBarOpensAboveAfterOpenBelow',
      'LinRegBarOpensBelow','LinRegBarOpensBelowAfterOpenAbove',
      'LinRegFalling','LinRegRising',
    ],
    kit: ['trend'],
    params: { '#Period#': { range: 'ma.period' } },
  },
  osma: {
    label: 'OSMA',
    blocks: ['Indicators.OSMA','OSMAChangesDown','OSMAChangesUp','OSMACrossZeroDown','OSMACrossZeroUp','OSMAFalling','OSMARising','OSMAHigherZero','OSMALowerZero'],
    kit: ['trend'],
    params: {
      '#FastEMA#':     { range: 'macd.fast' },
      '#SlowEMA#':     { range: 'macd.slow' },
      '#SignalPeriod#': { range: 'macd.smooth' },
    },
  },
  qqe: {
    label: 'QQE',
    blocks: [
      'Indicators.QQE',
      // QQEValue1 family
      'QQEValue1ChangesDown','QQEValue1ChangesUp',
      'QQEValue1CrossAbove','QQEValue1CrossAboveValue2','QQEValue1CrossBelow','QQEValue1CrossBelowValue2',
      'QQEValue1Falling','QQEValue1Rising','QQEValue1Higher','QQEValue1HigherValue2','QQEValue1Lower','QQEValue1LowerValue2',
      // QQEValue2 family
      'QQEValue2Falling','QQEValue2Rising',
    ],
    kit: ['volatility'],
    params: { '#RSIPeriod#': { range: 'rsi.period' } },
  },
  supertrend: {
    label: 'SuperTrend',
    blocks: ['Indicators.SuperTrend','SuperTrendUPTrend','SuperTrendDownTrend','SuperTrendInRange','BarClosesAboveSuperTrend','BarClosesBelowSuperTrend'],
    kit: ['trend'],
    params: { '#ATRPeriod#': { range: 'atr.period' } },
  },
  kc: {
    label: 'KeltnerChannel',
    blocks: [
      'Indicators.KeltnerChannel',
      // KC bar/event blocks
      'KCBarClosesAboveUpper','KCBarClosesAboveLower','KCBarClosesBelowUpper','KCBarClosesBelowLower',
      'KCBarOpensAboveUpper','KCBarOpensAboveUpperAfterOpenBelow',
      'KCBarOpensAboveLower','KCBarOpensAboveLowerAfterOpenBelow',
      'KCBarOpensBelowUpper','KCBarOpensBelowUpperAfterOpenAbove',
      'KCBarOpensBelowLower','KCBarOpensBelowLowerAfterOpenAbove',
      // KC level rising/falling
      'KCUpperFalling','KCUpperRising','KCLowerFalling','KCLowerRising',
    ],
    kit: ['reversion', 'breakout', 'volatility'],
    params: {
      '#Period#':    { range: 'atr.period' },
      '#Deviation#': { range: 'bb.deviation' },
    },
  },
  wavetrend: {
    label: 'WaveTrend',
    blocks: [
      'Indicators.WaveTrend',
      // WaveTrendMain signal family
      'WaveTrendMainChangesDown','WaveTrendMainChangesUp',
      'WaveTrendMainCrossAbove','WaveTrendMainCrossAboveSignal','WaveTrendMainCrossAboveZero',
      'WaveTrendMainCrossBelow','WaveTrendMainCrossBelowSignal','WaveTrendMainCrossBelowZero',
      'WaveTrendMainFalling','WaveTrendMainRising',
      'WaveTrendMainHigher','WaveTrendMainHigherSignal','WaveTrendMainHigherZero',
      'WaveTrendMainLower','WaveTrendMainLowerSignal','WaveTrendMainLowerZero',
      // WaveTrendSignal
      'WaveTrendSignalFalling','WaveTrendSignalRising',
    ],
    kit: ['volatility'],
    params: {
      '#ChannelLength#': { range: 'wavetrend.channel' },
      '#AverageLength#': { range: 'wavetrend.average' },
    },
  },
  ichimoku: {
    label: 'Ichimoku',
    blocks: [
      'Indicators.Ichimoku',
      // Ichimoku cross patterns
      'IchimokuTenkanKijunCrossBearish','IchimokuTenkanKijunCrossBullish',
      'IchimokuKijunSenCrossBearish','IchimokuKijunSenCrossBullish',
      'IchimokuSenkouSpanCrossBearish','IchimokuSenkouSpanCrossBullish',
      'IchimokuKumoBreakoutBearish','IchimokuKumoBreakoutBullish',
    ],
    kit: ['trend'],
    params: {
      '#TenkanPeriod#': { range: 'ichimoku.tenkan' },
      '#KijunPeriod#':  { range: 'ichimoku.kijun' },
      '#SenkouPeriod#': { range: 'ichimoku.senkou' },
    },
  },
  kama: {
    label: 'KAMA',
    blocks: ['Indicators.KAMA','KAMAFalling','KAMARising','BarClosesAboveKAMA','BarClosesBelowKAMA'],
    kit: ['trend'],
    params: {
      '#ERPeriod#':    { range: 'kama.er' },
      '#ShortPeriod#': { range: 'kama.short' },
      '#LongPeriod#':  { range: 'kama.long' },
    },
  },
  stc: {
    label: 'SchaffTrendCycle',
    blocks: [
      'Indicators.SchaffTrendCycle',
      // SchaffTrendCycle level crossings
      'SchaffTrendCycleAboveLevel','SchaffTrendCycleBelowLevel',
      'SchaffTrendCycleCrossesAboveLevel','SchaffTrendCycleCrossesBelowLevel',
    ],
    kit: ['reversion'],
    params: {
      '#StochPeriod#': { range: 'stc.stoch' },
      '#FastPeriod#':  { range: 'stc.fast' },
      '#SlowPeriod#':  { range: 'stc.slow' },
    },
  },
  laguerre: {
    label: 'LaguerreRSI',
    blocks: ['Indicators.LaguerreRSI','LaguerreRSIChangesDown','LaguerreRSIChangesUP','LaguerreRSICrossDown','LaguerreRSICrossUP','LaguerreRSIFalling','LaguerreRSIRising'],
    kit: ['reversion'],
    params: { '#Gamma#': { range: 'laguerre.gamma' } },
  },
  srpercentrank: {
    label: 'SRPercentRank',
    blocks: ['Indicators.SRPercentRank','SRPercRankAboveLevel','SRPercRankBelowLevel','SRPercRankAboveLevelXBars','SRPercRankBelowLevelXBars'],
    kit: ['reversion'],
    params: {
      '#Length#':    { range: 'generic.period' },
      '#ATRPeriod#': { range: 'atr.period' },
    },
  },

  // ─── Indicadores nuevos — agregados en F4 (gap coverage) ────────────────

  // AWO — entry eliminada. Los AWO blocks (Indicators.AwesomeOscillator +
  // AWOChanges/Cross/Rising/Falling/Higher/Lower) no tienen <Param key="#Period#">,
  // solo Chart/Shift. Viven en BLOCK_CATALOG.indicatorFamilyAux.

  bep: {
    label: 'BearsPower',
    blocks: ['Indicators.BearsPower','BEPChangesDown','BEPChangesUp','BEPCrossDown','BEPCrossUp','BEPFalling','BEPRising','BEPHigher','BEPLower'],
    kit: ['trend'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  bup: {
    label: 'BullsPower',
    blocks: ['Indicators.BullsPower','BUPChangesDown','BUPChangesUp','BUPCrossDown','BUPCrossUp','BUPFalling','BUPRising','BUPHigher','BUPLower'],
    kit: ['trend'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  mtatr: {
    label: 'MTATR',
    blocks: ['Indicators.MTATR','Stop/Limit Price Ranges.MTATR'],
    kit: ['trend', 'volatility'],
    params: { '#Period#': { range: 'atr.period' } },
  },

  averages_volume: {
    label: 'Volume Signals',
    blocks: ['AvgVolumeFalling','AvgVolumeRising'],
    kit: ['breakout', 'volatility'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  wpr: {
    label: 'Williams %R',
    blocks: ['Indicators.WilliamsPR','WPRChangesDown','WPRChangesUp','WPRCrossDown','WPRCrossUp','WPRFalling','WPRRising','WPRHigher','WPRLower'],
    kit: ['reversion'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  roc_formal: {
    label: 'ROC',
    blocks: ['Indicators.ROC','ROCFalling','ROCRising','ROCAboveLevel','ROCBelowLevel','ROCCrossesAboveLevel','ROCCrossesBelowLevel'],
    kit: ['reversion', 'volatility'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  ker: {
    label: 'KaufmanEfficiencyRatio',
    blocks: ['Indicators.KaufmanEfficiencyRatio','KERaboveLevel','KERbelowLevel'],
    kit: ['trend'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  aroon_signal: {
    label: 'Aroon Signals',
    blocks: ['Indicators.Aroon','AroonCrossesAbove','AroonCrossesBelow','AroonDownRiseFromBottom','AroonFallFromTop','AroonRiseFromBottom','AroonUpFallFromTop'],
    kit: ['trend'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  vortex_signal: {
    label: 'Vortex Signals',
    blocks: ['Indicators.Vortex','VortexChangesTrendDown','VortexChangesTrendUP','VortexDowntrend','VortexUptrend'],
    kit: ['trend', 'volatility'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  linreg_signal: {
    label: 'LinearRegression Signals',
    blocks: ['LinRegBarClosesAbove','LinRegBarClosesBelow','LinRegBarOpensAbove','LinRegBarOpensAboveAfterOpenBelow','LinRegBarOpensBelow','LinRegBarOpensBelowAfterOpenAbove','LinRegFalling','LinRegRising'],
    kit: ['trend'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  gann_signals: {
    label: 'Gann HiLo Signals',
    blocks: ['GannHiLoDownTrend','GannHiLoUPTrend'],
    kit: ['trend'],
    params: { '#Period#': { range: 'generic.period' } },
  },

  maCross: {
    label: 'MA Cross',
    blocks: ['IndicatorAboveMA','IndicatorBelowMA','IndicatorCrossesAboveMA','IndicatorCrossesBelowMA'],
    kit: ['trend'],
    params: { '#Period#': { range: 'ma.period' } },
  },

  maBarLevels: {
    label: 'MA Bar Levels',
    blocks: ['MABarClosesAbove','MABarClosesBelow','MABarOpensAbove','MABarOpensAboveAfterOpenBelow','MABarOpensBelow','MABarOpensBelowAfterOpenAbove'],
    kit: ['trend'],
    params: { '#Period#': { range: 'ma.period' } },
  },

  volAux: {
    label: 'Volume Aux',
    blocks: ['Indicators.AvgVolume'],
    kit: ['breakout'],
    params: { '#Period#': { range: 'generic.period' } },
  },
  kcAux: {
    label: 'MT Keltner Channel',
    blocks: ['Indicators.MTKeltnerChannel'],
    kit: ['volatility'],
    params: { '#Period#': { range: 'atr.period' } },
  },
  rangeAux: {
    label: 'Range Aux',
    blocks: ['Indicators.Highest','Indicators.Lowest'],
    kit: ['reversion', 'breakout'],
    params: { '#Period#': { range: 'generic.period' } },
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

// ── BLOCK_CATALOG ─────────────────────────────────────────────────────────
// Bloques que existen en el SQB base pero no son calibrables: time/session
// blocks, stop/limit levels, position management, logic, etc. Se exponen para
// el tool SQB (validate/info/diff) y para la sección "Blocks at a Glance" de
// la UI, pero NO participan de buildPatchList (no tienen <Param> por bloque
// cuyo rango ajustar según activo/TF).
//
// Cada bloque listado acá DEBE existir en extracted/config.xml o el test
// `tests/test_block_catalog.mjs` falla.
export const BLOCK_CATALOG = {
  time: {
    label: 'Time & Session',
    icon: '🕒',
    desc: 'Bloques de calendario/intra-sesión. Sin <Param> por bloque, no calibrables.',
    blocks: [
      'BarDayOfMonth','BarDayOfWeek','BarDayOfWeekIs','BarDayOfWeekIsNot',
      'BarHour','BarHourIs','BarHourIsBigger','BarHourIsSmaller',
      'BarMinute','BarMonth','BarMonthIs','BarMonthIsNot','BarWeekOfMonth',
      'BarOpensAboveHighestAfterOpenBelow','BarOpensAboveLowestAfterOpenBelow',
      'BarOpensBelowHighestAfterOpenAbove','BarOpensBelowLowestAfterOpenAbove',
      'CurrentDayOfWeek','CurrentDayOfWeekIs',
      'CurrentHour','CurrentHourIs',
      'CurrentMinute','CurrentMinuteIs',
      'CurrentMonth','CurrentMonthIs',
      'IsMonthFirstTradingDay','IsMonthLastTradingDay',
    ],
  },
  prices: {
    label: 'Prices (referencias de precio)',
    icon: '💲',
    desc: 'Referencias de precio raw + daily/weekly/monthly + sesión. Usados como niveles.',
    blocks: [
      'Prices.Ask','Prices.Bid','Prices.Close','Prices.High','Prices.Low','Prices.Open',
      'Prices.CloseD','Prices.CloseM','Prices.CloseW',
      'Prices.HighD','Prices.HighM','Prices.HighW',
      'Prices.LowD','Prices.LowM','Prices.LowW',
      'Prices.OpenD','Prices.OpenM','Prices.OpenW',
      'Prices.SessionClose','Prices.SessionHigh','Prices.SessionLow','Prices.SessionOpen',
      'Prices.HeikenAshiClose','Prices.HeikenAshiHigh','Prices.HeikenAshiLow','Prices.HeikenAshiOpen',
    ],
  },
  stopLimitLevels: {
    label: 'Stop / Limit Price Levels',
    icon: '🛑',
    desc: 'Niveles de SL/TP referenciando precios/indicadores. No calibrables por bloque.',
    blocks: [
      'Stop/Limit Price Levels.AnchoredVWAP',
      'Stop/Limit Price Levels.Ask','Stop/Limit Price Levels.Bid',
      'Stop/Limit Price Levels.Close','Stop/Limit Price Levels.High','Stop/Limit Price Levels.Low','Stop/Limit Price Levels.Open',
      'Stop/Limit Price Levels.CloseD','Stop/Limit Price Levels.HighD','Stop/Limit Price Levels.LowD','Stop/Limit Price Levels.OpenD',
      'Stop/Limit Price Levels.CloseM','Stop/Limit Price Levels.HighM','Stop/Limit Price Levels.LowM','Stop/Limit Price Levels.OpenM',
      'Stop/Limit Price Levels.CloseW','Stop/Limit Price Levels.HighW','Stop/Limit Price Levels.LowW','Stop/Limit Price Levels.OpenW',
      'Stop/Limit Price Levels.SessionClose','Stop/Limit Price Levels.SessionHigh','Stop/Limit Price Levels.SessionLow','Stop/Limit Price Levels.SessionOpen',
      'Stop/Limit Price Levels.EMA','Stop/Limit Price Levels.SMA','Stop/Limit Price Levels.SMMA','Stop/Limit Price Levels.TEMA',
      'Stop/Limit Price Levels.HullMovingAverage','Stop/Limit Price Levels.LWMA','Stop/Limit Price Levels.LinearRegression',
      'Stop/Limit Price Levels.Ichimoku','Stop/Limit Price Levels.SuperTrend','Stop/Limit Price Levels.VWAP',
      'Stop/Limit Price Levels.KAMA','Stop/Limit Price Levels.GannHiLo','Stop/Limit Price Levels.Pivots',
      'Stop/Limit Price Levels.Fibo','Stop/Limit Price Levels.Fractal',
      'Stop/Limit Price Levels.KeltnerChannel','Stop/Limit Price Levels.MTKeltnerChannel',
      'Stop/Limit Price Levels.Highest','Stop/Limit Price Levels.HighestInRange',
      'Stop/Limit Price Levels.Lowest','Stop/Limit Price Levels.LowestInRange',
      'Stop/Limit Price Levels.TPOProfile','Stop/Limit Price Levels.VolumeProfile',
      'Stop/Limit Price Levels.VolumeProfileCustomHours','Stop/Limit Price Levels.VolumeProfileCustomHoursMultiSession',
      'Stop/Limit Price Levels.HeikenAshiClose','Stop/Limit Price Levels.HeikenAshiHigh',
      'Stop/Limit Price Levels.HeikenAshiLow','Stop/Limit Price Levels.HeikenAshiOpen',
    ],
  },
  stopLimitRanges: {
    label: 'Stop / Limit Price Ranges',
    icon: '📏',
    desc: 'Rangos de SL/TP — ancho en pips / ATR / TrueRange / BB.',
    blocks: [
      'Stop/Limit Price Ranges.BBRange','Stop/Limit Price Ranges.BBWidthRatio',
      'Stop/Limit Price Ranges.BarRange','Stop/Limit Price Ranges.BiggestRange',
      'Stop/Limit Price Ranges.FixedPips','Stop/Limit Price Ranges.SmallestRange',
      'Stop/Limit Price Ranges.TrueRange',
    ],
  },
  position: {
    label: 'Position Management',
    icon: '📊',
    desc: 'Reglas de cierre y gestión de posición.',
    blocks: [
      '_ExitRule_',
      'ProfitTarget.ProfitTarget',
      'TrailingStop.TrailingStop','TrailingStop.TrailingActivation',
      'MoveSL2BE.MoveSL2BE','MoveSL2BE.SL2BEAddPips',
      'StopLoss.StopLoss','ExitAfterBars.ExitAfterBars',
      'EnterAtLimit','EnterAtMarket','EnterAtStop','EnterReverseAtMarket',
    ],
  },
  logic: {
    label: 'Logic Helpers',
    icon: '∧',
    desc: 'Comparadores, lógicos booleanos y cruces genéricos.',
    blocks: [
      'AlwaysTrue','AlwaysFalse',
      'CrossesAbove','CrossesBelow',
      'Equals','Not','NotEquals',
      'IsGreater','IsGreaterCount','IsGreaterOrEqual','IsGreaterPercentil',
      'IsLower','IsLowerCount','IsLowerOrEqual','IsLowerPercentil',
    ],
  },
  woodies: {
    label: 'Woodies CCI Sub-Patterns',
    icon: '🪵',
    desc: 'Sub-patrones de Woodies CCI. La familia CCI base ya está en `cci`.',
    blocks: [
      'WoodiesFamirDown','WoodiesFamirUP',
      'WoodiesTrendDown','WoodiesTrendUP',
      'WoodiesVegasTradeDown','WoodiesVegasTradeUP',
      'WoodiesZLRDown','WoodiesZLRUP',
    ],
  },

  // F0.6: bloques que pertenecen a una familia INDICATORS pero no son
  // calibrables (no tienen el <Param> que declaramos en `params`). Aparecen
  // en el SQB base y los listamos para visibilidad en el catálogo, pero no
  // se incluyen en INDICATORS porque buildPatchList generaría patches que la
  // validación post-patch rechazaría ("Param no encontrado").
  indicatorFamilyAux: {
    label: 'Indicator Family Aux (no calibrables)',
    icon: '🧱',
    desc: 'Bloques que pertenecen a familias de INDICATORS pero usan params distintos a Period/Length (multi-period, específicos del bloque, etc). Documentados para visibilidad.',
    blocks: [
      // AWO (no #Period#)
      'AWOChangesDown','AWOChangesUp','AWOCrossDown','AWOCrossUp',
      'AWOFalling','AWORising','AWOHigher','AWOLower',
      // VWAP/AVWAP multi-period (tienen #FastPeriod#, #SlowPeriod#, #Fast/SlowSessionType#, etc.)
      'FastVWAPAboveSlowVWAP','FastVWAPBelowSlowVWAP',
      'FastAnchoredVWAPAboveSlowAnchoredVWAP','FastAnchoredVWAPBelowSlowAnchoredVWAP',
      // Fractals (IsBearish/BullishFractal: #Indicator#, #Bars#, no #Period#)
      'IsBearishFractal','IsBullishFractal',
      // Volume Profile / TPO (params propios)
      'Indicators.VolumeProfileCustomHours','Indicators.VolumeProfileCustomHoursMultiSession','Indicators.TPOProfile',
      'VPValueShiftDown','VPValueShiftUp','VPFallingPOC','VPRisingPOC',
      // Volume Rising/Falling (no #Period#)
      'VolumeFalling','VolumeRising',
      // MA Advanced multi-period
      'FasterHMAIsAboveSlowerHMA','FasterHMAIsBelowSlowerHMA',
      'FastKAMAAboveSlowKAMA','FastKAMABelowSlowKAMA',
      // Range Aux (no #Period#)
      'Indicators.HighestInRange','Indicators.LowestInRange','Indicators.Number',
      // Generic trend-helpers (no #Period# en sus params Chart/Method/Bars)
      'IsDowntrend','IsUptrend','IsFalling','IsRising',
      // Reflex multi-period
      'FastReflexCrossDownSlowReflex','FastReflexCrossUPSlowReflex',
      // Price Action patterns
      'BullishEngulfing','Hammer','ShootingStar','DarkCloud','PiercingLine','Doji',
    ],
  },
};
// Nota: los `CBlock_*` que aparecen en SQBs parcheados NO se incluyen en
// BLOCK_CATALOG porque no existen en el SQB base. Si un usuario los sube,
// `validate` los reporta como "unused SQB blocks", que es el comportamiento
// correcto (son custom de su preset).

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

// ── DIRECTION (Long / Short / Both) ────────────────────────────────────────
// Dirección de trading del builder SQX. El AlgoWizard/Build en SQX permite
// elegir Long, Short o Both; al fijar una dirección solo se usan los bloques
// de señal de ese lado. En este proyecto la dirección FILTRA la calibración
// (buildPatchList solo emite parches para bloques de la dirección elegida).
// NO modifica nodos XML (invariante #6): la dirección real se fija en SQX al
// importar el .sqb.
//
// `DIRECTION_OPTIONS` son las opciones expuestas en la UI/API.
// `blockDirection()` (en data/bsg-core/patch-list.mjs) autodetecta la
// dirección de cada bloque por convención de nombre y aplica los overrides
// manuales de `DIRECTION_OVERRIDES` para los casos ambiguos.
export const DIRECTION_OPTIONS = [
  { key: 'both',  label: 'Ambos',   icon: '⇅', desc: 'Bloques long y short (por defecto)' },
  { key: 'long',  label: 'Solo Longs', icon: '⬆', desc: 'Solo bloques de señal larga / bullish' },
  { key: 'short', label: 'Solo Shorts', icon: '⬇', desc: 'Solo bloques de señal corta / bearish' },
];

// Overrides manuales de dirección por bloque. Cualquier bloque NO listado aquí
// se clasifica por convención de nombre (ver blockDirection en patch-list.mjs).
// Valores: 'long' | 'short' | 'both'.
//
// Nota: `both` incluye bloques calculadora (Indicators.X), comparadores
// lógicos, time/session y gestión de posición (SL/TP) — se calibran en
// cualquier dirección.
export const DIRECTION_OVERRIDES = {
  // Comparadores lógicos genéricos (se usan igual en long y short)
  'CrossesAbove': 'both', 'CrossesBelow': 'both',
  'IsGreater': 'both', 'IsGreaterCount': 'both', 'IsGreaterOrEqual': 'both', 'IsGreaterPercentil': 'both',
  'IsLower': 'both', 'IsLowerCount': 'both', 'IsLowerOrEqual': 'both', 'IsLowerPercentil': 'both',
  // "Changes direction" (suben o bajan) — no es long ni short per se
  'ADXChangesDown': 'both', 'ADXChangesUp': 'both',
  'ATRChangesDown': 'both', 'ATRChangesUp': 'both',
  'CCIChangesDown': 'both', 'CCIChangesUp': 'both',
  'RSIChangesDown': 'both', 'RSIChangesUp': 'both',
  'StochFastKDown': 'both', 'StochFastKUp': 'both',
  'StochSlowDChangesDown': 'both', 'StochSlowDChangesUp': 'both',
  'StochSlowDRising': 'long', 'StochSlowDFalling': 'short',
  'StochSlowDHigher': 'long', 'StochSlowDLower': 'short',
  'MACDMainChangesDown': 'both', 'MACDMainChangesUp': 'both',
  'MACDSignalFalling': 'short', 'MACDSignalRising': 'long',
  'DEMChangesDown': 'both', 'DEMChangesUp': 'both',
  'DICrossDown': 'short', 'DICrossUp': 'long',
  'DIPlusChangesDown': 'both', 'DIPlusChangesUp': 'both',
  'DIPlusFalling': 'short', 'DIPlusRising': 'long', 'DIPlusHigher': 'long', 'DIPlusLower': 'short',
  'DIMinusChangesDown': 'both', 'DIMinusChangesUp': 'both',
  'DIMinusFalling': 'short', 'DIMinusRising': 'long',
  'StdDevChangesDown': 'both', 'StdDevChangesUp': 'both',
  'MomChangesDown': 'both', 'MomChangesUp': 'both',
  'ReflexChangesDirectionDown': 'both', 'ReflexChangesDirectionUP': 'both',
  'HMAChangesDown': 'both', 'HMAChangesUP': 'both',
  'OSMAChangesDown': 'both', 'OSMAChangesUp': 'both',
  'WPRChangesDown': 'both', 'WPRChangesUp': 'both',
  'WPRCrossDown': 'short', 'WPRCrossUp': 'long', 'WPRFalling': 'short', 'WPRRising': 'long', 'WPRHigher': 'long', 'WPRLower': 'short',
  'QQEValue1ChangesDown': 'both', 'QQEValue1ChangesUp': 'both',
  'BEPChangesDown': 'both', 'BEPChangesUp': 'both',
  'BEPCrossDown': 'short', 'BEPCrossUp': 'long', 'BEPFalling': 'short', 'BEPRising': 'long', 'BEPHigher': 'long', 'BEPLower': 'short',
  'BUPChangesDown': 'both', 'BUPChangesUp': 'both',
  'BUPCrossDown': 'short', 'BUPCrossUp': 'long', 'BUPFalling': 'short', 'BUPRising': 'long', 'BUPHigher': 'long', 'BUPLower': 'short',
  'LaguerreRSIChangesDown': 'both', 'LaguerreRSIChangesUP': 'both',
  'LaguerreRSICrossDown': 'short', 'LaguerreRSICrossUP': 'long',
  'AWOChangesDown': 'both', 'AWOChangesUp': 'both',
  'AWOCrossDown': 'short', 'AWOCrossUp': 'long', 'AWOFalling': 'short', 'AWORising': 'long', 'AWOHigher': 'long', 'AWOLower': 'short',
  'VortexChangesTrendDown': 'short', 'VortexChangesTrendUP': 'long',
  'VolumeFalling': 'both', 'VolumeRising': 'both',
  // Genéricos is*/help del catálogo (no direccionales)
  'IsDowntrend': 'short', 'IsUptrend': 'long', 'IsFalling': 'both', 'IsRising': 'both',
  'AlwaysTrue': 'both', 'AlwaysFalse': 'both',
  // Gestión de posición / órdenes / tiempo (siempre presentes)
  'EnterAtMarket': 'both', 'EnterAtLimit': 'both', 'EnterAtStop': 'both', 'EnterReverseAtMarket': 'both',
  'ExitAfterBars.ExitAfterBars': 'both',
  'StopLoss.StopLoss': 'both', 'ProfitTarget.ProfitTarget': 'both',
  'TrailingStop.TrailingStop': 'both', 'TrailingStop.TrailingActivation': 'both',
  'MoveSL2BE.MoveSL2BE': 'both', 'MoveSL2BE.SL2BEAddPips': 'both',

  // Bloques de patrones de DOS estados (barra abre/cierra en relación a un
  // nivel con contexto Up/Down). Su semántica es contextual → no se filtran
  // por dirección para no excluir señales útiles.
  'BBBarClosesAboveUp': 'both', 'BBBarClosesAboveDown': 'both',
  'BBBarClosesBelowUp': 'both', 'BBBarClosesBelowDown': 'both',
  'BBBarOpensAboveUp': 'both', 'BBBarOpensAboveDown': 'both',
  'BBBarOpensBelowUp': 'both', 'BBBarOpensBelowDown': 'both',
  'KCBarClosesAboveUpper': 'both', 'KCBarClosesAboveLower': 'both',
  'KCBarClosesBelowUpper': 'both', 'KCBarClosesBelowLower': 'both',
  'KCBarOpensAboveUpper': 'both', 'KCBarOpensAboveLower': 'both',
  'KCBarOpensBelowUpper': 'both', 'KCBarOpensBelowLower': 'both',
  'BarOpensAboveHighest': 'both', 'BarOpensAboveLowest': 'both',
  'BarOpensBelowHighest': 'both', 'BarOpensBelowLowest': 'both',
};