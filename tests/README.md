# Tests — BlockSettings

Node-only test suite for the BlockSettings calibrator (`BlockSettings.html`).
**No npm dependencies, no setup** — just `node tests/X.mjs`.

## How to run

```bash
# All tests, one by one:
for f in tests/*.mjs; do node "$f" || break; done

# Or individually:
node tests/validate_patcher.mjs
node tests/test_xml_patcher.mjs
node tests/test_constrainers.mjs
node tests/regression_patched_xml.mjs
node tests/test_yahoo_sym.mjs
node tests/test_vol_regime.mjs
node tests/test_yahoo_cache.mjs
node tests/test_build_patch_list.mjs
node tests/test_resolve_range.mjs
node tests/test_constrainers_edge.mjs
node tests/test_indicators_meta.mjs
node tests/test_sentinel_fmt.mjs
```

Every test file is a standalone ES module. Each one calls `process.exit(fail > 0 ? 1 : 0)`,
so they all wire into CI / `for f; do ... done` cleanly.

## What each test covers

| File | What it checks |
|---|---|
| `lib_bsg.mjs` | Replicas of in-page BSG logic. **Not a test** — it's the shared library the unit tests import. |
| `validate_patcher.mjs` | Runs the calibrator on 8 representative cases (USDJPY/NZDCAD/6E/EURUSD/BTCUSD/HG/XAUUSD/NFLX), prints per-indicator ranges, and writes `extracted/USDJPY_M15_patched.xml` for inspection. Imports logic from `lib_bsg.mjs` (mirror único). |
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
| `test_sentinel_fmt.mjs` | `SENTINEL_VALS` contains -1000001..-1000004, `fmtDefVal()` returns "—" for sentinels / null / undefined and passes regular values through. |

## How to add a new test

1. **Pick a unit under test.** If the unit lives in `BlockSettings.html` (the production app),
   the production code cannot be imported — HTML is not a module. Re-implement the function
   in `lib_bsg.mjs` and re-export it. Add a comment pointing to the original line number so a
   future maintainer can spot drift.
2. **Create `tests/test_<name>.mjs`.** Use `assert/strict` from `node:assert`. Each test
   should `process.exit(fail > 0 ? 1 : 0)` at the end.
3. **Run the new test standalone** (`node tests/test_<name>.mjs`) and confirm it passes.
4. **Add a row to the table above** so the next reader knows what it does.

## Conventions

- **ES modules only.** All files end in `.mjs` and use `import`/`export`.
- **No npm install.** Tests may use `node:fs`, `node:assert`, `node:url`, `node:path`,
  and nothing else. If a third party would make a test materially better, leave a TODO
  and write a JS-only approximation.
- **Standalone.** Each file is a runnable entry point. No setup, no fixtures to materialize.
- **Use `assert/strict`** (`import { strict as assert } from 'node:assert'`).
- **Replica parity.** `lib_bsg.mjs` is a copy of the production JS. When you change
  `BlockSettings.html`, update `lib_bsg.mjs` too. `test_indicators_meta.mjs` will catch
  most drift (because it cross-checks the table against the real `config.xml`); other
  changes will surface as a failing regression test.
- **Don't commit `node_modules`** — there shouldn't be one.

## When a test fails

- **Unit test failure** — the replica in `lib_bsg.mjs` drifted from `BlockSettings.html`,
  OR the production code is broken. Inspect both before changing either.
- **Regression test failure** — the calibrator's output differs from the committed
  canonical. The committed XML is the reference; a diff there means the calibrator
  changed (intentionally or not). Review the diff (`regression_patched_xml.mjs` prints
  the first divergence + a 160-char context window and a list of differing
  block/param triples), confirm the change is intended, then run
  `node tests/regression_patched_xml.mjs --update` to regenerate
  `extracted/USDJPY_M15_patched.xml`.
