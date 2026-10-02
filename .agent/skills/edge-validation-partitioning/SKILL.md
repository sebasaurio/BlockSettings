---
name: edge-validation-partitioning
description: >-
  Multi-dimensional quantitative data partitioning protocol for In-Sample (IIS/ISV)
  and Out-of-Sample (OOS) validation ranges in StrategyQuant X, enforcing dynamic
  Parquet discovery, inclusive boundary invariants, and decay evaluation thresholds.
---

# Edge Validation & Quantitative Data Partitioning Protocol (IIS / OOS)

This skill guides the quantitative design, calibration, and structural validation of **In-Sample Validation (IIS / ISV)** and **Out-of-Sample (OOS)** data partitions for StrategyQuant X (SQX) AlgoWizard and Custom Projects. It enforces dynamic Parquet discovery, the SQX inclusive boundary invariant, and statistical decay auditing.

---

## 1. Quantitative Foundations & The Dual-Risk Tradeoff

In algorithmic strategy generation via genetic programming and block mutation, data partitioning is the primary line of defense against data snooping, curve-fitting, and selection bias.

```
                      COMPLETE HISTORICAL DATA SPAN
 ┌───────────────────────────────────────────────────────────┬─────────────────────┐
 │               IIS (In-Sample / ISV)                       │     Pure OOS        │
 │       Evolutionary Search & Block Calibration             │   Blind Testing     │
 ├─────────────────────────────┬─────────────────────────────┤                     │
 │      In-In-Sample (IIS)     │   In-Sample Validation      │   DSR & Degradation │
 │   EvoInSamplePeriod (50-70%)│         (ISV)               │   Final Holdout     │
 └─────────────────────────────┴─────────────────────────────┴─────────────────────┘
 ▲                             ▲                             ▲                     ▲
 │                             │                             │                     │
 dateFrom                    Evo Split                     dateFrom              dateTo
 (IS Start)                                                (OOS Start)          (OOS End)
```

### The Fallacy of the Generic 70/30 Split

Applying a static "70% IS / 30% OOS" across all assets and timeframes introduces two severe statistical risks:

1. **Microstructural Obsolescence (Regime Decay):**
   On high-frequency/intraday timeframes (M1, M5, M15), execution dynamics, bid-ask spreads, and algorithmic order flow from 8–10 years ago are obsolete. Training an M15 model on 2012–2016 data forces the genetic algorithm to curve-fit extinct liquidity artifacts that possess zero out-of-sample predictability in modern markets.
2. **Small-Sample Bias (Statistical Underpowering):**
   On swing and macro timeframes (H4, D1, W1), bar density is low (e.g., 250 bars/year in D1). A 3-year history produces fewer than 40 total trades. Slicing off a 6-month OOS yields only 5–10 trades, completely invalidating Monte Carlo permutations, Deflated Sharpe Ratio (DSR) computations, and confidence intervals.

---

## 2. Multi-Dimensional Calibration Equations

Data span and OOS ratio are calibrated across 6 orthogonal dimensions:

$$\text{Span Total (Months)} = \text{SpanBase}(\text{TF}) \times M_{\text{asset}} \times M_{\text{mode}} \times M_{\text{kit}} \times M_{\text{objective}} \times M_{\text{direction}}$$

$$\text{Effective OOS Ratio} = \text{OOSBase}(\text{TF}) + \Delta_{\text{objective}} + \Delta_{\text{kit}}$$

$$\text{iis.dateTo} = \text{oos.dateFrom} - 1\text{ day (SQX Inclusive Invariant)}$$

---

## 3. The 6 Orthogonal Calibration Dimensions

### Dimension 1: Timeframe & Microstructural Half-Life

| Timeframe | Bars / Day | Ideal Total Span | Optimal IIS | Optimal OOS | SQX Precision | Half-Life Decay |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **M1** | 1,440 | 8 – 12 months | 6 – 9 months | 2 – 3 months | `Tick` | ~3 months |
| **M5** | 288 | 18 – 24 months | 14 – 19 months | 4 – 5 months | `1 Minute` | ~4.5 months |
| **M15** | 96 | **3 – 4.5 years** | **28 – 38 months** | **8 – 10 months** | `1 Minute` | ~7 months |
| **M30** | 48 | 4 – 5.5 years | 38 – 48 months | 10 – 12 months | `1 Minute` | ~9 months |
| **H1** | 24 | 5 – 7 years | 48 – 64 months | 12 – 16 months | `1 Minute` | ~14 months |
| **H4** | 6 | 8 – 10 years | 66 – 96 months | 18 – 24 months | `H1` | ~24 months |
| **D1** | 1 | 10 – 15 years | 96 – 144 months | 24 – 36 months | `D1` | ~36 months |
| **W1** | 0.14 | 15 – 22 years | 144 – 192 months | 36 – 48 months | `D1` | ~48 months |

### Dimension 2: Asset Class Archetype

- **Equity Indices (`index`: NAS100, US500, US30, GER40):**
  - *Secular Drift Hypothesis:* Long-term equity risk premium.
  - *IIS Mandate:* Must encompass at least one severe bear market (e.g. 2022 tech drawdown) to enforce drawdown resilience.
  - *OOS Mandate:* Must test recent elevated interest rate regime (2025–2026).
- **Cryptocurrencies (`crypto`: BTCUSD, ETHUSD):**
  - *4-Year Halving Cycle:* Bull mania $\rightarrow$ Winter (-80%) $\rightarrow$ Accumulation $\rightarrow$ Expansion. Operates 24/7/365.
  - *IIS Mandate:* For H1+, IIS must span all 4 phases (~48 months).
- **Commodities (`commodity`: XAUUSD, OIL, NATGAS):**
  - *Geopolitical Shocks & Physical Carry:* Long volatility compressions broken by geopolitical supply disruptions.
- **Forex (`forex_major`, `forex_minor`: EURUSD, USDJPY):**
  - *Macro Mean Reversion & Zero-Sum:* Stable spreads, interest rate carry divergences. Compact historical spans avoid obsolete peg/rate environments.

### Dimension 3: Operational Direction & Asymmetry

- **LONG:** Aligned with positive secular drift in equities/indices and crypto structural adoption.
- **SHORT:** Extreme payoff asymmetry. Equity drops are swift and violent with borrow/swap drag; crypto shorts face unlimited upside squeeze risk. Span multiplier is expanded ($+10\%$ to $+15\%$) to guarantee the edge is not an artifact of a single panic month.
- **BOTH:** Verifies short hedging rules do not cannibalize net secular growth.

### Dimension 4: Strategy Kit / Typology Archetype

- **Trend Following (`trend`):** Span $\times 1.15$, OOS Ratio $+0.02$, Min Trades $+25\%$. Moderate win rates ($35-45\%$) and high payoffs ($>2.5R$) require broad spans to cross prolonged consolidation regimes without overfitting.
- **Mean Reversion (`reversion`):** Span $\times 0.85$, OOS Ratio $-0.03$, Decay $\times 0.70$. High win rates ($>55-65\%$) exploit short-term inefficiencies that decay rapidly; requires high recency.
- **Breakout / Squeeze (`breakout`):** Span $\times 1.05$. Tests the transition from volatility compression to expansion; OOS must cross low-volume false breakout traps.
- **Volatility (`volatility`):** Span $\times 1.05$, OOS Ratio $+0.01$. Models volatility clusters and requires multiple regime transitions between low, normal, and high volatility.

### Dimension 5: Account Philosophy & Objective

- **Prop Firm Pass (`prop_pass`):** Short sprint (30–90 days). OOS focused on immediate recency (3–6 months) to ensure edge is firing *today*.
- **Prop Firm Keep (`prop_keep`):** Consistent payouts. Extended OOS (8–14 months) auditing daily drawdown limit survival.
- **Institutional (`institutional`):** Multiannual capital preservation. Total span $\times 1.20$, OOS 12–24 months, target DSR $\ge 0.95$.
- **Convexity & Tail Hunter (`convexity_tail`):** Outlier payoffs ($>3.5R$). Total span $\times 1.25$, OOS 10–24 months to capture rare distribution tail events.
- **Machine Gun Intraday (`machine_gun`):** High frequency, rapid decay. Total span $\times 0.85$, OOS 2.5–5 months.
- **Breakeven Focused (`breakeven_focused`):** Verifies fast BE triggers do not prematurely strangle winners during friction and spread expansions.
- **News Safe (`news_safe`):** Total span $\times 1.15$, OOS 8–18 months to cross dozens of high-impact releases (NFP, CPI, rate decisions).

### Dimension 6: Internal Evolution Ratio (`EvoInSamplePeriod`)

- Configures internal genetic selection:
  - Standard / Pass: `50%`
  - Drawdown Protection / Keep: `55%`
  - Institutional / Runners: `60% – 65%`
  - Position / Macro: `75% – 80%`

---

## 4. Dynamic Parquet Metadata Discovery

Never hardcode arbitrary static backtest cutoff dates. Always extract exact date boundaries directly from the local Parquet storage.

### Binary Thrift Footer Inspection Protocol

1. Read the final 4 bytes of the file and verify the magic header `PAR1` (`0x50 0x41 0x52 0x31`).
2. Read the 4-byte unsigned little-endian metadata length located at `length - 8`.
3. Scan Thrift dictionary descriptors for column names (`timestamp`, `time`, `datetime`, `date`) and extract physical INT64 timestamp minimum and maximum values without deserializing row data.
4. Normalize millisecond, microsecond, or nanosecond timestamps to ISO UTC dates and SQX date format (`YYYY.MM.DD`).
5. Wire via `computeValidationRanges({ sym, tf, useParquetRange: true })` to consume **100% of the available historical dataset**.

---

## 5. StrategyQuant X Boundary Invariant & XML Schema

SQX date ranges are **inclusive**. To avoid testing the exact same day in both training and blind validation:

$$\text{iis.dateTo} = \text{oos.dateFrom} - 1\text{ day}$$

### Canonical XML Generation

```xml
<OutOfSample showGraph="true">
  <Range dateFrom="2020.01.01" dateTo="2025.12.31" type="isv" />
  <Range dateFrom="2026.01.01" dateTo="2026.10.02" />
</OutOfSample>
```

```xml
<Setup dateFrom="2020.01.01" dateTo="2026.10.02" testPrecision="1" session="No Session">
  <Chart symbol="NAS100" timeframe="M15" />
</Setup>
```

> [!CAUTION]
> Ensure `<Setup>` terminates cleanly with `</Setup>`. Never emit orphan tags like `</OutOfSample>` inside the setup definition.

---

## 6. Blind OOS Decay Evaluation Thresholds

When evaluating strategies generated against the sequestered OOS holdout:

$$\text{Degradation Ratio} = \frac{\text{Sharpe}_{\text{OOS}}}{\text{Sharpe}_{\text{IS}}}$$

| Degradation Ratio | Health Classification | Action / Decision |
| :---: | :---: | :--- |
| $\ge 0.70$ | **`ROBUST_EDGE`** | Exceptional edge stability. Candidate accepted for Monte Carlo and WFM stress tests. |
| $0.35 - 0.70$ | **`MODERATE_DEGRADATION`** | Expected degradation under real friction. Candidate accepted subject to drawdown limits. |
| $< 0.35$ or $\text{PnL}_{\text{OOS}} \le 0$ | **`OVERFITTED_FAILURE`** | Severe curve-fit failure. Discard candidate immediately; do not optimize further. |
