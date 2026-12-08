import { useState } from 'react';
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { LoadingState } from '../components/common/StateBoxes';
import { AdminSidebar } from '../components/admin/AdminSidebar';
import { AdminHeader } from '../components/admin/AdminHeader';
import '../components/admin/admin.css';

const ROUTE_TITLES = {
  '/admin': 'ADMIN // OVERVIEW',
  '/admin/projects': 'ADMIN // PROJECTS',
  '/admin/blogs': 'ADMIN // BLOGS',
  '/admin/messages': 'ADMIN // MESSAGES',
};

export function AdminLayout() {
  const { admin, isAuthenticated, isLoading, logout } = useAuth();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  if (isLoading) {
    return (
      <div className="container" style={{ paddingBlock: '4rem' }}>
        <LoadingState
          title="Verifying session"
          description="Checking administrator authentication status..."
        />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace state={{ from: location }} />;
  }

  const pageTitle = ROUTE_TITLES[location.pathname] || 'ADMIN // DASHBOARD';

  return (
    <div className="admin-app">
      <AdminSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="admin-content-wrap">
        <AdminHeader
          title={pageTitle}
          adminEmail={admin?.email}
          collapsed={collapsed}
          onToggleCollapse={() => setCollapsed((prev) => !prev)}
          onOpenMobile={() => setMobileOpen(true)}
          onLogout={logout}
        />

        <main className="admin-main-area">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
