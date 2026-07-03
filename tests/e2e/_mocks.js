// _mocks.js — Mocks para correr la app localmente sin red real.
//
// api/config.js y api/yahoo.js son edge functions de Vercel. Cuando se
// sirven desde un static server (http-server), los `export const` rompen
// el navegador. Además, en CI no queremos pegarle a Yahoo Finance real.
// Esta capa intercepta esos endpoints via Playwright route().

import { expect } from '@playwright/test';

/**
 * Mockea los endpoints /api/* para correr E2E contra http-server.
 * Llamar DESPUÉS de page.goto('/') para que las promesas de page.route
 * queden registradas antes de que la página haga fetch.
 */
export async function mockApiEndpoints(page) {
  // /api/config.js → window.__BSG_CONFIG__
  await page.route('**/api/config.js', (route) => {
    route.fulfill({
      status: 200,
      contentType: 'application/javascript; charset=utf-8',
      cacheControl: 'no-store',
      body: 'window.__BSG_CONFIG__ = { proxyMode: "local" };\n',
    });
  });

  // /api/yahoo?url=... → respuesta sintética de Yahoo Finance chart
  await page.route('**/api/yahoo**', (route) => {
    const url = new URL(route.request().url());
    const yahooUrl = decodeURIComponent(url.searchParams.get('url') || '');
    const yahooSym = (yahooUrl.match(/\/chart\/([^?]+)/) || [])[1] || 'UNKNOWN';

    // Random walk de 600 puntos (~2.4 años a 1d). dailyVol ≈ 0.006 (forex).
    const N = 600;
    let p = 100;
    const closes = [];
    for (let i = 0; i < N; i++) {
      const ret = (Math.random() - 0.5) * 0.012; // ~0.6% diario
      p *= Math.exp(ret);
      closes.push(parseFloat(p.toFixed(4)));
    }

    const isCrypto = /-USD$/.test(yahooSym) || /BTC|ETH|XRP|SOL/.test(yahooSym);
    const isForex  = /=X$/.test(yahooSym) || ['EURUSD=X','GBPUSD=X','USDJPY=X'].includes(yahooSym);
    const quoteType = isCrypto ? 'CRYPTOCURRENCY' : isForex ? 'CURRENCY' : 'EQUITY';

    const body = JSON.stringify({
      chart: {
        result: [{
          meta: {
            symbol: yahooSym,
            quoteType,
            regularMarketPrice: closes[closes.length - 1],
          },
          indicators: {
            quote: [{ close: closes }],
          },
        }],
        error: null,
      },
    });

    route.fulfill({
      status: 200,
      contentType: 'application/json; charset=utf-8',
      cacheControl: 'public, max-age=300',
      body,
    });
  });
}

/**
 * Espera a que la app termine de inicializar (BSG_DATA cargó).
 * Asume que /api/config.js ya fue mockeado.
 */
export async function waitForApp(page) {
  await page.waitForFunction(() => {
    return typeof window.BSG_DATA !== 'undefined'
      && window.BSG_DATA.INDICATORS
      && typeof window.BSG_DATA.INDICATORS === 'object'
      && Object.keys(window.BSG_DATA.INDICATORS).length > 0;
  }, { timeout: 15_000 });
}

/**
 * Dispara el flujo analyze() → state==='ready' → hace aparecer el botón
 * de descarga. Devuelve cuando el botón está visible.
 *
 * Necesita que la app haya cargado BSG_DATA y que /api/yahoo esté mockeado.
 */
export async function analyzeDefault(page) {
  // 1) Seleccionar EURUSD (el primer Forex Major). El chip tiene class bsg-chip.
  const eurusd = page.locator('button.bsg-chip', { hasText: 'EURUSD' }).first();
  await eurusd.waitFor({ state: 'visible', timeout: 10_000 });
  await eurusd.click();

  // 2) El botón "🔍 Calcular Rangos" tiene class bsg-btn-primary. Solo se
  //    habilita cuando hay selectedSym.
  const analyzeBtn = page.locator('button.bsg-btn-primary').first();
  await analyzeBtn.waitFor({ state: 'visible', timeout: 10_000 });
  await expect(analyzeBtn).toBeEnabled({ timeout: 5_000 });
  await analyzeBtn.click();

  // 3) El botón de descarga aparece cuando state==='ready'
  await page.locator('button.bsg-btn-success').first()
    .waitFor({ state: 'visible', timeout: 20_000 });
}

/**
 * Suscribe listeners a errores y unhandled rejections. Devuelve refs estables.
 */
export async function captureDiagnostics(page) {
  const errors = [];
  const rejections = [];
  const failedRequests = [];

  page.on('pageerror', (err) => {
    errors.push({ type: 'pageerror', message: err.message, stack: err.stack });
  });
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      errors.push({ type: 'console.error', text: msg.text() });
    }
  });
  page.on('requestfailed', (req) => {
    // Ignorar favicon (no es crítico para el test)
    if (req.url().endsWith('/favicon.ico')) return;
    failedRequests.push({ url: req.url(), failure: req.failure()?.errorText });
  });
  page.on('response', (res) => {
    if (res.status() >= 400 && !res.url().endsWith('/favicon.ico')) {
      failedRequests.push({ url: res.url(), status: res.status() });
    }
  });

  await page.exposeFunction('__bsgReportRejection', (msg) => {
    rejections.push(msg);
  });
  await page.addInitScript(() => {
    window.addEventListener('unhandledrejection', (e) => {
      window.__bsgReportRejection(String(e.reason?.stack || e.reason || e));
    });
  });

  return { errors, rejections, failedRequests };
}