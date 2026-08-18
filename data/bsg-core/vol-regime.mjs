// data/bsg-core/vol-regime.mjs — Régimen de volatilidad.
// Parte del split de bsg-core.mjs (Fase refactor).

// Compare the recent realized vol (last N closes) against the historical
// distribution and return { regime: 'low'|'normal'|'high', current, p25, p50, p75 }.
// Returns null if not enough data.
export function computeVolRegime(closes, lookback = 4) {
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
  const p25 = pct(0.25), p50 = pct(0.50), p75 = pct(0.75);
  const current = rolling[rolling.length - 1];
  let regime;
  if (current < p25)      regime = 'low';
  else if (current > p75) regime = 'high';
  else                    regime = 'normal';
  return { regime, current, p25, p50, p75 };
}
