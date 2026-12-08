const Admin = require('../models/Admin');
const { getCookieName, verifyAdminToken } = require('../utils/tokenUtils');

const SAFE_METHODS = new Set(['GET', 'HEAD', 'OPTIONS']);

/**
 * Authenticate administrator requests using the HTTP-only JWT cookie.
 */
const authenticateAdmin = async (req, res, next) => {
  try {
    const token = req.cookies?.[getCookieName()];

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    let decoded;
    try {
      decoded = verifyAdminToken(token);
    } catch (err) {
      const message =
        err.name === 'TokenExpiredError'
          ? 'Session expired. Please log in again.'
          : 'Invalid authentication token.';
      return res.status(401).json({
        success: false,
        message,
      });
    }

    if (!decoded || !decoded.sub) {
      return res.status(401).json({
        success: false,
        message: 'Invalid authentication token.',
      });
    }

    const admin = await Admin.findById(decoded.sub);

    if (!admin) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required',
      });
    }

    if (!admin.isActive) {
      return res.status(403).json({
        success: false,
        message: 'Administrator account is inactive',
      });
    }

    req.admin = {
      id: admin._id.toString(),
      name: admin.name,
      email: admin.email,
      role: admin.role,
    };

    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * CSRF protection for state-changing authenticated operations.
 * Verifies Origin (or Referer fallback) matches the configured CLIENT_URL.
 */
const verifyCsrfOrigin = (req, res, next) => {
  if (SAFE_METHODS.has(req.method)) {
    return next();
  }

  const allowedOrigin = (process.env.CLIENT_URL || 'http://localhost:5173').replace(/\/+$/, '');
  const originHeader = req.get('origin');
  const refererHeader = req.get('referer');

  let requestOrigin = null;
  if (originHeader) {
    requestOrigin = originHeader.replace(/\/+$/, '');
  } else if (refererHeader) {
    try {
      requestOrigin = new URL(refererHeader).origin;
    } catch {
      requestOrigin = null;
    }
  }

  if (!requestOrigin || requestOrigin !== allowedOrigin) {
    return res.status(403).json({
      success: false,
      message: 'CSRF validation failed: invalid request origin',
    });
  }

  return next();
};

module.exports = {
  authenticateAdmin,
  verifyCsrfOrigin,
};
