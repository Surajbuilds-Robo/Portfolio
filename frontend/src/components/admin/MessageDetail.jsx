import { formatDate } from '../../utils/formatDate';
import { StatusBadge } from './StatusBadge';

export function MessageDetail({ message, onChangeStatus, onRequestDelete, updating = false }) {
  if (!message) {
    return (
      <div className="card">
        <p className="mono-label">SELECT A MESSAGE</p>
        <p style={{ color: 'var(--color-text-secondary)', marginTop: '0.5rem' }}>
          Choose a message from the inbox list to inspect its details and update its status.
        </p>
      </div>
    );
  }

  return (
    <article className="card" style={{ display: 'grid', gap: '1.25rem' }}>
      <header style={{ display: 'grid', gap: '0.5rem', borderBottom: '1px solid var(--color-border)', paddingBottom: '1rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
          <StatusBadge status={message.status} />
          <span className="mono-label">{formatDate(message.createdAt)}</span>
        </div>
        <h2 style={{ fontSize: '1.35rem' }}>{message.subject}</h2>
        <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
          From <strong>{message.name}</strong> ({message.email})
        </p>
      </header>

      <div style={{ whiteSpace: 'pre-wrap', color: 'var(--color-text-secondary)', lineHeight: 1.7 }}>
        {message.message}
      </div>

      <footer className="admin-row-actions" style={{ borderTop: '1px solid var(--color-border)', paddingTop: '1rem' }}>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={updating || message.status === 'read'}
          onClick={() => onChangeStatus(message._id, 'read')}
        >
          Mark Read
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={updating || message.status === 'replied'}
          onClick={() => onChangeStatus(message._id, 'replied')}
        >
          Mark Replied
        </button>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={updating || message.status === 'archived'}
          onClick={() => onChangeStatus(message._id, 'archived')}
        >
          Archive
        </button>
        <button
          type="button"
          className="btn btn-danger btn-sm"
          disabled={updating}
          onClick={() => onRequestDelete(message)}
        >
          Delete
        </button>
      </footer>
    </article>
  );
}
