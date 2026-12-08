const Blog = require('../models/Blog');

const PUBLIC_BLOG_SORT = { publishedAt: -1, createdAt: -1 };
const ADMIN_BLOG_SORT = { updatedAt: -1, createdAt: -1 };
const WORDS_PER_MINUTE = 200;

const escapeRegex = (str) => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const calculateReadingTime = (content) => {
  if (typeof content !== 'string' || !content.trim()) {
    return 1;
  }
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(wordCount / WORDS_PER_MINUTE));
};

const parsePagination = (query) => {
  const currentPage = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 10));
  const skip = (currentPage - 1) * limit;
  return { currentPage, limit, skip };
};

const buildBlogFilter = (query, forcedStatus = null) => {
  const filter = {};

  if (forcedStatus) {
    filter.status = forcedStatus;
  } else if (query.status && ['draft', 'published'].includes(query.status)) {
    filter.status = query.status;
  }

  if (query.category && typeof query.category === 'string' && query.category.trim()) {
    filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, 'i');
  }

  if (query.tag && typeof query.tag === 'string' && query.tag.trim()) {
    filter.tags = new RegExp(`^${escapeRegex(query.tag.trim())}$`, 'i');
  }

  if (query.search && typeof query.search === 'string' && query.search.trim()) {
    const searchRegex = new RegExp(escapeRegex(query.search.trim()), 'i');
    filter.$or = [
      { title: searchRegex },
      { excerpt: searchRegex },
      { tags: searchRegex },
    ];
  }

  return filter;
};

const handleMongoError = (error, res, next) => {
  if (error.code === 11000) {
    return res.status(409).json({
      success: false,
      message: 'A blog post with this slug already exists',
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
 * GET /api/blogs
 * Public: list published blog posts with pagination, search, category & tag filtering.
 */
const getPublishedBlogs = async (req, res, next) => {
  try {
    const { currentPage, limit, skip } = parsePagination(req.query);
    const filter = buildBlogFilter(req.query, 'published');

    const [blogs, totalItems] = await Promise.all([
      Blog.find(filter).sort(PUBLIC_BLOG_SORT).skip(skip).limit(limit),
      Blog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limit) || 1;

    return res.status(200).json({
      success: true,
      message: 'Blog posts retrieved successfully',
      data: blogs,
      pagination: {
        currentPage,
        totalPages,
        totalItems,
        limit,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/blogs/categories
 * Public: list distinct categories from published blog posts.
 */
const getPublishedCategories = async (req, res, next) => {
  try {
    const categories = await Blog.distinct('category', {
      status: 'published',
      category: { $nin: [null, ''] },
    });

    const sorted = categories
      .map((c) => c.trim())
      .filter(Boolean)
      .sort((a, b) => a.localeCompare(b));

    return res.status(200).json({
      success: true,
      message: 'Blog categories retrieved successfully',
      data: sorted,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/blogs/:slug
 * Public: retrieve a single published blog post by slug.
 */
const getPublishedBlogBySlug = async (req, res, next) => {
  try {
    const slug = (req.params.slug || '').trim().toLowerCase();
    const blog = await Blog.findOne({ slug, status: 'published' });

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Blog post retrieved successfully',
      data: blog,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/blogs/admin/all
 * Admin: list all blog posts (including drafts) with pagination & filters.
 */
const getAllBlogsAdmin = async (req, res, next) => {
  try {
    const { currentPage, limit, skip } = parsePagination(req.query);
    const filter = buildBlogFilter(req.query, null);

    const [blogs, totalItems] = await Promise.all([
      Blog.find(filter).sort(ADMIN_BLOG_SORT).skip(skip).limit(limit),
      Blog.countDocuments(filter),
    ]);

    const totalPages = Math.ceil(totalItems / limit) || 1;

    return res.status(200).json({
      success: true,
      message: 'All blog posts retrieved successfully',
      data: blogs,
      pagination: {
        currentPage,
        totalPages,
        totalItems,
        limit,
        hasNextPage: currentPage < totalPages,
        hasPrevPage: currentPage > 1,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/blogs
 * Admin: create a new blog post.
 */
const createBlog = async (req, res, next) => {
  try {
    const data = { ...req.sanitizedBlog };

    if (data.readingTime === undefined || data.readingTime === null) {
      data.readingTime = calculateReadingTime(data.content);
    }

    if (data.status === 'published' && !data.publishedAt) {
      data.publishedAt = new Date();
    }

    const blog = await Blog.create(data);

    return res.status(201).json({
      success: true,
      message: 'Blog post created successfully',
      data: blog,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * PUT /api/blogs/:id
 * Admin: update an existing blog post by ID.
 */
const updateBlog = async (req, res, next) => {
  try {
    const existing = await Blog.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    const updates = { ...req.sanitizedBlog };

    // Recalculate readingTime if content changed and readingTime was not explicitly supplied
    if (
      updates.content !== undefined &&
      (updates.readingTime === undefined || updates.readingTime === null)
    ) {
      updates.readingTime = calculateReadingTime(updates.content);
    } else if (existing.readingTime === undefined || existing.readingTime === null) {
      updates.readingTime = calculateReadingTime(updates.content || existing.content);
    }

    // Publishing date rules: set on first publish, preserve existing date on edits
    if (updates.status === 'published' && !existing.publishedAt && !updates.publishedAt) {
      updates.publishedAt = new Date();
    }

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Blog post updated successfully',
      data: updated,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

/**
 * DELETE /api/blogs/:id
 * Admin: delete a blog post by ID.
 */
const deleteBlog = async (req, res, next) => {
  try {
    const blog = await Blog.findByIdAndDelete(req.params.id);

    if (!blog) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Blog post deleted successfully',
      data: { id: blog._id },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/blogs/:id/status
 * Admin: toggle or set blog status (draft / published).
 */
const updateBlogStatus = async (req, res, next) => {
  try {
    const existing = await Blog.findById(req.params.id);

    if (!existing) {
      return res.status(404).json({
        success: false,
        message: 'Blog post not found',
      });
    }

    const { status } = req.body;
    const updates = { status };

    if (status === 'published' && !existing.publishedAt) {
      updates.publishedAt = new Date();
    }

    const updated = await Blog.findByIdAndUpdate(
      req.params.id,
      { $set: updates },
      { returnDocument: 'after', runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: 'Blog status updated successfully',
      data: updated,
    });
  } catch (error) {
    return handleMongoError(error, res, next);
  }
};

module.exports = {
  getPublishedBlogs,
  getPublishedCategories,
  getPublishedBlogBySlug,
  getAllBlogsAdmin,
  createBlog,
  updateBlog,
  deleteBlog,
  updateBlogStatus,
};
