// download.spec.js — Verifica el flujo de descarga end-to-end.
//
// Requiere un servidor estático corriendo en $PLAYWRIGHT_BASE_URL.
// Mockea /api/* via _mocks.js para evitar SSOYahoo real.

import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';
import {
  mockApiEndpoints,
  waitForApp,
  analyzeDefault,
  captureDiagnostics,
} from './_mocks.js';

test.beforeAll(() => mkdirSync('test-results', { recursive: true }));
test.beforeEach(async ({ page }) => {
  await mockApiEndpoints(page);
  await page.goto('/');
  await waitForApp(page);
});

// ── Tests ─────────────────────────────────────────────────────────────────

test('app loads sin errores de consola', async ({ page }) => {
  const { errors } = await captureDiagnostics(page);

  const indicatorCount = await page.evaluate(() => Object.keys(window.BSG_DATA.INDICATORS).length);
  expect(indicatorCount, 'INDICATORS cargadas').toBeGreaterThanOrEqual(20);

  expect(errors, `errores de consola: ${JSON.stringify(errors, null, 2)}`).toEqual([]);
});

test('analyze() deja la app en state=ready (descarga habilitada)', async ({ page }) => {
  const { errors } = await captureDiagnostics(page);
  await analyzeDefault(page);

  // El botón "⬇ Descargar .sqb calibrado" tiene class bsg-btn-success
  const btn = page.locator('button.bsg-btn-success').first();
  await expect(btn, 'botón de descarga visible').toBeVisible();
  await expect(btn).toBeEnabled();

  expect(errors, `errores durante analyze: ${JSON.stringify(errors, null, 2)}`).toEqual([]);
});

test('descarga dispara un .sqb SIN errores y SIN falsos positivos de validación', async ({ page }) => {
  const { errors, failedRequests } = await captureDiagnostics(page);
  await analyzeDefault(page);

  // Capturar modal de validación: el texto comienza con "Validación encontró N problema(s):"
  const validationBodies = [];
  await page.exposeFunction('__bsgRecordValidation', (text) => {
    if (!validationBodies.includes(text)) validationBodies.push(text);
  });
  await page.addInitScript(() => {
    const check = () => {
      const nodes = document.querySelectorAll('.bsg-err-box, [role="alert"]');
      for (const n of nodes) {
        const t = (n.textContent || '').trim();
        if (t.startsWith('Validación encontró') && t.length < 5000) {
          window.__bsgRecordValidation(t);
          break;
        }
      }
    };
    new MutationObserver(check).observe(document.body, { childList: true, subtree: true });
    document.addEventListener('DOMContentLoaded', check);
  });

  // Esperar la descarga real
  const downloadPromise = page.waitForEvent('download', { timeout: 25_000 }).catch(() => null);
  await page.locator('button.bsg-btn-success').first().click();
  const dl = await downloadPromise;

  if (!dl) {
    // Debug: leer errMsg del DOM
    const errText = await page.evaluate(() => {
      const box = document.querySelector('.bsg-err-box');
      return box ? box.textContent.trim() : '(no err-box)';
    });
    console.log('\n=== NO DOWNLOAD EVENT ===');
    console.log('errMsg:', errText);
    console.log('failedRequests:', JSON.stringify(failedRequests, null, 2));
  }

  expect(dl, 'evento de descarga disparado').not.toBeNull();

  // Filename esperado: BlockSettings_<sym>_<tf>_<mode>[_<kit>].sqb
  expect(dl.suggestedFilename(), 'filename del .sqb')
    .toMatch(/^BlockSettings_[A-Z0-9]+_M\d+_(scalping|day|swing|position)(_[a-z-]+)?\.sqb$/);

  // ── Verificar contenido del ZIP ──────────────────────────────────────────
  // El .sqb es un ZIP. Debe contener la config parcheada y un backup.
  const zipPath = await dl.path();
  const zipBytes = await import('node:fs').then(m => m.readFileSync(zipPath));
  const zipStart = zipBytes.slice(0, 4);
  const isZip = zipStart[0] === 0x50 && zipStart[1] === 0x4b && zipStart[2] === 0x03 && zipStart[3] === 0x04;
  expect(isZip, `debe empezar con PK\\x03\\x04 (zip magic), got ${[...zipStart].map(b => b.toString(16)).join(' ')}`).toBe(true);

  // Contar entradas dentro del zip (buscar central directory signatures PK\x01\x02)
  const cdCount = (zipBytes.toString('binary').match(/\x50\x4b\x01\x02/g) || []).length;
  expect(cdCount, `ZIP debe tener 2 entradas (patched + backup), got ${cdCount}`).toBe(2);

  // Drenar validationBodies y filtrar éxito ("0 problemas")
  await page.waitForTimeout(2_000);
  const issues = validationBodies.filter(t => !t.includes('Validación encontró 0 problema'));

  if (issues.length > 0) {
    writeFileSync('test-results/validation-issues.txt', issues.join('\n\n---\n\n'));
  }

  expect(errors, `errores de consola al descargar:\n${JSON.stringify(errors, null, 2)}`).toEqual([]);
  expect(issues, `validación reportó ${issues.length} bloque(s) con issues`).toEqual([]);
});

test('descargaDefault descarga el BlockSettings.zip original', async ({ page }) => {
  const { errors } = await captureDiagnostics(page);
  await analyzeDefault(page);

  const downloadPromise = page.waitForEvent('download', { timeout: 25_000 });
  await page.locator('button.bsg-btn-outline').first().click();
  const dl = await downloadPromise;

  expect(dl.suggestedFilename()).toBe('BlockSettings_Default.sqb');
  expect(errors, 'errores durante descarga default').toEqual([]);
});