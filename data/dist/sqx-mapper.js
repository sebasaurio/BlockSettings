// ⚠ GENERATED FILE — DO NOT EDIT.
// Source of truth: data/sqx-mapper.mjs
// Regenerate with: node tools/build-dist.mjs

var SQX_MAPPER = (() => {
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __export = (target, all) => {
    for (var name in all)
      __defProp(target, name, { get: all[name], enumerable: true });
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

  // data/sqx-mapper.mjs
  var sqx_mapper_exports = {};
  __export(sqx_mapper_exports, {
    COMMISSIONS_XML: () => COMMISSIONS_XML,
    DATATYPE_XML_INT: () => DATATYPE_XML_INT,
    DEFAULT_ROLLOUT_HOUR: () => DEFAULT_ROLLOUT_HOUR,
    SQX_FIELDS: () => SQX_FIELDS,
    buildInstrumentsXml: () => buildInstrumentsXml,
    cleanInstrument: () => cleanInstrument,
    convertToUSD: () => convertToUSD,
    fmtJavaDouble: () => fmtJavaDouble,
    fmtNum: () => fmtNum,
    mapDataType: () => mapDataType,
    mapSymbolToSqx: () => mapSymbolToSqx,
    parseCsv: () => parseCsv
  });
  var FIAT = /* @__PURE__ */ new Set(["USD", "EUR", "GBP", "JPY", "CHF", "AUD", "NZD", "CAD", "CNH", "CNY", "SGD", "SEK", "NOK", "DKK", "HKD", "MXN", "ZAR", "TRY", "PLN", "CZK", "HUF", "RON", "ILS", "THB", "KRW", "TWD", "INR", "BRL", "RUB", "NOK", "SEK", "NZD", "MXN", "ZAR"]);
  var DAYS = ["SUNDAY", "MONDAY", "TUESDAY", "WEDNESDAY", "THURSDAY", "FRIDAY", "SATURDAY"];
  var SWAP_TYPE_BY_MODE = {
    // ENUM_SYMBOL_SWAP_MODE (MQL5 oficial): el tipo SQX resultante.
    // 0=DISABLED, 1=POINTS → 'points', 2=CURRENCY_SYMBOL, 3=CURRENCY_MARGIN,
    // 4=CURRENCY_DEPOSIT, 5=CURRENCY_PROFIT → 'money',
    // 6=INTEREST_CURRENT, 7=INTEREST_OPEN → 'percentage'.
    0: "disabled",
    1: "points",
    2: "money",
    3: "money",
    4: "money",
    5: "money",
    6: "percentage",
    7: "percentage"
  };
  var DATA_TYPE_MAP = {
    "metals": "Commodities",
    "commodities": "Commodities",
    "commodity": "Commodities",
    "energies": "Commodities",
    "energy": "Commodities",
    "energycfd": "Commodities",
    "index": "Indices",
    "indices": "Indices",
    "indexes": "Indices",
    "indicescfd": "Indices",
    "indexcfd": "Indices",
    "crypto": "Crypto",
    "cryptocurrencies": "Crypto",
    "cripto": "Crypto",
    "criptomonedas": "Crypto",
    "cryptos": "Crypto",
    "stocks": "Stocks",
    "shares": "Stocks",
    "equities": "Stocks",
    "stock": "Stocks",
    "currency": "Forex",
    "forex": "Forex",
    "currencies": "Forex",
    "cfd": "CFD"
  };
  var METAL_BASE_RE = /^(xau|xag|xpt|xpd|xcu|gold|silver|platinum|palladium|copper|oil|brent|wti|gas|natgas|ng)\b/i;
  var CRYPTO_BASE_RE = /^(btc|eth|xrp|ltc|doge|bch|ada|sol|dot|link|matic|avax|uni|atom)\b/i;
  var DEFAULT_ROLLOUT_HOUR = "23:00";
  var DATATYPE_XML_INT = {
    "Stocks": 1,
    "Futures": 2,
    "Forex": 3,
    "Commodities": 3,
    "CFD": 4,
    "ETFs": 5,
    "Indices": 6,
    "Crypto": 7
  };
  var COMMISSIONS_XML = "&lt;Method type=&quot;None&quot; use=&quot;true&quot;&gt;&lt;Params/&gt;&lt;/Method&gt;";
  function fmtJavaDouble(v) {
    if (typeof v === "string") v = parseFloat(v);
    if (!isFinite(v)) return "0.0";
    if (v === 0) return "0.0";
    var abs = Math.abs(v);
    if (abs >= 1e-3 && abs < 1e7) {
      var s = String(v);
      if (Math.floor(v) === v) s += ".0";
      return s;
    }
    var parts = v.toExponential().split("e");
    var mant = String(parseFloat(parts[0]));
    if (Math.floor(parseFloat(mant)) === parseFloat(mant)) mant += ".0";
    return mant + "E" + parseInt(parts[1], 10);
  }
  function xmlEscape(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function buildInstrumentsXml(bySymbol, broker, symbols) {
    broker = broker || {};
    var id = broker.id === void 0 ? 12 : broker.id;
    var postfix = broker.postfix || "";
    var all = Object.keys(bySymbol || {});
    var symbols = Array.isArray(symbols) && symbols.length ? symbols.filter(function(s) {
      return bySymbol[s];
    }) : all;
    var lines = [];
    for (var i = 0; i < symbols.length; i++) {
      var m = bySymbol[symbols[i]];
      if (!m) continue;
      var name = xmlEscape((m.instrument || symbols[i]) + postfix);
      var swapType = m.swapTypeXml || "points";
      var swapUse = m.swapUse === "true" ? "true" : "false";
      var swapLong = swapType === "money" ? m.swapLongUSD : m.swapLongRaw;
      var swapShort = swapType === "money" ? m.swapShortUSD : m.swapShortRaw;
      var swapXml = xmlEscape(
        '<Swap use="' + swapUse + '" type="' + swapType + '" long="' + (swapLong == null ? "0" : swapLong) + '" short="' + (swapShort == null ? "0" : swapShort) + '" tripleSwapOn="' + (m.tripleSwapOn || "WEDNESDAY") + '" rolloutHour="' + (m.rolloutHour || DEFAULT_ROLLOUT_HOUR) + '"/>'
      );
      var attrs = [
        'instrument="' + name + '"',
        'description="' + xmlEscape(m.description || "") + '"',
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
        'decimals="' + (m.decimals || "0") + '"',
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
      lines.push("  <InstrumentInfo " + attrs.join(" ") + " />");
    }
    var brokerLine = '  <Broker id="' + id + '" name="' + xmlEscape(broker.name || "") + '" description="' + xmlEscape(broker.description || "") + '" timezone="' + xmlEscape(broker.timezone || "Etc/UTC") + '" postfix="' + xmlEscape(postfix) + '" mtUse="' + (broker.mtUse === false ? "false" : "true") + '" spUse="' + (broker.spUse === false ? "false" : "true") + '" />';
    lines.push(brokerLine);
    return "<Instruments>\n" + lines.join("\n") + "\n</Instruments>\n";
  }
  function csvToRows(text) {
    if (typeof text !== "string") throw new Error("CSV vac\xEDo: no se recibi\xF3 texto.");
    text = text.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    var out = [], row = [], cur = "", inQ = false;
    for (var i = 0; i < text.length; i++) {
      var ch = text[i];
      if (inQ) {
        if (ch === '"') {
          if (text[i + 1] === '"') {
            cur += '"';
            i++;
          } else inQ = false;
        } else cur += ch;
      } else if (ch === '"') {
        inQ = true;
      } else if (ch === "," || ch === ";") {
        row.push(cur);
        cur = "";
      } else if (ch === "\n") {
        row.push(cur);
        cur = "";
        if (row.some(function(c) {
          return c.trim() !== "";
        })) out.push(row);
        row = [];
      } else cur += ch;
    }
    row.push(cur);
    if (row.some(function(c) {
      return c.trim() !== "";
    })) out.push(row);
    return out;
  }
  function parseCsv(text) {
    var rows = csvToRows(text);
    if (rows.length < 2) throw new Error("CSV sin datos: se esperaba al menos un encabezado y una fila.");
    var header = rows[0].map(function(h) {
      return String(h).trim();
    });
    var iSym = header.findIndex(function(h) {
      return /^symbol$/i.test(h);
    });
    var iType = header.findIndex(function(h) {
      return /^type$/i.test(h);
    });
    var iProp = header.findIndex(function(h) {
      return /^property$/i.test(h);
    });
    var iVal = header.findIndex(function(h) {
      return /^value$/i.test(h);
    });
    if (iSym < 0 || iType < 0 || iProp < 0 || iVal < 0) {
      throw new Error("CSV inv\xE1lido: el encabezado debe contener Symbol,Type,Property,Value.");
    }
    var map = /* @__PURE__ */ new Map();
    for (var r = 1; r < rows.length; r++) {
      var c = rows[r];
      if (c.length <= Math.max(iSym, iType, iProp, iVal)) continue;
      var sym = String(c[iSym]).trim();
      var prop = String(c[iProp]).trim();
      if (!sym || !prop) continue;
      if (!map.has(sym)) map.set(sym, /* @__PURE__ */ new Map());
      map.get(sym).set(prop, { type: String(c[iType] || "").trim(), value: String(c[iVal] || "") });
    }
    if (map.size === 0) throw new Error("CSV vac\xEDo: no se encontraron propiedades por s\xEDmbolo.");
    return map;
  }
  function cleanInstrument(raw, enabled) {
    if (!enabled || !raw) return raw;
    var s = String(raw).trim();
    s = s.replace(/([._-])(m|i|raw|pro|ecn|stp|std|mini|micro)$/i, "");
    if (s.length >= 6) {
      var before = s;
      s = s.replace(/(m|i)$/i, "");
      if (s.length < 4) s = before;
    }
    return s;
  }
  function fmtNum(v, maxDec) {
    maxDec = maxDec === void 0 ? 8 : maxDec;
    if (typeof v !== "number" || !isFinite(v)) return "0";
    if (Math.abs(v) >= 1e7) return v.toFixed(0);
    var s = v.toFixed(maxDec).replace(/\.?0+$/, "");
    if (s === "-0") s = "0";
    return s;
  }
  function mapDataType(category, base, quote) {
    var key = String(category || "").toLowerCase().replace(/[^a-z0-9]/g, "");
    if (DATA_TYPE_MAP[key]) return DATA_TYPE_MAP[key];
    if (METAL_BASE_RE.test(base || "")) return "Commodities";
    if (CRYPTO_BASE_RE.test(base || "")) return "Crypto";
    if (FIAT.has(base) && FIAT.has(quote)) return "Forex";
    return "CFD";
  }
  function convertToUSD(value, currency, fxRates, enabled) {
    if (!enabled || !value || !currency || currency === "USD") return value;
    if (!fxRates) return value;
    var r = parseFloat(fxRates[currency]);
    if (!isFinite(r) || r <= 0) return value;
    return value * r;
  }
  function mapSymbolToSqx(symbol, data, opts) {
    opts = opts || {};
    var cleanSuffix = opts.cleanSuffix !== false;
    var fxEnabled = opts.convertToUSD !== false;
    var defaultRolloutHour = opts.defaultRolloutHour || DEFAULT_ROLLOUT_HOUR;
    var get = function(p) {
      var e = data.get(p);
      return e ? e.value : "";
    };
    var num = function(p) {
      var v = parseFloat(get(p));
      return isFinite(v) ? v : 0;
    };
    var int = function(p) {
      var v = parseInt(get(p), 10);
      return isFinite(v) ? v : 0;
    };
    var str = function(p) {
      return get(p) || "";
    };
    var tickSize = num("SYMBOL_TRADE_TICK_SIZE");
    var tickValue = num("SYMBOL_TRADE_TICK_VALUE");
    var contractSize = num("SYMBOL_TRADE_CONTRACT_SIZE");
    var point = num("SYMBOL_POINT");
    var base = str("SYMBOL_CURRENCY_BASE");
    var quote = str("SYMBOL_CURRENCY_PROFIT");
    var margin = str("SYMBOL_CURRENCY_MARGIN");
    var dataType = mapDataType(str("SYMBOL_CATEGORY"), base, quote);
    var isForex = dataType === "Forex";
    var digits = int("SQX_DIGITS") || int("SYMBOL_DIGITS");
    var ticksPerPip = 1;
    if (isForex) {
      var pipSize = quote === "JPY" ? 0.01 : 1e-4;
      ticksPerPip = digits > 0 ? Math.max(1, Math.round(pipSize * Math.pow(10, digits))) : 10;
    }
    var pipTickStep = digits > 0 ? Math.pow(10, -digits) : tickSize > 0 ? tickSize : point;
    var pipTickSize = pipTickStep * ticksPerPip;
    if (get("SQX_TICKS_PER_PIP")) ticksPerPip = int("SQX_TICKS_PER_PIP");
    if (get("SQX_TICK_STEP")) pipTickStep = num("SQX_TICK_STEP");
    if (get("SQX_PIP_SIZE")) pipTickSize = num("SQX_PIP_SIZE");
    else pipTickSize = pipTickStep * ticksPerPip;
    var pointValueBasis = 0;
    var pointCcy = "";
    if (isForex && contractSize > 0) {
      pointValueBasis = contractSize;
      pointCcy = quote || "";
    } else if (tickSize > 0 && tickValue > 0) {
      pointValueBasis = tickValue / tickSize;
    } else {
      pointValueBasis = contractSize;
    }
    var pointValueUSD = convertToUSD(pointValueBasis, pointCcy, opts.fxRates, fxEnabled);
    var spreadPips = int("SYMBOL_SPREAD") / ticksPerPip;
    var stopsLevel = int("SYMBOL_TRADE_STOPS_LEVEL");
    var minDistance = stopsLevel / ticksPerPip;
    var volumeStep = num("SYMBOL_VOLUME_STEP");
    var swapMode = int("SYMBOL_SWAP_MODE");
    var swapLongPts = num("SYMBOL_SWAP_LONG");
    var swapShortPts = num("SYMBOL_SWAP_SHORT");
    var swapUse = swapMode !== 0 && (swapLongPts !== 0 || swapShortPts !== 0);
    var swapType = SWAP_TYPE_BY_MODE[swapMode] || "money";
    var swapLongRaw = swapLongPts;
    var swapShortRaw = swapShortPts;
    var swapCcy = function(mode) {
      if (mode === 2) return base || "";
      if (mode === 3) return margin || "";
      if (mode === 4) return "";
      if (mode === 5) return quote || "";
      return "";
    };
    var swapLongUSD = swapType === "money" ? convertToUSD(swapLongRaw, swapCcy(swapMode), opts.fxRates, fxEnabled) : swapLongRaw;
    var swapShortUSD = swapType === "money" ? convertToUSD(swapShortRaw, swapCcy(swapMode), opts.fxRates, fxEnabled) : swapShortRaw;
    var rolloverDay = DAYS[int("SYMBOL_SWAP_ROLLOVER3DAYS")] || "WEDNESDAY";
    var pvNote;
    if (isForex && contractSize > 0) {
      pvNote = "contractSize " + fmtNum(contractSize);
      if (pointCcy && pointCcy !== "USD") pvNote += " " + pointCcy + "\u2192USD";
    } else if (tickSize > 0 && tickValue > 0) {
      pvNote = "tickValue/tickSize " + fmtNum(tickValue) + " \xF7 " + fmtNum(tickSize);
    } else {
      pvNote = "contractSize " + fmtNum(contractSize);
    }
    var swapNote = function(pts) {
      var ccy = swapCcy(swapMode);
      if (swapType === "points") return fmtNum(pts, 6) + " pts";
      if (swapType === "percentage") return fmtNum(pts, 6) + " %";
      if (!ccy) return fmtNum(pts, 6);
      return fmtNum(pts, 6) + " " + ccy + (ccy !== "USD" ? "\u2192USD" : "");
    };
    var note = {
      pipTickSize: "tickSize " + fmtNum(pipTickStep) + " \xD7 " + ticksPerPip,
      pointValueUSD: pvNote,
      defaultSpreadPips: int("SYMBOL_SPREAD") + " pts \xF7 " + ticksPerPip + " t/pip",
      minDistance: stopsLevel + " pts \xF7 " + ticksPerPip + " t/pip",
      swapLongUSD: swapNote(swapLongPts),
      swapShortUSD: swapNote(swapShortPts)
    };
    var bid = num("SYMBOL_BID");
    var ask = num("SYMBOL_ASK");
    var hasAskBid = bid > 0 && ask >= bid;
    var spreadRealPrice = hasAskBid ? ask - bid : int("SYMBOL_SPREAD") * pipTickStep;
    var spreadSqx = pipTickSize > 0 ? spreadRealPrice / pipTickSize : 0;
    var spreadCostUSD = spreadSqx * pointValueUSD * pipTickSize;
    var spreadCoherent = pipTickSize > 0 && spreadPips > 0 ? Math.abs(spreadSqx - spreadPips) / spreadPips <= 0.05 : false;
    var spreadCheck = {
      source: hasAskBid ? "askbid" : "spread",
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
      description: str("SYMBOL_DESCRIPTION"),
      dataType,
      pipTickSize: fmtNum(pipTickSize),
      pointValueUSD: fmtNum(pointValueUSD),
      pipTickStep: fmtNum(pipTickStep),
      defaultSpreadPips: fmtNum(spreadPips, 2),
      defaultSlippagePips: "0",
      minDistance: fmtNum(minDistance, 2),
      orderSizeMultiplier: "1",
      orderSizeStep: fmtNum(volumeStep),
      swapUse: swapUse ? "true" : "false",
      swapType,
      swapLongUSD: fmtNum(swapLongUSD, 6),
      swapShortUSD: fmtNum(swapShortUSD, 6),
      swapLongRaw: fmtNum(swapLongPts, 6),
      swapShortRaw: fmtNum(swapShortPts, 6),
      swapTypeXml: swapType,
      decimals: String(digits),
      tripleSwapOn: rolloverDay,
      rolloutHour: defaultRolloutHour,
      note,
      spreadCheck
    };
  }
  var SQX_FIELDS = [
    { key: "instrument", label: "Instrument", desc: "Nombre del s\xEDmbolo en SQX. Se limpia el sufijo del br\xF3ker si el toggle est\xE1 activo." },
    { key: "description", label: "Description", desc: "Descripci\xF3n del instrumento que reporta el br\xF3ker (SYMBOL_DESCRIPTION)." },
    { key: "dataType", label: "Data type", desc: "Tipo de dato en SQX: Forex, CFD, Commodities, Indices, Crypto o Stocks. Se infiere de la categor\xEDa y la moneda del s\xEDmbolo." },
    { key: "decimals", label: "Digits", desc: "Decimales del precio (SYMBOL_DIGITS o SQX_DIGITS). Es la entrada de la que se deriva tickStep = 10^-DIGITS." },
    { key: "pipTickSize", label: "Pip/Tick size", desc: "Tama\xF1o de 1 pip en unidades de precio. Divisas = 10 ticks (5/3 d\xEDgitos); el resto (metales, \xEDndices...) = 1 tick/pip. Si el CSV trae SQX_PIP_SIZE, se usa ese valor del br\xF3ker." },
    { key: "pointValueUSD", label: "Point value in $", desc: "Valor en d\xF3lares de 1.0 de movimiento de precio por 1 lote. Forex: contract size \xD7 tipo de cambio quote\u2192USD. Resto: tickValue / tickSize (ya en moneda de dep\xF3sito)." },
    { key: "pipTickStep", label: "Pip/Tick step", desc: "Incremento m\xEDnimo de precio del s\xEDmbolo: 10^-DIGITS (o SQX_TICK_STEP si el CSV lo trae)." },
    { key: "defaultSpreadPips", label: "Default spread *pips", desc: "Spread del br\xF3ker expresado en pips (SYMBOL_SPREAD en ticks \xF7 ticks por pip). Editable por s\xEDmbolo." },
    { key: "defaultSlippagePips", label: "Default slippage *pips", desc: "Deslizamiento de ejecuci\xF3n por defecto. Se deja en 0; aj\xFAstalo seg\xFAn tu br\xF3ker. Editable por s\xEDmbolo." },
    { key: "minDistance", label: "Min distance", desc: "Distancia m\xEDnima entre entrada y Stop Loss / Take Profit en pips (SYMBOL_TRADE_STOPS_LEVEL)." },
    { key: "orderSizeMultiplier", label: "Order size multiplier", desc: "Multiplicador del tama\xF1o de orden. Fijo en 1." },
    { key: "orderSizeStep", label: "Order size step", desc: "Incremento m\xEDnimo de volumen permitido (SYMBOL_VOLUME_STEP del br\xF3ker)." },
    { key: "swapUse", label: "Swap Use", desc: "Indica si el s\xEDmbolo aplica swap: true si el swap long o short es distinto de 0." },
    { key: "swapType", label: "Swap type", desc: "C\xF3mo se aplica el swap: points (en puntos), money (en $, convertido a USD) o percentage (porcentaje del nominal)." },
    { key: "swapLongUSD", label: "Swap Long", desc: "Swap de posiciones largas por d\xEDa y 1 lote en su unidad nativa: puntos o % sin conversi\xF3n (tipos points/percentage); $ convertido a USD solo en tipo money (opts.fxRates)." },
    { key: "swapShortUSD", label: "Swap Short", desc: "Swap de posiciones cortas por d\xEDa y 1 lote en su unidad nativa: puntos o % sin conversi\xF3n (tipos points/percentage); $ convertido a USD solo en tipo money (opts.fxRates)." },
    { key: "tripleSwapOn", label: "Triple swap on", desc: "D\xEDa de la semana en que se aplica el swap triple (SYMBOL_SWAP_ROLLOVER3DAYS)." },
    { key: "rolloutHour", label: "Rollout hour", desc: "Hora de cierre de sesi\xF3n en la que SQX ejecuta el rollover del swap. Editable por s\xEDmbolo." }
  ];
  return __toCommonJS(sqx_mapper_exports);
})();
