// ── SQX-MAPPER (fuente ESM) ─────────────────────────────────────────────
// Mapeo MT5 → formulario "Add Instrument" de StrategyQuant X.
// Fuente única de verdad. El IIFE de navegador (window.SQX_MAPPER) se
// GENERA en data/dist/sqx-mapper.js con `node tools/build-dist.mjs` —
// nunca editar el dist a mano.

var FIAT = new Set(['USD','EUR','GBP','JPY','CHF','AUD','NZD','CAD','CNH','CNY','SGD','SEK','NOK','DKK','HKD','MXN','ZAR','TRY','PLN','CZK','HUF','RON','ILS','THB','KRW','TWD','INR','BRL','RUB','NOK','SEK','NZD','MXN','ZAR']);

  var DAYS = ['SUNDAY','MONDAY','TUESDAY','WEDNESDAY','THURSDAY','FRIDAY','SATURDAY'];

  var SWAP_TYPE_BY_MODE = {
    // ENUM_SYMBOL_SWAP_MODE (MQL5 oficial): el tipo SQX resultante.
    // 0=DISABLED, 1=POINTS → 'points', 2=CURRENCY_SYMBOL, 3=CURRENCY_MARGIN,
    // 4=CURRENCY_DEPOSIT, 5=CURRENCY_PROFIT → 'money',
    // 6=INTEREST_CURRENT, 7=INTEREST_OPEN → 'percentage'.
    0:'disabled', 1:'points', 2:'money', 3:'money', 4:'money', 5:'money',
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

  // ── Broker profiles: Instruments.xml (script oficial Update_SQX_Instruments) ──
  // Números de SQX para el atributo dataType del XML (verificado con el
  // Instruments.xml oficial y los broker profiles de Exness):
  //   1=Stock, 2=Futures, 3=Forex, 4=CFDs, 5=ETF, 6=Index, 7=Crypto.
  // SQX no tiene categoría "Commodities": los metales se declaran como 3 (Forex),
  // igual que XAUUSD en los archivos de referencia (dataType="3").
  var DATATYPE_XML_INT = {
    'Stocks': 1, 'Futures': 2, 'Forex': 3, 'Commodities': 3, 'CFD': 4,
    'ETFs': 5, 'Indices': 6, 'Crypto': 7
  };

  // El tipo del elemento <Swap> del XML coincide con swapType (SWAP_TYPE_BY_MODE):
  // SQX espera el valor en su unidad nativa — points (mode 1), money (2-5, en USD),
  // percentage (6-7).

  var COMMISSIONS_XML = '&lt;Method type=&quot;None&quot; use=&quot;true&quot;&gt;&lt;Params/&gt;&lt;/Method&gt;';

  // ── Formato numérico tipo Java (Double.toString) ──────────────────────────
  // El Instruments.xml oficial usa la representación de Java: "1.0E-4" para
  // 0.0001, "0.01" para 0.01, "100.0" para 100, "5.0E-5" para 0.00005.
  function fmtJavaDouble(v) {
    if (typeof v === 'string') v = parseFloat(v);
    if (!isFinite(v)) return '0.0';
    if (v === 0) return '0.0';
    var abs = Math.abs(v);
    if (abs >= 1e-3 && abs < 1e7) {
      var s = String(v);
      if (Math.floor(v) === v) s += '.0';
      return s;
    }
    var parts = v.toExponential().split('e');
    var mant = String(parseFloat(parts[0]));
    if (Math.floor(parseFloat(mant)) === parseFloat(mant)) mant += '.0';
    return mant + 'E' + parseInt(parts[1], 10);
  }

  function xmlEscape(s) {
    return String(s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  // bySymbol: { symbol: resultado de mapSymbolToSqx() } (sqxSpecBySymbol de la UI).
  // broker:  { id, name, description, timezone, postfix, mtUse, spUse }.
  // symbols: lista opcional de símbolos a incluir (filtra bySymbol). Si se omite
  //          o viene vacía, se incluyen todos los símbolos de bySymbol.
  // Devuelve el texto completo de Instruments.xml del broker profile.
  function buildInstrumentsXml(bySymbol, broker, symbols) {
    broker = broker || {};
    var id = broker.id === undefined ? 12 : broker.id;
    var postfix = broker.postfix || '';
    var all = Object.keys(bySymbol || {});
    var symbols = (Array.isArray(symbols) && symbols.length)
      ? symbols.filter(function (s) { return bySymbol[s]; })
      : all;
    var lines = [];

    for (var i = 0; i < symbols.length; i++) {
      var m = bySymbol[symbols[i]];
      if (!m) continue;
      var name = xmlEscape((m.instrument || symbols[i]) + postfix);
      var swapType = m.swapTypeXml || 'points';
      var swapUse = m.swapUse === 'true' ? 'true' : 'false';
      var swapLong = swapType === 'money' ? m.swapLongUSD : m.swapLongRaw;
      var swapShort = swapType === 'money' ? m.swapShortUSD : m.swapShortRaw;
      var swapXml = xmlEscape(
        '<Swap use="' + swapUse + '" type="' + swapType + '"' +
        ' long="' + (swapLong == null ? '0' : swapLong) + '"' +
        ' short="' + (swapShort == null ? '0' : swapShort) + '"' +
        ' tripleSwapOn="' + (m.tripleSwapOn || 'WEDNESDAY') + '"' +
        ' rolloutHour="' + (m.rolloutHour || DEFAULT_ROLLOUT_HOUR) + '"/>'
      );
      var attrs = [
        'instrument="' + name + '"',
        'description="' + xmlEscape(m.description || '') + '"',
        'tickSize="' + fmtJavaDouble(m.pipTickSize) + '"',
        'tickStep="' + fmtJavaDouble(m.pipTickStep) + '"',
        'minDistance="' + fmtJavaDouble(m.minDistance) + '"',
        'tickValueInMoney="0.0"',
        'dateFrom="0"',
        'dateTo="0"',
        'rows="0"',
        'totalDays="0"',
        'defaultSpread="' + fmtJavaDouble(m.defaultSpreadPips) + '"',
        'defaultSlippage="' + fmtJavaDouble(m.defaultSlippagePips) + '"',
        'decimals="' + (m.decimals || '0') + '"',
        'commissions="' + COMMISSIONS_XML + '"',
        'pointValue="' + fmtJavaDouble(m.pointValueUSD) + '"',
        'dataType="' + (DATATYPE_XML_INT[m.dataType] != null ? DATATYPE_XML_INT[m.dataType] : 3) + '"',
        'recognizedFromOrders="false"',
        'exchange=""',
        'country=""',
        'sector=""',
        'swap="' + swapXml + '"',
        'orderSizeMultiplier="1.0"',
        'orderSizeStep="' + fmtJavaDouble(m.orderSizeStep) + '"',
        'broker="' + id + '"'
      ];
      lines.push('  <InstrumentInfo ' + attrs.join(' ') + ' />');
    }

    var brokerLine = '  <Broker id="' + id + '"' +
      ' name="' + xmlEscape(broker.name || '') + '"' +
      ' description="' + xmlEscape(broker.description || '') + '"' +
      ' timezone="' + xmlEscape(broker.timezone || 'Etc/UTC') + '"' +
      ' postfix="' + xmlEscape(postfix) + '"' +
      ' mtUse="' + (broker.mtUse === false ? 'false' : 'true') + '"' +
      ' spUse="' + (broker.spUse === false ? 'false' : 'true') + '" />';
    lines.push(brokerLine);

    return '<Instruments>\n' + lines.join('\n') + '\n</Instruments>\n';
  }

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
    // Ticks por pip (regla replicada de Update_SQX_Instruments_information.mq5):
    //   • Forex → 1 pip = 10 ticks en 5/3 dígitos, 1 tick en 4/2 (pip 0.0001, JPY 0.01).
    //   • Todo lo demás (metales, índices, stocks, crypto, futures) → 1 tick/pip.
    //     El pip depende del bróker: el script MT5 ya calcula y exporta los valores
    //     (SQX_TICK_STEP / SQX_TICKS_PER_PIP / SQX_PIP_SIZE) que se usan tal cual.
    // Fallback sin esos campos: tickStep = 10^-DIGITS (no SYMBOL_TRADE_TICK_SIZE).
    var digits = int('SQX_DIGITS') || int('SYMBOL_DIGITS');
    var ticksPerPip = 1;
    if (isForex) {
      var pipSize = quote === 'JPY' ? 0.01 : 0.0001;
      ticksPerPip = digits > 0
        ? Math.max(1, Math.round(pipSize * Math.pow(10, digits)))
        : 10;
    }
    var pipTickStep = digits > 0
      ? Math.pow(10, -digits)
      : (tickSize > 0 ? tickSize : point);
    var pipTickSize = pipTickStep * ticksPerPip;

    // Fuente de verdad: valores que ya calculó el script MT5 (SQXInfoScript).
    if (get('SQX_TICKS_PER_PIP')) ticksPerPip = int('SQX_TICKS_PER_PIP');
    if (get('SQX_TICK_STEP')) pipTickStep = num('SQX_TICK_STEP');
    if (get('SQX_PIP_SIZE')) pipTickSize = num('SQX_PIP_SIZE');
    else pipTickSize = pipTickStep * ticksPerPip;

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

    // El swap se expresa en su unidad nativa según el modo (MQL5): 'points' (1),
    // dinero (2-5) o 'percentage' (6-7). Solo el tipo money se convierte a USD;
    // points y percentage se pasan tal cual (sin conversión de unidades ni FX).
    var swapLongRaw = swapLongPts;
    var swapShortRaw = swapShortPts;
    // Moneda del swap en dinero segun ENUM_SYMBOL_SWAP_MODE (MQL5):
    //   2=CURRENCY_SYMBOL -> base    3=CURRENCY_MARGIN -> margin
    //   4=CURRENCY_DEPOSIT -> deposito (asumido USD) -> sin conversion
    //   5=CURRENCY_PROFIT -> quote
    var swapCcy = function (mode) {
      if (mode === 2) return base || '';
      if (mode === 3) return margin || '';
      if (mode === 4) return '';
      if (mode === 5) return quote || '';
      return '';
    };
    var swapLongUSD = swapType === 'money'
      ? convertToUSD(swapLongRaw, swapCcy(swapMode), opts.fxRates, fxEnabled)
      : swapLongRaw;
    var swapShortUSD = swapType === 'money'
      ? convertToUSD(swapShortRaw, swapCcy(swapMode), opts.fxRates, fxEnabled)
      : swapShortRaw;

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
      if (swapType === 'points') return fmtNum(pts, 6) + ' pts';
      if (swapType === 'percentage') return fmtNum(pts, 6) + ' %';
      if (!ccy) return fmtNum(pts, 6);
      return fmtNum(pts, 6) + ' ' + ccy + (ccy !== 'USD' ? '→USD' : '');
    };
    var note = {
      pipTickSize: 'tickSize ' + fmtNum(pipTickStep) + ' × ' + ticksPerPip,
      pointValueUSD: pvNote,
      defaultSpreadPips: int('SYMBOL_SPREAD') + ' pts ÷ ' + ticksPerPip + ' t/pip',
      minDistance: stopsLevel + ' pts ÷ ' + ticksPerPip + ' t/pip',
      swapLongUSD: swapNote(swapLongPts),
      swapShortUSD: swapNote(swapShortPts)
    };

    // ── Check de coherencia del spread (regla SQX) ─────────────────────────
    // Regla correcta:
    //   Spread real  = Ask − Bid                    (en unidades de precio)
    //   Spread SQX   = Spread real / Pip Size       (en pips)
    //   Coste ($/lote)= Spread SQX × Point Value × Pip Size
    //                 = Spread real × Point Value   (el Pip Size se cancela)
    //
    // Fuente del spread real:
    //   • Si el CSV trae SYMBOL_BID/SYMBOL_ASK → Ask − Bid (fuente de verdad).
    //   • Si no → SYMBOL_SPREAD (points) × pipTickStep (precio por point), que
    //     es el mismo valor que alimenta defaultSpreadPips.
    // El check compara el Spread SQX resultante contra defaultSpreadPips (lo
    // que realmente se escribe en SQX) y reporta si son coherentes, más el
    // coste en $ por lote para cotejar contra lo que reporta MT5.
    var bid = num('SYMBOL_BID');
    var ask = num('SYMBOL_ASK');
    var hasAskBid = bid > 0 && ask >= bid;
    var spreadRealPrice = hasAskBid
      ? (ask - bid)
      : (int('SYMBOL_SPREAD') * pipTickStep);
    var spreadSqx = pipTickSize > 0 ? spreadRealPrice / pipTickSize : 0;
    var spreadCostUSD = spreadSqx * pointValueUSD * pipTickSize;
    // Tolerancia relativa: se considera coherente si no difiere >5%.
    var spreadCoherent = pipTickSize > 0 && spreadPips > 0
      ? Math.abs(spreadSqx - spreadPips) / spreadPips <= 0.05
      : false;
    var spreadCheck = {
      source: hasAskBid ? 'askbid' : 'spread',
      bid: fmtNum(bid),
      ask: fmtNum(ask),
      spreadRealPrice: fmtNum(spreadRealPrice, 6),
      pipSize: fmtNum(pipTickSize),
      spreadSQX: fmtNum(spreadSqx, 4),
      defaultSpreadPips: fmtNum(spreadPips, 2),
      pointValueUSD: fmtNum(pointValueUSD),
      costUSD: fmtNum(spreadCostUSD, 4),
      coherent: spreadCoherent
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
      swapLongRaw: fmtNum(swapLongPts, 6),
      swapShortRaw: fmtNum(swapShortPts, 6),
      swapTypeXml: swapType,
      decimals: String(digits),
      tripleSwapOn: rolloverDay,
      rolloutHour: defaultRolloutHour,
      note: note,
      spreadCheck: spreadCheck
    };
  }

  // Definición de las filas de la tabla SQX (orden, etiqueta y descripción).
  // commissionType queda intencionalmente fuera (lo rellena el usuario).
  var SQX_FIELDS = [
    { key: 'instrument',            label: 'Instrument',          desc: 'Nombre del símbolo en SQX. Se limpia el sufijo del bróker si el toggle está activo.' },
    { key: 'description',           label: 'Description',         desc: 'Descripción del instrumento que reporta el bróker (SYMBOL_DESCRIPTION).' },
    { key: 'dataType',              label: 'Data type',           desc: 'Tipo de dato en SQX: Forex, CFD, Commodities, Indices, Crypto o Stocks. Se infiere de la categoría y la moneda del símbolo.' },
    { key: 'decimals',              label: 'Digits',              desc: 'Decimales del precio (SYMBOL_DIGITS o SQX_DIGITS). Es la entrada de la que se deriva tickStep = 10^-DIGITS.' },
    { key: 'pipTickSize',           label: 'Pip/Tick size',       desc: 'Tamaño de 1 pip en unidades de precio. Divisas = 10 ticks (5/3 dígitos); el resto (metales, índices...) = 1 tick/pip. Si el CSV trae SQX_PIP_SIZE, se usa ese valor del bróker.' },
    { key: 'pointValueUSD',         label: 'Point value in $',    desc: 'Valor en dólares de 1.0 de movimiento de precio por 1 lote. Forex: contract size × tipo de cambio quote→USD. Resto: tickValue / tickSize (ya en moneda de depósito).' },
    { key: 'pipTickStep',           label: 'Pip/Tick step',       desc: 'Incremento mínimo de precio del símbolo: 10^-DIGITS (o SQX_TICK_STEP si el CSV lo trae).' },
    { key: 'defaultSpreadPips',     label: 'Default spread *pips',desc: 'Spread del bróker expresado en pips (SYMBOL_SPREAD en ticks ÷ ticks por pip). Editable por símbolo.' },
    { key: 'defaultSlippagePips',   label: 'Default slippage *pips', desc: 'Deslizamiento de ejecución por defecto. Se deja en 0; ajústalo según tu bróker. Editable por símbolo.' },
    { key: 'minDistance',           label: 'Min distance',        desc: 'Distancia mínima entre entrada y Stop Loss / Take Profit en pips (SYMBOL_TRADE_STOPS_LEVEL).' },
    { key: 'orderSizeMultiplier',   label: 'Order size multiplier', desc: 'Multiplicador del tamaño de orden. Fijo en 1.' },
    { key: 'orderSizeStep',         label: 'Order size step',     desc: 'Incremento mínimo de volumen permitido (SYMBOL_VOLUME_STEP del bróker).' },
    { key: 'swapUse',               label: 'Swap Use',            desc: 'Indica si el símbolo aplica swap: true si el swap long o short es distinto de 0.' },
    { key: 'swapType',              label: 'Swap type',           desc: 'Cómo se aplica el swap: points (en puntos), money (en $, convertido a USD) o percentage (porcentaje del nominal).' },
    { key: 'swapLongUSD',           label: 'Swap Long',           desc: 'Swap de posiciones largas por día y 1 lote en su unidad nativa: puntos o % sin conversión (tipos points/percentage); $ convertido a USD solo en tipo money (opts.fxRates).' },
    { key: 'swapShortUSD',          label: 'Swap Short',          desc: 'Swap de posiciones cortas por día y 1 lote en su unidad nativa: puntos o % sin conversión (tipos points/percentage); $ convertido a USD solo en tipo money (opts.fxRates).' },
    { key: 'tripleSwapOn',          label: 'Triple swap on',      desc: 'Día de la semana en que se aplica el swap triple (SYMBOL_SWAP_ROLLOVER3DAYS).' },
    { key: 'rolloutHour',           label: 'Rollout hour',        desc: 'Hora de cierre de sesión en la que SQX ejecuta el rollover del swap. Editable por símbolo.' }
  ];
export { parseCsv, cleanInstrument, mapSymbolToSqx, mapDataType, convertToUSD, fmtNum, fmtJavaDouble, buildInstrumentsXml, DATATYPE_XML_INT, COMMISSIONS_XML, SQX_FIELDS, DEFAULT_ROLLOUT_HOUR };
