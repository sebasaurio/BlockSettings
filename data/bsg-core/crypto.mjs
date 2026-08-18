// data/bsg-core/crypto.mjs — SHA-256 hex (Web Crypto; browser, Node 18+, Edge).
// Parte del split de bsg-core.mjs (Fase refactor).

export async function sha256Hex(bytes) {
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest))
    .map(b => b.toString(16).padStart(2, '0'))
    .join('');
}
