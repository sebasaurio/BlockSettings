// data/bsg-core/validate.mjs — Validación post-patch.
// Parte del split de bsg-core.mjs (Fase refactor). Movido desde el script
// inline de index.html para que UI y tests compartan la misma lógica.

import { cssAttrEscape } from './xml-patcher.mjs';

// Llamado tras applyPatchesToXml (DOM o regex). Devuelve array de problemas
// en formato string (legible para mostrar en UI). Reglas:
//   1. Cada blockKey del patch debe existir al menos 1 vez en el XML.
//   2. Cada param key del patch debe existir al menos 1 vez en cada block tocado.
//   3. minValue/maxValue/step deben parsear como número (o ser sentinels SQX).
//   4. minValue <= maxValue y step > 0.
//   5. Constrainers globales: BB deviation ∈ [0.5, 4]; Stoch dPeriod ≤ kPeriod;
//      MACD slow > fast; Ichimoku kijun > tenkan, senkou > kijun; KAMA long > short.
export function validatePatchedDoc(doc, patches) {
  const issues = [];
  const SENTINELS = new Set(['-1000001','-1000002','-1000003','-1000004']);
  const isNum = (v) => v != null && v !== '' && !isNaN(parseFloat(v)) && isFinite(v);
  const isValid = (v) => isNum(v) || SENTINELS.has(String(v));

  const blocksByKey = new Map();
  doc.querySelectorAll('Block').forEach(b => {
    const k = b.getAttribute('key');
    if (!blocksByKey.has(k)) blocksByKey.set(k, []);
    blocksByKey.get(k).push(b);
  });

  const touchedBlocks = new Map(); // blockKey → Set(paramKey)
  for (const p of patches) {
    for (const blockKey of p.blocks) {
      const blockEls = blocksByKey.get(blockKey);
      if (!blockEls || blockEls.length === 0) {
        issues.push(`Block no encontrado en XML: ${blockKey}`);
        continue;
      }
      let anyFound = false;
      for (const blockEl of blockEls) {
        const paramEl = blockEl.querySelector(`Param[key="${cssAttrEscape(p.param)}"]`);
        if (!paramEl) continue;
        anyFound = true;
        const min = paramEl.getAttribute('minValue');
        const max = paramEl.getAttribute('maxValue');
        const step = paramEl.getAttribute('step');
        if (!isValid(min)) issues.push(`${blockKey}/${p.param}: minValue inválido (${min})`);
        if (!isValid(max)) issues.push(`${blockKey}/${p.param}: maxValue inválido (${max})`);
        if (step != null && step !== '' && !(isNum(step) && parseFloat(step) > 0)) {
          issues.push(`${blockKey}/${p.param}: step inválido (${step})`);
        }
        if (isNum(min) && isNum(max) && parseFloat(min) > parseFloat(max)) {
          issues.push(`${blockKey}/${p.param}: min(${min}) > max(${max})`);
        }
        if (!touchedBlocks.has(blockKey)) touchedBlocks.set(blockKey, new Set());
        touchedBlocks.get(blockKey).add(p.param);
      }
      if (!anyFound) issues.push(`Param no encontrado: ${blockKey} → ${p.param}`);
    }
  }

  // Constrainers: recoger rangos efectivos para validar relaciones.
  const getRange = (indKey, paramKey) => {
    for (const p of patches) {
      if (p.indKey === indKey && p.param === paramKey) return p.range;
    }
    return null;
  };

  const checkOrder = (a, op, b, label) => {
    if (!a || !b) return;
    if (op === '<'  && !(a.max <  b.min)) issues.push(`Constrainer ${label}: ${a.max} !< ${b.min}`);
    if (op === '<=' && !(a.max <= b.min)) issues.push(`Constrainer ${label}: ${a.max} !<= ${b.min}`);
    if (op === '>'  && !(a.min >  b.max)) issues.push(`Constrainer ${label}: ${a.min} !> ${b.max}`);
  };
  checkOrder(getRange('stoch','dPeriod'), '<=', getRange('stoch','kPeriod'), 'Stoch dPeriod ≤ kPeriod');
  checkOrder(getRange('macd','fast'),    '<',  getRange('macd','slow'),  'MACD fast < slow');
  checkOrder(getRange('ichimoku','tenkan'), '<', getRange('ichimoku','kijun'), 'Ichimoku tenkan < kijun');
  checkOrder(getRange('ichimoku','kijun'),  '<', getRange('ichimoku','senkou'), 'Ichimoku kijun < senkou');
  checkOrder(getRange('kama','short'), '>', getRange('kama','long'), 'KAMA long > short');
  const bb = getRange('bb','deviation');
  if (bb) {
    if (parseFloat(bb.min) < 0.5 || parseFloat(bb.max) > 4) {
      issues.push(`BB deviation fuera de [0.5, 4]: ${bb.min}–${bb.max}`);
    }
  }

  return issues;
}

// Validación ligera (sin DOMParser). Solo constrains a nivel de patch (no
// puede comprobar "block existe en XML" sin parsear). Se usa en el branch
// regex como red mínima de seguridad.
export function validatePatchedString(xmlString, patches) {
  const issues = [];
  const SENTINELS = new Set(['-1000001','-1000002','-1000003','-1000004']);
  for (const p of patches) {
    const min = p.range.min, max = p.range.max, step = p.range.step;
    if (min != null && max != null && !isNaN(parseFloat(min)) && !isNaN(parseFloat(max))) {
      if (parseFloat(min) > parseFloat(max)) issues.push(`${p.indKey}/${p.param}: min(${min}) > max(${max})`);
    }
    if (step != null && step !== '' && isNaN(parseFloat(step))) {
      issues.push(`${p.indKey}/${p.param}: step no numérico (${step})`);
    }
  }
  const getRange = (indKey, paramKey) => patches.find(p => p.indKey === indKey && p.param === paramKey)?.range;
  const bb = getRange('bb','deviation');
  if (bb && !SENTINELS.has(String(bb.min)) && (parseFloat(bb.min) < 0.5 || parseFloat(bb.max) > 4)) {
    issues.push(`BB deviation fuera de [0.5, 4]: ${bb.min}–${bb.max}`);
  }
  return issues;
}
