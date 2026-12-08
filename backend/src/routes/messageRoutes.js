const express = require('express');
const rateLimit = require('express-rate-limit');
const {
  submitMessage,
  getAllMessagesAdmin,
  getMessageStatsAdmin,
  getMessageByIdAdmin,
  updateMessageStatusAdmin,
  deleteMessageAdmin,
} = require('../controllers/messageController');
const { authenticateAdmin, verifyCsrfOrigin } = require('../middleware/authMiddleware');
const {
  validateObjectId,
  enforceMessageBodyLimit,
  validateCreateMessage,
  validateMessageStatus,
} = require('../middleware/validateMessage');

const router = express.Router();

const contactRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: {
    success: false,
    message: 'Too many contact submissions. Please try again later.',
  },
});

// Public submission endpoint
router.post(
  '/',
  contactRateLimiter,
  enforceMessageBodyLimit,
  validateCreateMessage,
  submitMessage
);

// Protected admin endpoints (static paths before /admin/:id)
router.get('/admin/all', authenticateAdmin, getAllMessagesAdmin);
router.get('/admin/stats', authenticateAdmin, getMessageStatsAdmin);

router.get(
  '/admin/:id',
  authenticateAdmin,
  validateObjectId('id'),
  getMessageByIdAdmin
);

router.patch(
  '/admin/:id/status',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  validateMessageStatus,
  updateMessageStatusAdmin
);

router.delete(
  '/admin/:id',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  deleteMessageAdmin
);

module.exports = router;
