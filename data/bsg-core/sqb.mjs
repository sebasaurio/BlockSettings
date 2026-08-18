// data/bsg-core/sqb.mjs — Ensamblado de alto nivel del .sqb de salida.
// Parte del split de bsg-core.mjs (Fase refactor).
//
// buildSqb: dado el .sqb original y el XML parcheado, construye un ZIP
// multientry con config.xml + config.original.xml (backup). Devuelve
// { zipBytes, filename, patches, ranges } para que UI y API puedan servir
// el binario y exponer metadatos de preview a la vez.

import { extractZipEntry, buildZip } from './zip.mjs';

export async function buildSqb(originalSqbBytes, patchedXmlText, opts = {}) {
  const { includeOriginalBackup = true, outFilename = null, patches = [], ranges = null } = opts;
  const decoder = new TextDecoder();
  const patchedBytes = new TextEncoder().encode(patchedXmlText);

  // Try to pull the original config.xml out so we can include it as a backup
  // entry. The .sqb files emitted by the app always wrap a single entry,
  // so this is best-effort: if extraction fails we still ship the patched file.
  let backupEntry = null;
  try {
    const original = await extractZipEntry(originalSqbBytes);
    if (decoder.decode(original.raw) !== patchedXmlText) {
      backupEntry = { filename: 'config.original.xml', rawBytes: original.raw };
    }
  } catch (_) { /* non-fatal */ }

  const mainEntry = { filename: 'config.xml', rawBytes: patchedBytes };
  const entries = includeOriginalBackup && backupEntry
    ? [mainEntry, backupEntry]
    : [mainEntry];

  const zipBytes = await buildZip(entries);
  return { zipBytes, filename: outFilename, patches, ranges };
}
