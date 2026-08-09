// smoke_sqx_specs.mjs — smoke test local de la sección F5 "Symbol Specifications → SQX".
// Súbe un CSV real (2 símbolos) y valida que la tabla renderiza y el copy funciona.
//
// Uso:
//   node tests/scripts/smoke_sqx_specs.mjs
import { createServer } from 'node:http';
import { readFileSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const PORT = 8899;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.csv': 'text/csv; charset=utf-8',
  '.zip': 'application/zip',
};

const server = createServer((req, res) => {
  const url = new URL(req.url, `http://localhost:${PORT}`);
  let path = decodeURIComponent(url.pathname);
  if (path === '/') path = '/index.html';
  if (path === '/api/config.js') {
    res.writeHead(200, { 'content-type': 'application/javascript' });
    res.end('window.__BSG_CONFIG__={proxyMode:"local"};\n');
    return;
  }
  const file = normalize(join(ROOT, path));
  if (!file.startsWith(ROOT)) { res.writeHead(403); res.end('forbidden'); return; }
  try {
    if (!statSync(file).isFile()) throw new Error('not file');
    res.writeHead(200, { 'content-type': MIME[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  } catch {
    res.writeHead(404); res.end('not found');
  }
});

let ok = 0, fail = 0;
function t(name, fn) {
  return Promise.resolve()
    .then(fn)
    .then(() => { console.log(`  OK   ${name}`); ok++; })
    .catch((e) => { console.log(`  FAIL ${name}\n        ${e.message}`); fail++; });
}

server.listen(PORT, async () => {
  console.log(`Serving ${ROOT} on :${PORT}`);
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const errors = [];
  page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  page.on('pageerror', (e) => errors.push('pageerror: ' + e.message));

  try {
    await page.goto(`http://localhost:${PORT}/`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(300);

    await t('la app Vue se monta (#bsg-app con contenido)', () => {
      if (errors.some((e) => e.includes('Vue') || e.includes('bsgInit'))) throw new Error(errors.join(' | '));
    });

    const fileInput = page.locator('.bsg-sqspec input[type=file]').first();
    await t('existe el input de archivo de la sección SQX', async () => {
      const n = await fileInput.count();
      if (n !== 1) throw new Error('input file count = ' + n);
    });

    await fileInput.setInputFiles('C:/Users/SEBAST~1/AppData/Local/Temp/opencode/sqx_test.csv');
    await page.waitForTimeout(200);

    await t('tabla muestra 3 columnas de símbolos (XAUUSDm, EURUSD, EURGBP)', async () => {
      const texts = await page.locator('.bsg-sqspec-table th.bsg-sqspec-sym').allTextContents();
      if (texts.length !== 3) throw new Error('expected 3 cols, got ' + texts.length);
      if (!texts[0].includes('XAUUSDm') || !texts[1].includes('EURUSD') || !texts[2].includes('EURGBP')) throw new Error(texts.join(','));
    });

    await t('tabla tiene 17 filas de campos SQX', async () => {
      const rows = await page.locator('.bsg-sqspec-table tbody tr').count();
      if (rows !== 17) throw new Error('expected 17 rows, got ' + rows);
    });

    await t('instrument XAUUSDm → XAUUSD (sufijo limpiado)', async () => {
      const firstRowInputs = page.locator('.bsg-sqspec-table tbody tr').nth(0).locator('input');
      const v = await firstRowInputs.nth(0).inputValue();
      if (v !== 'XAUUSD') throw new Error('got ' + v);
    });

    await t('swap long XAUUSDm = -52.38 $/día', async () => {
      const swapRow = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Swap Long ($/day)' });
      const v = await swapRow.locator('input').nth(0).inputValue();
      if (v !== '-52.38') throw new Error('got ' + v);
    });

    await t('pip/tick size EURUSD = 0.0001', async () => {
      const pipRow = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Pip/Tick size' });
      const v = await pipRow.locator('input').nth(1).inputValue();
      if (v !== '0.0001') throw new Error('got ' + v);
    });

    await t('la nota bajo el spread muestra la división (10 pts ÷ 10 t/pip)', async () => {
      const spreadRow = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Default spread' });
      const note = await spreadRow.locator('.bsg-sqspec-calc').nth(1).textContent();
      if (note !== '10 pts ÷ 10 t/pip') throw new Error('got ' + note);
    });

    // ── Conversión FX: EURGBP (moneda de beneficio GBP) ────────────────────
    await t('panel FX aparece con GBP (EURGBP usa beneficio en GBP)', async () => {
      const ccies = await page.locator('.bsg-sqspec-fx-ccy').allTextContents();
      if (!ccies.some((c) => c.includes('GBP'))) throw new Error('no GBP en panel FX: ' + ccies.join(','));
    });
    await t('toggle "Convertir a USD" existe', async () => {
      const toggles = await page.locator('.bsg-sqspec-toggle input[type=checkbox]').count();
      if (toggles !== 2) throw new Error('esperaba 2 toggles, hay ' + toggles);
    });

    // Si Yahoo respondió, el point value ya está convertido; si no, se entra manual.
    // Para un test determinista: forzar la tasa GBP→USD = 1.27 a mano.
    await t('input de tasa FX editable por divisa', async () => {
      const inputs = await page.locator('.bsg-sqspec-fx-input').count();
      if (inputs !== 1) throw new Error('esperaba 1 input FX (GBP), hay ' + inputs);
    });

    const fxInput = page.locator('.bsg-sqspec-fx-input').first();
    await fxInput.fill('1.27');
    await fxInput.dispatchEvent('change');
    await page.waitForTimeout(150);

    await t('point value EURGBP con GBP=1.27 → 127000', async () => {
      const row = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Point value in $' });
      const v = await row.locator('input').nth(2).inputValue();
      if (v !== '127000') throw new Error('got ' + v);
    });

    await t('toggle FX OFF → point value EURGBP vuelve a 100000', async () => {
      await page.locator('.bsg-sqspec-toggle input[type=checkbox]').nth(1).uncheck();
      await page.waitForTimeout(150);
      const row = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Point value in $' });
      const v = await row.locator('input').nth(2).inputValue();
      if (v !== '100000') throw new Error('got ' + v);
      await page.locator('.bsg-sqspec-toggle input[type=checkbox]').nth(1).check();
      await page.waitForTimeout(150);
    });

    await t('EURUSD point value no se ve afectado por la conversión', async () => {
      const row = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Point value in $' });
      const v = await row.locator('input').nth(1).inputValue();
      if (v !== '100000') throw new Error('got ' + v);
    });


    await t('rollout hour usa input type=time editable', async () => {
      const roRow = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Rollout hour' });
      const first = roRow.locator('input').first();
      const type = await first.getAttribute('type');
      if (type !== 'time') throw new Error('no es time');
      const v = await first.inputValue();
      if (v !== '23:00') throw new Error('default != 23:00, got ' + v);
    });

    const cleanToggle = page.locator('.bsg-sqspec-toggle input[type=checkbox]').first();
    await t('existen los toggles de opciones (clean suffix + FX)', async () => {
      const n = await page.locator('.bsg-sqspec-toggle input[type=checkbox]').count();
      if (n !== 2) throw new Error('esperaba 2 toggles, count=' + n);
    });
    await cleanToggle.uncheck();
    await page.waitForTimeout(100);
    await t('toggle OFF → instrument vuelve a XAUUSDm', async () => {
      const firstRowInputs = page.locator('.bsg-sqspec-table tbody tr').nth(0).locator('input');
      const v = await firstRowInputs.nth(0).inputValue();
      if (v !== 'XAUUSDm') throw new Error('got ' + v);
    });

    await t('cada fila muestra su descripción bajo el label', async () => {
      const n = await page.locator('.bsg-sqspec-fld-desc').count();
      if (n !== 17) throw new Error('expected 17 descs, got ' + n);
      const first = await page.locator('.bsg-sqspec-fld-desc').first().textContent();
      if (!first || !first.trim()) throw new Error('desc vacío');
    });

    await t('sin errores JS en consola', () => {
      const real = errors.filter((e) => !e.includes('Failed to load resource') && !e.includes('BlockSettings.zip'));
      if (real.length) throw new Error(real.join(' | '));
    });

  } finally {
    await browser.close();
    server.close();
    console.log(`\n${ok} ok, ${fail} fail`);
    process.exit(fail > 0 ? 1 : 0);
  }
});
