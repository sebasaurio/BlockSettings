# `SQX_MAPPER` — mapeo MT5 → formulario "Add Instrument" de SQX

Documenta **cómo y por qué** `data/sqx-mapper.mjs` convierte las propiedades del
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

Además de las propiedades crudas `SYMBOL_*`, el script exporta por símbolo las
derivadas que ya calcula MT5 (misma lógica que el exporter de SQX):

```csv
US100,Integer,SQX_DIGITS,2
US100,Double,SQX_TICK_STEP,0.01
US100,Integer,SQX_TICKS_PER_PIP,10
US100,Double,SQX_PIP_SIZE,0.1
```

Cuando están presentes, el mapper usa estos valores tal cual (`pipTickStep`,
`ticksPerPip` y `pipTickSize`); si no (CSV antiguo), aplica el fallback de la
sección *Ticks por pip*.

---

## Convenciones centrales

### Ticks por pip (`ticksPerPip`)

El pip depende del bróker, así que no hay una constante por clase: se replican las
reglas del exporter oficial de SQX (`Update_SQX_Instruments_information.mq5`), que
calcula todo a partir de los datos que MT5 reporta para cada símbolo:

```js
tickStep       = 10^-DIGITS                    // NO usa SYMBOL_TRADE_TICK_SIZE (lo marca como buggy)
ticksPerPip    = (calcMode == FOREX) ? 10 : 1  // metales, índices, stocks, crypto, futures → 1
pipTickSize    = tickStep × ticksPerPip
```

| Clase | `ticksPerPip` | Ejemplos |
|---|---|---|
| Forex | `10` en 5/3 dígitos; `1` en 4/2 | EURUSD 5 díg → 10 t/pip; EURUSD 4 díg → 1; USDJPY 3 díg → 10; 2 díg → 1 |
| Metales, índices, stocks, crypto, futures, CFD | `1` | XAU 3 díg → `0.001/0.001`; US30 1 díg → `0.1/0.1`; US100 2 díg → `0.01/0.01` |
| Resto | `1` | — |

Sin `SYMBOL_DIGITS` se asume broker de 5 dígitos solo para forex (10 t/pip); en el
resto se deja 1 t/pip.

**Los valores los calcula el script MT5**: `SymbolSpecificationsToCSV.mq5` exporta
`SQX_DIGITS`, `SQX_TICK_STEP`, `SQX_TICKS_PER_PIP` y `SQX_PIP_SIZE` (misma lógica
que el exporter de SQX). Cuando el CSV trae estos campos, el mapper los usa tal cual
(fuente de verdad = datos del bróker); si faltan (CSV antiguo) aplica el fallback de
la tabla.

**Fuentes**: exporter oficial `Update_SQX_Instruments_information.mq5`
(`HowManyTicksAreIn1Pip = 10` solo para Forex, `1` en el resto; `TickStep_CALC =
10^-DIGITS`); doc QuantDataManager (*"Pip/Tick size … is usually 0.0001"*); foro
SQX *Deep explanation of instrument specifications*.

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
| 4 | `decimals` | `SYMBOL_DIGITS` (o `SQX_DIGITS`) directo; entrada de la que se deriva `tickStep = 10^-DIGITS`; va al `decimals` del XML | MQL5 `SYMBOL_DIGITS` |
| 5 | `pipTickSize` | `tickStep × ticksPerPip` (divisas: 10 t/pip en 5/3 dígitos; el resto: 1 t/pip). Si el CSV trae `SQX_PIP_SIZE`, se usa ese valor del bróker | exporter SQX (`Update_SQX_Instruments_information`) |
| 6 | `pointValueUSD` | ver *Point value* arriba | staff SQX + admin |
| 7 | `pipTickStep` | `10^-DIGITS` (o `SQX_TICK_STEP` si el CSV lo trae); mínimo cambio de precio | exporter SQX (`TickStep_CALC`) |
| 8 | `defaultSpreadPips` | `SYMBOL_SPREAD ÷ ticksPerPip` (editable por símbolo; refleja el spread *actual* del bróker — el script de referencia usa el P90 del histórico M1, que el CSV no aporta) | doc QDM: *"Default spread of the instrument in pips"*; foro: 41 puntos → 4.1 pips |
| 9 | `defaultSlippagePips` | `0` (editable por símbolo) | doc Settings-Data: *"Slippage in pips/ticks"*; CLI oficial `slippage="0"` |
| 10 | `minDistance` | `SYMBOL_TRADE_STOPS_LEVEL ÷ ticksPerPip` | doc Settings-Data: distancia mínima a precio = stops level |
| 11 | `orderSizeMultiplier` | `1` | CLI oficial `ordersizemultiplier=1`. El claim del foro "= contract size" es opinión de usuario, no staff |
| 12 | `orderSizeStep` | `SYMBOL_VOLUME_STEP` | foro *Volume step 0.5 BrentOil*: SQX 138 añadió "order size step" = volume step |
| 13 | `swapUse` | `swapMode ≠ 0 && (swapLong ≠ 0 || swapShort ≠ 0)` | — |
| 14 | `swapType` | según `SYMBOL_SWAP_MODE` (tabla abajo) | enum MQL5 oficial |
| 15 | `swapLongUSD` | valor en unidad nativa: `SYMBOL_SWAP_LONG` tal cual (points/% sin conversión) o $ convertido a USD solo en tipo money | doc Settings-Data: *"Swap in points: lot × SQ point value (contract size) × MT point value (digits) × rate × days"* |
| 16 | `swapShortUSD` | idem long | idem |
| 17 | `tripleSwapOn` | `DAYS[SYMBOL_SWAP_ROLLOVER3DAYS]` (0=Domingo) | MQL5: `ENUM_DAY_OF_WEEK`; ejemplo oficial EURUSD→WEDNESDAY |
| 18 | `rolloutHour` | `'23:00'` por defecto (editable por símbolo) | convención SQX |

---

## Mapeo de `SYMBOL_SWAP_MODE` (MQL5) → SQX

`SYMBOL_SWAP_LONG/SHORT` se expresan en la unidad que dice el modo (doc MQL5:
*"the method of swap calculation determines the units of measure"*).

| Modo | Nombre MQL5 | SQX `swapType` | Moneda para conversión FX |
|---|---|---|---|
| 0 | DISABLED | `disabled` | — |
| 1 | POINTS | `points` | — (en puntos, sin conversión) |
| 2 | CURRENCY_SYMBOL | `money` | base (`SYMBOL_CURRENCY_BASE`) |
| 3 | CURRENCY_MARGIN | `money` | margin (`SYMBOL_CURRENCY_MARGIN`) |
| 4 | CURRENCY_DEPOSIT | `money` | depósito (asumido USD → sin conversión) |
| 5 | CURRENCY_PROFIT | `money` | quote (`SYMBOL_CURRENCY_PROFIT`) |
| 6 | INTEREST_CURRENT | `percentage` | — (porcentaje crudo) |
| 7 | INTEREST_OPEN | `percentage` | — (porcentaje crudo) |
| 8/9 | REOPEN_* | `money` (por defecto) | — |

Solo el tipo `money` se convierte a USD (con `opts.fxRates`); `points` y
`percentage` se pasan al XML tal cual los da MT5, sin conversión de unidades ni FX.

Fórmulas de swap del doc oficial Settings-Data (las aplica SQX, el mapper solo
prepara los valores):

- **Points**: `cost = lot × pointValue × point × swapRate × days`
- **Money**: `cost = lot × swapRate × days`
- **Percent**: `cost = lot × pointValue × entryPrice × (rate% / 100 / 360) × days`

## Instruments.xml (broker profile)

`buildInstrumentsXml(bySymbol, broker, symbols?)` genera el texto del archivo
`Instruments.xml` que importa SQX (el que produce el script oficial
`Update_SQX_Instruments_information.ex5`).
`bySymbol` es el `{ symbol: resultado de mapSymbolToSqx() }` que ya arma la UI; `broker`
es `{ id, name, description, timezone, postfix, mtUse, spUse }`; `symbols` es una lista
opcional de símbolos a incluir (filtra `bySymbol` y respeta el orden pedido); si se
omite o viene vacía se incluyen todos. La UI expone esta selección con checkboxes
("Símbolos incluidos", con Todos/Ninguno).

- **`instrument`** = `mapped.instrument + broker.postfix` (p. ej. `XAUUSD + _exness`).
- **`dataType`** numérico (`DATATYPE_XML_INT`), verificado con el `Instruments.xml`
  oficial y los broker profiles de Exness: `1=Stock, 2=Futures, 3=Forex, 4=CFDs,
  5=ETF, 6=Index, 7=Crypto`. SQX no tiene "Commodities": los metales van en `3`
  (igual que `XAUUSD dataType="3"` en los archivos de referencia).
- **Números en formato Java** (`fmtJavaDouble`, = `Double.toString`): `0.0001 →
  1.0E-4`, `0.01 → 0.01`, `100 → 100.0`.
- **Swap** (`swapTypeXml`/`swapLongRaw`/`swapShortRaw`): SQX espera el valor en su
  unidad nativa — `points` para `SYMBOL_SWAP_MODE=1` (crudo de MT5, p. ej. `-599`),
  `money` para modos 2-5 (usa los valores ya convertidos a USD), `percentage` para
  6-7 (valor crudo).
- **`decimals`** = `SYMBOL_DIGITS` (fila `Digits` de la UI; alimenta `ticksPerPip` y
  el atributo `decimals` del XML).

El resto de atributos son constantes o campos ya documentados (`commissions` queda
en `None`, `orderSizeMultiplier=1.0`, `defaultSlippage=0.0`, `recognizedFromOrders=false`).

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
- **Pip/metales/índices**: replicamos el exporter oficial
  `Update_SQX_Instruments_information.mq5` (el "SQXInfoScript"), que da **1 tick/pip
  a todo lo que no sea Forex** — a diferencia del `Instruments.xml` de referencia de
  Exness, que usa 10 t/pip en algunos índices/metales. Si prefieres la convención de
  tu bróker, ajusta los valores `SQX_*` en el CSV o edítalos en la UI.
- **Commission model** se deja vacío a propósito (SQX lo rellena de otra fuente).
