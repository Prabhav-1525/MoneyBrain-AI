// ============================================================
// services/apiService.js  –  All backend API calls
// ============================================================
const BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

const token = () => (typeof window !== 'undefined' ? localStorage.getItem('MoneyBrain AI_token') : null);

const headers = (extra = {}) => ({
  'Content-Type': 'application/json',
  ...(token() ? { Authorization: `Bearer ${token()}` } : {}),
  ...extra,
});

async function handle(res) {
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
  return data;
}

const get  = (path)       => fetch(`${BASE}${path}`,             { headers: headers() }).then(handle);
const post = (path, body) => fetch(`${BASE}${path}`, { method: 'POST', headers: headers(), body: JSON.stringify(body) }).then(handle);

// ── Auth ──────────────────────────────────────────────────
export const registerUser   = (d) => post('/auth/register', d);
export const loginUser      = (d) => post('/auth/login',    d);
export const googleAuthUser = (accessToken) => post('/auth/google', { access_token: accessToken });
export const getMe          = ()  => get('/auth/me');

// ── Advisor ───────────────────────────────────────────────
export const analyzeProfile     = (d) => post('/advisor/analyze', d);
export const chatAdvisor        = (d) => post('/advisor/chat',    d);
export const getAdviceHistory   = ()  => get('/advisor/history');

// ── Investments / SIP ────────────────────────────────────
export const simulateSIP        = (d) => post('/investments/sip-simulate', d);
export const getInvestments     = ()  => get('/investments');
export const addInvestment      = (d) => post('/investments', d);

// ── Loans ─────────────────────────────────────────────────
export const checkLoanEligibility = (d) => post('/loans/eligibility', d);
export const getLoanHistory       = ()  => get('/loans/history');

// ── Documents ─────────────────────────────────────────────
export const analyzeDocument   = (d) => post('/documents/analyze', d);
export const getDocuments      = ()  => get('/documents');

// ── Stocks ────────────────────────────────────────────────
export const getMarketIndices  = ()   => get('/stocks/indices');
export const searchStocks      = (q)  => get(`/stocks/search?q=${encodeURIComponent(q)}`);
export const getStockQuote     = (s)  => get(`/stocks/${s}`);
export const getStockHistory   = (s, days = 30) => get(`/stocks/${s}/history?days=${days}`);
export const getTopGainers     = ()   => get('/stocks/gainers');
export const getTopLosers      = ()   => get('/stocks/losers');

// ── Portfolio ─────────────────────────────────────────────
export const optimizePortfolio = (d) => post('/portfolio/optimize', d);
