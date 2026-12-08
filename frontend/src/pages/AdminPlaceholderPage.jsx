export function AdminPlaceholderPage({ section, title, description }) {
  return (
    <section className="card">
      <span className="mono-label">ADMIN // {section}</span>
      <h1 style={{ fontSize: 'var(--text-2xl)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
        {title}
      </h1>
      <p style={{ color: 'var(--color-text-secondary)' }}>{description}</p>
    </section>
  );
}
