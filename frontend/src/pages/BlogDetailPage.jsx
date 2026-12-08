import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { PageContainer } from '../components/common/PageContainer';
import { TechnologyTag } from '../components/common/TechnologyTag';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import { blogService } from '../services/blogService';
import { formatDate } from '../utils/formatDate';

/**
 * Safely render plain-text / lightweight markdown-style blocks without injecting raw HTML.
 */
function SafeArticleContent({ content }) {
  if (!content) return null;

  const blocks = content.split(/\n{2,}/);

  return (
    <div style={{ display: 'grid', gap: '1.15rem', color: 'var(--color-text-secondary)' }}>
      {blocks.map((block, index) => {
        const trimmed = block.trim();
        if (!trimmed) return null;

        if (trimmed.startsWith('```') && trimmed.endsWith('```') && trimmed.length > 6) {
          const codeBody = trimmed.replace(/^```[^\n]*\n?/, '').replace(/\n?```$/, '');
          return (
            <pre
              key={index}
              style={{
                padding: '1rem',
                borderRadius: 'var(--radius-sm)',
                backgroundColor: 'var(--color-surface-subtle)',
                border: '1px solid var(--color-border)',
                fontFamily: 'var(--font-mono)',
                fontSize: 'var(--text-sm)',
                overflowX: 'auto',
              }}
            >
              <code>{codeBody}</code>
            </pre>
          );
        }

        if (trimmed.startsWith('### ')) {
          return (
            <h3 key={index} style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>
              {trimmed.slice(4)}
            </h3>
          );
        }

        if (trimmed.startsWith('## ')) {
          return (
            <h2 key={index} style={{ fontSize: '1.5rem', marginTop: '0.75rem' }}>
              {trimmed.slice(3)}
            </h2>
          );
        }

        return (
          <p key={index} style={{ whiteSpace: 'pre-line', lineHeight: 1.75 }}>
            {trimmed}
          </p>
        );
      })}
    </div>
  );
}

export function BlogDetailPage() {
  const { slug } = useParams();
  const [state, setState] = useState({
    status: 'loading',
    post: null,
    error: null,
    notFound: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    blogService
      .getBlogBySlug(slug, controller.signal)
      .then((res) => {
        if (!res?.data) {
          setState({ status: 'not_found', post: null, error: null, notFound: true });
          return;
        }
        setState({ status: 'ready', post: res.data, error: null, notFound: false });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        if (error.status === 404) {
          setState({ status: 'not_found', post: null, error: null, notFound: true });
          return;
        }
        setState({
          status: 'error',
          post: null,
          error: error.message || 'Unable to load article.',
          notFound: false,
        });
      });

    return () => controller.abort();
  }, [slug]);

  const post = state.post;

  return (
    <PageContainer maxWidth="820px">
      <Link to="/blog" className="btn btn-ghost" style={{ paddingLeft: 0, marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to Blog</span>
      </Link>

      {state.status === 'loading' && (
        <LoadingState title="Loading article" description="Fetching article content..." />
      )}

      {state.status === 'not_found' && (
        <EmptyState
          title="Article not found"
          description="This article does not exist or is not publicly available."
          action={
            <Link to="/blog" className="btn btn-primary">
              Browse Blog
            </Link>
          }
        />
      )}

      {state.status === 'error' && (
        <ErrorState title="Article unavailable" description={state.error} />
      )}

      {state.status === 'ready' && post && (
        <article style={{ display: 'grid', gap: '1.75rem' }} className="fade-in">
          <header style={{ display: 'grid', gap: '0.75rem' }}>
            <span className="mono-label">
              {[
                post.category || 'Article',
                formatDate(post.publishedAt || post.createdAt) || null,
                post.readingTime ? `${post.readingTime} min read` : null,
                post.author ? `By ${post.author}` : null,
              ]
                .filter(Boolean)
                .join(' · ')}
            </span>

            <h1 style={{ fontSize: 'var(--text-3xl)' }}>{post.title}</h1>

            {post.excerpt && (
              <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-secondary)' }}>
                {post.excerpt}
              </p>
            )}
          </header>

          {post.coverImage && (
            <div className="media-frame">
              <img src={post.coverImage} alt={`${post.title} cover`} />
            </div>
          )}

          <section className="card">
            <SafeArticleContent content={post.content} />
          </section>

          {Array.isArray(post.tags) && post.tags.length > 0 && (
            <footer className="tag-row" aria-label="Article tags">
              {post.tags.map((tag) => (
                <TechnologyTag key={tag} label={`#${tag}`} />
              ))}
            </footer>
          )}
        </article>
      )}
    </PageContainer>
  );
}
