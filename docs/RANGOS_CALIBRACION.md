# RANGOS_CALIBRACION — Indicadores, rangos y cálculos

Documento de referencia para la calibración de rangos de indicadores del
Block Settings Generator (BSG). Cubre **qué se calcula**, **con qué fórmula**,
**cómo escala por estrategia / timeframe / tipo de activo**, y **qué reglas
de consistencia se aplican**. Es el detalle matemático detrás del pipeline;
el catálogo declarativo de bloques vive en [`INDICATORS.md`](INDICATORS.md).

> Rama de origen: `feat/refinar-rangos-indicadores`. Desde esa rama los
> periodos usan escala **power-law por familia** (ya no lineal), el VWAP usa
> la sesión real por tipo de activo, y los steps se derivan por cardinalidad.

---

## 1. Pipeline de cálculo

```
computeRanges(tfMins, assetType, dailyVol, strategyMult)
        │
        ▼
applyDynamicSteps(r)   ← ajusta steps por cardinalidad (≤ ~60 valores)
        │
        ▼
applyConstrainers(r)   ← invariantes entre parámetros (MACD slow>fast, etc.)
        │
        ▼
buildPatchList(r, kit) ← resuelve cada spec de INDICATORS a {min,max,step}
        │
        ▼
applyPatchesToXml()    ← escribe los valores en config.xml del .sqb
```

Entradas:

| Entrada | Valores | Rol |
|---|---|---|
| `tfMins` | 1…10080 (M1…W1) | → `tfMult` |
| `strategyMult` | 0.5 / 1.0 / 1.8 / 3.0 | → multiplicador de estrategia |
| `assetType` | forex_major, forex_minor, index, crypto, commodity, stock | → `volMult` base + sesión VWAP |
| `dailyVol` | σ diaria anualizada de Yahoo (opcional) | ajusta `volMult` real |

Multiplicador efectivo: **`effMult = tfMult × strategyMult`**.
El ancla de calibración es **day/M15** (`effMult = 1`): ahí los rangos son
los defaults clásicos de SQX. Todo lo demás escala desde ese ancla.

---

## 2. tfMult y modos de estrategia

```js
function tfMult(m) {
  if(m<=1)return.45;if(m<=3)return.60;if(m<=5)return.72;if(m<=10)return.88;
  if(m<=15)return 1.0;if(m<=20)return 1.12;if(m<=30)return 1.28;if(m<=60)return 1.65;
  if(m<=120)return 2.0;if(m<=240)return 2.6;if(m<=480)return 3.2;
  if(m<=1440)return 3.2;return 5.0;
}
```

| TF | tfMult | | Estrategia | mult | suggestedTF |
|---|---|---|---|---|---|
| M1 | 0.45 | | Scalping | 0.5 | M1-M5 |
| M5 | 0.72 | | Day | 1.0 | M15-H1 |
| M15 | 1.00 | | Swing | 1.8 | H4-D1 |
| M30 | 1.28 | | Position | 3.0 | W1+ |
| H1 | 1.65 | | | | |
| H4 | 2.6 | | | | |
| D1 | 3.2 | | | | |
| W1 | **5.0** | | | | |

W1 tiene multiplicador propio (antes compartía 4.0 con D1 y producía rangos
idénticos pese a ser 7× más largo).

---

## 3. Escala power-law de periodos

Los periodos NO escalan linealmente. Fórmula por familia:

```
period = P(base, exp, step) = max(step, round( (base × max(effMult, 0.2)^exp) / step ) × step)
```

- `exp < 1` **satura** el crecimiento en estrategias largas: position+W1 ya no
  produce RSI 108-252 ni CCI 96-336.
- `exp < 1` también **frena la contracción** en scalping M1: ya no produce
  RSI 2-5 ni CCI 2-6.
- `max(effMult, 0.2)` evita que un effMult muy pequeño colapse los periodos
  hacia 0.
- Con `effMult = 1` (ancla day/M15) el resultado es idéntico al clásico,
  sea cual sea el exponente.

### Exponentes por familia

| exp | Familias (campo en `computeRanges`) | Base min-max | Position+W1 (em=15) |
|---|---|---|---|
| 0.30 | RSI (`rsi.period`) | 9-21 | 20-47 (antes 108-252) |
| 0.35 | CCI (`cci.period`), Stoch K, Generic, KAMA ER, WaveTrend channel, STC stoch | 5-28 | CCI 21-72 (antes 96-336) |
| 0.40 | MACD fast/slow, ADX, Ichimoku tenkan/kijun/senkou, STC fast | 6-34 | MACD fast 24-47 (antes 96-192) |
| 0.45 | ATR, KAMA long, WaveTrend average, STC slow | 10-52 | ATR 34-68 (antes 120-240) |
| 0.50 | Bollinger period (`bb.period`) | 15-30 | 58-116 (antes 180-360) |
| 0.60 | MA (`ma.period`: SMA/EMA/TEMA + MA Advanced) | 8-60 | 41-305 (antes 96-720) |

Las MAs son la familia que más escala (una SMA 200-300 en W1 es legítima);
los osciladores rápidos (RSI, CCI) son los que más saturan (un RSI > 50 se
convierte en un EMA largo de Wilder sin valor para la búsqueda genética).

### Parámetros que NO escalan con effMult

| Campo | Rango | Razón |
|---|---|---|
| `stoch.dPeriod` | 3-5 | suavizado %D, acotado por kPeriod |
| `stoch.slowing` | 3-5 | suavizado interno |
| `macd.smooth` | 7-12 (constreñido, ver §6) | señal EMA, no escala con la tendencia |
| `kama.short` | 2-4 | constreñido: < long |
| `laguerre.gamma` | 0.1-0.9 | γ es adimensional |
| `vwap.period` | sesión (ver §5) | definido por la sesión de trading |

---

## 4. volMult: tipo de activo y volatilidad real

```
BASE_VOL  = { forex_major:.006, forex_minor:.009, index:.012, crypto:.04, commodity:.011, stock:.015 }
BASE_VMUL = { forex_major:1.0,  forex_minor:1.2,  index:1.5,  crypto:2.2,  commodity:1.3,  stock:1.2 }
```

`volMult` afecta solo a parámetros **dependientes de volatilidad** (no a los
periodos): umbrales, desviaciones y steps del SAR.

Con `dailyVol` de Yahoo (σ diaria anualizada):

```
adj = clamp(dailyVol / BASE_VOL[assetType], 0.5, 2.5)
vm  = volMult_base × 0.5 + adj × volMult_base × 0.5     // factor ∈ [0.75, 1.75]
```

| Campo | Fórmula (con vm efectivo) |
|---|---|
| `cci.level` | min `70×vm` (step 5), max `140×vm` (step 5) — umbral simétrico ± |
| `bb.deviation` | min `max(0.5, 1.4×vm×0.7)`, max `min(4, 2.5×vm)`, step 0.1 |
| `avwap.stdDev` | min `max(0.5, 0.8/vm)`, max `min(4, 2.5×vm)`, step 0.25 |
| `psar.step` | min `max(0.005, 0.01/vm)`, max `min(0.06, 0.025×vm)`, step 0.005 |
| `psar.maximum` | min `max(0.1, 0.15/vm)`, max `min(0.5, 0.2×vm+0.1)`, step 0.05 |

Valores en day/M15 (sin dailyVol) por tipo de activo:

| Activo | vm | CCI Level | BB Dev | PSAR Step | AnchoredVWAP |
|---|---|---|---|---|---|
| forex_major | 1.0 | 70-140 | 0.98-2.5 | 0.01-0.025 | 0.8-2.5 |
| forex_minor | 1.2 | 85-170 | 1.18-3 | 0.008-0.03 | 0.67-3 |
| index | 1.5 | 105-210 | 1.47-3.75 | 0.007-0.038 | 0.53-3.75 |
| crypto | 2.2 | 155-310 | 2.16-4 | 0.005-0.055 | 0.5-4 |
| commodity | 1.3 | 90-180 | 1.27-3.25 | 0.008-0.033 | 0.62-3.25 |
| stock | 1.2 | 85-170 | 1.18-3 | 0.008-0.03 | 0.67-3 |

---

## 5. VWAP: sesión por tipo de activo

```
SESSION_MIN = { stock:390, index:390, forex_major:1440, forex_minor:1440, crypto:1440, commodity:1380 }
session     = max(2, round(SESSION_MIN[assetType] / tfMins))
vwap.period = { min: session×0.5, max: session×2, step: session×0.15 }
```

- Equities/índices: sesión de 390 min (6.5h).
- Forex/crypto: 1440 min (24h) — antes usaban 390 y el VWAP de forex M15 era
  13-52 (3-13 horas) en vez de centrarse en ~96 barras (1 día).
- Commodities: 1380 min (~23h).
- El periodo es independiente del modo de estrategia (la sesión no cambia).

| TF | forex/crypto | commodities | equities/índices |
|---|---|---|---|
| M15 | 48-192 / 14 | 46-184 / 14 | 13-52 / 4 |
| H1 | 12-48 / 4 | 12-46 / 3 | 4-14 / 1 |
| H4 | 3-12 / 1 | 3-12 / 1 | 1-4 / 1 |
| D1+ | 1-4 / 1 | 1-4 / 1 | 1-4 / 1 |

---

## 6. Steps por cardinalidad y constrainers

### applyDynamicSteps

Solo toca periodos con step **entero ≥ 1** (PSAR, BB deviation, Laguerre γ
conservan su step fino). Si un rango excede 60 valores:

```
spread = max - min
si spread / step > 60  →  step = niceStep(spread / 60)
```

`niceStep` redondea a 1/2/5×10ⁿ (1, 2, 5, 10, 20, 50, …). Resultado: ningún
periodo produce más de ~61 valores, el genético no desperdicia generaciones.
Ejemplos: swing M15 MA 11-85 con step 1 tendría 75 valores y pasa a step 2
(38 valores); position W1 MA 41-305 usa step 8 (34 valores).

### applyConstrainers (invariantes, en orden)

1. **Stoch**: `dPeriod.max ≤ kPeriod.max` (si `min > max` → `min = 1`).
2. **MACD**: `slow.min > fast.max`; `slow.max > slow.min`;
   **`smooth.max < slow.min`** (nuevo — evita que la señal suavice más barras
   que la EMA lenta; en scalping M1 convierte smooth 7-12 en 7-9).
3. **Ichimoku**: `kijun.min > tenkan.max`; `senkou.min > kijun.max`.
4. **KAMA**: `long.min > short.max`.
5. **BB deviation**: clamp a [0.5, 4]; `min < max`.
6. **PSAR**: `step.max < maximum.min`.
7. **Red de seguridad**: cualquier hoja con `min ≥ max` → `max = min + step`.

---

## 7. Rangos calculados: ejemplos

### USDJPY M15 (forex_major) por estrategia

| Estrategia | effMult | CCI | RSI | MA | BB period |
|---|---|---|---|---|---|
| Scalping | 0.50 | 6-22 | 7-17 | 5-40 | 11-21 |
| Day | 1.00 | 8-28 | 9-21 | 8-60 | 15-30 |
| Swing | 1.80 | 10-34 | 11-25 | 11-85 / 2 | 20-40 |
| Position | 3.00 | 12-41 | 13-29 | 15-116 / 2 | 26-52 |

### Matriz completa (forex_major, todos los combos)

CCI / RSI / MA / BB, con step cuando difiere de 1:

| | M1 | M5 | M15 | M30 | H1 | H4 | D1 | W1 |
|---|---|---|---|---|---|---|---|---|
| **Scalping** | 5-17<br>6-13<br>3-25<br>7-14 | 6-20<br>7-15<br>4-33<br>9-18 | 6-22<br>7-17<br>5-40<br>11-21 | 7-24<br>8-18<br>6-46<br>12-24 | 7-26<br>8-20<br>7-53<br>14-27 | 9-31<br>10-23<br>9-70/2<br>17-34 | 9-33<br>10-24<br>11-80/2<br>19-38 | 11-39<br>12-28<br>14-104/2<br>24-47 |
| **Day** | 6-21<br>7-17<br>5-37<br>10-20 | 7-25<br>8-19<br>7-49<br>13-25 | 8-28<br>9-21<br>8-60<br>15-30 | 9-31<br>10-23<br>9-70/2<br>17-34 | 10-33<br>10-24<br>11-81/2<br>19-39 | 11-39<br>12-28<br>14-106/2<br>24-48 | 12-42<br>13-30<br>16-121/2<br>27-54 | 14-49<br>15-34<br>21-158/3<br>34-67 |
| **Swing** | 7-26<br>8-20<br>7-53<br>14-27 | 9-31<br>10-23<br>9-70/2<br>17-34 | 10-34<br>11-25<br>11-85/2<br>20-40 | 11-37<br>12-27<br>13-99/2<br>23-46 | 12-41<br>12-29<br>15-115/2<br>26-52 | 14-48<br>14-33<br>20-151/5<br>32-65 | 15-52<br>15-36<br>23-172/3<br>36-72 | 17-60<br>17-41<br>30-224/5<br>45-90 |
| **Position** | 9-31<br>10-23<br>10-72/2<br>17-35 | 10-37<br>11-26<br>13-95/2<br>22-44 | 12-41<br>13-29<br>15-116/2<br>26-52 | 13-45<br>13-31<br>18-135/2<br>29-59 | 14-49<br>15-34<br>21-157/5<br>33-67 | 16-57<br>17-39<br>27-206/4<br>42-84 | 18-62<br>18-41<br>31-233/5<br>46-93 | 21-72<br>20-47<br>41-305/8<br>58-116 |

Los periodos son idénticos para los 6 tipos de activo (la volatilidad cambia
umbrales/desviaciones, no el conteo de barras: 20 barras de RSI miden el
mismo lapso en forex y en crypto). La excepción es VWAP (§5).

### Antes vs después (rama de refinamiento)

| Combo | Antes (lineal) | Después (power-law) |
|---|---|---|
| Position+W1 RSI | 108-252 / 2 (73 valores inútiles) | 20-47 / 1 |
| Position+W1 CCI | 96-336 / 2 | 21-72 / 1 |
| Position+W1 MA | 96-720 / 12 | 41-305 / 8 |
| Scalping M1 RSI | 2-5 / 1 (ruido) | 6-13 / 1 |
| Scalping M1 CCI | 2-6 / 1 (ruido) | 5-17 / 1 |
| Swing M30 MA | 18-140 / 1 = 123 valores | 13-99 / 2 = 44 valores |
| Forex M15 VWAP | 13-52 / 4 (sesión 390) | 48-192 / 14 (sesión 1440) |
| W1 vs D1 | idénticos (tfMult 4.0) | W1=5.0 vs D1=3.2 |

---

## 8. Referencia completa de `computeRanges()`

Campos de salida (todos `{min, max, step}` salvo los meta `_*`):

| Campo | Fórmula | Escala con |
|---|---|---|
| `_tfMult` / `_volMult` / `_strategyMult` / `_effMult` | meta | — |
| `cci.period` | P(8, .35) – P(28, .35) | effMult |
| `cci.level` | 70·vm – 140·vm (step 5) | vm |
| `rsi.period` | P(9, .30) – P(21, .30) | effMult |
| `stoch.kPeriod` | P(5, .35) – P(14, .35) | effMult |
| `stoch.dPeriod` | 3-5 | fijo |
| `stoch.slowing` | 3-5 | fijo |
| `macd.fast` | P(8, .40) – P(16, .40) | effMult |
| `macd.slow` | P(18, .40) – P(32, .40) | effMult + constrainer |
| `macd.smooth` | 7-12 | fijo + constrainer |
| `bb.period` | P(15, .50) – P(30, .50) | effMult |
| `bb.deviation` | §4 | vm |
| `atr.period` | P(10, .45) – P(20, .45) | effMult |
| `ma.period` | P(8, .60) – P(60, .60) | effMult |
| `adx.period` | P(10, .40) – P(18, .40) | effMult |
| `vwap.period` | sesión×0.5 – sesión×2 | sesión (asset + TF) |
| `avwap.stdDev` | §4 | vm |
| `psar.step` | §4 | vm + constrainer |
| `psar.maximum` | §4 | vm |
| `generic.period` | P(9, .35) – P(21, .35) | effMult |
| `ichimoku.tenkan` | P(6, .40) – P(12, .40) | effMult |
| `ichimoku.kijun` | P(18, .40) – P(34, .40) | effMult + constrainer |
| `ichimoku.senkou` | P(40, .40, 2) – P(64, .40, 2) | effMult + constrainer |
| `kama.er` | P(7, .35) – P(15, .35) | effMult |
| `kama.short` | 2-4 | fijo |
| `kama.long` | P(22, .45, 2) – P(40, .45, 2) | effMult + constrainer |
| `wavetrend.channel` | P(6, .35) – P(14, .35) | effMult |
| `wavetrend.average` | P(18, .45, 2) – P(30, .45, 2) | effMult |
| `stc.stoch` | P(8, .35) – P(14, .35) | effMult |
| `stc.fast` | P(18, .40) – P(28, .40) | effMult |
| `stc.slow` | P(30, .45, 2) – P(52, .45, 2) | effMult |
| `laguerre.gamma` | 0.1-0.9 | fijo |

---

## 9. Dónde vive el código (y cómo cambiarlo)

La lógica vive en **una sola fuente** (módulos ESM) y el browser consume el
bundle generado. Un test de paridad vigila que el dist no se desactualice:

| Archivo | Rol |
|---|---|
| `data/bsg-core/*.mjs` | Fuente de verdad (API Vercel + tests). `ranges.mjs` tiene `computeRanges`, `applyDynamicSteps`, `applyConstrainers` (puras) y `normalizeRanges`. |
| `data/dist/bsg-core.js` | Bundle GENERADO (esbuild) → `window.BSG_CORE` para el navegador. Nunca editar a mano. |
| `data/bsg-data.mjs` | Constantes: `INDICATORS`, `KITS`, `TF_OPTIONS`, `STRATEGY_MODES`. |
| `docs/INDICATORS.md` | Schema de la tabla `INDICATORS` (qué bloque parchea qué parámetro). |

**Checklist para cambiar un cálculo:**

1. Editar `computeRanges()` / `applyDynamicSteps()` / `applyConstrainers()` en
   `data/bsg-core/ranges.mjs` (mantener pureza: devolver copias, no mutar).
2. Si se añade un campo nuevo: exponerlo en `computeRanges()` y referenciarlo
   desde un spec de `INDICATORS` (ver `INDICATORS.md`).
3. Regenerar el dist: `node tools/build-dist.mjs`.
4. `node tests/test_core_parity.mjs` — detecta drift dist ↔ fuente.
5. Actualizar tests afectados (`test_constrainers.mjs`,
   `test_constrainers_edge.mjs`) si cambian rangos/steps esperados.
6. Si cambió la salida: `node tests/regression_patched_xml.mjs --update` para
   regenerar el canonical `extracted/USDJPY_M15_patched.xml` (revisar el diff
   antes — la regresión es el canario).
7. Suite completa: `npm test`.

**Casos de validación canónicos** (cubren todos los asset types y TFs):
USDJPY M15, NZDCAD M15, 6E H1, EURUSD H1, BTCUSD H4, HG H4, XAUUSD D1, NFLX D1.

---

## 10. SL/TP: estimación afinada y análisis de block settings (F5)

El módulo \data/bsg-core/sltp.mjs\ genera **rangos de referencia** SL/TP
(NO parchea el .sqb) y ahora incluye análisis de los block settings reales
de SQX.

### Fórmulas de estimación (afinadas)

- **ATR% por barra**: \trPct = σ_diaria × √(tfMins / session) × 1.6\ donde
  \session\ es la sesión de trading del activo (\SLTP_SESSION_MIN\:
  acciones/índices 390, commodities 1380, forex/crypto 1440). Antes se usaba
  1440 para todos — la vol intraday de índices/acciones quedaba subestimada.
- **ATR real**: Wilder(14) sobre OHLC del TF de trading (Yahoo); si falla,
  fallback a ATR diario escalado por \√(tfMins/session)\ (\trSource:
  'intraday' | 'daily' | 'estimate'\).
- **Pip/tick por símbolo**: tabla \PIP_SIZES\ (metales, energías, futuros,
  currency futures, índices) con override por ticker persistido en
  \sg.customPips.v1\. Fallback: convención por tipo de activo.
- **Periodos ATR adaptativos**: el rango \period\ de cada perfil se escala
  por \	fMult\ con clamp a 2-50 (rango máximo SQX). M15 (tfMult=1) conserva
  los periodos clásicos; D1/W1 alargan, M1 acorta.
- **Variantes por régimen**: \computeSltpRanges(..., { strategyKey })\
  devuelve \suggestion = { low, normal, high }\ (perfil recomendado por
  régimen de volatilidad).

### Análisis de block settings (opt-in, no patchea)

\parseSltpBlockValues(xml)\ extrae los parámetros SL/TP reales de un
config.xml con **scoping por \<Value>\** (\SQ.Formulas.SLPT.FixedValue\,
\ATRBasedValue\, \PctValue\, \PriceLevel\ + \#ExitAfterBars#\ de los
order blocks). \nalyzeSltpFromBlocks()\ los interpreta en pips/×ATR/%
usando el símbolo activo y los compara contra el perfil sugerido, con flags
(SL > 3.5×ATR, R:R < 1.5, ExitAfterBars fuera de rango). Los sentinels SQX
(\-1000005\...\-1000016\) se marcan como \unset\.

Ver \	ests/test_sltp_pip_sizes.mjs\ y \	ests/test_sltp_analyze.mjs\.
