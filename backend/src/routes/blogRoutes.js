const express = require('express');
const {
  getPublishedBlogs,
  getPublishedCategories,
  getPublishedBlogBySlug,
  getAllBlogsAdmin,
  createBlog,
  updateBlog,
  deleteBlog,
  updateBlogStatus,
} = require('../controllers/blogController');
const { authenticateAdmin, verifyCsrfOrigin } = require('../middleware/authMiddleware');
const {
  validateObjectId,
  validateCreateBlog,
  validateUpdateBlog,
  validateBlogStatus,
} = require('../middleware/validateBlog');

const router = express.Router();

// Public routes (static paths must precede /:slug)
router.get('/', getPublishedBlogs);
router.get('/categories', getPublishedCategories);

// Protected admin listing (must precede /:slug)
router.get('/admin/all', authenticateAdmin, getAllBlogsAdmin);

router.get('/:slug', getPublishedBlogBySlug);

router.post(
  '/',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateCreateBlog,
  createBlog
);

router.put(
  '/:id',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  validateUpdateBlog,
  updateBlog
);

router.delete(
  '/:id',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  deleteBlog
);

router.patch(
  '/:id/status',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  validateBlogStatus,
  updateBlogStatus
);

module.exports = router;
