const express = require('express');
const {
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
} = require('../controllers/projectController');
const { authenticateAdmin, verifyCsrfOrigin } = require('../middleware/authMiddleware');
const {
  validateObjectId,
  validateCreateProject,
  validateUpdateProject,
  validateProjectStatus,
  validateProjectFeatured,
  validateReorderProjects,
} = require('../middleware/validateProject');

const router = express.Router();

// Public routes (static paths must be registered before /:slug)
router.get('/', getPublishedProjects);
router.get('/featured', getFeaturedProjects);

// Protected admin routes (static paths before /:slug)
router.get('/admin/all', authenticateAdmin, getAllProjectsAdmin);

router.get('/:slug', getPublishedProjectBySlug);

router.post(
  '/',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateCreateProject,
  createProject
);

router.patch(
  '/reorder',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateReorderProjects,
  reorderProjects
);

router.put(
  '/:id',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  validateUpdateProject,
  updateProject
);

router.delete(
  '/:id',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  deleteProject
);

router.patch(
  '/:id/status',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  validateProjectStatus,
  updateProjectStatus
);

router.patch(
  '/:id/featured',
  authenticateAdmin,
  verifyCsrfOrigin,
  validateObjectId('id'),
  validateProjectFeatured,
  toggleProjectFeatured
);

module.exports = router;
