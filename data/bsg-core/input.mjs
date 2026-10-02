// data/bsg-core/input.mjs — Parseo y validación del input de calibración.
// Parte del split de bsg-core.mjs (Fase refactor).
//
// parseCalibrateInput acepta un plain object (req.json() output,
// URLSearchParams, etc.) y devuelve campos normalizados con defaults.
// Throws nothing: los errores de validación se devuelven en `errors[]`.

import { TF_OPTIONS, STRATEGY_MODES } from '../bsg-data.mjs';

export const DIRECTION_KEYS = ['both', 'long', 'short'];

export function parseCalibrateInput(params) {
  const sym = String(params.sym || '').trim().toUpperCase();
  const tf = String(params.tf || '').trim().toUpperCase();
  const strategy = String(params.strategy || 'day').trim().toLowerCase();
  const kitRaw = params.kit;
  const kit = kitRaw == null || kitRaw === '' || kitRaw === 'all' ? null
            : String(kitRaw).split(',').map(s => s.trim().toLowerCase()).filter(Boolean);
  const directionRaw = String(params.direction || 'both').trim().toLowerCase();
  const direction = DIRECTION_KEYS.includes(directionRaw) ? directionRaw : 'both';
  const dailyVol = params.dailyVol != null && params.dailyVol !== ''
                 ? Number(params.dailyVol) : null;
  const interval = params.interval ? String(params.interval) : null;
  const period   = params.period   ? String(params.period)   : null;
  const objective = params.objective ? String(params.objective).trim().toLowerCase() : null;
  const anchorDate = params.anchorDate ? String(params.anchorDate).trim() : null;
  return { sym, tf, strategy, kit, direction, dailyVol, interval, period, objective, anchorDate };
}

export function validateCalibrateInput(input) {
  const errors = [];
  if (!input.sym) errors.push('sym is required');
  if (!TF_OPTIONS.find(o => o.label === input.tf)) {
    errors.push(`tf must be one of ${TF_OPTIONS.map(o => o.label).join(', ')}`);
  }
  if (!STRATEGY_MODES[input.strategy]) {
    errors.push(`strategy must be one of ${Object.keys(STRATEGY_MODES).join(', ')}`);
  }
  if (input.kit) {
    for (const k of input.kit) {
      if (!['trend','reversion','breakout','volatility'].includes(k)) {
        errors.push(`kit "${k}" must be one of trend, reversion, breakout, volatility, all`);
      }
    }
  }
  if (!DIRECTION_KEYS.includes(input.direction)) {
    errors.push(`direction must be one of ${DIRECTION_KEYS.join(', ')}`);
  }
  if (input.dailyVol != null && (Number.isNaN(input.dailyVol) || input.dailyVol < 0)) {
    errors.push('dailyVol must be a non-negative number');
  }
  return errors;
}
