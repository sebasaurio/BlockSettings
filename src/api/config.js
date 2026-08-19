// /api/config.js — Inyecta runtime config desde env vars de Vercel.
// Carga como <script src="/api/config.js"></script> en index.html.
// Si falla la carga (caso file:// o local sin server), window.__BSG_CONFIG__
// queda undefined y el cliente cae al fallback 'auto' (HTTPS→local, resto→external).

export const config = { runtime: 'nodejs' };

const ALLOWED_MODES = new Set(['local', 'external', 'auto']);
const rawMode = process.env.BSG_PROXY_MODE;
const mode = ALLOWED_MODES.has(rawMode) ? rawMode : 'auto';

const body =
  'window.__BSG_CONFIG__ = ' +
  JSON.stringify({ proxyMode: mode }) +
  ';\n';

export default {
  fetch() {
    return new Response(body, {
      headers: {
        'content-type': 'application/javascript; charset=utf-8',
        'cache-control': 'no-store',
      },
    });
  },
};