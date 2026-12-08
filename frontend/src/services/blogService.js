import { apiRequest, buildQueryString } from './api';

export const blogService = {
  getPublishedBlogs: (params = {}, signal) =>
    apiRequest(`/blogs${buildQueryString(params)}`, { signal }),

  getCategories: (signal) => apiRequest('/blogs/categories', { signal }),

  getBlogBySlug: (slug, signal) =>
    apiRequest(`/blogs/${encodeURIComponent(slug)}`, { signal }),

  // Admin endpoints
  getAllAdmin: (params = {}, signal) =>
    apiRequest(`/blogs/admin/all${buildQueryString(params)}`, { signal }),

  createBlog: (data) =>
    apiRequest('/blogs', {
      method: 'POST',
      body: data,
    }),

  updateBlog: (id, data) =>
    apiRequest(`/blogs/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: data,
    }),

  deleteBlog: (id) =>
    apiRequest(`/blogs/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),

  updateBlogStatus: (id, status) =>
    apiRequest(`/blogs/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),
};
