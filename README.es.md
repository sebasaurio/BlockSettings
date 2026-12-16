# Block Settings Generator

[English](README.md) | **Español**

[![Demo en vivo](https://img.shields.io/badge/Demo-blocksettings.vercel.app-000?style=flat-square&logo=vercel&logoColor=white)](https://blocksettings.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

Herramienta web standalone (una sola página HTML + Vue 3) que calibra los rangos de los bloques de **StrategyQuant X AlgoWizard** (`*.sqb`) según símbolo y timeframe, y genera un `.sqb` parcheado listo para importar en SQX.

También se expone como API HTTP serverless en Vercel, pensada para agentes de IA, CLIs y pipelines que necesitan generar `.sqb` calibrados sin abrir un navegador.

**Demo en vivo**: https://blocksettings.vercel.app

---

## Contenido del repositorio

| Ruta | Propósito |
|---|---|
| `index.html` | Aplicación principal. Abrir directamente en el navegador. |
| `bsg-styles.css` | Estilos de la aplicación. |
| `BlockSettings.zip` | Plantilla de `config.xml` con todos los bloques de SQX. La app lo lee, parchea y reempaqueta. |
| `extracted/config.xml` | XML original extraído del ZIP (referencia, ~21k líneas, 546 bloques). |
| `extracted/USDJPY_M15_patched.xml` | Ejemplo de salida parcheada (USDJPY M15). |
| `data/bsg-core/` + `data/bsg-data.mjs` | Fuente única de la lógica de calibración (módulos ESM) y catálogo de bloques. |
| `data/dist/bsg-core.js` | Bundle de navegador generado desde `data/bsg-core/`. |
| `docs/RANGOS_CALIBRACION.md` | Referencia de fórmulas: power-law, `tfMult`, `volMult`, VWAP, steps y constrainers. |
| `docs/RANGOS_VALIDACION_IIS_OOS.md` | Partición cuantitativa de validación: IIS vs OOS adaptativo por timeframe, activo, dirección y filosofía. |
| `docs/INDICATORS.md` | Schema de la tabla declarativa `INDICATORS` (qué bloque parchea qué parámetro). |
| `docs/SQX_INSTRUMENT_MAPPING.md` | Notas de mapeo de símbolos/instrumentos para SQX. |
| `src/api/` + `src/lib/` | Código fuente de las Vercel Functions (se bundlea en `api/`). |
| `api/` | **Bundles autocontenidos** desplegados como Vercel Functions (generados). |
| `tools/` | Scripts de build (`build-dist.mjs`, `build-api.mjs`, `sqb.mjs`). |
| `tests/` | Suite de tests en Node. |

> 🤖 **Para agentes de IA y mantenedores:** antes de tocar la lógica de calibración, leer `docs/RANGOS_CALIBRACION.md` y `docs/INDICATORS.md`. La lógica vive en **una sola fuente**: `data/bsg-core/` + `data/bsg-data.mjs`. El navegador consume el bundle generado `data/dist/bsg-core.js`; tras cualquier cambio ejecutar `node tools/build-dist.mjs` y validar con `node tests/test_core_parity.mjs`. Si la salida cambia a propósito, regenerar el canonical con `node tests/regression_patched_xml.mjs --update`.

---

## Inicio rápido

1. Abre `index.html` en cualquier navegador moderno (Chrome, Edge, Firefox). No hace falta servidor web; si el navegador bloquea el `fetch('./BlockSettings.zip')` local en `file://`, usa **Cargar BlockSettings.zip manualmente** o sirve la carpeta con cualquier servidor estático.
2. Selecciona **categoría y símbolo** (Forex Majors, Forex Menores, Futuros, Crypto, Índices CFD, Materias Primas, Acciones).
3. Selecciona **timeframe** (M1, M5, M15, M30, H1, H4, D1, W1). `tfMult` escala los periodos base.
4. Selecciona los **datos históricos** (intervalo: 1d / 1wk / 1mo · periodo: 2y / 5y / 10y / max). Por defecto **1d / 5y**; la anualización se ajusta automáticamente (1d ▸ √252, 1wk ▸ √52, 1mo ▸ √12).
5. Selecciona **modo de estrategia** (Scalping / Day / Swing / Position). Cada modo aplica escala power-law a los periodos base (`period = base × effMult^exp`). Ejemplo con USDJPY M15:
   - **Scalping** (0.5×): CCI 6–22, RSI 7–17, MA 5–40
   - **Day** (1.0×): CCI 8–28, RSI 9–21, MA 8–60
   - **Swing** (1.8×): CCI 10–34, RSI 11–25, MA 11–85
   - **Position** (3.0×): CCI 12–41, RSI 13–29, MA 15–116

   El multiplicador efectivo se muestra como `effMult = tfMult × strategyMult`.
6. *(Opcional)* Elige un **kit de indicadores** (Todos / Trend Following / Mean Reversion / Breakout / Volatility) para parchear solo un subconjunto de bloques. Por defecto: Todos.
7. Pulsa **🔍 Calcular Rangos**. La app consulta Yahoo Finance con los parámetros elegidos y ajusta `volMult`.
8. Revisa el **badge de régimen de volatilidad**: por debajo de P25 (baja), P25–P75 (normal) o por encima de P75 (alta).
9. *(Opcional)* Activa **Comparar con default** para ver los valores originales de `BlockSettings.zip` lado a lado con los calibrados; los valores cambiados se resaltan.
10. Revisa la tabla calibrada y pulsa **⬇ Descargar .sqb calibrado**. El archivo se llama `BlockSettings_<SYM>_<TF>_<strategy>[_<kit>].sqb` (ej.: `BlockSettings_USDJPY_M15_swing_reversion.sqb`).
11. **Importa en SQX**: AlgoWizard → *Blocks* → *Import* → selecciona el `.sqb`.

La pestaña **Validación (IIS/OOS)** calcula particiones cuantitativas in-sample/out-of-sample adaptadas a timeframe, tipo de activo, modo de estrategia y dirección, y usa helpers dinámicos de rango de fechas de Parquet para sugerir ventanas realistas. La metodología está en `docs/RANGOS_VALIDACION_IIS_OOS.md`. El botón **Restaurar por defecto** descarga el `BlockSettings.zip` sin modificar.

### Cuándo cambiar el intervalo Yahoo

| Caso | Configuración |
|---|---|
| Calibración estándar para SQX builder | `1d / 5y` (default) |
| Timeframes largos (D1, W1) en índices/commodities | `1wk / 10y` — captura ciclos multi-anuales |
| Crypto reciente (post-2020) | `1d / 2y` — el histórico pre-2020 es irrelevante |
| Análisis ultra-largo plazo (forex majors) | `1mo / max` — décadas de historia, ultra-estable |
| Timeframes M1-M5 intraday | `1d / 5y` — la vol diaria se traduce correctamente |

---

## Símbolos disponibles (83 en total)

| Categoría | # | Tipo | Mapeo Yahoo |
|---|---:|---|---|
| Forex Majors | 7 | `forex_major` | `=X` |
| Forex Menores | 17 | `forex_minor` | `=X` |
| Futuros | 19 | `index` / `commodity` / `forex_minor` | `=F` |
| Crypto | 6 | `crypto` | `-USD` |
| Índices CFD | 11 | `index` | `^TICKER` |
| Materias Primas | 8 | `commodity` | `=F` (futuros) |
| Acciones | 15 | `stock` | ticker sin sufijo |

Novedades: 9 forex menores nuevos (NZDCAD, NZDCHF, NZDJPY, AUDJPY, AUDCHF, CADCHF, EURCAD, EURNZD, GBPCAD); 8 futuros nuevos (6B, 6E, 6J, 6A, 6C — currency futures clasificados como `forex_minor`, más HG, PL, PA como commodities); 4 índices CFD nuevos (AUS200, ESP35, HK50, EUSTX50); 3 materias primas nuevas (XPDUSD, XPTUSD, XCUUSD); 8 acciones nuevas (NFLX, AMD, JPM, V, JNJ, KO, DIS, INTC).

Los currency futures (6B/6E/6J/6A/6C) usan el multiplicador de **forex_minor** (`volMult=1.20`) porque representan pares de divisas en formato de futuros.

---

## Cómo funciona el parcheo

`BlockSettings.zip` contiene un único `config.xml` con todos los bloques del catálogo de SQX. Cada bloque tiene `<Param key="#Period#" .../>` (u otro placeholder como `#Fast#` o `#KPeriod#`) con atributos `minValue`, `maxValue` y `step`.

1. La app descarga `./BlockSettings.zip`.
2. Lo descomprime en memoria con `DecompressionStream` nativo.
3. `computeRanges(...)` calcula los rangos con escala power-law por familia de indicador y redondea al step.
4. `buildPatchList(ranges)` genera la lista de parches (57 reglas que cubren 332 claves de bloque, ~1250 pares `blockKey|paramKey`).
5. `applyPatchesToXml(xml, patches)` localiza cada bloque y parámetro y reemplaza `minValue`/`maxValue`/`step`.
6. La app reempaqueta el ZIP (raw deflate) y lo descarga.

### Rangos de calibración base (ancla day / M15)

| Indicador | Parámetro | Min | Max | Step |
|---|---|---:|---:|---:|
| CCI | Period | 8 | 28 | 1 |
| CCI | Level | -140 | 140 | 5 |
| RSI | Period | 9 | 21 | 1 |
| StochFast | K Period | 5 | 14 | 1 |
| MACD | Fast | 8 | 16 | 1 |
| MACD | Slow | 18 | 32 | 1 |
| MACD | Smooth | 7 | 12 | 1 |
| BollingerBands | Period | 15 | 30 | 1 |
| BollingerBands | Deviation | 0.98 | 2.5 | 0.1 |
| ATR | Period | 10 | 20 | 1 |
| SMA/EMA/TEMA | Period | 8 | 60 | 1 |
| ADX | Period | 10 | 18 | 1 |
| VWAP | VWAP Period | 48 | 192 | 14 |
| AnchoredVWAP | StdDev Mult | 0.8 | 2.5 | 0.25 |
| ParabolicSAR | Step | 0.01 | 0.025 | 0.005 |
| Ichimoku | Tenkan | 6 | 12 | 1 |
| Ichimoku | Kijun | 18 | 34 | 1 |
| Ichimoku | Senkou | 40 | 64 | 2 |
| KAMA | ER Period | 7 | 15 | 1 |
| KAMA | Short | 2 | 4 | 1 |
| KAMA | Long | 22 | 40 | 2 |
| WaveTrend | Channel | 6 | 14 | 1 |
| WaveTrend | Average | 18 | 30 | 2 |
| SchaffTrendCycle | Stoch Period | 8 | 14 | 1 |
| LaguerreRSI | Gamma | 0.1 | 0.9 | 0.05 |

La tabla muestra el ancla **day/M15** para `forex_major`. VWAP depende de la sesión del tipo de activo (1440 min forex/crypto, 390 equities, 1380 commodities); para equities M15 sigue siendo 13–52. Total: **57 parches** sobre **332 claves de bloque**, ~1250 parámetros `blockKey|paramKey` actualizados por descarga.

---

## Multiplicadores

- **tfMult** (por timeframe): M1=0.45, M5=0.72, M15=1.00, M30=1.28, H1=1.65, H4=2.6, D1=3.2, W1=5.0.
- **volMult** (por tipo de activo): `forex_major`=1.0, `forex_minor`=1.2, `index`=1.5, `crypto`=2.2, `commodity`=1.3, `stock`=1.2.
- **Ajuste por volatilidad real** (Yahoo Finance): si la `annualVol` de Yahoo difiere de la `BASE_VOL` esperada, el `volMult` se interpola entre 0.5× y 2.5×.

### Escala power-law por familia

Los periodos ya no escalan linealmente con `effMult`: usan `period = base × effMult^exp` según la familia de indicador, lo que satura el crecimiento en estrategias largas y frena la contracción excesiva en scalping M1. El **ancla day/M15 (`effMult=1) queda idéntica** a los defaults clásicos.

| Exponente | Familias | Efecto en position/W1 |
|---|---|---|
| 0.30 | RSI | 9–21 ▸ 20–47 (antes 108–252) |
| 0.35 | CCI, Stoch K, generic, KAMA ER, WaveTrend channel, STC stoch | 8–28 ▸ 21–72 (antes 96–336) |
| 0.40 | MACD fast/slow, ADX, Ichimoku, STC fast | 8–16 ▸ 24–47 (antes 96–192) |
| 0.45 | ATR, KAMA long, WaveTrend avg, STC slow | 10–20 ▸ 34–68 (antes 120–240) |
| 0.50 | Bollinger period | 15–30 ▸ 58–116 (antes 180–360) |
| 0.60 | MA (SMA/EMA/TEMA + MA Advanced) | 8–60 ▸ 41–305 (antes 96–720) |

Reglas adicionales:
- **VWAP**: el periodo se deriva de la sesión de trading por tipo de activo (equities/índices 390 min, forex/crypto 1440 min, commodities 1380 min) y es independiente del modo de estrategia.
- **Steps dinámicos**: los rangos de periodos enteros ajustan su step para mantener como máximo ~60 valores por parámetro (ej.: swing M15 MA 11–85 pasa de step 1 a step 2). Los parámetros finos (PSAR, BB deviation, Laguerre gamma) conservan su step base.
- **Constrainer MACD**: la señal (`#Smooth#`) nunca supera el mínimo de la EMA lenta (evita smooth 7–12 con slow 10–18 en scalping M1).

---

## Validación y tests

Cero dependencias npm para los tests — solo Node built-ins. Ejecuta la suite completa:

```bash
npm test
```

Suite actual: **75 checks, 0 fallos, 22 suites**, con 8 casos representativos (USDJPY M15, NZDCAD M15, 6E H1, EURUSD H1, BTCUSD H4, HG H4, XAUUSD D1, NFLX D1) en todos los tipos de activo y timeframes (M15 ▸ D1), más parcheo XML, constrainers, mapeo/caché/régimen de Yahoo, patch list, metadatos de indicadores, handlers de API, paridad del core, rangos de validación IIS/OOS y la regresión canónica byte a byte.

Comandos individuales útiles:

```bash
node tests/test_validation_ranges.mjs   # rangos de partición de validación IIS/OOS
node tests/test_core_parity.mjs        # bundle de navegador ≡ fuentes ESM
node tests/test_api_handlers.mjs       # pipeline compartida: parse + validate + build + SHA256
node tests/regression_patched_xml.mjs --update   # regenerar canonical tras cambios intencionales
npm run check:parity                   # verificar que data/dist/bsg-core.js está al día
```

---

## Notas técnicas

- **Sentinelas SQX**: `minValue="-1000003"` / `maxValue="-1000004"` significan "no modificar". El parcheo los reemplaza por valores reales.
- **Shift / Chart / ComputedFrom**: los parámetros estructurales no se parchean.
- **Parámetros de reglas** (`Stop/Limit Price Levels/Ranges.*`): sí se parchean (ej. `Stop/Limit Price Levels.BollingerBands` con su `#Deviation#`).
- **Sin servidor para la UI**: usa `CompressionStream`/`DecompressionStream` nativos; Vue 3 es la única librería externa (vía CDN).
- **Privacidad**: la única llamada externa es a Yahoo Finance (`query1.finance.yahoo.com` / `query2.finance.yahoo.com`).

---

## API HTTP (Vercel Node.js runtime)

La calibración también está disponible como endpoints serverless para agentes de IA, CLIs y pipelines. Aceptan `GET` (query string) o `POST` (JSON) y tienen CORS abierto.

### Arquitectura de build (pre-bundle con esbuild)

Vercel despliega como función todo archivo bajo `api/`, y las funciones Node.js sin framework no empaquetan módulos `.mjs` compartidos. Para evitar `ERR_MODULE_NOT_FOUND` y firmas de handler rotas, cada función se **pre-bundlea a un archivo autocontenido**:

| Ruta | Contenido |
|---|---|
| `src/api/*.js` | Funciones fuente (imports con aliases `@core`/`@lib`) |
| `src/lib/*.mjs` | Helpers compartidos (pipeline, template, http) |
| `api/*.js` | **Bundles generados** que despliega Vercel |
| `tools/build-api.mjs` | Bundlea `src/api/` ▸ `api/` con esbuild |

Para cambiar un endpoint, edita `src/api/*.js`, ejecuta `node tools/build-api.mjs` y commitea los bundles de `api/`. (`src/` y `tools/` quedan excluidos del deploy vía `.vercelignore`.)

### `POST /api/calibrate`

Devuelve el `.sqb` parcheado como `application/zip`. Mismo input que la UI.

```json
{
  "sym":      "USDJPY",
  "tf":       "M15",
  "strategy": "swing",
  "kit":      "reversion",
  "dailyVol": 0.0085
}
```

| Campo | Tipo | Default | Notas |
|---|---|---|---|
| `sym` | string | — | Requerido. Ej.: `EURUSD`, `BTCUSD`, `NQ`, `XAUUSD` |
| `tf` | string | — | Requerido. `M1`, `M5`, `M15`, `M30`, `H1`, `H4`, `D1`, `W1` |
| `strategy` | string | `day` | `scalping`, `day`, `swing`, `position` |
| `kit` | string \| string[] | `all` | Uno o varios de `trend`, `reversion`, `breakout`, `volatility` |
| `dailyVol` | number | — | Volatilidad diaria realizada (opcional; usa `BASE_VOL` si se omite) |
| `interval` | string | — | Solo referencia — el endpoint no llama a Yahoo |
| `period` | string | — | Solo referencia — el endpoint no llama a Yahoo |

Los headers de respuesta incluyen `Content-Type: application/zip`, `Content-Disposition` con el nombre generado y metadatos: `X-SQB-Sha256`, `X-SQB-Sym`, `X-SQB-Tf`, `X-SQB-Strategy`, `X-SQB-Kit`, `X-SQB-Asset-Type`, `X-SQB-Eff-Mult`, `X-SQB-Vol-Mult`, `X-SQB-Tf-Mult`, `X-SQB-Patch-Count` y `X-SQB-Bytes`.

```bash
curl -X POST https://blocksettings.vercel.app/api/calibrate \
  -H 'content-type: application/json' \
  -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion","dailyVol":0.0085}' \
  -o BlockSettings.sqb
```

### `POST /api/calibrate/preview`

Mismo input, devuelve JSON describiendo qué cambiaría sin construir el `.sqb`: `meta` (símbolo, timeframe, multiplicadores, tipo de activo, timeframes recomendados, volatilidad base), `ranges`, `patches` (valores calibrados vs defaults, bloques afectados) y `patchSummary` (total, conteo por indicador, cambiados/sin cambios). Útil para auditar rangos antes de descargar.

```bash
curl -X POST https://blocksettings.vercel.app/api/calibrate/preview \
  -H 'content-type: application/json' \
  -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion"}' | jq .meta
```

### Herramienta CLI

`tools/sqb.mjs` incluye helpers expuestos como scripts npm: `npm run sqb:info`, `sqb:unpack`, `sqb:pack`, `sqb:diff` y `sqb:validate`.

---

## Licencia

[MIT](LICENSE)
