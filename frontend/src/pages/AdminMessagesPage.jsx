import { useEffect, useState } from 'react';
import { messageService } from '../services/messageService';
import { StatCard } from '../components/admin/StatCard';
import { SearchInput } from '../components/admin/SearchInput';
import { StatusBadge } from '../components/admin/StatusBadge';
import { MessageDetail } from '../components/admin/MessageDetail';
import { ConfirmDialog } from '../components/admin/ConfirmDialog';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import { formatDate } from '../utils/formatDate';

export function AdminMessagesPage() {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [reloadKey, setReloadKey] = useState(0);
  const [stats, setStats] = useState({ total: 0, unread: 0, read: 0, replied: 0, archived: 0 });
  const [state, setState] = useState({ status: 'loading', items: [], error: null });
  const [selectedId, setSelectedId] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [actionError, setActionError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState({ open: false, message: null, busy: false });

  const triggerReload = () => setReloadKey((k) => k + 1);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([
      messageService.getAllAdmin(
        { limit: 50, search: search.trim(), status: statusFilter },
        controller.signal
      ),
      messageService.getStatsAdmin(controller.signal),
    ])
      .then(([listRes, statsRes]) => {
        const items = Array.isArray(listRes?.data) ? listRes.data : [];
        if (statsRes?.data) {
          setStats(statsRes.data);
        }
        setState({ status: items.length ? 'ready' : 'empty', items, error: null });
        setSelectedId((prev) => {
          if (prev && items.some((m) => m._id === prev)) return prev;
          return items[0]?._id || null;
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({ status: 'error', items: [], error: error.message || 'Failed to load messages.' });
      });

    return () => controller.abort();
  }, [search, statusFilter, reloadKey]);

  const selectedMessage = state.items.find((m) => m._id === selectedId) || null;

  const handleChangeStatus = async (id, nextStatus) => {
    setUpdating(true);
    setActionError('');
    try {
      await messageService.updateStatusAdmin(id, nextStatus);
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to update message status.');
    } finally {
      setUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!confirmDelete.message) return;
    setConfirmDelete((prev) => ({ ...prev, busy: true }));
    try {
      await messageService.deleteAdmin(confirmDelete.message._id);
      setConfirmDelete({ open: false, message: null, busy: false });
      triggerReload();
    } catch (error) {
      setActionError(error.message || 'Failed to delete message.');
      setConfirmDelete({ open: false, message: null, busy: false });
    }
  };

  return (
    <div style={{ display: 'grid', gap: '1.5rem' }}>
      <div>
        <h1 style={{ fontSize: 'var(--text-2xl)' }}>Messages Inbox</h1>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9rem' }}>
          Review visitor inquiries, update statuses, and archive or delete messages.
        </p>
      </div>

      <section className="admin-stats-grid" aria-label="Message statistics">
        <StatCard label="Total" value={stats.total} />
        <StatCard label="Unread" value={stats.unread} />
        <StatCard label="Read" value={stats.read} />
        <StatCard label="Replied" value={stats.replied} />
        <StatCard label="Archived" value={stats.archived} />
      </section>

      <div className="admin-toolbar-filters">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search name, email, or subject..."
          ariaLabel="Search messages"
        />
        <select
          className="form-input"
          style={{ maxWidth: '180px' }}
          aria-label="Filter messages by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="unread">Unread</option>
          <option value="read">Read</option>
          <option value="replied">Replied</option>
          <option value="archived">Archived</option>
        </select>
      </div>

      {actionError && <ErrorState title="Action failed" description={actionError} />}

      {state.status === 'loading' && (
        <LoadingState title="Loading inbox" description="Fetching contact messages..." />
      )}

      {state.status === 'error' && (
        <ErrorState title="Could not load messages" description={state.error} />
      )}

      {state.status === 'empty' && (
        <EmptyState
          title="No messages found"
          description="Your inbox has no messages matching the current filter."
        />
      )}

      {state.status === 'ready' && (
        <div className="inbox-grid">
          <div className="inbox-list" role="list" aria-label="Message list">
            {state.items.map((msg) => (
              <button
                key={msg._id}
                type="button"
                className={`inbox-item${msg._id === selectedId ? ' inbox-item--selected' : ''}`}
                onClick={() => setSelectedId(msg._id)}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '0.5rem' }}>
                  <StatusBadge status={msg.status} />
                  <span className="mono-label">{formatDate(msg.createdAt)}</span>
                </div>
                <div style={{ fontWeight: 600, fontSize: '0.95rem' }}>{msg.subject}</div>
                <div style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                  {msg.name} · {msg.email}
                </div>
              </button>
            ))}
          </div>

          <MessageDetail
            message={selectedMessage}
            updating={updating}
            onChangeStatus={handleChangeStatus}
            onRequestDelete={(message) =>
              setConfirmDelete({ open: true, message, busy: false })
            }
          />
        </div>
      )}

      <ConfirmDialog
        open={confirmDelete.open}
        title="Delete message?"
        message={`This will permanently delete the message from "${confirmDelete.message?.name}".`}
        busy={confirmDelete.busy}
        onConfirm={handleConfirmDelete}
        onCancel={() => setConfirmDelete({ open: false, message: null, busy: false })}
      />
    </div>
  );
}
