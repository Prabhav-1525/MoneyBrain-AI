// ============================================================
// routes/portfolioRoutes.js
// ============================================================
const express = require('express');
const router  = express.Router();
const { getPortfolioOptimization } = require('../services/geminiService');
const { supabase }       = require('../services/supabaseService');
const { authMiddleware } = require('../middlewares/authMiddleware');

// POST /api/portfolio/optimize
router.post('/optimize', authMiddleware, async (req, res, next) => {
  try {
    const result = await getPortfolioOptimization(req.body);

    // Persist recommendation (non-blocking)
    try {
      await supabase.from('ai_recommendations').insert([{
        user_id         : req.user.userId,
        type            : 'portfolio_optimization',
        recommendation  : JSON.stringify(result),
        profile_snapshot: req.body,
      }]);
    } catch (_) {}  // silently ignore save errors

    res.json(result);
  } catch (err) { next(err); }
});

module.exports = router;