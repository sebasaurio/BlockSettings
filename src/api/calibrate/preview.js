// /api/calibrate/preview — Same input as /api/calibrate, returns JSON
// describing what the patch WOULD do, without building the .sqb.
//
// Use this from an AI agent (or CLI) to inspect the calibration before
// committing to a download. Example:
//
//   curl -X POST https://blocksettings.vercel.app/api/calibrate/preview \
//     -H 'content-type: application/json' \
//     -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion"}'
//
// Handler delgado: pipeline compartida en api/lib/pipeline.mjs, HTTP helpers
// en api/lib/http.mjs.

import {
  TF_OPTIONS,
  STRATEGY_MODES,
  KITS,
  IND_NAME,
  INDICATORS,
  BASE_VOL,
  BASE_VMUL,
  parseCalibrateInput,
  validateCalibrateInput,
} from '@core/bsg-core.mjs';
import { runCalibration } from '@lib/pipeline.mjs';
import { readParams, corsHeaders, jsonError } from '@lib/http.mjs';

export const config = { runtime: 'nodejs' };

export default {
  async fetch(req) {
    if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  let params;
  try { params = await readParams(req); }
  catch (err) { return jsonError(400, 'invalid request body', String(err && err.message || err)); }

  const input = parseCalibrateInput(params);
  const errors = validateCalibrateInput(input);
  if (errors.length) return jsonError(400, 'validation failed', errors.join('; '));

  const {
    tfMins, strategyMult, assetType, ranges, patches,
    xmlText, patchedXml, defaults, patchSummary, validation,
  } = await runCalibration(input, { requestUrl: req.url });

  // Enrich patches with default comparison so AI can audit in one shot
  const enrichedPatches = patches.map(p => {
    const blockDefaults = {};
    for (const b of p.blocks) {
      const d = defaults[b]?.[p.param];
      if (d) blockDefaults[b] = d;
    }
    return {
      indKey: p.indKey,
      label: p.label,
      param: p.param,
      paramLabel: IND_NAME[p.param] || p.param,
      blocks: p.blocks,
      calibrated: { min: p.range.min, max: p.range.max, step: p.range.step },
      defaults: blockDefaults,
      blocksChanged: Object.entries(blockDefaults).filter(
        ([, d]) => String(d.min) !== String(p.range.min)
                 || String(d.max) !== String(p.range.max)
                 || String(d.step) !== String(p.range.step)
      ).map(([b]) => b),
    };
  });

  // Flat ranges for direct consumption (drops the underscore-prefixed internals)
  const flatRanges = {};
  for (const [indKey, ind] of Object.entries(ranges)) {
    if (indKey.startsWith('_')) continue;
    flatRanges[indKey] = {};
    for (const [param, val] of Object.entries(ind)) {
      flatRanges[indKey][param] = { min: val.min, max: val.max, step: val.step };
    }
  }

  // Recommended TF for this strategy (mirrors the UI hint)
  const strategySpec = STRATEGY_MODES[input.strategy];
  const recommendedTfs = TF_OPTIONS
    .filter(t => tfMatches(t.mins, strategySpec.suggestedTF))
    .map(t => t.label);

  const body = {
    meta: {
      sym: input.sym,
      tf: input.tf,
      tfMins,
      strategy: input.strategy,
      strategyMult,
      kit: input.kit,
      kitLabel: input.kit ? input.kit.map(k => KITS[k]?.label || k).join(' + ') : 'Todos',
      direction: input.direction,
      directionLabel: { both: 'Ambos', long: 'Solo Longs', short: 'Solo Shorts' }[input.direction] || input.direction,
      assetType,
      assetTypeLabel: { forex_major:'Forex Major', forex_minor:'Forex Minor', index:'Índice / Futuro', crypto:'Crypto', commodity:'Materia Prima', stock:'Acción' }[assetType] || assetType,
      recommendedTfs,
      effMult: ranges._effMult,
      volMult: ranges._volMult,
      tfMult: ranges._tfMult,
      baseVol: BASE_VOL[assetType],
      baseVolMult: BASE_VMUL[assetType],
      dailyVolUsed: input.dailyVol || 0,
    },
    ranges: flatRanges,
    patches: enrichedPatches,
    patchSummary,
    validation,
    indicators: Object.fromEntries(
      Object.entries(INDICATORS).map(([k, v]) => [k, { label: v.label, kit: v.kit, blocks: v.blocks.length }])
    ),
    hints: {
      nextStep: input.dailyVol == null
        ? 'No dailyVol provided — using BASE_VOL. Re-call with dailyVol from Yahoo Finance for accurate calibration.'
        : 'dailyVol provided — calibration uses real volatility adjustment.',
      curlExample: `curl -X POST ${new URL('/api/calibrate', req.url).toString()} -H 'content-type: application/json' -d '${JSON.stringify({ sym: input.sym, tf: input.tf, strategy: input.strategy, kit: input.kit, dailyVol: input.dailyVol }).replace(/'/g, "'\\''")}' -o BlockSettings.sqb`,
    },
    diagnostics: {
      templateLoaded: Boolean(xmlText),
      xmlBytes: xmlText.length,
      patchedXmlBytes: patchedXml.length,
      indicatorsTouched: Object.keys(patchSummary.byIndicator).length,
    },
  };

  return new Response(JSON.stringify(body, null, 2), {
    status: 200,
    headers: corsHeaders({
      'content-type': 'application/json; charset=utf-8',
      'cache-control': 'public, max-age=60, s-maxage=60',
    }),
  });
  },
};

// Helper: matches a timeframe (in minutes) against a strategy suggestion
// string like "M1-M5", "M15-H1", "H4-D1", "W1+".
function tfMatches(tfMins, suggestion) {
  const r = parseRange(suggestion);
  if (!r) return false;
  if (r.kind === 'plus') return tfMins >= r.min;
  return tfMins >= r.min && tfMins <= r.max;
}

function parseRange(s) {
  if (!s) return null;
  if (s.endsWith('+')) {
    const min = tfLabelToMins(s.slice(0, -1));
    return min == null ? null : { kind: 'plus', min };
  }
  const [a, b] = s.split('-');
  const min = tfLabelToMins(a);
  const max = tfLabelToMins(b);
  if (min == null || max == null) return null;
  return { kind: 'range', min, max };
}

function tfLabelToMins(label) {
  const m = String(label).trim().toUpperCase().match(/^([MWHD])(\d+)$/);
  if (!m) return null;
  const [, unit, n] = m;
  const mult = { M: 1, W: 10080, H: 60, D: 1440 }[unit];
  return Number(n) * mult;
}
