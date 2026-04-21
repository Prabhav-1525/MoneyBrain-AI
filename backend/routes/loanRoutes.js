// ============================================================
// routes/loanRoutes.js
// ============================================================
const express = require('express');
const router  = express.Router();
const { checkEligibility, getLoanHistory } = require('../controllers/loanController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/eligibility', authMiddleware, checkEligibility);  // POST /api/loans/eligibility
router.get('/history',      authMiddleware, getLoanHistory);     // GET  /api/loans/history

module.exports = router;
