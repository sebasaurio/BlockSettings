#!/usr/bin/env node
// ── BSG-CLI: SQX BlockSettings .sqb file utility ─────────────────────────────
// Single-file CLI, no external deps. Handles .sqb files = ZIP archives
// containing a single `config.xml` (StrategyQuant X AlgoWizard building
// blocks library).
//
// Subcommands:
//   info     <in.sqb>                     — summary of blocks / params / families
//   unpack   <in.sqb> [outDir=./.sqb-out]  — extract config.xml (+ manifest.json)
//   pack     <inDir>  [out.sqb]            — wrap config.xml into a fresh .sqb
//   diff     <a.sqb>  <b.sqb> [--json=P]   — compare two .sqb files
//   validate <in.sqb>                     — verify INDICATORS ∪ BLOCK_CATALOG keys
//
// Reuses extractZipEntry + buildZip from data/bsg-core.mjs.

import { readFile, writeFile, mkdir } from 'node:fs/promises';
import { resolve, basename, join, dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { existsSync } from 'node:fs';

import { extractZipEntry, buildZip } from '../data/bsg-core.mjs';
import { INDICATORS } from '../data/bsg-data.mjs';

// BLOCK_CATALOG is added in Phase B; tolerate absence gracefully.
let BLOCK_CATALOG = {};
try {
  BLOCK_CATALOG = (await import('../data/bsg-data.mjs')).BLOCK_CATALOG || {};
} catch { /* not exported yet — fall back to {} */ }

// ── Pretty helpers ──────────────────────────────────────────────────────────
const C = {
  red: (s) => `\x1b[31m${s}\x1b[0m`,
  green: (s) => `\x1b[32m${s}\x1b[0m`,
  yellow: (s) => `\x1b[33m${s}\x1b[0m`,
  blue: (s) => `\x1b[34m${s}\x1b[0m`,
  cyan: (s) => `\x1b[36m${s}\x1b[0m`,
  bold: (s) => `\x1b[1m${s}\x1b[0m`,
  dim: (s) => `\x1b[2m${s}\x1b[0m`,
};

// ── Config.xml parser ──────────────────────────────────────────────────────
// Returns { version, blocks: [{ key, params: [{key, minValue, maxValue, step, defaultValue}] }] }
function parseConfigXml(xml) {
  const rootMatch = xml.match(/<Blocks\b([^>]*)>/);
  const version = rootMatch
    ? (rootMatch[1].match(/\bversion="([^"]+)"/)?.[1] ?? null)
    : null;

  const blocks = [];
  const blockRe = /<Block\b[^>]*\bkey="([^"]+)"[^>]*>([\s\S]*?)<\/Block>/g;
  const paramRe = /<Param\b([^>]*?)\/?>/g;
  let bm;
  while ((bm = blockRe.exec(xml))) {
    const key = bm[1];
    const body = bm[2];
    const params = [];
    let pm;
    while ((pm = paramRe.exec(body))) {
      const attrs = pm[1];
      const get = (n) => {
        const r = new RegExp(`\\b${n}="([^"]*)"`).exec(attrs);
        return r ? r[1] : null;
      };
      params.push({
        key: get('key'),
        type: get('type'),
        generation: get('generation'),
        defaultValue: get('defaultValue'),
        minValue: get('minValue'),
        maxValue: get('maxValue'),
        step: get('step'),
      });
    }
    blocks.push({ key, params });
  }
  return { version, blocks };
}

// ── Load SQB → parsed config.xml ───────────────────────────────────────────
async function loadSqbAsBlocks(path) {
  const bytes = await readFile(path);
  const { filename, raw } = await extractZipEntry(bytes);
  const xml = new TextDecoder('utf-8').decode(raw);
  return { filename, parsed: parseConfigXml(xml), xmlBytes: raw };
}

// ── Group blocks by family (prefix until first digit/uppercase suffix) ─────
// Strategy: take leading uppercase run as family. "Indicators.ATR" → "Indicators".
// "AWOChangesDown" → "AWO". "Stop/Limit Price Levels.Close" → "Stop/Limit Price Levels".
// "MACDMainCrossAbove" → "MACDMain". "BarHour" → "Bar".
function familyOf(blockKey) {
  // Special multi-word namespaces
  if (blockKey.startsWith('Stop/Limit Price Levels.')) return 'Stop/Limit Price Levels';
  if (blockKey.startsWith('Stop/Limit Price Ranges.')) return 'Stop/Limit Price Ranges';
  if (blockKey.startsWith('Indicators.')) return 'Indicators.' + blockKey.slice('Indicators.'.length);
  if (blockKey.startsWith('Prices.')) return 'Prices.' + blockKey.slice('Prices.'.length);
  if (blockKey.includes('.')) return blockKey.split('.')[0] + '.*';

  // Suffix detection: take run of uppercase letters
  const m = blockKey.match(/^([A-Z]+)/);
  if (m) {
    const prefix = m[1];
    // Special: longer prefix matches better. MACDMain → MACDMain; MACD → MACD.
    // Heuristic: if next char is uppercase too, extend the prefix.
    let end = prefix.length;
    while (end < blockKey.length && /[A-Z]/.test(blockKey[end])) end++;
    return blockKey.slice(0, end);
  }
  return blockKey;
}

// ── Commands ───────────────────────────────────────────────────────────────
const commands = {
  async info(file) {
    if (!file) throw new Error('Falta <in.sqb>');
    const { filename, parsed } = await loadSqbAsBlocks(file);
    const { version, blocks } = parsed;

    // Group by family
    const families = new Map();
    const paramKeys = new Set();
    let totalParams = 0;
    for (const b of blocks) {
      const fam = familyOf(b.key);
      families.set(fam, (families.get(fam) || 0) + 1);
      for (const p of b.params) {
        if (p.key) { paramKeys.add(p.key); totalParams++; }
      }
    }
    const sortedFamilies = [...families.entries()].sort((a, b) => b[1] - a[1]);

    console.log(C.bold('━━━ SQB info ━━━'));
    console.log(`file:        ${file}`);
    console.log(`entry:       ${filename}`);
    console.log(`version:     ${version || C.dim('(unknown)')}`);
    console.log(`blocks:      ${blocks.length}`);
    console.log(`families:    ${families.size}`);
    console.log(`param keys:  ${paramKeys.size} (${totalParams} occurrences total)`);
    console.log();
    console.log(C.bold('Families (top 20):'));
    for (const [fam, count] of sortedFamilies.slice(0, 20)) {
      console.log(`  ${String(count).padStart(4)}  ${fam}`);
    }
    if (sortedFamilies.length > 20) {
      console.log(C.dim(`  ... +${sortedFamilies.length - 20} more`));
    }
    console.log();
    console.log(C.bold('All param keys:'));
    console.log(`  ${[...paramKeys].sort().join(', ')}`);
  },

  async unpack(file, outDir = './.sqb-out') {
    if (!file) throw new Error('Falta <in.sqb>');
    const out = resolve(outDir);
    if (!existsSync(out)) await mkdir(out, { recursive: true });
    const { filename, parsed, xmlBytes } = await loadSqbAsBlocks(file);
    const configPath = join(out, 'config.xml');
    await writeFile(configPath, xmlBytes);
    // Write a manifest.json with parsed structure for quick inspection
    const manifest = {
      extracted_from: file,
      extracted_at: new Date().toISOString(),
      entry: filename,
      version: parsed.version,
      block_count: parsed.blocks.length,
      block_keys: parsed.blocks.map((b) => b.key),
    };
    await writeFile(join(out, 'manifest.json'), JSON.stringify(manifest, null, 2));
    console.log(C.green(`✓ unpacked`) + ` ${file} → ${out}/`);
    console.log(`  config.xml    (${xmlBytes.length} bytes)`);
    console.log(`  manifest.json (${parsed.blocks.length} block keys)`);
  },

  async pack(inDir, outFile) {
    if (!inDir) throw new Error('Falta <inDir>');
    const dir = resolve(inDir);
    const configPath = join(dir, 'config.xml');
    if (!existsSync(configPath)) {
      throw new Error(`No se encontró ${configPath}. pack espera un config.xml dentro de inDir.`);
    }
    const rawBytes = await readFile(configPath);
    const zip = await buildZip([{ filename: 'config.xml', rawBytes }]);
    const target = resolve(outFile || join(dir, basename(dir) + '.sqb'));
    await writeFile(target, zip);
    console.log(C.green(`✓ packed`) + ` ${dir}/ → ${target}`);
    console.log(`  size: ${zip.length} bytes`);
  },

  async diff(a, b, ...rest) {
    if (!a || !b) throw new Error('diff requiere <a.sqb> <b.sqb>');
    const jsonOut = rest.find((r) => r.startsWith('--json='))?.slice('--json='.length);

    const [A, B] = await Promise.all([loadSqbAsBlocks(a), loadSqbAsBlocks(b)]);
    const aKeys = new Map(A.parsed.blocks.map((blk) => [blk.key, blk]));
    const bKeys = new Map(B.parsed.blocks.map((blk) => [blk.key, blk]));

    const onlyA = [...aKeys.keys()].filter((k) => !bKeys.has(k));
    const onlyB = [...bKeys.keys()].filter((k) => !aKeys.has(k));
    const common = [...aKeys.keys()].filter((k) => bKeys.has(k));

    // Compare params within common blocks
    const paramChanges = [];
    for (const k of common) {
      const ap = new Map(aKeys.get(k).params.map((p) => [p.key, p]));
      const bp = new Map(bKeys.get(k).params.map((p) => [p.key, p]));
      for (const pk of ap.keys()) {
        if (!bp.has(pk)) {
          paramChanges.push({ block: k, param: pk, change: 'removed' });
          continue;
        }
        const pa = ap.get(pk), pb = bp.get(pk);
        for (const attr of ['minValue', 'maxValue', 'step', 'defaultValue']) {
          if (pa[attr] !== pb[attr]) {
            paramChanges.push({
              block: k, param: pk, attr,
              from: pa[attr], to: pb[attr],
            });
          }
        }
      }
      for (const pk of bp.keys()) if (!ap.has(pk)) {
        paramChanges.push({ block: k, param: pk, change: 'added' });
      }
    }

    const summary = {
      a: { file: a, version: A.parsed.version, blocks: A.parsed.blocks.length },
      b: { file: b, version: B.parsed.version, blocks: B.parsed.blocks.length },
      blocks_only_in_a: onlyA.sort(),
      blocks_only_in_b: onlyB.sort(),
      param_changes: paramChanges,
    };

    // Console output
    console.log(C.bold('━━━ SQB diff ━━━'));
    console.log(`A: ${a}  (v${A.parsed.version || '?'}, ${A.parsed.blocks.length} blocks)`);
    console.log(`B: ${b}  (v${B.parsed.version || '?'}, ${B.parsed.blocks.length} blocks)`);
    console.log();
    console.log(C.bold('Blocks only in A:'), onlyA.length);
    if (onlyA.length) console.log('  ' + onlyA.slice(0, 10).join('\n  ') + (onlyA.length > 10 ? `\n  ${C.dim(`+${onlyA.length - 10} más`)}` : ''));
    console.log(C.bold('Blocks only in B:'), onlyB.length);
    if (onlyB.length) console.log('  ' + onlyB.slice(0, 10).join('\n  ') + (onlyB.length > 10 ? `\n  ${C.dim(`+${onlyB.length - 10} más`)}` : ''));
    console.log(C.bold('Param changes in common blocks:'), paramChanges.length);
    if (paramChanges.length) {
      const sample = paramChanges.slice(0, 15);
      for (const c of sample) {
        if (c.change) console.log(`  ${c.block}  ${c.param}  ${c.change}`);
        else console.log(`  ${c.block}  ${c.param}  ${c.attr}: ${c.from} → ${c.to}`);
      }
      if (paramChanges.length > 15) console.log(`  ${C.dim(`+${paramChanges.length - 15} más`)}`);
    }

    if (jsonOut) {
      const jsonPath = resolve(jsonOut);
      await writeFile(jsonPath, JSON.stringify(summary, null, 2));
      console.log();
      console.log(C.green(`✓ JSON → ${jsonPath}`));
    }
  },

  async validate(file) {
    if (!file) throw new Error('Falta <in.sqb>');
    const { parsed } = await loadSqbAsBlocks(file);
    const sqbKeys = new Set(parsed.blocks.map((b) => b.key));

    const refs = new Map(); // blockKey → sourceLabel
    for (const [ik, ind] of Object.entries(INDICATORS)) {
      for (const b of ind.blocks || []) refs.set(b, `INDICATORS.${ik}`);
      for (const [, pspec] of Object.entries(ind.params || {})) {
        for (const b of pspec.blocks || []) refs.set(b, `INDICATORS.${ik}.params`);
      }
    }
    for (const [cat, def] of Object.entries(BLOCK_CATALOG)) {
      for (const b of def.blocks || []) refs.set(b, `BLOCK_CATALOG.${cat}`);
    }

    const total = refs.size;
    const present = [...refs.keys()].filter((k) => sqbKeys.has(k));
    const missing = [...refs.keys()].filter((k) => !sqbKeys.has(k));
    const unused = [...sqbKeys].filter((k) => !refs.has(k)); // blocks in SQB we don't recognize

    console.log(C.bold('━━━ SQB validate ━━━'));
    console.log(`file:         ${file}`);
    console.log(`SQB blocks:   ${parsed.blocks.length}`);
    console.log(`refs total:   ${total}  (INDICATORS ∪ BLOCK_CATALOG)`);
    console.log(`present:      ${present.length}  ${C.green(`(${((present.length / total) * 100).toFixed(1)}%)`)}`);
    console.log(`missing:      ${missing.length}  ${missing.length ? C.red('FAIL') : C.green('PASS')}`);
    console.log(`unused SQB:   ${unused.length}  ${C.dim('(blocks SQX que la app no usa)')}`);
    if (missing.length) {
      console.log();
      console.log(C.red('Missing blockKeys:'));
      for (const k of missing) console.log(`  ${k}    (source: ${refs.get(k)})`);
    }
    if (unused.length && unused.length <= 20) {
      console.log();
      console.log(C.dim('Unused SQB blocks (sample):'));
      for (const k of unused.slice(0, 20)) console.log(`  ${k}`);
    }
    if (missing.length) process.exit(1);
  },
};

// ── CLI entry ──────────────────────────────────────────────────────────────
function usage() {
  console.log(`Usage: node tools/sqb.mjs <command> [args]

Commands:
  info     <in.sqb>                        summary of blocks / params / families
  unpack   <in.sqb> [outDir=./.sqb-out]    extract config.xml + manifest.json
  pack     <inDir>  [out.sqb]              wrap config.xml into a fresh .sqb
  diff     <a.sqb>  <b.sqb> [--json=P]     compare two .sqb files
  validate <in.sqb>                       verify INDICATORS ∪ BLOCK_CATALOG keys exist

Examples:
  node tools/sqb.mjs info  ./BlockSettingsBase.sqb
  node tools/sqb.mjs unpack ./base.sqb  ./unpacked
  node tools/sqb.mjs pack   ./unpacked  ./base-roundtrip.sqb
  node tools/sqb.mjs diff   ./base.sqb ./patched.sqb --json=./diff.json
`);
  process.exit(1);
}

const [, , cmd, ...args] = process.argv;
if (!cmd || cmd === '-h' || cmd === '--help') usage();
if (!commands[cmd]) {
  console.error(C.red(`Unknown command: ${cmd}`));
  usage();
}

try {
  await commands[cmd](...args);
} catch (err) {
  console.error(C.red('✗ error: ') + err.message);
  if (process.env.DEBUG) console.error(err.stack);
  process.exit(1);
}
