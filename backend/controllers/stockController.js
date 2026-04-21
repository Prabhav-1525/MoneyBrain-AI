// ============================================================
// controllers/stockController.js
// ============================================================
const svc = require('../services/stockMarketService');
const { createError } = require('../middlewares/errorMiddleware');

const getIndices     = async (req, res, next) => { try { res.json(await svc.getMarketIndices()); } catch(e){next(e);} };
const searchStocks   = async (req, res, next) => { try { res.json(await svc.searchStocks(req.query.q || '')); } catch(e){next(e);} };
const getGainers     = async (req, res, next) => { try { res.json(await svc.getTopGainers()); } catch(e){next(e);} };
const getLosers      = async (req, res, next) => { try { res.json(await svc.getTopLosers()); } catch(e){next(e);} };

const getStockQuote  = async (req, res, next) => {
  try {
    const data = await svc.getStockQuote(req.params.symbol);
    if (!data) throw createError('Stock not found.', 404);
    res.json(data);
  } catch(e){next(e);}
};

const getHistory = async (req, res, next) => {
  try {
    const days = parseInt(req.query.days) || 30;
    res.json(await svc.getStockHistory(req.params.symbol, days));
  } catch(e){next(e);}
};

module.exports = { getIndices, searchStocks, getGainers, getLosers, getStockQuote, getHistory };
