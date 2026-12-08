import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  PERSPECTIVE_STORAGE_KEY,
  SELECTABLE_PERSPECTIVES,
  getPerspectiveMeta,
  normalizePerspective,
} from './perspectiveConfig';
import { PerspectiveContext } from './perspectiveContextValue';

const getInitialPerspective = () => {
  if (typeof window === 'undefined') return 'general';

  const params = new URLSearchParams(window.location.search);
  if (params.has('view')) {
    const fromUrl = normalizePerspective(params.get('view'));
    sessionStorage.setItem(PERSPECTIVE_STORAGE_KEY, fromUrl);
    return fromUrl;
  }

  const stored = sessionStorage.getItem(PERSPECTIVE_STORAGE_KEY);
  return stored ? normalizePerspective(stored) : 'general';
};

export function PerspectiveProvider({ children }) {
  const location = useLocation();
  const navigate = useNavigate();

  const [perspective, setPerspective] = useState(getInitialPerspective);
  const [selectorOpen, setSelectorOpen] = useState(false);

  // Sync URL ?view= changes cleanly when navigating
  useEffect(() => {
    const params = new URLSearchParams(location.search);
    if (!params.has('view')) return;

    const urlValue = normalizePerspective(params.get('view'));
    sessionStorage.setItem(PERSPECTIVE_STORAGE_KEY, urlValue);

    const timer = setTimeout(() => {
      setPerspective((prev) => (prev === urlValue ? prev : urlValue));
    }, 0);

    return () => clearTimeout(timer);
  }, [location.search]);

  const updateUrlViewParam = useCallback(
    (nextValue) => {
      const params = new URLSearchParams(location.search);
      if (SELECTABLE_PERSPECTIVES.includes(nextValue)) {
        params.set('view', nextValue);
      } else {
        params.delete('view');
      }
      const nextSearch = params.toString();
      const target = `${location.pathname}${nextSearch ? `?${nextSearch}` : ''}`;
      if (target !== `${location.pathname}${location.search}`) {
        navigate(target, { replace: true });
      }
    },
    [location.pathname, location.search, navigate]
  );

  const selectPerspective = useCallback(
    (nextValue) => {
      const normalized = normalizePerspective(nextValue);
      sessionStorage.setItem(PERSPECTIVE_STORAGE_KEY, normalized);
      setPerspective(normalized);
      setSelectorOpen(false);
      updateUrlViewParam(normalized);
    },
    [updateUrlViewParam]
  );

  const resetPerspective = useCallback(() => {
    sessionStorage.removeItem(PERSPECTIVE_STORAGE_KEY);
    setPerspective('general');
    updateUrlViewParam('general');
  }, [updateUrlViewParam]);

  const openSelector = useCallback(() => {
    setSelectorOpen(true);
  }, []);

  const closeSelector = useCallback(() => {
    setSelectorOpen(false);
  }, []);

  const value = {
    perspective,
    perspectiveMeta: getPerspectiveMeta(perspective),
    selectorOpen,
    openSelector,
    closeSelector,
    selectPerspective,
    resetPerspective,
  };

  return (
    <PerspectiveContext.Provider value={value}>
      {children}
    </PerspectiveContext.Provider>
  );
}
