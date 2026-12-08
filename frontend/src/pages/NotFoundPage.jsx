import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="container" style={{ paddingBlock: 'clamp(4rem, 10vw, 7rem)' }}>
      <div className="card" style={{ maxWidth: '540px' }}>
        <span className="mono-label">404 // NOT FOUND</span>
        <h1 style={{ fontSize: 'var(--text-2xl)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
          Page not found
        </h1>
        <p style={{ color: 'var(--color-text-secondary)', marginBottom: '1.5rem' }}>
          The page you requested does not exist or has moved.
        </p>
        <Link to="/" className="btn btn-primary">
          Return Home
        </Link>
      </div>
    </div>
  );
}
