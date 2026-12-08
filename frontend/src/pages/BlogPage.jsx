import { useEffect, useState } from 'react';
import { PageContainer } from '../components/common/PageContainer';
import { BlogCard } from '../components/common/BlogCard';
import { TechnologyTag } from '../components/common/TechnologyTag';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import { blogService } from '../services/blogService';

const PAGE_LIMIT = 6;

export function BlogPage() {
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [activeTag, setActiveTag] = useState('');
  const [page, setPage] = useState(1);

  const [categories, setCategories] = useState([]);
  const [knownTags, setKnownTags] = useState([]);

  const [state, setState] = useState({
    status: 'loading',
    items: [],
    pagination: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();
    blogService
      .getCategories(controller.signal)
      .then((res) => {
        if (Array.isArray(res?.data)) {
          setCategories(res.data);
        }
      })
      .catch(() => {
        // Categories are optional filter helpers; fail silently
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    blogService
      .getPublishedBlogs(
        {
          page,
          limit: PAGE_LIMIT,
          search: activeSearch,
          category: activeCategory,
          tag: activeTag,
        },
        controller.signal
      )
      .then((res) => {
        const items = Array.isArray(res?.data) ? res.data : [];
        const tagsFromPage = items
          .flatMap((post) => (Array.isArray(post.tags) ? post.tags : []))
          .map((t) => t.trim())
          .filter(Boolean);

        if (tagsFromPage.length > 0) {
          setKnownTags((prev) =>
            Array.from(new Set([...prev, ...tagsFromPage])).sort((a, b) => a.localeCompare(b))
          );
        }

        setState({
          status: items.length > 0 ? 'ready' : 'empty',
          items,
          pagination: res?.pagination || null,
          error: null,
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setState({
          status: 'error',
          items: [],
          pagination: null,
          error: error.message || 'Failed to load articles.',
        });
      });

    return () => controller.abort();
  }, [page, activeSearch, activeCategory, activeTag]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  };

  const handleCategorySelect = (category) => {
    setPage(1);
    setActiveCategory((prev) => (prev === category ? '' : category));
  };

  const handleTagSelect = (tag) => {
    setPage(1);
    setActiveTag((prev) => (prev === tag ? '' : tag));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setActiveSearch('');
    setActiveCategory('');
    setActiveTag('');
    setPage(1);
  };

  const hasFilters = Boolean(activeSearch || activeCategory || activeTag);

  return (
    <PageContainer>
      <span className="mono-label">NOTES // ENGINEERING BLOG</span>
      <h1 style={{ fontSize: 'var(--text-3xl)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
        Writing
      </h1>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: '60ch', marginBottom: '2rem' }}>
        Technical articles, architecture notes, and systems engineering write-ups.
      </p>

      <form className="filter-bar" onSubmit={handleSearchSubmit} role="search" aria-label="Search blog posts">
        <input
          type="search"
          className="form-input"
          style={{ maxWidth: '340px' }}
          placeholder="Search by title, excerpt, or tag..."
          aria-label="Search articles"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        <button type="submit" className="btn btn-primary">
          Search
        </button>
        {hasFilters && (
          <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
            Reset
          </button>
        )}
      </form>

      {categories.length > 0 && (
        <div className="filter-bar" aria-label="Filter by category">
          <span className="mono-label">Category:</span>
          <TechnologyTag
            label="All"
            active={!activeCategory}
            onClick={() => handleCategorySelect('')}
          />
          {categories.map((category) => (
            <TechnologyTag
              key={category}
              label={category}
              active={activeCategory === category}
              onClick={() => handleCategorySelect(category)}
            />
          ))}
        </div>
      )}

      {knownTags.length > 0 && (
        <div className="filter-bar" aria-label="Filter by tag">
          <span className="mono-label">Tags:</span>
          {knownTags.map((tag) => (
            <TechnologyTag
              key={tag}
              label={`#${tag}`}
              active={activeTag === tag}
              onClick={() => handleTagSelect(tag)}
            />
          ))}
        </div>
      )}

      {state.status === 'loading' && (
        <LoadingState title="Loading articles" description="Fetching published articles..." />
      )}

      {state.status === 'error' && (
        <ErrorState title="Failed to load articles" description={state.error} />
      )}

      {state.status === 'empty' && (
        <EmptyState
          title={hasFilters ? 'No matching articles found' : 'No articles published yet'}
          description={
            hasFilters
              ? 'Try clearing your search, category, or tag filter.'
              : 'Published engineering articles will appear here once added.'
          }
          action={
            hasFilters ? (
              <button type="button" className="btn btn-secondary" onClick={handleResetFilters}>
                Clear Filters
              </button>
            ) : null
          }
        />
      )}

      {state.status === 'ready' && (
        <>
          <div className="cards-grid">
            {state.items.map((post) => (
              <BlogCard key={post._id || post.slug} post={post} />
            ))}
          </div>

          {state.pagination && state.pagination.totalPages > 1 && (
            <nav className="pagination-bar" aria-label="Blog pagination">
              <span className="mono-label">
                Page {state.pagination.currentPage} of {state.pagination.totalPages} ({state.pagination.totalItems} total)
              </span>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={!state.pagination.hasPrevPage}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  disabled={!state.pagination.hasNextPage}
                  onClick={() => setPage((p) => p + 1)}
                >
                  Next
                </button>
              </div>
            </nav>
          )}
        </>
      )}
    </PageContainer>
  );
}
