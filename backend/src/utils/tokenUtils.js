const jwt = require('jsonwebtoken');

const DEFAULT_EXPIRES_IN = '1d';
const DEFAULT_COOKIE_NAME = 'suraj_admin_token';
const MIN_SECRET_LENGTH = 32;

/**
 * Retrieve and validate the JWT signing secret.
 * Enforces presence and minimum entropy length.
 */
const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.trim().length < MIN_SECRET_LENGTH) {
    throw new Error(
      `JWT_SECRET must be configured and at least ${MIN_SECRET_LENGTH} characters long.`
    );
  }
  return secret;
};

/**
 * Convert a duration string (e.g. "1d", "12h", "30m", "60s") to milliseconds.
 */
const parseDurationToMs = (duration) => {
  if (typeof duration === 'number' && Number.isFinite(duration)) {
    return duration * 1000;
  }

  const str = String(duration || DEFAULT_EXPIRES_IN).trim();
  const match = /^(\d+)([smhd])?$/i.exec(str);
  if (!match) {
    return 24 * 60 * 60 * 1000;
  }

  const value = Number(match[1]);
  const unit = (match[2] || 's').toLowerCase();
  const multipliers = {
    s: 1000,
    m: 60 * 1000,
    h: 60 * 60 * 1000,
    d: 24 * 60 * 60 * 1000,
  };

  return value * multipliers[unit];
};

const getCookieName = () => process.env.COOKIE_NAME || DEFAULT_COOKIE_NAME;

const getCookieOptions = () => {
  const isProduction = process.env.NODE_ENV === 'production';
  const secure = isProduction || process.env.COOKIE_SECURE === 'true';
  const expiresIn = process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN;

  return {
    httpOnly: true,
    secure,
    sameSite: 'strict',
    path: '/api',
    maxAge: parseDurationToMs(expiresIn),
  };
};

const generateAdminToken = (admin) => {
  const secret = getJwtSecret();
  const expiresIn = process.env.JWT_EXPIRES_IN || DEFAULT_EXPIRES_IN;

  return jwt.sign(
    {
      sub: admin._id.toString(),
      role: admin.role,
    },
    secret,
    {
      expiresIn,
      algorithm: 'HS256',
    }
  );
};

const verifyAdminToken = (token) => {
  const secret = getJwtSecret();
  return jwt.verify(token, secret, { algorithms: ['HS256'] });
};

const setAuthCookie = (res, token) => {
  res.cookie(getCookieName(), token, getCookieOptions());
};

const clearAuthCookie = (res) => {
  const { maxAge, ...clearOptions } = getCookieOptions();
  res.clearCookie(getCookieName(), clearOptions);
};

module.exports = {
  getJwtSecret,
  getCookieName,
  getCookieOptions,
  generateAdminToken,
  verifyAdminToken,
  setAuthCookie,
  clearAuthCookie,
};
