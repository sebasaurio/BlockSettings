// api/lib/pipeline.mjs — Pipeline de calibración compartida por los handlers.
// Parte del refactor (Fase 1): elimina la duplicación calibrate.js ↔ preview.js.
//
// runCalibration(input) ejecuta la secuencia canónica:
//   computeRanges → normalizeRanges → buildPatchList → template → applyPatchesToXml
// y devuelve metadatos + rangos + patches + XML parcheado. assembleSqb()
// empaqueta el .sqb final con SHA-256.

import {
  TF_OPTIONS,
  STRATEGY_MODES,
  computeRanges,
  normalizeRanges,
  buildPatchList,
  applyPatchesToXml,
  extractZipEntry,
  classifySym,
  parseDefaultParams,
  buildSqb,
  sha256Hex,
  computeValidationRanges,
} from '../../data/bsg-core.mjs';
import { loadTemplateSqb } from './template.mjs';

export async function runCalibration(input, { requestUrl }) {
  const tfMins = TF_OPTIONS.find(o => o.label === input.tf).mins;
  const strategyMult = STRATEGY_MODES[input.strategy].mult;
  // The asset type comes from the symbol alone (no quoteType in this API;
  // matches how the UI classifies pre-Yahoo-fetch). Yahoo may reclassify
  // in the UI, but the API is conservative.
  const assetType = classifySym(input.sym, null);

  const ranges = normalizeRanges(
    computeRanges(tfMins, assetType, input.dailyVol || 0, strategyMult)
  );
  const patches = buildPatchList(ranges, input.kit, null, input.direction);

  // Template + defaults + patched XML (best-effort: los rangos calibrados
  // siguen siendo útiles aunque el template no cargue).
  let xmlText = '';
  let patchedXml = '';
  let defaults = {};
  const patchSummary = { total: patches.length, byIndicator: {}, changed: 0, unchanged: 0 };
  try {
    const sqbBytes = await loadTemplateSqb(requestUrl);
    const entry = await extractZipEntry(sqbBytes);
    xmlText = new TextDecoder().decode(entry.raw);
    defaults = parseDefaultParams(xmlText);
    patchedXml = applyPatchesToXml(xmlText, patches).xmlString;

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
  } catch (_) { /* best-effort */ }

  const kitSuffix = input.kit ? '_' + input.kit.join('-') : '';
  const dirSuffix = input.direction && input.direction !== 'both' ? '_' + input.direction : '';
  const filename = `BlockSettings_${input.sym}_${input.tf}_${input.strategy}${kitSuffix}${dirSuffix}.sqb`;

  const validation = computeValidationRanges({
    sym: input.sym,
    tf: input.tf,
    direction: input.direction,
    strategy: input.strategy,
    kit: input.kit,
    objective: input.objective,
    anchorDate: input.anchorDate,
    useParquetRange: input.useParquetRange !== false,
    dataSpan: input.dataSpan,
  });

  return { tfMins, strategyMult, assetType, ranges, patches, xmlText, patchedXml, defaults, patchSummary, filename, validation };
}

// Empaqueta el .sqb final y calcula su SHA-256.
export async function assembleSqb(sqbBytes, patchedXml, opts = {}) {
  const { zipBytes } = await buildSqb(sqbBytes, patchedXml, opts);
  const sha = await sha256Hex(zipBytes);
  return { zipBytes, sha };
}
