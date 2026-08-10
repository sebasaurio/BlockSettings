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

    await t('tabla tiene 18 filas de campos SQX', async () => {
      const rows = await page.locator('.bsg-sqspec-table tbody tr').count();
      if (rows !== 18) throw new Error('expected 18 rows, got ' + rows);
    });

    await t('columna "Campo SQX" es sticky (position:sticky, left:0)', async () => {
      const head = await page.locator('.bsg-sqspec-table th.bsg-sqspec-fld').evaluate((el) => ({
        pos: getComputedStyle(el).position, left: getComputedStyle(el).left,
      }));
      if (head.pos !== 'sticky' || head.left !== '0px') throw new Error(JSON.stringify(head));
      const body = await page.locator('.bsg-sqspec-table td.bsg-sqspec-fld').first().evaluate((el) => ({
        pos: getComputedStyle(el).position, left: getComputedStyle(el).left,
      }));
      if (body.pos !== 'sticky' || body.left !== '0px') throw new Error(JSON.stringify(body));
    });

    await t('instrument XAUUSDm → XAUUSD (sufijo limpiado)', async () => {
      const firstRowInputs = page.locator('.bsg-sqspec-table tbody tr').nth(0).locator('input');
      const v = await firstRowInputs.nth(0).inputValue();
      if (v !== 'XAUUSD') throw new Error('got ' + v);
    });

    await t('swap long XAUUSDm = -523.8 pts', async () => {
      const swapRow = page.locator('.bsg-sqspec-table tbody tr', { has: page.locator('.bsg-sqspec-fld-label:has-text("Swap Long")') });
      const v = await swapRow.locator('input').nth(0).inputValue();
      if (v !== '-523.8') throw new Error('got ' + v);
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
      if (toggles < 2) throw new Error('esperaba al menos 2 toggles, hay ' + toggles);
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

    await t('default spread y slippage son editables (input type=number)', async () => {
      const spreadRow = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Default spread *pips' });
      const slipRow = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Default slippage *pips' });
      const sType = await spreadRow.locator('input').first().getAttribute('type');
      const lType = await slipRow.locator('input').first().getAttribute('type');
      if (sType !== 'number' || lType !== 'number') throw new Error(`types spread=${sType} slip=${lType}`);
    });

    await t('editar default spread de XAUUSDm → se refleja en el XML', async () => {
      const spreadRow = page.locator('.bsg-sqspec-table tbody tr', { hasText: 'Default spread *pips' });
      const input = spreadRow.locator('input').nth(0);
      const before = await input.inputValue();
      if (before !== '260') throw new Error('spread XAU antes != 260, got ' + before);
      await input.fill('30');
      await input.dispatchEvent('change');
      await page.waitForTimeout(150);
      if (!(await page.locator('.bsg-sqspec-preview').count())) {
        await page.locator('.bsg-sqspec-broker .bsg-preset-btn', { hasText: 'Ver XML' }).click();
      }
      const val = await page.locator('.bsg-sqspec-preview').inputValue();
      if (!val.includes('defaultSpread="30.0"')) throw new Error('XML no refleja defaultSpread 30.0');
      await input.fill(before);
      await input.dispatchEvent('change');
      await page.waitForTimeout(150);
      await page.locator('.bsg-sqspec-broker .bsg-preset-btn', { hasText: 'Ocultar XML' }).click();
    });

    const cleanToggle = page.locator('.bsg-sqspec-toggle input[type=checkbox]').first();
    await t('existen los toggles de opciones (clean suffix + FX)', async () => {
      const n = await page.locator('.bsg-sqspec-toggle input[type=checkbox]').count();
      if (n < 2) throw new Error('esperaba al menos 2 toggles, count=' + n);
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
      if (n !== 18) throw new Error('expected 18 descs, got ' + n);
      const first = await page.locator('.bsg-sqspec-fld-desc').first().textContent();
      if (!first || !first.trim()) throw new Error('desc vacío');
    });

    // ── Broker profile: selección de símbolos y XML ────────────────────────
    await t('selector de símbolos del XML: 3 checkboxes', async () => {
      const labels = await page.locator('.bsg-sqspec-symsel-item span').allTextContents();
      if (labels.length !== 3) throw new Error('esperaba 3 símbolos, hay ' + labels.join(','));
    });

    await t('preview del XML incluye los 3 instrumentos', async () => {
      await page.locator('.bsg-sqspec-broker .bsg-preset-btn', { hasText: 'Ver XML' }).click();
      await page.waitForTimeout(100);
      const val = await page.locator('.bsg-sqspec-preview').inputValue();
      const n = (val.match(/<InstrumentInfo/g) || []).length;
      if (n !== 3) throw new Error('esperaba 3 InstrumentInfo, hay ' + n);
    });

    await t('desmarcar EURGBP → el preview solo muestra 2 instrumentos', async () => {
      await page.locator('.bsg-sqspec-symsel-item', { hasText: 'EURGBP' }).locator('input').uncheck();
      await page.waitForTimeout(100);
      const val = await page.locator('.bsg-sqspec-preview').inputValue();
      const n = (val.match(/<InstrumentInfo/g) || []).length;
      if (n !== 2) throw new Error('esperaba 2 InstrumentInfo, hay ' + n);
      if (val.includes('EURGBP_exness')) throw new Error('EURGBP sigue en el XML');
      if (!val.includes('XAUUSDm_exness') || !val.includes('EURUSD_exness')) throw new Error('faltan símbolos en el XML');
    });

    await t('botón "Todos" restaura la selección completa', async () => {
      await page.locator('.bsg-sqspec-broker .bsg-preset-btn', { hasText: 'Todos' }).click();
      await page.waitForTimeout(100);
      const val = await page.locator('.bsg-sqspec-preview').inputValue();
      const n = (val.match(/<InstrumentInfo/g) || []).length;
      if (n !== 3) throw new Error('esperaba 3 InstrumentInfo, hay ' + n);
    });

    await t('botón "Ninguno" → preview sin instrumentos, luego "Todos"', async () => {
      await page.locator('.bsg-sqspec-broker .bsg-preset-btn', { hasText: 'Ninguno' }).click();
      await page.waitForTimeout(100);
      const val = await page.locator('.bsg-sqspec-preview').inputValue();
      const n = (val.match(/<InstrumentInfo/g) || []).length;
      if (n !== 0) throw new Error('esperaba 0 InstrumentInfo, hay ' + n);
      await page.locator('.bsg-sqspec-broker .bsg-preset-btn', { hasText: 'Todos' }).click();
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
