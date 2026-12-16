// ⚠ GENERATED FILE — DO NOT EDIT.
// Source of truth: data/bsg-core/ (barrel index.mjs) + data/bsg-data.mjs
// Regenerate with: node tools/build-dist.mjs

var BSG_CORE = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // data/bsg-core/index.mjs
  var index_exports = {};
  __export(index_exports, {
    ASSET_ARCHETYPE_SPECS: () => ASSET_ARCHETYPE_SPECS,
    BASE_VMUL: () => BASE_VMUL,
    BASE_VOL: () => BASE_VOL,
    BLOCK_CATALOG: () => BLOCK_CATALOG,
    COMM_MAP: () => COMM_MAP,
    DIRECTION_OPTIONS: () => DIRECTION_OPTIONS,
    DIRECTION_OVERRIDES: () => DIRECTION_OVERRIDES,
    FUTURES_MAP: () => FUTURES_MAP,
    INDEX_MAP: () => INDEX_MAP,
    INDICATORS: () => INDICATORS,
    IND_NAME: () => IND_NAME,
    KITS: () => KITS,
    OBJECTIVE_VALIDATION_SPECS: () => OBJECTIVE_VALIDATION_SPECS,
    PARQUET_CATALOG: () => PARQUET_CATALOG,
    PERCENTILE_SPECS: () => PERCENTILE_SPECS,
    PIP_SIZES: () => PIP_SIZES,
    REF_PRICE: () => REF_PRICE,
    SENTINEL_VALS: () => SENTINEL_VALS,
    SLTP_ALL_PROFILE_KEYS: () => SLTP_ALL_PROFILE_KEYS,
    SLTP_DYNAMIC_PROFILES: () => SLTP_DYNAMIC_PROFILES,
    SLTP_OBJECTIVE_PROFILES: () => SLTP_OBJECTIVE_PROFILES,
    SLTP_PROFILES: () => SLTP_PROFILES,
    SLTP_PROFILE_ORDER: () => SLTP_PROFILE_ORDER,
    SLTP_RR_DEFAULT: () => SLTP_RR_DEFAULT,
    SLTP_RR_OPTIONS: () => SLTP_RR_OPTIONS,
    SLTP_SENTINELS: () => SLTP_SENTINELS,
    SLTP_SESSION_MIN: () => SLTP_SESSION_MIN,
    SLTP_SQX_DEFAULTS: () => SLTP_SQX_DEFAULTS,
    SLTP_STRATEGY_SCALE: () => SLTP_STRATEGY_SCALE,
    STRATEGY_MODES: () => STRATEGY_MODES,
    STRATEGY_MODE_VALIDATION_SPECS: () => STRATEGY_MODE_VALIDATION_SPECS,
    STRATEGY_TYPE_VALIDATION_SPECS: () => STRATEGY_TYPE_VALIDATION_SPECS,
    SYMBOL_LIST: () => SYMBOL_LIST,
    TF_OPTIONS: () => TF_OPTIONS,
    TIMEFRAME_VALIDATION_SPECS: () => TIMEFRAME_VALIDATION_SPECS,
    TYPE_NAMES: () => TYPE_NAMES,
    analyzeSltpFromBlocks: () => analyzeSltpFromBlocks,
    applyConstrainers: () => applyConstrainers,
    applyDynamicSteps: () => applyDynamicSteps,
    applyPatchesToXml: () => applyPatchesToXml,
    applyPatchesToXmlRegex: () => applyPatchesToXmlRegex,
    applyRrToSl: () => applyRrToSl,
    blockDirection: () => blockDirection,
    buildAdaptiveProfile: () => buildAdaptiveProfile,
    buildDynamicProfiles: () => buildDynamicProfiles,
    buildOutOfSampleXml: () => buildOutOfSampleXml,
    buildPatchList: () => buildPatchList,
    buildSqb: () => buildSqb,
    buildStructureProfile: () => buildStructureProfile,
    buildZip: () => buildZip,
    classifySym: () => classifySym,
    computeAdx: () => computeAdx,
    computeBbWidthPct: () => computeBbWidthPct,
    computeEmpiricalBounds: () => computeEmpiricalBounds,
    computeExcursions: () => computeExcursions,
    computeExitAfterBarsRange: () => computeExitAfterBarsRange,
    computeMarketDerivedRanges: () => computeMarketDerivedRanges,
    computeMarketMetrics: () => computeMarketMetrics,
    computeRanges: () => computeRanges,
    computeSltpRanges: () => computeSltpRanges,
    computeSwingRange: () => computeSwingRange,
    computeTrailingRanges: () => computeTrailingRanges,
    computeValidationRanges: () => computeValidationRanges,
    computeVolPct: () => computeVolPct,
    computeVolRegime: () => computeVolRegime,
    computeWilderAtr: () => computeWilderAtr,
    cssAttrEscape: () => cssAttrEscape,
    detectMarketTags: () => detectMarketTags,
    escRe: () => escRe,
    extractZipEntry: () => extractZipEntry,
    filterPatchesByDirection: () => filterPatchesByDirection,
    findAvailableParquetDataSpan: () => findAvailableParquetDataSpan,
    fmtDefVal: () => fmtDefVal,
    formatSqxDate: () => formatSqxDate,
    getParquetDateSpan: () => getParquetDateSpan,
    getParquetDateSpanFromBuffer: () => getParquetDateSpanFromBuffer,
    mfeStretch: () => mfeStretch,
    niceStep: () => niceStep,
    normalizeRanges: () => normalizeRanges,
    normalizeTimeframeKey: () => normalizeTimeframeKey,
    parseCalibrateInput: () => parseCalibrateInput,
    parseDefaultParams: () => parseDefaultParams,
    parseSltpBlockValues: () => parseSltpBlockValues,
    parseSqxDate: () => parseSqxDate,
    pipSizeFor: () => pipSizeFor,
    recommendSltpProfile: () => recommendSltpProfile,
    resampleBars: () => resampleBars,
    resolveRange: () => resolveRange,
    sha256Hex: () => sha256Hex,
    sltpIntervalFor: () => sltpIntervalFor,
    sltpPipSize: () => sltpPipSize,
    spreadGuard: () => spreadGuard,
    suggestSl2bePips: () => suggestSl2bePips,
    tfMult: () => tfMult,
    tfScale: () => tfScale,
    toYahooSym: () => toYahooSym,
    validateCalibrateInput: () => validateCalibrateInput,
    validatePatchedDoc: () => validatePatchedDoc,
    validatePatchedString: () => validatePatchedString
  });

  // data/bsg-data.mjs
  var SYMBOL_LIST = {
    "Forex Majors": [
      { sym: "EURUSD", name: "Euro / US Dollar", type: "forex_major" },
      { sym: "GBPUSD", name: "Pound / US Dollar", type: "forex_major" },
      { sym: "USDJPY", name: "US Dollar / Yen", type: "forex_major" },
      { sym: "USDCHF", name: "US Dollar / Franc", type: "forex_major" },
      { sym: "AUDUSD", name: "Australian / US Dollar", type: "forex_major" },
      { sym: "USDCAD", name: "US Dollar / Canadian", type: "forex_major" },
      { sym: "NZDUSD", name: "New Zealand / US Dollar", type: "forex_major" }
    ],
    "Forex Menores": [
      { sym: "EURGBP", name: "Euro / Pound", type: "forex_minor" },
      { sym: "EURJPY", name: "Euro / Yen", type: "forex_minor" },
      { sym: "GBPJPY", name: "Pound / Yen", type: "forex_minor" },
      { sym: "EURCHF", name: "Euro / Franc", type: "forex_minor" },
      { sym: "AUDCAD", name: "AUD / Canadian", type: "forex_minor" },
      { sym: "AUDNZD", name: "AUD / NZD", type: "forex_minor" },
      { sym: "CADJPY", name: "Canadian / Yen", type: "forex_minor" },
      { sym: "GBPCHF", name: "Pound / Franc", type: "forex_minor" },
      { sym: "NZDCAD", name: "NZD / Canadian", type: "forex_minor" },
      { sym: "NZDCHF", name: "NZD / Franc", type: "forex_minor" },
      { sym: "NZDJPY", name: "NZD / Yen", type: "forex_minor" },
      { sym: "AUDJPY", name: "AUD / Yen", type: "forex_minor" },
      { sym: "AUDCHF", name: "AUD / Franc", type: "forex_minor" },
      { sym: "CADCHF", name: "Canadian / Franc", type: "forex_minor" },
      { sym: "EURCAD", name: "Euro / Canadian", type: "forex_minor" },
      { sym: "EURNZD", name: "Euro / NZD", type: "forex_minor" },
      { sym: "GBPCAD", name: "Pound / Canadian", type: "forex_minor" }
    ],
    "Futuros": [
      { sym: "NQ", name: "Nasdaq 100 Futures", type: "index" },
      { sym: "ES", name: "S&P 500 Futures", type: "index" },
      { sym: "YM", name: "Dow Jones Futures", type: "index" },
      { sym: "RTY", name: "Russell 2000 Futures", type: "index" },
      { sym: "CL", name: "Crude Oil Futures", type: "commodity" },
      { sym: "GC", name: "Gold Futures", type: "commodity" },
      { sym: "SI", name: "Silver Futures", type: "commodity" },
      { sym: "NG", name: "Natural Gas Futures", type: "commodity" },
      { sym: "ZB", name: "T-Bond Futures", type: "index" },
      { sym: "MNQ", name: "Micro Nasdaq Futures", type: "index" },
      { sym: "MES", name: "Micro S&P Futures", type: "index" },
      { sym: "6B", name: "British Pound Futures", type: "forex_minor" },
      { sym: "6E", name: "Euro FX Futures", type: "forex_minor" },
      { sym: "6J", name: "Japanese Yen Futures", type: "forex_minor" },
      { sym: "6A", name: "Australian Dollar Futures", type: "forex_minor" },
      { sym: "6C", name: "Canadian Dollar Futures", type: "forex_minor" },
      { sym: "HG", name: "Copper Futures", type: "commodity" },
      { sym: "PL", name: "Platinum Futures", type: "commodity" },
      { sym: "PA", name: "Palladium Futures", type: "commodity" }
    ],
    "Crypto": [
      { sym: "BTCUSD", name: "Bitcoin / USD", type: "crypto" },
      { sym: "ETHUSD", name: "Ethereum / USD", type: "crypto" },
      { sym: "XRPUSD", name: "Ripple / USD", type: "crypto" },
      { sym: "SOLUSD", name: "Solana / USD", type: "crypto" },
      { sym: "BNBUSD", name: "BNB / USD", type: "crypto" },
      { sym: "ADAUSD", name: "Cardano / USD", type: "crypto" }
    ],
    "\xCDndices CFD": [
      { sym: "SPX500", name: "S&P 500 CFD", type: "index" },
      { sym: "US100", name: "Nasdaq 100 CFD", type: "index" },
      { sym: "US30", name: "Dow Jones CFD", type: "index" },
      { sym: "GER40", name: "DAX 40 CFD", type: "index" },
      { sym: "UK100", name: "FTSE 100 CFD", type: "index" },
      { sym: "JPN225", name: "Nikkei 225 CFD", type: "index" },
      { sym: "FRA40", name: "CAC 40 CFD", type: "index" },
      { sym: "AUS200", name: "ASX 200 CFD", type: "index" },
      { sym: "ESP35", name: "IBEX 35 CFD", type: "index" },
      { sym: "HK50", name: "Hang Seng CFD", type: "index" },
      { sym: "EUSTX50", name: "Euro Stoxx 50 CFD", type: "index" }
    ],
    "Materias Primas": [
      { sym: "XAUUSD", name: "Gold / USD", type: "commodity" },
      { sym: "XAGUSD", name: "Silver / USD", type: "commodity" },
      { sym: "XTIUSD", name: "WTI Oil / USD", type: "commodity" },
      { sym: "XBRUSD", name: "Brent Oil / USD", type: "commodity" },
      { sym: "NATGAS", name: "Natural Gas", type: "commodity" },
      { sym: "XPDUSD", name: "Palladium / USD", type: "commodity" },
      { sym: "XPTUSD", name: "Platinum / USD", type: "commodity" },
      { sym: "XCUUSD", name: "Copper / USD", type: "commodity" }
    ],
    "Acciones": [
      { sym: "AAPL", name: "Apple Inc.", type: "stock" },
      { sym: "TSLA", name: "Tesla Inc.", type: "stock" },
      { sym: "MSFT", name: "Microsoft Corp.", type: "stock" },
      { sym: "GOOGL", name: "Alphabet (Google)", type: "stock" },
      { sym: "AMZN", name: "Amazon.com Inc.", type: "stock" },
      { sym: "NVDA", name: "NVIDIA Corp.", type: "stock" },
      { sym: "META", name: "Meta Platforms", type: "stock" },
      { sym: "NFLX", name: "Netflix Inc.", type: "stock" },
      { sym: "AMD", name: "Advanced Micro Devices", type: "stock" },
      { sym: "JPM", name: "JPMorgan Chase", type: "stock" },
      { sym: "V", name: "Visa Inc.", type: "stock" },
      { sym: "JNJ", name: "Johnson & Johnson", type: "stock" },
      { sym: "KO", name: "Coca-Cola Co.", type: "stock" },
      { sym: "DIS", name: "Walt Disney Co.", type: "stock" },
      { sym: "INTC", name: "Intel Corp.", type: "stock" }
    ]
  };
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
  var BLOCK_CATALOG = {
    time: {
      label: "Time & Session",
      icon: "\u{1F552}",
      desc: "Bloques de calendario/intra-sesi\xF3n. Sin <Param> por bloque, no calibrables.",
      blocks: [
        "BarDayOfMonth",
        "BarDayOfWeek",
        "BarDayOfWeekIs",
        "BarDayOfWeekIsNot",
        "BarHour",
        "BarHourIs",
        "BarHourIsBigger",
        "BarHourIsSmaller",
        "BarMinute",
        "BarMonth",
        "BarMonthIs",
        "BarMonthIsNot",
        "BarWeekOfMonth",
        "BarOpensAboveHighestAfterOpenBelow",
        "BarOpensAboveLowestAfterOpenBelow",
        "BarOpensBelowHighestAfterOpenAbove",
        "BarOpensBelowLowestAfterOpenAbove",
        "CurrentDayOfWeek",
        "CurrentDayOfWeekIs",
        "CurrentHour",
        "CurrentHourIs",
        "CurrentMinute",
        "CurrentMinuteIs",
        "CurrentMonth",
        "CurrentMonthIs",
        "IsMonthFirstTradingDay",
        "IsMonthLastTradingDay"
      ]
    },
    prices: {
      label: "Prices (referencias de precio)",
      icon: "\u{1F4B2}",
      desc: "Referencias de precio raw + daily/weekly/monthly + sesi\xF3n. Usados como niveles.",
      blocks: [
        "Prices.Ask",
        "Prices.Bid",
        "Prices.Close",
        "Prices.High",
        "Prices.Low",
        "Prices.Open",
        "Prices.CloseD",
        "Prices.CloseM",
        "Prices.CloseW",
        "Prices.HighD",
        "Prices.HighM",
        "Prices.HighW",
        "Prices.LowD",
        "Prices.LowM",
        "Prices.LowW",
        "Prices.OpenD",
        "Prices.OpenM",
        "Prices.OpenW",
        "Prices.SessionClose",
        "Prices.SessionHigh",
        "Prices.SessionLow",
        "Prices.SessionOpen",
        "Prices.HeikenAshiClose",
        "Prices.HeikenAshiHigh",
        "Prices.HeikenAshiLow",
        "Prices.HeikenAshiOpen"
      ]
    },
    stopLimitLevels: {
      label: "Stop / Limit Price Levels",
      icon: "\u{1F6D1}",
      desc: "Niveles de SL/TP referenciando precios/indicadores. No calibrables por bloque.",
      blocks: [
        "Stop/Limit Price Levels.AnchoredVWAP",
        "Stop/Limit Price Levels.Ask",
        "Stop/Limit Price Levels.Bid",
        "Stop/Limit Price Levels.Close",
        "Stop/Limit Price Levels.High",
        "Stop/Limit Price Levels.Low",
        "Stop/Limit Price Levels.Open",
        "Stop/Limit Price Levels.CloseD",
        "Stop/Limit Price Levels.HighD",
        "Stop/Limit Price Levels.LowD",
        "Stop/Limit Price Levels.OpenD",
        "Stop/Limit Price Levels.CloseM",
        "Stop/Limit Price Levels.HighM",
        "Stop/Limit Price Levels.LowM",
        "Stop/Limit Price Levels.OpenM",
        "Stop/Limit Price Levels.CloseW",
        "Stop/Limit Price Levels.HighW",
        "Stop/Limit Price Levels.LowW",
        "Stop/Limit Price Levels.OpenW",
        "Stop/Limit Price Levels.SessionClose",
        "Stop/Limit Price Levels.SessionHigh",
        "Stop/Limit Price Levels.SessionLow",
        "Stop/Limit Price Levels.SessionOpen",
        "Stop/Limit Price Levels.EMA",
        "Stop/Limit Price Levels.SMA",
        "Stop/Limit Price Levels.SMMA",
        "Stop/Limit Price Levels.TEMA",
        "Stop/Limit Price Levels.HullMovingAverage",
        "Stop/Limit Price Levels.LWMA",
        "Stop/Limit Price Levels.LinearRegression",
        "Stop/Limit Price Levels.Ichimoku",
        "Stop/Limit Price Levels.SuperTrend",
        "Stop/Limit Price Levels.VWAP",
        "Stop/Limit Price Levels.KAMA",
        "Stop/Limit Price Levels.GannHiLo",
        "Stop/Limit Price Levels.Pivots",
        "Stop/Limit Price Levels.Fibo",
        "Stop/Limit Price Levels.Fractal",
        "Stop/Limit Price Levels.KeltnerChannel",
        "Stop/Limit Price Levels.MTKeltnerChannel",
        "Stop/Limit Price Levels.Highest",
        "Stop/Limit Price Levels.HighestInRange",
        "Stop/Limit Price Levels.Lowest",
        "Stop/Limit Price Levels.LowestInRange",
        "Stop/Limit Price Levels.TPOProfile",
        "Stop/Limit Price Levels.VolumeProfile",
        "Stop/Limit Price Levels.VolumeProfileCustomHours",
        "Stop/Limit Price Levels.VolumeProfileCustomHoursMultiSession",
        "Stop/Limit Price Levels.HeikenAshiClose",
        "Stop/Limit Price Levels.HeikenAshiHigh",
        "Stop/Limit Price Levels.HeikenAshiLow",
        "Stop/Limit Price Levels.HeikenAshiOpen"
      ]
    },
    stopLimitRanges: {
      label: "Stop / Limit Price Ranges",
      icon: "\u{1F4CF}",
      desc: "Rangos de SL/TP \u2014 ancho en pips / ATR / TrueRange / BB.",
      blocks: [
        "Stop/Limit Price Ranges.BBRange",
        "Stop/Limit Price Ranges.BBWidthRatio",
        "Stop/Limit Price Ranges.BarRange",
        "Stop/Limit Price Ranges.BiggestRange",
        "Stop/Limit Price Ranges.FixedPips",
        "Stop/Limit Price Ranges.SmallestRange",
        "Stop/Limit Price Ranges.TrueRange"
      ]
    },
    position: {
      label: "Position Management",
      icon: "\u{1F4CA}",
      desc: "Reglas de cierre y gesti\xF3n de posici\xF3n.",
      blocks: [
        "_ExitRule_",
        "ProfitTarget.ProfitTarget",
        "TrailingStop.TrailingStop",
        "TrailingStop.TrailingActivation",
        "MoveSL2BE.MoveSL2BE",
        "MoveSL2BE.SL2BEAddPips",
        "StopLoss.StopLoss",
        "ExitAfterBars.ExitAfterBars",
        "EnterAtLimit",
        "EnterAtMarket",
        "EnterAtStop",
        "EnterReverseAtMarket"
      ]
    },
    logic: {
      label: "Logic Helpers",
      icon: "\u2227",
      desc: "Comparadores, l\xF3gicos booleanos y cruces gen\xE9ricos.",
      blocks: [
        "AlwaysTrue",
        "AlwaysFalse",
        "CrossesAbove",
        "CrossesBelow",
        "Equals",
        "Not",
        "NotEquals",
        "IsGreater",
        "IsGreaterCount",
        "IsGreaterOrEqual",
        "IsGreaterPercentil",
        "IsLower",
        "IsLowerCount",
        "IsLowerOrEqual",
        "IsLowerPercentil"
      ]
    },
    woodies: {
      label: "Woodies CCI Sub-Patterns",
      icon: "\u{1FAB5}",
      desc: "Sub-patrones de Woodies CCI. La familia CCI base ya est\xE1 en `cci`.",
      blocks: [
        "WoodiesFamirDown",
        "WoodiesFamirUP",
        "WoodiesTrendDown",
        "WoodiesTrendUP",
        "WoodiesVegasTradeDown",
        "WoodiesVegasTradeUP",
        "WoodiesZLRDown",
        "WoodiesZLRUP"
      ]
    },
    // F0.6: bloques que pertenecen a una familia INDICATORS pero no son
    // calibrables (no tienen el <Param> que declaramos en `params`). Aparecen
    // en el SQB base y los listamos para visibilidad en el catálogo, pero no
    // se incluyen en INDICATORS porque buildPatchList generaría patches que la
    // validación post-patch rechazaría ("Param no encontrado").
    indicatorFamilyAux: {
      label: "Indicator Family Aux (no calibrables)",
      icon: "\u{1F9F1}",
      desc: "Bloques que pertenecen a familias de INDICATORS pero usan params distintos a Period/Length (multi-period, espec\xEDficos del bloque, etc). Documentados para visibilidad.",
      blocks: [
        // AWO (no #Period#)
        "AWOChangesDown",
        "AWOChangesUp",
        "AWOCrossDown",
        "AWOCrossUp",
        "AWOFalling",
        "AWORising",
        "AWOHigher",
        "AWOLower",
        // VWAP/AVWAP multi-period (tienen #FastPeriod#, #SlowPeriod#, #Fast/SlowSessionType#, etc.)
        "FastVWAPAboveSlowVWAP",
        "FastVWAPBelowSlowVWAP",
        "FastAnchoredVWAPAboveSlowAnchoredVWAP",
        "FastAnchoredVWAPBelowSlowAnchoredVWAP",
        // Fractals (IsBearish/BullishFractal: #Indicator#, #Bars#, no #Period#)
        "IsBearishFractal",
        "IsBullishFractal",
        // Volume Profile / TPO (params propios)
        "Indicators.VolumeProfileCustomHours",
        "Indicators.VolumeProfileCustomHoursMultiSession",
        "Indicators.TPOProfile",
        "VPValueShiftDown",
        "VPValueShiftUp",
        "VPFallingPOC",
        "VPRisingPOC",
        // Volume Rising/Falling (no #Period#)
        "VolumeFalling",
        "VolumeRising",
        // MA Advanced multi-period
        "FasterHMAIsAboveSlowerHMA",
        "FasterHMAIsBelowSlowerHMA",
        "FastKAMAAboveSlowKAMA",
        "FastKAMABelowSlowKAMA",
        // Range Aux (no #Period#)
        "Indicators.HighestInRange",
        "Indicators.LowestInRange",
        "Indicators.Number",
        // Generic trend-helpers (no #Period# en sus params Chart/Method/Bars)
        "IsDowntrend",
        "IsUptrend",
        "IsFalling",
        "IsRising",
        // Reflex multi-period
        "FastReflexCrossDownSlowReflex",
        "FastReflexCrossUPSlowReflex",
        // Price Action patterns
        "BullishEngulfing",
        "Hammer",
        "ShootingStar",
        "DarkCloud",
        "PiercingLine",
        "Doji"
      ]
    }
  };
  var TYPE_NAMES = {
    forex_major: "Forex Major",
    forex_minor: "Forex Minor",
    index: "\xCDndice / Futuro",
    crypto: "Crypto",
    commodity: "Materia Prima",
    stock: "Acci\xF3n"
  };
  var IND_NAME = {
    "#Period#": "Per\xEDodo",
    "#KPeriod#": "K Period",
    "#DPeriod#": "D Period",
    "#Slowing#": "Slowing",
    "#Fast#": "Fast",
    "#Slow#": "Slow",
    "#Smooth#": "Smooth",
    "#Deviation#": "Desviaci\xF3n",
    "#FastEMA#": "Fast EMA",
    "#SlowEMA#": "Slow EMA",
    "#SignalPeriod#": "Signal Period",
    "#VWAPPeriod#": "VWAP Period",
    "#StdDevMult#": "StdDev Mult",
    "#Step#": "Step",
    "#Maximum#": "Maximum",
    "#Level#": "Level",
    "#TenkanPeriod#": "Tenkan",
    "#KijunPeriod#": "Kijun",
    "#SenkouPeriod#": "Senkou",
    "#ERPeriod#": "ER Period",
    "#ShortPeriod#": "Short",
    "#LongPeriod#": "Long",
    "#ChannelLength#": "Channel",
    "#AverageLength#": "Average",
    "#StochPeriod#": "Stoch Period",
    "#FastPeriod#": "Fast Period",
    "#SlowPeriod#": "Slow Period",
    "#Gamma#": "Gamma",
    "#ATRPeriod#": "ATR Period",
    "#Length#": "Length",
    "#RSIPeriod#": "RSI Period"
  };
  var DIRECTION_OPTIONS = [
    { key: "both", label: "Ambos", icon: "\u21C5", desc: "Bloques long y short (por defecto)" },
    { key: "long", label: "Solo Longs", icon: "\u2B06", desc: "Solo bloques de se\xF1al larga / bullish" },
    { key: "short", label: "Solo Shorts", icon: "\u2B07", desc: "Solo bloques de se\xF1al corta / bearish" }
  ];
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
  function toYahooSym(raw) {
    const b = raw.trim().toUpperCase().replace(/[_\-].*$/, "");
    if (FUTURES_MAP[b]) return FUTURES_MAP[b];
    if (INDEX_MAP[b]) return INDEX_MAP[b];
    if (COMM_MAP[b]) return COMM_MAP[b];
    if (/^(BTC|ETH|XRP|SOL|DOGE|BNB|ADA|MATIC)/.test(b)) {
      const ccy = b.replace(/(USD|EUR|USDT|BUSD)$/, "");
      return ccy !== b ? ccy + "-USD" : b + "-USD";
    }
    if (b.length === 6) return b + "=X";
    return b;
  }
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
  function pipSizeFor(sym, assetType) {
    const s = String(sym || "").toUpperCase();
    if (assetType === "forex_major" || assetType === "forex_minor") return /JPY$/.test(s) ? 0.01 : 1e-4;
    if (assetType === "commodity") return 0.01;
    return 1;
  }

  // data/bsg-core/vol-regime.mjs
  function computeVolRegime(closes, lookback = 4) {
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
    const p25 = pct(0.25), p50 = pct(0.5), p75 = pct(0.75);
    const current = rolling[rolling.length - 1];
    let regime;
    if (current < p25) regime = "low";
    else if (current > p75) regime = "high";
    else regime = "normal";
    return { regime, current, p25, p50, p75 };
  }

  // data/bsg-core/market.mjs
  var clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  var r2 = (v) => parseFloat(v.toFixed(2));
  function pctRank(sample, v) {
    if (!Array.isArray(sample) || sample.length < 5) return null;
    let less = 0, equal = 0;
    for (const x of sample) {
      if (x < v) less++;
      else if (x === v) equal++;
    }
    return (less + 0.5 * equal) / sample.length;
  }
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
  function computeAdx(bars, period = 14) {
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
      if (tr <= 0) {
        dx.push(0);
        continue;
      }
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
  function computeBbWidthPct(bars, period = 20, dev = 2) {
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
  function computeSwingRange(bars, atr, lookback = 20) {
    if (!bars || bars.length < lookback + 5 || !(atr > 0)) return null;
    const win = bars.slice(bars.length - lookback);
    const hi = Math.max(...win.map((b) => b.h));
    const lo = Math.min(...win.map((b) => b.l));
    const rangeAtr = (hi - lo) / atr;
    if (!Number.isFinite(rangeAtr) || rangeAtr <= 0) return null;
    return { high: hi, low: lo, rangeAtr };
  }
  function computeExcursions(bars, horizon = 12, direction = "long") {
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
      if (direction === "long" || direction === "both") {
        mfeLong.push((hi - c) / a);
        maeLong.push((c - lo) / a);
      }
      if (direction === "short" || direction === "both") {
        mfeShort.push((c - lo) / a);
        maeShort.push((hi - c) / a);
      }
    }
    let mfe, mae;
    if (direction === "long") {
      mfe = mfeLong;
      mae = maeLong;
    } else if (direction === "short") {
      mfe = mfeShort;
      mae = maeShort;
    } else {
      mfe = [...mfeLong, ...mfeShort];
      mae = [...maeLong, ...maeShort];
    }
    if (mfe.length < 100) return null;
    const qs = (arr, ps) => {
      const s = [...arr].sort((a, b) => a - b);
      return ps.map((p) => s[Math.min(s.length - 1, Math.floor(p * (s.length - 1)))]);
    };
    const pList = [0.1, 0.15, 0.2, 0.25, 0.3, 0.35, 0.4, 0.45, 0.5, 0.55, 0.6, 0.65, 0.7, 0.75, 0.8, 0.85, 0.9, 0.95];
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
    const [maeP30, maeP50] = qs(mae, [0.3, 0.5]);
    return { samples: mfe.length, direction, mfe: mfeObj, mae: maeObj, mfeP45, mfeP65, maeP30, maeP50 };
  }
  function volChange(series) {
    if (!series || series.length < 21) return null;
    const mean = (arr) => arr.reduce((a, b) => a + b, 0) / arr.length;
    const prev = mean(series.slice(-20, -10));
    return prev > 0 ? mean(series.slice(-10)) / prev : null;
  }
  function computeVolPct(bars, period = 14) {
    const series = atrSeries(bars, period);
    if (series.length < 30) return null;
    const cur = series[series.length - 1];
    return { atr: cur, pct: pctRank(series.slice(0, -1), cur), change: volChange(series) };
  }
  function computeMarketMetrics(bars, atr = 0, opts = {}) {
    if (!Array.isArray(bars) || bars.length < 60) return null;
    const vol = computeVolPct(bars, 14);
    const effAtr = atr > 0 ? atr : vol ? vol.atr : 0;
    const adx = computeAdx(bars, 14);
    const bb = computeBbWidthPct(bars, 20, 2);
    const swing = computeSwingRange(bars, effAtr, 20);
    const exc = computeExcursions(bars, opts.horizon || 12, opts.direction || "long");
    const trend = adx ? { strength: adx.adx, dir: adx.diPlus >= adx.diMinus ? "up" : "down", diPlus: adx.diPlus, diMinus: adx.diMinus } : null;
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
      hasData: Boolean(adx || bb || vol)
    };
  }
  var SLTP_DYNAMIC_PROFILES = [
    { key: "adaptive", label: "Adaptativo (An\xE1lisis)", icon: "\u{1F9E0}", desc: "SL del mercado real (ADX/squeeze/vol) y TP = SL \xD7 R:R seleccionado (\xB115%), con tope MFE." },
    { key: "structure", label: "Estructura (MFE/MAE)", icon: "\u{1F4D0}", desc: "SL emp\xEDrico (MAE p30-p50) y TP = SL \xD7 R:R seleccionado, tope MFE. Fallback: swing ~1.4\xD7ATR." }
  ];
  function mfeStretch(rr) {
    if (rr <= 1.5) return 1;
    if (rr <= 2) return 1.15;
    if (rr <= 2.5) return 1.3;
    if (rr <= 3) return 1.5;
    return 1.8;
  }
  function applyRrToSl(sl, rr, metrics, opts = {}) {
    const r = Number(rr) > 0 ? Number(rr) : 2;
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
  function tfBucket(tfMins) {
    const m = Math.max(1, tfMins || 15);
    if (m <= 5) return { sl: [0.6, 1], tp: [1.2, 2.4], period: [8, 14] };
    if (m <= 30) return { sl: [1, 1.8], tp: [2, 4], period: [12, 21] };
    if (m <= 240) return { sl: [1.4, 2.4], tp: [2.8, 5.5], period: [14, 26] };
    return { sl: [1.8, 3], tp: [3.5, 7], period: [16, 32] };
  }
  function volAdjustedPeriod(base, metrics, adx) {
    let [lo, hi] = base;
    if (metrics && metrics.hasData) {
      if (metrics.volPct != null) {
        if (metrics.volPct > 0.75) {
          lo *= 0.85;
          hi *= 0.8;
        } else if (metrics.volPct < 0.25) {
          lo *= 1.15;
          hi *= 1.2;
        }
      }
      if (metrics.volChange != null) {
        if (metrics.volChange > 1.3) {
          lo *= 0.85;
          hi *= 0.85;
        } else if (metrics.volChange < 0.75) {
          lo *= 1.1;
          hi *= 1.1;
        }
      }
    }
    lo = clamp(Math.round(lo), 6, 50);
    hi = clamp(Math.round(hi), lo + 1, 50);
    return [lo, hi];
  }
  function buildAdaptiveProfile(metrics, tfMins, strategyKey, rr = 2) {
    const base = tfBucket(tfMins);
    const sl = [...base.sl];
    const adx = metrics && metrics.hasData ? metrics.adx : null;
    if (metrics && metrics.hasData) {
      if (metrics.squeeze) {
        sl[0] *= 1.15;
        sl[1] *= 1.15;
      }
      if (metrics.volPct != null) {
        if (metrics.volPct > 0.75) {
          sl[0] *= 1.1;
          sl[1] *= 1.1;
        } else if (metrics.volPct < 0.25) {
          sl[0] *= 0.9;
          sl[1] *= 0.9;
        }
      }
    }
    const period = volAdjustedPeriod(base.period, metrics, adx);
    const adj = applyRrToSl(sl, rr, metrics, { band: true });
    const out = {
      key: "adaptive",
      sl: { mult: [clamp(r2(adj.sl[0]), 0.3, 4), clamp(r2(adj.sl[1]), 0.35, 4.5)], period: [period[0], period[1]] },
      tp: { mult: adj.tp, period: [period[0], period[1]] }
    };
    if (out.sl.mult[1] <= out.sl.mult[0]) out.sl.mult[1] = r2(out.sl.mult[0] * 1.25);
    if (out.tp.mult[1] <= out.tp.mult[0]) out.tp.mult[1] = r2(out.tp.mult[0] * 1.25);
    return out;
  }
  function buildStructureProfile(metrics, rr = 2) {
    const adx = metrics && metrics.adx != null ? metrics.adx : null;
    const period = volAdjustedPeriod([12, 24], metrics, adx);
    let sl;
    if (metrics && metrics.maeP50 != null) {
      sl = [
        clamp(r2(metrics.maeP30 * 1.05), 0.4, 4),
        clamp(r2(metrics.maeP50 * 1.05), 0.55, 4.5)
      ];
      if (sl[1] <= sl[0]) sl[1] = r2(sl[0] * 1.25);
    } else {
      const swingAtr = metrics && metrics.swingAtr > 0 ? metrics.swingAtr : 1.4;
      sl = [
        clamp(r2(swingAtr * 1.05), 0.4, 4),
        clamp(r2(swingAtr * 1.35), 0.55, 4.5)
      ];
      if (sl[1] <= sl[0]) sl[1] = r2(sl[0] * 1.25);
    }
    const adj = applyRrToSl(sl, rr, metrics, {});
    return {
      key: "structure",
      sl: { mult: adj.sl, period: [period[0], period[1]] },
      tp: { mult: adj.tp, period: [period[0], period[1]] }
    };
  }
  function buildDynamicProfiles(metrics, tfMins, strategyKey, rr = 2) {
    const defs = [
      buildAdaptiveProfile(metrics, tfMins, strategyKey, rr),
      buildStructureProfile(metrics, rr)
    ];
    return defs.map((d) => {
      const meta = SLTP_DYNAMIC_PROFILES.find((p) => p.key === d.key) || {};
      return { ...meta, ...d };
    });
  }
  function computeEmpiricalBounds(exc) {
    if (!exc || !exc.mae || !exc.mfe) return { sl: [0.3, 4.5], tp: [0.5, 12] };
    return {
      sl: [clamp(r2(exc.mae.p10 * 0.8), 0.1, 2), clamp(r2(exc.mae.p95 * 1.2), 1, 8)],
      tp: [clamp(r2(exc.mfe.p10 * 0.8), 0.2, 3), clamp(r2(exc.mfe.p95 * 1.2), 2, 20)]
    };
  }
  function computeMarketDerivedRanges(exc, percentileSpec, rr = 2, opts = {}) {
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
      tpLo = slLo * rr;
      tpHi = slHi * rr;
    }
    const minRr = opts.minRr || 1;
    if (tpLo / slHi < minRr) {
      tpLo = slHi * minRr;
    }
    const bounds = opts.bounds || computeEmpiricalBounds(exc);
    return {
      sl: [clamp(r2(slLo), bounds.sl[0], bounds.sl[1]), clamp(r2(slHi), bounds.sl[0], bounds.sl[1])],
      tp: [clamp(r2(tpLo), bounds.tp[0], bounds.tp[1]), clamp(r2(tpHi), bounds.tp[0], bounds.tp[1])],
      source: "market",
      rr: r2((tpLo + tpHi) / 2 / ((slLo + slHi) / 2))
    };
  }
  var PERCENTILE_SPECS = {
    ultra_tight: { sl: ["p10", "p20"], tp: ["p20", "p40"] },
    aggressive: { sl: ["p20", "p35"], tp: ["p45", "p70"] },
    tight: { sl: ["p25", "p40"], tp: ["p40", "p60"] },
    medium: { sl: ["p30", "p45"], tp: ["p45", "p65"] },
    recommended: { sl: ["p30", "p50"], tp: ["p45", "p65"] },
    high: { sl: ["p40", "p60"], tp: ["p55", "p75"] },
    conservative: { sl: ["p50", "p75"], tp: ["p60", "p80"] },
    ultra_wide: { sl: ["p65", "p85"], tp: ["p70", "p90"] },
    high_winrate: { sl: ["p40", "p55"], tp: ["p35", "p50"] },
    max_payoff: { sl: ["p30", "p45"], tp: ["p80", "p95"] },
    breakeven_focused: { sl: ["p20", "p35"], tp: ["p55", "p80"] },
    low_drawdown: { sl: ["p15", "p30"], tp: ["p35", "p55"] },
    news_safe: { sl: ["p65", "p85"], tp: ["p55", "p75"] }
  };
  function detectMarketTags(metrics) {
    if (!metrics || !metrics.hasData) return [];
    const tags = [];
    if (metrics.adx != null && metrics.adx > 25) {
      const dir = metrics.trend ? metrics.trend.dir : "up";
      tags.push({
        key: "trending",
        label: `Tendencia ${dir === "up" ? "alcista" : "bajista"}`,
        icon: dir === "up" ? "\u{1F4C8}" : "\u{1F4C9}",
        effect: "TP +1 banda de percentiles, periodo ATR m\xE1s corto",
        adx: metrics.adx,
        dir
      });
    }
    if (metrics.adx != null && metrics.adx < 20 && metrics.squeeze) {
      tags.push({
        key: "ranging",
        label: "Lateral (squeeze)",
        icon: "\u2194\uFE0F",
        effect: "SL -10%, TP -15%, reducir holding period"
      });
    }
    if (metrics.volPct != null && metrics.volPct > 0.75) {
      tags.push({
        key: "volatile",
        label: "Volatilidad alta",
        icon: "\u26A1",
        effect: "SL +10%, periodo ATR m\xE1s corto, horizonte de excursi\xF3n reducido",
        volPct: metrics.volPct
      });
    }
    if (metrics.volPct != null && metrics.volPct < 0.25) {
      tags.push({
        key: "calm",
        label: "Mercado calmado",
        icon: "\u{1F634}",
        effect: "SL -10%, periodo ATR m\xE1s largo, reducir ruido",
        volPct: metrics.volPct
      });
    }
    if (metrics.volChange != null && metrics.volChange > 1.3) {
      tags.push({
        key: "vol_rising",
        label: "Vol. en expansi\xF3n",
        icon: "\u{1F53A}",
        effect: "Periodo ATR corto, reacci\xF3n r\xE1pida al nuevo r\xE9gimen",
        volChange: metrics.volChange
      });
    }
    if (metrics.squeeze && !(metrics.adx != null && metrics.adx < 20)) {
      tags.push({
        key: "squeeze",
        label: "Squeeze (contracci\xF3n)",
        icon: "\u{1F504}",
        effect: "SL m\xE1s ancho (breakout inminente), TP amplio"
      });
    }
    if (metrics.mfeSamples > 0) {
      tags.push({
        key: "mfe_available",
        label: `MFE/MAE (${metrics.mfeSamples} muestras)`,
        icon: "\u{1F4CA}",
        effect: "Rangos market-derived activados",
        samples: metrics.mfeSamples
      });
    }
    return tags;
  }
  function computeTrailingRanges(exc, atrPrice = 0, pip = 1) {
    const r22 = (v) => parseFloat(v.toFixed(2));
    const clamp3 = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    const defaults = {
      trailingDistance: { mult: { min: 0.5, max: 1.5, step: 0.1 }, pips: null },
      trailingActivation: { mult: { min: 1, max: 2.5, step: 0.1 }, pips: null },
      sl2beTrigger: { mult: { min: 0.3, max: 0.8, step: 0.1 }, pips: null },
      source: "fallback"
    };
    if (!exc || !exc.mae || !exc.mfe) {
      if (atrPrice > 0 && pip > 0) {
        for (const k of ["trailingDistance", "trailingActivation", "sl2beTrigger"]) {
          const m = defaults[k].mult;
          defaults[k].pips = {
            min: Math.max(1, Math.round(m.min * atrPrice / pip)),
            max: Math.max(2, Math.round(m.max * atrPrice / pip)),
            step: Math.max(1, Math.round(0.1 * atrPrice / pip)) || 1
          };
        }
      }
      return defaults;
    }
    const trailDistLo = clamp3(r22(exc.mae.p30), 0.3, 3);
    const trailDistHi = clamp3(r22(exc.mae.p50), trailDistLo + 0.1, 4);
    const trailActLo = clamp3(r22(exc.mfe.p25), 0.5, 3);
    const trailActHi = clamp3(r22(exc.mfe.p45), trailActLo + 0.1, 5);
    const beLo = clamp3(r22(exc.mfe.p15), 0.2, 2);
    const beHi = clamp3(r22(exc.mfe.p30), beLo + 0.05, 3);
    const toPips = (lo, hi) => {
      if (!(atrPrice > 0) || !(pip > 0)) return null;
      return {
        min: Math.max(1, Math.round(lo * atrPrice / pip)),
        max: Math.max(2, Math.round(hi * atrPrice / pip)),
        step: Math.max(1, Math.round(0.1 * atrPrice / pip)) || 1
      };
    };
    return {
      trailingDistance: {
        mult: { min: trailDistLo, max: trailDistHi, step: 0.1 },
        pips: toPips(trailDistLo, trailDistHi)
      },
      trailingActivation: {
        mult: { min: trailActLo, max: trailActHi, step: 0.1 },
        pips: toPips(trailActLo, trailActHi)
      },
      sl2beTrigger: {
        mult: { min: beLo, max: beHi, step: 0.1 },
        pips: toPips(beLo, beHi)
      },
      source: "market"
    };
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
    const clamp3 = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
    if (out.stoch?.dPeriod && out.stoch?.kPeriod) {
      out.stoch.dPeriod.max = clamp3(out.stoch.dPeriod.max, 1, out.stoch.kPeriod.max);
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
      out.bb.deviation.min = clamp3(out.bb.deviation.min, 0.5, 4);
      out.bb.deviation.max = clamp3(out.bb.deviation.max, 0.5, 4);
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
  var REF_PRICE = { forex_major: 1.1, forex_minor: 100, index: 2e4, crypto: 6e4, commodity: 2500, stock: 200 };
  var PIP_SIZES = {
    // Metales / energías CFD
    XAUUSD: 0.01,
    GOLD: 0.01,
    XAGUSD: 1e-3,
    SILVER: 1e-3,
    XTIUSD: 0.01,
    OIL: 0.01,
    WTI: 0.01,
    USOIL: 0.01,
    XBRUSD: 0.01,
    BRENT: 0.01,
    UKOIL: 0.01,
    NATGAS: 1e-3,
    NG: 1e-3,
    XPDUSD: 0.01,
    PALLADIUM: 0.01,
    XPTUSD: 0.01,
    PLATINUM: 0.01,
    XCUUSD: 1e-3,
    COPPER: 1e-3,
    // Futuros (tick estándar del contrato)
    CL: 0.01,
    MCL: 0.01,
    GC: 0.1,
    MGC: 0.1,
    SI: 5e-3,
    HG: 5e-4,
    PL: 0.1,
    PA: 0.1,
    ZB: 0.03125,
    ZN: 0.015625,
    ZC: 0.25,
    ZW: 0.25,
    ZS: 0.25,
    LE: 0.025,
    GF: 0.025,
    // Futuros de índice (tick del contrato)
    ES: 0.25,
    MES: 0.25,
    NQ: 0.25,
    MNQ: 0.25,
    YM: 1,
    RTY: 0.1,
    // Currency futures: 1 pip = 0.0001 (JPY: 0.01)
    "6B": 1e-4,
    "6E": 1e-4,
    "6J": 0.01,
    "6A": 1e-4,
    "6C": 1e-4,
    "6S": 1e-4,
    "6M": 1e-4,
    "6N": 1e-4
  };
  var SLTP_SESSION_MIN = { stock: 390, index: 390, forex_major: 1440, forex_minor: 1440, crypto: 1440, commodity: 1380 };
  function sltpPipSize(sym, assetType, overrides = null) {
    const s = String(sym || "").toUpperCase().trim().replace(/[_\-].*$/, "");
    if (overrides && overrides[s]) return overrides[s];
    if (PIP_SIZES[s]) return PIP_SIZES[s];
    return pipSizeFor(s, assetType);
  }
  var SLTP_PROFILES = [
    { key: "ultra_tight", label: "Ultra-tight (Scalping)", icon: "\u26A1", desc: "Scalping M1-M5: stops m\xEDnimos y salidas r\xE1pidas.", sl: { mult: [0.4, 0.8], period: [5, 10] }, tp: { mult: [1, 2], period: [5, 10] } },
    { key: "aggressive", label: "Extremo / Agresivo", icon: "\u{1F525}", desc: "Stops ajustados con TP alto: R:R elevada, m\xE1s stop-outs.", sl: { mult: [0.7, 1.2], period: [7, 14] }, tp: { mult: [1.5, 3], period: [7, 14] } },
    { key: "tight", label: "Bajo (Tight)", icon: "\u{1F527}", desc: "Rango estrecho, para day trading r\xE1pido.", sl: { mult: [1, 1.5], period: [10, 14] }, tp: { mult: [2, 4], period: [10, 14] } },
    { key: "medium", label: "Medio", icon: "\u2797", desc: "Equilibrado, ideal para day/swing.", sl: { mult: [1.2, 2], period: [14, 20] }, tp: { mult: [2.5, 5], period: [14, 20] } },
    { key: "recommended", label: "Recomendado", icon: "\u2B50", desc: "Alineado al default SQX: ATR 14-21, R:R \u2248 2.3.", sl: { mult: [1.5, 2.5], period: [14, 21] }, tp: { mult: [3, 6], period: [14, 21] } },
    { key: "high", label: "Alto", icon: "\u{1F4C8}", desc: "Stops amplios para swing/position.", sl: { mult: [2, 3.5], period: [14, 28] }, tp: { mult: [4, 8], period: [14, 28] } },
    { key: "conservative", label: "Conservador", icon: "\u{1F6E1}", desc: "M\xE1xima cobertura: menos stop-outs, m\xE1s p\xE9rdida por trade.", sl: { mult: [2.5, 4], period: [14, 35] }, tp: { mult: [5, 10], period: [14, 35] } },
    { key: "ultra_wide", label: "Ultra-amplio", icon: "\u{1F422}", desc: "Rango m\xE1ximo SQX (ATR hasta 5\xD7, periodo hasta 50).", sl: { mult: [3, 5], period: [14, 50] }, tp: { mult: [6, 12], period: [14, 50] } }
  ];
  var SLTP_OBJECTIVE_PROFILES = [
    { key: "high_winrate", label: "Alta Tasa de Acierto", icon: "\u{1F3AF}", desc: "SL \u2248 TP (R:R ~1:1), optimizado para win rate >55%.", sl: { mult: [0.8, 1.5], period: [10, 18] }, tp: { mult: [0.8, 1.5], period: [10, 18] } },
    { key: "max_payoff", label: "M\xE1ximo Payoff", icon: "\u{1F4B0}", desc: "SL moderado, TP m\xE1ximo: deja correr ganadores.", sl: { mult: [1, 1.8], period: [12, 20] }, tp: { mult: [3.5, 7], period: [12, 20] } },
    { key: "breakeven_focused", label: "Foco en BE", icon: "\u{1F504}", desc: "SL tight + BE trigger bajo, luego deja correr TP.", sl: { mult: [0.7, 1.2], period: [10, 16] }, tp: { mult: [2.5, 5], period: [10, 16] } },
    { key: "low_drawdown", label: "Bajo Drawdown", icon: "\u{1F4C9}", desc: "SL ajustado para minimizar drawdown del equity.", sl: { mult: [0.5, 1], period: [8, 14] }, tp: { mult: [1.2, 2.5], period: [8, 14] } },
    { key: "news_safe", label: "Resistente a News", icon: "\u{1F4F0}", desc: "SL amplio para resistir spikes de noticias.", sl: { mult: [2, 3.5], period: [14, 28] }, tp: { mult: [3, 6], period: [14, 28] } }
  ];
  var SLTP_SQX_DEFAULTS = {
    fixedPips: { min: 5, max: 500, step: 5 },
    atrMult: { min: 1, max: 5, step: 0.1 },
    atrPeriod: { min: 14, max: 50, step: 5 },
    blocks: ["Stop/Limit Price Ranges.FixedPips", "StopLoss.StopLoss", "ProfitTarget.ProfitTarget"]
  };
  var SLTP_RR_OPTIONS = [
    { key: "1.5", value: 1.5, label: "1 : 1.5", desc: "Alta tasa de acierto, TP cercano (scalping)." },
    { key: "2.0", value: 2, label: "1 : 2", desc: "Cl\xE1sico day trading." },
    { key: "2.5", value: 2.5, label: "1 : 2.5", desc: "Default SQX / recommended." },
    { key: "3.0", value: 3, label: "1 : 3", desc: "Swing, menos hits, m\xE1s payoff." },
    { key: "4.0", value: 4, label: "1 : 4", desc: "Agresivo, TP lejano." }
  ];
  var SLTP_RR_DEFAULT = { scalping: 1.5, day: 2, swing: 2.5, position: 3 };
  function tfScale(tfMins) {
    const m = Math.max(1, tfMins || 15);
    if (m <= 1) return 0.7;
    if (m <= 5) return 0.85;
    if (m <= 15) return 1;
    if (m <= 30) return 1.15;
    if (m <= 60) return 1.35;
    if (m <= 240) return 1.55;
    return 1.75;
  }
  var STRATEGY_SCALE = { scalping: 0.75, day: 1, swing: 1.25, position: 1.5 };
  var SLTP_STRATEGY_SCALE = STRATEGY_SCALE;
  function spreadGuard(slPips, spreadPips) {
    if (!(spreadPips > 0) || !(slPips > 0)) return { viable: true, warning: false, blocked: false, ratio: 0, minViableSl: 0 };
    const ratio = parseFloat((spreadPips / slPips).toFixed(3));
    return {
      viable: ratio < 0.2,
      warning: ratio >= 0.15 && ratio < 0.3,
      blocked: ratio >= 0.3,
      ratio,
      minViableSl: parseFloat((spreadPips * 5).toFixed(2))
    };
  }
  function sltpNiceStep(v) {
    if (v <= 1) return 0.25;
    if (v <= 5) return 0.5;
    if (v <= 20) return 1;
    if (v <= 100) return 5;
    if (v <= 500) return 10;
    if (v <= 2e3) return 25;
    return 50;
  }
  var clamp2 = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  function sltpRound(v, step) {
    return Math.max(0, Math.round(v / step) * step);
  }
  function sltpRoundPct(v) {
    return parseFloat(Math.max(0.01, Math.round(v * 100) / 100).toFixed(2));
  }
  function computeWilderAtr(bars, period = 14) {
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
  function resampleBars(bars, factor) {
    if (factor <= 1 || !bars || !bars.length) return bars;
    const out = [];
    for (let i = 0; i < bars.length; i += factor) {
      const slice = bars.slice(i, i + factor);
      if (!slice.length) continue;
      out.push({
        o: slice[0].o,
        h: Math.max(...slice.map((b) => b.h)),
        l: Math.min(...slice.map((b) => b.l)),
        c: slice[slice.length - 1].c
      });
    }
    return out;
  }
  function sltpIntervalFor(tfMins) {
    const m = Math.max(1, tfMins);
    if (m <= 1) return { interval: "1m", range: "7d" };
    if (m <= 5) return { interval: "5m", range: "60d" };
    if (m <= 15) return { interval: "15m", range: "60d" };
    if (m <= 30) return { interval: "30m", range: "60d" };
    if (m <= 60) return { interval: "60m", range: "730d" };
    if (m <= 240) return { interval: "60m", range: "730d", resample: Math.round(m / 60) };
    if (m <= 1440) return { interval: "1d", range: "5y" };
    return { interval: "1wk", range: "10y" };
  }
  function computeSltpRanges(tfMins, assetType, dailyVol = 0, strategyMult = 1, opts = {}) {
    const sym = opts.sym || "";
    const price = opts.lastPrice > 0 ? opts.lastPrice : REF_PRICE[assetType] || 100;
    const useRefPrice = !(opts.lastPrice > 0);
    const pipOverride = opts.pipOverride || null;
    const pip = typeof pipOverride === "number" && pipOverride > 0 ? pipOverride : sltpPipSize(sym, assetType, typeof pipOverride === "object" && pipOverride ? pipOverride : null);
    const unit = assetType === "forex_major" || assetType === "forex_minor" ? "pips" : "points";
    const sigma = dailyVol > 0 ? dailyVol : BASE_VOL[assetType] || 0.01;
    const realAtr = opts.atr > 0 ? opts.atr : 0;
    const atrPeriod = opts.atrPeriod || 14;
    const session = opts.sessionMin || SLTP_SESSION_MIN[assetType] || 1440;
    const tfM = Math.max(1, tfMins);
    const atrPct = realAtr > 0 ? realAtr / price : sigma * Math.sqrt(tfM / session) * 1.6;
    const atrPrice = atrPct * price;
    const atrPips = atrPrice / pip;
    const effMult = tfMult(tfMins) * strategyMult;
    const pipsStep = sltpNiceStep(atrPips);
    const build = (mult) => {
      const fixed = {
        min: sltpRound(atrPips * mult[0], pipsStep),
        max: sltpRound(atrPips * mult[1], pipsStep),
        step: pipsStep
      };
      if (fixed.max <= fixed.min) fixed.max = fixed.min + fixed.step;
      const pct = {
        min: sltpRoundPct(atrPct * mult[0] * 100),
        max: sltpRoundPct(atrPct * mult[1] * 100),
        step: 0.01
      };
      if (pct.max <= pct.min) pct.max = sltpRoundPct(pct.min + 0.01);
      return { fixed, pct, mult: { min: mult[0], max: mult[1], step: 0.1 } };
    };
    const rr = opts.rr > 0 ? opts.rr : SLTP_RR_DEFAULT[opts.strategyKey] || 2;
    const exitBarsRng = computeExitAfterBarsRange(tfMins);
    const horizon = Math.max(4, Math.round((exitBarsRng.min + exitBarsRng.max) / 2));
    const metrics = Array.isArray(opts.bars) && opts.bars.length >= 60 ? computeMarketMetrics(opts.bars, realAtr > 0 ? realAtr : atrPrice, { horizon, direction: opts.direction || "long" }) : null;
    const exc = metrics && metrics.excursions ? metrics.excursions : null;
    const empBounds = exc ? computeEmpiricalBounds(exc) : null;
    const ts = tfScale(tfMins);
    const sts = STRATEGY_SCALE[opts.strategyKey] || 1;
    let volS = 1;
    if (metrics && metrics.hasData) {
      if (metrics.squeeze) volS *= 1.15;
      if (metrics.volPct != null) {
        if (metrics.volPct > 0.75) volS *= 1.1;
        else if (metrics.volPct < 0.25) volS *= 0.9;
      }
    }
    const marketMult = ts * sts * volS;
    const tfm = tfMult(tfMins);
    const scalePeriod = ([lo, hi]) => {
      const min = Math.min(50, Math.max(6, Math.round(lo * tfm)));
      const max = Math.min(50, Math.max(min + 1, Math.round(hi * tfm)));
      return { min, max, step: 1 };
    };
    const anchorSl = (sl) => {
      if (!(metrics && metrics.maeP50 != null)) return sl;
      const lo = Math.max(sl[0], metrics.maeP30 * 0.9);
      const hi = Math.min(sl[1], metrics.maeP50 * 1.8);
      let out = [lo, hi];
      if (out[1] <= out[0]) out[1] = out[0] * 1.25;
      return [clamp2(parseFloat(out[0].toFixed(2)), 0.3, 4.5), clamp2(parseFloat(out[1].toFixed(2)), 0.3, 4.5)];
    };
    const profiles = {};
    for (const p of SLTP_PROFILES) {
      const spec = PERCENTILE_SPECS ? PERCENTILE_SPECS[p.key] : null;
      const mdr = exc && spec && typeof computeMarketDerivedRanges === "function" ? computeMarketDerivedRanges(exc, spec, rr, {
        bounds: empBounds,
        minRr: 1
      }) : null;
      let sl, adj;
      if (mdr) {
        sl = mdr.sl;
        adj = { sl: mdr.sl, tp: mdr.tp };
      } else {
        const slRaw = [p.sl.mult[0] * marketMult, p.sl.mult[1] * marketMult];
        sl = anchorSl(slRaw);
        adj = applyRrToSl(sl, rr, metrics, {});
      }
      const slProf = build(adj.sl);
      const tpProf = build(adj.tp);
      const effRr = (adj.tp[0] + adj.tp[1]) / 2 / ((adj.sl[0] + adj.sl[1]) / 2);
      profiles[p.key] = {
        key: p.key,
        label: p.label,
        icon: p.icon,
        desc: p.desc,
        rr: parseFloat(effRr.toFixed(2)),
        rangeSource: mdr ? "market" : "estimate",
        // NEW: indicates source
        sl: { ...slProf, period: scalePeriod(p.sl.period), periodBase: { min: p.sl.period[0], max: p.sl.period[1], step: 1 } },
        tp: { ...tpProf, period: scalePeriod(p.tp.period), periodBase: { min: p.tp.period[0], max: p.tp.period[1], step: 1 } }
      };
    }
    const OBJ_RR = { high_winrate: 1, max_payoff: null, breakeven_focused: null, low_drawdown: null, news_safe: null };
    const OBJ_MIN_RR = { high_winrate: 0.8, max_payoff: 1.5, breakeven_focused: 1.5, low_drawdown: 1, news_safe: 1 };
    for (const p of SLTP_OBJECTIVE_PROFILES) {
      const spec = PERCENTILE_SPECS ? PERCENTILE_SPECS[p.key] : null;
      const objRr = OBJ_RR[p.key] != null ? OBJ_RR[p.key] : rr > 3 ? rr : rr || 2;
      const mdr = exc && spec && typeof computeMarketDerivedRanges === "function" ? computeMarketDerivedRanges(exc, spec, objRr, {
        bounds: empBounds,
        minRr: OBJ_MIN_RR[p.key] || 1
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
      const effRr = (adj.tp[0] + adj.tp[1]) / 2 / ((adj.sl[0] + adj.sl[1]) / 2);
      profiles[p.key] = {
        key: p.key,
        label: p.label,
        icon: p.icon,
        desc: p.desc,
        rr: parseFloat(effRr.toFixed(2)),
        rangeSource: mdr ? "market" : "estimate",
        sl: { ...slProf, period: scalePeriod(p.sl.period), periodBase: { min: p.sl.period[0], max: p.sl.period[1], step: 1 } },
        tp: { ...tpProf, period: scalePeriod(p.tp.period), periodBase: { min: p.tp.period[0], max: p.tp.period[1], step: 1 } }
      };
    }
    const clampPeriod = ([lo, hi]) => ({
      min: Math.min(50, Math.max(2, Math.round(lo))),
      max: Math.min(50, Math.max(3, Math.round(hi))),
      step: 1
    });
    for (const def of buildDynamicProfiles(metrics, tfMins, opts.strategyKey, rr)) {
      const slProf = build(def.sl.mult);
      const tpProf = build(def.tp.mult);
      const effRr = (def.tp.mult[0] + def.tp.mult[1]) / 2 / ((def.sl.mult[0] + def.sl.mult[1]) / 2);
      profiles[def.key] = {
        key: def.key,
        label: def.label,
        icon: def.icon,
        desc: def.desc,
        rr: parseFloat(effRr.toFixed(2)),
        sl: { ...slProf, period: clampPeriod(def.sl.period), periodBase: { min: def.sl.period[0], max: def.sl.period[1], step: 1 } },
        tp: { ...tpProf, period: clampPeriod(def.tp.period), periodBase: { min: def.tp.period[0], max: def.tp.period[1], step: 1 } }
      };
    }
    const suggestion = {};
    if (opts.strategyKey) {
      for (const regime of ["low", "normal", "high"]) {
        suggestion[regime] = recommendSltpProfile(opts.strategyKey, regime);
      }
    }
    const marketTags = typeof detectMarketTags === "function" && metrics ? detectMarketTags(metrics) : [];
    const trailing = typeof computeTrailingRanges === "function" ? computeTrailingRanges(exc, atrPrice, pip) : null;
    return {
      _meta: {
        direction: opts.direction || "long",
        rangeSource: exc ? "market" : "estimate",
        spread: {
          pips: atrPips > 0 ? parseFloat((opts.spreadPips || 0).toFixed(2)) : 0,
          guard: spreadGuard(atrPips * 1.5, opts.spreadPips || 0)
          // SL mid ≈ 1.5×ATR
        },
        sym,
        assetType,
        tfMins,
        strategyMult,
        effMult,
        rr,
        sigma: parseFloat(sigma.toFixed(6)),
        price,
        useRefPrice,
        pip,
        unit,
        session,
        pipOverride: Boolean(pipOverride),
        atrPct: parseFloat(atrPct.toFixed(6)),
        atrPips: parseFloat(atrPips.toFixed(4)),
        atrSource: realAtr > 0 ? opts.atrSource || "real" : "estimate",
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
          squeeze: metrics.squeeze
        } : null
      },
      profiles,
      suggestion,
      marketTags,
      trailing
    };
  }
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
  var SLTP_STRAT_BASE = {
    scalping: "tight",
    day: "recommended",
    swing: "high",
    position: "conservative"
  };
  function recommendSltpProfile(strategyKey, regime, opts = {}) {
    const base = SLTP_STRAT_BASE[strategyKey] || "recommended";
    let idx = SLTP_PROFILE_ORDER.indexOf(base);
    if (regime === "high") idx = Math.min(SLTP_PROFILE_ORDER.length - 1, idx + 1);
    else if (regime === "low") idx = Math.max(0, idx - 1);
    return SLTP_PROFILE_ORDER[idx];
  }
  var SLTP_SENTINELS = /* @__PURE__ */ new Set([
    "-1000001",
    "-1000002",
    "-1000003",
    "-1000004",
    "-1000005",
    "-1000006",
    "-1000007",
    "-1000008",
    "-1000009",
    "-1000010",
    "-1000011",
    "-1000012",
    "-1000013",
    "-1000014",
    "-1000015",
    "-1000016"
  ]);
  var numOrNull = (v) => {
    if (v == null || v === "" || v === "undefined" || v === "null") return null;
    const n = parseFloat(v);
    return Number.isFinite(n) ? n : null;
  };
  var pickAttr = (tag, name) => (tag.match(new RegExp(`\\b${name}="([^"]*)"`)) || [])[1];
  function computeExitAfterBarsRange(tfMins) {
    const tfm = tfMult(tfMins);
    const lo = Math.min(15, Math.max(2, Math.round(5 / tfm)));
    const hi = Math.min(30, Math.max(lo + 1, Math.round(20 / tfm)));
    return { min: lo, max: hi, step: 1 };
  }
  function suggestSl2bePips(atrPips) {
    const lo = sltpRound(atrPips * 0.25, 1);
    const hi = Math.max(lo + 1, sltpRound(atrPips * 0.5, 1));
    return { min: lo, max: hi, step: 1 };
  }
  function parseSltpBlockValues(xmlString) {
    const out = {};
    const blockRe = /<Block\b[^>]*\bkey="(StopLoss\.StopLoss|ProfitTarget\.ProfitTarget|TrailingStop\.TrailingStop|TrailingStop\.TrailingActivation)"[^>]*>([\s\S]*?)<\/Block>/g;
    let m;
    while (m = blockRe.exec(xmlString)) {
      const blockKey = m[1];
      const values = {};
      const valueRe = /<Value\b[^>]*\bkey="(SQ\.Formulas\.[^"]*)"[^>]*>([\s\S]*?)<\/Value>/g;
      let v;
      while (v = valueRe.exec(m[2])) {
        const params = {};
        const paramRe = /<Param\b[^>]*\bkey="([^"]*)"[^>]*\/>/g;
        let p;
        while (p = paramRe.exec(v[2])) {
          const tag = p[0];
          const rawMin = pickAttr(tag, "minValue");
          const rawMax = pickAttr(tag, "maxValue");
          params[p[1]] = {
            min: numOrNull(rawMin),
            max: numOrNull(rawMax),
            step: numOrNull(pickAttr(tag, "step")),
            sentinel: SLTP_SENTINELS.has(rawMin) || SLTP_SENTINELS.has(rawMax)
          };
        }
        values[v[1]] = params;
      }
      out[blockKey] = values;
    }
    const orderRe = /<Block\b[^>]*\bkey="(EnterAtMarket|EnterAtLimit|EnterAtStop|EnterReverseAtMarket)"[^>]*>([\s\S]*?)<\/Block>/g;
    while (m = orderRe.exec(xmlString)) {
      const blockKey = m[1];
      const p = /<Param\b[^>]*\bkey="#ExitAfterBars\.ExitAfterBars#"[^>]*\/>/g.exec(m[2]);
      if (p) {
        const tag = p[0];
        const rawMin = pickAttr(tag, "minValue");
        const rawMax = pickAttr(tag, "maxValue");
        out[blockKey] = {
          "#ExitAfterBars.ExitAfterBars#": {
            min: numOrNull(rawMin),
            max: numOrNull(rawMax),
            step: numOrNull(pickAttr(tag, "step")),
            sentinel: SLTP_SENTINELS.has(rawMin) || SLTP_SENTINELS.has(rawMax)
          }
        };
      }
    }
    return out;
  }
  function analyzeSltpFromBlocks(blockValues, meta, profile) {
    const rows = [];
    const flags = [];
    const atrPips = meta && meta.atrPips > 0 ? meta.atrPips : 0;
    const price = meta && meta.price > 0 ? meta.price : 1;
    const pip = meta && meta.pip > 0 ? meta.pip : 1;
    const toUnits = (value, kind) => {
      if (kind === "pips") return { pips: value, atrMult: atrPips ? value / atrPips : null, pct: value * pip / price * 100 };
      if (kind === "atrMult") return { pips: atrPips ? value * atrPips : null, atrMult: value, pct: atrPips ? value * atrPips * pip / price * 100 : null };
      return { pips: null, atrMult: null, pct: null, bars: value };
    };
    const fmt2 = (v) => v == null ? null : parseFloat(v.toFixed(2));
    const push = (group, block, valueKey, param, kind, range, suggested, note) => {
      if (!range) return;
      const actual = { min: range.min, max: range.max, step: range.step };
      const units = range.sentinel ? {} : {
        min: toUnits(range.min, kind),
        max: toUnits(range.max, kind)
      };
      let status = "ok";
      if (range.sentinel) {
        status = "unset";
      } else if (kind === "atrMult" && group === "SL" && (range.max > 3.5 || range.min < 0.4)) {
        status = "warn";
      } else if (kind === "pips" && group === "SL" && atrPips && range.max / atrPips > 3.5) {
        status = "warn";
      } else if (kind === "bars" && suggested && (range.min < suggested.min || range.max > suggested.max)) {
        status = "warn";
      }
      if (status === "warn") flags.push(note);
      rows.push({
        group,
        block,
        valueKey,
        param,
        kind,
        actual,
        actualUnits: {
          minPips: units.min ? fmt2(units.min.pips) : null,
          maxPips: units.max ? fmt2(units.max.pips) : null,
          minAtr: units.min ? fmt2(units.min.atrMult) : null,
          maxAtr: units.max ? fmt2(units.max.atrMult) : null,
          minPct: units.min ? fmt2(units.min.pct) : null,
          maxPct: units.max ? fmt2(units.max.pct) : null
        },
        suggested: suggested ? { ...suggested } : null,
        status,
        note: status === "warn" ? note : range.sentinel ? "Sin definir en el .sqb (sentinel SQX)" : ""
      });
    };
    const slBlock = blockValues["StopLoss.StopLoss"] || {};
    const ptBlock = blockValues["ProfitTarget.ProfitTarget"] || {};
    const tsBlock = blockValues["TrailingStop.TrailingStop"] || {};
    const taBlock = blockValues["TrailingStop.TrailingActivation"] || {};
    const exitBars = blockValues["EnterAtMarket"]?.["#ExitAfterBars.ExitAfterBars#"] || blockValues["EnterAtLimit"]?.["#ExitAfterBars.ExitAfterBars#"] || blockValues["EnterAtStop"]?.["#ExitAfterBars.ExitAfterBars#"] || blockValues["EnterReverseAtMarket"]?.["#ExitAfterBars.ExitAfterBars#"];
    const exitBarsSug = computeExitAfterBarsRange(meta ? meta.tfMins : 15);
    const slFixed = slBlock["SQ.Formulas.SLPT.FixedValue"]?.["#Value#"];
    push(
      "SL",
      "StopLoss.StopLoss",
      "FixedValue",
      "#Value#",
      "pips",
      slFixed,
      profile ? profile.sl.fixed : null,
      "Stop Loss (pips) muy amplio: > 3.5\xD7ATR"
    );
    const slAtrV = slBlock["SQ.Formulas.SLPT.ATRBasedValue"]?.["#Value#"];
    push(
      "SL",
      "StopLoss.StopLoss",
      "ATRBasedValue",
      "#Value#",
      "atrMult",
      slAtrV,
      profile ? profile.sl.mult : null,
      "Stop Loss ATR fuera de 0.4-3.5\xD7ATR"
    );
    const slAtrP = slBlock["SQ.Formulas.SLPT.ATRBasedValue"]?.["#AtrPeriod#"];
    push(
      "SL",
      "StopLoss.StopLoss",
      "ATRBasedValue",
      "#AtrPeriod#",
      "bars",
      slAtrP,
      profile ? profile.sl.period : null,
      "ATR period del SL fuera del rango sugerido"
    );
    const ptFixed = ptBlock["SQ.Formulas.SLPT.FixedValue"]?.["#Value#"];
    push(
      "TP",
      "ProfitTarget.ProfitTarget",
      "FixedValue",
      "#Value#",
      "pips",
      ptFixed,
      profile ? profile.tp.fixed : null,
      null
    );
    const ptAtrV = ptBlock["SQ.Formulas.SLPT.ATRBasedValue"]?.["#Value#"];
    push(
      "TP",
      "ProfitTarget.ProfitTarget",
      "ATRBasedValue",
      "#Value#",
      "atrMult",
      ptAtrV,
      profile ? profile.tp.mult : null,
      null
    );
    const ptAtrP = ptBlock["SQ.Formulas.SLPT.ATRBasedValue"]?.["#AtrPeriod#"];
    push(
      "TP",
      "ProfitTarget.ProfitTarget",
      "ATRBasedValue",
      "#AtrPeriod#",
      "bars",
      ptAtrP,
      profile ? profile.tp.period : null,
      "ATR period del TP fuera del rango sugerido"
    );
    const tsAtrV = tsBlock["SQ.Formulas.RangeLevel.ATRBasedValue"]?.["#Value#"];
    push(
      "Trailing",
      "TrailingStop.TrailingStop",
      "ATRBasedValue",
      "#Value#",
      "atrMult",
      tsAtrV,
      null,
      null
    );
    const tsFixed = tsBlock["SQ.Formulas.RangeLevel.FixedValue"]?.["#Value#"];
    push(
      "Trailing",
      "TrailingStop.TrailingStop",
      "FixedValue",
      "#Value#",
      "pips",
      tsFixed,
      null,
      null
    );
    const taAtrV = taBlock["SQ.Formulas.Range.ATRBasedValue"]?.["#Value#"];
    push(
      "Trailing",
      "TrailingStop.TrailingActivation",
      "ATRBasedValue",
      "#Value#",
      "atrMult",
      taAtrV,
      null,
      null
    );
    const taFixed = taBlock["SQ.Formulas.Range.FixedValue"]?.["#Value#"];
    push(
      "Trailing",
      "TrailingStop.TrailingActivation",
      "FixedValue",
      "#Value#",
      "pips",
      taFixed,
      null,
      null
    );
    push(
      "Time",
      "Order blocks",
      null,
      "#ExitAfterBars#",
      "bars",
      exitBars,
      exitBarsSug,
      "Exit after bars fuera del rango sugerido para este TF"
    );
    const mid = (r) => r && !r.sentinel && r.min != null && r.max != null ? (r.min + r.max) / 2 : null;
    const slMid = mid(slAtrV) != null ? { mult: mid(slAtrV) } : mid(slFixed) != null && atrPips ? { pips: mid(slFixed) } : null;
    const tpMid = mid(ptAtrV) != null ? { mult: mid(ptAtrV) } : mid(ptFixed) != null && atrPips ? { pips: mid(ptFixed) } : null;
    if (slMid && tpMid) {
      const slN = slMid.mult != null ? slMid.mult : slMid.pips / atrPips;
      const tpN = tpMid.mult != null ? tpMid.mult : tpMid.pips / atrPips;
      if (slN > 0) {
        const rr = parseFloat((tpN / slN).toFixed(2));
        rows.push({
          group: "Resumen",
          block: "R:R",
          valueKey: null,
          param: "implied",
          kind: "rr",
          actual: { min: rr, max: rr, step: null },
          actualUnits: {},
          suggested: profile ? { min: profile.rr, max: profile.rr, step: null } : null,
          status: rr < 1.5 ? "warn" : "ok",
          note: rr < 1.5 ? "R:R impl\xEDcita < 1.5 \u2014 revisar SL/TP" : ""
        });
        if (rr < 1.5) flags.push("R:R impl\xEDcita < 1.5 \u2014 revisar SL/TP");
      }
    }
    return { rows, flags };
  }

  // data/bsg-core/patch-list.mjs
  var SENTINEL_VALS = /* @__PURE__ */ new Set(["-1000001", "-1000002", "-1000003", "-1000004"]);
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
  function fmtDefVal(v) {
    if (v === null || v === void 0) return "\u2014";
    if (SENTINEL_VALS.has(v)) return "\u2014";
    return v;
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

  // data/bsg-core/validate.mjs
  function validatePatchedDoc(doc, patches) {
    const issues = [];
    const SENTINELS = /* @__PURE__ */ new Set(["-1000001", "-1000002", "-1000003", "-1000004"]);
    const isNum = (v) => v != null && v !== "" && !isNaN(parseFloat(v)) && isFinite(v);
    const isValid = (v) => isNum(v) || SENTINELS.has(String(v));
    const blocksByKey = /* @__PURE__ */ new Map();
    doc.querySelectorAll("Block").forEach((b) => {
      const k = b.getAttribute("key");
      if (!blocksByKey.has(k)) blocksByKey.set(k, []);
      blocksByKey.get(k).push(b);
    });
    const touchedBlocks = /* @__PURE__ */ new Map();
    for (const p of patches) {
      for (const blockKey of p.blocks) {
        const blockEls = blocksByKey.get(blockKey);
        if (!blockEls || blockEls.length === 0) {
          issues.push(`Block no encontrado en XML: ${blockKey}`);
          continue;
        }
        let anyFound = false;
        for (const blockEl of blockEls) {
          const paramEl = blockEl.querySelector(`Param[key="${cssAttrEscape(p.param)}"]`);
          if (!paramEl) continue;
          anyFound = true;
          const min = paramEl.getAttribute("minValue");
          const max = paramEl.getAttribute("maxValue");
          const step = paramEl.getAttribute("step");
          if (!isValid(min)) issues.push(`${blockKey}/${p.param}: minValue inv\xE1lido (${min})`);
          if (!isValid(max)) issues.push(`${blockKey}/${p.param}: maxValue inv\xE1lido (${max})`);
          if (step != null && step !== "" && !(isNum(step) && parseFloat(step) > 0)) {
            issues.push(`${blockKey}/${p.param}: step inv\xE1lido (${step})`);
          }
          if (isNum(min) && isNum(max) && parseFloat(min) > parseFloat(max)) {
            issues.push(`${blockKey}/${p.param}: min(${min}) > max(${max})`);
          }
          if (!touchedBlocks.has(blockKey)) touchedBlocks.set(blockKey, /* @__PURE__ */ new Set());
          touchedBlocks.get(blockKey).add(p.param);
        }
        if (!anyFound) issues.push(`Param no encontrado: ${blockKey} \u2192 ${p.param}`);
      }
    }
    const getRange = (indKey, paramKey) => {
      for (const p of patches) {
        if (p.indKey === indKey && p.param === paramKey) return p.range;
      }
      return null;
    };
    const checkOrder = (a, op, b, label) => {
      if (!a || !b) return;
      if (op === "<" && !(a.max < b.min)) issues.push(`Constrainer ${label}: ${a.max} !< ${b.min}`);
      if (op === "<=" && !(a.max <= b.min)) issues.push(`Constrainer ${label}: ${a.max} !<= ${b.min}`);
      if (op === ">" && !(a.min > b.max)) issues.push(`Constrainer ${label}: ${a.min} !> ${b.max}`);
    };
    checkOrder(getRange("stoch", "dPeriod"), "<=", getRange("stoch", "kPeriod"), "Stoch dPeriod \u2264 kPeriod");
    checkOrder(getRange("macd", "fast"), "<", getRange("macd", "slow"), "MACD fast < slow");
    checkOrder(getRange("ichimoku", "tenkan"), "<", getRange("ichimoku", "kijun"), "Ichimoku tenkan < kijun");
    checkOrder(getRange("ichimoku", "kijun"), "<", getRange("ichimoku", "senkou"), "Ichimoku kijun < senkou");
    checkOrder(getRange("kama", "short"), ">", getRange("kama", "long"), "KAMA long > short");
    const bb = getRange("bb", "deviation");
    if (bb) {
      if (parseFloat(bb.min) < 0.5 || parseFloat(bb.max) > 4) {
        issues.push(`BB deviation fuera de [0.5, 4]: ${bb.min}\u2013${bb.max}`);
      }
    }
    return issues;
  }
  function validatePatchedString(xmlString, patches) {
    const issues = [];
    const SENTINELS = /* @__PURE__ */ new Set(["-1000001", "-1000002", "-1000003", "-1000004"]);
    for (const p of patches) {
      const min = p.range.min, max = p.range.max, step = p.range.step;
      if (min != null && max != null && !isNaN(parseFloat(min)) && !isNaN(parseFloat(max))) {
        if (parseFloat(min) > parseFloat(max)) issues.push(`${p.indKey}/${p.param}: min(${min}) > max(${max})`);
      }
      if (step != null && step !== "" && isNaN(parseFloat(step))) {
        issues.push(`${p.indKey}/${p.param}: step no num\xE9rico (${step})`);
      }
    }
    const getRange = (indKey, paramKey) => patches.find((p) => p.indKey === indKey && p.param === paramKey)?.range;
    const bb = getRange("bb", "deviation");
    if (bb && !SENTINELS.has(String(bb.min)) && (parseFloat(bb.min) < 0.5 || parseFloat(bb.max) > 4)) {
      issues.push(`BB deviation fuera de [0.5, 4]: ${bb.min}\u2013${bb.max}`);
    }
    return issues;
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
  function buildOutOfSampleXml(iisDateFrom, iisDateTo, oosDateFrom, oosDateTo) {
    const isFrom = formatSqxDate(iisDateFrom);
    const isTo = formatSqxDate(iisDateTo);
    const oosFrom = formatSqxDate(oosDateFrom);
    const oosTo = formatSqxDate(oosDateTo);
    return `<OutOfSample showGraph="true">
  <Range dateFrom="${isFrom}" dateTo="${isTo}" type="isv" />
  <Range dateFrom="${oosFrom}" dateTo="${oosTo}" />
</OutOfSample>`;
  }
  return __toCommonJS(index_exports);
})();

(function () {
  window.BSG_DATA = {
    SYMBOL_LIST: BSG_CORE.SYMBOL_LIST,
    TF_OPTIONS: BSG_CORE.TF_OPTIONS,
    STRATEGY_MODES: BSG_CORE.STRATEGY_MODES,
    INDICATORS: BSG_CORE.INDICATORS,
    KITS: BSG_CORE.KITS,
    BLOCK_CATALOG: BSG_CORE.BLOCK_CATALOG,
    TYPE_NAMES: BSG_CORE.TYPE_NAMES,
    IND_NAME: BSG_CORE.IND_NAME,
    DIRECTION_OPTIONS: BSG_CORE.DIRECTION_OPTIONS,
  };
})();

