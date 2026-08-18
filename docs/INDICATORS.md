# `INDICATORS` Schema

Tabla declarativa que mapea cada indicador a los bloques SQX que debe parchar.
`buildPatchList()` la recorre para producir la lista de patches por calibración.

> Las **fórmulas de los rangos** (power-law por familia, tfMult, volMult,
> sesión VWAP, steps por cardinalidad y constrainers) viven en
> [`RANGOS_CALIBRACION.md`](RANGOS_CALIBRACION.md). Este documento cubre solo
> el catálogo declarativo.

Ubicación: `data/bsg-data.mjs` (fuente única). El browser la consume vía el
bundle generado `data/dist/bsg-core.js`.

---

## Forma del objeto

```js
INDICATORS = {
  <key>: {
    label:   '<Label canónico>',                 // mostrado en la tabla UI
    blocks:  ['<BlockKey1>', '<BlockKey2>', …],  // SQX block keys a patchear
    kit:     ['<kitKey>', …],                    // kits a los que pertenece
    params: {
      '<#Placeholder#>': {
        range: '<ruta.a.campo>'                  // string O función (ver abajo)
      },
      // ...
    },
  },
  // ...
}
```

| Campo       | Tipo                            | Descripción                                                                 |
|-------------|---------------------------------|-----------------------------------------------------------------------------|
| `label`     | `string`                        | Nombre legible en UI (sin emoji). Si tiene acentos, mantenerlos.            |
| `blocks`    | `string[]`                      | Block keys SQX exactos (respetar mayúsculas y puntos).                       |
| `kit`       | `('trend'\|'reversion'\|'breakout'\|'volatility')[]` | Kits a los que pertenece. Vacío `[]` = en todos.    |
| `params`    | `Record<#Placeholder, Spec>`    | Map de placeholders SQX (con `#`) a range specs.                            |

### Range spec

El campo `range` puede ser:

1. **String** — path dot-separated al objeto `{min, max, step}` que produce `computeRanges()`.
   ```js
   range: 'rsi.period'              // → r.rsi.period = {min, max, step}
   ```

2. **Función pura** — recibe `r` (output completo de `computeRanges`) y devuelve `{min, max, step}`.
   Útil cuando el rango depende de varios campos o no está precomputado.
   ```js
   range: (r) => ({ min: -r.cci.level.max, max: r.cci.level.max, step: r.cci.level.step })
   ```

### Override por bloque (raro)

Si un placeholder aplica solo a un subset de bloques (no a todos en `INDICATORS[key].blocks`), declaralo así:

```js
'#Level#': {
  blocks: ['CCIHigher', 'CCILower', 'CCICrossUp', 'CCICrossDown'],  // override subset
  range:  (r) => ({ min: -r.cci.level.max, max: r.cci.level.max, step: r.cci.level.step }),
},
```

Si no especificás `blocks`, el placeholder aplica a **todos** los blocks del array superior.

---

## Range specs disponibles en `computeRanges()`

`computeRanges(tfMins, assetType, dailyVol, strategyMult)` produce estos campos (todos `{min, max, step}`):

| Campo              | Notas                                              |
|--------------------|----------------------------------------------------|
| `cci.period`       | Período principal                                  |
| `cci.level`        | Umbral simétrico (e.g. ±100, ±140)                 |
| `rsi.period`       | Período principal                                  |
| `stoch.kPeriod`    | %K period                                          |
| `stoch.dPeriod`    | %D period (constreñido: ≤ kPeriod)                 |
| `stoch.slowing`    | Slowing (3–5)                                      |
| `macd.fast`        | EMA rápida                                         |
| `macd.slow`        | EMA lenta (constreñido: > fast)                    |
| `macd.smooth`      | Signal smoothing                                   |
| `bb.period`        | Bollinger period                                   |
| `bb.deviation`     | StdDev (constreñido: [0.5, 4])                     |
| `atr.period`       | ATR / SuperTrend / KC / SRPercentRank              |
| `ma.period`        | SMA/EMA/TEMA + MA Advanced                         |
| `adx.period`       | ADX                                                 |
| `vwap.period`      | VWAP session                                       |
| `avwap.stdDev`     | Anchored VWAP multiplier                           |
| `psar.step`        | SAR step (constreñido: < maximum)                  |
| `psar.maximum`     | SAR maximum                                        |
| `generic.period`   | DeMarker, ROC, WilliamsPR, Momentum, StdDev, …    |
| `ichimoku.tenkan`  | (constreñido: < kijun)                             |
| `ichimoku.kijun`   | (constreñido: < senkou, > tenkan)                  |
| `ichimoku.senkou`  | Senkou span B                                      |
| `kama.er`          | Efficiency ratio                                   |
| `kama.short`       | (constreñido: < long)                              |
| `kama.long`        | Long period                                        |
| `wavetrend.channel`| Channel length                                     |
| `wavetrend.average`| Average length                                     |
| `stc.stoch`        | STC stochastic period                              |
| `stc.fast`         | STC fast EMA                                       |
| `stc.slow`         | STC slow EMA                                       |
| `laguerre.gamma`   | Laguerre γ (0.1–0.9)                               |

### Escala power-law (desde feat/refinar-rangos-indicadores)

`computeRanges()` ya NO escala periodos linealmente (`base × effMult`): usa el
helper local `P(base, exp, step) = base × effMult^exp` con exponente por
familia. `effMult = 1` (ancla day/M15) produce el valor clásico sin cambios.

| Exponente | Familias |
|---|---|
| 0.30 | RSI |
| 0.35 | CCI, Stoch K, generic, KAMA ER, WaveTrend channel, STC stoch |
| 0.40 | MACD fast/slow, ADX, Ichimoku tenkan/kijun/senkou, STC fast |
| 0.45 | ATR, KAMA long, WaveTrend average, STC slow |
| 0.50 | Bollinger period |
| 0.60 | MA (SMA/EMA/TEMA + MA Advanced) |

Detalles adicionales:

- **VWAP** usa la sesión por tipo de activo (`SESSION_MIN`: equities/índices
  390, forex/crypto 1440, commodities 1380 minutos) y no depende del modo.
- **Steps por cardinalidad**: `applyDynamicSteps()` ajusta el step de periodos
  enteros para mantener ≤ ~60 valores por parámetro (helper `niceStep`).
- **Constrainer MACD**: `smooth.max` se acota por debajo de `slow.min`.
- **tfMult W1 = 5.0** (ya no comparte 4.0 con D1).

Para añadir un campo nuevo, hay que tocar **también** `computeRanges()` en
`data/bsg-core/ranges.mjs` (fuente única de las fórmulas).

---

## Ejemplo completo: CCI

CCI usa 2 placeholders (`#Period#` y `#Level#`). `#Level#` aplica solo a 4 bloques (los que necesitan umbral direccional), no a todos.

```js
cci: {
  label: 'CCI',
  blocks: [
    'CCIChangesDown', 'CCIChangesUp', 'CCIRising', 'CCIFalling',
    'CCIHigher', 'CCILower', 'CCICrossUp', 'CCICrossDown',
    'Indicators.CCI',
    'WoodiesCCIZeroLineBreakDown', 'WoodiesCCIZeroLineBreakUP',
  ],
  kit: ['trend', 'reversion'],
  params: {
    '#Period#': { range: 'cci.period' },
    '#Level#': {
      blocks: ['CCIHigher', 'CCILower', 'CCICrossUp', 'CCICrossDown'],
      range: (r) => ({ min: -r.cci.level.max, max: r.cci.level.max, step: r.cci.level.step }),
    },
  },
},
```

**Por qué `#Level#` se overridea en subset**: los bloques `Changes*`/`Rising`/`Falling` solo necesitan el período; los `Higher`/`Lower`/`Cross*` necesitan además un umbral para comparar.

---

## Plantilla copy/paste

```js
miIndicador: {
  label: 'Mi Indicador',
  blocks: [
    'Indicators.MiIndicador',
    'SignalUp.MiIndicador',
    'SignalDown.MiIndicador',
  ],
  kit: ['trend'],   // o varios: ['trend', 'reversion']
  params: {
    '#Period#': { range: 'miIndicador.period' },     // si computeRanges lo expone
    // O custom:
    // '#Custom#': { range: (r) => ({ min: 1, max: 100, step: 1 }) },
  },
},
```

### Checklist antes de mergear

- [ ] Block keys son exactos (verificables en `extracted/config.xml` con `grep "<Block key=\"…\""`).
- [ ] `kit` solo usa keys de `KITS` (`trend`, `reversion`, `breakout`, `volatility`).
- [ ] Si el placeholder no está en `computeRanges()`, añadilo ahí Y en `applyConstrainers()` si tiene relación con otro parámetro.
- [ ] Si la lógica del rango es no-trivial, usá una **función**, no un string path.
- [ ] Si el placeholder aplica solo a un subset, declarar `blocks` dentro del spec.
- [ ] Test: ejecutar `node tests/test_indicators_meta.mjs` para confirmar que cada `blockKey` existe en `config.xml`.
- [ ] Si el indicador tiene varios placeholders que NO se aplican a los mismos bloques, declarar specs separados con su propio `blocks[]`.

---

## Errores comunes

| Error | Síntoma | Fix |
|-------|---------|-----|
| Block key mal escrito | El test `test_indicators_meta.mjs` falla con "block not found in config.xml" | Verificar mayúsculas y puntos: `Indicators.MACD` ≠ `Indicators.Macd` |
| Range spec apunta a campo inexistente | El patch se genera con `min: undefined, max: undefined` y `validatePatchedDoc` reporta error | Añadir el campo a `computeRanges()` o usar función |
| Placeholder sin `#` | El XML patcher no encuentra el `<Param key="…">` y el bloque queda sin parchar | SQX usa `#Period#`, `#Fast#`, etc. — siempre con `#` |
| Falta entrada en `IND_NAME` | El header de la columna muestra `#Period#` en vez de "Período" | Añadir el mapeo en `IND_NAME` (L976) |
| Olvidar `kit` | El indicador nunca aparece con filtro de kit | Añadir al menos un kit, o `[]` para "en todos" |