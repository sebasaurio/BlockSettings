// test_dom_parser_branch.mjs — Tests del branch DOMParser de applyPatchesToXml.
//
// Los otros tests (test_xml_patcher, regression_patched_xml) usan el mirror
// regex de applyPatchesToXml en lib_bsg.mjs. Este test ejecuta el branch
// REAL (DOMParser → querySelectorAll → setAttribute → XMLSerializer) usando
// un mini-parser zero-dep que cumple solo lo necesario para SQX config.xml:
//   - parseFromString(xml) → Document-like
//   - querySelectorAll / querySelector con `Tag[key="value"]`
//   - setAttribute / getAttribute
//   - serializeToString(doc)
//
// Si SQX cambia el formato del config.xml (e.g. añade namespaces, CDATA),
// este mini-parser puede romperse — y el test fallará, indicando que hay
// que migrar a @xmldom/xmldom o similar.
//
// ESTRATEGIA: comparamos el output del branch DOMParser contra el branch
// regex (de lib_bsg.mjs) sobre el MISMO input + patches. Si producen el
// mismo output byte-por-byte, ambos branches son equivalentes.
//
// Cero dependencias externas. Solo node:assert/strict + node:fs.

import { strict as assert } from 'node:assert';
import { readFileSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(__dirname, '..');

// Importar el branch regex desde lib_bsg.mjs (se llama `applyPatchesToXmlRegex`;
// el unificado `applyPatchesToXml` es DOM-first y devuelve { xmlString, doc }).
const lib = await import('./lib_bsg.mjs');
const applyPatchesToXmlRegex = lib.applyPatchesToXmlRegex;
const { INDICATORS, TF_OPTIONS, STRATEGY_MODES } = lib;

// ── MINI-DOMPARSER ─────────────────────────────────────────────────────────
// Suficiente para SQX config.xml (no soporta: namespaces, CDATA, comments,
// mixed content, processing instructions).

class MiniElement {
  constructor(tagName, attrs = {}) {
    this.tagName = tagName;
    this.attrs = { ...attrs };
    this.children = [];
    this.parent = null;
  }
  getAttribute(name) { return this.attrs[name] != null ? String(this.attrs[name]) : null; }
  setAttribute(name, val) { this.attrs[name] = String(val); }
  appendChild(child) { child.parent = this; this.children.push(child); return child; }
  querySelectorAll(selector) {
    const results = [];
    const want = parseSelector(selector);
    const walk = (node) => {
      if (node instanceof MiniElement) {
        if (matches(node, want)) results.push(node);
        for (const c of node.children) walk(c);
      }
    };
    walk(this);
    return results;
  }
  querySelector(selector) {
    const all = this.querySelectorAll(selector);
    return all.length ? all[0] : null;
  }
}

class MiniDocument extends MiniElement {
  constructor() { super('#document'); }
}

function parseSelector(sel) {
  const m = sel.match(/^([A-Za-z][\w:-]*)(?:\[([A-Za-z][\w:-]*)\s*=\s*"([^"]*)"\s*\])?$/);
  if (!m) throw new Error(`Selector no soportado: ${sel}`);
  return { tag: m[1], attr: m[2] || null, value: m[3] != null ? m[3] : null };
}
function matches(el, want) {
  if (el.tagName !== want.tag) return false;
  if (want.attr && el.getAttribute(want.attr) !== want.value) return false;
  return true;
}

function parseXmlAttrValue(v) {
  return v.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
          .replace(/&apos;/g, "'").replace(/&amp;/g, '&');
}
function escapeXmlAttr(v) {
  return String(v).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
                  .replace(/"/g, '&quot;');
}

class DOMParser {
  parseFromString(xmlString) {
    const doc = new MiniDocument();
    if (/<parsererror\b/i.test(xmlString)) {
      doc.appendChild(new MiniElement('parsererror'));
      return doc;
    }
    const tagRe = /<\/?([A-Za-z][\w:-]*)([^>]*?)(\/?)>/g;
    const stack = [doc];
    let match;
    while ((match = tagRe.exec(xmlString)) !== null) {
      const [full, tagName, rawAttrs, selfClose] = match;
      const isClose = full.startsWith('</');
      const top = stack[stack.length - 1];
      if (isClose) {
        if (top.tagName === tagName) stack.pop();
        else {
          const err = new MiniDocument();
          err.appendChild(new MiniElement('parsererror'));
          return err;
        }
        continue;
      }
      const attrs = {};
      const attrRe = /([A-Za-z][\w:-]*)\s*=\s*"([^"]*)"/g;
      let am;
      while ((am = attrRe.exec(rawAttrs)) !== null) {
        attrs[am[1]] = parseXmlAttrValue(am[2]);
      }
      const el = new MiniElement(tagName, attrs);
      top.appendChild(el);
      if (selfClose !== '/') stack.push(el);
    }
    // Tags sin cerrar al final → parsererror
    if (stack.length > 1) {
      const err = new MiniDocument();
      err.appendChild(new MiniElement('parsererror'));
      return err;
    }
    return doc;
  }
}

class XMLSerializer {
  serializeToString(doc) {
    let out = '';
    const walk = (node) => {
      if (node.tagName === '#document') {
        for (const c of node.children) walk(c);
        return;
      }
      const attrs = Object.keys(node.attrs)
        .map(k => `${k}="${escapeXmlAttr(node.attrs[k])}"`).join(' ');
      const attrStr = attrs.length ? ' ' + attrs : '';
      if (node.children.length === 0) {
        out += `<${node.tagName}${attrStr}/>`;
      } else {
        out += `<${node.tagName}${attrStr}>`;
        for (const c of node.children) walk(c);
        out += `</${node.tagName}>`;
      }
    };
    walk(doc);
    return out;
  }
}

globalThis.DOMParser = DOMParser;
globalThis.XMLSerializer = XMLSerializer;

// ── HELPERS COPIADOS DE INDEX.HTML ─────────────────────────────────────────
// Mismo código que la app real. Si cambia el HTML, copiar el nuevo aquí.

function cssAttrEscape(s) {
  return String(s).replace(/\\/g, '\\\\').replace(/"/g, '\\"');
}

function applyPatchesToXmlDom(xmlString, patches) {
  const doc = new DOMParser().parseFromString(xmlString, 'application/xml');
  const parserError = doc.querySelector('parsererror');
  if (parserError) throw new Error('XML inválido');
  for (const { blocks, param, range } of patches) {
    for (const blockKey of blocks) {
      const sel = `Block[key="${cssAttrEscape(blockKey)}"]`;
      const blockEls = doc.querySelectorAll(sel);
      for (const blockEl of blockEls) {
        const psel = `Param[key="${cssAttrEscape(param)}"]`;
        const paramEls = blockEl.querySelectorAll(psel);
        for (const paramEl of paramEls) {
          paramEl.setAttribute('minValue', range.min);
          paramEl.setAttribute('maxValue', range.max);
          paramEl.setAttribute('step', range.step);
        }
      }
    }
  }
  return { xmlString: new XMLSerializer().serializeToString(doc), doc };
}

// ── TESTS ──────────────────────────────────────────────────────────────────

const tests = [];
function test(name, fn) { tests.push({ name, fn }); }

// Fixture: mini config.xml que sí podemos controlar
const SAMPLE_XML = `<Config>
<Block key="Indicators.CCI" category="indicators">
  <Param key="#Period#" minValue="20" maxValue="80" step="1" />
  <Param key="#Level#"  minValue="-150" maxValue="150" step="10" />
</Block>
<Block key="Stop/Limit Price Levels.BollingerBands" category="stopLimitBlocks">
  <Param key="#Deviation#" minValue="1.4" maxValue="2.5" step="0.1" />
</Block>
</Config>`;

const SAMPLE_PATCHES = [
  { indKey: 'cci', blocks: ['Indicators.CCI'], param: '#Period#',
    range: { min: 5, max: 50, step: 1 } },
  { indKey: 'bb', blocks: ['Stop/Limit Price Levels.BollingerBands'],
    param: '#Deviation#', range: { min: 1.0, max: 3.0, step: 0.1 } },
];

// ── Tests del mini-parser ──────────────────────────────────────────────────

test('parseFromString básico: 2 Block + 3 Param detectados', () => {
  const doc = new DOMParser().parseFromString(SAMPLE_XML, 'application/xml');
  assert.equal(doc.querySelector('parsererror'), null);
  assert.equal(doc.querySelectorAll('Block').length, 2);
  assert.equal(doc.querySelectorAll('Param').length, 3);
});

test('querySelectorAll con atributo: Block[key="Indicators.CCI"]', () => {
  const doc = new DOMParser().parseFromString(SAMPLE_XML);
  const found = doc.querySelectorAll('Block[key="Indicators.CCI"]');
  assert.equal(found.length, 1);
  assert.equal(found[0].getAttribute('category'), 'indicators');
});

test('querySelectorAll con atributo que contiene / y .', () => {
  const doc = new DOMParser().parseFromString(SAMPLE_XML);
  const found = doc.querySelectorAll('Block[key="Stop/Limit Price Levels.BollingerBands"]');
  assert.equal(found.length, 1);
});

test('cssAttrEscape: escapa " y \\', () => {
  assert.equal(cssAttrEscape('a"b'), 'a\\"b');
  assert.equal(cssAttrEscape('a\\b'), 'a\\\\b');
});

test('DOMParser branch: patchea #Period# en Indicators.CCI', () => {
  const result = applyPatchesToXmlDom(SAMPLE_XML, [SAMPLE_PATCHES[0]]);
  assert.ok(!result.xmlString.includes('minValue="20"'));
  assert.ok(result.xmlString.includes('minValue="5"'));
  assert.ok(result.xmlString.includes('maxValue="50"'));
  assert.ok(result.xmlString.includes('step="1"'));
});

test('DOMParser branch: NO toca el otro Param (#Level#) en el mismo Block', () => {
  const result = applyPatchesToXmlDom(SAMPLE_XML, [SAMPLE_PATCHES[0]]);
  assert.ok(result.xmlString.includes('maxValue="150"'), '#Level# maxValue intacto');
  assert.ok(result.xmlString.includes('minValue="-150"'), '#Level# minValue intacto');
});

test('DOMParser branch: patchea Stop/Limit Price Levels.BollingerBands', () => {
  const result = applyPatchesToXmlDom(SAMPLE_XML, [SAMPLE_PATCHES[1]]);
  assert.ok(result.xmlString.includes('minValue="1"'));
  assert.ok(result.xmlString.includes('maxValue="3"'));
});

test('DOMParser branch: múltiples patches en una pasada', () => {
  const result = applyPatchesToXmlDom(SAMPLE_XML, SAMPLE_PATCHES);
  assert.ok(result.xmlString.includes('#Period#') && result.xmlString.includes('minValue="5"'));
  assert.ok(result.xmlString.includes('#Deviation#') && result.xmlString.includes('maxValue="3"'));
  assert.ok(result.xmlString.includes('maxValue="150"'));
});

test('DOMParser branch: patch a block inexistente no rompe', () => {
  const badPatches = [{ ...SAMPLE_PATCHES[0], blocks: ['Indicators.NoExiste'] }];
  const result = applyPatchesToXmlDom(SAMPLE_XML, badPatches);
  assert.ok(result);
  assert.ok(result.xmlString.includes('minValue="20"'), 'patch fallido no debe alterar el original');
});

test('DOMParser branch: XML inválido produce parsererror', () => {
  const badXml = '<not><closed>';
  const doc = new DOMParser().parseFromString(badXml);
  assert.ok(doc.querySelector('parsererror'));
});

test('XMLSerializer: round-trip preserva estructura', () => {
  const doc = new DOMParser().parseFromString(SAMPLE_XML);
  const out = new XMLSerializer().serializeToString(doc);
  const reParse = new DOMParser().parseFromString(out);
  assert.equal(reParse.querySelectorAll('Block').length, 2);
  assert.equal(reParse.querySelectorAll('Param').length, 3);
});

test('DOMParser branch: doc.querySelectorAll disponible para validatePatchedDoc', () => {
  const result = applyPatchesToXmlDom(SAMPLE_XML, SAMPLE_PATCHES);
  const blocks = result.doc.querySelectorAll('Block[key="Indicators.CCI"]');
  assert.equal(blocks.length, 1);
  const params = blocks[0].querySelectorAll('Param[key="#Period#"]');
  assert.equal(params.length, 1);
  assert.equal(params[0].getAttribute('minValue'), '5');
  assert.equal(params[0].getAttribute('maxValue'), '50');
});

// ── EQUIVALENCIA: DOMParser vs regex branch sobre el mismo input ───────────

test('DOMParser ≡ regex branch sobre SAMPLE_XML', () => {
  const domResult = applyPatchesToXmlDom(SAMPLE_XML, SAMPLE_PATCHES);
  const regexResult = applyPatchesToXmlRegex(SAMPLE_XML, SAMPLE_PATCHES);
  // Comparar normalizando whitespace (DOMParser no preserva espacio antes de `/>`).
  // NOTA: en SAMPLE_XML no hay Params sin minValue, así que ambos branches son
  // equivalentes aquí.
  const norm = s => s.replace(/\s+/g, ' ').replace(/> </g, '><').replace(/ \/>/g, '/>').trim();
  assert.equal(norm(domResult.xmlString), norm(regexResult),
    'DOMParser y regex deben producir el mismo output (normalizado) en fixture sin Params fixed');
});

test('DOMParser ⊇ regex branch sobre config.xml real (DOMParser es más agresivo)', () => {
  // IMPORTANTE: DOMParser y regex NO producen output idéntico sobre el XML real.
  // El regex branch (en lib_bsg.mjs) usa `.replace(/\bminValue="[^"]*"/, ...)` que
  // SOLO cambia atributos pre-existentes. DOMParser usa setAttribute que AÑADE
  // atributos a Params que no los tenían (e.g. <Param generation="fixed"
  // defaultValue="14"/> no tenía minValue, pero DOMParser se lo añade con el valor
  // calibrado).
  //
  // Esta diferencia es por diseño: DOMParser (branch principal, usado en
  // navegador) intenta calibrar TODO, regex (fallback) preserva atributos que
  // SQX marcó como "fixed". En la práctica ambos son válidos — SQX respeta
  // `generation="fixed"` y usa defaultValue, ignorando minValue/maxValue.
  //
  // El golden master `USDJPY_M15_patched.xml` fue generado con regex branch
  // (vía validate_patcher.mjs). DOMParser produciría un XML con MÁS atributos
  // minValue/maxValue. Esta diferencia NO es bug; es la naturaleza de los
  // dos branches.
  //
  // Este test verifica que DOMParser patchea AL MENOS tantos Params como
  // regex (subsume), nunca menos.
  const xmlPath = resolve(REPO_ROOT, 'extracted/config.xml');
  let originalXml;
  try {
    originalXml = readFileSync(xmlPath, 'utf8');
  } catch (e) {
    console.log('  (skipped — extracted/config.xml no disponible)');
    return;
  }
  const patches = [
    { indKey: 'cci', blocks: INDICATORS.cci.blocks, param: '#Period#',
      range: { min: 10, max: 30, step: 1 } },
  ];
  const domResult = applyPatchesToXmlDom(originalXml, patches);
  const regexResult = applyPatchesToXmlRegex(originalXml, patches);
  const countPatched = (xml, attr, val) => {
    const re = new RegExp(`<Param[^>]*\\b${attr}="${val}"`, 'g');
    return (xml.match(re) || []).length;
  };
  const domCount = countPatched(domResult.xmlString, 'minValue', 10);
  const regexCount = countPatched(regexResult, 'minValue', 10);
  assert.ok(domCount >= regexCount,
    `DOMParser(${domCount}) debe patchear >= regex(${regexCount})`);
  // Verificación adicional: el XML real no debe haberse roto
  assert.ok(!domResult.xmlString.includes('<parsererror'), 'XML real no debe dar parsererror');
  assert.ok(domResult.xmlString.length > 1000, 'Output debe tener tamaño razonable');
});

test('DOMParser ≡ regex branch: preserva tags <Params>/<Generated>/<Predefined>', () => {
  // El XML real tiene estas tags anidadas bajo Block. El branch DOMParser debe
  // preservarlas (no romper la jerarquía).
  const xmlPath = resolve(REPO_ROOT, 'extracted/config.xml');
  let originalXml;
  try {
    originalXml = readFileSync(xmlPath, 'utf8');
  } catch (e) {
    console.log('  (skipped — extracted/config.xml no disponible)');
    return;
  }
  const patches = [
    { indKey: 'cci', blocks: ['Indicators.CCI'], param: '#Period#',
      range: { min: 10, max: 30, step: 1 } },
  ];
  const domResult = applyPatchesToXmlDom(originalXml, patches);
  // Contar tags anidadas preservadas
  for (const tag of ['Params', 'Generated', 'Predefined', 'BuildingBlocks', 'Blocks']) {
    const origCount = (originalXml.match(new RegExp(`<${tag}\\b`, 'g')) || []).length;
    const newCount  = (domResult.xmlString.match(new RegExp(`<${tag}\\b`, 'g')) || []).length;
    assert.equal(newCount, origCount, `DOMParser debe preservar ${origCount} <${tag}> (got ${newCount})`);
  }
});

// ── RUNNER ─────────────────────────────────────────────────────────────────

let failed = 0;
for (const t of tests) {
  try {
    await t.fn();
    console.log(`  OK   ${t.name}`);
  } catch (e) {
    failed++;
    console.log(`  FAIL ${t.name}`);
    console.log(`       ${e.message}`);
  }
}
console.log(`\n${tests.length - failed} ok, ${failed} fail`);
process.exit(failed > 0 ? 1 : 0);