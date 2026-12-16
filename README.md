# Block Settings Generator

**English** | [Español](README.es.md)

[![Live demo](https://img.shields.io/badge/Live%20demo-blocksettings.vercel.app-000?style=flat-square&logo=vercel&logoColor=white)](https://blocksettings.vercel.app)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

A standalone web tool (single HTML page + Vue 3) that calibrates **StrategyQuant X AlgoWizard** block ranges (`*.sqb`) for a given symbol and timeframe, and outputs a patched `.sqb` ready to import into SQX.

It is also exposed as a serverless HTTP API on Vercel, intended for AI agents, CLIs and pipelines that need to generate calibrated `.sqb` files without opening a browser.

**Live demo**: https://blocksettings.vercel.app

---

## Repository contents

| Path | Purpose |
|---|---|
| `index.html` | Main application. Open it directly in a browser. |
| `bsg-styles.css` | Application styles. |
| `BlockSettings.zip` | Template `config.xml` containing all SQX blocks. The app reads, patches and repackages it. |
| `extracted/config.xml` | Original XML extracted from the ZIP (reference, ~21k lines, 546 blocks). |
| `extracted/USDJPY_M15_patched.xml` | Example patched output (USDJPY M15). |
| `data/bsg-core/` + `data/bsg-data.mjs` | Single source of truth for calibration logic (ESM modules) and block catalog. |
| `data/dist/bsg-core.js` | Browser bundle generated from `data/bsg-core/`. |
| `docs/RANGOS_CALIBRACION.md` | Formula reference: power-law, `tfMult`, `volMult`, VWAP, steps and constrainers. |
| `docs/RANGOS_VALIDACION_IIS_OOS.md` | Quantitative validation partitioning: adaptive IIS vs OOS by timeframe, asset, direction and philosophy. |
| `docs/INDICATORS.md` | Schema of the declarative `INDICATORS` table (which block patches which parameter). |
| `docs/SQX_INSTRUMENT_MAPPING.md` | Symbol / instrument mapping notes for SQX. |
| `src/api/` + `src/lib/` | Source for the Vercel Functions (bundled into `api/`). |
| `api/` | **Self-contained bundles** deployed as Vercel Functions (generated). |
| `tools/` | Build scripts (`build-dist.mjs`, `build-api.mjs`, `sqb.mjs`). |
| `tests/` | Node test suite. |

> 🤖 **For AI agents and maintainers:** before changing calibration logic, read `docs/RANGOS_CALIBRACION.md` and `docs/INDICATORS.md`. The logic has **one source**: `data/bsg-core/` + `data/bsg-data.mjs`. The browser uses the generated `data/dist/bsg-core.js`; after any change run `node tools/build-dist.mjs` and validate with `node tests/test_core_parity.mjs`. If the output changes intentionally, regenerate the canonical file with `node tests/regression_patched_xml.mjs --update`.

---

## Quick start

1. Open `index.html` in any modern browser (Chrome, Edge, Firefox). No web server is required; if your browser blocks the local `fetch('./BlockSettings.zip')` on `file://`, use the **Load BlockSettings.zip manually** fallback or serve the folder with any static server.
2. Choose a **category and symbol** (Forex Majors, Forex Minors, Futures, Crypto, CFD Indices, Commodities, Stocks).
3. Choose a **timeframe** (M1, M5, M15, M30, H1, H4, D1, W1). `tfMult` scales the base periods.
4. Choose the **historical data window** (interval: 1d / 1wk / 1mo · period: 2y / 5y / 10y / max). Default is **1d / 5y**; annualization adapts automatically (1d ▸ √252, 1wk ▸ √52, 1mo ▸ √12).
5. Choose a **strategy mode** (Scalping / Day / Swing / Position). Each mode applies a power-law scale to base periods (`period = base × effMult^exp`). For USDJPY M15:
   - **Scalping** (0.5×): CCI 6–22, RSI 7–17, MA 5–40
   - **Day** (1.0×): CCI 8–28, RSI 9–21, MA 8–60
   - **Swing** (1.8×): CCI 10–34, RSI 11–25, MA 11–85
   - **Position** (3.0×): CCI 12–41, RSI 13–29, MA 15–116

   The effective multiplier is shown as `effMult = tfMult × strategyMult`.
6. *(Optional)* Pick an **indicator kit** (All / Trend Following / Mean Reversion / Breakout / Volatility) to patch only a subset of blocks. Default: All.
7. Click **🔍 Calculate Ranges**. The app queries Yahoo Finance for the chosen parameters and adjusts `volMult`.
8. Check the **volatility regime badge**: below P25 (low), P25–P75 (normal) or above P75 (high).
9. *(Optional)* Enable **Compare with default** to see the original `BlockSettings.zip` values side by side with the calibrated ones; changed values are highlighted.
10. Review the calibrated table, then click **⬇ Download calibrated .sqb**. The file is named `BlockSettings_<SYM>_<TF>_<strategy>[_<kit>].sqb` (e.g. `BlockSettings_USDJPY_M15_swing_reversion.sqb`).
11. **Import into SQX**: AlgoWizard → *Blocks* → *Import* → select the `.sqb`.

The **Validation (IIS/OOS)** tab computes quantitative in-sample/out-of-sample partitions adapted to timeframe, asset type, strategy mode and direction, and uses dynamic Parquet date-span helpers to suggest realistic date ranges. See `docs/RANGOS_VALIDACION_IIS_OOS.md` for the methodology. The **Restore defaults** button downloads the unmodified `BlockSettings.zip`.

### When to change the Yahoo interval

| Case | Setting |
|---|---|
| Standard SQX builder calibration | `1d / 5y` (default) |
| Long timeframes (D1, W1) on indices/commodities | `1wk / 10y` — captures multi-year cycles |
| Recent crypto (post-2020) | `1d / 2y` — pre-2020 history is irrelevant |
| Ultra-long-term analysis (forex majors) | `1mo / max` — decades of history, very stable |
| Intraday M1–M5 | `1d / 5y` — daily volatility maps correctly |

---

## Supported symbols (83 total)

| Category | # | Type | Yahoo mapping |
|---|---:|---|---|
| Forex Majors | 7 | `forex_major` | `=X` |
| Forex Minors | 17 | `forex_minor` | `=X` |
| Futures | 19 | `index` / `commodity` / `forex_minor` | `=F` |
| Crypto | 6 | `crypto` | `-USD` |
| CFD Indices | 11 | `index` | `^TICKER` |
| Commodities | 8 | `commodity` | `=F` (futures) |
| Stocks | 15 | `stock` | ticker without suffix |

Highlights: 9 new forex minors (NZDCAD, NZDCHF, NZDJPY, AUDJPY, AUDCHF, CADCHF, EURCAD, EURNZD, GBPCAD); 8 new futures (6B, 6E, 6J, 6A, 6C currency futures classified as `forex_minor`, plus HG, PL, PA commodities); 4 new CFD indices (AUS200, ESP35, HK50, EUSTX50); 3 new commodities (XPDUSD, XPTUSD, XCUUSD); 8 new stocks (NFLX, AMD, JPM, V, JNJ, KO, DIS, INTC).

Currency futures (6B/6E/6J/6A/6C) use the **forex_minor** multiplier (`volMult=1.20`) because they represent currency pairs in futures format.

---

## How patching works

`BlockSettings.zip` contains a single `config.xml` with every block in the SQX catalog. Each block has `<Param key="#Period#" .../>` (or another placeholder such as `#Fast#` or `#KPeriod#`) with `minValue`, `maxValue` and `step` attributes.

1. The app fetches `./BlockSettings.zip`.
2. It decompresses the ZIP in memory using native `DecompressionStream`.
3. `computeRanges(...)` calculates ranges with a power-law scale per indicator family and rounds to the step.
4. `buildPatchList(ranges)` generates the patch list (57 rules covering 332 block keys, ~1250 block-key/param-key pairs).
5. `applyPatchesToXml(xml, patches)` locates each block and parameter and replaces `minValue`/`maxValue`/`step`.
6. The app repackages the ZIP (raw deflate) and downloads it.

### Base calibration ranges (day / M15 anchor)

| Indicator | Parameter | Min | Max | Step |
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

The table is the **day/M15** anchor for `forex_major`. VWAP depends on the asset session (1440 min forex/crypto, 390 equities, 1380 commodities); for M15 equities it stays 13–52. Total: **57 patches** over **332 block keys**, ~1250 `blockKey|paramKey` parameters updated per download.

---

## Multipliers

- **tfMult** (timeframe): M1=0.45, M5=0.72, M15=1.00, M30=1.28, H1=1.65, H4=2.6, D1=3.2, W1=5.0.
- **volMult** (asset type): `forex_major`=1.0, `forex_minor`=1.2, `index`=1.5, `crypto`=2.2, `commodity`=1.3, `stock`=1.2.
- **Real volatility adjustment** (Yahoo Finance): when Yahoo's `annualVol` differs from expected `BASE_VOL`, `volMult` is interpolated between 0.5× and 2.5×.

### Power-law scale by family

Periods no longer scale linearly with `effMult`; they use `period = base × effMult^exp` per indicator family, which saturates growth on long strategies and prevents excessive contraction on M1 scalping. The **day/M15 anchor (`effMult=1) stays identical** to the classic defaults.

| Exponent | Families | Effect at position/W1 |
|---|---|---|
| 0.30 | RSI | 9–21 ▸ 20–47 (was 108–252) |
| 0.35 | CCI, Stoch K, generic, KAMA ER, WaveTrend channel, STC stoch | 8–28 ▸ 21–72 (was 96–336) |
| 0.40 | MACD fast/slow, ADX, Ichimoku, STC fast | 8–16 ▸ 24–47 (was 96–192) |
| 0.45 | ATR, KAMA long, WaveTrend avg, STC slow | 10–20 ▸ 34–68 (was 120–240) |
| 0.50 | Bollinger period | 15–30 ▸ 58–116 (was 180–360) |
| 0.60 | MA (SMA/EMA/TEMA + MA Advanced) | 8–60 ▸ 41–305 (was 96–720) |

Additional rules:
- **VWAP** derives its period from the trading session by asset type (equities/indices 390 min, forex/crypto 1440 min, commodities 1380 min) and does not depend on strategy mode.
- **Dynamic steps**: integer period ranges adjust their step to keep at most ~60 values per parameter (e.g. swing M15 MA 11–85 moves from step 1 to step 2). Fine-grained parameters (PSAR, BB deviation, Laguerre gamma) keep their base step.
- **MACD constrainer**: signal (`#Smooth#`) never exceeds the minimum of the slow EMA (avoids smooth 7–12 with slow 10–18 in M1 scalping).

---

## Validation and tests

Zero npm dependencies for tests — only Node built-ins. Run the full suite:

```bash
npm test
```

Current suite: **75 checks, 0 failures, 22 test suites**, covering 8 representative cases (USDJPY M15, NZDCAD M15, 6E H1, EURUSD H1, BTCUSD H4, HG H4, XAUUSD D1, NFLX D1) across asset types and timeframes (M15 ▸ D1), plus XML patching, constrainers, Yahoo mapping/cache/regime, patch list, indicators metadata, API handlers, core parity, IIS/OOS validation ranges and the byte-for-byte regression canonical.

Useful individual commands:

```bash
node tests/test_validation_ranges.mjs   # IIS/OOS validation partition ranges
node tests/test_core_parity.mjs        # generated browser bundle ≡ ESM sources
node tests/test_api_handlers.mjs       # shared pipeline: parse + validate + build + SHA256
node tests/regression_patched_xml.mjs --update   # regenerate canonical after intentional output changes
npm run check:parity                   # verify data/dist/bsg-core.js is up to date
```

---

## Technical notes

- **SQX sentinels**: `minValue="-1000003"` / `maxValue="-1000004"` mean "do not modify". Patching replaces them with real values.
- **Shift / Chart / ComputedFrom**: structural parameters are not patched.
- **Rule parameters** (`Stop/Limit Price Levels/Ranges.*`): yes, they are patched (e.g. `Stop/Limit Price Levels.BollingerBands` with its `#Deviation#`).
- **No server for the UI**: uses native `CompressionStream`/`DecompressionStream`; Vue 3 is the only external library (via CDN).
- **Privacy**: the only external call is to Yahoo Finance (`query1.finance.yahoo.com` / `query2.finance.yahoo.com`).

---

## HTTP API (Vercel Node.js runtime)

Calibration is also available as serverless endpoints for AI agents, CLIs and pipelines. Endpoints accept `GET` (query string) or `POST` (JSON) and have open CORS.

### Build architecture (esbuild pre-bundle)

Vercel deploys every file under `api/` as a function, and Node.js functions without a framework do not bundle shared `.mjs` modules. To avoid `ERR_MODULE_NOT_FOUND` and broken handler signatures, each function is **pre-bundled into a self-contained file**:

| Path | Contents |
|---|---|
| `src/api/*.js` | Source functions (imports via `@core`/`@lib` aliases) |
| `src/lib/*.mjs` | Shared helpers (pipeline, template, http) |
| `api/*.js` | **Generated bundles** deployed by Vercel |
| `tools/build-api.mjs` | Bundles `src/api/` ▸ `api/` with esbuild |

To change an endpoint, edit `src/api/*.js`, run `node tools/build-api.mjs` and commit the bundles in `api/`. (`src/` and `tools/` are excluded from deploy via `.vercelignore`.)

### `POST /api/calibrate`

Returns the patched `.sqb` as `application/zip`. Same input as the UI.

```json
{
  "sym":      "USDJPY",
  "tf":       "M15",
  "strategy": "swing",
  "kit":      "reversion",
  "dailyVol": 0.0085
}
```

| Field | Type | Default | Notes |
|---|---|---|---|
| `sym` | string | — | Required. E.g. `EURUSD`, `BTCUSD`, `NQ`, `XAUUSD` |
| `tf` | string | — | Required. `M1`, `M5`, `M15`, `M30`, `H1`, `H4`, `D1`, `W1` |
| `strategy` | string | `day` | `scalping`, `day`, `swing`, `position` |
| `kit` | string \| string[] | `all` | One or more of `trend`, `reversion`, `breakout`, `volatility` |
| `dailyVol` | number | — | Realized daily volatility (optional; uses `BASE_VOL` if omitted) |
| `interval` | string | — | Reference only — the endpoint does not call Yahoo |
| `period` | string | — | Reference only — the endpoint does not call Yahoo |

Response headers include `Content-Type: application/zip`, `Content-Disposition` with the generated filename, and metadata: `X-SQB-Sha256`, `X-SQB-Sym`, `X-SQB-Tf`, `X-SQB-Strategy`, `X-SQB-Kit`, `X-SQB-Asset-Type`, `X-SQB-Eff-Mult`, `X-SQB-Vol-Mult`, `X-SQB-Tf-Mult`, `X-SQB-Patch-Count` and `X-SQB-Bytes`.

```bash
curl -X POST https://blocksettings.vercel.app/api/calibrate \
  -H 'content-type: application/json' \
  -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion","dailyVol":0.0085}' \
  -o BlockSettings.sqb
```

### `POST /api/calibrate/preview`

Same input, returns JSON describing what would change without building the `.sqb`: `meta` (symbol, timeframe, multipliers, asset type, recommended timeframes, base volatility), `ranges`, `patches` (calibrated vs default values, affected blocks) and `patchSummary` (total, per-indicator counts, changed/unchanged). Useful for auditing ranges before downloading.

```bash
curl -X POST https://blocksettings.vercel.app/api/calibrate/preview \
  -H 'content-type: application/json' \
  -d '{"sym":"USDJPY","tf":"M15","strategy":"swing","kit":"reversion"}' | jq .meta
```

### CLI tool

`tools/sqb.mjs` ships helpers exposed through npm scripts: `npm run sqb:info`, `sqb:unpack`, `sqb:pack`, `sqb:diff` and `sqb:validate`.

---

## License

[MIT](LICENSE)
