import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { formatDate } from '../../utils/formatDate';
import { TechnologyTag } from './TechnologyTag';

export function BlogCard({ post }) {
  const formattedDate = formatDate(post.publishedAt || post.createdAt);

  return (
    <article className="card card--interactive item-card fade-in">
      <div style={{ display: 'grid', gap: '0.75rem' }}>
        {post.coverImage && (
          <div className="media-frame">
            <img
              src={post.coverImage}
              alt={`${post.title} cover`}
              loading="lazy"
            />
          </div>
        )}

        <div>
          <span className="mono-label">
            {[
              post.category || 'Article',
              formattedDate || null,
              post.readingTime ? `${post.readingTime} min read` : null,
            ]
              .filter(Boolean)
              .join(' · ')}
          </span>
          <h3 className="item-card-title">{post.title}</h3>
          {post.excerpt && <p className="item-card-desc">{post.excerpt}</p>}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {Array.isArray(post.tags) && post.tags.length > 0 && (
          <div className="tag-row">
            {post.tags.slice(0, 3).map((tag) => (
              <TechnologyTag key={tag} label={`#${tag}`} />
            ))}
          </div>
        )}
        <Link
          to={`/blog/${post.slug}`}
          className="btn btn-ghost"
          style={{ alignSelf: 'flex-start', paddingLeft: 0 }}
        >
          <span>Read Article</span>
          <ArrowRight size={15} aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
