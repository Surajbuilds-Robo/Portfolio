import { apiRequest, buildQueryString } from './api';

export const projectService = {
  getPublishedProjects: (params = {}, signal) =>
    apiRequest(`/projects${buildQueryString(params)}`, { signal }),

  getFeaturedProjects: (limit = 6, signal) =>
    apiRequest(`/projects/featured${buildQueryString({ limit })}`, { signal }),

  getProjectBySlug: (slug, signal) =>
    apiRequest(`/projects/${encodeURIComponent(slug)}`, { signal }),

  // Admin endpoints
  getAllAdmin: (params = {}, signal) =>
    apiRequest(`/projects/admin/all${buildQueryString(params)}`, { signal }),

  createProject: (data) =>
    apiRequest('/projects', {
      method: 'POST',
      body: data,
    }),

  updateProject: (id, data) =>
    apiRequest(`/projects/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: data,
    }),

  deleteProject: (id) =>
    apiRequest(`/projects/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateProjectStatus: (id, status) =>
    apiRequest(`/projects/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),

  toggleProjectFeatured: (id, featured) =>
    apiRequest(`/projects/${encodeURIComponent(id)}/featured`, {
      method: 'PATCH',
      body: featured === undefined ? {} : { featured },
    }),

  reorderProjects: (items) =>
    apiRequest('/projects/reorder', {
      method: 'PATCH',
      body: { items },
    }),
};
