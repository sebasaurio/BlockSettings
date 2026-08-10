// ── SQX-MAPPER (ESM mirror) ────────────────────────────────────────────────
// Fuente única de verdad: data/sqx-mapper.js (script clásico compatible con
// navegador + Node). Este archivo solo re-exporta sus funciones para poder
// importarlas con `import` en la suite de tests Node.
//
//   import { parseCsv, mapSymbolToSqx, cleanInstrument, ... } from './sqx-mapper.mjs';

import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const require = createRequire(import.meta.url);
const __dirname = dirname(fileURLToPath(import.meta.url));

const SQX_MAPPER = require(resolve(__dirname, 'sqx-mapper.js'));

export const parseCsv = SQX_MAPPER.parseCsv;
export const cleanInstrument = SQX_MAPPER.cleanInstrument;
export const mapSymbolToSqx = SQX_MAPPER.mapSymbolToSqx;
export const mapDataType = SQX_MAPPER.mapDataType;
export const convertToUSD = SQX_MAPPER.convertToUSD;
export const fmtNum = SQX_MAPPER.fmtNum;
export const fmtJavaDouble = SQX_MAPPER.fmtJavaDouble;
export const buildInstrumentsXml = SQX_MAPPER.buildInstrumentsXml;
export const DATATYPE_XML_INT = SQX_MAPPER.DATATYPE_XML_INT;
export const COMMISSIONS_XML = SQX_MAPPER.COMMISSIONS_XML;
export const SQX_FIELDS = SQX_MAPPER.SQX_FIELDS;
export const DEFAULT_ROLLOUT_HOUR = SQX_MAPPER.DEFAULT_ROLLOUT_HOUR;
export default SQX_MAPPER;
