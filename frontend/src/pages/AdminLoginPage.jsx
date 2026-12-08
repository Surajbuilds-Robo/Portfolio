import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export function AdminLoginPage() {
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const fromPath = location.state?.from?.pathname || '/admin';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (isAuthenticated) {
    return <Navigate to={fromPath} replace />;
  }

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login({ email, password });
      navigate(fromPath, { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ paddingBlock: 'clamp(3rem, 8vw, 6rem)', maxWidth: '460px' }}>
      <Link to="/" className="mono-label" style={{ display: 'inline-block', marginBottom: '1.5rem' }}>
        ← Back to Suraj.dev
      </Link>

      <div className="card">
        <span className="mono-label">ADMINISTRATION</span>
        <h1 style={{ fontSize: 'var(--text-2xl)', marginTop: '0.5rem', marginBottom: '1.5rem' }}>
          Admin Sign In
        </h1>

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.1rem' }}>
          <div style={{ display: 'grid', gap: '0.4rem' }}>
            <label htmlFor="admin-email" className="mono-label">
              Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-strong)',
                backgroundColor: 'var(--color-bg)',
              }}
            />
          </div>

          <div style={{ display: 'grid', gap: '0.4rem' }}>
            <label htmlFor="admin-password" className="mono-label">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              style={{
                padding: '0.65rem 0.85rem',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid var(--color-border-strong)',
                backgroundColor: 'var(--color-bg)',
              }}
            />
          </div>

          {error && (
            <p role="alert" style={{ color: 'var(--color-error)', fontSize: '0.9rem' }}>
              {error}
            </p>
          )}

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            {submitting ? 'Signing in...' : 'Sign In'}
          </button>
        </form>
      </div>
    </div>
  );
}
