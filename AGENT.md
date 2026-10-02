# AGENT.md — Fuente Única de Verdad del Proyecto BlockSettings

> **Última actualización:** 2026-08-13  
> **Destinatarios:** Agentes de codificación IA · Desarrolladores Senior  
> **Repositorio:** `github.com/sebasaurio/BlockSettings`

---

## 1. Resumen Ejecutivo del Proyecto

### Propósito Central

**BlockSettings** es una herramienta de calibración automática de bloques del **StrategyQuant X (SQX) AlgoWizard**. Dado un símbolo financiero (ej: `EURUSD`, `NQ100`, `BTCUSD`) y un timeframe (ej: `M15`, `H1`, `D1`), la herramienta:

1. Obtiene datos de mercado reales (OHLCV) vía Yahoo Finance.
2. Calcula el régimen de volatilidad del instrumento (log-returns históricos).
3. Calibra los rangos óptimos (~41 parámetros en ~118 bloques SQX) según volatilidad, timeframe y modo de estrategia.
4. Produce un archivo `.sqb` parcheado (ZIP + XML) listo para importar en StrategyQuant X.

### Propuesta de Valor

Elimina la tarea manual de ajustar cientos de parámetros de bloques del AlgoWizard para cada instrumento/timeframe. Los rangos son adaptativos a la volatilidad real del mercado, produciendo estrategias de trading algorítmico con parámetros relevantes desde el primer backtest. Soporta **83 símbolos preconfigurados** + tickers personalizados.

### Stack Tecnológico

| Capa | Tecnología | Justificación |
|------|-----------|---------------|
| **Frontend** | HTML monolítico + **Vue 3 (CDN, Composition API)** | Zero build step. Deployable como estático. Composables modulares dentro del HTML. |
| **CSS** | Vanilla CSS con custom properties + dark/light theme | Control total, sin framework CSS. Responsive nativo con media queries. |
| **Backend API** | **Vercel Edge Functions** (`runtime: 'edge'`) | Zero cold start, ejecuta en edge workers, usa Web APIs estándar (Fetch API, `Response`). |
| **Datos de mercado** | Yahoo Finance API vía proxy serverless (`/api/yahoo`) | Evita CORS del browser. Proxy con whitelist estricta de dominios Yahoo. |
| **Motor de calibración** | `bsg-core.mjs` — **Pure ESM, cross-runtime** | Ejecuta idénticamente en Node.js, Browser y Vercel Edge usando solo Web Standard APIs. |
| **Compresión ZIP** | Web Standard APIs (`CompressionStream`, `DecompressionStream`) | Sin librerías externas (no JSZip). CRC32 y manipulación binaria implementados nativamente. |
| **Hashing** | `crypto.subtle.digest('SHA-256')` (Web Crypto API) | Verificación de integridad del `.sqb` generado. |
| **Testing** | Node.js `assert` nativo + Playwright (E2E) | Zero dependencias para unit tests. Playwright para validación contra deploy de Vercel. |
| **CLI Tools** | Node.js built-ins (`fs`, `path`, `zlib`) | Manipulación de `.sqb` sin dependencias externas. |
| **Deploy** | Vercel (automático desde Git) | Edge Functions, CDN global, SSL, headers de seguridad y caché. |

> [!IMPORTANT]
> **Filosofía fundamental:** Zero dependencias npm de runtime. El código productivo usa exclusivamente Node.js built-ins y Web Standard APIs. La única dependencia de desarrollo es `@playwright/test`.

---

## 2. Arquitectura del Sistema y Justificación de Decisiones

### 2.1 Diagrama de Arquitectura

```mermaid
flowchart TB
    subgraph BROWSER["🌐 Browser (index.html — Vue 3 Composition API)"]
        direction TB
        UI["UI: Selectores, Tabla de Rangos, Preview XML, Presets"]
        COMPOSABLES["Composables modulares:<br/>useConfig · useCalibration · useAssetData<br/>useHistory · useOverrides · useTable<br/>useDownload · usePresets · usePreview<br/>useSqxSpecs · useUI · useTheme"]
        ESM_IMPORT["Scripts clásicos (zero build runtime):<br/>data/dist/bsg-core.js → window.BSG_CORE<br/>data/dist/sqx-mapper.js → window.SQX_MAPPER"]
    end

    subgraph VERCEL["☁️ Vercel Edge Functions (runtime: 'edge')"]
        API_CONFIG["GET /api/config.js<br/>→ window.__BSG_CONFIG__"]
        API_CALIBRATE["GET|POST /api/calibrate<br/>→ .sqb binario (ZIP)"]
        API_PREVIEW["GET|POST /api/calibrate/preview<br/>→ JSON detallado"]
        YAHOO_PROXY["GET /api/yahoo?url=…<br/>→ Proxy Yahoo Finance"]
    end

    subgraph DATA_LAYER["📦 Capa de Datos (data/)"]
        BSG_DATA_MJS["bsg-data.mjs<br/>(SSOT — catálogo declarativo ESM)"]
        BSG_CORE_DIR["bsg-core/<br/>symbols · ranges · sltp · patch-list ·<br/>xml-patcher · validate · zip · crypto ·<br/>input · sqb · vol-regime + barrel index.mjs"]
        BSG_CORE_SHIM["bsg-core.mjs<br/>(shim: re-export del barrel)"]
        SQX_MAPPER_MJS["sqx-mapper.mjs<br/>(SSOT — ESM puro)"]
        DIST_DIR["dist/<br/>bsg-core.js · sqx-mapper.js<br/>(IIFE GENERADOS por tools/build-dist.mjs)"]
    end

    subgraph EXTERNAL["🌍 Externo"]
        YAHOO["Yahoo Finance API"]
        SQX_APP["StrategyQuant X"]
    end

    UI --> COMPOSABLES
    COMPOSABLES -->|"calibración local (window.BSG_CORE)"| ESM_IMPORT
    COMPOSABLES -->|"fetch API"| API_CALIBRATE
    COMPOSABLES -->|"fetch config"| API_CONFIG
    COMPOSABLES -->|"fetch datos mercado"| YAHOO_PROXY

    ESM_IMPORT --> DIST_DIR
    DIST_DIR -->|"generado por"| BSG_CORE_DIR
    DIST_DIR -->|"generado por"| SQX_MAPPER_MJS

    API_CONFIG -.->|"lee BSG_PROXY_MODE"| ENV["process.env"]
    API_CALIBRATE --> BSG_CORE_SHIM
    API_CALIBRATE --> BSG_DATA_MJS
    API_PREVIEW --> BSG_CORE_SHIM
    API_PREVIEW --> BSG_DATA_MJS
    YAHOO_PROXY -->|"proxy con whitelist"| YAHOO

    API_CALIBRATE -->|"descarga template"| ZIP_TEMPLATE["/BlockSettings.zip"]
    API_CALIBRATE -->|"retorna .sqb"| SQX_APP
    COMPOSABLES -->|"descarga local .sqb"| SQX_APP
```

### 2.2 Flujo de Datos Principal (Pipeline de Calibración)

```mermaid
flowchart LR
    A["Input:<br/>sym + tf + strategy<br/>+ kit + dailyVol"] --> B["toYahooSym()<br/>classifySym()"]
    B --> C["computeVolRegime()<br/>→ low | normal | high"]
    C --> D["computeRanges()<br/>tfMult · volMult<br/>strategyMult → effMult"]
    D --> E["applyDynamicSteps()<br/>→ ajustar steps"]
    E --> F["applyConstrainers()<br/>→ Stoch D≤K,<br/>MACD slow>fast, etc."]
    F --> G["buildPatchList()<br/>→ array de parches<br/>filtrados por kit"]
    G --> H["applyPatchesToXml()<br/>→ reemplazar atributos<br/>en config.xml"]
    H --> I["buildSqb()<br/>→ ZIP binario<br/>+ SHA-256"]
```

### 2.3 Multiplicadores del Motor de Calibración

El motor combina tres multiplicadores para calcular el `effMult` (multiplicador efectivo) que escala todos los rangos:

$$\text{effMult} = \text{tfMult}(m) \times \text{volMult}(\sigma) \times \text{strategyMult}$$

| Multiplicador | Fórmula/Fuente | Propósito |
|-------------|----------------|-----------|
| `tfMult(m)` | $\sqrt{m / 60}$ donde $m$ = minutos del TF | Escalar rangos proporcionalmente al timeframe |
| `volMult(σ)` | Basado en `computeVolRegime()` | Ajustar según volatilidad real del mercado |
| `strategyMult` | Definido en `STRATEGY_MODES` | Agresividad de la estrategia (Scalping → Position) |

### 2.4 Decisiones Arquitectónicas Fundamentales

#### Decisión 1: HTML Monolítico con Composables Vue 3

| Aspecto | Detalle |
|---------|---------|
| **Decisión** | Toda la UI en un solo `index.html` (~182KB). Vue 3 via CDN con **Composition API** y `setup()`. Lógica separada en ~12 funciones Composable (`useConfig`, `useCalibration`, `useAssetData`, etc.) |
| **Problema que resuelve** | Deploy instantáneo como archivo estático. Sin build step. Los Composables proveen separación de responsabilidades sin SFC. |
| **Trade-off** | El archivo es grande. No hay code-splitting ni tree-shaking. La refactorización requiere buscar en un archivo masivo. |
| **Invariante** | NUNCA fragmentar en componentes SFC (`.vue`) sin migrar simultáneamente a un build system (Vite/Webpack). |

#### Decisión 2: Vercel Edge Runtime (no Serverless Node.js)

| Aspecto | Detalle |
|---------|---------|
| **Decisión** | Todos los endpoints API declaran `export const config = { runtime: 'edge' }` |
| **Problema que resuelve** | Zero cold start. Ejecución en edge workers globales. Usa Web Fetch API nativa (`Response`, `Request`, `URL`). |
| **Trade-off** | No soporta APIs de Node.js (sin `fs`, sin `require`). Los módulos deben usar solo Web Standard APIs. |
| **Invariante** | Los handlers en `api/` SOLO pueden usar APIs web estándar. NO usar `fs`, `path`, `Buffer` ni otros built-ins de Node. |

#### Decisión 3: Cross-Runtime Web Standard Pattern

| Aspecto | Detalle |
|---------|---------|
| **Decisión** | `data/bsg-core/*.mjs` usa exclusivamente Web Standard APIs: `CompressionStream`, `DecompressionStream`, `crypto.subtle`, `TextEncoder`, `TextDecoder`, `Response`, `fetch` |
| **Problema que resuelve** | El mismo módulo ejecuta idénticamente en Browser, Node.js y Vercel Edge sin polyfills. |
| **Trade-off** | APIs más verbosas que las de Node.js. Compresión/descompresión ZIP implementada manualmente. |
| **Invariante** | `data/bsg-core/*.mjs` NUNCA debe importar APIs específicas de Node.js (`node:fs`, `node:zlib`, etc.) ni APIs específicas de browser (`document`, `window`). |

#### Decisión 4: Dist Generado (fuente ESM única + IIFE commiteado)

| Aspecto | Detalle |
|---------|---------|
| **Decisión** | Las fuentes ESM (`data/bsg-core/` + `data/bsg-data.mjs`, `data/sqx-mapper.mjs`) son la SSOT. Los bundles browser (`data/dist/bsg-core.js` → `window.BSG_CORE` + `window.BSG_DATA`, `data/dist/sqx-mapper.js` → `window.SQX_MAPPER`) se GENERAN con `node tools/build-dist.mjs` (esbuild, devDependency) y se commitean. |
| **Problema que resuelve** | Elimina el drift por copias manuales (antes: `bsg-data.js`, copias en `index.html`, `lib_bsg.mjs`, etc.). Un cambio en la fuente = un `node tools/build-dist.mjs`. El frontend sigue sin build step de runtime (los dist son scripts clásicos, compatibles con file://). |
| **Trade-off** | `esbuild` como devDependency + un paso de regeneración en dev. |
| **Invariante** | **NUNCA editar `data/dist/*.js` a mano.** `test_core_parity.mjs` falla si el dist commiteado no coincide con la fuente (vía `tools/build-dist.mjs --check`).

> [!CAUTION]
> **Generar dist desactualizado o editar el dist a mano es el error más peligroso posible en este proyecto.** Si se modifica `data/bsg-core/*` sin regenerar `data/dist/bsg-core.js`, la calibración producirá resultados distintos en browser vs API. El test `test_core_parity.mjs` DEBE pasar siempre (verifica dist-vs-fuente con ~2100 assertions).

#### Decisión 5: Data-Driven Calibration

| Aspecto | Detalle |
|---------|---------|
| **Decisión** | La lógica de calibración está dirigida por tablas declarativas (`INDICATORS`, `KITS`, `STRATEGY_MODES`, `BLOCK_CATALOG`). Los rangos se definen como strings de ruta (`'rsi.period'`) o funciones puras (`(r) => ({ min, max, step })`). |
| **Problema que resuelve** | Agregar un indicador = agregar una entrada declarativa. No se escribe nueva lógica de calibración. |
| **Trade-off** | Requiere disciplina para mantener las tablas sincronizadas con SQX real. |
| **Invariante** | Todo nuevo indicador/bloque DEBE definirse en `INDICATORS` con su mapeo `blocks → params → range`. Nunca hardcodear lógica para un indicador específico en `data/bsg-core/`. |

#### Decisión 6: Zero-Dependency Philosophy

| Aspecto | Detalle |
|---------|---------|
| **Decisión** | Cero dependencias npm de runtime. ZIP vía `CompressionStream`/`DecompressionStream` + CRC32 manual. XML vía `DOMParser` (browser) con fallback regex (Node/Edge). |
| **Problema que resuelve** | Supply-chain risk = 0. Reproducibilidad absoluta. Sin `node_modules` bloat en producción. |
| **Trade-off** | Parsing XML con regex en el fallback (frágil si la estructura cambia). Sin framework de testing formal. |
| **Invariante** | NO agregar dependencias npm de runtime. Solo `devDependencies`: `@playwright/test` (E2E) y `esbuild` (generación de `data/dist/`). |

---

## 3. Anatomía del Código y Mapa de Directorios

```
BlockSettings/
├── index.html                    # 🎯 ENTRYPOINT: SPA completa (~182KB)
│                                 #    Vue 3 Composition API + ~12 Composables
│                                 #    Composables: useConfig, useCalibration,
│                                 #    useAssetData, useHistory, useOverrides,
│                                 #    useTable, useUI, useDownload, usePresets,
│                                 #    usePreview, useSqxSpecs, useTheme
│
├── bsg-styles.css                # 🎨 CSS: custom properties, dark/light theme,
│                                 #    responsive, componentes (tablas, badges,
│                                 #    paneles colapsables, toasts)
│
├── BlockSettings.zip             # 📦 Template base .sqb (descargable + template)
├── package.json                  # 📋 Scripts npm (sqb tool). type: "commonjs"
├── vercel.json                   # ☁️  Headers seguridad, caché, rewrites
├── playwright.config.js          # 🧪 Playwright E2E (testDir: ./tests/e2e)
├── .gitignore                    # Ignora node_modules, .vercel, reports
├── .vercelignore                 # Excluye tests/, extracted/, *.md del deploy
│
├── api/                          # ── CAPA API (Vercel Edge Functions) ──
│   ├── config.js                 #   GET /api/config → script JS que setea
│   │                             #   window.__BSG_CONFIG__ (proxyMode)
│   ├── calibrate.js              #   GET|POST /api/calibrate → binario .sqb
│   │                             #   Handler delgado: input → runCalibration →
│   │                             #   assembleSqb → Response(application/zip)
│   │                             #   Headers: x-sqb-sha256, x-sqb-sym, x-sqb-tf
│   ├── yahoo.js                  #   GET /api/yahoo?url=... → Proxy Yahoo Finance
│   │                             #   Whitelist: query1/query2.finance.yahoo.com
│   │                             #   Retorna 403 si host no permitido
│   ├── lib/                      #   Helpers compartidos por los handlers
│   │   ├── http.mjs              #     readParams, corsHeaders, jsonError
│   │   ├── template.mjs          #     loadTemplateSqb (cache por worker)
│   │   └── pipeline.mjs          #     runCalibration, assembleSqb
│   └── calibrate/
│       └── preview.js            #   GET|POST /api/calibrate/preview → JSON
│                                 #   Mismos params que calibrate, retorna:
│                                 #   meta, ranges, patches, patchSummary,
│                                 #   indicators, hints, diagnostics
│                                 #   Compara calibrado vs defaults del template
│
├── data/                         # ── CAPA DE DATOS Y DOMINIO ──
│   ├── bsg-core/                 #   🧠 CORE MODULAR: fuente única de verdad
│   │   ├── index.mjs             #     Barrel: re-exporta todos los submódulos
│   │   │                         #     + constantes de bsg-data.mjs
│   │   ├── symbols.mjs           #     FUTURES_MAP/INDEX_MAP/COMM_MAP,
│   │   │                         #     toYahooSym, classifySym, pipSizeFor
│   │   ├── ranges.mjs            #     computeRanges, tfMult, niceStep,
│   │   │                         #     applyDynamicSteps/applyConstrainers
│   │   │                         #     (PURAS: devuelven copia), normalizeRanges
│   │   ├── sltp.mjs              #     SL/TP: computeSltpRanges (vol por sesión,
│   │   │                         #     periodos adaptativos, variantes régimen),
│   │   │                         #     computeWilderAtr, resampleBars, sltpIntervalFor,
│   │   │                         #     recommendSltpProfile, PIP_SIZES + sltpPipSize,
│   │   │                         #     REF_PRICE, perfiles. F5: parseSltpBlockValues +
│   │   │                         #     analyzeSltpFromBlocks (análisis, NO patchea)
│   │   ├── patch-list.mjs        #     buildPatchList, resolveRange, fmtDefVal
│   │   ├── xml-patcher.mjs       #     applyPatchesToXml (DOM-first, regex
│   │   │                         #     fallback → { xmlString, doc }),
│   │   │                         #     applyPatchesToXmlRegex, parseDefaultParams
│   │   ├── validate.mjs          #     validatePatchedDoc, validatePatchedString
│   │   ├── zip.mjs               #     extractZipEntry, buildZip (Web Standards)
│   │   ├── crypto.mjs            #     sha256Hex (Web Crypto)
│   │   ├── input.mjs             #     parseCalibrateInput, validateCalibrateInput
│   │   ├── vol-regime.mjs        #     computeVolRegime
│   │   ├── validation.mjs        #     computeValidationRanges (IIS & OOS adaptativos),
│   │   │                         #     buildOutOfSampleXml, specs y matrices multi-dimensionales
│   │   └── sqb.mjs               #     buildSqb (ensamblado ZIP final)
│   │
│   ├── bsg-core.mjs              #   🔗 Shim de compat: export * del barrel
│   │
│   ├── bsg-data.mjs              #   📊 SSOT: Definiciones declarativas (ESM)
│   │                             #   SYMBOL_LIST (83 símbolos en 7 categorías),
│   │                             #   TF_OPTIONS, STRATEGY_MODES (4 modos),
│   │                             #   INDICATORS (41+ params, ~118 bloques),
│   │                             #   KITS (trend/reversion/breakout/volatility),
│   │                             #   BLOCK_CATALOG, TYPE_NAMES, IND_NAME
│   │
│   ├── sqx-mapper.mjs            #   🗺️  MT5 → SQX Mapper (fuente ESM)
│   │                             #   parseCsv, cleanInstrument, mapSymbolToSqx,
│   │                             #   mapDataType, convertToUSD, fmtJavaDouble,
│   │                             #   buildInstrumentsXml, DATATYPE_XML_INT,
│   │                             #   COMMISSIONS_XML, SQX_FIELDS
│   │
│   └── dist/                     #   📦 GENERADOS (nunca editar a mano)
│       ├── bsg-core.js           #   IIFE → window.BSG_CORE + window.BSG_DATA
│       └── sqx-mapper.js         #   IIFE → window.SQX_MAPPER
│                                 #   Regenerar: node tools/build-dist.mjs
│
├── extracted/                    # ── ARTEFACTOS XML DE REFERENCIA ──
│   ├── config.xml                #   Template XML base del AlgoWizard (2.2 MB)
│   └── USDJPY_M15_patched.xml   #   Snapshot de regresión (referencia canónica)
│
├── docs/                         # ── DOCUMENTACIÓN TÉCNICA ──
│   ├── INDICATORS.md             #   Catálogo y esquema de la tabla INDICATORS:
│   │                             #   mapa indicador → bloques SQX, rangos (string
│   │                             #   path vs función pura), overrides por subset
│   └── SQX_INSTRUMENT_MAPPING.md #   Documentación del conversor MT5→SQX:
│                                 #   fórmulas de ticksPerPip, pointValueUSD,
│                                 #   conversiones FX, modos de swap (0-9),
│                                 #   generación de Instruments.xml
│
├── tools/                        # ── HERRAMIENTAS CLI ──
│   ├── sqb.mjs                   #   CLI Node.js: info, unpack, pack, diff, validate
│   │                             #   Importa: bsg-core.mjs (extractZipEntry, buildZip)
│   │                             #   Importa: bsg-data.mjs (INDICATORS, BLOCK_CATALOG)
│   │                             #   Salida coloreada ANSI. process.exit(1) si falla.
│   └── build-dist.mjs            #   Genera data/dist/*.js desde las fuentes ESM
│                                 #   (esbuild). --check falla si el dist no está
│                                 #   al día. Es el guard de drift del proyecto.
│
└── tests/                        # ── TESTING ──
    ├── README.md                 #   Guía: ejecución, tabla cobertura, agregar tests
    ├── run_tests.mjs             #   Runner npm test (ejecuta todos los test_*.mjs)
    ├── lib_bsg.mjs               #   Re-export del core (data/bsg-core.mjs) +
    │                             #   fixtures (paths XML) + yahoo-cache backend
    │                             #   inyectable. YA NO hay copias de lógica aquí.
    │
    │   ── Tests Unitarios ──
    ├── test_constrainers.mjs     #   constrainRange(): Stoch D≤K, MACD slow>fast,
    │                             #   Ichimoku, KAMA, BB deviation, PSAR step<max
    ├── test_constrainers_edge.mjs #   Edge cases: effMult = 4, 10, 16. Umbrales 2.49/2.51
    ├── test_resolve_range.mjs    #   resolveRange(): rutas string, funciones, passthrough
    ├── test_sentinel_fmt.mjs     #   sentinelFmt(): valores -1000001..-1000004
    ├── test_vol_regime.mjs       #   computeVolRegime(): <30 cierres→null, regímenes
    ├── test_yahoo_sym.mjs        #   toYahooSym() + classifySym(): forex, futuros,
    │                             #   crypto, commodities, acciones, edge cases
    ├── test_yahoo_cache.mjs      #   getYahooCache, setYahooCache: TTL, límite 50,
    │                             #   tolerancia a JSON corrupto
    ├── test_sqx_mapper.mjs       #   Mapper MT5→SQX exhaustivo (33KB, el test más grande)
    │
    │   ── Tests de Integridad ──
    ├── test_block_catalog.mjs    #   BLOCK_CATALOG: sin IDs duplicados, categorías válidas
    ├── test_indicators_meta.mjs  #   INDICATORS: >500 bloques mapeados existen en config.xml
    ├── test_build_patch_list.mjs #   buildPatchList(): 57 parches, 332 block keys,
    │                             #   filtrado por kits, overrides
    ├── test_patch_targets.mjs    #   XPaths de parches → nodos válidos en template XML
    ├── test_sltp_ranges.mjs      #   Rangos SL/TP: múltiples instrumentos y TFs (12KB)
    ├── test_sltp_pip_sizes.mjs   #   F5: convenciones pip/tick por símbolo + override
    ├── test_sltp_analyze.mjs     #   F5: análisis de block settings SQX (template real + synthetic)
    ├── test_market.mjs           #   F6: análisis de mercado (ADX, BB%, swing, vol%, volΔ, MFE/MAE)
    │                             #   + perfiles dinámicos adaptive/structure inyectados
    │
    │   ── Tests de Integración ──
    ├── test_core_parity.mjs      #   ⚠️ CRÍTICO: ~2100 assertions de paridad
    │                             #   dist generado ↔ fuentes ESM (build-dist --check
    │                             #   + ejecución del dist en vm sandbox)
    ├── test_api_handlers.mjs     #   Edge Functions: /api/calibrate + /api/calibrate/preview
    │                             #   Parsing params, headers, SHA-256 del ZIP
    ├── test_dom_parser_branch.mjs #   Parser DOM/XML: ramas de decisión (17KB)
    ├── test_xml_patcher.mjs      #   patchXml(): reemplazo de atributos, nodos ausentes
    │
    │   ── Tests de Regresión y Validación ──
    ├── validate_patcher.mjs      #   E2E: 8 instrumentos (USDJPY, NZDCAD, 6E, EURUSD,
    │                             #   BTCUSD, HG, XAUUSD, NFLX). Genera snapshot.
    ├── regression_patched_xml.mjs #   Byte-for-byte vs extracted/USDJPY_M15_patched.xml
    ├── repro_download.mjs        #   Reproducción flujo descarga (Node)
    ├── repro_download_browser.mjs #   Reproducción flujo descarga (Browser)
    │
    ├── e2e/                      # ── E2E Playwright ──
    │   └── download.spec.js      #   Mockea Yahoo API, simula UI, descarga .sqb,
    │                             #   valida estructura ZIP
    │   └── _mocks.js             #   Interceptores de red para mocks
    │
    └── scripts/                  # ── Scripts de utilidad ──
        └── smoke_sqx_specs.mjs   #   Smoke test Playwright: sección SQX Specs,
                                  #   CSV, sticky columns, conversión FX
```

### Responsabilidades por Capa

| Capa | Carpeta | Responsabilidad | Qué NO debe hacer |
|------|---------|-----------------|-------------------|
| **Presentación** | `index.html`, `bsg-styles.css` | UI reactiva (Vue 3), estado local (`localStorage`), composables, interacción usuario | NO contener lógica de calibración (consumir `window.BSG_CORE` desde `data/dist/bsg-core.js`) |
| **API Edge** | `api/` | Endpoints HTTP Edge, validación de request, orquestación, proxy Yahoo | NO contener lógica de negocio (va en `api/lib/` y `data/bsg-core/`). NO usar APIs Node.js (`fs`, `require`) |
| **Dominio/Core** | `data/bsg-core/` | Lógica de calibración pura (funciones), ZIP, SHA, cálculos numéricos | NO hacer I/O platform-specific. Solo Web Standard APIs. |
| **Datos** | `data/bsg-data.mjs` | Definiciones declarativas de bloques, indicadores, kits, símbolos | NO contener lógica de procesamiento |
| **Mapeo** | `data/sqx-mapper.mjs` | Conversión MT5 → SQX, especificaciones de instrumentos | NO mezclar con lógica de calibración |
| **Dist** | `data/dist/` | IIFE generados por `tools/build-dist.mjs` para `<script>` clásico | NUNCA editar a mano |
| **Artefactos** | `extracted/` | Template XML base + snapshot de regresión | NO modificar manualmente |
| **Herramientas** | `tools/` | CLI para manipulación de archivos .sqb + generador de dist | Puede usar Node.js APIs (no es edge) |

---

## 4. Convenciones, Invariantes y Reglas Estrictas

### 4.1 Convenciones de Código

#### Naming

| Elemento | Convención | Ejemplo |
|----------|-----------|---------|
| Archivos de datos ESM | `kebab-case.mjs` | `bsg-core.mjs` (shim), `bsg-data.mjs`, `sqx-mapper.mjs` |
| Submódulos del core | `bsg-core/<kebab-case>.mjs` | `ranges.mjs`, `sltp.mjs`, `xml-patcher.mjs` |
| Dist generados (browser) | `dist/<kebab-case>.js` | `dist/bsg-core.js`, `dist/sqx-mapper.js` |
| Archivos de test | `test_snake_case.mjs` | `test_constrainers.mjs` |
| Helpers de test | `lib_snake_case.mjs` | `lib_bsg.mjs` |
| Funciones exportadas | `camelCase` | `computeRanges()`, `toYahooSym()` |
| Constantes/tablas | `UPPER_SNAKE_CASE` | `INDICATORS`, `KITS`, `STRATEGY_MODES` |
| Endpoints API | `kebab-case.js` | `calibrate.js`, `config.js` |
| Composables Vue | `useCamelCase` | `useConfig()`, `useCalibration()` |
| Documentación | `UPPER_SNAKE_CASE.md` | `INDICATORS.md` |
| Claves localStorage | `bsg.<nombre>.v<N>` | `bsg.config.v1`, `bsg.theme.v1` |

#### Estilo de Código

- **JavaScript puro.** Sin TypeScript. Tipos documentados en JSDoc/comentarios.
- **`const` por defecto**, `let` solo cuando la reasignación es necesaria. `var` **prohibido** (en fuentes; el dist generado lo usa internamente).
- **Template literals** para strings dinámicos, comillas simples para strings estáticos.
- **Arrow functions** para callbacks, `function` para funciones nombradas exportadas.
- **Destructuring** para extraer propiedades de objetos y parámetros.
- **ESM puro** en `data/*.mjs` y `tests/*.mjs`. Los únicos scripts clásicos del navegador son `data/dist/*.js` (generados, no editar).

### 4.2 Invariantes del Sistema

> [!WARNING]
> Las siguientes invariantes NUNCA deben violarse. Si una modificación requiere romper una invariante, se debe rediseñar la solución.

1. **Dist generado siempre al día:** Toda modificación a `data/bsg-core/*.mjs`, `data/bsg-data.mjs` o `data/sqx-mapper.mjs` DEBE regenerar `data/dist/*.js` con `node tools/build-dist.mjs` y commitear el resultado. `test_core_parity.mjs` (~2100 assertions) DEBE pasar siempre. NUNCA editar `data/dist/*.js` a mano.

2. **Cross-runtime purity en `data/bsg-core/*.mjs`:** Solo Web Standard APIs. NO `node:fs`, `node:zlib`, `require()`, `document`, `window`. Debe ejecutar idénticamente en Browser, Node.js ≥ 18 y Vercel Edge.

3. **Edge Functions stateless:** Los handlers en `api/` NO deben depender de estado mutable entre invocaciones. Excepción documentada: `_sqbCache` (caché en memoria worker-level para el template ZIP, se regenera por cold start del edge worker).

4. **Funciones puras en el core:** `applyDynamicSteps()`, `applyConstrainers()` y `applyPatchesToXml()` devuelven valores nuevos (o `{ xmlString, doc }`) — NUNCA mutan sus inputs. `normalizeRanges()` es la composición canónica `applyConstrainers(applyDynamicSteps(r))`.

4. **`applyConstrainers()` postcondiciones:** Stochastic %D ≤ %K. MACD slow > fast. Ichimoku: kijun > tenkan. KAMA: slow > fast. BB deviation > 0. PSAR step < max. Estas relaciones NUNCA deben violarse en el output.

5. **Sentinel values sacrosantos:** Los valores `-1000001` a `-1000004` son sentinelas de SQX. `sentinelFmt()` / `fmtDefVal()` NUNCA los modifica. Si un atributo XML tiene un valor sentinel, el patcher lo deja intacto.

6. **Templates XML inmutables:** `patchXml()` / `applyPatchesToXml()` SOLO modifica atributos `minValue`, `maxValue` y `step` de nodos `<Param>` existentes. NUNCA agrega ni elimina nodos XML.

7. **Zero dependencias npm de runtime:** Solo `devDependencies` (Playwright + esbuild). El código productivo usa exclusivamente Web Standard APIs y Node.js built-ins (solo en `tools/`).

8. **Snapshot de regresión canónico:** `extracted/USDJPY_M15_patched.xml` es la referencia byte-for-byte. Si la lógica de calibración cambia, el snapshot DEBE actualizarse explícitamente y la divergencia debe documentarse.

### 4.3 Patrones Aprobados

| Patrón | Dónde se usa | Propósito |
|--------|-------------|-----------|
| **Pure Functional Pipeline** | `computeRanges → normalizeRanges → buildPatchList → applyPatchesToXml → buildSqb` | Transformaciones sin side effects (el core es puro) |
| **Cross-Runtime Web Standards** | `data/bsg-core/*.mjs` | Mismo código en Browser, Node, Edge |
| **Composable pattern (Vue 3)** | `useConfig()`, `useCalibration()`, etc. | Separación de responsabilidades sin build step |
| **Declarative Data-Driven** | `INDICATORS`, `KITS`, `STRATEGY_MODES` | Configuración como datos, no como código |
| **Generated Dist (IIFE)** | `data/dist/bsg-core.js`, `data/dist/sqx-mapper.js` | `window.BSG_CORE` / `window.SQX_MAPPER` para `<script>` clásico; generados por `tools/build-dist.mjs`, nunca editados a mano |
| **Shared Handler Pipeline** | `api/lib/{http,template,pipeline}.mjs` | Helpers HTTP, cache de template y pipeline de calibración compartidos por los handlers |
| **Proxy with Whitelist** | `api/yahoo.js` | Seguridad: solo dominios Yahoo permitidos |
| **Progressive Enhancement** | `index.html` | Calibración local si la API no responde |
| **Adapter** | `data/sqx-mapper.mjs` | Traducción MT5 → SQX con reglas financieras |

### 4.4 Antipatrones Prohibidos

> [!CAUTION]
> Los siguientes antipatrones están **explícitamente prohibidos** en este proyecto.

| Antipatrón | Por qué está prohibido | Qué hacer en su lugar |
|-----------|----------------------|----------------------|
| **Agregar npm dependencies de runtime** | Rompe zero-dependency. Supply-chain risk. | Implementar con Web Standard APIs |
| **Modificar fuentes sin regenerar `data/dist/`** | Divergencia de calibración browser vs API | `node tools/build-dist.mjs` + correr `test_core_parity.mjs` |
| **Lógica de negocio en `api/`** | Acopla al entorno edge, no testeable en aislamiento | Poner lógica en `data/bsg-core/` o `api/lib/` |
| **APIs de Node.js en `data/bsg-core/`** | Rompe cross-runtime | Solo Web Standard APIs |
| **Editar `data/dist/*.js` a mano** | El dist dejaría de representar a la fuente | Editar la fuente y regenerar |
| **APIs de Node.js en `api/*.js`** | Edge runtime no soporta `fs`, `require`, `Buffer` | Solo Web APIs: `Response`, `fetch`, `URL`, `TextDecoder` |
| **Estado mutable global en edge handlers** | Workers se reciclan, estado no persistente | Cada handler self-contained |
| **Manipular XML con regex ad-hoc** | Frágil, propenso a corrupción | Usar `applyPatchesToXml()` |
| **Hardcodear parámetros de un indicador** | Rompe diseño data-driven | Agregar entrada en `INDICATORS` |
| **Agregar/eliminar nodos al XML template** | SQX espera estructura fija | Solo patchear atributos existentes |
| **Tests que llaman a Yahoo Finance live** | No determinísticos, rate limiting | Usar fixtures/mocks |
| **Introducir build step para el frontend** | Rompe deploy como archivo estático | `index.html` autocontenido |
| **Usar JSZip o librerías de compresión** | Zero-dependency. Ya existe implementación nativa. | `CompressionStream`/`DecompressionStream` |

---

## 5. Framework para la Creación e Integración de Nuevas Specs

### 5.1 Plantilla Estándar para Documentar Nuevas Specs

Al recibir una nueva especificación, crear un archivo `SPEC-XXX.md` en la raíz del proyecto:

```markdown
# SPEC-XXX: [Título Descriptivo]

## Metadata
- **Autor:** [nombre o agente]
- **Fecha:** YYYY-MM-DD
- **Prioridad:** Alta | Media | Baja
- **Estado:** Borrador | Aprobado | En progreso | Completado
- **Impacto estimado:** [lista de archivos/módulos afectados]

## Descripción
[Descripción clara del requerimiento o cambio]

## Motivación
[Por qué es necesario. Qué problema del usuario resuelve.]

## Análisis de Impacto

### Archivos modificados
- [ ] `data/bsg-data.mjs` — [descripción del cambio]
- [ ] `data/bsg-core/*.mjs` — [si cambia lógica de calibración]
- [ ] `data/dist/*.js` — [REGENERAR: node tools/build-dist.mjs]
- [ ] `index.html` — [si cambia UI]
- [ ] ...

### Invariantes verificadas
- [ ] Dist al día: `node tools/build-dist.mjs --check` sale 0
- [ ] Cross-runtime: ¿`data/bsg-core/` sigue usando solo Web APIs?
- [ ] Template XML: ¿se mantiene estructura intacta?
- [ ] Sentinel values: ¿se preservan -1000001..-1000004?
- [ ] Constrainers: ¿postcondiciones siguen válidas?

### Tests requeridos
- [ ] Nuevo test: `tests/test_xxx.mjs`
- [ ] Tests de regresión que deben pasar: [lista]

## Diseño Técnico
[Pseudocódigo, interfaces, diagramas, fórmulas]

## Criterios de Aceptación
- [ ] [Criterio 1: condición verificable]
- [ ] [Criterio 2: condición verificable]
- [ ] Todos los tests existentes pasan
- [ ] `test_core_parity.mjs` pasa (~2100 assertions)
- [ ] `regression_patched_xml.mjs` pasa
```

### 5.2 Metodología Paso a Paso para Implementar una Spec

#### Fase 1: Análisis de Impacto

```
┌───────────────────────────────────────────────────────────┐
│ ANTES de escribir una sola línea de código:               │
│                                                           │
│ 1. Leer la Spec completa                                  │
│ 2. Identificar TODOS los archivos afectados               │
│ 3. Verificar que NO viola invariantes (§4.2)              │
│ 4. Verificar que NO usa antipatrones (§4.4)               │
│ 5. Documentar el impacto en SPEC-XXX.md                   │
│ 6. Si viola alguna invariante → REDISEÑAR antes de        │
│    proceder                                               │
└───────────────────────────────────────────────────────────┘
```

**Checklist de análisis:**

- [ ] ¿Requiere modificar `bsg-data`? → Actualizar AMBOS `.mjs` y `.js`
- [ ] ¿Requiere nuevo tipo de parámetro en calibración? → Agregar regla en `bsg-core.mjs`
- [ ] ¿Requiere nuevo instrumento? → Agregar a `SYMBOL_LIST` (ambos formatos) + `sqx-mapper` si aplica
- [ ] ¿Requiere nuevo Composable en el frontend? → Definir `useXxx()` dentro de `index.html`
- [ ] ¿Requiere nuevo endpoint API? → Crear en `api/` con `export const config = { runtime: 'edge' }`
- [ ] ¿Requiere cambios en el XML template? → **ALERTA: revisar invariante #6**
- [ ] ¿Requiere nueva dependencia npm? → **PROHIBIDO (invariante #7)**, buscar alternativa nativa
- [ ] ¿Usa APIs de Node.js en código que corre en edge/browser? → **PROHIBIDO**, usar Web APIs

#### Fase 2: Planificación

1. **Diseño técnico:** Escribir pseudocódigo o interfaces en el SPEC.
2. **Orden de implementación — siempre bottom-up:**
   ```
   Datos (bsg-data) → Core (bsg-core) → API (api/) → Frontend (index.html)
   ```
3. **TDD recomendado:** Escribir el test antes del código cuando sea posible.

#### Fase 3: Ejecución Modular

**Paso 1: Capa de Datos (`data/bsg-data.mjs` + `data/bsg-core/`)**
- Agregar definiciones declarativas (indicadores, bloques, símbolos).
- Modificar solo la fuente ESM. Regenerar el dist: `node tools/build-dist.mjs`.
- Ejecutar `node tests/test_core_parity.mjs` **inmediatamente**.

**Paso 2: Capa de Dominio (`data/bsg-core/*.mjs`)**
- Agregar/modificar funciones de calibración (puras: no mutar inputs).
- **Solo Web Standard APIs.** Sin `require`, sin `fs`, sin `document`.
- Ejecutar tests unitarios del módulo afectado.

**Paso 3: Capa API (`api/`)**
- Modificar handlers Edge existentes o crear nuevos (reusar `api/lib/`).
- `export const config = { runtime: 'edge' }` obligatorio.
- Mantener stateless (excepto caché de template documentado).
- Ejecutar `node tests/test_api_handlers.mjs`.

**Paso 4: Frontend (`index.html`)**
- Modificar composables existentes o crear nuevos (`useXxx()`).
- Respetar el pattern de Composition API con `ref()`, `computed()`, `watch()`.
- Sincronizar estado con `localStorage` usando las claves `bsg.*`.
- Verificar manualmente en browser (dark + light theme).

#### Fase 4: Verificación

```bash
# 1. PARIDAD (OBLIGATORIO después de cualquier cambio en data/)
node tests/test_core_parity.mjs

# 2. Tests del módulo afectado
node tests/test_<modulo_afectado>.mjs

# 3. Tests de regresión
node tests/regression_patched_xml.mjs

# 4. Validación E2E del patcher (8 instrumentos)
node tests/validate_patcher.mjs

# 5. Suite completa
npm test

# 6. E2E contra Vercel (después de deploy)
npx playwright test
```

**Checklist de verificación pre-commit:**

- [ ] `node tools/build-dist.mjs --check` → ✅ (dist al día)
- [ ] `test_core_parity.mjs` → ✅ (~2100 assertions)
- [ ] Tests del módulo modificado → ✅
- [ ] `test_constrainers.mjs` + `test_constrainers_edge.mjs` → ✅
- [ ] `regression_patched_xml.mjs` → ✅
- [ ] `validate_patcher.mjs` → ✅ (8 instrumentos)
- [ ] `test_sqx_mapper.mjs` → ✅ (si se tocó mapper)
- [ ] Documentación actualizada (`docs/`) → ✅ si aplica
- [ ] Sin dependencias nuevas de runtime en `package.json` → ✅

### 5.3 Guías para Tipos Comunes de Specs

#### Agregar un Nuevo Indicador/Bloque

1. Agregar definición en `data/bsg-data.mjs`:
   ```javascript
   // En INDICATORS, agregar:
   nuevoIndicador: {
     label: 'Nombre Legible',
     kit: 'trend',  // o 'reversion', 'breakout', 'volatility'
     blocks: ['Block_NuevoIndicador_Above', 'Block_NuevoIndicador_Below'],
     params: {
       '#Period#': 'period',          // string path → usa rango estándar 'period'
       '#Level#': (r) => ({           // función → rango custom
         min: 10, max: 90, step: r._effMult > 2 ? 5 : 1
       })
     }
   }
   ```
2. Regenerar el dist: `node tools/build-dist.mjs` (actualiza `data/dist/bsg-core.js`).
3. Verificar que `resolveRange()` en `data/bsg-core/patch-list.mjs` cubre los tipos usados.
4. Agregar test en `tests/test_indicators_meta.mjs` o crear `tests/test_nuevo_indicador.mjs`.
5. Actualizar `docs/INDICATORS.md`.
6. Ejecutar suite completa (§5.2 Fase 4).

#### Agregar un Nuevo Instrumento Financiero

1. Agregar en `data/bsg-data.mjs` → `SYMBOL_LIST` (categoría apropiada):
   ```javascript
   { sym: 'NEWSYMBOL', name: 'Nombre Legible', type: 'forex' }
   ```
2. Regenerar el dist: `node tools/build-dist.mjs`.
3. Si es un futuro/commodity/índice con ticker Yahoo diferente, agregar mapping en `data/bsg-core/symbols.mjs`:
   ```javascript
   // En FUTURES_MAP, INDEX_MAP o COMM_MAP según corresponda
   'NEWSYMBOL': 'NW=F'  // ticker Yahoo Finance
   ```
4. Si necesita especificaciones MT5→SQX, agregar en `data/sqx-mapper.mjs` (fuente única) + regenerar dist.
5. Agregar test en `tests/test_yahoo_sym.mjs`.
6. Actualizar `docs/SQX_INSTRUMENT_MAPPING.md`.
7. Ejecutar suite completa.

#### Modificar Lógica de Calibración

1. Modificar funciones en `data/bsg-core/` (mantener pureza: no mutar inputs).
2. **Verificar que sigue siendo cross-runtime** (no importar APIs de Node.js).
3. Regenerar dist: `node tools/build-dist.mjs` + `node tests/test_core_parity.mjs`.
4. Agregar/actualizar test unitario específico.
5. **Ejecutar `regression_patched_xml.mjs`**: si el output cambió, evaluar si el cambio es esperado.
6. Si el cambio es esperado, regenerar snapshot: `node tests/validate_patcher.mjs`.
7. Ejecutar `validate_patcher.mjs` para verificar integridad XML.

#### Agregar un Nuevo Composable Vue

1. Definir la función `useXxx(deps)` dentro del `<script type="module">` de `index.html`.
2. Seguir el patrón de los composables existentes:
   ```javascript
   function useXxx(config, calibration) {
     const myState = Vue.ref(null)
     const myComputed = Vue.computed(() => /* ... */)

     // Persistencia en localStorage (si aplica)
     const STORAGE_KEY = 'bsg.xxx.v1'
     // ...

     return { myState, myComputed, /* métodos */ }
   }
   ```
3. Integrar en la función `setup()` principal:
   ```javascript
   const xxx = useXxx(cfg, cal)
   return { ...xxx, /* otros composables */ }
   ```
4. Agregar markup en el template HTML dentro de `#bsg-app`.
5. Agregar estilos en `bsg-styles.css` siguiendo las custom properties existentes.

---

## 6. Estrategia de Testing y Verificación

### 6.1 Pirámide de Testing

```
                    ╱╲
                   ╱  ╲
                  ╱ E2E╲         Playwright: download.spec.js + smoke_sqx_specs.mjs
                 ╱──────╲        Contra deploy real de Vercel (mocks Yahoo)
                ╱Validación╲     validate_patcher (8 instrumentos) +
               ╱────────────╲    regression_patched_xml (byte-for-byte)
              ╱  Integración  ╲  test_core_parity (~2100 assert), test_api_handlers,
             ╱─────────────────╲ test_dom_parser_branch, test_xml_patcher
            ╱    Unit Tests      ╲  15+ suites: constrainers, vol_regime, yahoo_sym,
           ╱──────────────────────╲ sentinel_fmt, resolve_range, build_patch_list,
          ╱     (Node.js nativo)    ╲ block_catalog, indicators_meta, sltp_ranges,
         ╱____________________________╲ sqx_mapper, yahoo_cache
```

### 6.2 Ejecución de Tests

#### Tests Unitarios e Integración (Node.js nativo, zero dependencies)

```bash
# Test individual
node tests/test_constrainers.mjs

# Test CRÍTICO de paridad (SIEMPRE después de cambios en data/)
node tests/test_core_parity.mjs

# Todos los tests unitarios — PowerShell
Get-ChildItem tests/test_*.mjs | ForEach-Object {
    Write-Host "▶ $($_.Name)" -ForegroundColor Cyan
    node $_.FullName
}

# Suite completa (runner unificado)
npm test

# Todos los tests unitarios — Bash
for f in tests/test_*.mjs; do echo "▶ $f"; node "$f"; done
```

#### Tests de Validación y Regresión

```bash
# Validación E2E del patcher: 8 instrumentos reales
node tests/validate_patcher.mjs

# Regresión byte-for-byte contra snapshot canónico
node tests/regression_patched_xml.mjs
```

#### Tests E2E (Playwright)

```bash
# Instalar browsers (primera vez)
npx playwright install chromium

# Ejecutar E2E contra Vercel
npx playwright test

# E2E con browser visible
npx playwright test --headed

# E2E contra deploy específico
$env:PLAYWRIGHT_BASE_URL="https://..." ; npx playwright test

# Smoke test sección SQX Specs
node tests/scripts/smoke_sqx_specs.mjs
```

#### CLI Tool (`tools/sqb.mjs`)

```bash
npm run sqb:info -- archivo.sqb        # Metadata del SQB
npm run sqb:unpack -- archivo.sqb dir/ # Extraer XML
npm run sqb:pack -- dir/ nuevo.sqb     # Reempaquetar
npm run sqb:diff -- a.sqb b.sqb        # Comparar (--json=out.json)
npm run sqb:validate -- archivo.sqb    # Verificar bloques vs INDICATORS
```

### 6.3 Convenciones de Testing

#### Framework: Node.js Assert Nativo

El proyecto **no usa** Jest, Mocha ni Vitest. Los tests usan `node:assert` directamente, con runners ligeros por archivo y un runner unificado en `tests/run_tests.mjs` (`npm test`). Cada archivo es ejecutable con `node`:

```javascript
// tests/test_ejemplo.mjs
import { strict as assert } from 'node:assert'
import { computeRanges } from '../data/bsg-core.mjs'

let ok = 0, fail = 0

function test(name, fn) {
  try { fn(); ok++; console.log(`  ✓ ${name}`) }
  catch (e) { fail++; console.error(`  ✗ ${name}: ${e.message}`) }
}

test('computeRanges — caso normal', () => {
  const r = computeRanges(60, 'forex_major', 0.007, 1.0)
  assert.ok(r.rsi, 'Debe incluir RSI')
  assert.ok(r.rsi.period.min < r.rsi.period.max)
})

test('computeRanges — effMult escalado', () => {
  const r = computeRanges(240, 'forex_major', 0.015, 2.0)
  assert.ok(r._effMult > 1, 'effMult debe ser > 1 para H4 + estrategia agresiva')
})

process.exit(fail > 0 ? 1 : 0)
```

#### Reglas de Testing

1. **Nombre descriptivo:** `test('módulo — comportamiento — condición', fn)`.
2. **Assertions atómicas:** Un assert principal por test. Tests pequeños y focalizados.
3. **Fixtures inline o desde `lib_bsg.mjs`:** No depender de archivos externos volátiles.
4. **Determinísticos:** Sin fecha/hora actual, sin red, sin estado externo.
5. **Ejecutables independientemente:** Cada `test_*.mjs` corre solo con `node`.
6. **Paridad dist ↔ fuente:** `test_core_parity.mjs` ejecuta `tools/build-dist.mjs --check` y corre el dist en un vm sandbox contra las fuentes ESM. Nunca comparar copias manuales (ya no existen).
7. **Exit code:** `process.exit(fail > 0 ? 1 : 0)` al final de cada archivo.

### 6.4 Cómo Agregar un Nuevo Test

1. Crear `tests/test_<nombre_descriptivo>.mjs`.
2. Importar desde `../data/bsg-core.mjs` o `./lib_bsg.mjs`.
3. Seguir el patrón de runner con `ok`/`fail` counter.
4. Documentar la cobertura en `tests/README.md`.
5. Verificar que pasa: `node tests/test_<nombre>.mjs`.

---

## Apéndice A: Glosario del Dominio

| Término | Definición |
|---------|-----------|
| **SQX** | StrategyQuant X — Plataforma de trading algorítmico. |
| **AlgoWizard** | Módulo de SQX para construir estrategias con bloques visuales. |
| **SQB** | Archivo `.sqb` — contenedor ZIP con `config.xml` de bloques SQX. |
| **Bloque** | Unidad funcional del AlgoWizard (indicador, condición, filtro). |
| **Calibración** | Ajuste de rangos `min`/`max`/`step` de parámetros de bloques según mercado. |
| **effMult** | Multiplicador efectivo = `tfMult × volMult × strategyMult`. Escala todos los rangos. |
| **Régimen de volatilidad** | Clasificación `low` / `normal` / `high` basada en log-returns históricos. |
| **Patch** | Modificación a un atributo XML: `{ indKey, label, blocks, param, range }`. |
| **Constrainer** | Regla que mantiene relaciones lógicas entre parámetros (ej: MACD slow > fast). |
| **Sentinel** | Valores especiales SQX (`-1000001` a `-1000004`) que NO se patchean. |
| **Paridad dist/fuente** | Garantía de que los IIFE generados (`data/dist/*.js`) producen resultados idénticos a las fuentes ESM. |
| **OHLCV** | Open, High, Low, Close, Volume — datos de velas de mercado. |
| **ATR** | Average True Range (Wilder) — indicador de volatilidad. |
| **SL/TP** | Stop Loss / Take Profit — niveles de gestión de riesgo. |
| **Pip** | Unidad mínima de precio (ej: 0.0001 para EUR/USD, 0.01 para USD/JPY). |
| **MT5** | MetaTrader 5 — plataforma de trading. `sqx-mapper` convierte sus specs a SQX. |
| **Kit** | Grupo de indicadores (trend, reversion, breakout, volatility) seleccionable en UI. |

## Apéndice B: Referencia Rápida de Comandos

```bash
# ─── DESARROLLO ───
npx serve BlockSettings/            # Servir localmente
node tools/build-dist.mjs           # Regenerar data/dist/ (tras cambiar fuentes)
node tools/build-dist.mjs --check   # Verificar que el dist está al día

# ─── TESTING ───
node tests/test_core_parity.mjs     # Paridad dist↔fuente (~2100 assertions) — OBLIGATORIO
node tests/test_constrainers.mjs    # Constrainers
node tests/validate_patcher.mjs     # Validación 8 instrumentos
node tests/regression_patched_xml.mjs # Regresión byte-for-byte

# Suite completa
npm test

# E2E
cd BlockSettings && npx playwright test

# ─── CLI TOOL ───
npm run sqb:info -- archivo.sqb
npm run sqb:unpack -- archivo.sqb salida/
npm run sqb:pack -- salida/ nuevo.sqb
npm run sqb:diff -- original.sqb modificado.sqb
npm run sqb:validate -- archivo.sqb

# ─── DEPLOY ───
git push origin main                # Vercel deploy automático
```

## Apéndice C: Persistencia en localStorage

| Clave | Contenido | Composable |
|-------|----------|-----------|
| `bsg.theme.v1` | Preferencia dark/light | `useTheme()` |
| `bsg.config.v1` | Símbolo, timeframe, intervalo | `useConfig()` |
| `bsg.strategy.v1` | Modo de estrategia, kits activos | `useCalibration()` |
| `bsg.customSyms.v1` | Tickers personalizados del usuario | `useConfig()` |
| `bsg.history.v1` | Historial de calibraciones (máx 20) | `useHistory()` |
| `bsg.overrides.v1` | Ediciones manuales de rangos | `useOverrides()` |
| `bsg.presets.v1` | Presets guardados por el usuario | `usePresets()` |

## Apéndice D: Endpoints API

| Endpoint | Método | Input | Output | Propósito |
|----------|--------|-------|--------|-----------|
| `/api/config` | GET | — | `application/javascript` con `window.__BSG_CONFIG__` | Inyectar `proxyMode` (local/external/auto) |
| `/api/calibrate` | GET, POST | `sym`, `tf`, `strategy`, `kit`, `dailyVol` | `application/zip` (.sqb binario) | Calibrar y descargar SQB |
| `/api/calibrate/preview` | GET, POST | mismos params | `application/json` | Inspección sin descarga: meta, ranges, patches, patchSummary, diagnostics |
| `/api/yahoo?url=` | GET | `url` (query param) | Proxied response | Proxy Yahoo Finance (whitelist: `query1/2.finance.yahoo.com`) |
