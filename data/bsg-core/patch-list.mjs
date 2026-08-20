// data/bsg-core/patch-list.mjs — Resolución de rangos y lista de patches.
// Parte del split de bsg-core.mjs (Fase refactor).

import { INDICATORS, DIRECTION_OVERRIDES } from '../bsg-data.mjs';

export const SENTINEL_VALS = new Set(['-1000001','-1000002','-1000003','-1000004']);

// ── Dirección de bloques (Long / Short / Both) ─────────────────────────────
// blockDirection() autodetecta la dirección de un bloque por convención de
// nombre y aplica overrides manuales (DIRECTION_OVERRIDES). Devuelve
// 'long' | 'short' | 'both'. Se usa para filtrar la calibración por dirección.
//
// Regla conservadora: los bloques que describen patrones de DOS estados
// (p.ej. "OpensBelow...AfterOpenAbove", "ClosesAbove...Down", las familias
// BBBar*/KCBar* con sufijo Up/Down) NO se filtran por dirección (→ 'both'),
// porque su semántica es contextual y forzarlos a un lado excluiría señales
// útiles. Solo se filtran los bloques limpia y claramente direccionales.
const AMBIG_RE = /AfterOpen|AfterOpenAbove|AfterOpenBelow|AfterOpenDown|AfterOpenUp/;
const LONG_RE = /(Rising|CrossUp|CrossAbove|AboveZero|Uptrend|Bullish|Higher|Above|UP|OpensAbove|ClosesAbove)/;
const SHORT_RE = /(Falling|CrossDown|CrossBelow|BelowZero|Downtrend|Bearish|Lower|Below|Down|OpensBelow|ClosesBelow)/;

export function blockDirection(block) {
  const key = String(block);
  if (Object.prototype.hasOwnProperty.call(DIRECTION_OVERRIDES, key)) return DIRECTION_OVERRIDES[key];
  if (AMBIG_RE.test(key)) return 'both';
  if (LONG_RE.test(key)) return 'long';
  if (SHORT_RE.test(key)) return 'short';
  return 'both';
}

// filterPatchesByDirection(patches, direction): filtra cada patch conservando
// solo los bloques relevantes a `direction` ('long' | 'short' | 'both').
// Opera a nivel de bloque (no de parche) porque un parche agrupa varios
// bloques que pueden ser de dirección mixta (ej. CCI #Period#). Un parche que
// se queda sin bloques se descarta. El range calibrado NO cambia.
export function filterPatchesByDirection(patches, direction) {
  if (!direction || direction === 'both') return patches;
  const out = [];
  for (const p of patches) {
    const kept = (p.blocks || []).filter(b => {
      const d = blockDirection(b);
      return d === 'both' || d === direction;
    });
    if (!kept.length) continue;
    out.push(kept === p.blocks ? p : { ...p, blocks: kept });
  }
  return out;
}

export function fmtDefVal(v) {
  if (v === null || v === undefined) return '—';
  if (SENTINEL_VALS.has(v)) return '—';
  return v;
}

export function resolveRange(spec, r) {
  if (typeof spec === 'string') {
    return spec.split('.').reduce((o, k) => (o == null ? o : o[k]), r);
  }
  if (typeof spec === 'function') return spec(r);
  return spec;
}

export function buildPatchList(r, kitKey = null, overrides = null, direction = 'both') {
  const patches = [];
  let kits = null;
  if (kitKey) kits = Array.isArray(kitKey) ? kitKey : [kitKey];
  for (const [indKey, ind] of Object.entries(INDICATORS)) {
    if (kits && !kits.some(k => (ind.kit || []).includes(k))) continue;
    for (const [param, pSpec] of Object.entries(ind.params)) {
      const override = overrides && overrides[`${indKey}.${param}`];
      const range = override || resolveRange(pSpec.range, r);
      if (!range || range.min == null || range.max == null) continue;
      const patch = {
        indKey,
        label: ind.label,
        blocks: pSpec.blocks || ind.blocks,
        param,
        range,
      };
      // Only set `overridden` when an override was actually used; matches
      // the lib_bsg.mjs output exactly when no overrides are passed.
      if (override) patch.overridden = true;
      patches.push(patch);
    }
  }
  // Filtro por dirección: 'both' (o null/undefined) deja la lista intacta.
  return filterPatchesByDirection(patches, direction);
}
