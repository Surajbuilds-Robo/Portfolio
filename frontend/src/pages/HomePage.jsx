import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ExternalLink, Mail, User } from 'lucide-react';
import { projectService } from '../services/projectService';
import { blogService } from '../services/blogService';
import { PORTFOLIO_CONTENT } from '../data/portfolioContent';
import { usePerspective } from '../hooks/usePerspective';
import { SectionHeading } from '../components/common/SectionHeading';
import { ProjectCard } from '../components/common/ProjectCard';
import { BlogCard } from '../components/common/BlogCard';
import { TechnologyTag } from '../components/common/TechnologyTag';
import { Timeline } from '../components/common/Timeline';
import { EmptyState, ErrorState, LoadingState } from '../components/common/StateBoxes';
import './HomePage.css';

const SECTION_ORDERS = {
  general: ['projects', 'about', 'skills', 'journey', 'writing', 'contact'],
  recruiter: ['projects', 'skills', 'journey', 'about', 'contact', 'writing'],
  developer: ['projects', 'skills', 'writing', 'journey', 'about', 'contact'],
  student: ['journey', 'about', 'projects', 'writing', 'skills', 'contact'],
  explorer: ['about', 'projects', 'journey', 'contact', 'skills', 'writing'],
};

const PERSPECTIVE_FRAMING = {
  general: {
    projectsTitle: 'Selected Projects',
    writingTitle: 'Latest Writing',
    journeyTitle: 'Journey',
  },
  recruiter: {
    projectsTitle: 'Featured Projects',
    writingTitle: 'Technical Writing',
    journeyTitle: 'Education & Direction',
  },
  developer: {
    projectsTitle: 'Engineering Projects & Code',
    writingTitle: 'Architecture & Technical Articles',
    journeyTitle: 'Engineering Journey',
  },
  student: {
    projectsTitle: 'Projects & Experiments',
    writingTitle: 'Learning Resources & Notes',
    journeyTitle: 'Learning Journey & Background',
  },
  explorer: {
    projectsTitle: 'Selected Projects',
    writingTitle: 'Latest Writing',
    journeyTitle: 'Journey',
  },
};

export function HomePage() {
  const { hero, about, skills, journey, contact } = PORTFOLIO_CONTENT;
  const { perspective, perspectiveMeta, openSelector, resetPerspective } = usePerspective();

  const [projectsState, setProjectsState] = useState({
    status: 'loading',
    items: [],
    error: null,
  });

  const [blogsState, setBlogsState] = useState({
    status: 'loading',
    items: [],
    error: null,
  });

  useEffect(() => {
    const controller = new AbortController();

    projectService
      .getFeaturedProjects(4, controller.signal)
      .then((res) => {
        const items = Array.isArray(res?.data) ? res.data : [];
        setProjectsState({
          status: items.length > 0 ? 'ready' : 'empty',
          items,
          error: null,
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setProjectsState({
          status: 'error',
          items: [],
          error: error.message || 'Unable to load projects right now.',
        });
      });

    blogService
      .getPublishedBlogs({ limit: 3 }, controller.signal)
      .then((res) => {
        const items = Array.isArray(res?.data) ? res.data : [];
        setBlogsState({
          status: items.length > 0 ? 'ready' : 'empty',
          items,
          error: null,
        });
      })
      .catch((error) => {
        if (error.name === 'AbortError') return;
        setBlogsState({
          status: 'error',
          items: [],
          error: error.message || 'Unable to load articles right now.',
        });
      });

    return () => controller.abort();
  }, []);

  const order = SECTION_ORDERS[perspective] || SECTION_ORDERS.general;
  const framing = PERSPECTIVE_FRAMING[perspective] || PERSPECTIVE_FRAMING.general;

  const sections = {
    projects: (
      <section key="projects" className="section" aria-labelledby="selected-projects-heading">
        <div className="container">
          <SectionHeading
            eyebrow="WORK"
            title={framing.projectsTitle}
            headingId="selected-projects-heading"
            actionLabel="All Projects"
            actionTo="/projects"
          />

          {projectsState.status === 'loading' && (
            <LoadingState
              title="Loading selected projects"
              description="Fetching published featured projects from the API..."
            />
          )}

          {projectsState.status === 'error' && (
            <ErrorState title="Could not load projects" description={projectsState.error} />
          )}

          {projectsState.status === 'empty' && (
            <EmptyState
              title="No featured projects published yet"
              description="Published featured projects will appear here once added from the admin dashboard."
              action={
                <Link to="/projects" className="btn btn-secondary">
                  Browse All Projects
                </Link>
              }
            />
          )}

          {projectsState.status === 'ready' && (
            <div className="cards-grid">
              {projectsState.items.map((project) => (
                <ProjectCard
                  key={project._id || project.slug}
                  project={project}
                  showCodeLinks={perspective === 'developer'}
                />
              ))}
            </div>
          )}
        </div>
      </section>
    ),

    about: (
      <section key="about" className="section" aria-labelledby="about-heading">
        <div className="container">
          <SectionHeading
            eyebrow="PROFILE"
            title="About"
            headingId="about-heading"
            actionLabel="Full About"
            actionTo="/about"
          />
          <div className="card">
            <p style={{ color: 'var(--color-text-secondary)', maxWidth: '68ch', marginBottom: '1.25rem' }}>
              {about.summary}
            </p>
            <div className="tag-row">
              {about.focusAreas.map((area) => (
                <TechnologyTag key={area.title} label={area.title} />
              ))}
            </div>
          </div>
        </div>
      </section>
    ),

    skills: (
      <section key="skills" className="section" aria-labelledby="skills-heading">
        <div className="container">
          <SectionHeading
            eyebrow="CAPABILITIES"
            title="Technical Skills"
            headingId="skills-heading"
          />
          <div className="cards-grid">
            {skills.map((group) => (
              <div key={group.group} className="card">
                <h3 style={{ fontSize: '1.125rem', marginBottom: '0.35rem' }}>{group.group}</h3>
                <p style={{ color: 'var(--color-text-muted)', fontSize: '0.8125rem', marginBottom: '1rem' }}>
                  {group.note}
                </p>
                <div className="tag-row">
                  {group.items.map((item) => (
                    <TechnologyTag key={item} label={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    ),

    journey: (
      <section key="journey" className="section" aria-labelledby="journey-heading">
        <div className="container">
          <SectionHeading
            eyebrow="TIMELINE"
            title={framing.journeyTitle}
            headingId="journey-heading"
          />
          <div className="card">
            <Timeline entries={journey} />
          </div>
        </div>
      </section>
    ),

    writing: (
      <section key="writing" className="section" aria-labelledby="writing-heading">
        <div className="container">
          <SectionHeading
            eyebrow="WRITING"
            title={framing.writingTitle}
            headingId="writing-heading"
            actionLabel="All Articles"
            actionTo="/blog"
          />

          {blogsState.status === 'loading' && (
            <LoadingState
              title="Loading latest articles"
              description="Fetching published blog posts from the API..."
            />
          )}

          {blogsState.status === 'error' && (
            <ErrorState title="Could not load articles" description={blogsState.error} />
          )}

          {blogsState.status === 'empty' && (
            <EmptyState
              title="No articles published yet"
              description="Published engineering articles will appear here once created in the admin dashboard."
            />
          )}

          {blogsState.status === 'ready' && (
            <div className="cards-grid">
              {blogsState.items.map((post) => (
                <BlogCard key={post._id || post.slug} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    ),

    contact: (
      <section key="contact" className="section" aria-labelledby="contact-heading">
        <div className="container">
          <div className="card contact-banner">
            <div style={{ display: 'grid', gap: '0.65rem' }}>
              <span className="mono-label">CONTACT</span>
              <h2 id="contact-heading" className="section-title">
                Start a conversation
              </h2>
              <p style={{ color: 'var(--color-text-secondary)', maxWidth: '56ch' }}>
                {contact.intro}
              </p>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem', marginTop: '0.25rem' }}>
                <span className="mono-label">{contact.emailPlaceholder}</span>
                {contact.socials.map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mono-label"
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '0.25rem' }}
                  >
                    <span>{social.label}</span>
                    <ExternalLink size={12} aria-hidden="true" />
                  </a>
                ))}
              </div>
            </div>
            <Link to="/contact" className="btn btn-primary">
              <span>Open Contact Page</span>
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    ),
  };

  return (
    <>
      {/* Editorial Hero */}
      <section className="hero-section" aria-labelledby="hero-heading">
        <div className="container hero-grid">
          <div className="fade-in">
            <div className="hero-eyebrow">
              <span className="hero-eyebrow-dot" aria-hidden="true" />
              <span className="mono-label">{hero.statusText}</span>
            </div>
            <h1 id="hero-heading" className="hero-title">
              {hero.headlinePrefix}{' '}
              <span className="hero-title-accent">{hero.headlineAccent}</span>{' '}
              {hero.headlineSuffix}
            </h1>
            <p className="hero-intro">{hero.intro}</p>
            <div className="hero-actions">
              <Link to="/projects" className="btn btn-primary">
                <span>Explore Projects</span>
                <ArrowRight size={16} aria-hidden="true" />
              </Link>
              <Link to="/contact" className="btn btn-secondary">
                <Mail size={16} aria-hidden="true" />
                <span>Contact</span>
              </Link>
            </div>
          </div>

          <aside className="hero-portrait-frame fade-in" aria-label="Portrait">
            {hero.portraitImageSrc ? (
              <div className="media-frame" style={{ aspectRatio: '4 / 5' }}>
                <img src={hero.portraitImageSrc} alt={hero.portraitAlt} />
              </div>
            ) : (
              <div
                className="hero-portrait-placeholder"
                role="img"
                aria-label={hero.portraitAlt}
              >
                <User size={40} strokeWidth={1.5} color="var(--color-text-muted)" aria-hidden="true" />
                <span className="mono-label">Portrait Placeholder</span>
                <span style={{ fontSize: '0.875rem', color: 'var(--color-text-muted)' }}>
                  Set <code>portraitImageSrc</code> in <code>src/data/portfolioContent.js</code>
                </span>
              </div>
            )}
            <div className="hero-portrait-caption">
              <span className="mono-label">{hero.portraitCode}</span>
              <span className="mono-label">{hero.portraitCaption}</span>
            </div>
          </aside>
        </div>

        {perspective !== 'general' && (
          <div className="container" style={{ marginTop: '2rem' }}>
            <div
              className="card"
              style={{
                padding: '0.85rem 1.15rem',
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '0.75rem',
              }}
            >
              <span className="mono-label">
                ACTIVE PERSPECTIVE: {perspectiveMeta.title.toUpperCase()} — {perspectiveMeta.description}
              </span>
              <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
                <button type="button" className="btn btn-secondary btn-sm" onClick={openSelector}>
                  Change perspective
                </button>
                <button type="button" className="btn btn-ghost btn-sm" onClick={resetPerspective}>
                  Reset preference
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {order.map((sectionKey) => sections[sectionKey])}
    </>
  );
}
