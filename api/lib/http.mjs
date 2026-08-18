// api/lib/http.mjs — Helpers HTTP compartidos por los handlers de /api.
// Parte del refactor (Fase 1): antes duplicados en calibrate.js y preview.js.

// Lee params de GET (query), JSON body o form-urlencoded.
export async function readParams(req) {
  const url = new URL(req.url);
  if (req.method.toUpperCase() === 'GET') return Object.fromEntries(url.searchParams);
  const ct = req.headers.get('content-type') || '';
  if (ct.includes('application/json')) return req.json();
  if (ct.includes('application/x-www-form-urlencoded')) {
    return Object.fromEntries(new URLSearchParams(await req.text()));
  }
  try { return await req.json(); } catch (_) { return Object.fromEntries(url.searchParams); }
}

export function corsHeaders(extra = {}) {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
    ...extra,
  };
}

export function jsonError(status, error, detail) {
  return new Response(JSON.stringify({ error, detail }), {
    status,
    headers: corsHeaders({ 'content-type': 'application/json' }),
  });
}
