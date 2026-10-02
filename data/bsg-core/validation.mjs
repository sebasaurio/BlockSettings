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
};

// ── Moduladores por Modo de Estrategia ───────────────────────────────────────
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

// ── Helper de fecha a string SQX (YYYY.MM.DD) ───────────────────────────────
export function formatSqxDate(date) {
  const d = (date instanceof Date) ? date : new Date(date);
  if (Number.isNaN(d.getTime())) return '2020.01.01';
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}.${m}.${day}`;
}

export function parseSqxDate(str) {
  if (!str) return null;
  const s = String(str).trim().replace(/-/g, '.');
  const parts = s.split('.');
  if (parts.length !== 3) return null;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  const d = parseInt(parts[2], 10);
  const dt = new Date(Date.UTC(y, m, d));
  return Number.isNaN(dt.getTime()) ? null : dt;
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
  if (s === '1M' || s === 'M1') return 'M1';
  if (s === '5M' || s === 'M5') return 'M5';
  if (s === '15M' || s === 'M15') return 'M15';
  if (s === '30M' || s === 'M30') return 'M30';
  if (s === '60M' || s === '1H' || s === 'H1') return 'H1';
  if (s === '240M' || s === '4H' || s === 'H4') return 'H4';
  if (s === '1D' || s === 'D1') return 'D1';
  if (s === '1W' || s === 'W1') return 'W1';
  return 'H1';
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

  // 1. Duración del Span Total (en meses)
  let spanMult = (assetSpec.spanMultiplier || 1.0) * (stratSpec.spanModifier || 1.0);
  if (objSpec.spanMultiplier) spanMult *= objSpec.spanMultiplier;

  // Modulador de dirección: en índices, SHORT requiere mayor filtrado y cuidado
  let dirNote = null;
  if (assetType === 'index') {
    if (direction === 'short') {
      dirNote = 'Dirección SHORT en índice bursátil: dado el sesgo secular alcista, los shorts son operaciones tácticas de retroceso rápido. El IIS debe comprobar que la rentabilidad no dependa de un único mes de pánico.';
      spanMult *= 1.1; // Se amplía ligeramente para capturar suficientes episodios correctivos
    } else if (direction === 'long') {
      dirNote = 'Dirección LONG en índice bursátil: alineado con la prima de riesgo estructural. El IIS debe contener una fase de contracción profunda para validar filtros anti-crash.';
    }
  }

  let totalMonths = tfSpec.idealSpanMonths * spanMult;
  totalMonths = Math.max(tfSpec.minSpanMonths, Math.min(tfSpec.maxSpanMonths * 1.3, totalMonths));

  // 2. Proporción de OOS
  let effectiveOosRatio = tfSpec.oosRatio + (objSpec.oosRatioModifier || 0);
  effectiveOosRatio = Math.max(0.12, Math.min(0.35, effectiveOosRatio));

  let oosMonths = totalMonths * effectiveOosRatio;
  if (objSpec.maxOosMonths) oosMonths = Math.min(objSpec.maxOosMonths, oosMonths);
  if (objSpec.minOosMonths) oosMonths = Math.max(objSpec.minOosMonths, oosMonths);
  if (stratSpec.oosMonthsCap) oosMonths = Math.min(stratSpec.oosMonthsCap, oosMonths);
  if (assetSpec.minOosMonthsFloor && !objSpec.maxOosMonths) oosMonths = Math.max(assetSpec.minOosMonthsFloor, oosMonths);

  // Asegurar que OOS no consuma más del 40% del span total, respetando el tope del objetivo
  const minFloor = Math.min(objSpec.minOosMonths || 3, Math.max(2, totalMonths * 0.04));
  oosMonths = Math.min(totalMonths * 0.40, Math.max(minFloor, oosMonths));
  if (objSpec.maxOosMonths) oosMonths = Math.min(objSpec.maxOosMonths, oosMonths);
  const iisMonths = totalMonths - oosMonths;

  // 3. Resolución de Fechas Ancla (SQX format: YYYY.MM.DD)
  // Ancla por defecto: fecha de referencia actual / del proyecto (2026.09.24 o fecha actual)
  let dEnd = opts.anchorDate ? parseSqxDate(opts.anchorDate) : null;
  if (!dEnd) {
    if (opts.dataSpan && opts.dataSpan.last) {
      dEnd = new Date(opts.dataSpan.last);
    } else {
      // Default de la plataforma: 2026.09.24 (fecha canónica del pipeline SQX)
      dEnd = new Date(Date.UTC(2026, 8, 24)); // Septiembre 24, 2026
    }
  }

  const oosDays = Math.round(oosMonths * 30.4375);
  const totalDays = Math.round(totalMonths * 30.4375);
  const iisDays = totalDays - oosDays;

  const msDay = 86400000;
  const dStart = new Date(dEnd.getTime() - totalDays * msDay);
  const dOosFrom = new Date(dEnd.getTime() - oosDays * msDay);
  // Invariante SQX: IS termina exactamente 1 día antes del OOS (los rangos son inclusivos en SQX)
  const dIisTo = new Date(dOosFrom.getTime() - msDay);

  const isFromString = formatSqxDate(dStart);
  const isToString = formatSqxDate(dIisTo);
  const oosFromString = formatSqxDate(dOosFrom);
  const oosToString = formatSqxDate(dEnd);

  const iisPct = parseFloat((100 * (1 - (oosDays / totalDays))).toFixed(1));
  const oosPct = parseFloat((100 * (oosDays / totalDays)).toFixed(1));

  // 4. Estimaciones Métricas
  const estimatedBars = Math.round(totalDays * tfSpec.barsPerDay * (assetType === 'index' || assetType === 'stock' ? 0.35 : 0.95));
  const estimatedTrades = Math.max(tfSpec.minTradesRecommended, Math.round((totalMonths / 12) * tfSpec.expectedTradesPerYear));

  // 5. XML de Salida para SQX AlgoWizard / Custom Projects
  const sqxXml = `<OutOfSample showGraph="true">\n  <Range dateFrom="${isFromString}" dateTo="${isToString}" type="isv" />\n  <Range dateFrom="${oosFromString}" dateTo="${oosToString}" />\n</OutOfSample>`;
  const sqxSetupXml = `<Setup dateFrom="${isFromString}" dateTo="${oosToString}" testPrecision="${tfSpec.recommendedSqxPrecision === 'Tick' ? 0 : 1}" session="No Session">\n  <Chart symbol="${sym}" timeframe="${tfKey}" />\n</OutOfSample>`;

  // 6. Racionalidad Detallada
  const rationales = [
    `Temporalidad ${tfKey}: ${tfSpec.tfRationale}`,
    `Arquetipo ${assetType.toUpperCase()} (${sym}): ${assetSpec.cycleDescription} ${assetSpec.regimeRequirement}`,
    `Objetivo ${objSpec.label}: ${objSpec.rationale}`,
    `Partición matemática: ${iisMonths.toFixed(1)} meses IIS (${iisPct}%) para evolución genética + ${oosMonths.toFixed(1)} meses OOS (${oosPct}%) para validación ciega de degradación.`,
  ];
  if (dirNote) rationales.push(dirNote);

  return {
    symbol: sym,
    timeframe: tfKey,
    direction,
    strategyMode,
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
      evoInSampleRatio: objSpec.evoInSampleRatio || tfSpec.evoInSampleRatio,
      description: 'Espacio de construcción y calibración genética de bloques. SQX evoluciona sobre este bloque con validación interna.',
    },
    oos: {
      name: 'Out-of-Sample Puro (OOS)',
      dateFrom: oosFromString,
      dateTo: oosToString,
      months: parseFloat(oosMonths.toFixed(1)),
      days: oosDays,
      pct: oosPct,
      type: 'oos',
      description: 'Muestra no vista para auditar retención de Sharpe, Win Rate y Profit Factor (degradación <35% aceptable; ≥70% robust edge).',
    },
    metrics: {
      estimatedBars,
      barsPerDay: tfSpec.barsPerDay,
      minTradesRecommended: tfSpec.minTradesRecommended,
      estimatedTrades,
      stagnationMaxDays: tfSpec.stagnationMaxDays,
      recommendedSqxPrecision: tfSpec.recommendedSqxPrecision,
      recommendedPrecision: tfSpec.recommendedSqxPrecision,
      wfmRuns: tfSpec.wfmRuns,
      wfmOosPct: tfSpec.wfmOosPct,
      decayHorizonMonths: tfSpec.decayHorizonMonths,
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
