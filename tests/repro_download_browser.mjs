// Quick browser-side reproduction of the download error.
// Loads the page via file:// (the typical user scenario when double-clicking
// index.html), mocks /api/* via Playwright route, and triggers the download
// button. Reports whatever error/blocker comes up.

import { chromium } from '@playwright/test';
import { fileURLToPath } from 'node:url';
import { dirname } from 'node:path';

const HERE = dirname(fileURLToPath(import.meta.url));
const INDEX = 'file:///' + HERE.replace(/\\/g, '/').replace('/tests', '') + '/index.html';

const consoleLogs = [];
const errors = [];
const failedReqs = [];

const browser = await chromium.launch({ headless: true });
const ctx = await browser.newContext({ acceptDownloads: true });
const page = await ctx.newPage();

page.on('console', m => consoleLogs.push(`[${m.type()}] ${m.text()}`));
page.on('pageerror', e => errors.push(`pageerror: ${e.message}`));
page.on('requestfailed', r => failedReqs.push(`failed: ${r.url()} -- ${r.failure()?.errorText}`));
page.on('response', r => {
  if (r.status() >= 400) failedReqs.push(`status ${r.status()}: ${r.url()}`);
});

console.log('Loading:', INDEX);
try {
  await page.goto(INDEX + '?cb=' + Date.now(), { waitUntil: 'load', timeout: 15_000 });
} catch (e) {
  console.log('goto failed:', e.message);
}

// Wait for BSG_DATA
try {
  await page.waitForFunction(() => typeof window.BSG_DATA !== 'undefined' && window.BSG_DATA.INDICATORS, { timeout: 8_000 });
  console.log('BSG_DATA loaded. indicators:', await page.evaluate(() => Object.keys(window.BSG_DATA.INDICATORS).length));
} catch (e) {
  console.log('BSG_DATA failed:', e.message);
}

// The loadDefaultParams() call on mount opens the file-picker modal because
// fetch on file:// fails. Handle it upfront so the rest of the test is clean.
const initialPicker = await page.locator('#__bsgZipPicker').first().isVisible({ timeout: 6_000 }).catch(() => false);
console.log('Initial file picker opened:', initialPicker);
if (initialPicker) {
  const input = await page.locator('#__bsgZipInput').first();
  await input.setInputFiles('D:/Trading/Code/BlocksSettings/BlockSettings.zip');
  await page.waitForTimeout(200);
  await page.locator('#__bsgZipConfirm').click();
  console.log('  → uploaded zip via picker.');
}

// Capture errors raised during download
const errBefore = errors.length;
const logsBefore = consoleLogs.length;

let downloadHappened = false;
let downloadFilename = null;
let downloadPath = null;
page.on('download', async (d) => {
  downloadHappened = true;
  downloadFilename = d.suggestedFilename();
  try {
    downloadPath = await d.path();
  } catch (_) {}
});

try {
  // Select EURUSD programmatically (find the chip and click)
  await page.evaluate(() => {
    const eurusd = Array.from(document.querySelectorAll('button.bsg-chip'))
      .find(b => b.textContent.includes('EURUSD'));
    if (eurusd) eurusd.click();
  });
  await page.waitForTimeout(500);

  // Click the analyze button
  const btn = await page.locator('button.bsg-btn-primary').first();
  await btn.waitFor({ state: 'visible', timeout: 5_000 });
  console.log('Analyze button enabled:', await btn.isEnabled());
  await btn.click();

  // The file-picker dialog should now be visible (because fetch on file:// fails).
  // Handle it by uploading the local zip and clicking "Usar archivo".
  const pickerAppeared = await page.locator('#__bsgZipPicker').first().isVisible({ timeout: 5_000 }).catch(() => false);
  console.log('File picker appeared?:', pickerAppeared);

  if (pickerAppeared) {
    const input = await page.locator('#__bsgZipInput').first();
    await input.setInputFiles('D:/Trading/Code/BlocksSettings/BlockSettings.zip');
    await page.waitForTimeout(200);
    await page.locator('#__bsgZipConfirm').click();
    console.log('File picker handled.');
  }

  // Wait for state to settle
  await page.waitForTimeout(8_000);

  const afterAnalyze = await page.evaluate(() => {
    const errBox = document.querySelector('.bsg-err-box');
    const dlBtn = document.querySelector('button.bsg-btn-success');
    return {
      errText: errBox ? errBox.textContent.trim() : null,
      hasDownload: !!dlBtn,
      downloadDisabled: dlBtn ? dlBtn.disabled : null,
    };
  });
  console.log('After analyze:', JSON.stringify(afterAnalyze));

  // If download button is enabled, click it
  if (afterAnalyze.hasDownload && !afterAnalyze.downloadDisabled) {
    await page.locator('button.bsg-btn-success').first().click();
    await page.waitForTimeout(5_000);
  }

  const errText = await page.evaluate(() => {
    const box = document.querySelector('.bsg-err-box');
    return box ? box.textContent.trim() : null;
  });

  console.log('Download triggered?:', downloadHappened, 'filename:', downloadFilename, 'path:', downloadPath);
  console.log('errMsg after click:', errText);
} catch (e) {
  console.log('Interaction failed:', e.message);
}

console.log('\n--- Page errors ---');
errors.slice(errBefore).forEach(e => console.log(e));
console.log('\n--- Failed requests ---');
failedReqs.forEach(r => console.log(r));
console.log('\n--- Console messages (last 20) ---');
consoleLogs.slice(logsBefore, logsBefore + 20).forEach(l => console.log(l));

await browser.close();
console.log('\n=== DONE ===');
