export function StatusState({ type = 'empty', title, description, action = null }) {
  const isError = type === 'error';

  return (
    <div
      className={`state-box${isError ? ' state-box--error' : ''}`}
      role={isError ? 'alert' : 'status'}
      aria-live="polite"
    >
      <p className="mono-label" style={{ marginBottom: '0.5rem' }}>
        {type === 'loading' ? 'LOADING' : isError ? 'ERROR' : 'EMPTY'}
      </p>
      <h3 style={{ fontSize: '1.125rem', marginBottom: '0.35rem' }}>{title}</h3>
      {description && (
        <p style={{ color: isError ? 'inherit' : 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
          {description}
        </p>
      )}
      {action && <div style={{ marginTop: '1rem' }}>{action}</div>}
    </div>
  );
}
