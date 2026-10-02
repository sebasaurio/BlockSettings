# RANGOS_VALIDACION_IIS_OOS — Partición Cuantitativa de Validación y Testeo

Documento de referencia para la definición matemática y cuantitativa de las particiones
**In-Sample (IIS / ISV)** y **Out-of-Sample (OOS)** en el **Block Settings Generator (BSG)**
y su integración en proyectos de **StrategyQuant X (SQX)**.

---

## 1. Fundamentos: ¿Qué es IIS y OOS y por qué NO pueden ser genéricos?

En el desarrollo sistemático de estrategias de trading algorítmico mediante búsqueda genética
y minería de bloques, la partición de datos históricos es el filtro defensivo primario contra
el sobreajuste (data mining bias y curve-fitting).

```
                      HISTORIAL COMPLETO DE DATOS
 ┌───────────────────────────────────────────────────────────┬─────────────────────┐
 │               IIS (In-Sample / ISV)                       │     OOS Puro        │
 │           Espacio de Evolución y Calibración              │   Testeo Ciego      │
 ├─────────────────────────────┬─────────────────────────────┤                     │
 │      In-In-Sample (IIS)     │   In-Sample Validation      │   Degradación DSR   │
 │   EvoInSamplePeriod (50-70%)│         (ISV)               │   Holdout Final     │
 └─────────────────────────────┴─────────────────────────────┴─────────────────────┘
 ▲                             ▲                             ▲                     ▲
 │                             │                             │                     │
 dateFrom                    Corte Evo                     dateFrom             dateTo
 (Inicio IS)                                               (Inicio OOS)       (Fin OOS)
```

### Definiciones Formales

1. **IIS (In-Sample / In-Sample Validation - ISV):**
   - Espacio en el que el motor genético de AlgoWizard o Custom Projects evalúa candidatos, recombina reglas de entrada/salida y ajusta parámetros.
   - En SQX se representa en el nodo XML:
     `<Range dateFrom="YYYY.MM.DD" dateTo="YYYY.MM.DD" type="isv" />`
   - El ratio `<EvoInSamplePeriod ratio="50" />` determina qué fracción de este bloque se usa para la selección de progenitores y mutación genética versus validación de ranking preliminar.

2. **OOS (Out-of-Sample Puro):**
   - Muestra de datos estrictamente reservada (holdout ciego) que el algoritmo genético **jamás** observa durante la generación.
   - En SQX se representa sin tipo o como rango complementario:
     `<Range dateFrom="YYYY.MM.DD" dateTo="YYYY.MM.DD" />`
   - Evalúa el **ratio de degradación** ($\text{Sharpe}_{\text{OOS}} / \text{Sharpe}_{\text{IS}}$):
     - $\ge 0.70$: `ROBUST_EDGE` (Preservación excelente).
     - $0.35 - 0.70$: `MODERATE_DEGRADATION` (Aceptable).
     - $< 0.35$ o PnL $< 0$: `OVERFITTED_FAILURE` (Descarte automático).

### El Error del "Ratio Genérico Único" (70/30)

Muchos desarrolladores aplican arbitrariamente un corte estático de "70% IS / 30% OOS" sin importar el activo ni la temporalidad. Esto es cuantitativamente erróneo por dos riesgos antagónicos:

1. **Obsolescencia Microestructural (Regime Decay):**
   En temporalidades ultrarrápidas (M1, M5, M15), la dinámica de spreads, algoritmos de alta frecuencia (HFT) y liquidez de mercado de hace 8 o 10 años ya no existe. Entrenar un modelo de M15 con datos de 2012–2016 fuerza al optimizador a curve-fittear anomalías extintas que ya no tienen predictibilidad en los mercados modernos.
2. **Submuestreo Estadístico (Small-Sample Bias):**
   En temporalidades swing o macro (H4, D1, W1), una barra representa 4 a 24 horas de negociación. Un periodo de 3 años en D1 solo tiene ~750 barras y genera menos de 40 operaciones. Si se aplica un OOS de 6 meses, se testea sobre apenas 5 a 10 trades, invalidando la significancia estadística y los análisis de Monte Carlo.

---

## 2. Matriz Multi-Dimensional de Calibración

El generador calibra los horizontes óptimos según 5 dimensiones simultáneas:

$$\text{Span Total} = \text{SpanBase}(\text{TF}) \times M_{\text{activo}} \times M_{\text{filosofía}} \times M_{\text{dirección}}$$
$$\text{OOS Ratio} = \text{OOSBase}(\text{TF}) + \Delta_{\text{filosofía}}$$

### A. Dimensión Timeframe: Densidad y Vida Media

| Timeframe | Barras / Día | Historial Óptimo | IIS Óptimo | OOS Óptimo | Precisión SQX | Vida Media (Decay) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **M1** | 1,440 | 8 – 12 meses | 6 – 9 meses | 2 – 3 meses | `Tick` | ~3 meses |
| **M5** | 288 | 18 – 24 meses | 14 – 19 meses | 4 – 5 meses | `1 Minute` | ~4.5 meses |
| **M15** | 96 | **3 – 4.5 años** | **28 – 38 meses** | **8 – 10 meses** | `1 Minute` | ~7 meses |
| **M30** | 48 | 4 – 5.5 años | 38 – 48 meses | 10 – 12 meses | `1 Minute` | ~9 meses |
| **H1** | 24 | 5 – 7 años | 48 – 64 meses | 12 – 16 meses | `1 Minute` | ~14 meses |
| **H4** | 6 | 8 – 10 años | 66 – 96 meses | 18 – 24 meses | `H1` | ~24 meses |
| **D1** | 1 | 10 – 15 años | 96 – 144 meses | 24 – 36 meses | `D1` | ~36 meses |
| **W1** | 0.14 | 15 – 22 años | 144 – 192 meses | 36 – 48 meses | `D1` | ~48 meses |

---

### B. Dimensión Arquetipo de Mercado

1. **Índices Bursátiles (`index`: NAS100, US500, US30, GER40):**
   - **Tesis de Deriva Secular:** La renta variable posee un sesgo alcista intrínseco (equity risk premium).
   - **Requisito IIS:** El periodo IIS **debe incluir** al menos una contracción bajista prolongada (por ejemplo, el ciclo de ajuste monetario e inflación de 2022, donde NAS100 cayó -35%) para garantizar que el modelo no sea simplemente un "comprador ingenuo en mercado alcista".
   - **OOS:** Debe centrarse en el régimen reciente con tasas altas y valoración moderna (2025–2026).

2. **Criptoactivos (`crypto`: BTCUSD, ETHUSD):**
   - **Ciclo Cuatrienal de Halving:** Los criptoactivos se rigen por fases regulares de ~4 años (Bull parabólico $\rightarrow$ Criptoinvierno -80% $\rightarrow$ Acumulación $\rightarrow$ Pre-Halving).
   - **Requisito IIS:** Para H1+, el IIS debe abarcar idealmente un ciclo completo (~48 meses). Para M15, al menos 2.5–3 años para ver transiciones de régimen.

3. **Materias Primas & Metales (`commodity`: XAUUSD, OIL, NATGAS):**
   - **Dinámica Geopolítica:** Shocks de oferta/guerra y largos periodos de compresión lateral seguidos de expansiones súbitas.
   - **Requisito IIS:** Debe balancear compresión y volatilidad desatada (2020 Covid, 2022 guerra, 2024 récords históricos en Oro).

4. **Forex (`forex_major`, `forex_minor`: EURUSD, USDJPY):**
   - **Reversión a la Media & Tasas:** Divisas con equilibrio de largo plazo y tendencias ligadas a divergencia de bancos centrales (ej. Carry Trade en JPY).
   - **Spreads Estables:** Permite timeframes más cortos sin riesgo de spikes artificiales por comisiones.

---

### C. Dimensión Dirección Operativa (LONG vs SHORT)

- **LONG en Índices:** Alineado con la tendencia de largo plazo. El riesgo reside en los Drawdowns de caídas bruscas.
- **SHORT en Índices:** Asimetría extrema. Las caídas son rápidas, volátiles y de corta duración, pagando además costo de swap/financiamiento. El generador amplía el historial en un +10% para los modelos `short` sobre índices, asegurando que el edge no provenga de un único evento aislado de pánico.
- **BOTH (Bidireccional):** Valida paridad de aciertos entre ambos lados sin canibalización mutua.

---

### D. Dimensión Filosofía y Objetivo de Cuenta

| Objetivo | Filosofía Cuantitativa | OOS Enfoque | OOS Duración | Evo Ratio | Racionalidad |
|---|---|---|---|:---:|---|
| `prop_pass` | **Sprint de Evaluación (30-90 días)** | Recencia Inmediata | **3 – 6 meses** | 50% | Evalúa si la ventaja está en racha positiva HOY. |
| `prop_keep` | **Consistencia y Payouts** | Robustez de Drawdown | **8 – 14 meses** | 55% | Prueba que el Drawdown diario no viole el límite del 2-4%. |
| `institutional`| **Preservación y DSR ≥ 0.95** | Multianual | **12 – 24 meses** | 60% | Span extendido (+20%) para verificar robustez estocástica. |
| `machine_gun` | **Alto Turnover Intradía** | Microestructura Rápida | **2.5 – 5 meses** | 50% | Historial compacto (-15%); evita spreads obsoletos. |
| `convexity_tail`| **Payoffs > 3.5R (Runners)** | Eventos de Cola | **10 – 24 meses** | 65% | Span extendido (+25%); los eventos raros exigen más años. |
| `high_winrate`| **Alta Tasa de Acierto (>55%)** | Regularidad | **4 – 8 meses** | 50% | Valida que el win rate se sostenga en OOS. |

---

## 3. Invariante de Frontera SQX y Estructura XML

En StrategyQuant X, las fechas de los rangos son **inclusivas**. Si un rango termina el `2026.06.25` y el siguiente comienza el `2026.06.25`, la barra de ese día pertenecería simultáneamente a ambas particiones, corrompiendo la pureza del test ciego.

> [!IMPORTANT]
> **Invariante SQX:** El fin del In-Sample (`iis.dateTo`) debe situarse **exactamente 1 día antes** del inicio del Out-of-Sample (`oos.dateFrom`):
>
> $$\text{iis.dateTo} = \text{oos.dateFrom} - 1\text{ día}$$

### Snippet XML Canónico Generado por BSG

```xml
<OutOfSample showGraph="true">
  <Range dateFrom="2023.01.01" dateTo="2026.03.31" type="isv" />
  <Range dateFrom="2026.04.01" dateTo="2026.09.24" />
</OutOfSample>
```

Y en el setup del backtest:

```xml
<Setup dateFrom="2023.01.01" dateTo="2026.09.24" testPrecision="1" session="No Session">
  <Chart symbol="NAS100" timeframe="M15" />
</Setup>
```

---

## 4. Ejemplos Comparativos Reales

### Caso 1: NAS100 — M15 vs H1 (Ambos en `LONG`, objetivo `prop_pass`)

- **M15:**
  - Historial: `2023.03.15` $\rightarrow$ `2026.09.24` (42 meses, ~3.5 años).
  - IIS: `2023.03.15` $\rightarrow$ `2026.04.24` (37 meses / 88%).
  - OOS: `2026.04.25` $\rightarrow$ `2026.09.24` (5 meses / 12%).
  - *Razón:* M15 produce 96 barras/día (~80,000 barras). 3.5 años capturan el mercado alcista tecnológico moderno con precisión de 1 minuto sin cargar datos de 2018 con microestructura obsoleta.
- **H1:**
  - Historial: `2020.01.01` $\rightarrow$ `2026.09.24` (76 meses, ~6.3 años).
  - IIS: `2020.01.01` $\rightarrow$ `2026.04.24` (71 meses / 93%).
  - OOS: `2026.04.25` $\rightarrow$ `2026.09.24` (5 meses / 7%).
  - *Razón:* H1 solo produce 24 barras/día; necesita cruzar desde 2020 (Covid y recuperación) y 2022 (Bear market) para acumular más de 300 operaciones válidas.

### Caso 2: NAS100 H1 — `prop_pass` vs `institutional`

- **`prop_pass`:**
  - IIS: ~71 meses | OOS: ~5 meses.
  - *Foco:* Probar que la estrategia tiene racha ganadora hoy para superar el examen de fondeo.
- **`institutional`:**
  - Span: ~91 meses (+20% historial).
  - IIS: ~73 meses | OOS: ~18 meses.
  - *Foco:* OOS de año y medio para auditar ratios Sortino y DSR $\ge 0.95$ ante inversores institucionales.

---

## 5. API y Código Fuente

- **Módulo Principal:** `data/bsg-core/validation.mjs`
- **Barrel:** `data/bsg-core/index.mjs` $\rightarrow$ `data/dist/bsg-core.js` (`window.BSG_CORE`)
- **API Preview:** `src/api/calibrate/preview.js` expone el campo `validation` en la respuesta JSON.
- **UI:** Pestaña **🔬 Validación (IIS/OOS)** en `index.html` con renderizado reactivo del timeline dual, métricas de barras y botón de copia directa de XML.
- **Tests de Calibración:** `tests/test_validation_ranges.mjs` (100% assertions passed).
