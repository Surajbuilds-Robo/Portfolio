import { apiRequest } from './api';

export const authService = {
  login: (credentials) =>
    apiRequest('/auth/login', {
      method: 'POST',
      body: credentials,
      notifySessionExpired: false,
    }),

  logout: () =>
    apiRequest('/auth/logout', {
      method: 'POST',
      notifySessionExpired: false,
    }),

  getMe: (signal) =>
    apiRequest('/auth/me', {
      method: 'GET',
      signal,
      notifySessionExpired: false,
    }),
};
