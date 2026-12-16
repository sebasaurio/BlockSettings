// data/bsg-data.mjs
var TF_OPTIONS = [
  { label: "M1", mins: 1 },
  { label: "M5", mins: 5 },
  { label: "M15", mins: 15 },
  { label: "M30", mins: 30 },
  { label: "H1", mins: 60 },
  { label: "H4", mins: 240 },
  { label: "D1", mins: 1440 },
  { label: "W1", mins: 10080 }
];
var STRATEGY_MODES = {
  scalping: { key: "scalping", label: "Scalping", mult: 0.5, suggestedTF: "M1-M5", icon: "\u26A1" },
  day: { key: "day", label: "Day Trading", mult: 1, suggestedTF: "M15-H1", icon: "\u2600" },
  swing: { key: "swing", label: "Swing", mult: 1.8, suggestedTF: "H4-D1", icon: "\u{1F30A}" },
  position: { key: "position", label: "Position", mult: 3, suggestedTF: "W1+", icon: "\u{1F3D4}" }
};
var INDICATORS = {
  cci: {
    label: "CCI",
    blocks: ["CCIChangesDown", "CCIChangesUp", "CCIRising", "CCIFalling", "CCIHigher", "CCILower", "CCICrossUp", "CCICrossDown", "Indicators.CCI", "WoodiesCCIZeroLineBreakDown", "WoodiesCCIZeroLineBreakUP"],
    kit: ["trend", "reversion"],
    params: {
      "#Period#": { range: "cci.period" },
      "#Level#": {
        blocks: ["CCIHigher", "CCILower", "CCICrossUp", "CCICrossDown"],
        range: (r) => ({ min: -r.cci.level.max, max: r.cci.level.max, step: r.cci.level.step })
      }
    }
  },
  rsi: {
    label: "RSI",
    blocks: ["RSIChangesDown", "RSIChangesUp", "RSIRising", "RSIFalling", "RSIHigher", "RSILower", "RSICrossUp", "RSICrossDown", "Indicators.RSI"],
    kit: ["trend", "reversion"],
    params: { "#Period#": { range: "rsi.period" } }
  },
  stoch: {
    label: "Stochastic",
    blocks: ["StochFastKDown", "StochFastKUp", "StochSlowDChangesDown", "StochSlowDChangesUp", "StochSlowDRising", "StochSlowDFalling", "StochSlowDHigher", "StochSlowDLower", "StochFastKCrossUp", "StochFastKCrossDown", "StochSlowDCrossUp", "StochSlowDCrossDown", "Indicators.Stochastic"],
    kit: ["reversion"],
    params: {
      "#KPeriod#": { range: "stoch.kPeriod" },
      "#DPeriod#": { range: "stoch.dPeriod" },
      "#Slowing#": { range: "stoch.slowing" }
    }
  },
  macd: {
    label: "MACD",
    blocks: ["MACDMainChangesDown", "MACDMainChangesUp", "MACDMainCrossAbove", "MACDMainCrossBelow", "MACDMainCrossAboveSignal", "MACDMainCrossBelowSignal", "MACDMainCrossAboveZero", "MACDMainCrossBelowZero", "MACDMainFalling", "MACDMainRising", "MACDMainHigher", "MACDMainHigherSignal", "MACDMainHigherZero", "MACDMainLower", "MACDMainLowerSignal", "MACDMainLowerZero", "MACDSignalFalling", "MACDSignalRising", "Indicators.MACD"],
    kit: ["trend"],
    params: {
      "#Fast#": { range: "macd.fast" },
      "#Slow#": { range: "macd.slow" },
      "#Smooth#": { range: "macd.smooth" }
    }
  },
  bb: {
    label: "BollingerBands",
    blocks: [
      "Indicators.BollingerBands",
      "Stop/Limit Price Levels.BollingerBands",
      // BB bar/event blocks
      "BBBarClosesAboveUp",
      "BBBarClosesAboveDown",
      "BBBarClosesBelowUp",
      "BBBarClosesBelowDown",
      "BBBarOpensAboveUp",
      "BBBarOpensAboveUpAfterOpenBelow",
      "BBBarOpensAboveDown",
      "BBBarOpensAboveDownAfterOpenBelow",
      "BBBarOpensBelowUp",
      "BBBarOpensBelowUpAfterOpenAbove",
      "BBBarOpensBelowDown",
      "BBBarOpensBelowDownAfterOpenAbove",
      // BB level falling/rising
      "BBUpperFalling",
      "BBUpperRising",
      "BBLowerFalling",
      "BBLowerRising"
    ],
    kit: ["trend", "reversion", "breakout", "volatility"],
    params: {
      "#Period#": { range: "bb.period" },
      "#Deviation#": { range: "bb.deviation" }
    }
  },
  atr: {
    label: "ATR",
    blocks: ["ATRChangesDown", "ATRChangesUp", "ATRRising", "ATRFalling", "ATRHigher", "ATRLower", "ATRCrossUp", "ATRCrossDown", "Indicators.ATR", "Indicators.MTATR", "Stop/Limit Price Ranges.ATR", "Stop/Limit Price Ranges.MTATR"],
    kit: ["trend", "breakout", "volatility"],
    params: { "#Period#": { range: "atr.period" } }
  },
  ma: {
    label: "Moving Averages",
    blocks: ["Indicators.SMA", "Indicators.EMA", "Indicators.TEMA"],
    kit: ["trend"],
    params: { "#Period#": { range: "ma.period" } }
  },
  adx: {
    label: "ADX",
    blocks: ["ADXChangesDown", "ADXChangesUp", "ADXRising", "ADXFalling", "ADXHigher", "ADXLower", "ADXCrossUp", "ADXCrossDown", "Indicators.ADX"],
    kit: ["trend"],
    params: { "#Period#": { range: "adx.period" } }
  },
  vwap: {
    label: "VWAP",
    // FastVWAPAboveSlowVWAP / FastVWAPBelowSlowVWAP removidos: tienen
    // #FastPeriod#/#SlowPeriod# propios, no #VWAPPeriod#. Movidos a
    // BLOCK_CATALOG.indicatorFamilyAux.
    blocks: ["Indicators.VWAP", "CloseAboveVWAP", "CloseBelowVWAP", "VWAPFalling", "VWAPRising"],
    kit: ["breakout"],
    params: { "#VWAPPeriod#": { blocks: ["Indicators.VWAP"], range: "vwap.period" } }
  },
  avwap: {
    label: "AnchoredVWAP",
    // FastAnchoredVWAP* movidos a BLOCK_CATALOG (tienen #Fast/SlowStdDevMult# propios).
    blocks: ["Indicators.AnchoredVWAP", "AnchoredVWAPFalling", "AnchoredVWAPRising", "CloseAboveAnchoredVWAP", "CloseBelowAnchoredVWAP"],
    kit: ["breakout", "volatility"],
    params: { "#StdDevMult#": { blocks: ["Indicators.AnchoredVWAP"], range: "avwap.stdDev" } }
  },
  psar: {
    label: "ParabolicSAR",
    blocks: ["Indicators.ParabolicSAR", "PSARBarHigher", "PSARBarLower", "Stop/Limit Price Levels.ParabolicSAR"],
    kit: ["trend"],
    params: {
      "#Step#": { range: "psar.step" },
      "#Maximum#": { range: "psar.maximum" }
    }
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
    label: "Generic Oscillators",
    blocks: [
      "Indicators.DeMarker",
      "Indicators.GannHiLo",
      "Indicators.ROC",
      "Indicators.WilliamsPR",
      "Indicators.Reflex",
      "Indicators.UlcerIndex",
      "Indicators.BearsPower",
      "Indicators.BullsPower",
      "Indicators.Momentum",
      "Indicators.StdDev",
      "Indicators.Vortex",
      "Indicators.Aroon",
      // DeMarker sub-bloques (DEM* / DICross* / DIPlus* / DIMinus*)
      "DEMChangesDown",
      "DEMChangesUp",
      "DEMCrossDown",
      "DEMCrossUp",
      "DEMFalling",
      "DEMRising",
      "DEMHigher",
      "DEMLower",
      "DICrossDown",
      "DICrossUp",
      "DIPlusChangesDown",
      "DIPlusChangesUp",
      "DIPlusFalling",
      "DIPlusRising",
      "DIPlusHigher",
      "DIPlusLower",
      "DIMinusChangesDown",
      "DIMinusChangesUp",
      "DIMinusFalling",
      "DIMinusRising",
      // StdDev directionals
      "StdDevChangesDown",
      "StdDevChangesUp",
      "StdDevCrossDown",
      "StdDevCrossUp",
      "StdDevFalling",
      "StdDevRising",
      "StdDevHigher",
      "StdDevLower",
      // Momentum directionals
      "MomChangesDown",
      "MomChangesUp",
      "MomCrossDown",
      "MomCrossUp",
      "MomFalling",
      "MomRising",
      "MomHigher",
      "MomLower",
      // Reflex directionals
      "ReflexChangesDirectionDown",
      "ReflexChangesDirectionUP",
      "ReflexFalling",
      "ReflexRising",
      // UlcerIndex directionals
      "UlcerIndexDownBelowSafeLevel",
      "UlcerIndexDownRising",
      "UlcerIndexUPBelowSafeLevel",
      "UlcerIndexUPRising"
    ],
    kit: ["reversion", "breakout", "volatility"],
    params: { "#Period#": { range: "generic.period" } }
  },
  maAdvanced: {
    // LinearRegression, LWMA, SMMA, HullMovingAverage — periodo tipo MA
    label: "MA Advanced",
    blocks: [
      "Indicators.LinearRegression",
      "Indicators.LWMA",
      "Indicators.SMMA",
      "Indicators.HullMovingAverage",
      // HMA directionals
      "HMAChangesDown",
      "HMAChangesUP",
      "HMAFalling",
      "HMARising",
      // MA directionals
      "MAFalling",
      "MARising",
      // LinReg event blocks (tienen #Period#)
      "LinRegBarClosesAbove",
      "LinRegBarClosesBelow",
      "LinRegBarOpensAbove",
      "LinRegBarOpensAboveAfterOpenBelow",
      "LinRegBarOpensBelow",
      "LinRegBarOpensBelowAfterOpenAbove",
      "LinRegFalling",
      "LinRegRising"
    ],
    kit: ["trend"],
    params: { "#Period#": { range: "ma.period" } }
  },
  osma: {
    label: "OSMA",
    blocks: ["Indicators.OSMA", "OSMAChangesDown", "OSMAChangesUp", "OSMACrossZeroDown", "OSMACrossZeroUp", "OSMAFalling", "OSMARising", "OSMAHigherZero", "OSMALowerZero"],
    kit: ["trend"],
    params: {
      "#FastEMA#": { range: "macd.fast" },
      "#SlowEMA#": { range: "macd.slow" },
      "#SignalPeriod#": { range: "macd.smooth" }
    }
  },
  qqe: {
    label: "QQE",
    blocks: [
      "Indicators.QQE",
      // QQEValue1 family
      "QQEValue1ChangesDown",
      "QQEValue1ChangesUp",
      "QQEValue1CrossAbove",
      "QQEValue1CrossAboveValue2",
      "QQEValue1CrossBelow",
      "QQEValue1CrossBelowValue2",
      "QQEValue1Falling",
      "QQEValue1Rising",
      "QQEValue1Higher",
      "QQEValue1HigherValue2",
      "QQEValue1Lower",
      "QQEValue1LowerValue2",
      // QQEValue2 family
      "QQEValue2Falling",
      "QQEValue2Rising"
    ],
    kit: ["volatility"],
    params: { "#RSIPeriod#": { range: "rsi.period" } }
  },
  supertrend: {
    label: "SuperTrend",
    blocks: ["Indicators.SuperTrend", "SuperTrendUPTrend", "SuperTrendDownTrend", "SuperTrendInRange", "BarClosesAboveSuperTrend", "BarClosesBelowSuperTrend"],
    kit: ["trend"],
    params: { "#ATRPeriod#": { range: "atr.period" } }
  },
  kc: {
    label: "KeltnerChannel",
    blocks: [
      "Indicators.KeltnerChannel",
      // KC bar/event blocks
      "KCBarClosesAboveUpper",
      "KCBarClosesAboveLower",
      "KCBarClosesBelowUpper",
      "KCBarClosesBelowLower",
      "KCBarOpensAboveUpper",
      "KCBarOpensAboveUpperAfterOpenBelow",
      "KCBarOpensAboveLower",
      "KCBarOpensAboveLowerAfterOpenBelow",
      "KCBarOpensBelowUpper",
      "KCBarOpensBelowUpperAfterOpenAbove",
      "KCBarOpensBelowLower",
      "KCBarOpensBelowLowerAfterOpenAbove",
      // KC level rising/falling
      "KCUpperFalling",
      "KCUpperRising",
      "KCLowerFalling",
      "KCLowerRising"
    ],
    kit: ["reversion", "breakout", "volatility"],
    params: {
      "#Period#": { range: "atr.period" },
      "#Deviation#": { range: "bb.deviation" }
    }
  },
  wavetrend: {
    label: "WaveTrend",
    blocks: [
      "Indicators.WaveTrend",
      // WaveTrendMain signal family
      "WaveTrendMainChangesDown",
      "WaveTrendMainChangesUp",
      "WaveTrendMainCrossAbove",
      "WaveTrendMainCrossAboveSignal",
      "WaveTrendMainCrossAboveZero",
      "WaveTrendMainCrossBelow",
      "WaveTrendMainCrossBelowSignal",
      "WaveTrendMainCrossBelowZero",
      "WaveTrendMainFalling",
      "WaveTrendMainRising",
      "WaveTrendMainHigher",
      "WaveTrendMainHigherSignal",
      "WaveTrendMainHigherZero",
      "WaveTrendMainLower",
      "WaveTrendMainLowerSignal",
      "WaveTrendMainLowerZero",
      // WaveTrendSignal
      "WaveTrendSignalFalling",
      "WaveTrendSignalRising"
    ],
    kit: ["volatility"],
    params: {
      "#ChannelLength#": { range: "wavetrend.channel" },
      "#AverageLength#": { range: "wavetrend.average" }
    }
  },
  ichimoku: {
    label: "Ichimoku",
    blocks: [
      "Indicators.Ichimoku",
      // Ichimoku cross patterns
      "IchimokuTenkanKijunCrossBearish",
      "IchimokuTenkanKijunCrossBullish",
      "IchimokuKijunSenCrossBearish",
      "IchimokuKijunSenCrossBullish",
      "IchimokuSenkouSpanCrossBearish",
      "IchimokuSenkouSpanCrossBullish",
      "IchimokuKumoBreakoutBearish",
      "IchimokuKumoBreakoutBullish"
    ],
    kit: ["trend"],
    params: {
      "#TenkanPeriod#": { range: "ichimoku.tenkan" },
      "#KijunPeriod#": { range: "ichimoku.kijun" },
      "#SenkouPeriod#": { range: "ichimoku.senkou" }
    }
  },
  kama: {
    label: "KAMA",
    blocks: ["Indicators.KAMA", "KAMAFalling", "KAMARising", "BarClosesAboveKAMA", "BarClosesBelowKAMA"],
    kit: ["trend"],
    params: {
      "#ERPeriod#": { range: "kama.er" },
      "#ShortPeriod#": { range: "kama.short" },
      "#LongPeriod#": { range: "kama.long" }
    }
  },
  stc: {
    label: "SchaffTrendCycle",
    blocks: [
      "Indicators.SchaffTrendCycle",
      // SchaffTrendCycle level crossings
      "SchaffTrendCycleAboveLevel",
      "SchaffTrendCycleBelowLevel",
      "SchaffTrendCycleCrossesAboveLevel",
      "SchaffTrendCycleCrossesBelowLevel"
    ],
    kit: ["reversion"],
    params: {
      "#StochPeriod#": { range: "stc.stoch" },
      "#FastPeriod#": { range: "stc.fast" },
      "#SlowPeriod#": { range: "stc.slow" }
    }
  },
  laguerre: {
    label: "LaguerreRSI",
    blocks: ["Indicators.LaguerreRSI", "LaguerreRSIChangesDown", "LaguerreRSIChangesUP", "LaguerreRSICrossDown", "LaguerreRSICrossUP", "LaguerreRSIFalling", "LaguerreRSIRising"],
    kit: ["reversion"],
    params: { "#Gamma#": { range: "laguerre.gamma" } }
  },
  srpercentrank: {
    label: "SRPercentRank",
    blocks: ["Indicators.SRPercentRank", "SRPercRankAboveLevel", "SRPercRankBelowLevel", "SRPercRankAboveLevelXBars", "SRPercRankBelowLevelXBars"],
    kit: ["reversion"],
    params: {
      "#Length#": { range: "generic.period" },
      "#ATRPeriod#": { range: "atr.period" }
    }
  },
  // ─── Indicadores nuevos — agregados en F4 (gap coverage) ────────────────
  // AWO — entry eliminada. Los AWO blocks (Indicators.AwesomeOscillator +
  // AWOChanges/Cross/Rising/Falling/Higher/Lower) no tienen <Param key="#Period#">,
  // solo Chart/Shift. Viven en BLOCK_CATALOG.indicatorFamilyAux.
  bep: {
    label: "BearsPower",
    blocks: ["Indicators.BearsPower", "BEPChangesDown", "BEPChangesUp", "BEPCrossDown", "BEPCrossUp", "BEPFalling", "BEPRising", "BEPHigher", "BEPLower"],
    kit: ["trend"],
    params: { "#Period#": { range: "generic.period" } }
  },
  bup: {
    label: "BullsPower",
    blocks: ["Indicators.BullsPower", "BUPChangesDown", "BUPChangesUp", "BUPCrossDown", "BUPCrossUp", "BUPFalling", "BUPRising", "BUPHigher", "BUPLower"],
    kit: ["trend"],
    params: { "#Period#": { range: "generic.period" } }
  },
  mtatr: {
    label: "MTATR",
    blocks: ["Indicators.MTATR", "Stop/Limit Price Ranges.MTATR"],
    kit: ["trend", "volatility"],
    params: { "#Period#": { range: "atr.period" } }
  },
  averages_volume: {
    label: "Volume Signals",
    blocks: ["AvgVolumeFalling", "AvgVolumeRising"],
    kit: ["breakout", "volatility"],
    params: { "#Period#": { range: "generic.period" } }
  },
  wpr: {
    label: "Williams %R",
    blocks: ["Indicators.WilliamsPR", "WPRChangesDown", "WPRChangesUp", "WPRCrossDown", "WPRCrossUp", "WPRFalling", "WPRRising", "WPRHigher", "WPRLower"],
    kit: ["reversion"],
    params: { "#Period#": { range: "generic.period" } }
  },
  roc_formal: {
    label: "ROC",
    blocks: ["Indicators.ROC", "ROCFalling", "ROCRising", "ROCAboveLevel", "ROCBelowLevel", "ROCCrossesAboveLevel", "ROCCrossesBelowLevel"],
    kit: ["reversion", "volatility"],
    params: { "#Period#": { range: "generic.period" } }
  },
  ker: {
    label: "KaufmanEfficiencyRatio",
    blocks: ["Indicators.KaufmanEfficiencyRatio", "KERaboveLevel", "KERbelowLevel"],
    kit: ["trend"],
    params: { "#Period#": { range: "generic.period" } }
  },
  aroon_signal: {
    label: "Aroon Signals",
    blocks: ["Indicators.Aroon", "AroonCrossesAbove", "AroonCrossesBelow", "AroonDownRiseFromBottom", "AroonFallFromTop", "AroonRiseFromBottom", "AroonUpFallFromTop"],
    kit: ["trend"],
    params: { "#Period#": { range: "generic.period" } }
  },
  vortex_signal: {
    label: "Vortex Signals",
    blocks: ["Indicators.Vortex", "VortexChangesTrendDown", "VortexChangesTrendUP", "VortexDowntrend", "VortexUptrend"],
    kit: ["trend", "volatility"],
    params: { "#Period#": { range: "generic.period" } }
  },
  linreg_signal: {
    label: "LinearRegression Signals",
    blocks: ["LinRegBarClosesAbove", "LinRegBarClosesBelow", "LinRegBarOpensAbove", "LinRegBarOpensAboveAfterOpenBelow", "LinRegBarOpensBelow", "LinRegBarOpensBelowAfterOpenAbove", "LinRegFalling", "LinRegRising"],
    kit: ["trend"],
    params: { "#Period#": { range: "generic.period" } }
  },
  gann_signals: {
    label: "Gann HiLo Signals",
    blocks: ["GannHiLoDownTrend", "GannHiLoUPTrend"],
    kit: ["trend"],
    params: { "#Period#": { range: "generic.period" } }
  },
  maCross: {
    label: "MA Cross",
    blocks: ["IndicatorAboveMA", "IndicatorBelowMA", "IndicatorCrossesAboveMA", "IndicatorCrossesBelowMA"],
    kit: ["trend"],
    params: { "#Period#": { range: "ma.period" } }
  },
  maBarLevels: {
    label: "MA Bar Levels",
    blocks: ["MABarClosesAbove", "MABarClosesBelow", "MABarOpensAbove", "MABarOpensAboveAfterOpenBelow", "MABarOpensBelow", "MABarOpensBelowAfterOpenAbove"],
    kit: ["trend"],
    params: { "#Period#": { range: "ma.period" } }
  },
  volAux: {
    label: "Volume Aux",
    blocks: ["Indicators.AvgVolume"],
    kit: ["breakout"],
    params: { "#Period#": { range: "generic.period" } }
  },
  kcAux: {
    label: "MT Keltner Channel",
    blocks: ["Indicators.MTKeltnerChannel"],
    kit: ["volatility"],
    params: { "#Period#": { range: "atr.period" } }
  },
  rangeAux: {
    label: "Range Aux",
    blocks: ["Indicators.Highest", "Indicators.Lowest"],
    kit: ["reversion", "breakout"],
    params: { "#Period#": { range: "generic.period" } }
  }
};
var KITS = {
  trend: {
    key: "trend",
    label: "Trend Following",
    icon: "\u{1F4C8}",
    desc: "ADX, ATR, MAs, SuperTrend, Ichimoku, ParabolicSAR"
  },
  reversion: {
    key: "reversion",
    label: "Mean Reversion",
    icon: "\u{1F504}",
    desc: "CCI, RSI, Stoch, BB, Williams%, DeMarker, ROC, KC"
  },
  breakout: {
    key: "breakout",
    label: "Breakout",
    icon: "\u{1F680}",
    desc: "BB, ATR, KC, VWAP, AnchoredVWAP, StdDev"
  },
  volatility: {
    key: "volatility",
    label: "Volatility",
    icon: "\u3030",
    desc: "ATR, BB, KC, StdDev, AnchoredVWAP, WaveTrend, QQE"
  }
};
Object.values(KITS).forEach((kit) => {
  kit.indicatorKeys = Object.keys(INDICATORS).filter((k) => INDICATORS[k].kit?.includes(kit.key));
});
var DIRECTION_OVERRIDES = {
  // Comparadores lógicos genéricos (se usan igual en long y short)
  "CrossesAbove": "both",
  "CrossesBelow": "both",
  "IsGreater": "both",
  "IsGreaterCount": "both",
  "IsGreaterOrEqual": "both",
  "IsGreaterPercentil": "both",
  "IsLower": "both",
  "IsLowerCount": "both",
  "IsLowerOrEqual": "both",
  "IsLowerPercentil": "both",
  // "Changes direction" (suben o bajan) — no es long ni short per se
  "ADXChangesDown": "both",
  "ADXChangesUp": "both",
  "ATRChangesDown": "both",
  "ATRChangesUp": "both",
  "CCIChangesDown": "both",
  "CCIChangesUp": "both",
  "RSIChangesDown": "both",
  "RSIChangesUp": "both",
  "StochFastKDown": "both",
  "StochFastKUp": "both",
  "StochSlowDChangesDown": "both",
  "StochSlowDChangesUp": "both",
  "StochSlowDRising": "long",
  "StochSlowDFalling": "short",
  "StochSlowDHigher": "long",
  "StochSlowDLower": "short",
  "MACDMainChangesDown": "both",
  "MACDMainChangesUp": "both",
  "MACDSignalFalling": "short",
  "MACDSignalRising": "long",
  "DEMChangesDown": "both",
  "DEMChangesUp": "both",
  "DICrossDown": "short",
  "DICrossUp": "long",
  "DIPlusChangesDown": "both",
  "DIPlusChangesUp": "both",
  "DIPlusFalling": "short",
  "DIPlusRising": "long",
  "DIPlusHigher": "long",
  "DIPlusLower": "short",
  "DIMinusChangesDown": "both",
  "DIMinusChangesUp": "both",
  "DIMinusFalling": "short",
  "DIMinusRising": "long",
  "StdDevChangesDown": "both",
  "StdDevChangesUp": "both",
  "MomChangesDown": "both",
  "MomChangesUp": "both",
  "ReflexChangesDirectionDown": "both",
  "ReflexChangesDirectionUP": "both",
  "HMAChangesDown": "both",
  "HMAChangesUP": "both",
  "OSMAChangesDown": "both",
  "OSMAChangesUp": "both",
  "WPRChangesDown": "both",
  "WPRChangesUp": "both",
  "WPRCrossDown": "short",
  "WPRCrossUp": "long",
  "WPRFalling": "short",
  "WPRRising": "long",
  "WPRHigher": "long",
  "WPRLower": "short",
  "QQEValue1ChangesDown": "both",
  "QQEValue1ChangesUp": "both",
  "BEPChangesDown": "both",
  "BEPChangesUp": "both",
  "BEPCrossDown": "short",
  "BEPCrossUp": "long",
  "BEPFalling": "short",
  "BEPRising": "long",
  "BEPHigher": "long",
  "BEPLower": "short",
  "BUPChangesDown": "both",
  "BUPChangesUp": "both",
  "BUPCrossDown": "short",
  "BUPCrossUp": "long",
  "BUPFalling": "short",
  "BUPRising": "long",
  "BUPHigher": "long",
  "BUPLower": "short",
  "LaguerreRSIChangesDown": "both",
  "LaguerreRSIChangesUP": "both",
  "LaguerreRSICrossDown": "short",
  "LaguerreRSICrossUP": "long",
  "AWOChangesDown": "both",
  "AWOChangesUp": "both",
  "AWOCrossDown": "short",
  "AWOCrossUp": "long",
  "AWOFalling": "short",
  "AWORising": "long",
  "AWOHigher": "long",
  "AWOLower": "short",
  "VortexChangesTrendDown": "short",
  "VortexChangesTrendUP": "long",
  "VolumeFalling": "both",
  "VolumeRising": "both",
  // Genéricos is*/help del catálogo (no direccionales)
  "IsDowntrend": "short",
  "IsUptrend": "long",
  "IsFalling": "both",
  "IsRising": "both",
  "AlwaysTrue": "both",
  "AlwaysFalse": "both",
  // Gestión de posición / órdenes / tiempo (siempre presentes)
  "EnterAtMarket": "both",
  "EnterAtLimit": "both",
  "EnterAtStop": "both",
  "EnterReverseAtMarket": "both",
  "ExitAfterBars.ExitAfterBars": "both",
  "StopLoss.StopLoss": "both",
  "ProfitTarget.ProfitTarget": "both",
  "TrailingStop.TrailingStop": "both",
  "TrailingStop.TrailingActivation": "both",
  "MoveSL2BE.MoveSL2BE": "both",
  "MoveSL2BE.SL2BEAddPips": "both",
  // Bloques de patrones de DOS estados (barra abre/cierra en relación a un
  // nivel con contexto Up/Down). Su semántica es contextual → no se filtran
  // por dirección para no excluir señales útiles.
  "BBBarClosesAboveUp": "both",
  "BBBarClosesAboveDown": "both",
  "BBBarClosesBelowUp": "both",
  "BBBarClosesBelowDown": "both",
  "BBBarOpensAboveUp": "both",
  "BBBarOpensAboveDown": "both",
  "BBBarOpensBelowUp": "both",
  "BBBarOpensBelowDown": "both",
  "KCBarClosesAboveUpper": "both",
  "KCBarClosesAboveLower": "both",
  "KCBarClosesBelowUpper": "both",
  "KCBarClosesBelowLower": "both",
  "KCBarOpensAboveUpper": "both",
  "KCBarOpensAboveLower": "both",
  "KCBarOpensBelowUpper": "both",
  "KCBarOpensBelowLower": "both",
  "BarOpensAboveHighest": "both",
  "BarOpensAboveLowest": "both",
  "BarOpensBelowHighest": "both",
  "BarOpensBelowLowest": "both"
};

// data/bsg-core/symbols.mjs
var FUTURES_MAP = { NQ: "NQ=F", ES: "ES=F", YM: "YM=F", RTY: "RTY=F", CL: "CL=F", GC: "GC=F", SI: "SI=F", NG: "NG=F", ZB: "ZB=F", ZN: "ZN=F", MNQ: "NQ=F", MES: "ES=F", MCL: "CL=F", MGC: "GC=F", "6B": "6B=F", "6E": "6E=F", "6J": "6J=F", "6A": "6A=F", "6C": "6C=F", "6S": "6S=F", "6M": "6M=F", "6N": "6N=F", HG: "HG=F", PL: "PL=F", PA: "PA=F", ZC: "ZC=F", ZW: "ZW=F", ZS: "ZS=F", LE: "LE=F", GF: "GF=F" };
var INDEX_MAP = { SPX500: "^GSPC", SP500: "^GSPC", US500: "^GSPC", NDX: "^NDX", US100: "^NDX", NAS100: "^NDX", DJI: "^DJI", US30: "^DJI", DAX: "^GDAXI", GER40: "^GDAXI", FTSE: "^FTSE", UK100: "^FTSE", CAC: "^FCHI", FRA40: "^FCHI", NIKKEI: "^N225", JPN225: "^N225", HSI: "^HSI", VIX: "^VIX", AUS200: "^AXJO", ASX: "^AXJO", ESP35: "^IBEX", IBEX: "^IBEX", HK50: "^HSI", EUSTX50: "^STOXX50E", STOXX: "^STOXX50E" };
var COMM_MAP = { XAUUSD: "GC=F", GOLD: "GC=F", XAGUSD: "SI=F", SILVER: "SI=F", XTIUSD: "CL=F", OIL: "CL=F", WTI: "CL=F", USOIL: "CL=F", XBRUSD: "BZ=F", BRENT: "BZ=F", UKOIL: "BZ=F", NATGAS: "NG=F", XPDUSD: "PA=F", PALLADIUM: "PA=F", XPTUSD: "PL=F", PLATINUM: "PL=F", XCUUSD: "HG=F", COPPER: "HG=F" };
function classifySym(raw, quoteType) {
  const b = raw.trim().toUpperCase().replace(/[_\-].*$/, "");
  if (FUTURES_MAP[b]) {
    if (["CL", "NG", "MCL", "HG", "PL", "PA", "GC", "SI", "ZC", "ZW", "ZS", "LE", "GF"].includes(b)) return "commodity";
    if (["6B", "6E", "6J", "6A", "6C", "6S", "6M", "6N"].includes(b)) return "forex_minor";
    return "index";
  }
  if (["EURUSD", "GBPUSD", "USDJPY", "USDCHF", "AUDUSD", "USDCAD", "NZDUSD"].includes(b)) return "forex_major";
  if (COMM_MAP[b]) return "commodity";
  if (INDEX_MAP[b]) return "index";
  if (/^(BTC|ETH|XRP|SOL|DOGE|BNB|ADA|MATIC)/.test(b)) return "crypto";
  if (quoteType === "CRYPTOCURRENCY") return "crypto";
  if (quoteType === "FUTURE" || quoteType === "INDEX") return "index";
  const CCY = ["USD", "EUR", "GBP", "JPY", "CHF", "AUD", "CAD", "NZD"];
  if (b.length === 6 && CCY.some((c) => b.startsWith(c)) && CCY.some((c) => b.endsWith(c))) return "forex_minor";
  return "stock";
}

// data/bsg-core/ranges.mjs
var BASE_VOL = { forex_major: 6e-3, forex_minor: 9e-3, index: 0.012, crypto: 0.04, commodity: 0.011, stock: 0.015 };
var BASE_VMUL = { forex_major: 1, forex_minor: 1.2, index: 1.5, crypto: 2.2, commodity: 1.3, stock: 1.2 };
function tfMult(m) {
  if (m <= 1) return 0.45;
  if (m <= 3) return 0.6;
  if (m <= 5) return 0.72;
  if (m <= 10) return 0.88;
  if (m <= 15) return 1;
  if (m <= 20) return 1.12;
  if (m <= 30) return 1.28;
  if (m <= 60) return 1.65;
  if (m <= 120) return 2;
  if (m <= 240) return 2.6;
  if (m <= 480) return 3.2;
  if (m <= 1440) return 3.2;
  return 5;
}
function computeRanges(tfMins, assetType, dailyVol = 0, strategyMult = 1) {
  const tm = tfMult(tfMins);
  const em = tm * strategyMult;
  let vm = BASE_VMUL[assetType] || 1;
  if (dailyVol > 0) {
    const exp = BASE_VOL[assetType] || 0.01;
    const adj = Math.max(0.5, Math.min(2.5, dailyVol / exp));
    vm = vm * 0.5 + adj * vm * 0.5;
  }
  const sn = (v, s = 1) => Math.max(s, Math.round(v / s) * s);
  const fn = (v, d = 2) => parseFloat(v.toFixed(d));
  const P = (base, exp, step = 1) => Math.max(step, Math.round(base * Math.pow(Math.max(em, 0.2), exp) / step) * step);
  const SESSION_MIN = { stock: 390, index: 390, forex_major: 1440, forex_minor: 1440, crypto: 1440, commodity: 1380 };
  const session = Math.max(2, Math.round((SESSION_MIN[assetType] || 390) / Math.max(1, tfMins)));
  return {
    _tfMult: tm,
    _volMult: vm,
    _strategyMult: strategyMult,
    _effMult: em,
    cci: { period: { min: P(8, 0.35), max: P(28, 0.35), step: 1 }, level: { min: sn(70 * vm, 5), max: sn(140 * vm, 5), step: 5 } },
    rsi: { period: { min: P(9, 0.3), max: P(21, 0.3), step: 1 } },
    stoch: { kPeriod: { min: P(5, 0.35), max: P(14, 0.35), step: 1 }, dPeriod: { min: 3, max: 5, step: 1 }, slowing: { min: 3, max: 5, step: 1 } },
    macd: { fast: { min: P(8, 0.4), max: P(16, 0.4), step: 1 }, slow: { min: P(18, 0.4), max: P(32, 0.4), step: 1 }, smooth: { min: 7, max: 12, step: 1 } },
    bb: { period: { min: P(15, 0.5), max: P(30, 0.5), step: 1 }, deviation: { min: fn(Math.max(0.5, 1.4 * vm * 0.7)), max: fn(Math.min(4, 2.5 * vm)), step: 0.1 } },
    atr: { period: { min: P(10, 0.45), max: P(20, 0.45), step: 1 } },
    ma: { period: { min: P(8, 0.6), max: P(60, 0.6), step: Math.max(1, sn(em * 0.5)) } },
    adx: { period: { min: P(10, 0.4), max: P(18, 0.4), step: 1 } },
    vwap: { period: { min: sn(session * 0.5), max: sn(session * 2, 2), step: Math.max(1, sn(session * 0.15)) } },
    avwap: { stdDev: { min: fn(Math.max(0.5, 0.8 / vm)), max: fn(Math.min(4, 2.5 * vm)), step: 0.25 } },
    psar: { step: { min: fn(Math.max(5e-3, 0.01 / vm), 3), max: fn(Math.min(0.06, 0.025 * vm), 3), step: 5e-3 }, maximum: { min: fn(Math.max(0.1, 0.15 / vm)), max: fn(Math.min(0.5, 0.2 * vm + 0.1)), step: 0.05 } },
    generic: { period: { min: P(9, 0.35), max: P(21, 0.35), step: 1 } },
    ichimoku: { tenkan: { min: P(6, 0.4), max: P(12, 0.4), step: 1 }, kijun: { min: P(18, 0.4), max: P(34, 0.4), step: 1 }, senkou: { min: P(40, 0.4, 2), max: P(64, 0.4, 2), step: 2 } },
    kama: { er: { min: P(7, 0.35), max: P(15, 0.35), step: 1 }, short: { min: 2, max: 4, step: 1 }, long: { min: P(22, 0.45, 2), max: P(40, 0.45, 2), step: 2 } },
    wavetrend: { channel: { min: P(6, 0.35), max: P(14, 0.35), step: 1 }, average: { min: P(18, 0.45, 2), max: P(30, 0.45, 2), step: 2 } },
    stc: { stoch: { min: P(8, 0.35), max: P(14, 0.35), step: 1 }, fast: { min: P(18, 0.4), max: P(28, 0.4), step: 1 }, slow: { min: P(30, 0.45, 2), max: P(52, 0.45, 2), step: 2 } },
    laguerre: { gamma: { min: 0.1, max: 0.9, step: 0.05 } }
  };
}
function niceStep(raw) {
  if (raw <= 1) return 1;
  if (raw <= 2) return 2;
  if (raw <= 5) return 5;
  const pow = Math.pow(10, Math.floor(Math.log10(raw)));
  const m = raw / pow;
  return (m <= 2 ? 2 : m <= 5 ? 5 : 10) * pow;
}
var isRange = (o) => o && typeof o === "object" && "min" in o && "max" in o && "step" in o;
var mapTree = (node, fn) => {
  if (isRange(node)) return fn(node);
  if (Array.isArray(node)) return node.map((x) => mapTree(x, fn));
  if (node && typeof node === "object") {
    const out = {};
    for (const k of Object.keys(node)) {
      out[k] = k.startsWith("_") ? node[k] : mapTree(node[k], fn);
    }
    return out;
  }
  return node;
};
var cloneRanges = (r) => mapTree(r, (o) => ({ ...o }));
function applyDynamicSteps(r) {
  return mapTree(r, (range) => {
    const out = { ...range };
    if (Number.isInteger(out.step) && out.step >= 1) {
      const spread = out.max - out.min;
      if (spread / out.step > 60) out.step = niceStep(spread / 60);
    }
    return out;
  });
}
function applyConstrainers(r) {
  const out = cloneRanges(r);
  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  if (out.stoch?.dPeriod && out.stoch?.kPeriod) {
    out.stoch.dPeriod.max = clamp(out.stoch.dPeriod.max, 1, out.stoch.kPeriod.max);
    if (out.stoch.dPeriod.min > out.stoch.dPeriod.max) out.stoch.dPeriod.min = 1;
  }
  if (out.macd?.slow && out.macd?.fast) {
    if (out.macd.slow.min <= out.macd.fast.max) out.macd.slow.min = out.macd.fast.max + out.macd.fast.step;
    if (out.macd.slow.max <= out.macd.slow.min) out.macd.slow.max = out.macd.slow.min + 5;
    if (out.macd.smooth) {
      if (out.macd.smooth.min >= out.macd.slow.min) out.macd.smooth.min = out.macd.slow.min - out.macd.smooth.step;
      if (out.macd.smooth.max >= out.macd.slow.min) out.macd.smooth.max = Math.max(out.macd.smooth.min + out.macd.smooth.step, out.macd.slow.min - 1);
    }
  }
  if (out.ichimoku) {
    if (out.ichimoku.kijun.min <= out.ichimoku.tenkan.max) out.ichimoku.kijun.min = out.ichimoku.tenkan.max + out.ichimoku.tenkan.step;
    if (out.ichimoku.senkou.min <= out.ichimoku.kijun.max) out.ichimoku.senkou.min = out.ichimoku.kijun.max + out.ichimoku.kijun.step;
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
    if (obj && typeof obj === "object" && "min" in obj && "max" in obj) {
      if (obj.min >= obj.max) obj.max = obj.min + (obj.step || 1);
      return;
    }
    for (const k of Object.keys(obj || {})) {
      if (k.startsWith("_")) continue;
      walk(obj[k]);
    }
  };
  walk(out);
  return out;
}
function normalizeRanges(r) {
  return applyConstrainers(applyDynamicSteps(r));
}

// data/bsg-core/sltp.mjs
var SLTP_PROFILE_ORDER = [
  "ultra_tight",
  "aggressive",
  "tight",
  "medium",
  "recommended",
  "high",
  "conservative",
  "ultra_wide"
];
var SLTP_ALL_PROFILE_KEYS = [
  ...SLTP_PROFILE_ORDER,
  "high_winrate",
  "max_payoff",
  "breakeven_focused",
  "low_drawdown",
  "news_safe",
  "adaptive",
  "structure"
];

// data/bsg-core/patch-list.mjs
var AMBIG_RE = /AfterOpen|AfterOpenAbove|AfterOpenBelow|AfterOpenDown|AfterOpenUp/;
var LONG_RE = /(Rising|CrossUp|CrossAbove|AboveZero|Uptrend|Bullish|Higher|Above|UP|OpensAbove|ClosesAbove)/;
var SHORT_RE = /(Falling|CrossDown|CrossBelow|BelowZero|Downtrend|Bearish|Lower|Below|Down|OpensBelow|ClosesBelow)/;
function blockDirection(block) {
  const key = String(block);
  if (Object.prototype.hasOwnProperty.call(DIRECTION_OVERRIDES, key)) return DIRECTION_OVERRIDES[key];
  if (AMBIG_RE.test(key)) return "both";
  if (LONG_RE.test(key)) return "long";
  if (SHORT_RE.test(key)) return "short";
  return "both";
}
function filterPatchesByDirection(patches, direction) {
  if (!direction || direction === "both") return patches;
  const out = [];
  for (const p of patches) {
    const kept = (p.blocks || []).filter((b) => {
      const d = blockDirection(b);
      return d === "both" || d === direction;
    });
    if (!kept.length) continue;
    out.push(kept === p.blocks ? p : { ...p, blocks: kept });
  }
  return out;
}
function resolveRange(spec, r) {
  if (typeof spec === "string") {
    return spec.split(".").reduce((o, k) => o == null ? o : o[k], r);
  }
  if (typeof spec === "function") return spec(r);
  return spec;
}
function buildPatchList(r, kitKey = null, overrides = null, direction = "both") {
  const patches = [];
  let kits = null;
  if (kitKey) kits = Array.isArray(kitKey) ? kitKey : [kitKey];
  for (const [indKey, ind] of Object.entries(INDICATORS)) {
    if (kits && !kits.some((k) => (ind.kit || []).includes(k))) continue;
    for (const [param, pSpec] of Object.entries(ind.params)) {
      const override = overrides && overrides[`${indKey}.${param}`];
      const range = override || resolveRange(pSpec.range, r);
      if (!range || range.min == null || range.max == null) continue;
      const patch = {
        indKey,
        label: ind.label,
        blocks: pSpec.blocks || ind.blocks,
        param,
        range
      };
      if (override) patch.overridden = true;
      patches.push(patch);
    }
  }
  return filterPatchesByDirection(patches, direction);
}

// data/bsg-core/xml-patcher.mjs
function escRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\\/]/g, "\\$&");
}
function cssAttrEscape(s) {
  return String(s).replace(/\\/g, "\\\\").replace(/"/g, '\\"');
}
function applyPatchesToXmlRegex(xmlString, patches) {
  let xml = xmlString;
  patches.forEach(({ blocks, param, range }) => {
    const escapedParam = escRe(param);
    blocks.forEach((blockKey) => {
      const escapedKey = escRe(blockKey);
      const blockRe = new RegExp(
        `(<Block\\b[^>]*\\bkey="${escapedKey}"[^>]*>[\\s\\S]*?</Block>)`,
        "g"
      );
      xml = xml.replace(blockRe, (blockMatch) => {
        const paramRe = new RegExp(
          `(<Param\\b(?=[^>]*\\bkey="${escapedParam}")[^/>]*/>)`,
          "g"
        );
        return blockMatch.replace(
          paramRe,
          (paramTag) => paramTag.replace(/\bminValue="[^"]*"/, `minValue="${range.min}"`).replace(/\bmaxValue="[^"]*"/, `maxValue="${range.max}"`).replace(/\bstep="[^"]*"/, `step="${range.step}"`)
        );
      });
    });
  });
  return xml;
}
function applyPatchesToXml(xmlString, patches) {
  if (typeof DOMParser !== "undefined" && typeof XMLSerializer !== "undefined") {
    try {
      const doc2 = new DOMParser().parseFromString(xmlString, "application/xml");
      const parserError = doc2.querySelector("parsererror");
      if (parserError) throw new Error("XML inv\xE1lido");
      for (const { blocks, param, range } of patches) {
        for (const blockKey of blocks) {
          const sel = `Block[key="${cssAttrEscape(blockKey)}"]`;
          for (const blockEl of doc2.querySelectorAll(sel)) {
            const psel = `Param[key="${cssAttrEscape(param)}"]`;
            for (const paramEl of blockEl.querySelectorAll(psel)) {
              paramEl.setAttribute("minValue", range.min);
              paramEl.setAttribute("maxValue", range.max);
              paramEl.setAttribute("step", range.step);
            }
          }
        }
      }
      return { xmlString: new XMLSerializer().serializeToString(doc2), doc: doc2 };
    } catch (_) {
    }
  }
  const modXml = applyPatchesToXmlRegex(xmlString, patches);
  let doc = null;
  if (typeof DOMParser !== "undefined") {
    try {
      const parsed = new DOMParser().parseFromString(modXml, "application/xml");
      if (!parsed.querySelector("parsererror")) doc = parsed;
    } catch (_) {
    }
  }
  return { xmlString: modXml, doc };
}
function parseDefaultParams(xmlString) {
  const result = {};
  const blockRe = /<Block\b[^>]*\bkey="([^"]*)"[^>]*>([\s\S]*?)<\/Block>/g;
  let m;
  while (m = blockRe.exec(xmlString)) {
    const blockKey = m[1];
    const body = m[2];
    if (!result[blockKey]) result[blockKey] = {};
    const paramRe = /<Param\b[^>]*\bkey="([^"]*)"[^>]*\/>/g;
    let p;
    while (p = paramRe.exec(body)) {
      const paramKey = p[1];
      const tag = p[0];
      const minM = tag.match(/\bminValue="([^"]*)"/);
      const maxM = tag.match(/\bmaxValue="([^"]*)"/);
      const stepM = tag.match(/\bstep="([^"]*)"/);
      if (!minM && !maxM) continue;
      result[blockKey][paramKey] = {
        min: minM ? minM[1] : null,
        max: maxM ? maxM[1] : null,
        step: stepM ? stepM[1] : null
      };
    }
  }
  return result;
}

// data/bsg-core/zip.mjs
function u16(b, o) {
  return b[o] | b[o + 1] << 8;
}
function u32(b, o) {
  return (b[o] | b[o + 1] << 8 | b[o + 2] << 16 | b[o + 3] << 24) >>> 0;
}
async function inflate(comp) {
  const ds = new DecompressionStream("deflate-raw");
  const w = ds.writable.getWriter();
  w.write(comp);
  w.close();
  const ch = [];
  for await (const c of ds.readable) ch.push(c);
  const tot = ch.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(tot);
  let off = 0;
  for (const c of ch) {
    out.set(c, off);
    off += c.length;
  }
  return out;
}
async function deflate(raw) {
  const cs = new CompressionStream("deflate-raw");
  const w = cs.writable.getWriter();
  w.write(raw);
  w.close();
  const ch = [];
  for await (const c of cs.readable) ch.push(c);
  const tot = ch.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(tot);
  let off = 0;
  for (const c of ch) {
    out.set(c, off);
    off += c.length;
  }
  return out;
}
var CRC32 = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? 3988292384 ^ c >>> 1 : c >>> 1;
    t[i] = c;
  }
  return (d) => {
    let c = 4294967295 >>> 0;
    for (const b of d) c = t[(c ^ b) & 255] ^ c >>> 8;
    return (c ^ 4294967295) >>> 0;
  };
})();
function le16(v) {
  return [v & 255, v >> 8 & 255];
}
function le32(v) {
  return [v & 255, v >> 8 & 255, v >> 16 & 255, v >>> 24 & 255];
}
async function extractZipEntry(zipBytes) {
  let eocdOff = -1;
  for (let i = zipBytes.length - 22; i >= Math.max(0, zipBytes.length - 65558); i--) {
    if (u32(zipBytes, i) === 101010256) {
      eocdOff = i;
      break;
    }
  }
  if (eocdOff < 0) throw new Error("ZIP inv\xE1lido: no se encontr\xF3 EOCD");
  const cdOff = u32(zipBytes, eocdOff + 16);
  if (u32(zipBytes, cdOff) !== 33639248) throw new Error("ZIP central directory inv\xE1lido");
  const method = u16(zipBytes, cdOff + 10);
  const compSz = u32(zipBytes, cdOff + 20);
  const cdFnLen = u16(zipBytes, cdOff + 28);
  const fn = new TextDecoder().decode(zipBytes.slice(cdOff + 46, cdOff + 46 + cdFnLen));
  const lfhOff = u32(zipBytes, cdOff + 42);
  const lfhFnLen = u16(zipBytes, lfhOff + 26);
  const lfhExLen = u16(zipBytes, lfhOff + 28);
  const dataOff = lfhOff + 30 + lfhFnLen + lfhExLen;
  const comp = zipBytes.slice(dataOff, dataOff + compSz);
  const raw = method === 0 ? comp : method === 8 ? await inflate(comp) : (() => {
    throw new Error(`ZIP method ${method} no soportado`);
  })();
  return { filename: fn, raw };
}
async function buildZip(entries) {
  const lfhBlocks = [];
  const cdBlocks = [];
  let lfhOffset = 0;
  for (const { filename, rawBytes } of entries) {
    const fnBytes = new TextEncoder().encode(filename);
    const comp = await deflate(rawBytes);
    const crc = CRC32(rawBytes);
    const lfh = [
      80,
      75,
      3,
      4,
      // local file header signature
      20,
      0,
      // version needed
      0,
      0,
      // flags
      8,
      0,
      // method: DEFLATE
      0,
      0,
      // last mod time
      0,
      0,
      // last mod date
      ...le32(crc),
      ...le32(comp.length),
      ...le32(rawBytes.length),
      ...le16(fnBytes.length),
      ...le16(0),
      // extra field length
      ...fnBytes
    ];
    const cd = [
      80,
      75,
      1,
      2,
      // central directory signature
      20,
      0,
      // version made by
      20,
      0,
      // version needed
      0,
      0,
      // flags
      8,
      0,
      // method: DEFLATE
      0,
      0,
      // last mod time
      0,
      0,
      // last mod date
      ...le32(crc),
      ...le32(comp.length),
      ...le32(rawBytes.length),
      ...le16(fnBytes.length),
      ...le16(0),
      // extra field length
      ...le16(0),
      // comment length
      ...le16(0),
      // disk number start
      ...le16(0),
      // internal file attributes
      ...le32(0),
      // external file attributes
      ...le32(lfhOffset),
      // relative offset of LFH
      ...fnBytes
    ];
    lfhBlocks.push({ lfh, comp });
    cdBlocks.push(cd);
    lfhOffset += lfh.length + comp.length;
  }
  const cdStart = lfhOffset;
  const cdSize = cdBlocks.reduce((s, cd) => s + cd.length, 0);
  const eocd = [
    80,
    75,
    5,
    6,
    // end of central dir signature
    0,
    0,
    0,
    0,
    // disk numbers
    entries.length,
    0,
    // # entries on this disk
    entries.length,
    0,
    // total # entries
    ...le32(cdSize),
    ...le32(cdStart),
    ...le16(0)
  ];
  const total = lfhOffset + cdSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const { lfh, comp } of lfhBlocks) {
    out.set(lfh, pos);
    pos += lfh.length;
    out.set(comp, pos);
    pos += comp.length;
  }
  for (const cd of cdBlocks) {
    out.set(cd, pos);
    pos += cd.length;
  }
  out.set(eocd, pos);
  return out;
}

// data/bsg-core/crypto.mjs
async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

// data/bsg-core/input.mjs
var DIRECTION_KEYS = ["both", "long", "short"];
function parseCalibrateInput(params) {
  const sym = String(params.sym || "").trim().toUpperCase();
  const tf = String(params.tf || "").trim().toUpperCase();
  const strategy = String(params.strategy || "day").trim().toLowerCase();
  const kitRaw = params.kit;
  const kit = kitRaw == null || kitRaw === "" || kitRaw === "all" ? null : String(kitRaw).split(",").map((s) => s.trim().toLowerCase()).filter(Boolean);
  const directionRaw = String(params.direction || "both").trim().toLowerCase();
  const direction = DIRECTION_KEYS.includes(directionRaw) ? directionRaw : "both";
  const dailyVol = params.dailyVol != null && params.dailyVol !== "" ? Number(params.dailyVol) : null;
  const interval = params.interval ? String(params.interval) : null;
  const period = params.period ? String(params.period) : null;
  const objective = params.objective ? String(params.objective).trim().toLowerCase() : null;
  const anchorDate = params.anchorDate ? String(params.anchorDate).trim() : null;
  return { sym, tf, strategy, kit, direction, dailyVol, interval, period, objective, anchorDate };
}
function validateCalibrateInput(input) {
  const errors = [];
  if (!input.sym) errors.push("sym is required");
  if (!TF_OPTIONS.find((o) => o.label === input.tf)) {
    errors.push(`tf must be one of ${TF_OPTIONS.map((o) => o.label).join(", ")}`);
  }
  if (!STRATEGY_MODES[input.strategy]) {
    errors.push(`strategy must be one of ${Object.keys(STRATEGY_MODES).join(", ")}`);
  }
  if (input.kit) {
    for (const k of input.kit) {
      if (!["trend", "reversion", "breakout", "volatility"].includes(k)) {
        errors.push(`kit "${k}" must be one of trend, reversion, breakout, volatility, all`);
      }
    }
  }
  if (!DIRECTION_KEYS.includes(input.direction)) {
    errors.push(`direction must be one of ${DIRECTION_KEYS.join(", ")}`);
  }
  if (input.dailyVol != null && (Number.isNaN(input.dailyVol) || input.dailyVol < 0)) {
    errors.push("dailyVol must be a non-negative number");
  }
  return errors;
}

// data/bsg-core/sqb.mjs
async function buildSqb(originalSqbBytes, patchedXmlText, opts = {}) {
  const { includeOriginalBackup = true, outFilename = null, patches = [], ranges = null } = opts;
  const decoder = new TextDecoder();
  const patchedBytes = new TextEncoder().encode(patchedXmlText);
  let backupEntry = null;
  try {
    const original = await extractZipEntry(originalSqbBytes);
    if (decoder.decode(original.raw) !== patchedXmlText) {
      backupEntry = { filename: "config.original.xml", rawBytes: original.raw };
    }
  } catch (_) {
  }
  const mainEntry = { filename: "config.xml", rawBytes: patchedBytes };
  const entries = includeOriginalBackup && backupEntry ? [mainEntry, backupEntry] : [mainEntry];
  const zipBytes = await buildZip(entries);
  return { zipBytes, filename: outFilename, patches, ranges };
}

// data/bsg-core/validation.mjs
var TIMEFRAME_VALIDATION_SPECS = {
  M1: {
    mins: 1,
    name: "1 Minuto (M1)",
    idealSpanMonths: 10,
    minSpanMonths: 6,
    maxSpanMonths: 14,
    oosRatio: 0.25,
    barsPerDay: 1440,
    expectedTradesPerYear: 900,
    minTradesRecommended: 450,
    stagnationMaxDays: 60,
    recommendedSqxPrecision: "Tick",
    evoInSampleRatio: 60,
    wfmRuns: 8,
    wfmOosPct: 20,
    decayHorizonMonths: 3,
    tfRationale: "M1 genera 1,440 barras/d\xEDa (~350,000/a\xF1o en 24h). Un historial mayor a 12 meses genera colapso computacional y sobreajuste a microestructuras y spreads antiguos ya extintos."
  },
  M5: {
    mins: 5,
    name: "5 Minutos (M5)",
    idealSpanMonths: 20,
    minSpanMonths: 14,
    maxSpanMonths: 28,
    oosRatio: 0.22,
    barsPerDay: 288,
    expectedTradesPerYear: 450,
    minTradesRecommended: 350,
    stagnationMaxDays: 120,
    recommendedSqxPrecision: "1 Minute",
    evoInSampleRatio: 55,
    wfmRuns: 10,
    wfmOosPct: 22,
    decayHorizonMonths: 4.5,
    tfRationale: "M5 genera 288 barras/d\xEDa (~72,000/a\xF1o). 18-24 meses proporcionan m\xE1s de 500 trades con spreads modernos sin ruido pre-r\xE9gimen."
  },
  M15: {
    mins: 15,
    name: "15 Minutos (M15)",
    idealSpanMonths: 42,
    // ~3.5 años
    minSpanMonths: 30,
    maxSpanMonths: 54,
    oosRatio: 0.2,
    barsPerDay: 96,
    expectedTradesPerYear: 280,
    minTradesRecommended: 250,
    stagnationMaxDays: 150,
    recommendedSqxPrecision: "1 Minute",
    evoInSampleRatio: 50,
    wfmRuns: 10,
    wfmOosPct: 25,
    decayHorizonMonths: 7,
    tfRationale: "M15 genera 96 barras/d\xEDa (~24,000/a\xF1o). Un rango IIS de 2.5 a 3.5 a\xF1os proporciona ~80,000 barras y cientos de operaciones, capturando reg\xEDmenes recientes sin arrastrar condiciones macro obsoletas."
  },
  M30: {
    mins: 30,
    name: "30 Minutos (M30)",
    idealSpanMonths: 54,
    // ~4.5 años
    minSpanMonths: 36,
    maxSpanMonths: 66,
    oosRatio: 0.22,
    barsPerDay: 48,
    expectedTradesPerYear: 200,
    minTradesRecommended: 200,
    stagnationMaxDays: 200,
    recommendedSqxPrecision: "1 Minute",
    evoInSampleRatio: 50,
    wfmRuns: 10,
    wfmOosPct: 25,
    decayHorizonMonths: 9,
    tfRationale: "M30 equilibra frecuencia y robustez. Requiere 4-5 a\xF1os para asegurar significancia estad\xEDstica en m\xFAltiples ciclos estacionales."
  },
  H1: {
    mins: 60,
    name: "1 Hora (H1)",
    idealSpanMonths: 76,
    // ~6.3 años (ej: 2020.01 a 2026.09)
    minSpanMonths: 48,
    maxSpanMonths: 96,
    oosRatio: 0.22,
    barsPerDay: 24,
    expectedTradesPerYear: 110,
    minTradesRecommended: 130,
    stagnationMaxDays: 365,
    recommendedSqxPrecision: "1 Minute",
    evoInSampleRatio: 50,
    wfmRuns: 12,
    wfmOosPct: 25,
    decayHorizonMonths: 14,
    tfRationale: "H1 es la temporalidad t\xE1ctica de referencia en SQX. Requiere 5-7 a\xF1os para acumular 300+ trades y atravesar contracciones, shocks de volatilidad y expansiones tendenciales."
  },
  H4: {
    mins: 240,
    name: "4 Horas (H4)",
    idealSpanMonths: 108,
    // ~9 años
    minSpanMonths: 72,
    maxSpanMonths: 144,
    oosRatio: 0.25,
    barsPerDay: 6,
    expectedTradesPerYear: 40,
    minTradesRecommended: 50,
    stagnationMaxDays: 600,
    recommendedSqxPrecision: "H1",
    evoInSampleRatio: 65,
    wfmRuns: 8,
    wfmOosPct: 30,
    decayHorizonMonths: 24,
    tfRationale: "H4 genera solo 6 barras/d\xEDa (~1,500/a\xF1o). Para evitar muestras espurias con <50 trades, necesita al menos 8-10 a\xF1os de historial."
  },
  D1: {
    mins: 1440,
    name: "Diario (D1)",
    idealSpanMonths: 144,
    // 12 años
    minSpanMonths: 96,
    maxSpanMonths: 216,
    oosRatio: 0.25,
    barsPerDay: 1,
    expectedTradesPerYear: 18,
    minTradesRecommended: 25,
    stagnationMaxDays: 900,
    recommendedSqxPrecision: "D1",
    evoInSampleRatio: 75,
    wfmRuns: 6,
    wfmOosPct: 30,
    decayHorizonMonths: 36,
    tfRationale: "D1 es trading posicional macro. Con ~250 barras/a\xF1o, un periodo menor a 10 a\xF1os produce submuestreo severo e invalida los tests de Monte Carlo."
  },
  W1: {
    mins: 10080,
    name: "Semanal (W1)",
    idealSpanMonths: 216,
    // 18 años
    minSpanMonths: 144,
    maxSpanMonths: 300,
    oosRatio: 0.25,
    barsPerDay: 0.14,
    expectedTradesPerYear: 6,
    minTradesRecommended: 15,
    stagnationMaxDays: 1200,
    recommendedSqxPrecision: "D1",
    evoInSampleRatio: 80,
    wfmRuns: 4,
    wfmOosPct: 33,
    decayHorizonMonths: 48,
    tfRationale: "W1 opera sobre megatendencias multianuales. Requiere series completas de 15-20+ a\xF1os para cruzar m\xFAltiples ciclos econ\xF3micos mundiales."
  }
};
var ASSET_ARCHETYPE_SPECS = {
  index: {
    spanMultiplier: 1,
    minOosMonthsFloor: 6,
    cycleDescription: "Deriva secular alcista (Equity Risk Premium) + shocks inflacionarios/tasas.",
    regimeRequirement: "IIS debe abarcar al menos un mercado bajista relevante (ej. 2022 en Nasdaq/S&P) para forzar robustez en Drawdown.",
    oosFocus: "El OOS debe testear el r\xE9gimen maduro reciente con tasas altas y rotaci\xF3n sectorial."
  },
  crypto: {
    spanMultiplier: 1.15,
    minOosMonthsFloor: 8,
    cycleDescription: "Ciclo cuatrienal de Halving (Bull explosivo \u2192 Criptoinvierno -80% \u2192 Acumulaci\xF3n \u2192 Expansi\xF3n).",
    regimeRequirement: "Para timeframes H1+, el IIS debe contemplar idealmente las 4 fases del ciclo halving (~48 meses) para no sobreajustar a euforia alcista.",
    oosFocus: "OOS eval\xFAa el cruce entre fases de transici\xF3n o consolidaci\xF3n post-halving."
  },
  commodity: {
    spanMultiplier: 1.05,
    minOosMonthsFloor: 6,
    cycleDescription: "Sensibilidad geopol\xEDtica, estacionalidad f\xEDsica y shocks de oferta/inflaci\xF3n.",
    regimeRequirement: "Equilibrio sim\xE9trico: oros y petr\xF3leos sufren largos valles de compresi\xF3n seguidos de expansiones parab\xF3licas por tensi\xF3n global.",
    oosFocus: "OOS comprueba adaptabilidad ante cambios abruptos en la curva de forward/carry."
  },
  forex_major: {
    spanMultiplier: 0.95,
    minOosMonthsFloor: 5,
    cycleDescription: "Reversi\xF3n a la media macro con tendencias de divergencia de bancos centrales (Carry Trade).",
    regimeRequirement: "Spreads institucionales estables; permite modelos intrad\xEDa con ventanas de validaci\xF3n m\xE1s compactas.",
    oosFocus: "OOS valida consistencia durante fluctuaciones de pol\xEDtica monetaria reciente."
  },
  forex_minor: {
    spanMultiplier: 1,
    minOosMonthsFloor: 6,
    cycleDescription: "Cruces sin USD; mayor dispersi\xF3n de volatilidad y menor liquidez relativa.",
    regimeRequirement: "Requiere comprobar estabilidad de spreads en horas asi\xE1ticas y cambios de correlaci\xF3n cruzada.",
    oosFocus: "OOS verifica resistencia al ensanchamiento friccional nocturno."
  },
  stock: {
    spanMultiplier: 1,
    minOosMonthsFloor: 6,
    cycleDescription: "Riesgo idiosincr\xE1tico por reportes trimestrales de earnings y gaps de apertura.",
    regimeRequirement: "IIS debe cruzar m\xFAltiples temporadas de balances corporativos.",
    oosFocus: "OOS eval\xFAa desempe\xF1o en el trimestre y semestre m\xE1s reciente."
  }
};
var OBJECTIVE_VALIDATION_SPECS = {
  prop_pass: {
    label: "Prop Firm Pass (Sprint Evaluaci\xF3n)",
    icon: "\u26A1",
    oosRatioModifier: -0.05,
    // OOS más compacto y enfocado a recencia
    maxOosMonths: 6,
    minOosMonths: 3,
    evoInSampleRatio: 50,
    rationale: "Foco en sprint a corto plazo (evaluaci\xF3n de 30-90 d\xEDas). El OOS se concentra en los \xFAltimos 3-6 meses para garantizar que la ventaja est\xE9 activa HOY."
  },
  prop_keep: {
    label: "Prop Firm Keep (Fondeada / Consistencia)",
    icon: "\u{1F6E1}\uFE0F",
    oosRatioModifier: 0.02,
    maxOosMonths: 14,
    minOosMonths: 8,
    evoInSampleRatio: 55,
    rationale: "Preservaci\xF3n de cuenta fondeada y retiros peri\xF3dicos. Requiere OOS amplio (8-14 meses) que pruebe resistencia al l\xEDmite de Drawdown diario."
  },
  institutional: {
    label: "Institutional Wealth (Largo Plazo)",
    icon: "\u{1F3DB}\uFE0F",
    oosRatioModifier: 0.06,
    // Mayor proporción de OOS
    spanMultiplier: 1.2,
    maxOosMonths: 24,
    minOosMonths: 12,
    evoInSampleRatio: 60,
    rationale: "Filosof\xEDa institucional multianual (DSR \u2265 0.95). Requiere historial extendido (+20%) y OOS de 12-24 meses para demostrar invulnerabilidad a ciclos macro."
  },
  machine_gun: {
    label: "Metralleta Intrad\xEDa (Alto Turnover)",
    icon: "\u{1F3AF}",
    oosRatioModifier: -0.04,
    spanMultiplier: 0.85,
    maxOosMonths: 5,
    minOosMonths: 2.5,
    evoInSampleRatio: 50,
    rationale: "Alta frecuencia de trades. Como la ventaja microestructural caduca r\xE1pido, se recorta el historial total (-15%) y el OOS se restringe a 2.5-5 meses."
  },
  convexity_tail: {
    label: "Convexity & Tail Hunter (Grandes Asimetr\xEDas)",
    icon: "\u{1F3F9}",
    oosRatioModifier: 0.04,
    spanMultiplier: 1.25,
    maxOosMonths: 24,
    minOosMonths: 10,
    evoInSampleRatio: 65,
    rationale: "Captura eventos de cola y payoffs >3.5R. Dado que estos eventos ocurren pocas veces al a\xF1o, se ampl\xEDa el historial (+25%) para tener muestra suficiente."
  },
  small_compounding: {
    label: "Small Account Compounding (Inter\xE9s Compuesto)",
    icon: "\u{1F4C8}",
    oosRatioModifier: 0,
    maxOosMonths: 10,
    minOosMonths: 5,
    evoInSampleRatio: 50,
    rationale: "Crecimiento geom\xE9trico equilibrado. 5-10 meses de OOS para evaluar rachas de crecimiento."
  },
  high_winrate: {
    label: "Alta Tasa de Acierto (Win Rate >55%)",
    icon: "\u{1F3AF}",
    oosRatioModifier: -0.02,
    maxOosMonths: 8,
    minOosMonths: 4,
    evoInSampleRatio: 50,
    rationale: "Estrategias de alta probabilidad. OOS de 4-8 meses confirma que la tasa de acierto no colapsa en condiciones adversas."
  },
  max_payoff: {
    label: "M\xE1ximo Payoff (Trend Runners)",
    icon: "\u{1F4B0}",
    oosRatioModifier: 0.03,
    spanMultiplier: 1.15,
    maxOosMonths: 18,
    minOosMonths: 8,
    evoInSampleRatio: 60,
    rationale: "Dejar correr ganadores. Requiere cruzar ciclos con fases de tendencia sostenida."
  },
  low_drawdown: {
    label: "Bajo Drawdown (Protecci\xF3n Capital)",
    icon: "\u{1F4C9}",
    oosRatioModifier: 0.03,
    maxOosMonths: 12,
    minOosMonths: 6,
    evoInSampleRatio: 55,
    rationale: "Minimizaci\xF3n de p\xE9rdidas m\xE1ximas. El OOS debe atravesar al menos una correcci\xF3n abrupta."
  },
  breakeven_focused: {
    label: "Foco en Break-Even (Protecci\xF3n R\xE1pida)",
    icon: "\u{1F504}",
    oosRatioModifier: -0.02,
    maxOosMonths: 8,
    minOosMonths: 4,
    evoInSampleRatio: 50,
    rationale: "Estrategias con avance r\xE1pido de Stop a Break-Even. El OOS debe verificar que el trigger de BE no estrangule las operaciones ganadoras ante ruido de microestructura y slippage."
  },
  news_safe: {
    label: "Resistente a Noticias (Eventos Macro)",
    icon: "\u{1F4F0}",
    oosRatioModifier: 0.04,
    spanMultiplier: 1.15,
    maxOosMonths: 18,
    minOosMonths: 8,
    evoInSampleRatio: 60,
    rationale: "Tolerancia a spikes macroecon\xF3micos. Requiere historial ampliado (+15%) para cruzar decenas de publicaciones de alto impacto (NFP, IPC, tipos de inter\xE9s) y verificar que los ensanchamientos de spread no rompan el edge."
  },
  adaptive: {
    label: "Adaptativo (Din\xE1mico MFE/MAE)",
    icon: "\u{1F9E0}",
    oosRatioModifier: 0.01,
    spanMultiplier: 1.05,
    maxOosMonths: 12,
    minOosMonths: 6,
    evoInSampleRatio: 55,
    rationale: "Ajuste adaptativo a la volatilidad y fuerza tendencial (ADX/squeeze). El OOS confirma que los par\xE1metros din\xE1micos transicionen con fluidez entre reg\xEDmenes sin rezago."
  },
  structure: {
    label: "Estructura de Mercado (Swings & Excursiones)",
    icon: "\u{1F4D0}",
    oosRatioModifier: 0.02,
    spanMultiplier: 1.1,
    maxOosMonths: 14,
    minOosMonths: 6,
    evoInSampleRatio: 55,
    rationale: "Niveles t\xE9cnicos anclados a swings y percentiles MAE. Requiere un OOS representativo para confirmar la validez emp\xEDrica de los soportes y resistencias."
  }
};
var STRATEGY_MODE_VALIDATION_SPECS = {
  scalping: {
    spanModifier: 0.75,
    oosMonthsCap: 6,
    rationale: "Scalping: patrones intrasesi\xF3n de vida corta; prioriza datos recientes."
  },
  day: {
    spanModifier: 1,
    oosMonthsCap: 14,
    rationale: "Day Trading: balance est\xE1ndar entre ciclos macro e intrad\xEDa."
  },
  swing: {
    spanModifier: 1.25,
    oosMonthsCap: 20,
    rationale: "Swing Trading: posiciones de varios d\xEDas; requiere span m\xE1s largo."
  },
  position: {
    spanModifier: 1.5,
    oosMonthsCap: 36,
    rationale: "Position Trading: macro-tendencias; requiere hist\xF3rico muy amplio."
  }
};
var STRATEGY_TYPE_VALIDATION_SPECS = {
  trend: {
    key: "trend",
    label: "Trend Following (Tendencial / Momentum)",
    icon: "\u{1F4C8}",
    spanMultiplier: 1.15,
    oosRatioModifier: 0.02,
    minTradesModifier: 1.25,
    evoInSampleRatioModifier: 5,
    decayModifier: 1.1,
    rationale: "Trend Following: Opera con tasas de acierto moderadas (~35-45%) y payoffs elevados (>2.5R). Los clusters de tendencia se intercalan con prolongadas fases laterales; requiere un historial extendido (+15%) y mayor muestra de operaciones para validar que la expectativa positiva no dependa de un \xFAnico rally aislado."
  },
  reversion: {
    key: "reversion",
    label: "Mean Reversion (Reversi\xF3n a la Media)",
    icon: "\u{1F504}",
    spanMultiplier: 0.85,
    oosRatioModifier: -0.03,
    minTradesModifier: 1.1,
    evoInSampleRatioModifier: 0,
    decayModifier: 0.7,
    rationale: "Mean Reversion: Explota ineficiencias de corto plazo y extremos estad\xEDsticos (win rate >55-65%). La ventaja microestructural caduca r\xE1pidamente; requiere mayor recencia (historial -15%) y horizonte OOS m\xE1s acotado para evitar sobreajuste a reg\xEDmenes de volatilidad y liquidez extintos."
  },
  breakout: {
    key: "breakout",
    label: "Breakout (Ruptura de Rangos / Squeeze)",
    icon: "\u{1F680}",
    spanMultiplier: 1.05,
    oosRatioModifier: 0,
    minTradesModifier: 1.05,
    evoInSampleRatioModifier: 0,
    decayModifier: 1,
    rationale: "Breakout: Opera en la transici\xF3n cr\xEDtica entre contracci\xF3n de volatilidad (squeeze) y expansi\xF3n tendencial. El OOS debe comprobar resistencia a trampas de falsas rupturas durante reg\xEDmenes de bajo volumen."
  },
  volatility: {
    key: "volatility",
    label: "Volatility (Volatilidad y Expansi\xF3n ATR)",
    icon: "\u3030",
    spanMultiplier: 1.05,
    oosRatioModifier: 0.01,
    minTradesModifier: 1,
    evoInSampleRatioModifier: 0,
    decayModifier: 1,
    rationale: "Volatilidad: Modela clusters de volatilidad y choques de rango. Requiere que tanto IIS como OOS contengan cambios de r\xE9gimen entre baja, normal y alta volatilidad."
  }
};
function formatSqxDate(date) {
  const d = date instanceof Date ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return "2020.01.01";
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}.${m}.${day}`;
}
function parseSqxDate(val) {
  if (!val) return null;
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? null : new Date(Date.UTC(val.getUTCFullYear(), val.getUTCMonth(), val.getUTCDate()));
  }
  if (typeof val === "number") {
    const dt2 = new Date(val);
    return Number.isNaN(dt2.getTime()) ? null : new Date(Date.UTC(dt2.getUTCFullYear(), dt2.getUTCMonth(), dt2.getUTCDate()));
  }
  const s = String(val).trim();
  const m = s.match(/^(\d{4})[./-](\d{1,2})[./-](\d{1,2})/);
  if (!m) {
    const parsed = new Date(s);
    if (!Number.isNaN(parsed.getTime())) {
      return new Date(Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate()));
    }
    return null;
  }
  const y = parseInt(m[1], 10);
  const mo = parseInt(m[2], 10) - 1;
  const d = parseInt(m[3], 10);
  const dt = new Date(Date.UTC(y, mo, d));
  if (Number.isNaN(dt.getTime()) || dt.getUTCFullYear() !== y || dt.getUTCMonth() !== mo || dt.getUTCDate() !== d) {
    return null;
  }
  return dt;
}
function normalizeTimeframeKey(tf) {
  if (!tf) return "H1";
  if (typeof tf === "number") {
    if (tf <= 1) return "M1";
    if (tf <= 5) return "M5";
    if (tf <= 15) return "M15";
    if (tf <= 30) return "M30";
    if (tf <= 60) return "H1";
    if (tf <= 240) return "H4";
    if (tf <= 1440) return "D1";
    return "W1";
  }
  const s = String(tf).trim().toUpperCase();
  if (TIMEFRAME_VALIDATION_SPECS[s]) return s;
  const num = Number(s);
  if (!Number.isNaN(num) && num > 0) {
    return normalizeTimeframeKey(num);
  }
  if (s === "1M" || s === "M1" || s === "1MIN") return "M1";
  if (s === "5M" || s === "M5" || s === "5MIN") return "M5";
  if (s === "15M" || s === "M15" || s === "15MIN") return "M15";
  if (s === "30M" || s === "M30" || s === "30MIN") return "M30";
  if (s === "60M" || s === "1H" || s === "H1" || s === "60MIN") return "H1";
  if (s === "240M" || s === "4H" || s === "H4" || s === "240MIN") return "H4";
  if (s === "1D" || s === "D1" || s === "1440M" || s === "DAILY") return "D1";
  if (s === "1W" || s === "W1" || s === "10080M" || s === "WEEKLY") return "W1";
  return "H1";
}
var PARQUET_CATALOG = {
  "NAS100_M15": { symbol: "NAS100", tf: "M15", first: "2020.01.01", last: "2026.10.02", bars: 154145, source: "NAS100_M15.parquet" },
  "NAS100": { symbol: "NAS100", tf: "M15", first: "2020.01.01", last: "2026.10.02", bars: 154145, source: "NAS100_M15.parquet" },
  "XAUUSD_M15": { symbol: "XAUUSD", tf: "M15", first: "2020.01.01", last: "2026.10.02", bars: 159688, source: "XAUUSD_M15.parquet" },
  "XAUUSD": { symbol: "XAUUSD", tf: "M15", first: "2020.01.01", last: "2026.10.02", bars: 159688, source: "XAUUSD_M15.parquet" },
  "EURUSD_M15": { symbol: "EURUSD", tf: "M15", first: "2020.01.01", last: "2026.09.25", bars: 167380, source: "EURUSD_M15.parquet" },
  "EURUSD": { symbol: "EURUSD", tf: "M15", first: "2020.01.01", last: "2026.09.25", bars: 167380, source: "EURUSD_M15.parquet" }
};
function getParquetDateSpanFromBuffer(buf) {
  if (!buf || buf.length < 12) return null;
  const len = buf.length;
  if (buf[len - 4] !== 80 || buf[len - 3] !== 65 || buf[len - 2] !== 82 || buf[len - 1] !== 49) {
    return null;
  }
  const metaLen = (buf[len - 8] | buf[len - 7] << 8 | buf[len - 6] << 16 | buf[len - 5] << 24) >>> 0;
  if (metaLen <= 0 || metaLen > len - 8) return null;
  const metaStart = len - 4 - metaLen;
  const meta = buf.subarray ? buf.subarray(metaStart, metaStart + metaLen) : buf.slice(metaStart, metaStart + metaLen);
  const timeColNames = ["timestamp", "time", "datetime", "date"];
  for (const name of timeColNames) {
    const nameBytes = [];
    for (let c = 0; c < name.length; c++) nameBytes.push(name.charCodeAt(c));
    const occurrences = [];
    for (let i = 0; i <= meta.length - nameBytes.length; i++) {
      let match = true;
      for (let j = 0; j < nameBytes.length; j++) {
        if (meta[i + j] !== nameBytes[j]) {
          match = false;
          break;
        }
      }
      if (match) occurrences.push(i);
    }
    if (occurrences.length === 0) continue;
    const candidates = [];
    for (const idx of occurrences) {
      const scanEnd = Math.min(meta.length, idx + 600);
      for (let i = idx; i <= scanEnd - 10; i++) {
        if (meta[i] === 24 && meta[i + 1] === 8) {
          const lo = (meta[i + 2] | meta[i + 3] << 8 | meta[i + 4] << 16 | meta[i + 5] << 24) >>> 0;
          const hi = (meta[i + 6] | meta[i + 7] << 8 | meta[i + 8] << 16 | meta[i + 9] << 24) >>> 0;
          const val = BigInt(lo) | BigInt(hi) << 32n;
          if (val > 315532800000n && val < 2524608000000n) {
            candidates.push(Number(val));
          } else if (val > 315532800000000n && val < 2524608000000000n) {
            candidates.push(Number(val / 1000n));
          } else if (val > 315532800000000000n && val < 2524608000000000000n) {
            candidates.push(Number(val / 1000000n));
          }
        }
      }
    }
    if (candidates.length >= 2) {
      const minMs = Math.min(...candidates);
      const maxMs = Math.max(...candidates);
      const dMin = new Date(minMs);
      const dMax = new Date(maxMs);
      return {
        first: formatSqxDate(dMin),
        last: formatSqxDate(dMax),
        firstIso: dMin.toISOString(),
        lastIso: dMax.toISOString(),
        firstMs: minMs,
        lastMs: maxMs
      };
    }
  }
  return null;
}
function getParquetDateSpan(filePath) {
  try {
    if (typeof process === "undefined" || !process.versions || !process.versions.node) return null;
    const fs = new Function('return typeof require !== "undefined" ? require("fs") : null')();
    if (!fs || !fs.existsSync(filePath)) return null;
    const stat = fs.statSync(filePath);
    if (stat.size < 12) return null;
    const fd = fs.openSync(filePath, "r");
    const readLen = Math.min(stat.size, 65536);
    const buf = Buffer.alloc(readLen);
    fs.readSync(fd, buf, 0, readLen, stat.size - readLen);
    fs.closeSync(fd);
    const span = getParquetDateSpanFromBuffer(buf);
    if (span) {
      return { ...span, sourceFile: filePath };
    }
    return null;
  } catch (_) {
    return null;
  }
}
function findAvailableParquetDataSpan(symbol, tf, searchDirs = []) {
  if (typeof process === "undefined" || !process.versions || !process.versions.node) return null;
  const fs = new Function('return typeof require !== "undefined" ? require("fs") : null')();
  const path = new Function('return typeof require !== "undefined" ? require("path") : null')();
  if (!fs || !path) return null;
  const symClean = String(symbol || "").toUpperCase().trim();
  const tfClean = normalizeTimeframeKey(tf || "H1");
  const dirs = [
    ...searchDirs,
    path.resolve(process.cwd(), "data"),
    path.resolve(process.cwd(), "..", "SQXTools", "data"),
    path.resolve(process.cwd())
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    try {
      const files = fs.readdirSync(dir);
      const exact = files.find((f) => f.toUpperCase() === `${symClean}_${tfClean}.PARQUET`);
      if (exact) {
        const fullPath = path.join(dir, exact);
        const span = getParquetDateSpan(fullPath);
        if (span) return { ...span, sourceFile: exact, fullPath };
      }
      const symFiles = files.filter((f) => f.toUpperCase().startsWith(`${symClean}_`) && f.toLowerCase().endsWith(".parquet"));
      if (symFiles.length > 0) {
        symFiles.sort((a, b) => {
          try {
            return fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs;
          } catch (_) {
            return 0;
          }
        });
        for (const sf of symFiles) {
          const fullPath = path.join(dir, sf);
          const span = getParquetDateSpan(fullPath);
          if (span) return { ...span, sourceFile: sf, fullPath };
        }
      }
    } catch (_) {
    }
  }
  return null;
}
function computeValidationRanges(opts = {}) {
  const sym = String(opts.sym || "NAS100").toUpperCase().trim();
  const tfKey = normalizeTimeframeKey(opts.tf || opts.timeframe || "H1");
  const direction = ["long", "short", "both"].includes(opts.direction) ? opts.direction : "long";
  const strategyMode = ["scalping", "day", "swing", "position"].includes(opts.strategy) ? opts.strategy : "day";
  const objectiveKey = opts.objective || (opts.strategyKey ? opts.strategyKey : "prop_pass");
  const assetType = opts.assetType || classifySym(sym);
  const tfSpec = TIMEFRAME_VALIDATION_SPECS[tfKey] || TIMEFRAME_VALIDATION_SPECS.H1;
  const assetSpec = ASSET_ARCHETYPE_SPECS[assetType] || ASSET_ARCHETYPE_SPECS.index;
  const objSpec = OBJECTIVE_VALIDATION_SPECS[objectiveKey] || OBJECTIVE_VALIDATION_SPECS.prop_pass;
  const stratSpec = STRATEGY_MODE_VALIDATION_SPECS[strategyMode] || STRATEGY_MODE_VALIDATION_SPECS.day;
  const kitInput = opts.kit || opts.strategyType || opts.archetype;
  let activeKits = [];
  if (Array.isArray(kitInput)) {
    activeKits = kitInput.map((k) => String(k).toLowerCase().trim()).filter((k) => STRATEGY_TYPE_VALIDATION_SPECS[k]);
  } else if (typeof kitInput === "string" && kitInput.trim()) {
    activeKits = kitInput.split(",").map((k) => k.toLowerCase().trim()).filter((k) => STRATEGY_TYPE_VALIDATION_SPECS[k]);
  }
  let kitSpanMult = 1;
  let kitOosModifier = 0;
  let kitMinTradesMult = 1;
  let kitDecayMult = 1;
  let kitEvoRatioDelta = 0;
  const kitRationales = [];
  if (activeKits.length > 0) {
    let sumSpan = 0, sumOos = 0, sumTrades = 0, sumDecay = 0, sumEvo = 0;
    for (const k of activeKits) {
      const spec = STRATEGY_TYPE_VALIDATION_SPECS[k];
      sumSpan += spec.spanMultiplier || 1;
      sumOos += spec.oosRatioModifier || 0;
      sumTrades += spec.minTradesModifier || 1;
      sumDecay += spec.decayModifier || 1;
      sumEvo += spec.evoInSampleRatioModifier || 0;
      kitRationales.push(`Arquetipo ${spec.label}: ${spec.rationale}`);
    }
    kitSpanMult = sumSpan / activeKits.length;
    kitOosModifier = sumOos / activeKits.length;
    kitMinTradesMult = sumTrades / activeKits.length;
    kitDecayMult = sumDecay / activeKits.length;
    kitEvoRatioDelta = Math.round(sumEvo / activeKits.length);
  }
  let spanMult = (assetSpec.spanMultiplier || 1) * (stratSpec.spanModifier || 1) * kitSpanMult;
  if (objSpec.spanMultiplier) spanMult *= objSpec.spanMultiplier;
  let dirNote = null;
  if (assetType === "index") {
    if (direction === "short") {
      dirNote = "Direcci\xF3n SHORT en \xEDndice burs\xE1til: dado el sesgo secular alcista (Equity Risk Premium), los shorts son operaciones t\xE1cticas de retroceso r\xE1pido. El IIS debe comprobar que la rentabilidad no dependa de un \xFAnico mes de p\xE1nico.";
      spanMult *= 1.1;
    } else if (direction === "long") {
      dirNote = "Direcci\xF3n LONG en \xEDndice burs\xE1til: alineado con la deriva alcista estructural. El IIS debe contener una fase de contracci\xF3n profunda (ej. Bear market 2022) para validar filtros anti-crash.";
    } else {
      dirNote = "Direcci\xF3n BOTH en \xEDndice burs\xE1til: combina compras pro-deriva con coberturas cortas. El IIS debe auditar que las operaciones cortas no canibalicen el rendimiento alcista.";
    }
  } else if (assetType === "crypto") {
    if (direction === "short") {
      dirNote = "Direcci\xF3n SHORT en criptoactivos: alto riesgo asim\xE9trico. Los criptoactivos sufren rallies parab\xF3licos e incurren en tasas de financiamiento desfavorables. Requiere un IIS que cruce tanto mercados bajistas como fases de consolidaci\xF3n, verificando que no sufra liquidaciones en expansiones.";
      spanMult *= 1.15;
    } else if (direction === "long") {
      dirNote = "Direcci\xF3n LONG en criptoactivos: aprovecha el crecimiento de adopci\xF3n estructural. El IIS debe cruzar un ciclo de Criptoinvierno (-70% a -85%) para demostrar que el edge genera alfa y no es simple exposici\xF3n a la beta alcista.";
    } else {
      dirNote = "Direcci\xF3n BOTH en criptoactivos: balance bidireccional. Requiere verificar que la rama corta se inactive o restrinja durante impulsos parab\xF3licos post-halving.";
    }
  } else if (assetType === "commodity") {
    if (direction === "long") {
      dirNote = "Direcci\xF3n LONG en materias primas: beneficio de cobertura ante inflaci\xF3n y shocks de oferta. El IIS debe atravesar fases prolongadas de deflaci\xF3n y compresi\xF3n de precios.";
    } else if (direction === "short") {
      dirNote = "Direcci\xF3n SHORT en materias primas: operaciones contra-estacionales o de reversi\xF3n a costos de producci\xF3n. Requiere stops estrictos para protegerse de saltos abruptos por eventos geopol\xEDticos.";
      spanMult *= 1.05;
    } else {
      dirNote = "Direcci\xF3n BOTH en materias primas: valida el comportamiento tanto en superciclos de materias primas como en periodos de sobreoferta y compresi\xF3n.";
    }
  } else if (assetType === "forex_major" || assetType === "forex_minor") {
    if (direction === "both") {
      dirNote = "Direcci\xF3n BOTH en Forex: paridades macroecon\xF3micas relativas de suma cero. Se valida que ambas direcciones aporten valor sin que los costes de spread y rollover degraden el balance.";
    } else {
      dirNote = `Direcci\xF3n ${direction.toUpperCase()} en Forex: expuesta al diferencial de tasas de inter\xE9s (Carry Trade) del par. El IIS debe verificar si el sesgo sobrevive a cambios de pol\xEDtica monetaria.`;
    }
  }
  const useParquet = opts.useParquetRange || opts.useFullRange || Boolean(opts.dataSpan) || Boolean(opts.parquetPath);
  let resolvedSpan = opts.dataSpan || null;
  let dataSource = null;
  if (useParquet && !resolvedSpan) {
    if (opts.parquetPath) {
      resolvedSpan = getParquetDateSpan(opts.parquetPath);
      if (resolvedSpan) {
        dataSource = { type: "parquet_file", file: opts.parquetPath, isFullRange: true };
      }
    }
    if (!resolvedSpan) {
      resolvedSpan = findAvailableParquetDataSpan(sym, tfKey);
      if (resolvedSpan) {
        dataSource = { type: "parquet_file", file: resolvedSpan.sourceFile || resolvedSpan.fullPath, isFullRange: true };
      }
    }
    if (!resolvedSpan) {
      const cat = PARQUET_CATALOG[`${sym}_${tfKey}`] || PARQUET_CATALOG[sym];
      if (cat) {
        resolvedSpan = cat;
        dataSource = { type: "parquet_catalog", file: cat.source, isFullRange: true };
      }
    }
  } else if (resolvedSpan) {
    dataSource = {
      type: resolvedSpan.sourceFile ? "parquet_file" : "custom_data_span",
      file: resolvedSpan.sourceFile || "custom",
      isFullRange: true
    };
  }
  let dStart = null;
  let dEnd = null;
  let totalDays = 0;
  let totalMonths = 0;
  const msDay = 864e5;
  if (resolvedSpan && (resolvedSpan.first || resolvedSpan.from || resolvedSpan.dateFrom)) {
    dStart = parseSqxDate(resolvedSpan.first || resolvedSpan.from || resolvedSpan.dateFrom || opts.dateFrom);
    if (useParquet && (resolvedSpan.last || resolvedSpan.to || resolvedSpan.dateTo)) {
      dEnd = parseSqxDate(resolvedSpan.last || resolvedSpan.to || resolvedSpan.dateTo);
    } else {
      dEnd = opts.anchorDate ? parseSqxDate(opts.anchorDate) : parseSqxDate(resolvedSpan.last || resolvedSpan.to || resolvedSpan.dateTo || opts.dateTo);
    }
  } else if (opts.dateFrom && (opts.dateTo || opts.anchorDate)) {
    dStart = parseSqxDate(opts.dateFrom);
    dEnd = parseSqxDate(opts.anchorDate || opts.dateTo);
  }
  const isFullRangeApplied = Boolean(dStart && dEnd && dStart < dEnd);
  if (isFullRangeApplied) {
    totalDays = Math.max(1, Math.round((dEnd.getTime() - dStart.getTime()) / msDay));
    totalMonths = parseFloat((totalDays / 30.4375).toFixed(1));
  } else {
    totalMonths = tfSpec.idealSpanMonths * spanMult;
    totalMonths = Math.max(tfSpec.minSpanMonths, Math.min(tfSpec.maxSpanMonths * 1.3, totalMonths));
    totalDays = Math.round(totalMonths * 30.4375);
    dEnd = opts.anchorDate ? parseSqxDate(opts.anchorDate) : null;
    if (!dEnd && resolvedSpan && (resolvedSpan.last || resolvedSpan.to)) {
      dEnd = parseSqxDate(resolvedSpan.last || resolvedSpan.to);
    }
    if (!dEnd) {
      dEnd = /* @__PURE__ */ new Date();
    }
    dStart = new Date(dEnd.getTime() - totalDays * msDay);
  }
  let effectiveOosRatio = tfSpec.oosRatio + (objSpec.oosRatioModifier || 0) + kitOosModifier;
  effectiveOosRatio = Math.max(0.1, Math.min(0.38, effectiveOosRatio));
  let oosMonths = totalMonths * effectiveOosRatio;
  if (objSpec.maxOosMonths) oosMonths = Math.min(objSpec.maxOosMonths, oosMonths);
  if (objSpec.minOosMonths) oosMonths = Math.max(objSpec.minOosMonths, oosMonths);
  if (stratSpec.oosMonthsCap) oosMonths = Math.min(stratSpec.oosMonthsCap, oosMonths);
  if (assetSpec.minOosMonthsFloor && !objSpec.maxOosMonths) oosMonths = Math.max(assetSpec.minOosMonthsFloor, oosMonths);
  const minFloor = Math.min(objSpec.minOosMonths || 3, Math.max(2, totalMonths * 0.04));
  oosMonths = Math.min(totalMonths * 0.4, Math.max(minFloor, oosMonths));
  if (objSpec.maxOosMonths) oosMonths = Math.min(objSpec.maxOosMonths, oosMonths);
  const oosDays = Math.round(oosMonths * 30.4375);
  const dOosFrom = new Date(dEnd.getTime() - oosDays * msDay);
  const dIisTo = new Date(dOosFrom.getTime() - msDay);
  const iisDays = Math.round((dIisTo.getTime() - dStart.getTime()) / msDay);
  const iisMonths = parseFloat((iisDays / 30.4375).toFixed(1));
  const finalOosMonths = parseFloat((oosDays / 30.4375).toFixed(1));
  const isFromString = formatSqxDate(dStart);
  const isToString = formatSqxDate(dIisTo);
  const oosFromString = formatSqxDate(dOosFrom);
  const oosToString = formatSqxDate(dEnd);
  const iisPct = parseFloat((100 * (iisDays / totalDays)).toFixed(1));
  const oosPct = parseFloat((100 * (oosDays / totalDays)).toFixed(1));
  const sessionFraction = assetType === "crypto" ? 1 : assetType === "forex_major" || assetType === "forex_minor" ? 0.71 : assetType === "commodity" ? 0.67 : assetType === "index" ? 0.45 : 0.19;
  const estimatedBars = Math.round(totalDays * tfSpec.barsPerDay * sessionFraction);
  const estimatedTrades = Math.max(
    Math.round(tfSpec.minTradesRecommended * kitMinTradesMult),
    Math.round(totalMonths / 12 * tfSpec.expectedTradesPerYear * kitMinTradesMult)
  );
  const decayHorizonMonths = parseFloat((tfSpec.decayHorizonMonths * kitDecayMult).toFixed(1));
  const evoInSampleRatio = Math.min(85, Math.max(40, (objSpec.evoInSampleRatio || tfSpec.evoInSampleRatio) + kitEvoRatioDelta));
  const sqxXml = `<OutOfSample showGraph="true">
  <Range dateFrom="${isFromString}" dateTo="${isToString}" type="isv" />
  <Range dateFrom="${oosFromString}" dateTo="${oosToString}" />
</OutOfSample>`;
  const sqxSetupXml = `<Setup dateFrom="${isFromString}" dateTo="${oosToString}" testPrecision="${tfSpec.recommendedSqxPrecision === "Tick" ? 0 : 1}" session="No Session">
  <Chart symbol="${sym}" timeframe="${tfKey}" />
</Setup>`;
  const rationales = [
    `Temporalidad ${tfKey}: ${tfSpec.tfRationale}`,
    `Arquetipo ${assetType.toUpperCase()} (${sym}): ${assetSpec.cycleDescription} ${assetSpec.regimeRequirement}`,
    `Objetivo ${objSpec.label}: ${objSpec.rationale}`,
    `Partici\xF3n matem\xE1tica: ${iisMonths.toFixed(1)} meses IIS (${iisPct}%) para evoluci\xF3n gen\xE9tica + ${finalOosMonths.toFixed(1)} meses OOS (${oosPct}%) para validaci\xF3n ciega de degradaci\xF3n.`
  ];
  if (isFullRangeApplied) {
    rationales.push(
      `Historial completo de datos (Parquet): ${isFromString} a ${oosToString} (${totalMonths.toFixed(1)} meses). Se utiliza el 100% del rango disponible para validaci\xF3n y testing sin recortes ni fechas fijas arbitrarias.`
    );
  }
  if (dirNote) rationales.push(dirNote);
  if (kitRationales.length > 0) rationales.push(...kitRationales);
  return {
    symbol: sym,
    timeframe: tfKey,
    direction,
    strategyMode,
    strategyType: activeKits.join(",") || null,
    activeKits,
    objective: objectiveKey,
    objectiveLabel: objSpec.label,
    assetType,
    fullHistory: {
      dateFrom: isFromString,
      dateTo: oosToString,
      totalMonths: parseFloat(totalMonths.toFixed(1)),
      totalDays,
      estimatedBars
    },
    iis: {
      name: "In-Sample Validation (IIS / ISV)",
      dateFrom: isFromString,
      dateTo: isToString,
      months: parseFloat(iisMonths.toFixed(1)),
      days: iisDays,
      pct: iisPct,
      type: "isv",
      evoInSampleRatio,
      description: "Espacio de construcci\xF3n y calibraci\xF3n gen\xE9tica de bloques. SQX evoluciona sobre este bloque con validaci\xF3n interna."
    },
    oos: {
      name: "Out-of-Sample Puro (OOS)",
      dateFrom: oosFromString,
      dateTo: oosToString,
      months: finalOosMonths,
      days: oosDays,
      pct: oosPct,
      type: "oos",
      description: "Muestra no vista para auditar retenci\xF3n de Sharpe, Win Rate y Profit Factor (degradaci\xF3n <35% aceptable; \u226570% robust edge)."
    },
    dataSource: dataSource ? {
      ...dataSource,
      dateFrom: isFromString,
      dateTo: oosToString,
      totalAvailableDays: totalDays,
      totalAvailableMonths: totalMonths
    } : {
      type: "synthetic_formula",
      isFullRange: false,
      dateFrom: isFromString,
      dateTo: oosToString
    },
    metrics: {
      estimatedBars,
      barsPerDay: tfSpec.barsPerDay,
      minTradesRecommended: Math.round(tfSpec.minTradesRecommended * kitMinTradesMult),
      estimatedTrades,
      stagnationMaxDays: tfSpec.stagnationMaxDays,
      recommendedSqxPrecision: tfSpec.recommendedSqxPrecision,
      recommendedPrecision: tfSpec.recommendedSqxPrecision,
      wfmRuns: tfSpec.wfmRuns,
      wfmOosPct: tfSpec.wfmOosPct,
      decayHorizonMonths
    },
    rationales,
    sqxXml,
    sqxSetupXml
  };
}

// src/lib/template.mjs
var _sqbCache = null;
var _sqbFetchPromise = null;
async function loadTemplateSqb(requestUrl) {
  if (_sqbCache) return _sqbCache;
  if (_sqbFetchPromise) return _sqbFetchPromise;
  const templateUrl = new URL("/BlockSettings.zip", requestUrl).toString();
  _sqbFetchPromise = fetch(templateUrl).then(async (r) => {
    if (!r.ok) throw new Error(`Failed to fetch template: ${r.status}`);
    const buf = await r.arrayBuffer();
    _sqbCache = new Uint8Array(buf);
    return _sqbCache;
  });
  return _sqbFetchPromise;
}

// src/lib/pipeline.mjs
async function runCalibration(input, { requestUrl }) {
  const tfMins = TF_OPTIONS.find((o) => o.label === input.tf).mins;
  const strategyMult = STRATEGY_MODES[input.strategy].mult;
  const assetType = classifySym(input.sym, null);
  const ranges = normalizeRanges(
    computeRanges(tfMins, assetType, input.dailyVol || 0, strategyMult)
  );
  const patches = buildPatchList(ranges, input.kit, null, input.direction);
  let xmlText = "";
  let patchedXml = "";
  let defaults = {};
  const patchSummary = { total: patches.length, byIndicator: {}, changed: 0, unchanged: 0 };
  try {
    const sqbBytes = await loadTemplateSqb(requestUrl);
    const entry = await extractZipEntry(sqbBytes);
    xmlText = new TextDecoder().decode(entry.raw);
    defaults = parseDefaultParams(xmlText);
    patchedXml = applyPatchesToXml(xmlText, patches).xmlString;
    const changedBlocks = /* @__PURE__ */ new Set();
    for (const p of patches) {
      patchSummary.byIndicator[p.indKey] = (patchSummary.byIndicator[p.indKey] || 0) + 1;
      for (const b of p.blocks) {
        const def = defaults[b]?.[p.param];
        if (!def) continue;
        if (String(def.min) !== String(p.range.min) || String(def.max) !== String(p.range.max) || String(def.step) !== String(p.range.step)) {
          changedBlocks.add(b);
        }
      }
    }
    patchSummary.changed = changedBlocks.size;
    patchSummary.unchanged = patches.reduce((acc, p) => acc + p.blocks.length, 0) - changedBlocks.size;
  } catch (_) {
  }
  const kitSuffix = input.kit ? "_" + input.kit.join("-") : "";
  const dirSuffix = input.direction && input.direction !== "both" ? "_" + input.direction : "";
  const filename = `BlockSettings_${input.sym}_${input.tf}_${input.strategy}${kitSuffix}${dirSuffix}.sqb`;
  const validation = computeValidationRanges({
    sym: input.sym,
    tf: input.tf,
    direction: input.direction,
    strategy: input.strategy,
    kit: input.kit,
    objective: input.objective,
    anchorDate: input.anchorDate,
    useParquetRange: input.useParquetRange !== false,
    dataSpan: input.dataSpan
  });
  return { tfMins, strategyMult, assetType, ranges, patches, xmlText, patchedXml, defaults, patchSummary, filename, validation };
}
async function assembleSqb(sqbBytes, patchedXml, opts = {}) {
  const { zipBytes } = await buildSqb(sqbBytes, patchedXml, opts);
  const sha = await sha256Hex(zipBytes);
  return { zipBytes, sha };
}

// src/lib/http.mjs
async function readParams(req) {
  const url = new URL(req.url);
  if (req.method.toUpperCase() === "GET") return Object.fromEntries(url.searchParams);
  const ct = req.headers.get("content-type") || "";
  if (ct.includes("application/json")) return req.json();
  if (ct.includes("application/x-www-form-urlencoded")) {
    return Object.fromEntries(new URLSearchParams(await req.text()));
  }
  try {
    return await req.json();
  } catch (_) {
    return Object.fromEntries(url.searchParams);
  }
}
function corsHeaders(extra = {}) {
  return {
    "access-control-allow-origin": "*",
    "access-control-allow-methods": "GET, POST, OPTIONS",
    "access-control-allow-headers": "content-type",
    ...extra
  };
}
function jsonError(status, error, detail) {
  return new Response(JSON.stringify({ error, detail }), {
    status,
    headers: corsHeaders({ "content-type": "application/json" })
  });
}

// src/api/calibrate.js
var config = { runtime: "nodejs" };
var calibrate_default = {
  async fetch(req) {
    if (req.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: corsHeaders() });
    }
    let params;
    try {
      params = await readParams(req);
    } catch (err) {
      return jsonError(400, "invalid request body", String(err && err.message || err));
    }
    const input = parseCalibrateInput(params);
    const errors = validateCalibrateInput(input);
    if (errors.length) {
      return jsonError(400, "validation failed", errors.join("; "));
    }
    const { assetType, ranges, patches, patchedXml, filename } = await runCalibration(input, { requestUrl: req.url });
    let sqbBytes;
    try {
      sqbBytes = await loadTemplateSqb(req.url);
    } catch (err) {
      return jsonError(502, "template fetch failed", String(err && err.message || err));
    }
    const { zipBytes, sha } = await assembleSqb(sqbBytes, patchedXml, {
      includeOriginalBackup: true,
      outFilename: filename,
      patches,
      ranges
    });
    const kitStr = input.kit ? input.kit.join("-") : "";
    return new Response(zipBytes, {
      status: 200,
      headers: corsHeaders({
        "content-type": "application/zip",
        "content-disposition": `attachment; filename="${filename}"`,
        "cache-control": "public, max-age=300, s-maxage=300",
        "x-sqb-sha256": sha,
        "x-sqb-sym": input.sym,
        "x-sqb-tf": input.tf,
        "x-sqb-strategy": input.strategy,
        "x-sqb-kit": kitStr || "all",
        "x-sqb-direction": input.direction || "both",
        "x-sqb-asset-type": assetType,
        "x-sqb-eff-mult": String(ranges._effMult),
        "x-sqb-vol-mult": String(ranges._volMult),
        "x-sqb-tf-mult": String(ranges._tfMult),
        "x-sqb-patch-count": String(patches.length),
        "x-sqb-bytes": String(zipBytes.length)
      })
    });
  }
};
export {
  config,
  calibrate_default as default
};
