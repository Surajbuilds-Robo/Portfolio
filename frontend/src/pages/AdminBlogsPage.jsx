import { useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { blogService } from '../services/blogService';
import { SearchInput } from '../components/admin/SearchInput';
import { StatusBadge } from '../components/admin/StatusBadge';
import { DataTable } from '../components/admin/DataTable';
import { ConfirmDialog } from '../components/admin/ConfirmDialog';
import { BlogForm } from '../components/admin/BlogForm';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import { formatDate } from '../utils/formatDate';

export function AdminBlogsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [categories, setCategories] = useState([]);
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ status: 'loading', items: [], error: null });
  const [actionError, setActionError] = useState('');
  const [editor, setEditor] = useState({ open: false, post: null, saving: false });
  const [confirmDelete, setConfirmDelete] = useState({ open: false, post: null, busy: false });

  const triggerReload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    const controller = new AbortController();

    blogService
      .getAllAdmin(
        {
          limit: 50,
          search: search.trim(),
          status: statusFilter,
          category: categoryFilter,
        },
        controller.signal
      )
      .then((res) => {
        const items = Array.isArray(res?.data) ? res.data : [];
        const foundCats = items.map((b) => (b.category || '').trim()).filter(Boolean);
        if (foundCats.length > 0) {
          setCategories((prev) => Array.from(new Set([...prev, ...foundCats])).sort());
        }
        setState({ status: items.length ? 'ready' : 'empty', items, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', items: [], error: error.message || 'Failed to load articles.' });
      });

    return () => controller.abort();
  }, [search, statusFilter, categoryFilter, reloadKey]);

  const handleSave = async (payload) => {
    setEditor((prev) => ({ ...prev, saving: true }));
    try {
      if (editor.post) {
        await blogService.updateBlog(editor.post._id, payload);
      } else {
        await blogService.createBlog(payload);
      }
      setEditor({ open: false, post: null, saving: false });
      triggerReload();
    } catch (error) {
      setEditor((prev) => ({ ...prev, saving: false }));
      throw error;
    }
  };

  const handleStatusToggle = async (post) => {
    const nextStatus = post.status === 'published' ? 'draft' : 'published';
    setActionError('');
    try {
      await blogService.updateBlogStatus(post._id, nextStatus);
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to update article status.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete.post) return;
    setConfirmDelete((prev) => ({ ...prev, busy: true }));
    try {
      await blogService.deleteBlog(confirmDelete.post._id);
      setConfirmDelete({ open: false, post: null, busy: false });
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to delete article.');
      setConfirmDelete({ open: false, post: null, busy: false });
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="admin-toolbar">
        <div>
          <h1 style={{ fontSize: 'var(--text-2xl)' }}>Blog Posts</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
            Write, preview, publish, and manage engineering articles.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEditor({ open: true, post: null, saving: false })}
        >
          <Plus size={16} aria-hidden="true" />
          <span>New Article</span>
        </button>
      </div>

      {editor.open && (
        <BlogForm
          key={editor.post?._id || 'new-blog'}
          initialData={editor.post}
          saving={editor.saving}
          onSubmit={handleSave}
          onCancel={() => setEditor({ open: false, post: null, saving: false })}
        />
      )}

      <div className="admin-toolbar-filters">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search articles..."
          ariaLabel="Search admin articles"
        />
        <select
          className="form-input"
          style={{ maxWidth: '170px' }}
          aria-label="Filter articles by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
        </select>
        {categories.length > 0 && (
          <select
            className="form-input"
            style={{ maxWidth: '190px' }}
            aria-label="Filter articles by category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        )}
      </div>

      {actionError && <ErrorState title="Action failed" description={actionError} />}

      {state.status === 'loading' && (
        <LoadingState title="Loading articles" description="Fetching all blog posts..." />
      )}

      {state.status === 'error' && (
        <ErrorState title="Could not load articles" description={state.error} />
      )}

      {state.status === 'empty' && (
        <EmptyState
          title="No articles found"
          description="Create a new article or adjust your search/filter."
        />
      )}

      {state.status === 'ready' && (
        <DataTable
          columns={['Title', 'Category', 'Status', 'Published', 'Actions']}
          rows={state.items}
          getRowKey={(b) => b._id}
          renderRow={(post) => (
            <>
              <td>
                <div style={{ fontWeight: 500 }}>{post.title}</div>
                <div className="mono-label" style={{ fontSize: '0.7rem' }}>
                  /{post.slug} {post.readingTime ? `· ${post.readingTime} min` : ''}
                </div>
              </td>
              <td>{post.category || '—'}</td>
              <td>
                <StatusBadge status={post.status} />
              </td>
              <td>{post.publishedAt ? formatDate(post.publishedAt) : '—'}</td>
              <td>
                <div className="admin-row-actions">
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setEditor({ open: true, post, saving: false })}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleStatusToggle(post)}
                  >
                    {post.status === 'published' ? 'Unpublish' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-sm"
                    onClick={() => setConfirmDelete({ open: true, post, busy: false })}
                  >
                    Delete
                  </button>
                </div>
              </td>
            </>
          )}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Delete article?"
        message={`This will permanently delete "${confirmDelete.post?.title}".`}
        busy={confirmDelete.busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete({ open: false, post: null, busy: false })}
      />
    </div>
  );
}
