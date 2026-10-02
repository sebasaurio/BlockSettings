// tests/test_sltp_ranges.mjs — SL/TP reference ranges (panel de referencia).
//
// Cubre computeSltpRanges(), SLTP_PROFILES, pipSizeFor() y la derivación
// de pips / percent desde la volatilidad real del símbolo.
// Run: node tests/test_sltp_ranges.mjs

import assert from 'node:assert/strict';
import {
  SLTP_PROFILES,
  SLTP_SQX_DEFAULTS,
  pipSizeFor,
  computeSltpRanges,
  REF_PRICE,
  computeWilderAtr,
  resampleBars,
  sltpIntervalFor,
  recommendSltpProfile,
  SLTP_PROFILE_ORDER,
  SLTP_RR_OPTIONS,
  SLTP_RR_DEFAULT,
  spreadGuard,
} from './lib_bsg.mjs';

let n = 0;
const t = (name, fn) => {
  fn();
  n++;
  console.log(`  ✓ ${name}`);
};

const r = (
  tf = 15,
  asset = 'forex_major',
  vol = 0.006,
  mult = 1.0,
  opts = {},
) => computeSltpRanges(tf, asset, vol, mult, opts);

// ── Perfiles ───────────────────────────────────────────────────────────────
t(
  'SLTP_PROFILES: 8 perfiles con shape completo y orden creciente de stop',
  () => {
    assert.equal(SLTP_PROFILES.length, 8);
    for (const p of SLTP_PROFILES) {
      assert.ok(
        p.key && p.label && p.icon && p.desc,
        `perfil ${p.key} incompleto`,
      );
      assert.ok(
        Array.isArray(p.sl.mult) && p.sl.mult.length === 2,
        `sl.mult de ${p.key}`,
      );
      assert.ok(
        Array.isArray(p.tp.mult) && p.tp.mult.length === 2,
        `tp.mult de ${p.key}`,
      );
      assert.ok(
        Array.isArray(p.sl.period) && Array.isArray(p.tp.period),
        `period de ${p.key}`,
      );
      assert.ok(
        p.sl.mult[0] < p.sl.mult[1] && p.sl.period[0] < p.sl.period[1],
        `rangos válidos ${p.key}`,
      );
    }
    for (let i = 1; i < SLTP_PROFILES.length; i++) {
      assert.ok(
        SLTP_PROFILES[i].sl.mult[0] > SLTP_PROFILES[i - 1].sl.mult[0],
        `SLTP_PROFILES debe estar ordenado por stop creciente (${SLTP_PROFILES[i].key})`,
      );
    }
  },
);

t('recommended usa ATR 1.5-2.5× y periodo 14-21 (alineado a SQX)', () => {
  const rec = SLTP_PROFILES.find((p) => p.key === 'recommended');
  assert.deepEqual(rec.sl.mult, [1.5, 2.5]);
  assert.deepEqual(rec.tp.mult, [3.0, 6.0]);
  assert.deepEqual(rec.sl.period, [14, 21]);
});

t(
  'SLTP_SQX_DEFAULTS refleja la plantilla (FixedPips 5-500, ATR 1-5, periodo 14-50)',
  () => {
    assert.equal(SLTP_SQX_DEFAULTS.fixedPips.min, 5);
    assert.equal(SLTP_SQX_DEFAULTS.fixedPips.max, 500);
    assert.equal(SLTP_SQX_DEFAULTS.atrMult.min, 1);
    assert.equal(SLTP_SQX_DEFAULTS.atrMult.max, 5);
    assert.equal(SLTP_SQX_DEFAULTS.atrPeriod.min, 14);
    assert.equal(SLTP_SQX_DEFAULTS.atrPeriod.max, 50);
  },
);

// ── pipSizeFor ─────────────────────────────────────────────────────────────
t(
  'pipSizeFor: JPY=0.01, EURUSD=0.0001, crypto/index/stock=1, commodity=0.01',
  () => {
    assert.equal(pipSizeFor('USDJPY', 'forex_major'), 0.01);
    assert.equal(pipSizeFor('EURJPY', 'forex_minor'), 0.01);
    assert.equal(pipSizeFor('EURUSD', 'forex_major'), 0.0001);
    assert.equal(pipSizeFor('GBPUSD', 'forex_major'), 0.0001);
    assert.equal(pipSizeFor('BTCUSD', 'crypto'), 1);
    assert.equal(pipSizeFor('NQ', 'index'), 1);
    assert.equal(pipSizeFor('AAPL', 'stock'), 1);
    assert.equal(pipSizeFor('XAUUSD', 'commodity'), 0.01);
  },
);

// ── Estructura de salida ───────────────────────────────────────────────────
t(
  'computeSltpRanges devuelve _meta + 15 perfiles (8 estáticos + 5 objetivo + adaptive/structure)',
  () => {
    const out = r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
    });
    assert.ok(out._meta, 'meta ausente');
    assert.equal(Object.keys(out.profiles).length, 15);
    for (const p of SLTP_PROFILES) {
      const prof = out.profiles[p.key];
      assert.ok(prof, `perfil ${p.key} ausente`);
      for (const side of ['sl', 'tp']) {
        const s = prof[side];
        for (const method of ['fixed', 'pct', 'mult']) {
          assert.ok(
            s[method].min <= s[method].max,
            `${p.key}.${side}.${method}: min<=max`,
          );
          assert.ok(s[method].step > 0, `${p.key}.${side}.${method}: step>0`);
        }
        assert.ok(s.period.min <= s.period.max, `${p.key}.${side}.period`);
      }
      assert.ok(prof.rr >= 1.5 && prof.rr <= 4, `${p.key} R:R plausible`);
    }
  },
);

t('meta: unit="pips" en forex, "points" en el resto; atrPips>0', () => {
  const fx = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  const btc = r(240, 'crypto', 0.04, 1.8, { sym: 'BTCUSD', lastPrice: 60000 });
  const nq = r(30, 'index', 0.012, 1.0, { sym: 'NQ', lastPrice: 20000 });
  assert.equal(fx._meta.unit, 'pips');
  assert.equal(btc._meta.unit, 'points');
  assert.equal(nq._meta.unit, 'points');
  assert.ok(
    fx._meta.atrPips > 0 && btc._meta.atrPips > 0 && nq._meta.atrPips > 0,
  );
  assert.equal(fx._meta.pip, 0.0001);
  assert.equal(fx._meta.price, 1.1);
});

t('meta: useRefPrice=false con lastPrice real, true sin él', () => {
  assert.equal(
    r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 })._meta
      .useRefPrice,
    false,
  );
  assert.equal(
    r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD' })._meta.useRefPrice,
    true,
  );
  assert.equal(
    r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD' })._meta.price,
    REF_PRICE.forex_major,
  );
});

// ── Escalamiento por volatilidad / timeframe ──────────────────────────────
t('más volatilidad → más pips (fixed) en el mismo perfil', () => {
  const low = r(15, 'forex_major', 0.004, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  }).profiles.recommended.sl.fixed;
  const high = r(15, 'forex_major', 0.02, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  }).profiles.recommended.sl.fixed;
  assert.ok(
    high.min > low.min,
    `high.min=${high.min} debería ser > low.min=${low.min}`,
  );
  assert.ok(
    high.max > low.max,
    `high.max=${high.max} debería ser > low.max=${low.max}`,
  );
});

t('timeframe más alto → más pips y más % por barra', () => {
  const m1 = r(1, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 })
    .profiles.recommended;
  const h4 = r(240, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  }).profiles.recommended;
  assert.ok(
    h4.sl.fixed.max > m1.sl.fixed.max,
    `H4=${h4.sl.fixed.max} > M1=${m1.sl.fixed.max}`,
  );
  assert.ok(
    h4.sl.pct.max > m1.sl.pct.max,
    `H4 pct=${h4.sl.pct.max} > M1 pct=${m1.sl.pct.max}`,
  );
});

t('percent ≈ ATR% × múltiplo (consistencia entre métodos)', () => {
  const out = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  const atrPct = out._meta.atrPct;
  const rec = out.profiles.recommended;
  // min/max percent derivan del mismo ATR% que el múltiplo: margen de ±1 paso
  assert.ok(
    Math.abs(rec.sl.pct.min - atrPct * rec.sl.mult.min * 100) <= 0.02,
    'sl pct.min ≈ atr%×mult.min',
  );
  assert.ok(
    Math.abs(rec.sl.pct.max - atrPct * rec.sl.mult.max * 100) <= 0.02,
    'sl pct.max ≈ atr%×mult.max',
  );
  assert.ok(
    Math.abs(rec.tp.pct.min - atrPct * rec.tp.mult.min * 100) <= 0.02,
    'tp pct.min ≈ atr%×mult.min',
  );
});

t('sin NaN / Infinity en ningún perfil ni método (con y sin precio)', () => {
  for (const asset of [
    'forex_major',
    'forex_minor',
    'index',
    'crypto',
    'commodity',
    'stock',
  ]) {
    const out = r(60, asset, 0.01, 1.8, { sym: 'EURUSD', lastPrice: 1.1 });
    const outRef = r(60, asset, 0, 1.0, {});
    for (const o of [out, outRef]) {
      for (const p of SLTP_PROFILES) {
        const prof = o.profiles[p.key];
        for (const side of ['sl', 'tp']) {
          for (const method of ['fixed', 'pct', 'mult', 'period']) {
            for (const k of ['min', 'max', 'step']) {
              const v = prof[side][method][k];
              assert.ok(
                Number.isFinite(v),
                `${asset}.${p.key}.${side}.${method}.${k}=${v} no finito`,
              );
            }
          }
        }
        assert.ok(
          Number.isFinite(o._meta.atrPips) && o._meta.atrPips > 0,
          `${asset} atrPips`,
        );
      }
    }
  }
});

// ── ATR real (Wilder) ──────────────────────────────────────────────────────
t('computeWilderAtr: 0 si no hay suficientes barras, ATR>0 con datos', () => {
  assert.equal(computeWilderAtr(null, 14), 0);
  assert.equal(computeWilderAtr([], 14), 0);
  assert.equal(computeWilderAtr([{ o: 1, h: 1, l: 1, c: 1 }], 14), 0);
  const bars = Array.from({ length: 30 }, (_, i) => ({
    o: 100 + i * 0.1,
    h: 100 + i * 0.1 + 1,
    l: 100 + i * 0.1 - 1,
    c: 100 + i * 0.1 + 0.5,
  }));
  assert.ok(computeWilderAtr(bars, 14) > 0);
});

t('computeWilderAtr: sigue el True Range esperado en barras constantes', () => {
  // TR = h - l en cada barra (sin gaps); ATR(1) = TR medio.
  const bars = Array.from({ length: 10 }, () => ({
    o: 100,
    h: 102,
    l: 99,
    c: 101,
  }));
  assert.equal(computeWilderAtr(bars, 1), 3);
  assert.equal(computeWilderAtr(bars, 4), 3);
});

// ── resampleBars ───────────────────────────────────────────────────────────
t('resampleBars: agrupa o/h/l/c correctamente', () => {
  const bars = [
    { o: 10, h: 12, l: 9, c: 11 },
    { o: 11, h: 15, l: 10, c: 14 },
    { o: 14, h: 16, l: 13, c: 15 },
    { o: 15, h: 18, l: 14, c: 17 },
  ];
  const out = resampleBars(bars, 2);
  assert.equal(out.length, 2);
  assert.deepEqual(out[0], { o: 10, h: 15, l: 9, c: 14 });
  assert.deepEqual(out[1], { o: 14, h: 18, l: 13, c: 17 });
  assert.equal(resampleBars(bars, 1), bars);
  assert.equal(resampleBars(null, 2), null);
});

// ── sltpIntervalFor ────────────────────────────────────────────────────────
t('sltpIntervalFor: mapea timeframes a intervalos/range de Yahoo', () => {
  assert.deepEqual(sltpIntervalFor(1), { interval: '1m', range: '7d' });
  assert.deepEqual(sltpIntervalFor(15), { interval: '15m', range: '60d' });
  assert.deepEqual(sltpIntervalFor(60), { interval: '60m', range: '730d' });
  assert.deepEqual(sltpIntervalFor(240), {
    interval: '60m',
    range: '730d',
    resample: 4,
  });
  assert.deepEqual(sltpIntervalFor(1440), { interval: '1d', range: '5y' });
  assert.deepEqual(sltpIntervalFor(10080), { interval: '1wk', range: '10y' });
});

// ── computeSltpRanges con ATR real ─────────────────────────────────────────
t('atrSource="real" cuando se pasa opts.atr; "estimate" si no', () => {
  const est = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  const real = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    atr: 0.003,
  });
  assert.equal(est._meta.atrSource, 'estimate');
  assert.equal(real._meta.atrSource, 'real');
  assert.equal(real._meta.atrPeriod, 14);
  // atrPct = atr/price con ATR real
  assert.ok(Math.abs(real._meta.atrPct - 0.003 / 1.1) < 1e-6);
  // atrPeriod custom
  assert.equal(
    r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      atr: 0.003,
      atrPeriod: 21,
    })._meta.atrPeriod,
    21,
  );
});

// ── recommendSltpProfile ───────────────────────────────────────────────────
t(
  'recommendSltpProfile: base por estrategia + ajuste por régimen de vol',
  () => {
    assert.equal(recommendSltpProfile('scalping', null), 'tight');
    assert.equal(recommendSltpProfile('day', null), 'recommended');
    assert.equal(recommendSltpProfile('swing', null), 'high');
    assert.equal(recommendSltpProfile('position', null), 'conservative');
    // vol alta → un escalón más amplio
    assert.equal(recommendSltpProfile('day', 'high'), 'high');
    // vol baja → un escalón más ajustado
    assert.equal(recommendSltpProfile('day', 'low'), 'medium');
    // clamp en los extremos
    assert.equal(recommendSltpProfile('scalping', 'low'), 'aggressive'); // tight → un paso abajo
    assert.equal(recommendSltpProfile('position', 'high'), 'ultra_wide'); // conservative → arriba del todo
  },
);

t('SLTP_PROFILE_ORDER cubre los 8 perfiles sin duplicados', () => {
  assert.equal(SLTP_PROFILE_ORDER.length, 8);
  assert.equal(new Set(SLTP_PROFILE_ORDER).size, 8);
  for (const p of SLTP_PROFILES)
    assert.ok(SLTP_PROFILE_ORDER.includes(p.key), p.key);
});

// ── F5: afinación ──────────────────────────────────────────────────────────
t(
  'F5: vol escalada por sesión — índice intraday M15 ATR > estimación 24h',
  () => {
    // Mismo σ diario, pero el índice concentra la vol en 390 min (sesión) en
    // vez de 1440 → el ATR intraday debe ser mayor (√(1440/390) ≈ 1.92×).
    const idx = r(15, 'index', 0.012, 1.0, { sym: 'SPX500', lastPrice: 5000 });
    const fx = r(15, 'forex_major', 0.012, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
    });
    const ratio = idx._meta.atrPct / fx._meta.atrPct;
    assert.ok(ratio > 1.8 && ratio < 2.0, `ratio=${ratio.toFixed(3)}`);
    assert.equal(idx._meta.session, 390);
    assert.equal(fx._meta.session, 1440);
  },
);

t('F5: periodos ATR adaptativos por TF (ancla M15 conserva el base)', () => {
  const m15 = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  const d1 = r(1440, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  const m1 = r(1, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 });
  assert.deepEqual(m15.profiles.recommended.sl.period, {
    min: 14,
    max: 21,
    step: 1,
  });
  assert.ok(
    d1.profiles.recommended.sl.period.max >
      m15.profiles.recommended.sl.period.max,
    'D1 periodos más largos',
  );
  assert.ok(
    m1.profiles.recommended.sl.period.max <
      m15.profiles.recommended.sl.period.max,
    'M1 periodos más cortos',
  );
  // clamp al rango máximo SQX (≤ 50)
  const w1 = r(10080, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  assert.ok(w1.profiles.recommended.sl.period.max <= 50);
});

t('F5: suggestion por régimen (low/normal/high) con strategyKey', () => {
  const out = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    strategyKey: 'day',
  });
  assert.deepEqual(out.suggestion, {
    low: 'medium',
    normal: 'recommended',
    high: 'high',
  });
  // sin strategyKey → suggestion vacío (compat)
  const out2 = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  assert.deepEqual(out2.suggestion, {});
});

t('F5: pipOverride por ticker cambia el tamaño de pip y los rangos', () => {
  const base = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
  });
  const ov = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    pipOverride: 0.001,
  });
  assert.equal(base._meta.pip, 0.0001);
  assert.equal(ov._meta.pip, 0.001);
  assert.equal(ov._meta.pipOverride, true);
  assert.ok(
    ov._meta.atrPips < base._meta.atrPips,
    'pip más grande → menos pips por ATR',
  );
});

t('F5: atrSource refleja intraday/daily explícitos', () => {
  const intra = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    atr: 0.003,
    atrSource: 'intraday',
  });
  const daily = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    atr: 0.003,
    atrSource: 'daily',
  });
  assert.equal(intra._meta.atrSource, 'intraday');
  assert.equal(daily._meta.atrSource, 'daily');
});

// ── F6: perfiles dinámicos (market.mjs) ────────────────────────────────────
t(
  'F6: computeSltpRanges inyecta adaptive/structure con shape completo y conserva los 8 estáticos',
  () => {
    const out = r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
    });
    assert.equal(Object.keys(out.profiles).length, 15);
    for (const key of ['adaptive', 'structure']) {
      const p = out.profiles[key];
      assert.ok(
        p && p.label && p.icon && p.desc,
        `perfil dinámico ${key} presente`,
      );
      assert.ok(
        p.sl.fixed.min < p.sl.fixed.max && p.tp.fixed.min < p.tp.fixed.max,
        `fixed de ${key}`,
      );
      assert.ok(
        p.sl.mult.min < p.sl.mult.max && p.sl.period.min < p.sl.period.max,
        `mult/period de ${key}`,
      );
      assert.ok(p.sl.periodBase && p.tp.periodBase, `periodBase de ${key}`);
    }
  },
);

t(
  'F6: sin barras el análisis de mercado es null y el sugerido no cambia',
  () => {
    const out = r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
    });
    assert.equal(out._meta.metrics, null);
    assert.deepEqual(out.suggestion, {
      low: 'medium',
      normal: 'recommended',
      high: 'high',
    });
  },
);

// ── F7: selector de R:R (TP = SL × rr) ─────────────────────────────────────
t('F7: opts.rr recalcula el TP de los perfiles como SL × rr', () => {
  const base = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    strategyKey: 'day',
  });
  const r2_5 = r(15, 'forex_major', 0.006, 1.0, {
    sym: 'EURUSD',
    lastPrice: 1.1,
    strategyKey: 'day',
    rr: 2.5,
  });
  for (const key of ['tight', 'recommended', 'high', 'adaptive', 'structure']) {
    const b = base.profiles[key],
      a = r2_5.profiles[key];
    assert.ok(a.tp.mult.min > b.tp.mult.min, `${key}: TP min sube con R:R`);
    // R:R efectivo ≈ el seleccionado (o menor si el cap MFE lo limita, sin MFE aquí → exacto)
    const rrEff =
      (a.tp.mult.min + a.tp.mult.max) /
      2 /
      ((a.sl.mult.min + a.sl.mult.max) / 2);
    assert.ok(Math.abs(rrEff - 2.5) < 0.15, `${key}: rr efectivo ${rrEff}`);
  }
});

t(
  'F7: _meta.rr refleja el R:R seleccionado y el default por estrategia',
  () => {
    const day = r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
    });
    assert.equal(day._meta.rr, 2.0);
    const scalping = r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'scalping',
    });
    assert.equal(scalping._meta.rr, 1.5);
    const manual = r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
      rr: 4,
    });
    assert.equal(manual._meta.rr, 4);
  },
);

t(
  'F7: tightness × TF × estrategia escala el SL (M1 scalping ≪ D1 position)',
  () => {
    const m1 = r(1, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'scalping',
    });
    const d1 = r(1440, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'position',
    });
    const recM1 = m1.profiles.recommended,
      recD1 = d1.profiles.recommended;
    assert.ok(
      recM1.sl.mult.min < recD1.sl.mult.min,
      `SL M1 scalping ${recM1.sl.mult.min} < SL D1 position ${recD1.sl.mult.min}`,
    );
    // mismo TF/estrategia → recommended mantiene la ancla SQX (1.5-2.5 × vol default)
    const m15 = r(15, 'forex_major', 0.006, 1.0, {
      sym: 'EURUSD',
      lastPrice: 1.1,
      strategyKey: 'day',
    });
    assert.ok(
      Math.abs(m15.profiles.recommended.sl.mult.min - 1.5) < 0.01,
      'ancla M15/day',
    );
  },
);

t('F7: SLTP_RR_OPTIONS / SLTP_RR_DEFAULT expuestos', () => {
  assert.equal(SLTP_RR_OPTIONS.length, 5);
  assert.deepEqual(
    SLTP_RR_OPTIONS.map((o) => o.value),
    [1.5, 2.0, 2.5, 3.0, 4.0],
  );
  assert.deepEqual(SLTP_RR_DEFAULT, {
    scalping: 1.5,
    day: 2.0,
    swing: 2.5,
    position: 3.0,
  });
});

t('F8: perfiles de objetivo (high_winrate, max_payoff, breakeven_focused, low_drawdown, news_safe) presentes', () => {
  const out = r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1, strategyKey: 'day' });
  for (const key of ['high_winrate', 'max_payoff', 'breakeven_focused', 'low_drawdown', 'news_safe']) {
    const p = out.profiles[key];
    assert.ok(p, `perfil objetivo ${key} ausente`);
    assert.ok(p.label && p.icon && p.desc, `meta de ${key}`);
    for (const side of ['sl', 'tp']) {
      assert.ok(p[side].fixed.min <= p[side].fixed.max, `${key}.${side}.fixed`);
      assert.ok(p[side].mult.min <= p[side].mult.max, `${key}.${side}.mult`);
      assert.ok(p[side].period.min <= p[side].period.max, `${key}.${side}.period`);
    }
    assert.ok(p.rr > 0, `${key} R:R > 0`);
    assert.ok(p.rangeSource === 'market' || p.rangeSource === 'estimate', `${key} rangeSource`);
  }
});

t('F8: spreadGuard: viable/warning/blocked según ratio spread/SL', () => {
  const sg = spreadGuard;
  // No spread → viable
  assert.deepEqual(sg(10, 0), { viable: true, warning: false, blocked: false, ratio: 0, minViableSl: 0 });
  // Low spread → viable
  const low = sg(10, 1);
  assert.equal(low.viable, true);
  assert.equal(low.warning, false);
  assert.equal(low.ratio, 0.1);
  // Medium spread → warning
  const med = sg(10, 2);
  assert.equal(med.viable, false);
  assert.equal(med.warning, true);
  // High spread → blocked
  const high = sg(10, 5);
  assert.equal(high.blocked, true);
  assert.equal(high.minViableSl, 25);
});

t('F8: direction en _meta refleja opts.direction', () => {
  const long = r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 });
  const short = r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1, direction: 'short' });
  assert.equal(long._meta.direction, 'long');
  assert.equal(short._meta.direction, 'short');
});

t('F8: output incluye trailing y marketTags', () => {
  const out = r(15, 'forex_major', 0.006, 1.0, { sym: 'EURUSD', lastPrice: 1.1 });
  assert.ok(out.trailing, 'trailing presente');
  assert.ok(out.trailing.trailingDistance, 'trailingDistance');
  assert.ok(out.trailing.trailingActivation, 'trailingActivation');
  assert.ok(out.trailing.sl2beTrigger, 'sl2beTrigger');
  assert.ok(Array.isArray(out.marketTags), 'marketTags es array');
  // Sin barras → source fallback, sin market tags
  assert.equal(out.trailing.source, 'fallback');
  assert.equal(out.marketTags.length, 0);
});

console.log(`\n${n} assertions passed.`);
