const Project = require('../models/Project');

const PROJECT_SORT = { displayOrder: 1, updatedAt: -1, createdAt: -1 };

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parsePagination = (query) => {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (page - 1) * limit;
  return { page, limit, skip };
};

const buildFilterQuery = (query, forcedStatus = null) => {
  const filter = {};

  if (forcedStatus) {
    filter.status = forcedStatus;
  } else if (query.status && ['draft', 'published', 'archived'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.category && typeof query.category === 'string' && query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, 'i');
  }

  if (query.featured === 'true') {
    filter.featured = true;
  } else if (query.featured === 'false') {
    filter.featured = false;
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [{ title: searchRegex }, { technologies: searchRegex }];
  }

  return filter;
};

const handleMongoError = (error, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A project with this slug already exists',
    });
  }
  if (error.name === 'ValidationError') {
    const messages = Object.values(error.errors).map((err) => err.message);
    return res.status(400).json({
      success: false,
      message: messages.join('; '),
    });
  }
  return next(error);
};

/**
 * GET /api/projects
 * Public: list published projects with pagination, filtering, and search.
 */
const getPublishedProjects = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = buildFilterQuery(req.query, 'published');

    const [projects, total] = await Promise.all([
      Project.find(filter).sort(PROJECT_SORT).skip(skip).limit(limit),
      Project.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      message: 'Projects retrieved successfully',
      data: projects,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/projects/featured
 * Public: list featured published projects.
 */
const getFeaturedProjects = async (req, res, next) => {
  try {
    const limit = Math.min(20, Math.max(1, parseInt(req.query.limit, 10) || 6));

    const projects = await Project.find({ status: 'published', featured: true })
      .sort(PROJECT_SORT)
      .limit(limit);

    return res.status(200).json({
      success: true,
      message: 'Featured projects retrieved successfully',
      data: projects,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/projects/:slug
 * Public: retrieve a single published project by slug.
 */
const getPublishedProjectBySlug = async (req, res, next) => {
  try {
    const slug = (req.params.slug || '').trim().toLowerCase();
    const project = await Project.findOne({ slug, status: 'published' });

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project retrieved successfully',
      data: project,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/projects/admin/all
 * Admin: list all projects (including draft and archived) with pagination & filters.
 */
const getAllProjectsAdmin = async (req, res, next) => {
  try {
    const { page, limit, skip } = parsePagination(req.query);
    const filter = buildFilterQuery(req.query, null);

    const [projects, total] = await Promise.all([
      Project.find(filter).sort(PROJECT_SORT).skip(skip).limit(limit),
      Project.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(total / limit) || 1;

    return res.status(200).json({
      success: true,
      message: 'All projects retrieved successfully',
      data: projects,
      pagination: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/projects
 * Admin: create a new project.
 */
const createProject = async (req, res, next) => {
  try {
    const project = await Project.create(req.sanitizedProject);

    return res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: project,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * PUT /api/projects/:id
 * Admin: update an existing project by ID.
 */
const updateProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: req.sanitizedProject },
      { returnDocument: 'after', runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project updated successfully',
      data: project,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * DELETE /api/projects/:id
 * Admin: delete a project by ID.
 */
const deleteProject = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndDelete(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project deleted successfully',
      data: { id: project._id },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/projects/:id/status
 * Admin: update project status (draft, published, archived).
 */
const updateProjectStatus = async (req, res, next) => {
  try {
    const project = await Project.findByIdAndUpdate(
      req.params.id,
      { $set: { status: req.body.status } },
      { returnDocument: 'after', runValidators: true }
    );

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Project status updated successfully',
      data: project,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * PATCH /api/projects/:id/featured
 * Admin: set or toggle featured flag.
 */
const toggleProjectFeatured = async (req, res, next) => {
  try {
    const project = await Project.findById(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found',
      });
    }

    project.featured =
      typeof req.body?.featured === 'boolean' ? req.body.featured : !project.featured;
    await project.save();

    return res.status(200).json({
      success: true,
      message: 'Project featured status updated successfully',
      data: project,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * PATCH /api/projects/reorder
 * Admin: batch-update displayOrder for projects.
 */
const reorderProjects = async (req, res, next) => {
  try {
    const operations = req.body.items.map((item) => ({
      updateOne: {
        filter: { _id: item.id },
        update: { $set: { displayOrder: item.displayOrder } },
      },
    }));

    const result = await Project.bulkWrite(operations);

    return res.status(200).json({
      success: true,
      message: 'Projects reordered successfully',
      data: {
        matchedCount: result.matchedCount,
        modifiedCount: result.modifiedCount,
      },
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getPublishedProjects,
  getFeaturedProjects,
  getPublishedProjectBySlug,
  getAllProjectsAdmin,
  createProject,
  updateProject,
  deleteProject,
  updateProjectStatus,
  toggleProjectFeatured,
  reorderProjects,
};
