// api/lib/template.mjs — Carga y cache del .sqb plantilla (BlockSettings.zip).
// Parte del refactor (Fase 1): antes duplicado en calibrate.js y preview.js.
//
// Los workers de Vercel son long-lived, así que la cache sobrevive entre requests.

let _sqbCache = null;
let _sqbFetchPromise = null;

export async function loadTemplateSqb(requestUrl) {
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
