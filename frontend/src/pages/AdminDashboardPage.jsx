import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { projectService } from '../services/projectService';
import { blogService } from '../services/blogService';
import { messageService } from '../services/messageService';
import { StatCard } from '../components/admin/StatCard';
import { StatusBadge } from '../components/admin/StatusBadge';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import { formatDate } from '../utils/formatDate';

export function AdminDashboardPage() {
  const [state, setState] = useState({
    status: 'loading',
    error: null,
    stats: null,
    recentProjects: [],
    recentBlogs: [],
    recentMessages: [],
  });

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      projectService.getAllAdmin({ limit: 50 }, controller.signal),
      blogService.getAllAdmin({ limit: 50 }, controller.signal),
      messageService.getAllAdmin({ limit: 5 }, controller.signal),
      messageService.getStatsAdmin(controller.signal),
    ])
      .then(([projRes, blogRes, msgRes, msgStatsRes]) => {
        const projects = Array.isArray(projRes?.data) ? projRes.data : [];
        const blogs = Array.isArray(blogRes?.data) ? blogRes.data : [];
        const messages = Array.isArray(msgRes?.data) ? msgRes.data : [];
        const msgStats = msgStatsRes?.data || {};

        const publishedProjects = projects.filter((p) => p.status === 'published').length;
        const draftProjects = projects.filter((p) => p.status === 'draft').length;
        const publishedBlogs = blogs.filter((b) => b.status === 'published').length;

        setState({
          status: 'ready',
          error: null,
          stats: {
            totalProjects: projRes?.pagination?.total ?? projects.length,
            publishedProjects,
            draftProjects,
            totalBlogs: blogRes?.pagination?.totalItems ?? blogs.length,
            publishedBlogs,
            totalMessages: msgStats.total ?? 0,
            unreadMessages: msgStats.unread ?? 0,
          },
          recentProjects: projects.slice(0, 5),
          recentBlogs: blogs.slice(0, 5),
          recentMessages: messages.slice(0, 5),
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState((prev) => ({
          ...prev,
          status: 'error',
          error: error.message || 'Unable to load dashboard metrics.',
        }));
      });

    return () => controller.abort();
  }, []);

  if (state.status === 'loading') {
    return (
      <LoadingState
        title="Loading dashboard"
        description="Fetching projects, blog posts, and message statistics..."
      />
    );
  }

  if (state.status === 'error') {
    return <ErrorState title="Dashboard unavailable" description={state.error} />;
  }

  const { stats, recentProjects, recentBlogs, recentMessages } = state;

  return (
    <div style={{ display: 'grid', gap: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <h1 style={{ fontSize: 'var(--text-2xl)' }}>Dashboard Overview</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
            Live metrics from your MongoDB collections.
          </p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
          <Link to="/admin/projects" className="btn btn-primary btn-sm">
            Manage Projects
          </Link>
          <Link to="/admin/blogs" className="btn btn-secondary btn-sm">
            Manage Blogs
          </Link>
          <Link to="/admin/messages" className="btn btn-secondary btn-sm">
            Open Inbox
          </Link>
        </div>
      </div>

      <section className="admin-stats-grid" aria-label="Portfolio statistics">
        <StatCard label="Total Projects" value={stats.totalProjects} />
        <StatCard label="Published Projects" value={stats.publishedProjects} />
        <StatCard label="Draft Projects" value={stats.draftProjects} />
        <StatCard label="Total Blog Posts" value={stats.totalBlogs} />
        <StatCard label="Published Posts" value={stats.publishedBlogs} />
        <StatCard label="Total Messages" value={stats.totalMessages} />
        <StatCard label="Unread Messages" value={stats.unreadMessages} />
      </section>

      <div className="two-col-grid">
        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.125rem' }}>Recent Projects</h2>
            <Link to="/admin/projects" className="mono-label">View all →</Link>
          </div>
          {recentProjects.length === 0 ? (
            <EmptyState title="No projects yet" description="Create your first project to see it here." />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.65rem' }}>
              {recentProjects.map((project) => (
                <li
                  key={project._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    paddingBottom: '0.5rem',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <span style={{ fontWeight: 500 }}>{project.title}</span>
                  <StatusBadge status={project.status} />
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="card" style={{ display: 'grid', gap: '1rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontSize: '1.125rem' }}>Recent Blog Posts</h2>
            <Link to="/admin/blogs" className="mono-label">View all →</Link>
          </div>
          {recentBlogs.length === 0 ? (
            <EmptyState title="No articles yet" description="Write your first article to see it here." />
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.65rem' }}>
              {recentBlogs.map((post) => (
                <li
                  key={post._id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    gap: '0.5rem',
                    paddingBottom: '0.5rem',
                    borderBottom: '1px solid var(--color-border)',
                  }}
                >
                  <span style={{ fontWeight: 500 }}>{post.title}</span>
                  <StatusBadge status={post.status} />
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="card" style={{ display: 'grid', gap: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 style={{ fontSize: '1.125rem' }}>Recent Contact Messages</h2>
          <Link to="/admin/messages" className="mono-label">Open inbox →</Link>
        </div>
        {recentMessages.length === 0 ? (
          <EmptyState title="Inbox is empty" description="Contact submissions will appear here." />
        ) : (
          <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'grid', gap: '0.75rem' }}>
            {recentMessages.map((msg) => (
              <li
                key={msg._id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '0.5rem',
                  paddingBottom: '0.6rem',
                  borderBottom: '1px solid var(--color-border)',
                }}
              >
                <div>
                  <span style={{ fontWeight: 500 }}>{msg.subject}</span>
                  <span style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginLeft: '0.5rem' }}>
                    from {msg.name} · {formatDate(msg.createdAt)}
                  </span>
                </div>
                <StatusBadge status={msg.status} />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
