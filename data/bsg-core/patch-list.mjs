// data/bsg-core/patch-list.mjs — Resolución de rangos y lista de patches.
// Parte del split de bsg-core.mjs (Fase refactor).

import { INDICATORS } from '../bsg-data.mjs';

export const SENTINEL_VALS = new Set(['-1000001','-1000002','-1000003','-1000004']);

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

export function buildPatchList(r, kitKey = null, overrides = null) {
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
  return patches;
}
