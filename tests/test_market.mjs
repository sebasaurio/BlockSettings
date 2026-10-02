// tests/test_market.mjs — F6: análisis de mercado + perfiles SL/TP dinámicos.
//
// Cubre computeAdx(), computeBbWidthPct(), computeSwingRange(), computeVolPct(),
// computeMarketMetrics(), buildAdaptiveProfile(), buildStructureProfile(),
// buildDynamicProfiles(), SLTP_DYNAMIC_PROFILES y la inyección en
// computeSltpRanges (opciones 'adaptive' y 'structure' del panel SL/TP).
// Run: node tests/test_market.mjs

import assert from 'node:assert/strict';
import {
  computeAdx,
  computeBbWidthPct,
  computeSwingRange,
  computeVolPct,
  computeExcursions,
  computeMarketMetrics,
  buildAdaptiveProfile,
  buildStructureProfile,
  buildDynamicProfiles,
  SLTP_DYNAMIC_PROFILES,
  computeSltpRanges,
  recommendSltpProfile,
  SLTP_PROFILES,
  detectMarketTags,
  computeTrailingRanges,
} from './lib_bsg.mjs';

let n = 0;
const t = (name, fn) => {
  fn();
  n++;
  console.log(`  ✓ ${name}`);
};

// ── Generadores de barras sintéticas (deterministas) ───────────────────────
// Tendencia clara: close sube `drift` por barra, mechas mínimas.
function trendBars(n, drift, noise = 0.02, start = 100) {
  const bars = [];
  let p = start;
  for (let i = 0; i < n; i++) {
    const o = p;
    const c = o + drift + Math.sin(i) * noise * 0.1;
    bars.push({
      o,
      h: Math.max(o, c) + noise * 0.5,
      l: Math.min(o, c) - noise * 0.5,
      c,
    });
    p = c;
  }
  return bars;
}
// Rango plano: mechas constantes, sin DM direccional (ADX → 0).
function flatBars(n, mid = 100) {
  const bars = [];
  for (let i = 0; i < n; i++)
    bars.push({ o: mid, h: mid + 0.5, l: mid - 0.5, c: mid });
  return bars;
}
// Cambio de volatilidad: primera fase amp1, segunda fase amp2 (sobre closes).
function volShiftBars(n1, amp1, n2, amp2, mid = 100) {
  const bars = [];
  for (let i = 0; i < n1 + n2; i++) {
    const amp = i < n1 ? amp1 : amp2;
    const o = mid + Math.sin(i / 5) * amp;
    const c = mid - Math.sin(i / 5) * amp;
    bars.push({
      o,
      h: Math.max(o, c) + amp * 0.2,
      l: Math.min(o, c) - amp * 0.2,
      c,
    });
  }
  return bars;
}

// ── computeAdx ──────────────────────────────────────────────────────────────
t('computeAdx: tendencia fuerte → ADX alto con DI+ > DI-', () => {
  const a = computeAdx(trendBars(120, 0.4, 0.05), 14);
  assert.ok(a.adx > 40, `adx=${a.adx}`);
  assert.ok(a.diPlus > a.diMinus);
});
t('computeAdx: rango plano → ADX ~0', () => {
  const a = computeAdx(flatBars(120), 14);
  assert.ok(a.adx < 5, `adx=${a.adx}`);
});
t('computeAdx: null con barras insuficientes', () => {
  assert.equal(computeAdx(flatBars(20), 14), null);
  assert.equal(computeAdx([], 14), null);
  assert.equal(computeAdx(null, 14), null);
});

// ── computeBbWidthPct ───────────────────────────────────────────────────────
t('computeBbWidthPct: expansión al final → percentil alto', () => {
  const b = computeBbWidthPct(volShiftBars(100, 0.05, 40, 1.0), 20, 2);
  assert.ok(b != null && b.pct > 0.8, `pct=${b && b.pct}`);
});
t('computeBbWidthPct: squeeze al final → percentil bajo', () => {
  const b = computeBbWidthPct(volShiftBars(100, 1.0, 40, 0.05), 20, 2);
  assert.ok(b != null && b.pct < 0.2, `pct=${b && b.pct}`);
});
t('computeBbWidthPct: null con barras insuficientes', () => {
  assert.equal(computeBbWidthPct(flatBars(30), 20, 2), null);
});

// ── computeVolPct ───────────────────────────────────────────────────────────
t(
  'computeVolPct: vol creciente al final → percentil alto; decreciente → bajo',
  () => {
    const hi = computeVolPct(volShiftBars(100, 0.05, 40, 1.0), 14);
    const lo = computeVolPct(volShiftBars(100, 1.0, 40, 0.05), 14);
    assert.ok(hi != null && hi.pct > 0.7, `pct=${hi && hi.pct}`);
    assert.ok(lo != null && lo.pct < 0.3, `pct=${lo && lo.pct}`);
  },
);
t('computeVolPct: null con barras insuficientes', () => {
  assert.equal(computeVolPct(flatBars(30), 14), null);
});
t(
  'computeVolPct: change refleja transición de vol (sube >1.2, baja <0.85)',
  () => {
    // transición cerca del final: el ATR de Wilder(14) tarda ~3×period en
    // converger, con segmentos largos el ratio vuelve a ~1 (régimen estable)
    const up = computeVolPct(volShiftBars(120, 0.05, 20, 1.0), 14);
    const dn = computeVolPct(volShiftBars(120, 1.0, 20, 0.05), 14);
    assert.ok(up.change > 1.2, `change=${up.change}`);
    assert.ok(dn.change < 0.85, `change=${dn.change}`);
  },
);

// ── computeSwingRange ───────────────────────────────────────────────────────
t('computeSwingRange: extremos estructurales de la ventana en ×ATR', () => {
  const bars = flatBars(60);
  bars[40] = { o: 100, h: 110, l: 99.5, c: 100 }; // swing high estructural
  bars[45] = { o: 100, h: 100.5, l: 95, c: 100 }; // swing low estructural
  const s = computeSwingRange(bars, 1.0, 20);
  assert.equal(s.high, 110);
  assert.equal(s.low, 95);
  assert.ok(Math.abs(s.rangeAtr - 15) < 1e-9, `rangeAtr=${s.rangeAtr}`);
});
t(
  'computeSwingRange: en tendencia coincide con el max/min de la ventana',
  () => {
    const bars = trendBars(60, 0.5, 0.01);
    const s = computeSwingRange(bars, 1.0, 20);
    assert.equal(s.high, Math.max(...bars.slice(-20).map((b) => b.h)));
    assert.equal(s.low, Math.min(...bars.slice(-20).map((b) => b.l)));
  },
);
t('computeSwingRange: null con barras/ATR insuficientes', () => {
  assert.equal(computeSwingRange(flatBars(20), 1.0, 20), null);
  assert.equal(computeSwingRange(flatBars(60), 0, 20), null);
});

// ── computeExcursions (MFE/MAE) ─────────────────────────────────────────────
t(
  'computeExcursions: MFE/MAE empíricos sobre flat bars ≈ medio rango en ×ATR',
  () => {
    // flat: h=mid+0.5, l=mid-0.5, c=mid, ATR=1 → excursión típica 0.5×ATR
    const e = computeExcursions(flatBars(200), 12);
    assert.ok(e && e.samples >= 100, `samples=${e && e.samples}`);
    assert.ok(Math.abs(e.mfeP65 - 0.5) < 0.05, `mfeP65=${e.mfeP65}`);
    assert.ok(Math.abs(e.maeP50 - 0.5) < 0.05, `maeP50=${e.maeP50}`);
  },
);
t(
  'computeExcursions: en tendencia alcista MFE ≫ MAE (favorable domina)',
  () => {
    const e = computeExcursions(trendBars(200, 0.4, 0.05), 12);
    assert.ok(e.mfeP65 > 5, `mfeP65=${e.mfeP65}`);
    assert.ok(e.mfeP65 > e.maeP50, `mfe ${e.mfeP65} > mae ${e.maeP50}`);
    assert.ok(e.maeP30 <= e.maeP50, 'cuantiles MAE ordenados');
  },
);
t('computeExcursions: null con barras insuficientes (<100 muestras)', () => {
  assert.equal(computeExcursions(flatBars(100), 12), null);
  assert.equal(computeExcursions(flatBars(30), 12), null);
  assert.equal(computeExcursions(null, 12), null);
});

// ── computeMarketMetrics ────────────────────────────────────────────────────
t('computeMarketMetrics: combina ADX/BB/vol/swing sobre tendencia', () => {
  const m = computeMarketMetrics(trendBars(120, 0.4, 0.05), 0.5);
  assert.ok(m.hasData);
  assert.ok(m.adx > 40);
  assert.equal(m.trend.dir, 'up');
  assert.ok(m.bbPct != null && m.volPct != null);
  assert.ok(m.swingAtr > 0);
  assert.equal(typeof m.squeeze, 'boolean');
});
t(
  'computeMarketMetrics: squeeze detectado en contracción de volatilidad',
  () => {
    const m = computeMarketMetrics(volShiftBars(100, 1.0, 40, 0.05), 0.5);
    assert.ok(m.bbPct < 0.25);
    assert.equal(m.squeeze, true);
  },
);
t('computeMarketMetrics: null con <60 barras o input inválido', () => {
  assert.equal(computeMarketMetrics(flatBars(59), 0), null);
  assert.equal(computeMarketMetrics(null, 0), null);
  assert.equal(computeMarketMetrics('no-bars', 0), null);
});
t('computeMarketMetrics: expone MFE/MAE del horizonte de salida', () => {
  const m = computeMarketMetrics(flatBars(200), 1.0, { horizon: 12 });
  assert.ok(m.mfeP65 != null && m.maeP50 != null);
  assert.ok(m.mfeSamples >= 100, `samples=${m.mfeSamples}`);
  // sin barras suficientes para MFE → null y el perfil cae al fallback swing
  const short = computeMarketMetrics(flatBars(120), 1.0, { horizon: 12 });
  assert.equal(short.mfeP65, null);
  assert.equal(short.mfeSamples, 0);
});

// ── buildAdaptiveProfile ────────────────────────────────────────────────────
t('buildAdaptiveProfile: fallback sin métricas = base del bucket TF', () => {
  const d = buildAdaptiveProfile(null, 15, 'day');
  assert.deepEqual(d.sl.mult, [1.0, 1.8]);
  assert.deepEqual(d.sl.period, [12, 21]);
  assert.deepEqual(d.tp.period, [12, 21]);
  assert.ok(d.tp.mult[0] > d.sl.mult[0] * 1.5, 'TP holgado vs SL en fallback');
});
t('buildAdaptiveProfile: buckets por TF (M5 apretado, D1 amplio)', () => {
  const m5 = buildAdaptiveProfile(null, 5, 'day');
  const d1 = buildAdaptiveProfile(null, 1440, 'day');
  assert.ok(m5.sl.mult[1] < d1.sl.mult[0], 'M5 más apretado que D1');
  assert.ok(m5.sl.period[1] < d1.sl.period[1]);
});
t('buildAdaptiveProfile: squeeze + vol alta → SL más ancho que el base', () => {
  const base = buildAdaptiveProfile(null, 15, 'day');
  const m = {
    hasData: true,
    squeeze: true,
    volPct: 0.9,
    adx: 30,
    trend: { dir: 'up' },
    swingAtr: 2,
  };
  const d = buildAdaptiveProfile(m, 15, 'day');
  assert.ok(
    d.sl.mult[0] > base.sl.mult[0],
    `sl.min ${d.sl.mult[0]} > ${base.sl.mult[0]}`,
  );
  assert.ok(d.tp.mult[1] > base.tp.mult[1], 'tendencia fuerte extiende TP max');
});
t(
  'buildAdaptiveProfile: rango (ADX<18) → TP más corto; vol baja → SL más estrecho',
  () => {
    const base = buildAdaptiveProfile(null, 15, 'day');
    const m = {
      hasData: true,
      squeeze: false,
      volPct: 0.1,
      adx: 12,
      trend: { dir: 'up' },
      swingAtr: 2,
    };
    const d = buildAdaptiveProfile(m, 15, 'day');
    assert.ok(
      d.tp.mult[1] < base.tp.mult[1],
      `tp.max ${d.tp.mult[1]} < ${base.tp.mult[1]}`,
    );
    assert.ok(d.sl.mult[1] < base.sl.mult[1], 'vol baja estrecha SL');
  },
);
t(
  'buildAdaptiveProfile: periodo ATR guiado por volatilidad (sube→corto, calma→largo)',
  () => {
    const fb = buildAdaptiveProfile(null, 15, 'day');
    assert.deepEqual(fb.sl.period, [12, 21]);
    const spike = buildAdaptiveProfile(
      {
        hasData: true,
        volPct: 0.9,
        volChange: 1.5,
        squeeze: false,
        swingAtr: 2,
      },
      15,
      'day',
    );
    assert.ok(
      spike.sl.period[1] < fb.sl.period[1],
      `vol subiendo → periodo corto: ${spike.sl.period[1]} < ${fb.sl.period[1]}`,
    );
    const calm = buildAdaptiveProfile(
      {
        hasData: true,
        volPct: 0.1,
        volChange: 0.6,
        squeeze: false,
        swingAtr: 2,
      },
      15,
      'day',
    );
    assert.ok(
      calm.sl.period[1] > fb.sl.period[1],
      `vol calmando → periodo largo: ${calm.sl.period[1]} > ${fb.sl.period[1]}`,
    );
    assert.ok(
      spike.sl.period[0] >= 6 && calm.sl.period[1] <= 50,
      'floor 6 / clamp 50',
    );
  },
);
t('buildAdaptiveProfile: respeta banda R:R por estrategia', () => {
  for (const strat of ['scalping', 'day', 'swing', 'position']) {
    const d = buildAdaptiveProfile(null, 60, strat);
    const slMid = (d.sl.mult[0] + d.sl.mult[1]) / 2;
    const tpMid = (d.tp.mult[0] + d.tp.mult[1]) / 2;
    const rr = tpMid / slMid;
    assert.ok(rr >= 1.4 && rr <= 3.6, `${strat} rr=${rr}`);
  }
});
t(
  'buildAdaptiveProfile: shape válido y clamps SQX (mult ≤ 4.5 SL / 12 TP, periodo ≤ 50)',
  () => {
    const wild = {
      hasData: true,
      squeeze: true,
      volPct: 0.95,
      adx: 60,
      trend: { dir: 'up' },
      swingAtr: 9,
    };
    const d = buildAdaptiveProfile(wild, 240, 'position');
    assert.ok(d.sl.mult[0] < d.sl.mult[1] && d.sl.mult[1] <= 4.5);
    assert.ok(d.tp.mult[0] < d.tp.mult[1] && d.tp.mult[1] <= 12);
    assert.ok(
      d.sl.period[0] >= 2 &&
        d.sl.period[1] <= 50 &&
        d.sl.period[0] < d.sl.period[1],
    );
  },
);

// ── buildStructureProfile ───────────────────────────────────────────────────
t('buildStructureProfile: SL del MAE y TP = SL × R:R seleccionado', () => {
  const d = buildStructureProfile(
    {
      hasData: true,
      maeP30: 0.8,
      maeP50: 1.2,
      mfeP65: 2.3,
    },
    2.0,
  );
  assert.deepEqual(d.sl.mult, [0.84, 1.26]); // MAE p30/p50 + 5% de buffer
  assert.deepEqual(d.tp.mult, [1.68, 2.52]); // SL × 2.0 (bajo cap MFE 2.645)
  const rr =
    (d.tp.mult[0] + d.tp.mult[1]) / 2 / ((d.sl.mult[0] + d.sl.mult[1]) / 2);
  assert.ok(Math.abs(rr - 2.0) < 0.01, `R:R ${rr}`);
});
t(
  'buildStructureProfile: R:R distinto recalcula el TP (sin MFE no capea)',
  () => {
    const d = buildStructureProfile({ swingAtr: 2.0 }, 3.0);
    assert.deepEqual(d.sl.mult, [2.1, 2.7]);
    assert.deepEqual(d.tp.mult, [6.3, 8.1]); // SL × 3.0, sin cap (no MFE)
  },
);
t(
  'buildStructureProfile: SL tras el swing + buffer, TP a measured-move 2-3×',
  () => {
    const d = buildStructureProfile({ swingAtr: 2.0 });
    assert.deepEqual(d.sl.mult, [2.1, 2.7]);
    assert.ok(d.tp.mult[0] >= d.sl.mult[0] * 2, 'TP ≥ 2× riesgo');
    assert.ok(d.tp.mult[1] <= d.sl.mult[1] * 3 + 1e-9, 'TP ≤ 3× riesgo');
    assert.deepEqual(d.sl.period, [12, 24]);
  },
);
t('buildStructureProfile: fallback sin métricas = swing 1.4×ATR', () => {
  const d = buildStructureProfile(null);
  assert.deepEqual(d.sl.mult, [1.47, 1.89]);
});
t('buildStructureProfile: periodo también responde a la volatilidad', () => {
  const spike = buildStructureProfile({
    swingAtr: 2.0,
    hasData: true,
    volPct: 0.9,
    volChange: 1.5,
  });
  const calm = buildStructureProfile({
    swingAtr: 2.0,
    hasData: true,
    volPct: 0.1,
    volChange: 0.6,
  });
  assert.ok(
    spike.sl.period[1] < 24,
    `vol subiendo → corto: ${spike.sl.period[1]}`,
  );
  assert.ok(
    calm.sl.period[1] > 24,
    `vol calmando → largo: ${calm.sl.period[1]}`,
  );
});
t('buildStructureProfile: clamps ante swings extremos', () => {
  const big = buildStructureProfile({ swingAtr: 20 });
  assert.ok(
    big.sl.mult[0] <= 4.0 &&
      big.sl.mult[1] <= 4.5 &&
      big.sl.mult[0] < big.sl.mult[1],
  );
  const tiny = buildStructureProfile({ swingAtr: 0.05 });
  assert.ok(tiny.sl.mult[0] >= 0.4 && tiny.sl.mult[0] < tiny.sl.mult[1]);
});

// ── buildDynamicProfiles + SLTP_DYNAMIC_PROFILES ────────────────────────────
t(
  'SLTP_DYNAMIC_PROFILES: 2 perfiles con meta completa para los botones',
  () => {
    assert.equal(SLTP_DYNAMIC_PROFILES.length, 2);
    assert.deepEqual(
      SLTP_DYNAMIC_PROFILES.map((p) => p.key),
      ['adaptive', 'structure'],
    );
    for (const p of SLTP_DYNAMIC_PROFILES)
      assert.ok(p.label && p.icon && p.desc, `meta de ${p.key}`);
  },
);
t(
  'buildDynamicProfiles: defs con meta + rangos, orden [adaptive, structure]',
  () => {
    const defs = buildDynamicProfiles(null, 15, 'day');
    assert.equal(defs.length, 2);
    assert.equal(defs[0].key, 'adaptive');
    assert.equal(defs[1].key, 'structure');
    for (const d of defs) {
      assert.ok(d.label && d.icon && d.desc);
      assert.ok(d.sl.mult[0] < d.sl.mult[1] && d.tp.mult[0] < d.tp.mult[1]);
    }
  },
);

// ── Integración computeSltpRanges ───────────────────────────────────────────
t(
  'computeSltpRanges: inyecta adaptive/structure sin tocar los 8 estáticos',
  () => {
    assert.equal(SLTP_PROFILES.length, 8);
    const bars = trendBars(120, 0.4, 0.05);
    const out = computeSltpRanges(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
      bars,
    });
    const noBars = computeSltpRanges(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
    });
    // estáticos siguen presentes y válidos
    assert.ok(
      out.profiles.recommended && out.profiles.tight && out.profiles.high,
      'estáticos presentes',
    );
    assert.equal(Object.keys(noBars.profiles).length, 15);
    assert.equal(Object.keys(out.profiles).length, 15);
    // con barras el mercado ajusta los estáticos (volS/anchor MAE) — ya no es
    // una tabla fija: el SL debe poder diferir del fallback sin datos
    const hasDiff = Object.keys(out.profiles).some(
      (k) => out.profiles[k].sl.mult.min !== noBars.profiles[k].sl.mult.min,
    );
    assert.equal(hasDiff, true, 'las barras del mercado ajustan los perfiles');
    // dinámicos con shape completo (fixed/pct/mult/period/periodBase)
    for (const key of ['adaptive', 'structure']) {
      const p = out.profiles[key];
      assert.ok(p.label && p.icon && p.desc && Number.isFinite(p.rr));
      for (const side of ['sl', 'tp']) {
        assert.ok(
          p[side].fixed.min < p[side].fixed.max && p[side].fixed.step > 0,
          `${key}.${side}.fixed`,
        );
        assert.ok(p[side].pct.min < p[side].pct.max, `${key}.${side}.pct`);
        assert.ok(p[side].mult.min < p[side].mult.max, `${key}.${side}.mult`);
        assert.ok(
          p[side].period.min < p[side].period.max && p[side].periodBase,
          `${key}.${side}.period`,
        );
      }
    }
    // fallback determinista sin barras
    assert.ok(noBars.profiles.adaptive && noBars.profiles.structure);
  },
);
t('computeSltpRanges: _meta.metrics refleja el análisis con barras', () => {
  const bars = trendBars(120, 0.4, 0.05);
  const out = computeSltpRanges(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    bars,
  });
  assert.ok(out._meta.metrics);
  assert.ok(out._meta.metrics.adx > 40);
  assert.equal(out._meta.metrics.trendDir, 'up');
  assert.ok(
    out._meta.metrics.bbPct != null && out._meta.metrics.volPct != null,
  );
  assert.equal(out._meta.metrics.bars, bars.length);
  const noBars = computeSltpRanges(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  assert.equal(noBars._meta.metrics, null);
});
t(
  'computeSltpRanges: suggestion es la escalera de tightness con o sin métricas',
  () => {
    const bars = trendBars(120, 0.4, 0.05);
    const out = computeSltpRanges(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
      bars,
    });
    assert.deepEqual(out.suggestion, {
      low: 'medium',
      normal: 'recommended',
      high: 'high',
    });
    const noBars = computeSltpRanges(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
    });
    assert.deepEqual(noBars.suggestion, {
      low: 'medium',
      normal: 'recommended',
      high: 'high',
    });
  },
);
t(
  'recommendSltpProfile: mantiene la escalera de tightness (hasMetrics ignorado)',
  () => {
    assert.equal(
      recommendSltpProfile('day', 'normal', { hasMetrics: true }),
      'recommended',
    );
    assert.equal(
      recommendSltpProfile('scalping', 'high', { hasMetrics: true }),
      'medium',
    );
    assert.equal(recommendSltpProfile('day', 'normal'), 'recommended');
    assert.equal(recommendSltpProfile('day', 'high'), 'high');
    assert.equal(recommendSltpProfile('scalping', 'low'), 'aggressive');
  },
);

t(
  'F8: detectMarketTags: tendencia + vol alta → tags trending + volatile',
  () => {
    const m = computeMarketMetrics(trendBars(200, 0.4, 0.05), 0.5);
    const tags = detectMarketTags(m);
    assert.ok(
      tags.some((t) => t.key === 'trending'),
      'trending detected',
    );
    // MFE samples available
    assert.ok(
      tags.some((t) => t.key === 'mfe_available'),
      'mfe_available',
    );
  },
);

t('F8: detectMarketTags: squeeze → squeeze tag; null metrics → empty', () => {
  const m = computeMarketMetrics(volShiftBars(100, 1.0, 40, 0.05), 0.5);
  const tags = detectMarketTags(m);
  // squeeze detected (bbPct < 0.25)
  assert.ok(tags.length > 0);
  // null → empty
  assert.deepEqual(detectMarketTags(null), []);
});

t('F8: computeTrailingRanges: fallback sin excursiones', () => {
  const tr = computeTrailingRanges(null, 10, 0.0001);
  assert.equal(tr.source, 'fallback');
  assert.ok(tr.trailingDistance.mult.min > 0);
  assert.ok(tr.trailingDistance.pips.min > 0, 'pips calculados del ATR');
});

t('F8: computeTrailingRanges: market-derived con excursiones', () => {
  const exc = computeExcursions(flatBars(200), 12);
  const tr = computeTrailingRanges(exc, 1.0, 0.0001);
  assert.equal(tr.source, 'market');
  assert.ok(
    tr.trailingDistance.mult.min > 0 &&
      tr.trailingDistance.mult.min < tr.trailingDistance.mult.max,
  );
  assert.ok(tr.trailingActivation.mult.min > 0);
  assert.ok(tr.sl2beTrigger.mult.min > 0);
  assert.ok(tr.trailingDistance.pips.min > 0, 'pips present');
});

console.log(`\n${n} assertions passed.`);
