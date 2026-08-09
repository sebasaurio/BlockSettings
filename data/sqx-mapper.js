// �"?�"? SQX-MAPPER: mapeo MT5 �?' formulario "Add Instrument" de StrategyQuant X �"?�"?
// Fuente única de verdad para la sección "Symbol Specifications �?' SQX".
//
// Este archivo es un script clásico (IIFE) compatible con:
//   �?� navegador �?' expone `window.SQX_MAPPER` (index.html lo incluye antes de Vue)
//   �?� Node      �?' expone `module.exports` (los tests lo importan vía createRequire)
//
// El CSV de entrada es el que produce SymbolSpecificationsToCSV.mq5:
//   Symbol,Type,Property,Value
//   XAUUSDm,Integer,SYMBOL_SPREAD,260
//   XAUUSDm,Double,SYMBOL_TRADE_TICK_SIZE,0.001
//   ...
//
// Convenciones SQX (replicadas del exporter de referencia Update_SQX_�?�):
//   �?� Para pares de divisas, 1 pip = 10 ticks (pipSize = tickStep �- 10).
//   �?� Para el resto de activos, 1 pip = 1 tick (pipSize = tickStep).
//   �?� Point value $ = dinero por 1.0 de movimiento de precio por 1 lote
//     Forex: contract size (moneda quote) x tipo de cambio quote->USD.
//     Resto: tickValue / tickSize (MT5 lo da en moneda de deposito, asumida USD).
//   �?� Swap "points" �?' $: pts �- (tickValue/tickSize) �- point.

(function () {
  'use strict';

  var FIAT = new Set(['USD','EUR','GBP','JPY','CHF','AUD','NZD','CAD','CNH','CNY','SGD','SEK','NOK','DKK','HKD','MXN','ZAR','TRY','PLN','CZK','HUF','RON','ILS','THB','KRW','TWD','INR','BRL','RUB','NOK','SEK','NZD','MXN','ZAR']);

  var DAYS = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];

  var SWAP_TYPE_BY_MODE = {
    // ENUM_SYMBOL_SWAP_MODE (MQL5 oficial): el tipo SQX resultante.
    // 0=DISABLED, 1=POINTS, 2=CURRENCY_SYMBOL, 3=CURRENCY_MARGIN, 4=CURRENCY_DEPOSIT,
    // 5=CURRENCY_PROFIT → 'money'; 6=INTEREST_CURRENT, 7=INTEREST_OPEN → 'percentage'.
    0:'disabled', 1:'money', 2:'money', 3:'money', 4:'money', 5:'money',
    6:'percentage', 7:'percentage'
  };

  var DATA_TYPE_MAP = {
    'metals':'Commodities','commodities':'Commodities','commodity':'Commodities',
    'energies':'Commodities','energy':'Commodities','energycfd':'Commodities',
    'index':'Indices','indices':'Indices','indexes':'Indices','indicescfd':'Indices','indexcfd':'Indices',
    'crypto':'Crypto','cryptocurrencies':'Crypto','cripto':'Crypto','criptomonedas':'Crypto','cryptos':'Crypto',
    'stocks':'Stocks','shares':'Stocks','equities':'Stocks','stock':'Stocks',
    'currency':'Forex','forex':'Forex','currencies':'Forex',
    'cfd':'CFD'
  };

  var METAL_BASE_RE = /^(xau|xag|xpt|xpd|xcu|gold|silver|platinum|palladium|copper|oil|brent|wti|gas|natgas|ng)\b/i;
  var CRYPTO_BASE_RE = /^(btc|eth|xrp|ltc|doge|bch|ada|sol|dot|link|matic|avax|uni|atom)\b/i;

  var DEFAULT_ROLLOUT_HOUR = '23:00';

  // �"?�"? CSV �"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?
  // Parser tolerante: soporta comas o punto-y-coma, y campos entre comillas
  // dobles ("") con escapes dobles, tal como los emite FileWrite(FILE_CSV).
  function csvToRows(text) {
    if (typeof text !== 'string') throw new Error('CSV vacío: no se recibió texto.');
    text = text.replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
    var out = [], row = [], cur = '', inQ = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQ) {
        if (ch === '"') {
          if (text[i + 1] === '"') { cur += '"'; i++; }
          else inQ = false;
        } else cur += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === ',' || ch === ';') {
        row.push(cur); cur = '';
      } else if (ch === '\n') {
        row.push(cur); cur = '';
        if (row.some(function (c) { return c.trim() !== ''; })) out.push(row);
        row = [];
      } else cur += ch;
    }
    row.push(cur);
    if (row.some(function (c) { return c.trim() !== ''; })) out.push(row);
    return out;
  }

  // Devuelve Map<symbol, Map<property, {type, value}>> manteniendo el orden
  // de aparición de los símbolos.
  function parseCsv(text) {
    var rows = csvToRows(text);
    if (rows.length < 2) throw new Error('CSV sin datos: se esperaba al menos un encabezado y una fila.');

    var header = rows[0].map(function (h) { return String(h).trim(); });
    var iSym  = header.findIndex(function (h) { return /^symbol$/i.test(h); });
    var iType = header.findIndex(function (h) { return /^type$/i.test(h); });
    var iProp = header.findIndex(function (h) { return /^property$/i.test(h); });
    var iVal  = header.findIndex(function (h) { return /^value$/i.test(h); });
    if (iSym < 0 || iType < 0 || iProp < 0 || iVal < 0) {
      throw new Error('CSV inválido: el encabezado debe contener Symbol,Type,Property,Value.');
    }

    var map = new Map();
    for (var r = 1; r < rows.length; r++) {
      var c = rows[r];
      if (c.length <= Math.max(iSym, iType, iProp, iVal)) continue;
      var sym = String(c[iSym]).trim();
      var prop = String(c[iProp]).trim();
      if (!sym || !prop) continue;
      if (!map.has(sym)) map.set(sym, new Map());
      map.get(sym).set(prop, { type: String(c[iType] || '').trim(), value: String(c[iVal] || '') });
    }
    if (map.size === 0) throw new Error('CSV vacío: no se encontraron propiedades por símbolo.');
    return map;
  }

  // �"?�"? Nombres de instrumento �"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?
  // Quita sufijos típicos de bróker: XAUUSDm�?'XAUUSD, BTCUSD.i�?'BTCUSD, EURUSD_m�?'EURUSD.
  // Un sufijo de una sola letra (m/i) solo se recorta si el resto queda �?� 5 chars,
  // para no dañar tickers reales (6E, OIL, US500�?�).
  function cleanInstrument(raw, enabled) {
    if (!enabled || !raw) return raw;
    var s = String(raw).trim();
    s = s.replace(/([._-])(m|i|raw|pro|ecn|stp|std|mini|micro)$/i, '');
    if (s.length >= 6) {
      var before = s;
      s = s.replace(/(m|i)$/i, '');
      if (s.length < 4) s = before;
    }
    return s;
  }

  // �"?�"? Helpers numéricos �"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?
  function fmtNum(v, maxDec) {
    maxDec = (maxDec === undefined) ? 8 : maxDec;
    if (typeof v !== 'number' || !isFinite(v)) return '0';
    if (Math.abs(v) >= 1e7) return v.toFixed(0);
    var s = v.toFixed(maxDec).replace(/\.?0+$/, '');
    if (s === '-0') s = '0';
    return s;
  }

  function mapDataType(category, base, quote) {
    var key = String(category || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (DATA_TYPE_MAP[key]) return DATA_TYPE_MAP[key];
    if (METAL_BASE_RE.test(base || '')) return 'Commodities';
    if (CRYPTO_BASE_RE.test(base || '')) return 'Crypto';
    if (FIAT.has(base) && FIAT.has(quote)) return 'Forex';
    return 'CFD';
  }

  // �"?�"? Conversión FX �?' USD �"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?
  // fxRates: { CURRENCY: rateToUSD } �?" cuántos USD vale 1 unidad de CURRENCY
  // (ej: { GBP: 1.27, EUR: 1.09 }). Se aplica cuando la moneda de beneficio
  // (quote) del símbolo no es USD, para expresar Point value y swaps en USD.
  function convertToUSD(value, currency, fxRates, enabled) {
    if (!enabled || !value || !currency || currency === 'USD') return value;
    if (!fxRates) return value;
    var r = parseFloat(fxRates[currency]);
    if (!isFinite(r) || r <= 0) return value;   // sin tipo de cambio, se deja igual
    return value * r;
  }

  // �"?�"? Mapeo principal �"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?�"?
  // data: Map<property, {type, value}> de UN símbolo.
  // opts: { cleanSuffix:bool, defaultRolloutHour:string, convertToUSD:bool,
  //         fxRates:{CURRENCY:rateToUSD} }
  function mapSymbolToSqx(symbol, data, opts) {
    opts = opts || {};
    var cleanSuffix = opts.cleanSuffix !== false;
    var fxEnabled = opts.convertToUSD !== false;
    var defaultRolloutHour = opts.defaultRolloutHour || DEFAULT_ROLLOUT_HOUR;

    var get = function (p) { var e = data.get(p); return e ? e.value : ''; };
    var num = function (p) { var v = parseFloat(get(p)); return isFinite(v) ? v : 0; };
    var int = function (p) { var v = parseInt(get(p), 10); return isFinite(v) ? v : 0; };
    var str = function (p) { return get(p) || ''; };

    var tickSize = num('SYMBOL_TRADE_TICK_SIZE');
    var tickValue = num('SYMBOL_TRADE_TICK_VALUE');
    var contractSize = num('SYMBOL_TRADE_CONTRACT_SIZE');
    var point = num('SYMBOL_POINT');
    var base = str('SYMBOL_CURRENCY_BASE');
    var quote = str('SYMBOL_CURRENCY_PROFIT');
    var margin = str('SYMBOL_CURRENCY_MARGIN');

    var dataType = mapDataType(str('SYMBOL_CATEGORY'), base, quote);
    var isForex = dataType === 'Forex';
    // Ticks por pip (SQX: 1 pip = 10 ticks en divisas de 5 digitos, 3 para JPY;
    // 1 tick en divisas de 4/2 digitos y en el resto de activos). Se deriva de
    // SYMBOL_DIGITS para no asumir broker de 5 digitos. Sin DIGITS, se asume 10.
    var ticksPerPip = 1;
    if (isForex) {
      if (int('SYMBOL_DIGITS') > 0) {
        var pipSize = quote === 'JPY' ? 0.01 : 0.0001;
        ticksPerPip = Math.max(1, Math.round(pipSize * Math.pow(10, int('SYMBOL_DIGITS'))));
      } else {
        ticksPerPip = 10;
      }
    }

    var pipTickStep = tickSize > 0 ? tickSize : point;
    var pipTickSize = pipTickStep * ticksPerPip;

    // Punto de valor base (metodo de referencia SQX):
    //   • Forex:  point value = contract size, en la moneda quote -> se convierte a USD.
    //   • Resto:  point value = tickValue / tickSize, que MT5 ya entrega en la
    //             moneda de deposito (asumida USD) -> sin conversion FX.
    //   • Si falta contract size (forex) o tickValue (resto), se cae al otro.
    var pointValueBasis = 0;
    var pointCcy = '';
    if (isForex && contractSize > 0) {
      pointValueBasis = contractSize;
      pointCcy = quote || '';
    } else if (tickSize > 0 && tickValue > 0) {
      pointValueBasis = tickValue / tickSize;
    } else {
      pointValueBasis = contractSize;
    }
    var pointValueUSD = convertToUSD(pointValueBasis, pointCcy, opts.fxRates, fxEnabled);

    var spreadPips = int('SYMBOL_SPREAD') / ticksPerPip;
    var stopsLevel = int('SYMBOL_TRADE_STOPS_LEVEL');
    var minDistance = stopsLevel / ticksPerPip;
    var volumeStep = num('SYMBOL_VOLUME_STEP');

    var swapMode = int('SYMBOL_SWAP_MODE');
    var swapLongPts = num('SYMBOL_SWAP_LONG');
    var swapShortPts = num('SYMBOL_SWAP_SHORT');
    var swapUse = swapMode !== 0 && (swapLongPts !== 0 || swapShortPts !== 0);
    var swapType = SWAP_TYPE_BY_MODE[swapMode] || 'money';

    // Swap en puntos (mode 1): pts x (point value base) x point.
    var swapMoney = function (pts) {
      if (pointValueBasis <= 0) return pts;
      return pts * pointValueBasis * (point > 0 ? point : tickSize);
    };
    // Moneda del swap en dinero segun ENUM_SYMBOL_SWAP_MODE (MQL5):
    //   1=POINTS -> derivada del point value (quote en forex; deposito en el resto)
    //   2=CURRENCY_SYMBOL -> base    3=CURRENCY_MARGIN -> margin
    //   4=CURRENCY_DEPOSIT -> deposito (asumido USD) -> sin conversion
    //   5=CURRENCY_PROFIT -> quote
    var swapCcy = function (mode) {
      if (mode === 2) return base || '';
      if (mode === 3) return margin || '';
      if (mode === 4) return '';
      if (mode === 1) return pointCcy;
      return quote || '';
    };
    var swapLongRaw = swapMode === 1 ? swapMoney(swapLongPts) : swapLongPts;
    var swapShortRaw = swapMode === 1 ? swapMoney(swapShortPts) : swapShortPts;
    var swapLongUSD = convertToUSD(swapLongRaw, swapCcy(swapMode), opts.fxRates, fxEnabled);
    var swapShortUSD = convertToUSD(swapShortRaw, swapCcy(swapMode), opts.fxRates, fxEnabled);

    var rolloverDay = DAYS[int('SYMBOL_SWAP_ROLLOVER3DAYS')] || 'WEDNESDAY';

    // Notas de cálculo (solo lectura, para mostrarlas en la UI bajo cada valor).
    // Documentan de dónde sale el número y muestran la división/conversión real.
    var pvNote;
    if (isForex && contractSize > 0) {
      pvNote = 'contractSize ' + fmtNum(contractSize);
      if (pointCcy && pointCcy !== 'USD') pvNote += ' ' + pointCcy + '→USD';
    } else if (tickSize > 0 && tickValue > 0) {
      pvNote = 'tickValue/tickSize ' + fmtNum(tickValue) + ' ÷ ' + fmtNum(tickSize);
    } else {
      pvNote = 'contractSize ' + fmtNum(contractSize);
    }
    var swapNote = function (pts) {
      var ccy = swapCcy(swapMode);
      var s = swapMode === 1
        ? fmtNum(pts, 6) + ' pts × point'
        : fmtNum(pts, 6) + (ccy ? ' ' + ccy : '');
      if (ccy && ccy !== 'USD') s += ' ' + ccy + '→USD';
      return s;
    };
    var note = {
      pipTickSize: 'tickSize ' + fmtNum(pipTickStep) + ' × ' + ticksPerPip,
      pointValueUSD: pvNote,
      defaultSpreadPips: int('SYMBOL_SPREAD') + ' pts ÷ ' + ticksPerPip + ' t/pip',
      minDistance: stopsLevel + ' pts ÷ ' + ticksPerPip + ' t/pip',
      swapLongUSD: swapNote(swapLongPts),
      swapShortUSD: swapNote(swapShortPts)
    };

    return {
      instrument: cleanInstrument(symbol, cleanSuffix),
      description: str('SYMBOL_DESCRIPTION'),
      dataType: dataType,
      pipTickSize: fmtNum(pipTickSize),
      pointValueUSD: fmtNum(pointValueUSD),
      pipTickStep: fmtNum(pipTickStep),
      defaultSpreadPips: fmtNum(spreadPips, 2),
      defaultSlippagePips: '0',
      minDistance: fmtNum(minDistance, 2),
      orderSizeMultiplier: '1',
      orderSizeStep: fmtNum(volumeStep),
      swapUse: swapUse ? 'true' : 'false',
      swapType: swapType,
      swapLongUSD: fmtNum(swapLongUSD, 6),
      swapShortUSD: fmtNum(swapShortUSD, 6),
      tripleSwapOn: rolloverDay,
      rolloutHour: defaultRolloutHour,
      note: note
    };
  }

  // Definición de las filas de la tabla SQX (orden, etiqueta y descripción).
  // commissionType queda intencionalmente fuera (lo rellena el usuario).
  var SQX_FIELDS = [
    { key: 'instrument',            label: 'Instrument',          desc: 'Nombre del símbolo en SQX. Se limpia el sufijo del bróker si el toggle está activo.' },
    { key: 'description',           label: 'Description',         desc: 'Descripción del instrumento que reporta el bróker (SYMBOL_DESCRIPTION).' },
    { key: 'dataType',              label: 'Data type',           desc: 'Tipo de dato en SQX: Forex, CFD, Commodities, Indices, Crypto o Stocks. Se infiere de la categoría y la moneda del símbolo.' },
    { key: 'pipTickSize',           label: 'Pip/Tick size',       desc: 'Tamaño de 1 pip en unidades de precio. En divisas = 10 ticks; en el resto = 1 tick (basado en SYMBOL_TRADE_TICK_SIZE).' },
    { key: 'pointValueUSD',         label: 'Point value in $',    desc: 'Valor en dólares de 1.0 de movimiento de precio por 1 lote. Forex: contract size × tipo de cambio quote→USD. Resto: tickValue / tickSize (ya en moneda de depósito).' },
    { key: 'pipTickStep',           label: 'Pip/Tick step',       desc: 'Incremento mínimo de precio del símbolo (SYMBOL_TRADE_TICK_SIZE).' },
    { key: 'defaultSpreadPips',     label: 'Default spread *pips',desc: 'Spread del bróker expresado en pips (SYMBOL_SPREAD en ticks ÷ ticks por pip).' },
    { key: 'defaultSlippagePips',   label: 'Default slippage *pips', desc: 'Deslizamiento de ejecución por defecto. Se deja en 0; ajústalo según tu bróker.' },
    { key: 'minDistance',           label: 'Min distance',        desc: 'Distancia mínima entre entrada y Stop Loss / Take Profit en pips (SYMBOL_TRADE_STOPS_LEVEL).' },
    { key: 'orderSizeMultiplier',   label: 'Order size multiplier', desc: 'Multiplicador del tamaño de orden. Fijo en 1.' },
    { key: 'orderSizeStep',         label: 'Order size step',     desc: 'Incremento mínimo de volumen permitido (SYMBOL_VOLUME_STEP del bróker).' },
    { key: 'swapUse',               label: 'Swap Use',            desc: 'Indica si el símbolo aplica swap: true si el swap long o short es distinto de 0.' },
    { key: 'swapType',              label: 'Swap type',           desc: 'Cómo se aplica el swap: money (valor en $) o percentage (porcentaje del nominal).' },
    { key: 'swapLongUSD',           label: 'Swap Long ($/day)',   desc: 'Swap de posiciones largas en dólares por día y por 1 lote. Para pares sin USD, se convierte a USD con el tipo de cambio (opts.fxRates).' },
    { key: 'swapShortUSD',          label: 'Swap Short ($/day)',  desc: 'Swap de posiciones cortas en dólares por día y por 1 lote. Para pares sin USD, se convierte a USD con el tipo de cambio (opts.fxRates).' },
    { key: 'tripleSwapOn',          label: 'Triple swap on',      desc: 'Día de la semana en que se aplica el swap triple (SYMBOL_SWAP_ROLLOVER3DAYS).' },
    { key: 'rolloutHour',           label: 'Rollout hour',        desc: 'Hora de cierre de sesión en la que SQX ejecuta el rollover del swap. Editable por símbolo.' }
  ];

  var SQX_MAPPER = {
    parseCsv: parseCsv,
    cleanInstrument: cleanInstrument,
    mapSymbolToSqx: mapSymbolToSqx,
    mapDataType: mapDataType,
    convertToUSD: convertToUSD,
    fmtNum: fmtNum,
    SQX_FIELDS: SQX_FIELDS,
    DEFAULT_ROLLOUT_HOUR: DEFAULT_ROLLOUT_HOUR
  };

  if (typeof window !== 'undefined') window.SQX_MAPPER = SQX_MAPPER;
  if (typeof module !== 'undefined' && module.exports) module.exports = SQX_MAPPER;
})();
