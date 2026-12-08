const mongoose = require('mongoose');

const ALLOWED_PROJECT_FIELDS = [
  'title',
  'slug',
  'tagline',
  'description',
  'problemStatement',
  'solution',
  'technologies',
  'category',
  'coverImage',
  'gallery',
  'githubUrl',
  'liveDemoUrl',
  'status',
  'featured',
  'displayOrder',
  'startDate',
  'completionDate',
];

const VALID_STATUSES = ['draft', 'published', 'archived'];
const URL_FIELDS = ['coverImage', 'githubUrl', 'liveDemoUrl'];

const isValidHttpUrl = (value) => {
  try {
    const parsed = new URL(value);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const pickAllowedFields = (body) => {
  const sanitized = {};
  for (const field of ALLOWED_PROJECT_FIELDS) {
    if (Object.prototype.hasOwnProperty.call(body, field) && body[field] !== undefined) {
      sanitized[field] = body[field];
    }
  }
  return sanitized;
};

const validateUrls = (payload) => {
  for (const field of URL_FIELDS) {
    if (payload[field] !== undefined && payload[field] !== '') {
      if (typeof payload[field] !== 'string' || !isValidHttpUrl(payload[field].trim())) {
        return `${field} must be a valid http or https URL`;
      }
      payload[field] = payload[field].trim();
    }
  }

  if (payload.gallery !== undefined) {
    if (!Array.isArray(payload.gallery)) {
      return 'gallery must be an array of image objects';
    }
    for (let i = 0; i < payload.gallery.length; i += 1) {
      const item = payload.gallery[i];
      if (!item || typeof item !== 'object' || typeof item.url !== 'string' || !item.url.trim()) {
        return `gallery[${i}].url is required`;
      }
      if (!isValidHttpUrl(item.url.trim())) {
        return `gallery[${i}].url must be a valid http or https URL`;
      }
    }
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

const validateCreateProject = (req, res, next) => {
  const payload = pickAllowedFields(req.body || {});

  if (typeof payload.title !== 'string' || !payload.title.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Project title is required',
    });
  }
  if (typeof payload.slug !== 'string' || !payload.slug.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Project slug is required',
    });
  }
  if (typeof payload.description !== 'string' || !payload.description.trim()) {
    return res.status(400).json({
      success: false,
      message: 'Project description is required',
    });
  }

  if (payload.status !== undefined && !VALID_STATUSES.includes(payload.status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  const urlError = validateUrls(payload);
  if (urlError) {
    return res.status(400).json({
      success: false,
      message: urlError,
    });
  }

  req.sanitizedProject = payload;
  return next();
};

const validateUpdateProject = (req, res, next) => {
  const payload = pickAllowedFields(req.body || {});

  if (Object.keys(payload).length === 0) {
    return res.status(400).json({
      success: false,
      message: 'No valid project fields provided for update',
    });
  }

  if (payload.status !== undefined && !VALID_STATUSES.includes(payload.status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }

  const urlError = validateUrls(payload);
  if (urlError) {
    return res.status(400).json({
      success: false,
      message: urlError,
    });
  }

  req.sanitizedProject = payload;
  return next();
};

const validateProjectStatus = (req, res, next) => {
  const { status } = req.body || {};
  if (typeof status !== 'string' || !VALID_STATUSES.includes(status)) {
    return res.status(400).json({
      success: false,
      message: `Status must be one of: ${VALID_STATUSES.join(', ')}`,
    });
  }
  return next();
};

const validateProjectFeatured = (req, res, next) => {
  if (req.body && req.body.featured !== undefined && typeof req.body.featured !== 'boolean') {
    return res.status(400).json({
      success: false,
      message: 'featured must be a boolean',
    });
  }
  return next();
};

const validateReorderProjects = (req, res, next) => {
  const { items } = req.body || {};

  if (!Array.isArray(items) || items.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'items must be a non-empty array of { id, displayOrder }',
    });
  }

  for (let i = 0; i < items.length; i += 1) {
    const entry = items[i];
    if (
      !entry ||
      !mongoose.Types.ObjectId.isValid(entry.id) ||
      typeof entry.displayOrder !== 'number' ||
      !Number.isFinite(entry.displayOrder)
    ) {
      return res.status(400).json({
        success: false,
        message: `Invalid reorder entry at index ${i}: valid id and numeric displayOrder are required`,
      });
    }
  }

  return next();
};

module.exports = {
  validateObjectId,
  validateCreateProject,
  validateUpdateProject,
  validateProjectStatus,
  validateProjectFeatured,
  validateReorderProjects,
};
