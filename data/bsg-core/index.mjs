// data/bsg-core/index.mjs — Barrel del core BSG.
// Fuente única de verdad de la pipeline de parcheo. Importable desde:
//   • api/* (Vercel Edge runtime)
//   • tests/* (Node)
//   • tools/build-dist.mjs → data/dist/bsg-core.js (window.BSG_CORE)
//
// Re-exporta las constantes de catálogo desde data/bsg-data.mjs y las
// funciones puras desde los submódulos de este directorio.

export {
  INDICATORS,
  KITS,
  SYMBOL_LIST,
  TF_OPTIONS,
  STRATEGY_MODES,
  TYPE_NAMES,
  IND_NAME,
  BLOCK_CATALOG,
  DIRECTION_OPTIONS,
  DIRECTION_OVERRIDES,
} from '../bsg-data.mjs';

export {
  FUTURES_MAP,
  INDEX_MAP,
  COMM_MAP,
  toYahooSym,
  classifySym,
  pipSizeFor,
} from './symbols.mjs';

export { computeVolRegime } from './vol-regime.mjs';

export {
  computeAdx,
  computeBbWidthPct,
  computeSwingRange,
  computeVolPct,
  computeExcursions,
  computeMarketMetrics,
  SLTP_DYNAMIC_PROFILES,
  buildAdaptiveProfile,
  buildStructureProfile,
  buildDynamicProfiles,
  mfeStretch,
  applyRrToSl,
  computeEmpiricalBounds,
  computeMarketDerivedRanges,
  PERCENTILE_SPECS,
  detectMarketTags,
  computeTrailingRanges,
} from './market.mjs';

export {
  BASE_VOL,
  BASE_VMUL,
  tfMult,
  computeRanges,
  niceStep,
  applyDynamicSteps,
  applyConstrainers,
  normalizeRanges,
} from './ranges.mjs';

export {
  REF_PRICE,
  PIP_SIZES,
  SLTP_SESSION_MIN,
  sltpPipSize,
  SLTP_PROFILES,
  SLTP_OBJECTIVE_PROFILES,
  SLTP_SQX_DEFAULTS,
  SLTP_RR_OPTIONS,
  SLTP_RR_DEFAULT,
  tfScale,
  SLTP_STRATEGY_SCALE,
  spreadGuard,
  computeWilderAtr,
  resampleBars,
  sltpIntervalFor,
  computeSltpRanges,
  SLTP_PROFILE_ORDER,
  SLTP_ALL_PROFILE_KEYS,
  recommendSltpProfile,
  SLTP_SENTINELS,
  computeExitAfterBarsRange,
  suggestSl2bePips,
  parseSltpBlockValues,
  analyzeSltpFromBlocks,
} from './sltp.mjs';

export {
  SENTINEL_VALS,
  fmtDefVal,
  resolveRange,
  buildPatchList,
  blockDirection,
  filterPatchesByDirection,
} from './patch-list.mjs';

export {
  escRe,
  cssAttrEscape,
  applyPatchesToXmlRegex,
  applyPatchesToXml,
  parseDefaultParams,
} from './xml-patcher.mjs';

export { validatePatchedDoc, validatePatchedString } from './validate.mjs';

export { extractZipEntry, buildZip } from './zip.mjs';
export { sha256Hex } from './crypto.mjs';
export { parseCalibrateInput, validateCalibrateInput } from './input.mjs';
export { buildSqb } from './sqb.mjs';

export {
  TIMEFRAME_VALIDATION_SPECS,
  ASSET_ARCHETYPE_SPECS,
  OBJECTIVE_VALIDATION_SPECS,
  STRATEGY_MODE_VALIDATION_SPECS,
  STRATEGY_TYPE_VALIDATION_SPECS,
  PARQUET_CATALOG,
  formatSqxDate,
  parseSqxDate,
  normalizeTimeframeKey,
  getParquetDateSpanFromBuffer,
  getParquetDateSpan,
  findAvailableParquetDataSpan,
  computeValidationRanges,
  buildOutOfSampleXml,
} from './validation.mjs';
