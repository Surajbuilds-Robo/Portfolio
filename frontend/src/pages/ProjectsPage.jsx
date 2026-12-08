import { useEffect, useState } from 'react';
import { PageContainer } from '../components/common/PageContainer';
import { ProjectCard } from '../components/common/ProjectCard';
import { TechnologyTag } from '../components/common/TechnologyTag';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import { projectService } from '../services/projectService';

const PAGE_LIMIT = 6;

export function ProjectsPage() {
  const [searchInput, setSearchInput] = useState('');
  const [activeSearch, setActiveSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('');
  const [page, setPage] = useState(1);
  const [knownCategories, setKnownCategories] = useState([]);

  const [state, setState] = useState({
    status: 'loading',
    items: [],
    pagination: null,
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    projectService
      .getPublishedProjects(
        {
          page,
          limit: PAGE_LIMIT,
          search: activeSearch,
          category: activeCategory,
        },
        controller.signal
      )
      .then((res) => {
        const items = Array.isArray(res?.data) ? res.data : [];
        const categoriesFromPage = items
          .map((p) => (p.category || '').trim())
          .filter(Boolean);

        if (categoriesFromPage.length > 0) {
          setKnownCategories((prev) =>
            Array.from(new Set([...prev, ...categoriesFromPage])).sort((a, b) =>
              a.localeCompare(b)
            )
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
          error: error.message || 'Failed to load projects.',
        });
      });

    return () => controller.abort();
  }, [page, activeSearch, activeCategory]);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    setPage(1);
    setActiveSearch(searchInput.trim());
  };

  const handleCategorySelect = (category) => {
    setPage(1);
    setActiveCategory((prev) => (prev === category ? '' : category));
  };

  const handleResetFilters = () => {
    setSearchInput('');
    setActiveSearch('');
    setActiveCategory('');
    setPage(1);
  };

  const hasFilters = Boolean(activeSearch || activeCategory);

  return (
    <PageContainer>
      <span className="mono-label">ARCHIVE // PROJECTS</span>
      <h1 style={{ fontSize: 'var(--text-3xl)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
        Projects
      </h1>
      <p style={{ color: 'var(--color-text-secondary)', maxWidth: '60ch', marginBottom: '2rem' }}>
        Published engineering projects, systems architecture work, and experiments.
      </p>

      <form className="filter-bar" onSubmit={handleSearchSubmit} role="search" aria-label="Filter projects">
        <input
          type="search"
          className="form-input"
          style={{ maxWidth: '340px' }}
          placeholder="Search by title or technology..."
          aria-label="Search projects"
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

      {knownCategories.length > 0 && (
        <div className="filter-bar" aria-label="Filter by category">
          <span className="mono-label">Category:</span>
          <TechnologyTag
            label="All"
            active={!activeCategory}
            onClick={() => handleCategorySelect('')}
          />
          {knownCategories.map((category) => (
            <TechnologyTag
              key={category}
              label={category}
              active={activeCategory === category}
              onClick={() => handleCategorySelect(category)}
            />
          ))}
        </div>
      )}

      {state.status === 'loading' && (
        <LoadingState title="Loading projects" description="Fetching published projects..." />
      )}

      {state.status === 'error' && (
        <ErrorState title="Failed to load projects" description={state.error} />
      )}

      {state.status === 'empty' && (
        <EmptyState
          title={hasFilters ? 'No matching projects found' : 'No published projects yet'}
          description={
            hasFilters
              ? 'Try clearing your search or category filter.'
              : 'Published projects will appear here once added.'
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
            {state.items.map((project) => (
              <ProjectCard key={project._id || project.slug} project={project} />
            ))}
          </div>

          {state.pagination && state.pagination.totalPages > 1 && (
            <nav className="pagination-bar" aria-label="Projects pagination">
              <span className="mono-label">
                Page {state.pagination.page} of {state.pagination.totalPages} ({state.pagination.total} total)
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
