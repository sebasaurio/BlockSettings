// /api/calibrate — Calibrate BlockSettings.sqb for a symbol+TF+strategy.
//
// POST (or GET) with:
//   { sym, tf, strategy, kit?, dailyVol?, interval?, period? }
//
// Returns the patched .sqb as application/zip with diagnostic headers.
//
// Node.js runtime: runs the same code as the browser UI via
// data/bsg-core.mjs. The original BlockSettings.zip is fetched from the
// same deployment and cached for the lifetime of the worker.
//
// Handler delgado: parseo/validación en data/bsg-core/input.mjs, pipeline
// compartida en api/lib/pipeline.mjs, HTTP helpers en api/lib/http.mjs.

import { parseCalibrateInput, validateCalibrateInput } from '@core/bsg-core.mjs';
import { runCalibration, assembleSqb } from '@lib/pipeline.mjs';
import { loadTemplateSqb } from '@lib/template.mjs';
import { readParams, corsHeaders, jsonError } from '@lib/http.mjs';

export const config = { runtime: 'nodejs' };

export default {
  async fetch(req) {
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

  const { assetType, ranges, patches, patchedXml, filename } =
    await runCalibration(input, { requestUrl: req.url });

  // Load template + build output .sqb
  let sqbBytes;
  try {
    sqbBytes = await loadTemplateSqb(req.url);
  } catch (err) {
    return jsonError(502, 'template fetch failed', String(err && err.message || err));
  }

  const { zipBytes, sha } = await assembleSqb(sqbBytes, patchedXml, {
    includeOriginalBackup: true,
    outFilename: filename,
    patches,
    ranges,
  });

  const kitStr = input.kit ? input.kit.join('-') : '';

  return new Response(zipBytes, {
    status: 200,
    headers: corsHeaders({
      'content-type': 'application/zip',
      'content-disposition': `attachment; filename="${filename}"`,
      'cache-control': 'public, max-age=300, s-maxage=300',
      'x-sqb-sha256': sha,
      'x-sqb-sym': input.sym,
      'x-sqb-tf': input.tf,
      'x-sqb-strategy': input.strategy,
      'x-sqb-kit': kitStr || 'all',
      'x-sqb-direction': input.direction || 'both',
      'x-sqb-asset-type': assetType,
      'x-sqb-eff-mult': String(ranges._effMult),
      'x-sqb-vol-mult': String(ranges._volMult),
      'x-sqb-tf-mult': String(ranges._tfMult),
      'x-sqb-patch-count': String(patches.length),
      'x-sqb-bytes': String(zipBytes.length),
    }),
  });
  },
};
