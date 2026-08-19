// tools/build-api.mjs — Pre-bundlea las Vercel Functions desde src/api/ a api/.
//
// Cada función se empaqueta con esbuild a un único archivo autocontenido (todo
// inline: módulos core, lib, data), con la firma `export default { fetch }`.
// Esto evita el error de Vercel "ERR_MODULE_NOT_FOUND" y el de rutas relativas
// rotas al desplegar módulos compartidos en funciones Node.js sin framework.
//
// Uso:
//   node tools/build-api.mjs
//
// Vercel lo ejecuta vía el "buildCommand" definido en vercel.json.

import { build } from 'esbuild';
import { readdirSync, rmSync, writeFileSync } from 'node:fs';
import { resolve, dirname, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const SRC = resolve(ROOT, 'src', 'api');
const OUT = resolve(ROOT, 'api');

// Barre src/api/ recursivamente y devuelve las rutas a las funciones fuente.
function findEntries(dir) {
  const out = [];
  for (const f of readdirSync(dir, { withFileTypes: true })) {
    const full = resolve(dir, f.name);
    if (f.isDirectory()) out.push(...findEntries(full));
    else if (/\.(js|mjs)$/.test(f.name)) out.push(full);
  }
  return out;
}

// Limpia api/ para que solo contenga los bundles recién generados.
rmSync(OUT, { recursive: true, force: true });

let failed = 0;
for (const entry of findEntries(SRC)) {
  const rel = relative(SRC, entry); // ej: "calibrate.js" | "calibrate/preview.js"
  const outFile = resolve(OUT, rel.replace(/\.mjs$/, '.js'));
  try {
    await build({
      entryPoints: [entry],
      bundle: true,
      outfile: outFile,
      format: 'esm',
      platform: 'node',
      target: 'node18',
      external: [],
      alias: {
        '@core': resolve(ROOT, 'data'),
        '@lib': resolve(ROOT, 'src', 'lib'),
      },
      logLevel: 'warning',
    });
    console.log(`built  api/${rel.replace(/\.mjs$/, '.js')}`);
  } catch (err) {
    failed++;
    console.error(`FAILED ${rel}`);
    console.error(err.message);
  }
}

if (failed > 0) process.exit(1);
console.log('build-api: done');
