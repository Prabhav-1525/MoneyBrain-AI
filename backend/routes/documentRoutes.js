// ============================================================
// routes/documentRoutes.js
// ============================================================
const express = require('express');
const router  = express.Router();
const { uploadAndAnalyze, getDocuments } = require('../controllers/documentController');
const { authMiddleware } = require('../middlewares/authMiddleware');

router.post('/analyze', authMiddleware, uploadAndAnalyze); // POST /api/documents/analyze
router.get('/',         authMiddleware, getDocuments);      // GET  /api/documents

module.exports = router;
