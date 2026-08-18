// data/bsg-core/zip.mjs — ZIP helpers (Web Standard CompressionStream).
// Parte del split de bsg-core.mjs (Fase refactor).
// These run identically in browser, Node 18+, and Vercel Edge runtime.

function u16(b, o) { return b[o] | (b[o + 1] << 8); }
function u32(b, o) { return (b[o] | (b[o + 1] << 8) | (b[o + 2] << 16) | (b[o + 3] << 24)) >>> 0; }

async function inflate(comp) {
  const ds = new DecompressionStream('deflate-raw');
  const w = ds.writable.getWriter(); w.write(comp); w.close();
  const ch = []; for await (const c of ds.readable) ch.push(c);
  const tot = ch.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(tot); let off = 0;
  for (const c of ch) { out.set(c, off); off += c.length; }
  return out;
}

async function deflate(raw) {
  const cs = new CompressionStream('deflate-raw');
  const w = cs.writable.getWriter(); w.write(raw); w.close();
  const ch = []; for await (const c of cs.readable) ch.push(c);
  const tot = ch.reduce((a, c) => a + c.length, 0);
  const out = new Uint8Array(tot); let off = 0;
  for (const c of ch) { out.set(c, off); off += c.length; }
  return out;
}

const CRC32 = (() => {
  const t = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) c = c & 1 ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    t[i] = c;
  }
  return (d) => {
    let c = 0xffffffff >>> 0;
    for (const b of d) c = t[(c ^ b) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  };
})();

function le16(v) { return [v & 0xff, (v >> 8) & 0xff]; }
function le32(v) { return [v & 0xff, (v >> 8) & 0xff, (v >> 16) & 0xff, (v >>> 24) & 0xff]; }

// Extract a single entry from a ZIP. Returns { filename, raw }.
// The BlockSettings.zip only contains config.xml, so the first entry is
// always the one we want; if there are more, the caller can match by name.
export async function extractZipEntry(zipBytes) {
  let eocdOff = -1;
  for (let i = zipBytes.length - 22; i >= Math.max(0, zipBytes.length - 65558); i--) {
    if (u32(zipBytes, i) === 0x06054b50) { eocdOff = i; break; }
  }
  if (eocdOff < 0) throw new Error('ZIP inválido: no se encontró EOCD');
  const cdOff = u32(zipBytes, eocdOff + 16);
  if (u32(zipBytes, cdOff) !== 0x02014b50) throw new Error('ZIP central directory inválido');
  const method = u16(zipBytes, cdOff + 10);
  const compSz = u32(zipBytes, cdOff + 20);
  const cdFnLen = u16(zipBytes, cdOff + 28);
  const fn = new TextDecoder().decode(zipBytes.slice(cdOff + 46, cdOff + 46 + cdFnLen));
  const lfhOff = u32(zipBytes, cdOff + 42);
  const lfhFnLen = u16(zipBytes, lfhOff + 26);
  const lfhExLen = u16(zipBytes, lfhOff + 28);
  const dataOff = lfhOff + 30 + lfhFnLen + lfhExLen;
  const comp = zipBytes.slice(dataOff, dataOff + compSz);
  const raw = method === 0 ? comp
            : method === 8 ? await inflate(comp)
            : (() => { throw new Error(`ZIP method ${method} no soportado`); })();
  return { filename: fn, raw };
}

// Build a multi-entry ZIP archive from { filename, rawBytes }[].
// Returns a Uint8Array ready to send as application/zip.
export async function buildZip(entries) {
  const lfhBlocks = [];
  const cdBlocks = [];
  let lfhOffset = 0;

  for (const { filename, rawBytes } of entries) {
    const fnBytes = new TextEncoder().encode(filename);
    const comp = await deflate(rawBytes);
    const crc = CRC32(rawBytes);

    const lfh = [
      0x50,0x4b,0x03,0x04,  // local file header signature
      20, 0,                 // version needed
      0, 0,                  // flags
      8, 0,                  // method: DEFLATE
      0, 0,                  // last mod time
      0, 0,                  // last mod date
      ...le32(crc),
      ...le32(comp.length),
      ...le32(rawBytes.length),
      ...le16(fnBytes.length),
      ...le16(0),            // extra field length
      ...fnBytes,
    ];
    const cd = [
      0x50,0x4b,0x01,0x02,   // central directory signature
      20, 0,                  // version made by
      20, 0,                  // version needed
      0, 0,                   // flags
      8, 0,                   // method: DEFLATE
      0, 0,                   // last mod time
      0, 0,                   // last mod date
      ...le32(crc),
      ...le32(comp.length),
      ...le32(rawBytes.length),
      ...le16(fnBytes.length),
      ...le16(0),            // extra field length
      ...le16(0),            // comment length
      ...le16(0),            // disk number start
      ...le16(0),            // internal file attributes
      ...le32(0),            // external file attributes
      ...le32(lfhOffset),    // relative offset of LFH
      ...fnBytes,
    ];
    lfhBlocks.push({ lfh, comp });
    cdBlocks.push(cd);
    lfhOffset += lfh.length + comp.length;
  }

  const cdStart = lfhOffset;
  const cdSize = cdBlocks.reduce((s, cd) => s + cd.length, 0);
  const eocd = [
    0x50,0x4b,0x05,0x06,    // end of central dir signature
    0, 0, 0, 0,             // disk numbers
    entries.length, 0,      // # entries on this disk
    entries.length, 0,      // total # entries
    ...le32(cdSize),
    ...le32(cdStart),
    ...le16(0),
  ];
  const total = lfhOffset + cdSize + eocd.length;
  const out = new Uint8Array(total);
  let pos = 0;
  for (const { lfh, comp } of lfhBlocks) {
    out.set(lfh, pos); pos += lfh.length;
    out.set(comp, pos); pos += comp.length;
  }
  for (const cd of cdBlocks) {
    out.set(cd, pos); pos += cd.length;
  }
  out.set(eocd, pos);
  return out;
}
