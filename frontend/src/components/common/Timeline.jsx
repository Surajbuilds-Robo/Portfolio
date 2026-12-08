export function Timeline({ entries = [] }) {
  return (
    <ol className="timeline-list">
      {entries.map((entry) => (
        <li key={entry.title} className="timeline-item">
          {entry.period && <span className="mono-label">{entry.period}</span>}
          <h3 style={{ fontSize: '1.125rem', marginTop: '0.25rem', marginBottom: '0.35rem' }}>
            {entry.title}
          </h3>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
            {entry.description}
          </p>
        </li>
      ))}
    </ol>
  );
}
