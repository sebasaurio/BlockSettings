// data/bsg-core/validation.mjs — Partición de Validación IIS (In-Sample) & OOS (Out-of-Sample).
// Módulo puro ESM, cross-runtime (Node.js, Browser, Vercel Edge).
//
// Fundamento Cuantitativo:
//   • IIS (In-Sample / In-Sample Validation - ISV): Espacio de descubrimiento genético
//     y calibración de parámetros. En SQX: <Range dateFrom="..." dateTo="..." type="isv" />
//     con ratio interno de evolución (<EvoInSamplePeriod ratio="..." />).
//   • OOS (Out-of-Sample Puro): Muestra sequestered ciega para evaluar robustez
//     y degradación (DSR, degradación de Sharpe/Profit Factor). <Range dateFrom="..." dateTo="..." />
//   • No genérico: M15 procesa 96 barras/día (~24,000/año) con rápida obsolescencia
//     microestructural, requiriendo un IIS acotado (2.5-3.5 años) y OOS reciente (6-9 meses);
//     mientras H1 requiere 5-6 años e H4/D1 requiere 8-12+ años para acumular significancia
//     estadística. Además, índices con sesgo secular alcista, ciclos cuatrienales de crypto,
//     shocks geopolíticos en commodities y objetivos (PropPass vs Institutional) modulan
//     activamente el horizonte óptimo.

import { classifySym } from './symbols.mjs';

// ── Perfiles Base por Timeframe ──────────────────────────────────────────────
export const TIMEFRAME_VALIDATION_SPECS = {
  M1: {
    mins: 1,
    name: '1 Minuto (M1)',
    idealSpanMonths: 10,
    minSpanMonths: 6,
    maxSpanMonths: 14,
    oosRatio: 0.25,
    barsPerDay: 1440,
    expectedTradesPerYear: 900,
    minTradesRecommended: 450,
    stagnationMaxDays: 60,
    recommendedSqxPrecision: 'Tick',
    evoInSampleRatio: 60,
    wfmRuns: 8,
    wfmOosPct: 20,
    decayHorizonMonths: 3,
    tfRationale: 'M1 genera 1,440 barras/día (~350,000/año en 24h). Un historial mayor a 12 meses genera colapso computacional y sobreajuste a microestructuras y spreads antiguos ya extintos.',
  },
  M5: {
    mins: 5,
    name: '5 Minutos (M5)',
    idealSpanMonths: 20,
    minSpanMonths: 14,
    maxSpanMonths: 28,
    oosRatio: 0.22,
    barsPerDay: 288,
    expectedTradesPerYear: 450,
    minTradesRecommended: 350,
    stagnationMaxDays: 120,
    recommendedSqxPrecision: '1 Minute',
    evoInSampleRatio: 55,
    wfmRuns: 10,
    wfmOosPct: 22,
    decayHorizonMonths: 4.5,
    tfRationale: 'M5 genera 288 barras/día (~72,000/año). 18-24 meses proporcionan más de 500 trades con spreads modernos sin ruido pre-régimen.',
  },
  M15: {
    mins: 15,
    name: '15 Minutos (M15)',
    idealSpanMonths: 42, // ~3.5 años
    minSpanMonths: 30,
    maxSpanMonths: 54,
    oosRatio: 0.20,
    barsPerDay: 96,
    expectedTradesPerYear: 280,
    minTradesRecommended: 250,
    stagnationMaxDays: 150,
    recommendedSqxPrecision: '1 Minute',
    evoInSampleRatio: 50,
    wfmRuns: 10,
    wfmOosPct: 25,
    decayHorizonMonths: 7,
    tfRationale: 'M15 genera 96 barras/día (~24,000/año). Un rango IIS de 2.5 a 3.5 años proporciona ~80,000 barras y cientos de operaciones, capturando regímenes recientes sin arrastrar condiciones macro obsoletas.',
  },
  M30: {
    mins: 30,
    name: '30 Minutos (M30)',
    idealSpanMonths: 54, // ~4.5 años
    minSpanMonths: 36,
    maxSpanMonths: 66,
    oosRatio: 0.22,
    barsPerDay: 48,
    expectedTradesPerYear: 200,
    minTradesRecommended: 200,
    stagnationMaxDays: 200,
    recommendedSqxPrecision: '1 Minute',
    evoInSampleRatio: 50,
    wfmRuns: 10,
    wfmOosPct: 25,
    decayHorizonMonths: 9,
    tfRationale: 'M30 equilibra frecuencia y robustez. Requiere 4-5 años para asegurar significancia estadística en múltiples ciclos estacionales.',
  },
  H1: {
    mins: 60,
    name: '1 Hora (H1)',
    idealSpanMonths: 76, // ~6.3 años (ej: 2020.01 a 2026.09)
    minSpanMonths: 48,
    maxSpanMonths: 96,
    oosRatio: 0.22,
    barsPerDay: 24,
    expectedTradesPerYear: 110,
    minTradesRecommended: 130,
    stagnationMaxDays: 365,
    recommendedSqxPrecision: '1 Minute',
    evoInSampleRatio: 50,
    wfmRuns: 12,
    wfmOosPct: 25,
    decayHorizonMonths: 14,
    tfRationale: 'H1 es la temporalidad táctica de referencia en SQX. Requiere 5-7 años para acumular 300+ trades y atravesar contracciones, shocks de volatilidad y expansiones tendenciales.',
  },
  H4: {
    mins: 240,
    name: '4 Horas (H4)',
    idealSpanMonths: 108, // ~9 años
    minSpanMonths: 72,
    maxSpanMonths: 144,
    oosRatio: 0.25,
    barsPerDay: 6,
    expectedTradesPerYear: 40,
    minTradesRecommended: 50,
    stagnationMaxDays: 600,
    recommendedSqxPrecision: 'H1',
    evoInSampleRatio: 65,
    wfmRuns: 8,
    wfmOosPct: 30,
    decayHorizonMonths: 24,
    tfRationale: 'H4 genera solo 6 barras/día (~1,500/año). Para evitar muestras espurias con <50 trades, necesita al menos 8-10 años de historial.',
  },
  D1: {
    mins: 1440,
    name: 'Diario (D1)',
    idealSpanMonths: 144, // 12 años
    minSpanMonths: 96,
    maxSpanMonths: 216,
    oosRatio: 0.25,
    barsPerDay: 1,
    expectedTradesPerYear: 18,
    minTradesRecommended: 25,
    stagnationMaxDays: 900,
    recommendedSqxPrecision: 'D1',
    evoInSampleRatio: 75,
    wfmRuns: 6,
    wfmOosPct: 30,
    decayHorizonMonths: 36,
    tfRationale: 'D1 es trading posicional macro. Con ~250 barras/año, un periodo menor a 10 años produce submuestreo severo e invalida los tests de Monte Carlo.',
  },
  W1: {
    mins: 10080,
    name: 'Semanal (W1)',
    idealSpanMonths: 216, // 18 años
    minSpanMonths: 144,
    maxSpanMonths: 300,
    oosRatio: 0.25,
    barsPerDay: 0.14,
    expectedTradesPerYear: 6,
    minTradesRecommended: 15,
    stagnationMaxDays: 1200,
    recommendedSqxPrecision: 'D1',
    evoInSampleRatio: 80,
    wfmRuns: 4,
    wfmOosPct: 33,
    decayHorizonMonths: 48,
    tfRationale: 'W1 opera sobre megatendencias multianuales. Requiere series completas de 15-20+ años para cruzar múltiples ciclos económicos mundiales.',
  },
};

// ── Moduladores por Arquetipo de Activo ───────────────────────────────────────
export const ASSET_ARCHETYPE_SPECS = {
  index: {
    spanMultiplier: 1.0,
    minOosMonthsFloor: 6,
    cycleDescription: 'Deriva secular alcista (Equity Risk Premium) + shocks inflacionarios/tasas.',
    regimeRequirement: 'IIS debe abarcar al menos un mercado bajista relevante (ej. 2022 en Nasdaq/S&P) para forzar robustez en Drawdown.',
    oosFocus: 'El OOS debe testear el régimen maduro reciente con tasas altas y rotación sectorial.',
  },
  crypto: {
    spanMultiplier: 1.15,
    minOosMonthsFloor: 8,
    cycleDescription: 'Ciclo cuatrienal de Halving (Bull explosivo → Criptoinvierno -80% → Acumulación → Expansión).',
    regimeRequirement: 'Para timeframes H1+, el IIS debe contemplar idealmente las 4 fases del ciclo halving (~48 meses) para no sobreajustar a euforia alcista.',
    oosFocus: 'OOS evalúa el cruce entre fases de transición o consolidación post-halving.',
  },
  commodity: {
    spanMultiplier: 1.05,
    minOosMonthsFloor: 6,
    cycleDescription: 'Sensibilidad geopolítica, estacionalidad física y shocks de oferta/inflación.',
    regimeRequirement: 'Equilibrio simétrico: oros y petróleos sufren largos valles de compresión seguidos de expansiones parabólicas por tensión global.',
    oosFocus: 'OOS comprueba adaptabilidad ante cambios abruptos en la curva de forward/carry.',
  },
  forex_major: {
    spanMultiplier: 0.95,
    minOosMonthsFloor: 5,
    cycleDescription: 'Reversión a la media macro con tendencias de divergencia de bancos centrales (Carry Trade).',
    regimeRequirement: 'Spreads institucionales estables; permite modelos intradía con ventanas de validación más compactas.',
    oosFocus: 'OOS valida consistencia durante fluctuaciones de política monetaria reciente.',
  },
  forex_minor: {
    spanMultiplier: 1.0,
    minOosMonthsFloor: 6,
    cycleDescription: 'Cruces sin USD; mayor dispersión de volatilidad y menor liquidez relativa.',
    regimeRequirement: 'Requiere comprobar estabilidad de spreads en horas asiáticas y cambios de correlación cruzada.',
    oosFocus: 'OOS verifica resistencia al ensanchamiento friccional nocturno.',
  },
  stock: {
    spanMultiplier: 1.0,
    minOosMonthsFloor: 6,
    cycleDescription: 'Riesgo idiosincrático por reportes trimestrales de earnings y gaps de apertura.',
    regimeRequirement: 'IIS debe cruzar múltiples temporadas de balances corporativos.',
    oosFocus: 'OOS evalúa desempeño en el trimestre y semestre más reciente.',
  },
};

// ── Moduladores por Objetivo de Trading / Filosofía ──────────────────────────
export const OBJECTIVE_VALIDATION_SPECS = {
  prop_pass: {
    label: 'Prop Firm Pass (Sprint Evaluación)',
    icon: '⚡',
    oosRatioModifier: -0.05, // OOS más compacto y enfocado a recencia
    maxOosMonths: 6,
    minOosMonths: 3,
    evoInSampleRatio: 50,
    rationale: 'Foco en sprint a corto plazo (evaluación de 30-90 días). El OOS se concentra en los últimos 3-6 meses para garantizar que la ventaja esté activa HOY.',
  },
  prop_keep: {
    label: 'Prop Firm Keep (Fondeada / Consistencia)',
    icon: '🛡️',
    oosRatioModifier: 0.02,
    maxOosMonths: 14,
    minOosMonths: 8,
    evoInSampleRatio: 55,
    rationale: 'Preservación de cuenta fondeada y retiros periódicos. Requiere OOS amplio (8-14 meses) que pruebe resistencia al límite de Drawdown diario.',
  },
  institutional: {
    label: 'Institutional Wealth (Largo Plazo)',
    icon: '🏛️',
    oosRatioModifier: 0.06, // Mayor proporción de OOS
    spanMultiplier: 1.20,
    maxOosMonths: 24,
    minOosMonths: 12,
    evoInSampleRatio: 60,
    rationale: 'Filosofía institucional multianual (DSR ≥ 0.95). Requiere historial extendido (+20%) y OOS de 12-24 meses para demostrar invulnerabilidad a ciclos macro.',
  },
  machine_gun: {
    label: 'Metralleta Intradía (Alto Turnover)',
    icon: '🎯',
    oosRatioModifier: -0.04,
    spanMultiplier: 0.85,
    maxOosMonths: 5,
    minOosMonths: 2.5,
    evoInSampleRatio: 50,
    rationale: 'Alta frecuencia de trades. Como la ventaja microestructural caduca rápido, se recorta el historial total (-15%) y el OOS se restringe a 2.5-5 meses.',
  },
  convexity_tail: {
    label: 'Convexity & Tail Hunter (Grandes Asimetrías)',
    icon: '🏹',
    oosRatioModifier: 0.04,
    spanMultiplier: 1.25,
    maxOosMonths: 24,
    minOosMonths: 10,
    evoInSampleRatio: 65,
    rationale: 'Captura eventos de cola y payoffs >3.5R. Dado que estos eventos ocurren pocas veces al año, se amplía el historial (+25%) para tener muestra suficiente.',
  },
  small_compounding: {
    label: 'Small Account Compounding (Interés Compuesto)',
    icon: '📈',
    oosRatioModifier: 0.0,
    maxOosMonths: 10,
    minOosMonths: 5,
    evoInSampleRatio: 50,
    rationale: 'Crecimiento geométrico equilibrado. 5-10 meses de OOS para evaluar rachas de crecimiento.',
  },
  high_winrate: {
    label: 'Alta Tasa de Acierto (Win Rate >55%)',
    icon: '🎯',
    oosRatioModifier: -0.02,
    maxOosMonths: 8,
    minOosMonths: 4,
    evoInSampleRatio: 50,
    rationale: 'Estrategias de alta probabilidad. OOS de 4-8 meses confirma que la tasa de acierto no colapsa en condiciones adversas.',
  },
  max_payoff: {
    label: 'Máximo Payoff (Trend Runners)',
    icon: '💰',
    oosRatioModifier: 0.03,
    spanMultiplier: 1.15,
    maxOosMonths: 18,
    minOosMonths: 8,
    evoInSampleRatio: 60,
    rationale: 'Dejar correr ganadores. Requiere cruzar ciclos con fases de tendencia sostenida.',
  },
  low_drawdown: {
    label: 'Bajo Drawdown (Protección Capital)',
    icon: '📉',
    oosRatioModifier: 0.03,
    maxOosMonths: 12,
    minOosMonths: 6,
    evoInSampleRatio: 55,
    rationale: 'Minimización de pérdidas máximas. El OOS debe atravesar al menos una corrección abrupta.',
  },
  breakeven_focused: {
    label: 'Foco en Break-Even (Protección Rápida)',
    icon: '🔄',
    oosRatioModifier: -0.02,
    maxOosMonths: 8,
    minOosMonths: 4,
    evoInSampleRatio: 50,
    rationale: 'Estrategias con avance rápido de Stop a Break-Even. El OOS debe verificar que el trigger de BE no estrangule las operaciones ganadoras ante ruido de microestructura y slippage.',
  },
  news_safe: {
    label: 'Resistente a Noticias (Eventos Macro)',
    icon: '📰',
    oosRatioModifier: 0.04,
    spanMultiplier: 1.15,
    maxOosMonths: 18,
    minOosMonths: 8,
    evoInSampleRatio: 60,
    rationale: 'Tolerancia a spikes macroeconómicos. Requiere historial ampliado (+15%) para cruzar decenas de publicaciones de alto impacto (NFP, IPC, tipos de interés) y verificar que los ensanchamientos de spread no rompan el edge.',
  },
  adaptive: {
    label: 'Adaptativo (Dinámico MFE/MAE)',
    icon: '🧠',
    oosRatioModifier: 0.01,
    spanMultiplier: 1.05,
    maxOosMonths: 12,
    minOosMonths: 6,
    evoInSampleRatio: 55,
    rationale: 'Ajuste adaptativo a la volatilidad y fuerza tendencial (ADX/squeeze). El OOS confirma que los parámetros dinámicos transicionen con fluidez entre regímenes sin rezago.',
  },
  structure: {
    label: 'Estructura de Mercado (Swings & Excursiones)',
    icon: '📐',
    oosRatioModifier: 0.02,
    spanMultiplier: 1.10,
    maxOosMonths: 14,
    minOosMonths: 6,
    evoInSampleRatio: 55,
    rationale: 'Niveles técnicos anclados a swings y percentiles MAE. Requiere un OOS representativo para confirmar la validez empírica de los soportes y resistencias.',
  },
};

// ── Moduladores por Modo de Estrategia (Horizonte Operativo) ─────────────────
export const STRATEGY_MODE_VALIDATION_SPECS = {
  scalping: {
    spanModifier: 0.75,
    oosMonthsCap: 6,
    rationale: 'Scalping: patrones intrasesión de vida corta; prioriza datos recientes.',
  },
  day: {
    spanModifier: 1.0,
    oosMonthsCap: 14,
    rationale: 'Day Trading: balance estándar entre ciclos macro e intradía.',
  },
  swing: {
    spanModifier: 1.25,
    oosMonthsCap: 20,
    rationale: 'Swing Trading: posiciones de varios días; requiere span más largo.',
  },
  position: {
    spanModifier: 1.5,
    oosMonthsCap: 36,
    rationale: 'Position Trading: macro-tendencias; requiere histórico muy amplio.',
  },
};

// ── Moduladores por Tipo de Estrategia / Kit (Arquetipo Cuantitativo) ─────────
export const STRATEGY_TYPE_VALIDATION_SPECS = {
  trend: {
    key: 'trend',
    label: 'Trend Following (Tendencial / Momentum)',
    icon: '📈',
    spanMultiplier: 1.15,
    oosRatioModifier: 0.02,
    minTradesModifier: 1.25,
    evoInSampleRatioModifier: 5,
    decayModifier: 1.10,
    rationale: 'Trend Following: Opera con tasas de acierto moderadas (~35-45%) y payoffs elevados (>2.5R). Los clusters de tendencia se intercalan con prolongadas fases laterales; requiere un historial extendido (+15%) y mayor muestra de operaciones para validar que la expectativa positiva no dependa de un único rally aislado.',
  },
  reversion: {
    key: 'reversion',
    label: 'Mean Reversion (Reversión a la Media)',
    icon: '🔄',
    spanMultiplier: 0.85,
    oosRatioModifier: -0.03,
    minTradesModifier: 1.10,
    evoInSampleRatioModifier: 0,
    decayModifier: 0.70,
    rationale: 'Mean Reversion: Explota ineficiencias de corto plazo y extremos estadísticos (win rate >55-65%). La ventaja microestructural caduca rápidamente; requiere mayor recencia (historial -15%) y horizonte OOS más acotado para evitar sobreajuste a regímenes de volatilidad y liquidez extintos.',
  },
  breakout: {
    key: 'breakout',
    label: 'Breakout (Ruptura de Rangos / Squeeze)',
    icon: '🚀',
    spanMultiplier: 1.05,
    oosRatioModifier: 0.0,
    minTradesModifier: 1.05,
    evoInSampleRatioModifier: 0,
    decayModifier: 1.0,
    rationale: 'Breakout: Opera en la transición crítica entre contracción de volatilidad (squeeze) y expansión tendencial. El OOS debe comprobar resistencia a trampas de falsas rupturas durante regímenes de bajo volumen.',
  },
  volatility: {
    key: 'volatility',
    label: 'Volatility (Volatilidad y Expansión ATR)',
    icon: '〰',
    spanMultiplier: 1.05,
    oosRatioModifier: 0.01,
    minTradesModifier: 1.0,
    evoInSampleRatioModifier: 0,
    decayModifier: 1.0,
    rationale: 'Volatilidad: Modela clusters de volatilidad y choques de rango. Requiere que tanto IIS como OOS contengan cambios de régimen entre baja, normal y alta volatilidad.',
  },
};

// ── Helper de fecha a string SQX (YYYY.MM.DD) ───────────────────────────────
export function formatSqxDate(date) {
  const d = (date instanceof Date) ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '2020.01.01';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

export function parseSqxDate(val) {
  if (!val) return null;
  if (val instanceof Date) {
    return Number.isNaN(val.getTime()) ? null : new Date(Date.UTC(val.getUTCFullYear(), val.getUTCMonth(), val.getUTCDate()));
  }
  if (typeof val === 'number') {
    const dt = new Date(val);
    return Number.isNaN(dt.getTime()) ? null : new Date(Date.UTC(dt.getUTCFullYear(), dt.getUTCMonth(), dt.getUTCDate()));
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

// ── Helper para normalizar timeframe ─────────────────────────────────────────
export function normalizeTimeframeKey(tf) {
  if (!tf) return 'H1';
  if (typeof tf === 'number') {
    if (tf <= 1) return 'M1';
    if (tf <= 5) return 'M5';
    if (tf <= 15) return 'M15';
    if (tf <= 30) return 'M30';
    if (tf <= 60) return 'H1';
    if (tf <= 240) return 'H4';
    if (tf <= 1440) return 'D1';
    return 'W1';
  }
  const s = String(tf).trim().toUpperCase();
  if (TIMEFRAME_VALIDATION_SPECS[s]) return s;
  const num = Number(s);
  if (!Number.isNaN(num) && num > 0) {
    return normalizeTimeframeKey(num);
  }
  if (s === '1M' || s === 'M1' || s === '1MIN') return 'M1';
  if (s === '5M' || s === 'M5' || s === '5MIN') return 'M5';
  if (s === '15M' || s === 'M15' || s === '15MIN') return 'M15';
  if (s === '30M' || s === 'M30' || s === '30MIN') return 'M30';
  if (s === '60M' || s === '1H' || s === 'H1' || s === '60MIN') return 'H1';
  if (s === '240M' || s === '4H' || s === 'H4' || s === '240MIN') return 'H4';
  if (s === '1D' || s === 'D1' || s === '1440M' || s === 'DAILY') return 'D1';
  if (s === '1W' || s === 'W1' || s === '10080M' || s === 'WEEKLY') return 'W1';
  return 'H1';
}

// ── Catálogo Pre-Indexado de Rangos Parquet (Fallback Frontend / Browser) ────
// Contiene la inspección exacta de los datasets reales para entornos aislados (browser file://, Vercel)
// evitando fechas fijas arbitrarias y habilitando el 100% del rango del parquet.
export const PARQUET_CATALOG = {
  'NAS100_M15': { symbol: 'NAS100', tf: 'M15', first: '2020.01.01', last: '2026.10.02', bars: 154145, source: 'NAS100_M15.parquet' },
  'NAS100': { symbol: 'NAS100', tf: 'M15', first: '2020.01.01', last: '2026.10.02', bars: 154145, source: 'NAS100_M15.parquet' },
  'XAUUSD_M15': { symbol: 'XAUUSD', tf: 'M15', first: '2020.01.01', last: '2026.10.02', bars: 159688, source: 'XAUUSD_M15.parquet' },
  'XAUUSD': { symbol: 'XAUUSD', tf: 'M15', first: '2020.01.01', last: '2026.10.02', bars: 159688, source: 'XAUUSD_M15.parquet' },
  'EURUSD_M15': { symbol: 'EURUSD', tf: 'M15', first: '2020.01.01', last: '2026.09.25', bars: 167380, source: 'EURUSD_M15.parquet' },
  'EURUSD': { symbol: 'EURUSD', tf: 'M15', first: '2020.01.01', last: '2026.09.25', bars: 167380, source: 'EURUSD_M15.parquet' },
};

// ── Lector / Parser de Metadatos Parquet en JavaScript Puro ─────────────────
// Extrae de forma ultra-rápida (<1ms) el timestamp min y max desde el footer
// Thrift de un buffer Parquet, sin dependencias externas pesadas.
export function getParquetDateSpanFromBuffer(buf) {
  if (!buf || buf.length < 12) return null;
  const len = buf.length;
  // Parquet magic: los últimos 4 bytes deben ser 'PAR1'
  if (buf[len - 4] !== 0x50 || buf[len - 3] !== 0x41 || buf[len - 2] !== 0x52 || buf[len - 1] !== 0x31) {
    return null;
  }
  const metaLen = (buf[len - 8] | (buf[len - 7] << 8) | (buf[len - 6] << 16) | (buf[len - 5] << 24)) >>> 0;
  if (metaLen <= 0 || metaLen > len - 8) return null;
  const metaStart = len - 4 - metaLen;
  const meta = buf.subarray ? buf.subarray(metaStart, metaStart + metaLen) : buf.slice(metaStart, metaStart + metaLen);

  const timeColNames = ['timestamp', 'time', 'datetime', 'date'];
  for (const name of timeColNames) {
    const nameBytes = [];
    for (let c = 0; c < name.length; c++) nameBytes.push(name.charCodeAt(c));
    const occurrences = [];
    for (let i = 0; i <= meta.length - nameBytes.length; i++) {
      let match = true;
      for (let j = 0; j < nameBytes.length; j++) {
        if (meta[i + j] !== nameBytes[j]) { match = false; break; }
      }
      if (match) occurrences.push(i);
    }
    if (occurrences.length === 0) continue;

    const candidates = [];
    for (const idx of occurrences) {
      const scanEnd = Math.min(meta.length, idx + 600);
      for (let i = idx; i <= scanEnd - 10; i++) {
        if (meta[i] === 0x18 && meta[i + 1] === 0x08) {
          const lo = (meta[i + 2] | (meta[i + 3] << 8) | (meta[i + 4] << 16) | (meta[i + 5] << 24)) >>> 0;
          const hi = (meta[i + 6] | (meta[i + 7] << 8) | (meta[i + 8] << 16) | (meta[i + 9] << 24)) >>> 0;
          const val = BigInt(lo) | (BigInt(hi) << 32n);
          if (val > 315532800000n && val < 2524608000000n) { // ms: 1980 a 2050
            candidates.push(Number(val));
          } else if (val > 315532800000000n && val < 2524608000000000n) { // us
            candidates.push(Number(val / 1000n));
          } else if (val > 315532800000000000n && val < 2524608000000000000n) { // ns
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
        lastMs: maxMs,
      };
    }
  }
  return null;
}

// Lector de archivo Parquet para entorno Node.js
export function getParquetDateSpan(filePath) {
  try {
    if (typeof process === 'undefined' || !process.versions || !process.versions.node) return null;
    const fs = (new Function('return typeof require !== "undefined" ? require("fs") : null'))();
    if (!fs || !fs.existsSync(filePath)) return null;
    const stat = fs.statSync(filePath);
    if (stat.size < 12) return null;
    const fd = fs.openSync(filePath, 'r');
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

// Búsqueda inteligente de archivo Parquet en directorios conocidos
export function findAvailableParquetDataSpan(symbol, tf, searchDirs = []) {
  if (typeof process === 'undefined' || !process.versions || !process.versions.node) return null;
  const fs = (new Function('return typeof require !== "undefined" ? require("fs") : null'))();
  const path = (new Function('return typeof require !== "undefined" ? require("path") : null'))();
  if (!fs || !path) return null;

  const symClean = String(symbol || '').toUpperCase().trim();
  const tfClean = normalizeTimeframeKey(tf || 'H1');
  const dirs = [
    ...searchDirs,
    path.resolve(process.cwd(), 'data'),
    path.resolve(process.cwd(), '..', 'SQXTools', 'data'),
    path.resolve(process.cwd()),
  ];

  for (const dir of dirs) {
    if (!fs.existsSync(dir)) continue;
    try {
      const files = fs.readdirSync(dir);
      // 1. Coincidencia exacta de símbolo y TF
      const exact = files.find(f => f.toUpperCase() === `${symClean}_${tfClean}.PARQUET`);
      if (exact) {
        const fullPath = path.join(dir, exact);
        const span = getParquetDateSpan(fullPath);
        if (span) return { ...span, sourceFile: exact, fullPath };
      }
      // 2. Coincidencia por símbolo general (ej. M15 para calibrar H1 con el mismo historial)
      const symFiles = files.filter(f => f.toUpperCase().startsWith(`${symClean}_`) && f.toLowerCase().endsWith('.parquet'));
      if (symFiles.length > 0) {
        symFiles.sort((a, b) => {
          try {
            return fs.statSync(path.join(dir, b)).mtimeMs - fs.statSync(path.join(dir, a)).mtimeMs;
          } catch (_) { return 0; }
        });
        for (const sf of symFiles) {
          const fullPath = path.join(dir, sf);
          const span = getParquetDateSpan(fullPath);
          if (span) return { ...span, sourceFile: sf, fullPath };
        }
      }
    } catch (_) {}
  }
  return null;
}

// ── Función Central de Cálculo de Validación IIS / OOS ───────────────────────
export function computeValidationRanges(opts = {}) {
  const sym = String(opts.sym || 'NAS100').toUpperCase().trim();
  const tfKey = normalizeTimeframeKey(opts.tf || opts.timeframe || 'H1');
  const direction = ['long', 'short', 'both'].includes(opts.direction) ? opts.direction : 'long';
  const strategyMode = ['scalping', 'day', 'swing', 'position'].includes(opts.strategy) ? opts.strategy : 'day';
  const objectiveKey = opts.objective || (opts.strategyKey ? opts.strategyKey : 'prop_pass');
  const assetType = opts.assetType || classifySym(sym);

  const tfSpec = TIMEFRAME_VALIDATION_SPECS[tfKey] || TIMEFRAME_VALIDATION_SPECS.H1;
  const assetSpec = ASSET_ARCHETYPE_SPECS[assetType] || ASSET_ARCHETYPE_SPECS.index;
  const objSpec = OBJECTIVE_VALIDATION_SPECS[objectiveKey] || OBJECTIVE_VALIDATION_SPECS.prop_pass;
  const stratSpec = STRATEGY_MODE_VALIDATION_SPECS[strategyMode] || STRATEGY_MODE_VALIDATION_SPECS.day;

  // 1. Moduladores de Tipo de Estrategia / Kit (Trend vs Reversion vs Breakout vs Volatility)
  const kitInput = opts.kit || opts.strategyType || opts.archetype;
  let activeKits = [];
  if (Array.isArray(kitInput)) {
    activeKits = kitInput.map(k => String(k).toLowerCase().trim()).filter(k => STRATEGY_TYPE_VALIDATION_SPECS[k]);
  } else if (typeof kitInput === 'string' && kitInput.trim()) {
    activeKits = kitInput.split(',').map(k => k.toLowerCase().trim()).filter(k => STRATEGY_TYPE_VALIDATION_SPECS[k]);
  }

  let kitSpanMult = 1.0;
  let kitOosModifier = 0.0;
  let kitMinTradesMult = 1.0;
  let kitDecayMult = 1.0;
  let kitEvoRatioDelta = 0;
  const kitRationales = [];

  if (activeKits.length > 0) {
    let sumSpan = 0, sumOos = 0, sumTrades = 0, sumDecay = 0, sumEvo = 0;
    for (const k of activeKits) {
      const spec = STRATEGY_TYPE_VALIDATION_SPECS[k];
      sumSpan += spec.spanMultiplier || 1.0;
      sumOos += spec.oosRatioModifier || 0.0;
      sumTrades += spec.minTradesModifier || 1.0;
      sumDecay += spec.decayModifier || 1.0;
      sumEvo += spec.evoInSampleRatioModifier || 0;
      kitRationales.push(`Arquetipo ${spec.label}: ${spec.rationale}`);
    }
    kitSpanMult = sumSpan / activeKits.length;
    kitOosModifier = sumOos / activeKits.length;
    kitMinTradesMult = sumTrades / activeKits.length;
    kitDecayMult = sumDecay / activeKits.length;
    kitEvoRatioDelta = Math.round(sumEvo / activeKits.length);
  }

  // 2. Duración del Span Total (en meses)
  let spanMult = (assetSpec.spanMultiplier || 1.0) * (stratSpec.spanModifier || 1.0) * kitSpanMult;
  if (objSpec.spanMultiplier) spanMult *= objSpec.spanMultiplier;

  // Modulador de dirección según arquetipo de activo
  let dirNote = null;
  if (assetType === 'index') {
    if (direction === 'short') {
      dirNote = 'Dirección SHORT en índice bursátil: dado el sesgo secular alcista (Equity Risk Premium), los shorts son operaciones tácticas de retroceso rápido. El IIS debe comprobar que la rentabilidad no dependa de un único mes de pánico.';
      spanMult *= 1.10;
    } else if (direction === 'long') {
      dirNote = 'Dirección LONG en índice bursátil: alineado con la deriva alcista estructural. El IIS debe contener una fase de contracción profunda (ej. Bear market 2022) para validar filtros anti-crash.';
    } else {
      dirNote = 'Dirección BOTH en índice bursátil: combina compras pro-deriva con coberturas cortas. El IIS debe auditar que las operaciones cortas no canibalicen el rendimiento alcista.';
    }
  } else if (assetType === 'crypto') {
    if (direction === 'short') {
      dirNote = 'Dirección SHORT en criptoactivos: alto riesgo asimétrico. Los criptoactivos sufren rallies parabólicos e incurren en tasas de financiamiento desfavorables. Requiere un IIS que cruce tanto mercados bajistas como fases de consolidación, verificando que no sufra liquidaciones en expansiones.';
      spanMult *= 1.15;
    } else if (direction === 'long') {
      dirNote = 'Dirección LONG en criptoactivos: aprovecha el crecimiento de adopción estructural. El IIS debe cruzar un ciclo de Criptoinvierno (-70% a -85%) para demostrar que el edge genera alfa y no es simple exposición a la beta alcista.';
    } else {
      dirNote = 'Dirección BOTH en criptoactivos: balance bidireccional. Requiere verificar que la rama corta se inactive o restrinja durante impulsos parabólicos post-halving.';
    }
  } else if (assetType === 'commodity') {
    if (direction === 'long') {
      dirNote = 'Dirección LONG en materias primas: beneficio de cobertura ante inflación y shocks de oferta. El IIS debe atravesar fases prolongadas de deflación y compresión de precios.';
    } else if (direction === 'short') {
      dirNote = 'Dirección SHORT en materias primas: operaciones contra-estacionales o de reversión a costos de producción. Requiere stops estrictos para protegerse de saltos abruptos por eventos geopolíticos.';
      spanMult *= 1.05;
    } else {
      dirNote = 'Dirección BOTH en materias primas: valida el comportamiento tanto en superciclos de materias primas como en periodos de sobreoferta y compresión.';
    }
  } else if (assetType === 'forex_major' || assetType === 'forex_minor') {
    if (direction === 'both') {
      dirNote = 'Dirección BOTH en Forex: paridades macroeconómicas relativas de suma cero. Se valida que ambas direcciones aporten valor sin que los costes de spread y rollover degraden el balance.';
    } else {
      dirNote = `Dirección ${direction.toUpperCase()} en Forex: expuesta al diferencial de tasas de interés (Carry Trade) del par. El IIS debe verificar si el sesgo sobrevive a cambios de política monetaria.`;
    }
  }

  // 3. Resolución de Span Total y Detección Dinámica de Parquet
  const useParquet = opts.useParquetRange || opts.useFullRange || Boolean(opts.dataSpan) || Boolean(opts.parquetPath);
  let resolvedSpan = opts.dataSpan || null;
  let dataSource = null;

  if (useParquet && !resolvedSpan) {
    if (opts.parquetPath) {
      resolvedSpan = getParquetDateSpan(opts.parquetPath);
      if (resolvedSpan) {
        dataSource = { type: 'parquet_file', file: opts.parquetPath, isFullRange: true };
      }
    }
    if (!resolvedSpan) {
      resolvedSpan = findAvailableParquetDataSpan(sym, tfKey);
      if (resolvedSpan) {
        dataSource = { type: 'parquet_file', file: resolvedSpan.sourceFile || resolvedSpan.fullPath, isFullRange: true };
      }
    }
    if (!resolvedSpan) {
      const cat = PARQUET_CATALOG[`${sym}_${tfKey}`] || PARQUET_CATALOG[sym];
      if (cat) {
        resolvedSpan = cat;
        dataSource = { type: 'parquet_catalog', file: cat.source, isFullRange: true };
      }
    }
  } else if (resolvedSpan) {
    dataSource = {
      type: resolvedSpan.sourceFile ? 'parquet_file' : 'custom_data_span',
      file: resolvedSpan.sourceFile || 'custom',
      isFullRange: true,
    };
  }

  let dStart = null;
  let dEnd = null;
  let totalDays = 0;
  let totalMonths = 0;
  const msDay = 86400000;

  if (resolvedSpan && (resolvedSpan.first || resolvedSpan.from || resolvedSpan.dateFrom)) {
    dStart = parseSqxDate(resolvedSpan.first || resolvedSpan.from || resolvedSpan.dateFrom || opts.dateFrom);
    if (useParquet && (resolvedSpan.last || resolvedSpan.to || resolvedSpan.dateTo)) {
      dEnd = parseSqxDate(resolvedSpan.last || resolvedSpan.to || resolvedSpan.dateTo);
    } else {
      dEnd = opts.anchorDate
        ? parseSqxDate(opts.anchorDate)
        : parseSqxDate(resolvedSpan.last || resolvedSpan.to || resolvedSpan.dateTo || opts.dateTo);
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
      dEnd = new Date();
    }
    dStart = new Date(dEnd.getTime() - totalDays * msDay);
  }

  // 4. Proporción y Duración de OOS
  let effectiveOosRatio = tfSpec.oosRatio + (objSpec.oosRatioModifier || 0) + kitOosModifier;
  effectiveOosRatio = Math.max(0.10, Math.min(0.38, effectiveOosRatio));

  let oosMonths = totalMonths * effectiveOosRatio;
  if (objSpec.maxOosMonths) oosMonths = Math.min(objSpec.maxOosMonths, oosMonths);
  if (objSpec.minOosMonths) oosMonths = Math.max(objSpec.minOosMonths, oosMonths);
  if (stratSpec.oosMonthsCap) oosMonths = Math.min(stratSpec.oosMonthsCap, oosMonths);
  if (assetSpec.minOosMonthsFloor && !objSpec.maxOosMonths) oosMonths = Math.max(assetSpec.minOosMonthsFloor, oosMonths);

  const minFloor = Math.min(objSpec.minOosMonths || 3, Math.max(2, totalMonths * 0.04));
  oosMonths = Math.min(totalMonths * 0.40, Math.max(minFloor, oosMonths));
  if (objSpec.maxOosMonths) oosMonths = Math.min(objSpec.maxOosMonths, oosMonths);

  const oosDays = Math.round(oosMonths * 30.4375);
  const dOosFrom = new Date(dEnd.getTime() - oosDays * msDay);
  // Invariante SQX: IS termina exactamente 1 día antes del OOS (los rangos son inclusivos en SQX)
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

  // 5. Estimaciones Métricas por Calendario de Mercado
  const sessionFraction =
    assetType === 'crypto' ? 1.0 :
    assetType === 'forex_major' || assetType === 'forex_minor' ? 0.71 :
    assetType === 'commodity' ? 0.67 :
    assetType === 'index' ? 0.45 :
    0.19; // stock
  const estimatedBars = Math.round(totalDays * tfSpec.barsPerDay * sessionFraction);
  const estimatedTrades = Math.max(
    Math.round(tfSpec.minTradesRecommended * kitMinTradesMult),
    Math.round((totalMonths / 12) * tfSpec.expectedTradesPerYear * kitMinTradesMult)
  );
  const decayHorizonMonths = parseFloat((tfSpec.decayHorizonMonths * kitDecayMult).toFixed(1));
  const evoInSampleRatio = Math.min(85, Math.max(40, (objSpec.evoInSampleRatio || tfSpec.evoInSampleRatio) + kitEvoRatioDelta));

  // 6. XML de Salida para SQX AlgoWizard / Custom Projects
  const sqxXml = `<OutOfSample showGraph="true">\n  <Range dateFrom="${isFromString}" dateTo="${isToString}" type="isv" />\n  <Range dateFrom="${oosFromString}" dateTo="${oosToString}" />\n</OutOfSample>`;
  const sqxSetupXml = `<Setup dateFrom="${isFromString}" dateTo="${oosToString}" testPrecision="${tfSpec.recommendedSqxPrecision === 'Tick' ? 0 : 1}" session="No Session">\n  <Chart symbol="${sym}" timeframe="${tfKey}" />\n</Setup>`;

  // 7. Racionalidad Detallada
  const rationales = [
    `Temporalidad ${tfKey}: ${tfSpec.tfRationale}`,
    `Arquetipo ${assetType.toUpperCase()} (${sym}): ${assetSpec.cycleDescription} ${assetSpec.regimeRequirement}`,
    `Objetivo ${objSpec.label}: ${objSpec.rationale}`,
    `Partición matemática: ${iisMonths.toFixed(1)} meses IIS (${iisPct}%) para evolución genética + ${finalOosMonths.toFixed(1)} meses OOS (${oosPct}%) para validación ciega de degradación.`,
  ];
  if (isFullRangeApplied) {
    rationales.push(
      `Historial completo de datos (Parquet): ${isFromString} a ${oosToString} (${totalMonths.toFixed(1)} meses). Se utiliza el 100% del rango disponible para validación y testing sin recortes ni fechas fijas arbitrarias.`
    );
  }
  if (dirNote) rationales.push(dirNote);
  if (kitRationales.length > 0) rationales.push(...kitRationales);

  return {
    symbol: sym,
    timeframe: tfKey,
    direction,
    strategyMode,
    strategyType: activeKits.join(',') || null,
    activeKits,
    objective: objectiveKey,
    objectiveLabel: objSpec.label,
    assetType,
    fullHistory: {
      dateFrom: isFromString,
      dateTo: oosToString,
      totalMonths: parseFloat(totalMonths.toFixed(1)),
      totalDays,
      estimatedBars,
    },
    iis: {
      name: 'In-Sample Validation (IIS / ISV)',
      dateFrom: isFromString,
      dateTo: isToString,
      months: parseFloat(iisMonths.toFixed(1)),
      days: iisDays,
      pct: iisPct,
      type: 'isv',
      evoInSampleRatio,
      description: 'Espacio de construcción y calibración genética de bloques. SQX evoluciona sobre este bloque con validación interna.',
    },
    oos: {
      name: 'Out-of-Sample Puro (OOS)',
      dateFrom: oosFromString,
      dateTo: oosToString,
      months: finalOosMonths,
      days: oosDays,
      pct: oosPct,
      type: 'oos',
      description: 'Muestra no vista para auditar retención de Sharpe, Win Rate y Profit Factor (degradación <35% aceptable; ≥70% robust edge).',
    },
    dataSource: dataSource ? {
      ...dataSource,
      dateFrom: isFromString,
      dateTo: oosToString,
      totalAvailableDays: totalDays,
      totalAvailableMonths: totalMonths,
    } : {
      type: 'synthetic_formula',
      isFullRange: false,
      dateFrom: isFromString,
      dateTo: oosToString,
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
      decayHorizonMonths,
    },
    rationales,
    sqxXml,
    sqxSetupXml,
  };
}

// ── Generador de XML <OutOfSample> a partir de rangos ────────────────────────
export function buildOutOfSampleXml(iisDateFrom, iisDateTo, oosDateFrom, oosDateTo) {
  const isFrom = formatSqxDate(iisDateFrom);
  const isTo = formatSqxDate(iisDateTo);
  const oosFrom = formatSqxDate(oosDateFrom);
  const oosTo = formatSqxDate(oosDateTo);
  return `<OutOfSample showGraph="true">\n  <Range dateFrom="${isFrom}" dateTo="${isTo}" type="isv" />\n  <Range dateFrom="${oosFrom}" dateTo="${oosTo}" />\n</OutOfSample>`;
}
