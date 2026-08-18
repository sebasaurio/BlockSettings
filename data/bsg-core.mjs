// bsg-core.mjs — Shim de compatibilidad del core BSG.
//
// La fuente de verdad vive en data/bsg-core/ (módulos + barrel index.mjs).
// Este archivo solo re-exporta el barrel para no romper imports existentes:
//   • api/calibrate.js + api/calibrate/preview.js
//   • tests/* (Node)
//
// El bundle browser (window.BSG_CORE) se genera en data/dist/bsg-core.js
// con `node tools/build-dist.mjs` — nunca editar el dist a mano.

export * from './bsg-core/index.mjs';
