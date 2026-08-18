// data/bsg-core/symbols.mjs — Clasificación de símbolos y mapeos Yahoo.
// Parte del split de bsg-core.mjs (Fase refactor). Fuente única de verdad.

// Mapas hardcodeados de futuros / índices / commodities.
export const FUTURES_MAP = {NQ:'NQ=F',ES:'ES=F',YM:'YM=F',RTY:'RTY=F',CL:'CL=F',GC:'GC=F',SI:'SI=F',NG:'NG=F',ZB:'ZB=F',ZN:'ZN=F',MNQ:'NQ=F',MES:'ES=F',MCL:'CL=F',MGC:'GC=F','6B':'6B=F','6E':'6E=F','6J':'6J=F','6A':'6A=F','6C':'6C=F','6S':'6S=F','6M':'6M=F','6N':'6N=F',HG:'HG=F',PL:'PL=F',PA:'PA=F',ZC:'ZC=F',ZW:'ZW=F',ZS:'ZS=F',LE:'LE=F',GF:'GF=F'};
export const INDEX_MAP   = {SPX500:'^GSPC',SP500:'^GSPC',US500:'^GSPC',NDX:'^NDX',US100:'^NDX',NAS100:'^NDX',DJI:'^DJI',US30:'^DJI',DAX:'^GDAXI',GER40:'^GDAXI',FTSE:'^FTSE',UK100:'^FTSE',CAC:'^FCHI',FRA40:'^FCHI',NIKKEI:'^N225',JPN225:'^N225',HSI:'^HSI',VIX:'^VIX',AUS200:'^AXJO',ASX:'^AXJO',ESP35:'^IBEX',IBEX:'^IBEX',HK50:'^HSI',EUSTX50:'^STOXX50E',STOXX:'^STOXX50E'};
export const COMM_MAP    = {XAUUSD:'GC=F',GOLD:'GC=F',XAGUSD:'SI=F',SILVER:'SI=F',XTIUSD:'CL=F',OIL:'CL=F',WTI:'CL=F',USOIL:'CL=F',XBRUSD:'BZ=F',BRENT:'BZ=F',UKOIL:'BZ=F',NATGAS:'NG=F',XPDUSD:'PA=F',PALLADIUM:'PA=F',XPTUSD:'PL=F',PLATINUM:'PL=F',XCUUSD:'HG=F',COPPER:'HG=F'};

export function toYahooSym(raw) {
  const b = raw.trim().toUpperCase().replace(/[_\-].*$/, '');
  if (FUTURES_MAP[b]) return FUTURES_MAP[b];
  if (INDEX_MAP[b])   return INDEX_MAP[b];
  if (COMM_MAP[b])    return COMM_MAP[b];
  if (/^(BTC|ETH|XRP|SOL|DOGE|BNB|ADA|MATIC)/.test(b)) {
    const ccy = b.replace(/(USD|EUR|USDT|BUSD)$/, '');
    return ccy !== b ? ccy + '-USD' : b + '-USD';
  }
  if (b.length === 6) return b + '=X';
  return b;
}

export function classifySym(raw, quoteType) {
  const b = raw.trim().toUpperCase().replace(/[_\-].*$/, '');
  if (FUTURES_MAP[b]) {
    if (['CL','NG','MCL','HG','PL','PA','GC','SI','ZC','ZW','ZS','LE','GF'].includes(b)) return 'commodity';
    if (['6B','6E','6J','6A','6C','6S','6M','6N'].includes(b)) return 'forex_minor';
    return 'index';
  }
  if (['EURUSD','GBPUSD','USDJPY','USDCHF','AUDUSD','USDCAD','NZDUSD'].includes(b)) return 'forex_major';
  if (COMM_MAP[b]) return 'commodity';
  if (INDEX_MAP[b]) return 'index';
  if (/^(BTC|ETH|XRP|SOL|DOGE|BNB|ADA|MATIC)/.test(b)) return 'crypto';
  if (quoteType === 'CRYPTOCURRENCY') return 'crypto';
  if (quoteType === 'FUTURE' || quoteType === 'INDEX') return 'index';
  const CCY = ['USD','EUR','GBP','JPY','CHF','AUD','CAD','NZD'];
  if (b.length === 6 && CCY.some(c => b.startsWith(c)) && CCY.some(c => b.endsWith(c))) return 'forex_minor';
  return 'stock';
}

// Tamaño del "pip" (o punto) por símbolo. Forex: 0.0001 (0.01 pares JPY).
// Commodities: 0.01 (convención broker, ej. XAUUSD). Resto: 1 punto de precio.
export function pipSizeFor(sym, assetType) {
  const s = String(sym || '').toUpperCase();
  if (assetType === 'forex_major' || assetType === 'forex_minor') return /JPY$/.test(s) ? 0.01 : 0.0001;
  if (assetType === 'commodity') return 0.01;
  return 1; // index, crypto, stock → puntos
}
