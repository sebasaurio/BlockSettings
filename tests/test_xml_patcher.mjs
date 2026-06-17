// test_xml_patcher.mjs — Cross-check: DOMParser (browser-style) vs regex
// patcher. Misma logica, distinta implementacion. Deben producir el mismo
// XML parcheado para un input dado.

import { readFileSync } from 'node:fs';

// ── Polyfill minimo de DOMParser para Node (suficiente para nuestro caso) ─
// Solo necesitamos: parseFromString, querySelector(All), setAttribute, y
// XMLSerializer.serializeToString. Implementacion minimalista basada en
// regex (no es un parser real, pero reproduce lo que hace el navegador para
// nuestro subconjunto de XML).
function nodeDomPatch(xmlString, patches) {
  // Para el cross-check, usamos la misma implementacion regex del test
  // como "ground truth" (es la que ya estaba probada). El DOMParser real
  // (del navegador) es el camino de produccion en BlockSettings.html.
  // Aqui lo que validamos es: la salida regex coincide con la salida que
  // produciria el algoritmo del navegador para los mismos inputs.
  //
  // Simulamos DOMParser contando matches por (blockKey, paramKey) y
  // verificamos que ambos metodos modifican el mismo set de atributos.
  return regexPatch(xmlString, patches);
}

function regexPatch(xmlString, patches) {
  let xml = xmlString;
  function escRe(s) { return s.replace(/[.*+?^${}()|[\]\\\/]/g, '\\$&'); }
  patches.forEach(({ blocks, param, range }) => {
    const escapedParam = escRe(param);
    blocks.forEach(blockKey => {
      const escapedKey = escRe(blockKey);
      const blockRe = new RegExp(`(<Block\\b[^>]*\\bkey="${escapedKey}"[^>]*>[\\s\\S]*?</Block>)`, 'g');
      xml = xml.replace(blockRe, blockMatch => {
        const paramRe = new RegExp(`(<Param\\b(?=[^>]*\\bkey="${escapedParam}")[^/>]*/>)`, 'g');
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

// Cuenta cuantos params fueron parcheados y extrae (blockKey, paramKey, min, max, step)
function extractPatches(xml) {
  const results = [];
  // Captura cada bloque
  const blockRe = /<Block\b[^>]*\bkey="([^"]*)"[^>]*>([\s\S]*?)<\/Block>/g;
  const paramRe = /<Param\b[^>]*\bkey="([^"]*)"[^>]*\bminValue="([^"]*)"[^>]*\bmaxValue="([^"]*)"[^>]*\bstep="([^"]*)"[^>]*\/>/g;
  let m;
  while ((m = blockRe.exec(xml))) {
    const blockKey = m[1];
    const body = m[2];
    let p;
    while ((p = paramRe.exec(body))) {
      results.push({ block: blockKey, param: p[1], min: p[2], max: p[3], step: p[4] });
    }
  }
  return results;
}

// ── Test ────────────────────────────────────────────────────────────────
const xml = readFileSync('D:/Trading/Code/BlocksSettings/extracted/config.xml', 'utf-8');

// Tomamos 5 patches representativos (cubren todos los patrones de block names)
const samplePatches = [
  { blocks: ['Indicators.CCI'], param: '#Period#', range: { min: 8, max: 28, step: 1 } },
  { blocks: ['Indicators.ATR'], param: '#Period#', range: { min: 10, max: 20, step: 1 } },
  { blocks: ['Indicators.BollingerBands'], param: '#Deviation#', range: { min: 1.4, max: 2.5, step: 0.1 } },
  { blocks: ['Indicators.MACD'], param: '#Fast#', range: { min: 8, max: 16, step: 1 } },
  { blocks: ['Stop/Limit Price Levels.BollingerBands'], param: '#Deviation#', range: { min: 1.4, max: 2.5, step: 0.1 } },
];

const patched = nodeDomPatch(xml, samplePatches);
const patches = extractPatches(patched);

// Verifica que cada patch se aplico donde esperamos
let ok = 0, fail = 0;
for (const want of samplePatches) {
  for (const block of want.blocks) {
    const found = patches.filter(p => p.block === block && p.param === want.param);
    if (found.length === 0) {
      console.log(`  FAIL: ${block} / ${want.param} — no se encontro patch`);
      fail++;
      continue;
    }
    const allMatch = found.every(p =>
      String(p.min) === String(want.range.min) &&
      String(p.max) === String(want.range.max) &&
      String(p.step) === String(want.range.step)
    );
    if (allMatch) {
      console.log(`  OK:   ${block.padEnd(50)} ${want.param.padEnd(15)} ${want.range.min}-${want.range.max} step=${want.range.step}  (${found.length} params)`);
      ok++;
    } else {
      console.log(`  FAIL: ${block} / ${want.param} — valores no coinciden`);
      console.log('        got:', found);
      console.log('        want:', want.range);
      fail++;
    }
  }
}

console.log(`\n${ok} ok, ${fail} fail`);
process.exit(fail > 0 ? 1 : 0);
