# Block Settings Generator — Block Constructor

Herramienta standalone (HTML + Vue 3) que calibra los rangos de los bloques del
**StrategyQuant X AlgoWizard** (`*.sqb`) según el símbolo y timeframe, y produce
un `.sqb` parcheado listo para importarlo en SQX.

## Contenido

| Archivo | Propósito |
|---|---|
| `BlockSettings.html` | Aplicación principal. Doble clic para abrir en el navegador. |
| `BlockSettings.zip`   | Plantilla de `config.xml` con todos los bloques de SQX. El HTML lo lee, parchea y reempaqueta. |
| `extracted/config.xml` | XML original extraído del zip (referencia, 21k líneas, 546 bloques). |
| `extracted/USDJPY_M15_patched.xml` | Ejemplo de salida parcheada (USDJPY M15). |
| `docs/RANGOS_CALIBRACION.md` | Referencia de fórmulas: power-law, tfMult, volMult, VWAP, steps y constrainers. |
| `docs/RANGOS_VALIDACION_IIS_OOS.md` | Partición cuantitativa de validación y testeo: IIS vs OOS adaptativo (TF, activo, dirección, filosofía). |
| `docs/INDICATORS.md` | Schema de la tabla declarativa `INDICATORS` (qué bloque parchea qué parámetro). |
| `api/` | **Bundles autocontenidos** de las Vercel Functions (generados, ver sección "API HTTP"). |
| `src/` | Código fuente de las Vercel Functions (`src/api/` + `src/lib/`, no se despliega). |
| `tools/` | Scripts de build (`build-dist.mjs`, `build-api.mjs`, `sqb.mjs`). |
| `tests/` | Suite Node de tests (ver sección "Validación" abajo). |

> 🤖 **Para IAs (y cualquier mantenedor):** antes de tocar la lógica de
> calibración, leer [`docs/RANGOS_CALIBRACION.md`](docs/RANGOS_CALIBRACION.md)
> (fórmulas de rangos, escalas y cálculos) y [`docs/INDICATORS.md`](docs/INDICATORS.md)
> (catálogo de bloques). La lógica vive en **una sola fuente**: `data/bsg-core/`
> (módulos ESM) + `data/bsg-data.mjs` (catálogo). El browser consume el bundle
> generado `data/dist/bsg-core.js` — tras cualquier cambio ejecutar
> `node tools/build-dist.mjs` y validar con `node tests/test_core_parity.mjs`.
> Si cambia la salida, se regenera el canonical con
> `node tests/regression_patched_xml.mjs --update`.

## Símbolos disponibles (83 en total)

| Categoría | # | Tipo | Mapeo Yahoo |
|---|---:|---|---|
| Forex Majors | 7 | forex_major | `=X` |
| Forex Menores | 17 | forex_minor | `=X` |
| Futuros | 19 | index/commodity/forex_minor | `=F` |
| Crypto | 6 | crypto | `-USD` |
| Índices CFD | 11 | index | `^TICKER` |
| Materias Primas | 8 | commodity | `=F` (futuros) |
| Acciones | 15 | stock | ticker sin sufijo |

**Forex Menores nuevos (9)**: NZDCAD, NZDCHF, NZDJPY, AUDJPY, AUDCHF, CADCHF, EURCAD, EURNZD, GBPCAD.
**Futuros nuevos (8)**: 6B (GBP), 6E (EUR), 6J (JPY), 6A (AUD), 6C (CAD) — currency futures, se clasifican como `forex_minor`; HG (Copper), PL (Platinum), PA (Palladium) — commodities.
**Índices CFD nuevos (4)**: AUS200 (^AXJO), ESP35 (^IBEX), HK50 (^HSI), EUSTX50 (^STOXX50E).
**Materias Primas nuevas (3)**: XPDUSD (Palladium), XPTUSD (Platinum), XCUUSD (Copper).
**Acciones nuevas (8)**: NFLX, AMD, JPM, V, JNJ, KO, DIS, INTC.

Los currency futures (6B/6E/6J/6A/6C) usan el multiplicador de **forex_minor** (volMult=1.20) en vez de index, porque representan pares de divisas en formato futuros.

## Cómo usar

1. **Abre `BlockSettings.html`** en cualquier navegador moderno (Chrome, Edge, Firefox).
   No requiere servidor web — funciona con `file://` directamente.
2. **Selecciona categoría y símbolo** (Forex Majors, Forex Menores, Futuros,
   Crypto, Índices CFD, Materias Primas, Acciones).
3. **Selecciona timeframe** (M1, M5, M15, M30, H1, H4, D1, W1). El multiplicador
   temporal (`tfMult`) escala los periodos base.
4. **Selecciona datos históricos** (Intervalo: 1d / 1wk / 1mo · Periodo: 2y / 5y / 10y / max).
   Por defecto **1d / 5y** — es el estándar académico y se alinea con la frecuencia
   que usa SQX internamente. La anualización se ajusta automáticamente:
   `1d → √252`, `1wk → √52`, `1mo → √12`.
5. **Selecciona modo de estrategia** (Scalping / Day / Swing / Position). Cada modo
   aplica una escala power-law sobre los periodos base (`period = base × effMult^exp`,
   con `exp` por familia de indicador — ver "Multiplicadores" abajo). Ejemplo con USDJPY M15:
   - **Scalping** (0.5×): CCI 6-22, RSI 7-17, MA 5-40
   - **Day** (1.0×): CCI 8-28, RSI 9-21, MA 8-60
   - **Swing** (1.8×): CCI 10-34, RSI 11-25, MA 11-85
   - **Position** (3.0×): CCI 12-41, RSI 13-29, MA 15-116

   El multiplicador efectivo se muestra en las stats: `effMult = tfMult × strategyMult`.
6. **(Opcional) Selecciona un kit de indicadores** (Todos / Trend Following / Mean
   Reversion / Breakout / Volatility). Cada kit filtra los bloques a parchear,
   útil si solo operas con un subconjunto. Por defecto "Todos".
7. **Pulsa "🔍 Calcular Rangos"**. La herramienta consulta Yahoo Finance con los
   parámetros elegidos y ajusta el multiplicador de volatilidad (`volMult`).
8. **Revisa el badge de régimen de volatilidad** en el banner: indica si la vol
   actual está por debajo del P25 (baja), entre P25-P75 (normal), o por encima
   del P75 (alta) del histórico.
9. **(Opcional) Activa "◉ Comparar con default"** en la cabecera de la tabla
   para ver los valores originales del BlockSettings.zip lado a lado con los
   calibrados. Los valores que cambiaron se resaltan en amarillo. Útil para
   auditar exactamente qué se modificó antes de importar en SQX.
5. **Revisa la tabla** con los rangos calibrados por indicador y parámetro.
6. **Pulsa "⬇ Descargar .sqb calibrado"** para obtener el archivo modificado.
   Se descarga como `BlockSettings_<SYM>_<TF>_<strategy>[_<kit>].sqb` (ej: `BlockSettings_USDJPY_M15_swing_reversion.sqb`).
7. **Importa en SQX**: en el AlgoWizard → *Blocks* → *Import* → selecciona el `.sqb`.

### Cuándo cambiar el intervalo Yahoo

| Caso | Configuración |
|---|---|
| Calibración estándar para SQX builder | `1d / 5y` (default) |
| Timeframes largos (D1, W1) en índices/commodities | `1wk / 10y` — captura ciclos multi-anuales |
| Crypto reciente (post-2020) | `1d / 2y` — el histórico pre-2020 es irrelevante |
| Análisis ultra-largo plazo (forex majors) | `1mo / max` — décadas de historia, ultra-estable |
| Timeframes M1-M5 intraday | `1d / 5y` — la vol diaria se traduce correctamente al multiplicador |

> 💡 El botón "⬇ Restaurar por defecto" descarga el `BlockSettings.zip` sin
> modificar, por si quieres volver al estado original.

## Cómo funciona el parcheo

`BlockSettings.zip` contiene un único archivo `config.xml` con todos los bloques
del catálogo de SQX. Cada bloque tiene `<Param key="#Period#" .../>` (u otro
placeholder como `#Fast#`, `#KPeriod#`, etc.) con atributos
`minValue="..."`/`maxValue="..."`/`step="..."`.

El HTML:

1. **Descarga el zip** vía `fetch('./BlockSettings.zip')`.
2. **Lo descomprime en memoria** (raw deflate con `DecompressionStream`).
3. **Calcula rangos** en `computeRanges(tfMins, assetType, dailyVol)` con
   escala power-law por familia (`period = base × effMult^exp`) y redondeo
   a step.
4. **Genera la patch list** en `buildPatchList(ranges)`: 57 reglas que cubren
   332 keys de bloque.
5. **Aplica los parches** con `applyPatchesToXml(xml, patches)`:
   - Regex `<Block key="..." ...>...</Block>` para localizar el bloque.
   - Regex `<Param key="#Period#" .../>` para localizar el param dentro.
   - Reemplaza `minValue`/`maxValue`/`step` con los valores calculados.
6. **Reempaqueta el zip** (raw deflate + LFH + CD + EOCD) y descarga.

## Calibración de indicadores (rangos M15 por defecto)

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

> Nota: la tabla muestra el ancla **day/M15** para forex_major. VWAP depende
> de la sesión del tipo de activo (1440 min forex/crypto, 390 equities,
> 1380 commodities): para equities M15 sigue siendo 13-52.

Total: **57 patches** sobre **332 block keys** — ~1250 params
(`blockKey|paramKey`) actualizados por descarga.

## Multiplicadores

- **tfMult** (por timeframe): M1=0.45, M5=0.72, M15=1.00, M30=1.28, H1=1.65,
  H4=2.6, D1=3.2, W1=5.0.
- **volMult** (por tipo de activo): forex_major=1.0, forex_minor=1.2,
  index=1.5, crypto=2.2, commodity=1.3, stock=1.2.
- **Ajuste por volatilidad real** (Yahoo Finance): si la `annualVol` de Yahoo
  difiere de la `BASE_VOL` esperada, se interpola el `volMult` entre 0.5× y 2.5×.

### Escala power-law por familia (desde feat/refinar-rangos-indicadores)

Los periodos ya NO escalan linealmente con `effMult`: usan
`period = base × effMult^exp` con exponente por familia de indicador. Esto
satura el crecimiento en estrategias largas (position + W1 ya no produce
RSI 108-252 ni CCI 96-336) y frena la contracción en scalping M1 (ya no
produce RSI 2-5). El ancla **day/M15 (`effMult=1`) queda idéntica** a los
defaults clásicos.

| Exponente | Familias | Efecto en position/W1 |
|---|---|---|
| 0.30 | RSI | 9-21 → 20-47 (antes 108-252) |
| 0.35 | CCI, Stoch K, generic, KAMA ER, WaveTrend channel, STC stoch | 8-28 → 21-72 (antes 96-336) |
| 0.40 | MACD fast/slow, ADX, Ichimoku, STC fast | 8-16 → 24-47 (antes 96-192) |
| 0.45 | ATR, KAMA long, WaveTrend avg, STC slow | 10-20 → 34-68 (antes 120-240) |
| 0.50 | Bollinger period | 15-30 → 58-116 (antes 180-360) |
| 0.60 | MA (SMA/EMA/TEMA + MA Advanced) | 8-60 → 41-305 (antes 96-720) |

- **VWAP**: el periodo se deriva de la sesión de trading **por tipo de
  activo** — equities/índices 390 min, forex/crypto 1440 min, commodities
  1380 min — y es independiente del modo de estrategia.
- **Steps por cardinalidad**: cada rango de periodo entero ajusta su step
  para mantener ≤ ~60 valores por parámetro (p.ej. swing M15 MA 11-85 pasa
  de step 1 a step 2). Los parámetros finos (PSAR, BB deviation, Laguerre
  gamma) conservan su step base.
- **Constrainer MACD**: la señal (`#Smooth#`) nunca supera el mínimo de la
  EMA lenta (evita smooth 7-12 con slow 10-18 en scalping M1).

## Validación

La suite completa de tests vive en `tests/`. **Cero dependencias npm** — solo
Node built-ins. Para correr todos:

```bash
for f in tests/*.mjs; do node "$f" || break; done
```

Salida esperada: lista de indicadores con sus rangos parcheados para
**8 casos** — USDJPY M15, NZDCAD M15, 6E H1, EURUSD H1, BTCUSD H4, HG H4,
XAUUSD D1, NFLX D1. Cubre todos los tipos de activo (forex_major, forex_minor,
crypto, commodity, stock) y todos los timeframes (M15 → D1). El caso USDJPY
M15 se guarda además en `extracted/USDJPY_M15_patched.xml` para inspección.

### Tests incluidos

| Archivo | Cubre |
|---|---|
| `tests/validate_patcher.mjs` | Calibrador en 8 casos representativos; genera `extracted/USDJPY_M15_patched.xml`. |
| `tests/test_xml_patcher.mjs` | Cross-check del parcheo XML (5 patches representativos). |
| `tests/test_constrainers.mjs` | Dynamic step y constrainers bajo effMult=1.0/3.0/1.65. |
| `tests/regression_patched_xml.mjs` | **E2E**: recalcula USDJPY M15 y compara byte-a-byte contra el committed. Falla si el calibrador deriva. |
| `tests/test_yahoo_sym.mjs` | `toYahooSym()` y `classifySym()` — todos los tipos de activo + edge cases. |
| `tests/test_vol_regime.mjs` | `computeVolRegime()` — low / normal / high / null. |
| `tests/test_yahoo_cache.mjs` | Cache de Yahoo: round-trip, TTL, trim a 50, JSON corrupto. |
| `tests/test_build_patch_list.mjs` | 57 patches / 332 block keys (regresión canónica), shape, kits. |
| `tests/test_resolve_range.mjs` | String paths, function specs, pass-through, null `r`. |
| `tests/test_constrainers_edge.mjs` | effMult=4/10/16, threshold 2.5, todos los asset types, safety net. |
| `tests/test_indicators_meta.mjs` | Cada indicador referencia bloques que existen en `config.xml` (detecta bloques rotos). |
| `tests/test_sentinel_fmt.mjs` | `SENTINEL_VALS` y `fmtDefVal()`. |

Ver `tests/README.md` para detalle completo.

## Notas técnicas

- **Sentinales SQX**: `minValue="-1000003"` / `maxValue="-1000004"` significan
  "no modificar" en SQX. El parcheo los reemplaza por valores reales.
- **Shift/Chart/ComputedFrom**: no se parchean (params estructurales).
- **Params de reglas (`Stop/Limit Price Levels/Ranges.*`)**: sí se parchean
  (ej. `Stop/Limit Price Levels.BollingerBands` con su `#Deviation#`).
- **Sin servidor**: usa `CompressionStream`/`DecompressionStream` nativos del
  navegador; no necesita librería externa más allá de Vue 3 (vía CDN).
- **Privacidad**: la única llamada externa es a Yahoo Finance (dominio
  `query1.finance.yahoo.com` / `query2.finance.yahoo.com`).

## API HTTP (Vercel Node.js runtime)

Además de la UI, la lógica de calibración está expuesta como endpoints
serverless en Vercel Node.js runtime. Pensados para IAs, CLIs, y pipelines que
necesitan producir `.sqb` sin abrir el navegador.

Los endpoints aceptan `GET` (query string) o `POST` (JSON). CORS abierto
para que cualquier origen pueda llamarlos. Se firman con
`export const config = { runtime: 'nodejs' }` y usan la firma Web
`export default { fetch(request) { ... } }` (devolviendo un `Response`).

### Arquitectura de build (pre-bundle con esbuild)

Vercel despliega como función **todo** archivo bajo `api/`, y las funciones
Node.js sin framework no empaquetan los módulos `.mjs` compartidos
(`data/bsg-core.mjs`, `api/lib/*`). Para evitar el error
`ERR_MODULE_NOT_FOUND` y los handlers que cuelgan (firma `(req, res)` que
ignora el `Response`), cada función se **pre-bundlea a un archivo
autocontenido**:

| Ruta | Contenido |
|---|---|
| `src/api/*.js` | Código fuente de las funciones (imports con aliases `@core`/`@lib`) |
| `src/lib/*.mjs` | Helpers compartidos (pipeline, template, http) |
| `api/*.js` | **Bundles generados** (autocontenidos) que Vercel despliega |
| `tools/build-api.mjs` | Script que bundlea `src/api/` → `api/` con esbuild |

**Para cambiar una función:** editá `src/api/*.js`, corré
`node tools/build-api.mjs` y commiteá los bundles de `api/`. (`src/` y
`tools/` están excluidos del deploy vía `.vercelignore`.)

### `POST /api/calibrate`

Devuelve el `.sqb` parcheado como `application/zip`. Mismo input que la UI.

**Body (JSON):**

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
| `sym` | string | — | requerido. Ej: `EURUSD`, `BTCUSD`, `NQ`, `XAUUSD` |
| `tf` | string | — | requerido. Uno de: `M1`, `M5`, `M15`, `M30`, `H1`, `H4`, `D1`, `W1` |
| `strategy` | string | `day` | Uno de: `scalping`, `day`, `swing`, `position` |
| `kit` | string \| string[] | `all` | Uno o varios de: `trend`, `reversion`, `breakout`, `volatility` |
| `dailyVol` | number | — | Vol diaria realizada (opcional, sin ella usa `BASE_VOL`) |
| `interval` | string | — | Solo referencia — el endpoint NO llama a Yahoo |
| `period` | string | — | Solo referencia — el endpoint NO llama a Yahoo |

**Headers de respuesta:**

| Header | Ejemplo | Significado |
|---|---|---|
| `Content-Type` | `application/zip` | El binario `.sqb` |
| `Content-Disposition` | `attachment; filename="BlockSettings_USDJPY_M15_swing_reversion.sqb"` | Nombre del archivo |
| `X-SQB-Sha256` | `bdac8e33bd35…` | SHA-256 del ZIP en hex |
| `X-SQB-Sym` | `USDJPY` | Símbolo |
| `X-SQB-Tf` | `M15` | Timeframe |
| `X-SQB-Strategy` | `swing` | Modo de estrategia |
| `X-SQB-Kit` | `reversion` o `all` | Kit aplicado |
| `X-SQB-Asset-Type` | `forex_major` | Tipo de activo clasificado |
| `X-SQB-Eff-Mult` | `1.8` | Multiplicador efectivo (`tfMult × strategyMult`) |
| `X-SQB-Vol-Mult` | `1.0` | Multiplicador de volatilidad |
| `X-SQB-Tf-Mult` | `1.0` | Multiplicador de timeframe |
| `X-SQB-Patch-Count` | `17` | Cantidad de patches aplicados |
| `X-SQB-Bytes` | `83586` | Tamaño del ZIP en bytes |

**Ejemplo curl:**

```bash
curl -X POST https://blocksettings.vercel.app/api/calibrate \
  -H 'content-type: application/json' \
  -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion","dailyVol":0.0085}' \
  -o BlockSettings.sqb
```

### `POST /api/calibrate/preview`

Mismo input, devuelve JSON describiendo **qué cambiaría** la calibración
sin construir el `.sqb`. Útil para que una IA audite los rangos antes de
descargar, o para depurar sin generar el binario.

**Ejemplo curl:**

```bash
curl -X POST https://blocksettings.vercel.app/api/calibrate/preview \
  -H 'content-type: application/json' \
  -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion"}' | jq .meta
```

**Respuesta (resumida):**

```json
{
  "meta": {
    "sym": "USDJPY",
    "tf": "M15",
    "tfMins": 15,
    "strategy": "swing",
    "strategyMult": 1.8,
    "kit": ["reversion"],
    "kitLabel": "Mean Reversion",
    "assetType": "forex_major",
    "assetTypeLabel": "Forex Major",
    "recommendedTfs": ["H4","D1"],
    "effMult": 1.8,
    "volMult": 1.0,
    "tfMult": 1.0,
    "baseVol": 0.006,
    "baseVolMult": 1.0,
    "dailyVolUsed": 0
  },
  "ranges": { "cci": { "period": { "min": 14, "max": 50, "step": 1 }, ... }, ... },
  "patches": [
    {
      "indKey": "cci",
      "label": "CCI",
      "param": "#Period#",
      "paramLabel": "Período",
      "blocks": ["CCIChangesDown", ...],
      "calibrated": { "min": 14, "max": 50, "step": 1 },
      "defaults":   { "Indicators.CCI": { "min": "8", "max": "28", "step": "1" }, ... },
      "blocksChanged": ["Indicators.CCI", ...]
    },
    ...
  ],
  "patchSummary": {
    "total": 17,
    "byIndicator": { "cci": 2, "rsi": 1, "stoch": 3, ... },
    "changed": 4,
    "unchanged": 13
  },
  "hints": {
    "nextStep": "No dailyVol provided — using BASE_VOL. Re-call with dailyVol from Yahoo Finance for accurate calibration.",
    "curlExample": "curl -X POST ..."
  }
}
```

### Tests de la API

```bash
node tests/test_core_parity.mjs   # ~2100 assertions: dist generado ≡ fuentes ESM
node tests/test_api_handlers.mjs  # pipeline compartida: parse + validate + build + SHA256
```

El primer test verifica que `data/dist/bsg-core.js` (el bundle que carga el
browser) está al día (`tools/build-dist.mjs --check`) y produce los mismos
rangos que las fuentes ESM que importan los handlers. Si pasa, browser y API
calibran idéntico.

> ⚠️ Si cambiás la lógica de calibración a propósito, regenerá el canonical
> con `node tests/regression_patched_xml.mjs --update` y revisá el diff antes
> de commitear (la regresión es el canario).
