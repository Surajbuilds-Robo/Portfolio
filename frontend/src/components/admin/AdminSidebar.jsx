import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FolderKanban,
  FileText,
  Mail,
  ArrowLeft,
} from 'lucide-react';

const NAV_ITEMS = [
  { label: 'Overview', to: '/admin', end: true, icon: LayoutDashboard },
  { label: 'Projects', to: '/admin/projects', icon: FolderKanban },
  { label: 'Blog Posts', to: '/admin/blogs', icon: FileText },
  { label: 'Messages', to: '/admin/messages', icon: Mail },
];

export function AdminSidebar({ collapsed, mobileOpen, onCloseMobile }) {
  return (
    <>
      {mobileOpen && (
        <div
          className="admin-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`admin-sidebar${collapsed ? ' admin-sidebar--collapsed' : ''}${
          mobileOpen ? ' admin-sidebar--mobile-open' : ''
        }`}
        aria-label="Admin sidebar"
      >
        <div>
          <div className="admin-sidebar-brand">
            <span className="admin-sidebar-dot" aria-hidden="true" />
            {!collapsed && <span>Suraj.dev</span>}
          </div>

          <nav className="admin-sidebar-nav">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={onCloseMobile}
                  title={collapsed ? item.label : undefined}
                  className={({ isActive }) =>
                    `admin-sidebar-link${isActive ? ' admin-sidebar-link--active' : ''}`
                  }
                >
                  <Icon size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
                  {!collapsed && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <NavLink
            to="/"
            className="admin-sidebar-link"
            title={collapsed ? 'Public Portfolio' : undefined}
          >
            <ArrowLeft size={18} aria-hidden="true" style={{ flexShrink: 0 }} />
            {!collapsed && <span>Public Site</span>}
          </NavLink>
        </div>
      </aside>
    </>
  );
}
