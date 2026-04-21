// ============================================================
// routes/investmentRoutes.js
// ============================================================
const express = require('express');
const router  = express.Router();
const { simulateSIP, getInvestments, addInvestment } = require('../controllers/investmentController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/sip-simulate', authMiddleware, simulateSIP);    // POST /api/investments/sip-simulate
router.get('/',              authMiddleware, getInvestments); // GET  /api/investments
router.post('/',             authMiddleware, addInvestment);  // POST /api/investments

module.exports = router;
