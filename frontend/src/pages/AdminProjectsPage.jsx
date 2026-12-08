import { useEffect, useState } from 'react';
import { ArrowDown, ArrowUp, Plus } from 'lucide-react';
import { projectService } from '../services/projectService';
import { SearchInput } from '../components/admin/SearchInput';
import { StatusBadge } from '../components/admin/StatusBadge';
import { DataTable } from '../components/admin/DataTable';
import { ConfirmDialog } from '../components/admin/ConfirmDialog';
import { ProjectForm } from '../components/admin/ProjectForm';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';

export function AdminProjectsPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [state, setState] = useState({ status: 'loading', items: [], error: null });
  const [actionError, setActionError] = useState('');
  const [editor, setEditor] = useState({ open: false, project: null, saving: false });
  const [confirmDelete, setConfirmDelete] = useState({ open: false, project: null, busy: false });

  const triggerReload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    const controller = new AbortController();

    projectService
      .getAllAdmin(
        { limit: 50, search: search.trim(), status: statusFilter },
        controller.signal
      )
      .then((res) => {
        const items = Array.isArray(res?.data) ? res.data : [];
        setState({ status: items.length ? 'ready' : 'empty', items, error: null });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', items: [], error: error.message || 'Failed to load projects.' });
      });

    return () => controller.abort();
  }, [search, statusFilter, reloadKey]);

  const handleSave = async (payload) => {
    setEditor((prev) => ({ ...prev, saving: true }));
    try {
      if (editor.project) {
        await projectService.updateProject(editor.project._id, payload);
      } else {
        await projectService.createProject(payload);
      }
      setEditor({ open: false, project: null, saving: false });
      triggerReload();
    } catch (error) {
      setEditor((prev) => ({ ...prev, saving: false }));
      throw error;
    }
  };

  const handleStatusChange = async (project, nextStatus) => {
    setActionError('');
    try {
      await projectService.updateProjectStatus(project._id, nextStatus);
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to update status.');
    }
  };

  const handleToggleFeatured = async (project) => {
    setActionError('');
    try {
      await projectService.toggleProjectFeatured(project._id, !project.featured);
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to toggle featured state.');
    }
  };

  const handleMoveOrder = async (index, direction) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= state.items.length) return;
    setActionError('');

    const reordered = [...state.items];
    const [moved] = reordered.splice(index, 1);
    reordered.splice(targetIndex, 0, moved);

    const payload = reordered.map((item, idx) => ({
      id: item._id,
      displayOrder: idx,
    }));

    try {
      await projectService.reorderProjects(payload);
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to reorder projects.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete.project) return;
    setConfirmDelete((prev) => ({ ...prev, busy: true }));
    try {
      await projectService.deleteProject(confirmDelete.project._id);
      setConfirmDelete({ open: false, project: null, busy: false });
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to delete project.');
      setConfirmDelete({ open: false, project: null, busy: false });
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div className="admin-toolbar">
        <div>
          <h1 style={{ fontSize: 'var(--text-2xl)' }}>Projects</h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
            Create, edit, publish, feature, and reorder portfolio projects.
          </p>
        </div>

        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setEditor({ open: true, project: null, saving: false })}
        >
          <Plus size={16} aria-hidden="true" />
          <span>New Project</span>
        </button>
      </div>

      {editor.open && (
        <ProjectForm
          key={editor.project?._id || 'new-project'}
          initialData={editor.project}
          saving={editor.saving}
          onSubmit={handleSave}
          onCancel={() => setEditor({ open: false, project: null, saving: false })}
        />
      )}

      <div className="admin-toolbar-filters">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search projects..."
          ariaLabel="Search admin projects"
        />
        <select
          className="form-input"
          style={{ maxWidth: '180px' }}
          aria-label="Filter projects by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="published">Published</option>
          <option value="draft">Draft</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {actionError && (
        <ErrorState title="Action failed" description={actionError} />
      )}

      {state.status === 'loading' && (
        <LoadingState title="Loading projects" description="Fetching all projects..." />
      )}

      {state.status === 'error' && (
        <ErrorState title="Could not load projects" description={state.error} />
      )}

      {state.status === 'empty' && (
        <EmptyState
          title="No projects found"
          description="Create a new project or adjust your search/status filter."
        />
      )}

      {state.status === 'ready' && (
        <DataTable
          columns={['Order', 'Title', 'Status', 'Featured', 'Actions']}
          rows={state.items}
          getRowKey={(p) => p._id}
          renderRow={(project) => {
            const idx = state.items.findIndex((item) => item._id === project._id);
            return (
              <>
                <td>
                  <div style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      aria-label={`Move ${project.title} up`}
                      disabled={idx === 0}
                      onClick={() => handleMoveOrder(idx, -1)}
                    >
                      <ArrowUp size={14} aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      className="admin-icon-btn"
                      aria-label={`Move ${project.title} down`}
                      disabled={idx === state.items.length - 1}
                      onClick={() => handleMoveOrder(idx, 1)}
                    >
                      <ArrowDown size={14} aria-hidden="true" />
                    </button>
                  </div>
                </td>
                <td>
                  <div style={{ fontWeight: 500 }}>{project.title}</div>
                  <div className="mono-label" style={{ fontSize: '0.7rem' }}>/{project.slug}</div>
                </td>
                <td>
                  <StatusBadge status={project.status} />
                </td>
                <td>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => handleToggleFeatured(project)}
                  >
                    {project.featured ? 'Featured' : 'Standard'}
                  </button>
                </td>
                <td>
                  <div className="admin-row-actions">
                    <button
                      type="button"
                      className="btn btn-secondary btn-sm"
                      onClick={() => setEditor({ open: true, project, saving: false })}
                    >
                      Edit
                    </button>
                    {project.status !== 'published' ? (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleStatusChange(project, 'published')}
                      >
                        Publish
                      </button>
                    ) : (
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleStatusChange(project, 'archived')}
                      >
                        Archive
                      </button>
                    )}
                    <button
                      type="button"
                      className="btn btn-danger btn-sm"
                      onClick={() => setConfirmDelete({ open: true, project, busy: false })}
                    >
                      Delete
                    </button>
                  </div>
                </td>
              </>
            );
          }}
        />
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Delete project?"
        message={`This will permanently delete "${confirmDelete.project?.title}".`}
        busy={confirmDelete.busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete({ open: false, project: null, busy: false })}
      />
    </div>
  );
}
