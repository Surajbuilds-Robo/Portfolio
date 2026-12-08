const express = require('express');
const rateLimit = require('express-rate-limit');
const { login, logout, getMe } = require('../controllers/authController');
const { authenticateAdmin, verifyCsrfOrigin } = require('../middleware/authMiddleware');

const router = express.Router();

const loginRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many login attempts. Please try again after 15 minutes.',
  },
});

router.post('/login', loginRateLimiter, login);
router.post('/logout', verifyCsrfOrigin, logout);
router.get('/me', authenticateAdmin, getMe);

module.exports = router;
