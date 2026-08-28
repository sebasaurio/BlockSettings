# Tests — BlockSettings

Node-only test suite for the BlockSettings calibrator (`index.html`).
**No npm dependencies for tests, no setup** — just `node tests/X.mjs` or `npm test`.

## How to run

```bash
# All test_*.mjs suites via the unified runner:
npm test

# Or individually:
node tests/validate_patcher.mjs
node tests/test_xml_patcher.mjs
node tests/test_constrainers.mjs
node tests/regression_patched_xml.mjs
node tests/test_core_parity.mjs
```

Every test file is a standalone ES module. Each one calls `process.exit(fail > 0 ? 1 : 0)`,
so they all wire into CI / `npm test` cleanly.

## What each test covers

| File | What it checks |
|---|---|
| `lib_bsg.mjs` | Re-export of the core (`data/bsg-core.mjs`) + Node fixtures (XML paths) + injectable yahoo-cache backend. **Not a test** — it's the shared library the unit tests import. No logic copies. |
| `run_tests.mjs` | Unified runner for `npm test` (runs every `test_*.mjs`). |
| `test_core_parity.mjs` | **Critical parity**: `tools/build-dist.mjs --check` (dist up to date) + runs the generated `data/dist/bsg-core.js` in a vm sandbox vs the ESM sources (~2100 assertions across ranges, patches, SL/TP, helpers, XML patcher, ZIP roundtrip). |
| `validate_patcher.mjs` | Runs the calibrator on 8 representative cases (USDJPY/NZDCAD/6E/EURUSD/BTCUSD/HG/XAUUSD/NFLX), prints per-indicator ranges, and writes `extracted/USDJPY_M15_patched.xml` for inspection. Imports logic from `lib_bsg.mjs` (core). |
| `test_xml_patcher.mjs` | Cross-check: applies 5 representative patches with the regex patcher and verifies each `blockKey / paramKey / min / max / step` lands in the expected state. |
| `test_constrainers.mjs` | Constraint unit tests: power-law saturation at effMult=1.0/3.0, cardinality-based steps, the 7 constrainers (incl. MACD smooth < slow), safety net. |
| `regression_patched_xml.mjs` | **E2E regression**: recomputes the USDJPY M15 day calibration, applies the patches to `extracted/config.xml`, compares byte-for-byte against the committed `extracted/USDJPY_M15_patched.xml`. Fails loudly with a diff if the calibrator output drifts. `--update` regenera el canonical cuando la lógica cambia a propósito. |
| `test_yahoo_sym.mjs` | `toYahooSym()` and `classifySym()` — forwards, indices, crypto, futures (including currency futures 6B/6E/6J/6A/6C), commodities, stocks, and edge cases (lowercase, spaces, dashes, underscores, `/`, unknown tickers). |
| `test_vol_regime.mjs` | `computeVolRegime()` — null on <30 closes, "normal" for constant vol, "high" for increasing, "low" for decreasing (each averaged over 20 seeds for stability). |
| `test_yahoo_cache.mjs` | `getYahooCache/setYahooCache/clearYahooCache` — round-trip, key construction, missing-key, TTL expiry, trim to 50 entries, corrupt-JSON resilience. |
| `test_build_patch_list.mjs` | `buildPatchList()` — shape of every patch, canonical regression: 57 patches / 332 block keys without kit, kit filters, param overrides (CCI #Level#, KC #Period#). |
| `test_resolve_range.mjs` | `resolveRange()` — string paths (incl. unknown → undefined), function specs, object/primitive pass-through, null `r` robustness. |
| `test_constrainers_edge.mjs` | `applyConstrainers()` under stress: effMult=4/10/15, saturación power-law (RSI ≤ 47 en position/W1), cardinalidad de steps (spread/step ≤ 60), W1 vs D1 diferenciados, all asset types at effMult=3.0, safety net behavior on manually-broken inputs. |
| `test_indicators_meta.mjs` | `INDICATORS` and `KITS` integrity: every indicator has label/blocks/kit/params, every block name referenced exists in `extracted/config.xml` (this catches "broken" indicators if SQX renames a block), `KITS[k].indicatorKeys` matches `INDICATORS[i].kit`. |
| `test_sltp_ranges.mjs` | SL/TP reference ranges across instruments/TFs: profiles, pip sizes, ATR real vs estimated, recommendSltpProfile, F5 refinements (session-scaled vol, adaptive ATR periods, regime variants, pip override), F7 R:R selector (TP = SL × rr, defaults per strategy, tightness × TF × strategy scaling). |
| `test_sltp_pip_sizes.mjs` | `PIP_SIZES` + `sltpPipSize()` — pip/tick conventions per symbol (metals, energies, futures, currency futures), overrides, suffix normalization. |
| `test_sltp_analyze.mjs` | F5: `parseSltpBlockValues` (Value-scoped) + `analyzeSltpFromBlocks` on the real config.xml and synthetic patched fixtures — sentinels, unit interpretation (pips/ATR/%), warn flags, R:R. |
| `test_market.mjs` | F6: market analysis (ADX, Bollinger-width percentile, structural swing, ATR vol percentile + change, empirical MFE/MAE excursions) + dynamic SL/TP profiles `adaptive`/`structure` (`buildAdaptiveProfile`, `buildStructureProfile`) and their injection into `computeSltpRanges` (fallbacks, suggestion → tightness ladder, R:R-aware TP with MFE cap). |
| `test_sentinel_fmt.mjs` | `SENTINEL_VALS` contains -1000001..-1000004, `fmtDefVal()` returns "—" for sentinels / null / undefined and passes regular values through. |

## How to add a new test

1. **Pick a unit under test.** Import it from `../data/bsg-core.mjs` (or `./lib_bsg.mjs`
   for fixtures). Never re-implement production logic in tests — the core IS importable.
2. **Create `tests/test_<name>.mjs`.** Use `assert/strict` from `node:assert`. Each test
   should `process.exit(fail > 0 ? 1 : 0)` at the end.
3. **Run the new test standalone** (`node tests/test_<name>.mjs`) and confirm it passes.
4. **Add a row to the table above** so the next reader knows what it does.

## Conventions

- **ES modules only.** All files end in `.mjs` and use `import`/`export`.
- **No test-only npm install.** Tests may use `node:fs`, `node:assert`, `node:url`,
  `node:path`, `node:vm`, and nothing else. If a third party would make a test
  materially better, leave a TODO and write a JS-only approximation.
- **Standalone.** Each file is a runnable entry point. No setup, no fixtures to materialize.
- **Use `assert/strict`** (`import { strict as assert } from 'node:assert'`).
- **Single source of truth.** `lib_bsg.mjs` re-exports the core; if you change
  `data/bsg-core/`, regenerate `data/dist/` (`node tools/build-dist.mjs`) and run
  `test_core_parity.mjs` to prove browser bundle and sources agree.
- **Don't commit `node_modules`** — there shouldn't be one (dev deps only: playwright + esbuild).

## When a test fails

- **Parity test failure** — `data/dist/*.js` is out of date vs `data/bsg-core/`
  (or the dist was edited by hand). Run `node tools/build-dist.mjs` and re-check;
  if a hand edit caused it, revert the dist and edit the source instead.
- **Regression test failure** — the calibrator's output differs from the committed
  canonical. The committed XML is the reference; a diff there means the calibrator
  changed (intentionally or not). Review the diff (`regression_patched_xml.mjs` prints
  the first divergence + a 160-char context window and a list of differing
  block/param triples), confirm the change is intended, then run
  `node tests/regression_patched_xml.mjs --update` to regenerate
  `extracted/USDJPY_M15_patched.xml`.
