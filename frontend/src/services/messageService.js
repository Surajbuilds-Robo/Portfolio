import { apiRequest, buildQueryString } from './api';

export const messageService = {
  submitMessage: (payload) =>
    apiRequest('/messages', {
      method: 'POST',
      body: payload,
      notifySessionExpired: false,
    }),

  // Admin endpoints
  getAllAdmin: (params = {}, signal) =>
    apiRequest(`/messages/admin/all${buildQueryString(params)}`, { signal }),

  getStatsAdmin: (signal) =>
    apiRequest('/messages/admin/stats', { signal }),

  getByIdAdmin: (id, signal) =>
    apiRequest(`/messages/admin/${encodeURIComponent(id)}`, { signal }),

  updateStatusAdmin: (id, status) =>
    apiRequest(`/messages/admin/${encodeURIComponent(id)}/status`, {
      method: 'PATCH',
      body: { status },
    }),

  deleteAdmin: (id) =>
    apiRequest(`/messages/admin/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    }),
};
