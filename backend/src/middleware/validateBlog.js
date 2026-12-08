const mongoose = require('mongoose');

const ALLOWED_BLOG_FIELDS = [
  'title',
  'slug',
  'excerpt',
  'content',
  'coverImage',
  'tags',
  'category',
  'status',
  'publishedAt',
  'readingTime',
  'author',
];

const VALID_STATUSES = ['draft', 'published'];
const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

const pickAllowedFields = (body) => {
  const sanitized = {};
  for (const field of ALLOWED_BLOG_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      sanitized[field] = body[field];
    }
  }
  return sanitized;
};

const validateCommonBlogFields = (payload) => {
  if (payload.status !== undefined && !VALID_STATUSES.includes(payload.status)) {
    return `Status must be one of: ${VALID_STATUSES.join(', ')}`;
  }

  if (payload.coverImage !== undefined && payload.coverImage !== '') {
    if (typeof payload.coverImage !== 'string' || !isValidHttpUrl(payload.coverImage.trim())) {
      return 'coverImage must be a valid http or https URL';
    }
    payload.coverImage = payload.coverImage.trim();
  }

  if (payload.tags !== undefined) {
    if (!Array.isArray(payload.tags) || payload.tags.some((t) => typeof t !== 'string')) {
      return 'tags must be an array of strings';
    }
    payload.tags = payload.tags.map((t) => t.trim()).filter(Boolean);
  }

  if (payload.readingTime !== undefined && payload.readingTime !== null) {
    if (typeof payload.readingTime !== 'number' || !Number.isFinite(payload.readingTime) || payload.readingTime < 0) {
      return 'readingTime must be a non-negative number';
    }
  }

  if (payload.publishedAt !== undefined && payload.publishedAt !== null) {
    const parsedDate = new Date(payload.publishedAt);
    if (Number.isNaN(parsedDate.getTime())) {
      return 'publishedAt must be a valid date';
    }
    payload.publishedAt = parsedDate;
  }

  return null;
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

const validateCreateBlog = (req, res, next) => {
  const payload = pickAllowedFields(req.body || {});

  if (typeof payload.title !== 'string' || !payload.title.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Blog title is required',
    });
  }

  if (typeof payload.content !== 'string' || !payload.content.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Blog content is required',
    });
  }

  if (payload.slug !== undefined) {
    if (typeof payload.slug !== 'string' || !payload.slug.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Blog slug cannot be empty',
      });
    }
    payload.slug = payload.slug.trim().toLowerCase();
  } else {
    payload.slug = slugify(payload.title);
  }

  if (!SLUG_REGEX.test(payload.slug)) {
    return res.status(400).json({
      success: false,
      message: 'Blog slug must be URL-friendly (lowercase letters, numbers, and hyphens)',
    });
  }

  const fieldError = validateCommonBlogFields(payload);
  if (fieldError) {
    return res.status(400).json({
      success: false,
      message: fieldError,
    });
  }

  req.sanitizedBlog = payload;
  return next();
};

const validateUpdateBlog = (req, res, next) => {
  const payload = pickAllowedFields(req.body || {});

  if (Object.keys(payload).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No valid blog fields provided for update',
    });
  }

  if (payload.slug !== undefined) {
    if (typeof payload.slug !== 'string' || !SLUG_REGEX.test(payload.slug.trim().toLowerCase())) {
      return res.status(400).json({
        success: false,
        message: 'Blog slug must be URL-friendly (lowercase letters, numbers, and hyphens)',
      });
    }
    payload.slug = payload.slug.trim().toLowerCase();
  }

  const fieldError = validateCommonBlogFields(payload);
  if (fieldError) {
    return res.status(400).json({
      success: false,
      message: fieldError,
    });
  }

  req.sanitizedBlog = payload;
  return next();
};

const validateBlogStatus = (req, res, next) => {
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
  validateObjectId,
  validateCreateBlog,
  validateUpdateBlog,
  validateBlogStatus,
};
