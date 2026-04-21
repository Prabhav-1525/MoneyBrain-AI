// ============================================================
// app.js – Express application setup
// ============================================================
require('dotenv').config();
const express    = require('express');
const cors       = require('cors');
const helmet     = require('helmet');
const morgan     = require('morgan');
const rateLimit  = require('express-rate-limit');

// Route imports
const authRoutes        = require('./routes/authRoutes');
const advisorRoutes     = require('./routes/advisorRoutes');
const loanRoutes        = require('./routes/loanRoutes');
const investmentRoutes  = require('./routes/investmentRoutes');
const documentRoutes    = require('./routes/documentRoutes');
const stockRoutes       = require('./routes/stockRoutes');
const portfolioRoutes   = require('./routes/portfolioRoutes');

const { errorMiddleware } = require('./middlewares/errorMiddleware');

const app = express();

// ── Security headers ──────────────────────────────────────
app.use(helmet());

// ── CORS ──────────────────────────────────────────────────
app.use(cors({
  origin : process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}));

// ── Request logging (dev only) ────────────────────────────
if (process.env.NODE_ENV === 'development') {
  app.use(morgan('dev'));
}

// ── Rate limiting ─────────────────────────────────────────
const limiter = rateLimit({
  windowMs : 15 * 60 * 1000, // 15 minutes
  max      : 150,
  message  : { error: 'Too many requests – try again later.' },
});
app.use('/api/', limiter);

// ── Body parsing ──────────────────────────────────────────
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// ── Routes ────────────────────────────────────────────────
app.use('/api/auth',       authRoutes);
app.use('/api/advisor',    advisorRoutes);
app.use('/api/loans',      loanRoutes);
app.use('/api/investments',investmentRoutes);
app.use('/api/documents',  documentRoutes);
app.use('/api/stocks',     stockRoutes);
app.use('/api/portfolio',  portfolioRoutes);

// ── Health check ──────────────────────────────────────────
app.get('/health', (_req, res) =>
  res.json({ status: 'ok', service: 'MoneyBrain AI API', ts: new Date().toISOString() })
);

// ── Global error handler (must be last) ───────────────────
app.use(errorMiddleware);

module.exports = app;
