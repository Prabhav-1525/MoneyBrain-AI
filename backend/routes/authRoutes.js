// ============================================================
// routes/authRoutes.js
// ============================================================
const express = require('express');
const router  = express.Router();
const { register, login, googleAuth, getMe } = require('../controllers/authController');
const { authMiddleware }         = require('../middlewares/authMiddleware');

// POST /api/auth/register  – create new account
router.post('/register', register);

// POST /api/auth/login     – login, receive JWT
router.post('/login', login);

// POST /api/auth/google    – verify Google OAuth token, receive JWT
router.post('/google', googleAuth);

// GET  /api/auth/me        – get current user (protected)
router.get('/me', authMiddleware, getMe);

module.exports = router;
