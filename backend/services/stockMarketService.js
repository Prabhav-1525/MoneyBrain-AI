// ============================================================
// services/stockMarketService.js
// Alpha Vantage API integration for NSE/BSE stock data
// ============================================================
const axios = require('axios');

const AV_BASE = 'https://www.alphavantage.co/query';
const API_KEY = process.env.ALPHA_VANTAGE_API_KEY || 'demo';

// ── Fallback mock data (used when API key is 'demo' or rate-limited) ──
const MOCK_STOCKS = {
  'RELIANCE.BSE' : { name: 'Reliance Industries', sector: 'Energy',   price: 2847.65, change: 34.20,  pct: 1.22,  high52: 3217.90, low52: 2220.30, mcap: '₹19.27L Cr' },
  'TCS.BSE'      : { name: 'Tata Consultancy',    sector: 'IT',       price: 3912.80, change: -18.45, pct: -0.47, high52: 4592.25, low52: 3311.00, mcap: '₹14.10L Cr' },
  'INFY.BSE'     : { name: 'Infosys',             sector: 'IT',       price: 1678.35, change: 12.75,  pct: 0.77,  high52: 2006.45, low52: 1358.35, mcap: '₹6.98L Cr'  },
  'HDFCBANK.BSE' : { name: 'HDFC Bank',           sector: 'Banking',  price: 1723.40, change: 22.60,  pct: 1.33,  high52: 1880.00, low52: 1363.45, mcap: '₹13.17L Cr' },
  'ICICIBANK.BSE': { name: 'ICICI Bank',          sector: 'Banking',  price: 1198.75, change: 8.30,   pct: 0.70,  high52: 1322.00, low52:  945.60, mcap: '₹8.42L Cr'  },
  'WIPRO.BSE'    : { name: 'Wipro',               sector: 'IT',       price:  487.20, change: -3.45,  pct: -0.70, high52:  571.00, low52:  385.25, mcap: '₹2.53L Cr'  },
  'BAJFINANCE.BSE':{ name: 'Bajaj Finance',       sector: 'NBFC',     price: 7123.45, change: 89.30,  pct: 1.27,  high52: 8192.00, low52: 6187.80, mcap: '₹4.29L Cr'  },
  'SBIN.BSE'     : { name: 'State Bank of India', sector: 'Banking',  price:  834.25, change: 11.45,  pct: 1.39,  high52:  912.10, low52:  595.05, mcap: '₹7.44L Cr'  },
  'TATAMOTORS.BSE':{ name: 'Tata Motors',         sector: 'Auto',     price:  978.30, change: 23.70,  pct: 2.48,  high52: 1179.05, low52:  640.10, mcap: '₹3.61L Cr'  },
  'MARUTI.BSE'   : { name: 'Maruti Suzuki',       sector: 'Auto',     price:12456.80, change:-145.20, pct:-1.15,  high52:13680.00, low52:10200.00, mcap: '₹3.76L Cr'  },
  'SUNPHARMA.BSE': { name: 'Sun Pharma',          sector: 'Pharma',   price: 1756.45, change: 18.90,  pct: 1.09,  high52: 1960.00, low52: 1203.50, mcap: '₹4.21L Cr'  },
  'AXISBANK.BSE' : { name: 'Axis Bank',           sector: 'Banking',  price: 1087.60, change: -5.20,  pct: -0.48, high52: 1339.65, low52:  950.05, mcap: '₹3.35L Cr'  },
};

const INDICES_MOCK = [
  { id: 'nifty50',   name: 'NIFTY 50',    value: 24856.30, change: 142.85, pct: 0.58 },
  { id: 'sensex',    name: 'BSE SENSEX',  value: 81624.10, change: 468.25, pct: 0.58 },
  { id: 'niftyBank', name: 'NIFTY BANK',  value: 53412.70, change: 312.40, pct: 0.59 },
  { id: 'niftyIT',   name: 'NIFTY IT',    value: 38745.60, change:-123.45, pct:-0.32 },
];

// Add tiny live jitter to mock prices
const jitter = (base) => +(base * (1 + (Math.random() - 0.5) * 0.003)).toFixed(2);

// ── Alpha Vantage helpers ─────────────────────────────────

/**
 * Fetch live Global Quote for a BSE symbol.
 * Falls back to mock data on error or when using 'demo' key.
 */
async function getStockQuote(symbol) {
  const sym = symbol.toUpperCase();

  if (API_KEY === 'demo' || API_KEY === 'YOUR_ALPHA_VANTAGE_KEY') {
    const mock = MOCK_STOCKS[sym] || MOCK_STOCKS['RELIANCE.BSE'];
    return {
      symbol   : sym,
      name     : mock.name,
      sector   : mock.sector,
      price    : jitter(mock.price),
      change   : mock.change,
      changePct: mock.pct,
      high52w  : mock.high52,
      low52w   : mock.low52,
      mcap     : mock.mcap,
      source   : 'mock',
      ts       : new Date().toISOString(),
    };
  }

  try {
    const { data } = await axios.get(AV_BASE, {
      params: { function: 'GLOBAL_QUOTE', symbol: sym, apikey: API_KEY },
      timeout: 8000,
    });

    const q = data['Global Quote'];
    if (!q || !q['05. price']) throw new Error('No data from Alpha Vantage');

    return {
      symbol   : sym,
      price    : parseFloat(q['05. price']),
      change   : parseFloat(q['09. change']),
      changePct: parseFloat(q['10. change percent']),
      open     : parseFloat(q['02. open']),
      high     : parseFloat(q['03. high']),
      low      : parseFloat(q['04. low']),
      prevClose: parseFloat(q['08. previous close']),
      volume   : parseInt(q['06. volume']),
      source   : 'alphavantage',
      ts       : new Date().toISOString(),
    };
  } catch (err) {
    console.warn(`Alpha Vantage error for ${sym}: ${err.message} – falling back to mock`);
    const mock = MOCK_STOCKS[sym] || MOCK_STOCKS['RELIANCE.BSE'];
    return { symbol: sym, ...mock, price: jitter(mock.price), source: 'mock', ts: new Date().toISOString() };
  }
}

/**
 * Fetch historical daily data (Alpha Vantage TIME_SERIES_DAILY).
 * Falls back to synthetic mock history.
 */
async function getStockHistory(symbol, days = 30) {
  const sym = symbol.toUpperCase();
  const base = MOCK_STOCKS[sym]?.price || 1000;

  if (API_KEY === 'demo' || API_KEY === 'YOUR_ALPHA_VANTAGE_KEY') {
    return generateMockHistory(base, days);
  }

  try {
    const { data } = await axios.get(AV_BASE, {
      params: { function: 'TIME_SERIES_DAILY', symbol: sym, outputsize: 'compact', apikey: API_KEY },
      timeout: 10000,
    });

    const series = data['Time Series (Daily)'];
    if (!series) throw new Error('No time-series data');

    return Object.entries(series)
      .slice(0, days)
      .reverse()
      .map(([date, v]) => ({
        date,
        open : parseFloat(v['1. open']),
        high : parseFloat(v['2. high']),
        low  : parseFloat(v['3. low']),
        close: parseFloat(v['4. close']),
        volume: parseInt(v['5. volume']),
      }));
  } catch (err) {
    console.warn(`History fallback for ${sym}: ${err.message}`);
    return generateMockHistory(base, days);
  }
}

function generateMockHistory(base, days) {
  let p = base * 0.82;
  return Array.from({ length: days }, (_, i) => {
    p = +(p * (1 + (Math.random() - 0.47) * 0.025)).toFixed(2);
    const d = new Date(); d.setDate(d.getDate() - (days - i));
    return {
      date  : d.toISOString().split('T')[0],
      open  : +(p * 0.998).toFixed(2),
      high  : +(p * 1.012).toFixed(2),
      low   : +(p * 0.988).toFixed(2),
      close : p,
      volume: Math.floor(Math.random() * 10_000_000) + 500_000,
    };
  });
}

async function searchStocks(query) {
  const q = query.toLowerCase();
  return Object.entries(MOCK_STOCKS)
    .filter(([sym, s]) =>
      sym.toLowerCase().includes(q) ||
      s.name.toLowerCase().includes(q) ||
      s.sector.toLowerCase().includes(q)
    )
    .map(([symbol, s]) => ({ symbol, name: s.name, sector: s.sector, price: s.price, changePct: s.pct }))
    .slice(0, 8);
}

async function getMarketIndices() {
  return INDICES_MOCK.map(idx => ({ ...idx, value: jitter(idx.value) }));
}

async function getTopGainers() {
  return Object.entries(MOCK_STOCKS)
    .map(([sym, s]) => ({ symbol: sym, name: s.name, price: s.price, changePct: s.pct, sector: s.sector }))
    .sort((a, b) => b.changePct - a.changePct)
    .slice(0, 5);
}

async function getTopLosers() {
  return Object.entries(MOCK_STOCKS)
    .map(([sym, s]) => ({ symbol: sym, name: s.name, price: s.price, changePct: s.pct, sector: s.sector }))
    .sort((a, b) => a.changePct - b.changePct)
    .slice(0, 5);
}

module.exports = { getStockQuote, getStockHistory, searchStocks, getMarketIndices, getTopGainers, getTopLosers };
