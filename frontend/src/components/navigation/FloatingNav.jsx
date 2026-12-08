import { useEffect, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ArrowUpRight, SlidersHorizontal } from 'lucide-react';
import { usePerspective } from '../../hooks/usePerspective';
import './FloatingNav.css';

const NAV_ITEMS = [
  { label: 'Home', to: '/', end: true },
  { label: 'Projects', to: '/projects' },
  { label: 'Blog', to: '/blog' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function FloatingNav() {
  const [openPath, setOpenPath] = useState(null);
  const { pathname } = useLocation();
  const menuOpen = openPath === pathname;

  const { perspective, perspectiveMeta, openSelector, resetPerspective } = usePerspective();

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setOpenPath(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  return (
    <header className="floating-nav-wrap">
      <nav className="floating-nav" aria-label="Primary navigation">
        <NavLink to="/" className="nav-brand">
          <span className="nav-brand-dot" aria-hidden="true" />
          <span>Suraj.dev</span>
        </NavLink>

        <ul className="nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `nav-link${isActive ? ' nav-link--active' : ''}`
                }
              >
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="nav-actions">
          <button
            type="button"
            className="nav-perspective-btn"
            onClick={openSelector}
            aria-label={`Change perspective (current: ${perspectiveMeta.shortLabel})`}
            title="Change perspective"
          >
            <span className="nav-perspective-dot" aria-hidden="true" />
            <SlidersHorizontal size={13} aria-hidden="true" />
            <span className="nav-perspective-label">{perspectiveMeta.shortLabel}</span>
          </button>

          <button
            type="button"
            className="nav-menu-btn"
            aria-expanded={menuOpen}
            aria-controls="expandable-nav-menu"
            onClick={() => setOpenPath((prev) => (prev === pathname ? null : pathname))}
          >
            {menuOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
            <span>{menuOpen ? 'Close' : 'Menu'}</span>
          </button>
        </div>
      </nav>

      {menuOpen && (
        <div id="expandable-nav-menu" className="nav-drawer" role="region" aria-label="Expanded navigation">
          <ul className="nav-drawer-list">
            {NAV_ITEMS.map((item) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `nav-drawer-link${isActive ? ' nav-drawer-link--active' : ''}`
                  }
                >
                  <span>{item.label}</span>
                  <ArrowUpRight size={14} aria-hidden="true" />
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="nav-drawer-meta">
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexWrap: 'wrap' }}>
              <span className="mono-label">Perspective: {perspectiveMeta.shortLabel}</span>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setOpenPath(null);
                  openSelector();
                }}
              >
                Change perspective
              </button>
              {perspective !== 'general' && (
                <button
                  type="button"
                  className="btn btn-ghost btn-sm"
                  onClick={() => {
                    setOpenPath(null);
                    resetPerspective();
                  }}
                >
                  Reset preference
                </button>
              )}
            </div>
            <NavLink to="/admin/login" className="mono-label">
              Admin Portal →
            </NavLink>
          </div>
        </div>
      )}
    </header>
  );
}
