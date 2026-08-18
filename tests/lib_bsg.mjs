// lib_bsg.mjs — Re-export del core BSG + fixtures del suite de tests Node.
//
// Tras el refactor (F3): las funciones ya NO se duplican aquí. La fuente de
// verdad es data/bsg-core/ (barrel data/bsg-core.mjs). Este archivo solo:
//   • re-exporta el core (`export *`)
//   • expone paths de fixtures (extracted/*.xml)
//   • expone la lógica del yahoo cache del browser (localStorage) con un
//     store inyectable para testearla sin DOM
//   • expone loadConfigXml() (lectura cacheada del fixture real)

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const __filename = fileURLToPath(import.meta.url);
const __dirname  = dirname(__filename);
export const REPO_ROOT       = resolve(__dirname, '..');
export const CONFIG_XML_PATH = resolve(REPO_ROOT, 'extracted/config.xml');
export const PATCHED_XML_PATH= resolve(REPO_ROOT, 'extracted/USDJPY_M15_patched.xml');

// ── Core BSG (single source of truth) ─────────────────────────────────────
export * from '../data/bsg-core.mjs';

// ── Yahoo cache impl. backed by an in-memory map (HTML uses localStorage) ─
// We expose a `store` parameter so tests can inject a fake storage.
export const YAHOO_CACHE_KEY = 'bsg.yahoo.v1';
export const YAHOO_CACHE_TTL = 24 * 60 * 60 * 1000;
export const YAHOO_CACHE_MAX = 50;

export function _makeCacheBackend(store) {
  return {
    getYahooCache(yahooSym, interval, range) {
      try {
        const all = JSON.parse(store.getItem(YAHOO_CACHE_KEY) || '{}');
        const k = `${yahooSym}|${interval}|${range}`;
        const entry = all[k];
        if (!entry) return null;
        if (Date.now() - entry.ts > YAHOO_CACHE_TTL) return null;
        return entry.data;
      } catch (_) { return null; }
    },
    setYahooCache(yahooSym, interval, range, data) {
      try {
        const all = JSON.parse(store.getItem(YAHOO_CACHE_KEY) || '{}');
        const k = `${yahooSym}|${interval}|${range}`;
        all[k] = { ts: Date.now(), data };
        const keys = Object.keys(all);
        if (keys.length > YAHOO_CACHE_MAX) {
          keys.sort((a, b) => all[a].ts - all[b].ts);
          keys.slice(0, keys.length - YAHOO_CACHE_MAX).forEach(kk => delete all[kk]);
        }
        store.setItem(YAHOO_CACHE_KEY, JSON.stringify(all));
      } catch (_) { /* ignore */ }
    },
    clearYahooCache() {
      try { store.removeItem(YAHOO_CACHE_KEY); } catch (_) {}
    },
  };
}

// ── Convenience: load the real config.xml once
let _configXmlCache = null;
export function loadConfigXml() {
  if (_configXmlCache === null) _configXmlCache = readFileSync(CONFIG_XML_PATH, 'utf-8');
  return _configXmlCache;
}
