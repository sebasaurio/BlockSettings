// /api/calibrate — Calibrate BlockSettings.sqb for a symbol+TF+strategy.
//
// POST (or GET) with:
//   { sym, tf, strategy, kit?, dailyVol?, interval?, period? }
//
// Returns the patched .sqb as application/zip with diagnostic headers.
//
// Edge runtime: no cold start, runs the same code as the browser UI via
// data/bsg-core.mjs. The original BlockSettings.zip is fetched from the
// same deployment and cached for the lifetime of the Edge worker.

import {
  TF_OPTIONS,
  STRATEGY_MODES,
  computeRanges,
  applyDynamicSteps,
  applyConstrainers,
  buildPatchList,
  applyPatchesToXml,
  buildSqb,
  extractZipEntry,
  sha256Hex,
  classifySym,
  parseCalibrateInput,
  validateCalibrateInput,
} from '../data/bsg-core.mjs';

export const config = { runtime: 'edge' };

// ── Module-level cache: BlockSettings.zip fetched once per worker ──────────
// Edge workers are long-lived, so this survives across requests.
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

// ── Input parsing ──────────────────────────────────────────────────────────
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

// ── CORS preflight ─────────────────────────────────────────────────────────
function corsHeaders(extra = {}) {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    ...extra,
  };
}

// ── Handler ────────────────────────────────────────────────────────────────
export default async function handler(req) {
  if (req.method === 'OPTIONS') {
    return new Response(null, { status: 204, headers: corsHeaders() });
  }

  let params;
  try {
    params = await readParams(req);
  } catch (err) {
    return jsonError(400, 'invalid request body', String(err && err.message || err));
  }

  const input = parseCalibrateInput(params);
  const errors = validateCalibrateInput(input);
  if (errors.length) {
    return jsonError(400, 'validation failed', errors.join('; '));
  }

  const tfMins = TF_OPTIONS.find(o => o.label === input.tf).mins;
  const strategyMult = STRATEGY_MODES[input.strategy].mult;
  // The asset type comes from the symbol alone (no quoteType in this API;
  // matches how the UI classifies pre-Yahoo-fetch). Yahoo may reclassify
  // in the UI, but the API is conservative.
  const assetType = classifySym(input.sym, null);

  // Compute ranges
  const ranges = computeRanges(tfMins, assetType, input.dailyVol || 0, strategyMult);
  applyDynamicSteps(ranges);
  applyConstrainers(ranges);

  const patches = buildPatchList(ranges, input.kit);

  // Load template + patch XML
  let sqbBytes;
  try {
    sqbBytes = await loadTemplateSqb(req.url);
  } catch (err) {
    return jsonError(502, 'template fetch failed', String(err && err.message || err));
  }

  let entry;
  try {
    entry = await extractZipEntry(sqbBytes);
  } catch (err) {
    return jsonError(500, 'template parse failed', String(err && err.message || err));
  }
  const xmlText = new TextDecoder().decode(entry.raw);
  const patchedXml = applyPatchesToXml(xmlText, patches);

  // Build output .sqb
  const sym = input.sym;
  const kitStr = input.kit ? input.kit.join('-') : '';
  const kitSuffix = kitStr ? '_' + kitStr : '';
  const filename = `BlockSettings_${sym}_${input.tf}_${input.strategy}${kitSuffix}.sqb`;

  const { zipBytes } = await buildSqb(sqbBytes, patchedXml, {
    includeOriginalBackup: true,
    outFilename: filename,
    patches,
    ranges,
  });

  const sha = await sha256Hex(zipBytes);

  return new Response(zipBytes, {
    status: 200,
    headers: corsHeaders({
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'public, max-age=300, s-maxage=300',
      'x-sqb-sha256': sha,
      'x-sqb-sym': sym,
      'x-sqb-tf': input.tf,
      'x-sqb-strategy': input.strategy,
      'x-sqb-kit': kitStr || 'all',
      'x-sqb-asset-type': assetType,
      'x-sqb-eff-mult': String(ranges._effMult),
      'x-sqb-vol-mult': String(ranges._volMult),
      'x-sqb-tf-mult': String(ranges._tfMult),
      'x-sqb-patch-count': String(patches.length),
      'x-sqb-bytes': String(zipBytes.length),
    }),
  });
}

function jsonError(status, error, detail) {
  return new Response(JSON.stringify({ error, detail }), {
    status,
    headers: corsHeaders({ 'content-type': 'application/json' }),
  });
}