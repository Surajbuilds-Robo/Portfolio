const mongoose = require('mongoose');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_STATUSES = ['unread', 'read', 'replied', 'archived'];

const MAX_BODY_BYTES = 16 * 1024; // 16 KB max payload for public contact submissions
const LIMITS = {
  name: 100,
  email: 254,
  subject: 200,
  message: 5000,
};

const validateObjectId = (paramName = 'id') => (req, res, next) => {
  const id = req.params[paramName];
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: `Invalid ${paramName} format`,
    });
  }
  return next();
};

const enforceMessageBodyLimit = (req, res, next) => {
  const contentLength = parseInt(req.get('content-length') || '0', 10);
  if (contentLength > MAX_BODY_BYTES) {
    return res.status(413).json({
      success: false,
      message: 'Request payload is too large',
    });
  }
  return next();
};

const validateCreateMessage = (req, res, next) => {
  const body = req.body || {};

  // Honeypot check (without modifying the persisted Message schema)
  if (typeof body.website === 'string' && body.website.trim().length > 0) {
    return res.status(400).json({
      success: false,
      message: 'Invalid message submission',
    });
  }

  const { name, email, subject, message } = body;

  if (typeof name !== 'string' || !name.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Name is required',
    });
  }
  if (typeof email !== 'string' || !email.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Email is required',
    });
  }
  if (typeof subject !== 'string' || !subject.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Subject is required',
    });
  }
  if (typeof message !== 'string' || !message.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Message is required',
    });
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();
  const trimmedSubject = subject.trim();
  const trimmedMessage = message.trim();

  if (trimmedName.length > LIMITS.name) {
    return res.status(400).json({
      success: false,
      message: `Name cannot exceed ${LIMITS.name} characters`,
    });
  }
  if (trimmedEmail.length > LIMITS.email || !EMAIL_REGEX.test(trimmedEmail)) {
    return res.status(400).json({
      success: false,
      message: 'Please provide a valid email address',
    });
  }
  if (trimmedSubject.length > LIMITS.subject) {
    return res.status(400).json({
      success: false,
      message: `Subject cannot exceed ${LIMITS.subject} characters`,
    });
  }
  if (trimmedMessage.length > LIMITS.message) {
    return res.status(400).json({
      success: false,
      message: `Message cannot exceed ${LIMITS.message} characters`,
    });
  }

  // Strictly whitelist only visitor-allowed fields; status is never accepted
  req.sanitizedMessage = {
    name: trimmedName,
    email: trimmedEmail,
    subject: trimmedSubject,
    message: trimmedMessage,
  };

  return next();
};

const validateMessageStatus = (req, res, next) => {
  const { status } = req.body || {};
  if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }
  return next();
};

module.exports = {
  VALID_STATUSES,
  validateObjectId,
  enforceMessageBodyLimit,
  validateCreateMessage,
  validateMessageStatus,
};
