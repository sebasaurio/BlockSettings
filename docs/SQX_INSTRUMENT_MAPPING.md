# `SQX_MAPPER` — mapeo MT5 → formulario "Add Instrument" de SQX

Documenta **cómo y por qué** `data/sqx-mapper.js` convierte las propiedades del
símbolo de MetaTrader 5 (`Symbol,Type,Property,Value` del CSV que genera
`SymbolSpecificationsToCSV.mq5`) a los campos del formulario *Add Instrument* de
StrategyQuant X.

Cada fórmula incluye la fuente oficial que la respalda (docs de SQX, foro de SQX
con respuesta de staff, o libro/doc oficial de MQL5). Última verificación:
**ago 2026**.

---

## Entrada

El CSV que produce `SymbolSpecificationsToCSV.mq5`:

```csv
Symbol,Type,Property,Value
EURUSD,Integer,SYMBOL_DIGITS,5
EURUSD,Integer,SYMBOL_SPREAD,10
EURUSD,Double,SYMBOL_TRADE_TICK_SIZE,0.00001
EURUSD,Double,SYMBOL_TRADE_TICK_VALUE,1.0
EURUSD,Double,SYMBOL_TRADE_CONTRACT_SIZE,100000
...
```

El parser (`parseCsv`) tolera comas o punto-y-coma y campos entre comillas.

---

## Convenciones centrales

### Ticks por pip (`ticksPerPip`)

SQX define 1 pip como la unidad de precio del formulario (0.0001 para la mayoría
de divisas, 0.01 para pares JPY). MT5 reporta `SYMBOL_SPREAD`, `SYMBOL_POINT` y
`SYMBOL_TRADE_TICK_SIZE` en **points/ticks** (10^-DIGITS). Por eso:

```js
ticksPerPip = pipSize / pointSize
// pipSize   = 0.01 si quote es JPY, 0.0001 en el resto
// pointSize = 10^-SYMBOL_DIGITS
```

- Divisas 5 dígitos (y JPY 3): **10 ticks/pip**.
- Divisas 4 dígitos (y JPY 2): **1 tick/pip**.
- Resto de activos: **1 tick/pip** (no hay pip, es 1:1).

**Fuentes**: doc QuantDataManager (*"Pip/Tick size … is usually 0.0001. For JPY
based pairs 1 pip is 0.01"*; *"Pip/Tick Step … 0.00001 (or 0.001 for JPY)"*);
foro SQX *Deep explanation of instrument specifications* (41 pippets = 4.1 pips).

### Point value (valor de una unidad entera de precio por 1 lote)

El **point value** de SQX es el valor monetario de mover 1.0 de precio por 1 lote
(staff de SQX: *"SQ point value – it is monetary value for a whole number price
move basically. That is from 1.2035 to 2.2035 per 1 lot"*).

Base **híbrida** (decisión de diseño, consensuada):

| Activo | Base | Moneda | Conversión |
|---|---|---|---|
| Forex | `SYMBOL_TRADE_CONTRACT_SIZE` | quote | `× quote→USD` |
| No-forex | `SYMBOL_TRADE_TICK_VALUE ÷ SYMBOL_TRADE_TICK_SIZE` | depósito (asumida USD) | sin conversión |

**Por qué forex usa contract size y no tick value/tick size**: MQL5 entrega
`SYMBOL_TRADE_TICK_VALUE` en la **moneda de la cuenta** (depósito), no en la
quote (libro oficial MQL5: *"assuming that the deposit currency is USD, we should
obtain a value equal to 1.0 for Forex instruments quoted in USD"*). Tomar
`tickValue/tickSize` y multiplicarlo por `fxRates[quote]` **duplica** la
conversión. El método de referencia de SQX es `contractSize × quote→USD`
(staff: *"100000 CHF to USD = point value in USD (114000)"*, *"100000 JPY to USD
= point value in USD (972)"*; comentario validado por admin: AUDCAD=72941,
AUDCHF=124931, AUDJPY=674, AUDUSD=100000). Artículo MQL5 *"Market math"*:
`TickValue = ContractSize × Point × (tasa a depósito)`.

**Por qué no-forex usa tick value/tick size**: para índices/acciones el
`contractSize` no refleja el valor real por punto (p. ej. US500 con contractSize
= 1 pero valor real ≈ 10). MQL5 ya entrega `tickValue/tickSize` en moneda de
depósito (asumida USD), así que es correcto sin conversión. El artículo MQL5
*Trailing stop* usa la misma derivada: `pointValue = tickValue × point / tickSize`.

### Tipos de cambio FX

Las tasas `{ CCY: rateToUSD }` llegan vía `opts.fxRates` (se cargan de Yahoo con
`fetchAssetInfo(ccy + 'USD', ...)` y son editables en la UI). La conversión se
aplica solo si la moneda ≠ USD y hay tasa; si no, el valor se deja en su moneda
original. SQX espera los valores **en USD** (doc *Broker profiles*: *"All point
values are calculated in USD currency"*).

---

## Tabla de campos

| # | Campo SQX | Cálculo | Fuente |
|---|---|---|---|
| 1 | `instrument` | `cleanInstrument()`: quita sufijos de broker (`XAUUSDm→XAUUSD`) | convención de tickers |
| 2 | `description` | `SYMBOL_DESCRIPTION` directo | — |
| 3 | `dataType` | `mapDataType(SYMBOL_CATEGORY, base, quote)`: Forex/CFD/Commodities/Indices/Crypto/Stocks | dropdown Add Instrument de SQX |
| 4 | `pipTickSize` | `tickSize × ticksPerPip` | doc QDM (pip 0.0001 / JPY 0.01) |
| 5 | `pointValueUSD` | ver *Point value* arriba | staff SQX + admin |
| 6 | `pipTickStep` | `tickSize` (mínimo cambio de precio) | doc QDM |
| 7 | `defaultSpreadPips` | `SYMBOL_SPREAD ÷ ticksPerPip` | doc QDM: *"Default spread of the instrument in pips"*; foro: 41 puntos → 4.1 pips |
| 8 | `defaultSlippagePips` | `0` (ajustable) | doc Settings-Data: *"Slippage in pips/ticks"*; CLI oficial `slippage="0"` |
| 9 | `minDistance` | `SYMBOL_TRADE_STOPS_LEVEL ÷ ticksPerPip` | doc Settings-Data: distancia mínima a precio = stops level |
| 10 | `orderSizeMultiplier` | `1` | CLI oficial `ordersizemultiplier=1`. El claim del foro "= contract size" es opinión de usuario, no staff |
| 11 | `orderSizeStep` | `SYMBOL_VOLUME_STEP` | foro *Volume step 0.5 BrentOil*: SQX 138 añadió "order size step" = volume step |
| 12 | `swapUse` | `swapMode ≠ 0 && (swapLong ≠ 0 || swapShort ≠ 0)` | — |
| 13 | `swapType` | según `SYMBOL_SWAP_MODE` (tabla abajo) | enum MQL5 oficial |
| 14 | `swapLongUSD` | modo points: `pts × pointValueBasis × point`, luego conversión FX | doc Settings-Data: *"Swap in points: lot × SQ point value (contract size) × MT point value (digits) × rate × days"* |
| 15 | `swapShortUSD` | idem long | idem |
| 16 | `tripleSwapOn` | `DAYS[SYMBOL_SWAP_ROLLOVER3DAYS]` (0=Domingo) | MQL5: `ENUM_DAY_OF_WEEK`; ejemplo oficial EURUSD→WEDNESDAY |
| 17 | `rolloutHour` | `'23:00'` por defecto (editable por símbolo) | convención SQX |

---

## Mapeo de `SYMBOL_SWAP_MODE` (MQL5) → SQX

`SYMBOL_SWAP_LONG/SHORT` se expresan en la unidad que dice el modo (doc MQL5:
*"the method of swap calculation determines the units of measure"*).

| Modo | Nombre MQL5 | SQX `swapType` | Moneda para conversión FX |
|---|---|---|---|
| 0 | DISABLED | `disabled` | — |
| 1 | POINTS | `money` | derivada del point value (quote en forex; depósito en el resto) |
| 2 | CURRENCY_SYMBOL | `money` | base (`SYMBOL_CURRENCY_BASE`) |
| 3 | CURRENCY_MARGIN | `money` | margin (`SYMBOL_CURRENCY_MARGIN`) |
| 4 | CURRENCY_DEPOSIT | `money` | depósito (asumido USD → sin conversión) |
| 5 | CURRENCY_PROFIT | `money` | quote (`SYMBOL_CURRENCY_PROFIT`) |
| 6 | INTEREST_CURRENT | `percentage` | — (porcentaje crudo) |
| 7 | INTEREST_OPEN | `percentage` | — (porcentaje crudo) |
| 8/9 | REOPEN_* | `money` (por defecto) | — |

Fórmulas de swap del doc oficial Settings-Data (las aplica SQX, el mapper solo
prepara los valores):

- **Points**: `cost = lot × pointValue × point × swapRate × days`
- **Money**: `cost = lot × swapRate × days`
- **Percent**: `cost = lot × pointValue × entryPrice × (rate% / 100 / 360) × days`

---

## Fuentes

| Fuente | URL |
|---|---|
| Doc SQX *Settings - Data* (swap/spread/slippage/min distance) | https://strategyquant.com/doc/strategyquant/data/ |
| Doc SQX *Broker profiles* (point values en USD, script Update_SQX) | https://strategyquant.com/doc/strategyquant/broker-profiles/ |
| Doc QDM *Import history data from MetaTrader* (pips/step/spread) | https://strategyquant.com/doc/quantdatamanager/import-history-data-metatrader-4/ |
| CLI SQX `-instrument` (defaults oficiales) | https://strategyquant.com/doc/cli-command-line/instrument-manage-instruments/ |
| Foro SQX *Deep explanation of instrument specifications* | https://strategyquant.com/forum/topic/deep-explanation-of-instrument-specifications-pip-tick-size-step-value-etc/ |
| Foro SQX *How to match broker settings to SQX?* (CHF/JPY point value) | https://strategyquant.com/forum/topic/how-to-match-broker-settings-to-sqx/ |
| Foro SQX *Volume step 0.5 BrentOil* (order size step = volume step) | https://strategyquant.com/forum/topic/volume-step-0-5-brentoil/ |
| MQL5 — propiedades de símbolo (`ENUM_SYMBOL_SWAP_MODE`, tick value) | https://www.mql5.com/en/docs/constants/environment_state/marketinfoconstants |
| MQL5 libro — *Price representation accuracy and change steps* | https://www.mql5.com/en/book/automation/symbols/symbols_point_tick |
| MQL5 libro — *Getting swap sizes* | https://www.mql5.com/en/book/automation/symbols/symbols_swaps |
| MQL5 artículo — *Market math: profit, loss and costs* | https://www.mql5.com/en/articles/10211 |
| MQL5 artículo — *Trailing stop* (coste del punto) | https://www.mql5.com/en/articles/14167 |

---

## Notas / caveats

- **Moneda de la cuenta**: el CSV no exporta la moneda de la cuenta. Se asume
  **USD**. Con cuentas en otra moneda, los valores "ya en depósito" (tick
  value/tick size de no-forex, swap modo 4) habría que convertirlos manualmente.
- **`dataType`** sale de `SYMBOL_CATEGORY` con fallbacks (base/quote, base
  metal/crypto). El CLI de SQX lista `[stock,futures,forex,cfds,etf,index,crypto]`,
  pero el dropdown del Add Instrument usa Forex/CFD/Commodities/Indices/Stocks/Crypto.
- **Commission model** se deja vacío a propósito (SQX lo rellena de otra fuente).
