// /api/calibrate/preview — Same input as /api/calibrate, returns JSON
// describing what the patch WOULD do, without building the .sqb.
//
// Use this from an AI agent (or CLI) to inspect the calibration before
// committing to a download. Example:
//
//   curl -X POST https://blocksettings.vercel.app/api/calibrate/preview \
//     -H 'content-type: application/json' \
//     -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion"}'

import {
  TF_OPTIONS,
  STRATEGY_MODES,
  KITS,
  IND_NAME,
  INDICATORS,
  computeRanges,
  applyDynamicSteps,
  applyConstrainers,
  buildPatchList,
  applyPatchesToXml,
  extractZipEntry,
  classifySym,
  parseDefaultParams,
  BASE_VOL,
  BASE_VMUL,
  parseCalibrateInput,
  validateCalibrateInput,
} from '../../data/bsg-core.mjs';

export const config = { runtime: 'edge' };

let _sqbCache = null;
let _sqbFetchPromise = null;

async function loadTemplateSqb(requestUrl) {
  if (_sqbCache) return _sqbCache;
  if (_sqbFetchPromise) return _sqbFetchPromise;
  const templateUrl = new URL('/BlockSettings.zip', requestUrl).toString();
  _sqbFetchPromise = fetch(templateUrl).then(async (r) => {
    if (!r.ok) throw new Error(`Failed to fetch template: ${r.status}`);
    const buf = await r.arrayBuffer();
    _sqbCache = new Uint8Array(buf);
    return _sqbCache;
  });
  return _sqbFetchPromise;
}

async function readParams(req) {
  const url = new URL(req.url);
  if (req.method.toUpperCase() === 'GET') return Object.fromEntries(url.searchParams);
  const ct = req.headers.get('content-type') || '';
  if (ct.includes('application/json')) return req.json();
  if (ct.includes('application/x-www-form-urlencoded')) {
    return Object.fromEntries(new URLSearchParams(await req.text()));
  }
  try { return await req.json(); } catch (_) { return Object.fromEntries(url.searchParams); }
}

function corsHeaders(extra = {}) {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    ...extra,
  };
}

export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  let params;
  try { params = await readParams(req); }
  catch (err) { return jsonError(400, 'invalid request body', String(err && err.message || err)); }

  const input = parseCalibrateInput(params);
  const errors = validateCalibrateInput(input);
  if (errors.length) return jsonError(400, 'validation failed', errors.join('; '));

  const tfMins = TF_OPTIONS.find(o => o.label === input.tf).mins;
  const strategyMult = STRATEGY_MODES[input.strategy].mult;
  const assetType = classifySym(input.sym, null);

  const ranges = computeRanges(tfMins, assetType, input.dailyVol || 0, strategyMult);
  applyDynamicSteps(ranges);
  applyConstrainers(ranges);

  const patches = buildPatchList(ranges, input.kit);

  // Defaults from template
  let defaults = {};
  let xmlText = '';
  let patchedXml = '';
  let patchSummary = { total: 0, byIndicator: {}, changed: 0, unchanged: 0 };
  try {
    const sqbBytes = await loadTemplateSqb(req.url);
    const entry = await extractZipEntry(sqbBytes);
    xmlText = new TextDecoder().decode(entry.raw);
    defaults = parseDefaultParams(xmlText);
    patchedXml = applyPatchesToXml(xmlText, patches);

    // Build per-indicator and changed-vs-default stats
    const changedBlocks = new Set();
    for (const p of patches) {
      patchSummary.byIndicator[p.indKey] = (patchSummary.byIndicator[p.indKey] || 0) + 1;
      for (const b of p.blocks) {
        const def = defaults[b]?.[p.param];
        if (!def) continue;
        if (String(def.min) !== String(p.range.min)
         || String(def.max) !== String(p.range.max)
         || String(def.step) !== String(p.range.step)) {
          changedBlocks.add(b);
        }
      }
    }
    patchSummary.changed = changedBlocks.size;
    patchSummary.unchanged = patches.reduce((acc, p) => acc + p.blocks.length, 0) - changedBlocks.size;
  } catch (_) {
    // Defaults are best-effort; the calibrated ranges are still useful.
  }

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
}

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

function jsonError(status, error, detail) {
  return new Response(JSON.stringify({ error, detail }), {
    status,
    headers: corsHeaders({ 'content-type': 'application/json' }),
  });
}