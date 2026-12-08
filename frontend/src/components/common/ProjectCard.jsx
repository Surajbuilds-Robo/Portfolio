import { Link } from 'react-router-dom';
import { ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { TechnologyTag } from './TechnologyTag';

export function ProjectCard({ project, showCodeLinks = false }) {
  const summary = project.tagline || project.description;

  return (
    <article className="card card--interactive item-card fade-in">
      <div style={{ display: 'grid', gap: '0.85rem' }}>
        {project.coverImage && (
          <div className="media-frame">
            <img
              src={project.coverImage}
              alt={`${project.title} cover`}
              loading="lazy"
            />
          </div>
        )}

        <div>
          {project.category && <span className="mono-label">{project.category}</span>}
          <h3 className="item-card-title">{project.title}</h3>
          {summary && <p className="item-card-desc">{summary}</p>}
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {Array.isArray(project.technologies) && project.technologies.length > 0 && (
          <div className="tag-row">
            {project.technologies.slice(0, 4).map((tech) => (
              <TechnologyTag key={tech} label={tech} />
            ))}
          </div>
        )}

        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '0.85rem' }}>
          <Link
            to={`/projects/${project.slug}`}
            className="btn btn-ghost"
            style={{ paddingLeft: 0 }}
          >
            <span>View Project</span>
            <ArrowRight size={15} aria-hidden="true" />
          </Link>

          {showCodeLinks && project.githubUrl && (
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mono-label"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <Code2 size={13} aria-hidden="true" />
              <span>Code</span>
            </a>
          )}

          {showCodeLinks && project.liveDemoUrl && (
            <a
              href={project.liveDemoUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="mono-label"
              style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
            >
              <ExternalLink size={13} aria-hidden="true" />
              <span>Demo</span>
            </a>
          )}
        </div>
      </div>
    </article>
  );
}
