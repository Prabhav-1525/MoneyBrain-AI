// ============================================================
// routes/stockRoutes.js  (public – no auth required)
// ============================================================
const express = require('express');
const router  = express.Router();
const ctrl    = require('../controllers/stockController');

router.get('/indices',         ctrl.getIndices);    // GET /api/stocks/indices
router.get('/search',          ctrl.searchStocks);  // GET /api/stocks/search?q=RELIANCE
router.get('/gainers',         ctrl.getGainers);    // GET /api/stocks/gainers
router.get('/losers',          ctrl.getLosers);     // GET /api/stocks/losers
router.get('/:symbol',         ctrl.getStockQuote); // GET /api/stocks/RELIANCE.BSE
router.get('/:symbol/history', ctrl.getHistory);    // GET /api/stocks/RELIANCE.BSE/history?days=30

module.exports = router;
