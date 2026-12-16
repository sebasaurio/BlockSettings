# AGENTS.md — Reglas Operativas y Guía de Desarrollo para Agentes de IA

> **Proyecto:** BlockSettings (`github.com/sebasaurio/BlockSettings`)  
> **Destinatarios:** Agentes de codificación IA y desarrolladores de sistemas algorítmicos.  
> **Última actualización:** 2026-10-02  
> **Documentación complementaria:** [`AGENT.md`](AGENT.md) · [`docs/RANGOS_VALIDACION_IIS_OOS.md`](docs/RANGOS_VALIDACION_IIS_OOS.md) · [`.agent/skills/edge-validation-partitioning/SKILL.md`](.agent/skills/edge-validation-partitioning/SKILL.md)

---

## 1. Misión del Repositorio

**BlockSettings** es una suite de calibración de alta precisión para el **AlgoWizard** y **Custom Projects** de **StrategyQuant X (SQX)**. A partir de un activo financiero, temporalidad, dirección y arquetipo de estrategia, calibra matemáticamente los rangos óptimos de los bloques constructores (`.sqb`) y genera las particiones de validación cuantitativa **In-Sample (IIS / ISV)** y **Out-of-Sample (OOS)**.

---

## 2. Las 5 Reglas de Oro (Golden Rules)

Todo agente o colaborador que modifique este repositorio debe obedecer estrictamente las siguientes 5 reglas fundamentales:

### Regla 1: Zero Dependencias de Runtime (Zero Runtime Dependencies)
- El código productivo en `data/bsg-core/`, `data/sqx-mapper.mjs`, `src/` y `api/` usa **exclusivamente** APIs estándar de la Web (`fetch`, `CompressionStream`, `DecompressionStream`, `crypto.subtle`, `Response`, `URL`) y módulos nativos de Node.js (`node:fs`, `node:path`, `node:assert`, `node:zlib`).
- **PROHIBIDO** añadir paquetes npm para runtime (sin `axios`, sin `jszip`, sin `moment`/`date-fns`, sin `lodash`, sin `express`).
- La única dependencia externa permitida en el proyecto está confinada a desarrollo: `@playwright/test` para testing E2E en CI/CD.

### Regla 2: Paridad Obligatoria ESM ↔ Dist (ESM <-> Dist Parity)
- La **Única Fuente de Verdad (SSOT)** del motor algorítmico reside en los módulos ESM puros:
  - `data/bsg-core/*.mjs` y su barrel `data/bsg-core/index.mjs`.
  - `data/sqx-mapper.mjs`.
- La interfaz web clásica (`index.html`) consume bundles IIFE sin build-step en tiempo de ejecución:
  - `data/dist/bsg-core.js` (`window.BSG_CORE`).
  - `data/dist/sqx-mapper.js` (`window.SQX_MAPPER`).
- **Protocolo de Sincronización:** Tras cualquier cambio en `data/bsg-core/` o `data/sqx-mapper.mjs`:
  ```bash
  node tools/build-dist.mjs          # Regenerar bundles IIFE
  node tests/test_core_parity.mjs    # Validar paridad 100% en VM sandbox (>2,100 asserts)
  ```
- **NUNCA** editar directamente archivos dentro de `data/dist/`. Cualquier inconsistencia entre la fuente ESM y el bundle compilado romperá los tests de CI (`tools/build-dist.mjs --check`).

### Regla 3: Sin Fechas Fijas — Detección Dinámica de Metadatos Parquet (Dynamic Parquet Discovery)
- **PROHIBIDO** codificar fechas estáticas arbitrarias de corte (p. ej., `2026.06.25`, `2024.12.31`) para análisis histórico o particiones de datos.
- Las fechas inicial y final deben inferirse dinámicamente mediante inspección binaria de los archivos Parquet reales (`getParquetDateSpanFromBuffer`, `getParquetDateSpan`, `findAvailableParquetDataSpan`) o el catálogo pre-indexado `PARQUET_CATALOG`.
- Cuando se active `useParquetRange: true`, la partición cuantitativa debe abarcar **el 100% del rango disponible** en el Parquet sin recortar ni sesgar la historia temporal disponible.

### Regla 4: Invariante de Frontera SQX (`iis.dateTo = oos.dateFrom - 1 día`)
- StrategyQuant X interpreta los límites de fecha en `<Range>` y `<Setup>` de manera **inclusiva**.
- Si un rango IS finaliza en una fecha y el OOS comienza en esa misma fecha, las velas de ese día son evaluadas simultáneamente en ambas particiones, corrompiendo la pureza del test ciego.
- **Invariante Matemático Estricto:**
  $$\text{iis.dateTo} = \text{oos.dateFrom} - 1\text{ día}$$
- La sintaxis XML producida debe ser sintácticamente impecable:
  ```xml
  <OutOfSample showGraph="true">
    <Range dateFrom="YYYY.MM.DD" dateTo="YYYY.MM.DD" type="isv" />
    <Range dateFrom="YYYY.MM.DD" dateTo="YYYY.MM.DD" />
  </OutOfSample>
  ```
  Y el bloque de setup debe cerrar estrictamente con `</Setup>` (nunca con tags de cierre huérfanos).

### Regla 5: Convenciones de Testing Determinísticas y Atómicas (Testing Conventions)
- Los tests unitarios residen en `tests/test_*.mjs`.
- Deben ser ejecutables de forma totalmente aislada con `node tests/test_<nombre>.mjs`.
- No deben requerir llamadas a red externas ni depender del estado volátil de servicios de terceros (Yahoo Finance, etc.). Usar mocks o fixtures determinísticos.
- Antes de proponer commits o abrir PRs, **siempre** deben superarse los 22 test suites del repositorio:
  ```bash
  npm test
  node tests/test_core_parity.mjs
  ```

---

## 3. Estructura de Directorios y Responsabilidades

```
BlocksSettings/
├── .agent/
│   └── skills/
│       └── edge-validation-partitioning/
│           └── SKILL.md                 # Protocolo cuantitativo para agentes
├── api/                                 # Vercel Serverless Edge Functions
│   ├── calibrate.js                     # Generación y empaquetado .sqb
│   ├── calibrate/preview.js             # Inspección JSON y diagnóstico de rangos
│   └── yahoo.js                         # Proxy seguro para Yahoo Finance
├── data/
│   ├── bsg-core/                        # SSOT: Módulos ESM del motor algorítmico
│   │   ├── validation.mjs               # Partición cuantitativa IIS/OOS y Parquet reader
│   │   ├── symbols.mjs                  # Clasificación de arquetipos y metadatos
│   │   ├── ranges.mjs                   # Calibración de parámetros y multiplicadores
│   │   ├── sltp.mjs                     # Dimensionamiento de Stop Loss y Take Profit
│   │   ├── xml-patcher.mjs              # Inyección y modificación de XML SQX
│   │   ├── zip.mjs                      # Compresión/descompresión binaria nativa
│   │   └── index.mjs                    # Barrel principal de exportación
│   ├── bsg-core.mjs                     # Shim de reexportación del barrel
│   ├── sqx-mapper.mjs                   # Parser y conversor de especificaciones MT5 a SQX
│   └── dist/                            # Bundles IIFE generados para index.html (NO TOCAR MANUALMENTE)
├── docs/                                # Documentación de arquitectura y metodologías
│   └── RANGOS_VALIDACION_IIS_OOS.md     # Racionalidad cuantitativa detallada
├── tests/                               # Suite de testing nativa en Node.js
│   ├── test_core_parity.mjs             # Verificación estricta ESM vs Dist
│   ├── test_validation_ranges.mjs       # Cobertura exhaustiva de particiones IIS/OOS
│   └── ...
├── tools/
│   └── build-dist.mjs                   # Generador determinístico de bundles IIFE
├── index.html                           # SPA monolítica Vue 3 (Composition API vía CDN)
├── bsg-styles.css                       # Variables CSS y maquetación responsive
└── AGENTS.md                            # Este documento normativo
```

---

## 4. Flujo de Trabajo Operativo para Agentes

1. **Recepción de Requerimiento:** Analizar siempre las restricciones en `AGENTS.md` y `AGENT.md`.
2. **Modificación de Código:**
   - Si se ajusta lógica cuantitativa o de rangos, editar `data/bsg-core/validation.mjs` o el módulo correspondiente.
   - Si se ajusta la interfaz de usuario, modificar `index.html` (respetando los composables modulares) o `bsg-styles.css`.
   - Si se ajustan endpoints Vercel, actualizar `api/calibrate.js` o `api/calibrate/preview.js`.
3. **Regeneración de Artefactos Compilados:**
   - Ejecutar `node tools/build-dist.mjs` si se tocaron archivos en `data/bsg-core/` o `data/sqx-mapper.mjs`.
4. **Verificación de Cobertura y Paridad:**
   - Correr `npm test`.
   - Correr `node tests/test_core_parity.mjs`.
   - Si se agregaron funcionalidades, crear o extender los tests correspondientes en `tests/`.
5. **Generación de Commits y Pull Requests:**
   - Commits convencionales claros (`feat:`, `fix:`, `docs:`, `test:`).
   - Crear ramas descriptivas (`feat/...`, `fix/...`).
   - Crear Pull Requests a `main` con descripción detallada de cambios cuantitativos e impacto en SQX.
