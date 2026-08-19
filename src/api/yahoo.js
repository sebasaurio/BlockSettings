// /api/yahoo.js — Serverless proxy a Yahoo Finance para sortear CORS.
// Node.js runtime: sin cold-start, cache integrada.
// Whitelist: solo permite *.finance.yahoo.com (no es un proxy abierto).

export const config = { runtime: 'nodejs' };

const ALLOWED_HOSTS = new Set([
  'query1.finance.yahoo.com',
  'query2.finance.yahoo.com',
]);

export default {
  async fetch(req) {
    const url = new URL(req.url);
    const targetUrl = url.searchParams.get('url');

    if (!targetUrl) {
      return json({ error: 'missing url param' }, 400);
    }

    let parsed;
    try {
      parsed = new URL(targetUrl);
    } catch (_) {
      return json({ error: 'invalid url' }, 400);
    }

    if (!ALLOWED_HOSTS.has(parsed.hostname)) {
      return json({ error: 'host not allowed', host: parsed.hostname }, 403);
    }

    try {
      const upstream = await fetch(targetUrl, {
        headers: {
          'User-Agent': 'Mozilla/5.0 (compatible; BlockSettings/1.0)',
          'Accept': 'application/json',
        },
      });
      const body = await upstream.text();
      return new Response(body, {
        status: upstream.status,
        headers: {
          'content-type': 'application/json',
          'access-control-allow-origin': '*',
          'cache-control': 'public, max-age=300, s-maxage=300',
        },
      });
    } catch (err) {
      return json({ error: 'upstream fetch failed', detail: String(err && err.message || err) }, 502);
    }
  },
};

function json(payload, status) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    },
  });
}