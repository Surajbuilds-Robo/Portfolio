import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Code2, ExternalLink } from 'lucide-react';
import { PageContainer } from '../components/common/PageContainer';
import { TechnologyTag } from '../components/common/TechnologyTag';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import { projectService } from '../services/projectService';
import { formatDate } from '../utils/formatDate';

export function ProjectDetailPage() {
  const { slug } = useParams();
  const [state, setState] = useState({
    status: 'loading',
    project: null,
    error: null,
    notFound: false,
  });

  useEffect(() => {
    const controller = new AbortController();

    projectService
      .getProjectBySlug(slug, controller.signal)
      .then((res) => {
        if (!res?.data) {
          setState({ status: 'not_found', project: null, error: null, notFound: true });
          return;
        }
        setState({ status: 'ready', project: res.data, error: null, notFound: false });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        if (error.status === 404) {
          setState({ status: 'not_found', project: null, error: null, notFound: true });
          return;
        }
        setState({
          status: 'error',
          project: null,
          error: error.message || 'Unable to load project.',
          notFound: false,
        });
      });

    return () => controller.abort();
  }, [slug]);

  const project = state.project;

  return (
    <PageContainer maxWidth="920px">
      <Link to="/projects" className="btn btn-ghost" style={{ paddingLeft: 0, marginBottom: '1.5rem' }}>
        <ArrowLeft size={16} aria-hidden="true" />
        <span>Back to Projects</span>
      </Link>

      {state.status === 'loading' && (
        <LoadingState title="Loading project" description="Fetching project details..." />
      )}

      {state.status === 'not_found' && (
        <EmptyState
          title="Project not found"
          description="This project does not exist or is not publicly available."
          action={
            <Link to="/projects" className="btn btn-primary">
              Browse Projects
            </Link>
          }
        />
      )}

      {state.status === 'error' && (
        <ErrorState title="Project unavailable" description={state.error} />
      )}

      {state.status === 'ready' && project && (
        <article style={{ display: 'grid', gap: '2rem' }} className="fade-in">
          <header style={{ display: 'grid', gap: '0.75rem' }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', alignItems: 'center' }}>
              {project.category && <span className="mono-label">{project.category}</span>}
              {(project.startDate || project.completionDate) && (
                <span className="mono-label">
                  {[formatDate(project.startDate), formatDate(project.completionDate)]
                    .filter(Boolean)
                    .join(' — ')}
                </span>
              )}
            </div>

            <h1 style={{ fontSize: 'var(--text-3xl)' }}>{project.title}</h1>

            {project.tagline && (
              <p style={{ fontSize: 'var(--text-lg)', color: 'var(--color-text-secondary)' }}>
                {project.tagline}
              </p>
            )}

            {(project.githubUrl || project.liveDemoUrl) && (
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem', marginTop: '0.5rem' }}>
                {project.githubUrl && (
                  <a
                    href={project.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-secondary"
                  >
                    <Code2 size={16} aria-hidden="true" />
                    <span>Source Code</span>
                  </a>
                )}
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="btn btn-primary"
                  >
                    <ExternalLink size={16} aria-hidden="true" />
                    <span>Live Demo</span>
                  </a>
                )}
              </div>
            )}
          </header>

          {project.coverImage && (
            <div className="media-frame">
              <img src={project.coverImage} alt={`${project.title} cover`} />
            </div>
          )}

          {project.description && (
            <section className="card">
              <span className="mono-label">OVERVIEW</span>
              <h2 style={{ fontSize: '1.25rem', marginTop: '0.35rem', marginBottom: '0.75rem' }}>
                Description
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', whiteSpace: 'pre-line' }}>
                {project.description}
              </p>
            </section>
          )}

          {project.problemStatement && (
            <section className="card">
              <span className="mono-label">CHALLENGE</span>
              <h2 style={{ fontSize: '1.25rem', marginTop: '0.35rem', marginBottom: '0.75rem' }}>
                Problem Statement
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', whiteSpace: 'pre-line' }}>
                {project.problemStatement}
              </p>
            </section>
          )}

          {project.solution && (
            <section className="card">
              <span className="mono-label">ARCHITECTURE</span>
              <h2 style={{ fontSize: '1.25rem', marginTop: '0.35rem', marginBottom: '0.75rem' }}>
                Solution
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', whiteSpace: 'pre-line' }}>
                {project.solution}
              </p>
            </section>
          )}

          {Array.isArray(project.technologies) && project.technologies.length > 0 && (
            <section className="card">
              <span className="mono-label">STACK</span>
              <h2 style={{ fontSize: '1.25rem', marginTop: '0.35rem', marginBottom: '0.85rem' }}>
                Technologies
              </h2>
              <div className="tag-row">
                {project.technologies.map((tech) => (
                  <TechnologyTag key={tech} label={tech} />
                ))}
              </div>
            </section>
          )}

          {Array.isArray(project.gallery) && project.gallery.length > 0 && (
            <section style={{ display: 'grid', gap: '1rem' }}>
              <span className="mono-label">GALLERY</span>
              <div className="cards-grid">
                {project.gallery.map((item, idx) => (
                  <figure key={`${item.url}-${idx}`} className="card" style={{ margin: 0, padding: '0.75rem' }}>
                    <div className="media-frame">
                      <img
                        src={item.url}
                        alt={item.alt || `${project.title} gallery image ${idx + 1}`}
                        loading="lazy"
                      />
                    </div>
                    {item.caption && (
                      <figcaption
                        className="mono-label"
                        style={{ marginTop: '0.65rem', textTransform: 'none', letterSpacing: '0.02em' }}
                      >
                        {item.caption}
                      </figcaption>
                    )}
                  </figure>
                ))}
              </div>
            </section>
          )}
        </article>
      )}
    </PageContainer>
  );
}
