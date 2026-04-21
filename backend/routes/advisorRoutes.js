// ============================================================
// routes/advisorRoutes.js
// ============================================================
const express = require('express');
const router  = express.Router();
const { analyzeProfile, chatAdvisor, getHistory } = require('../controllers/advisorController');
const { authMiddleware } = require('../middlewares/authMiddleware');

// All advisor routes require auth
router.post('/analyze', authMiddleware, analyzeProfile);   // POST /api/advisor/analyze
router.post('/chat',    authMiddleware, chatAdvisor);       // POST /api/advisor/chat
router.get('/history',  authMiddleware, getHistory);        // GET  /api/advisor/history

module.exports = router;
