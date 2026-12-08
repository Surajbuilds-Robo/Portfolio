import { Menu, PanelLeftClose, PanelLeftOpen, LogOut } from 'lucide-react';

export function AdminHeader({
  title,
  adminEmail,
  collapsed,
  onToggleCollapse,
  onOpenMobile,
  onLogout,
}) {
  return (
    <header className="admin-header">
      <div className="admin-header-left">
        <button
          type="button"
          className="admin-icon-btn admin-mobile-only"
          onClick={onOpenMobile}
          aria-label="Open admin menu"
        >
          <Menu size={18} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="admin-icon-btn admin-desktop-only"
          onClick={onToggleCollapse}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <PanelLeftOpen size={18} aria-hidden="true" />
          ) : (
            <PanelLeftClose size={18} aria-hidden="true" />
          )}
        </button>

        <span className="mono-label" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {title}
        </span>
      </div>

      <div className="admin-header-right">
        {adminEmail && (
          <span className="mono-label admin-desktop-only">{adminEmail}</span>
        )}
        <button type="button" className="btn btn-secondary btn-sm" onClick={onLogout}>
          <LogOut size={14} aria-hidden="true" />
          <span>Logout</span>
        </button>
      </div>
    </header>
  );
}
