export function StatCard({ label, value, hint = null }) {
  return (
    <div className="stat-card">
      <span className="mono-label">{label}</span>
      <span className="stat-card-value">{value}</span>
      {hint && (
        <span style={{ fontSize: '0.8125rem', color: 'var(--color-text-muted)' }}>
          {hint}
        </span>
      )}
    </div>
  );
}
