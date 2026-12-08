import { useCallback, useEffect, useState } from 'react';
import { authService } from '../services/authService';
import { AuthContext } from './authContextValue';

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refreshSession = useCallback(async (signal) => {
    try {
      const response = await authService.getMe(signal);
      setAdmin(response?.admin || null);
    } catch (error) {
      if (error.name !== 'AbortError') {
        setAdmin(null);
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    authService
      .getMe(controller.signal)
      .then((response) => {
        setAdmin(response?.admin || null);
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setAdmin(null);
        }
      })
      .finally(() => {
        setIsLoading(false);
      });

    const handleExpired = () => {
      setAdmin(null);
    };

    window.addEventListener('auth:session-expired', handleExpired);
    return () => {
      controller.abort();
      window.removeEventListener('auth:session-expired', handleExpired);
    };
  }, []);

  const login = async (credentials) => {
    const response = await authService.login(credentials);
    setAdmin(response?.admin || null);
    return response;
  };

  const logout = async () => {
    try {
      await authService.logout();
    } finally {
      setAdmin(null);
    }
  };

  const value = {
    admin,
    isAuthenticated: Boolean(admin),
    isLoading,
    login,
    logout,
    refreshSession,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
