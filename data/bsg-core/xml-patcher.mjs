// data/bsg-core/xml-patcher.mjs — Patcher de config.xml unificado.
// Parte del split de bsg-core.mjs (Fase refactor).
//
// applyPatchesToXml() usa DOMParser cuando está disponible (browser) y cae
// a un fallback por regex (Node / Vercel Edge, sin DOM). Siempre devuelve
// { xmlString, doc } para que la validación corra uniformemente sobre ambos
// branches (doc === null en el path regex sin re-parseo).

export function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }

// Escapa un valor para usarlo dentro de un selector CSS [attr="..."]
// Solo necesita escapar " y \.
export function cssAttrEscape(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

// Fallback regex (Node / Edge). Preserva el comportamiento clásico.
export function applyPatchesToXmlRegex(xmlString, patches) {
  let xml = xmlString;
  patches.forEach(({ blocks, param, range }) => {
    const escapedParam = escRe(param);
    blocks.forEach(blockKey => {
      const escapedKey = escRe(blockKey);
      const blockRe = new RegExp(
        `(<Block\\b[^>]*\\bkey="${escapedKey}"[^>]*>[\\s\\S]*?</Block>)`, 'g'
      );
      xml = xml.replace(blockRe, blockMatch => {
        const paramRe = new RegExp(
          `(<Param\\b(?=[^>]*\\bkey="${escapedParam}")[^/>]*/>)`, 'g'
        );
        return blockMatch.replace(paramRe, paramTag =>
          paramTag
            .replace(/\bminValue="[^"]*"/, `minValue="${range.min}"`)
            .replace(/\bmaxValue="[^"]*"/, `maxValue="${range.max}"`)
            .replace(/\bstep="[^"]*"/,     `step="${range.step}"`)
        );
      });
    });
  });
  return xml;
}

export function applyPatchesToXml(xmlString, patches) {
  // Camino principal: DOMParser
  if (typeof DOMParser !== 'undefined' && typeof XMLSerializer !== 'undefined') {
    try {
      const doc = new DOMParser().parseFromString(xmlString, 'application/xml');
      const parserError = doc.querySelector('parsererror');
      if (parserError) throw new Error('XML inválido');

      for (const { blocks, param, range } of patches) {
        for (const blockKey of blocks) {
          const sel = `Block[key="${cssAttrEscape(blockKey)}"]`;
          for (const blockEl of doc.querySelectorAll(sel)) {
            const psel = `Param[key="${cssAttrEscape(param)}"]`;
            for (const paramEl of blockEl.querySelectorAll(psel)) {
              paramEl.setAttribute('minValue', range.min);
              paramEl.setAttribute('maxValue', range.max);
              paramEl.setAttribute('step', range.step);
            }
          }
        }
      }
      return { xmlString: new XMLSerializer().serializeToString(doc), doc };
    } catch (_) {
      // cae al fallback regex
    }
  }

  // Fallback regex. Re-parseamos el string resultante para que
  // validatePatchedDoc pueda inspeccionarlo si hay DOM disponible.
  const modXml = applyPatchesToXmlRegex(xmlString, patches);
  let doc = null;
  if (typeof DOMParser !== 'undefined') {
    try {
      const parsed = new DOMParser().parseFromString(modXml, 'application/xml');
      if (!parsed.querySelector('parsererror')) doc = parsed;
    } catch (_) { /* dejar doc=null */ }
  }
  return { xmlString: modXml, doc };
}

// ── Default parser (extrae minValue/maxValue/step de cada <Param>) ─────────
// Used by the API to surface "default vs calibrated" deltas in the preview.
export function parseDefaultParams(xmlString) {
  const result = {};
  const blockRe = /<Block\b[^>]*\bkey="([^"]*)"[^>]*>([\s\S]*?)<\/Block>/g;
  let m;
  while ((m = blockRe.exec(xmlString))) {
    const blockKey = m[1];
    const body = m[2];
    if (!result[blockKey]) result[blockKey] = {};
    const paramRe = /<Param\b[^>]*\bkey="([^"]*)"[^>]*\/>/g;
    let p;
    while ((p = paramRe.exec(body))) {
      const paramKey = p[1];
      const tag = p[0];
      const minM  = tag.match(/\bminValue="([^"]*)"/);
      const maxM  = tag.match(/\bmaxValue="([^"]*)"/);
      const stepM = tag.match(/\bstep="([^"]*)"/);
      if (!minM && !maxM) continue;
      result[blockKey][paramKey] = {
        min:  minM  ? minM[1]  : null,
        max:  maxM  ? maxM[1]  : null,
        step: stepM ? stepM[1] : null,
      };
    }
  }
  return result;
}
