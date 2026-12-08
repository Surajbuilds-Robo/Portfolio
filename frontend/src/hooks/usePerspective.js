import { useContext } from 'react';
import { PerspectiveContext } from '../context/perspectiveContextValue';

export function usePerspective() {
  const context = useContext(PerspectiveContext);
  if (!context) {
    throw new Error('usePerspective must be used within a PerspectiveProvider');
  }
  return context;
}
