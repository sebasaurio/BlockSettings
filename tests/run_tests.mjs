// tests/run_tests.mjs — Runner de la suite Node (npm test).
// Ejecuta cada tests/test_*.mjs secuencialmente y falla si alguno falla.
// Los tests usan node:assert con runners propios (sin Vitest/Jest).

import { readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const dir = resolve(dirname(fileURLToPath(import.meta.url)));
const files = readdirSync(dir)
  .filter(f => f.startsWith('test_') && f.endsWith('.mjs'))
  .sort();

const failed = [];
for (const f of files) {
  const r = spawnSync(process.execPath, [resolve(dir, f)], { stdio: 'inherit' });
  if (r.status !== 0) failed.push(f);
}

if (failed.length) {
  console.error(`\nFAILED (${failed.length}): ${failed.join(', ')}`);
  process.exit(1);
}
console.log(`\nAll ${files.length} test suites passed.`);
