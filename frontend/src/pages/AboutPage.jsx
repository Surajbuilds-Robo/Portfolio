import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { PageContainer } from '../components/common/PageContainer';
import { Timeline } from '../components/common/Timeline';
import { TechnologyTag } from '../components/common/TechnologyTag';
import { PORTFOLIO_CONTENT } from '../data/portfolioContent';

export function AboutPage() {
  const { about, skills, journey } = PORTFOLIO_CONTENT;

  return (
    <PageContainer maxWidth="960px">
      <div style={{ display: 'grid', gap: '2.5rem' }}>
        <header>
          <span className="mono-label">PROFILE // ABOUT</span>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginTop: '0.5rem', marginBottom: '1rem' }}>
            About Suraj
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', fontSize: 'var(--text-lg)', maxWidth: '68ch' }}>
            {about.summary}
          </p>
        </header>

        <section aria-labelledby="about-focus-heading">
          <span className="mono-label">INTERESTS &amp; FOCUS AREAS</span>
          <h2 id="about-focus-heading" style={{ fontSize: 'var(--text-2xl)', marginTop: '0.35rem', marginBottom: '1rem' }}>
            Engineering Focus
          </h2>
          <div className="cards-grid">
            {about.focusAreas.map((area) => (
              <div key={area.title} className="card">
                <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem' }}>{area.title}</h3>
                <p style={{ color: 'var(--color-text-secondary)', fontSize: '0.9375rem' }}>
                  {area.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="about-skills-heading">
          <span className="mono-label">STACK</span>
          <h2 id="about-skills-heading" style={{ fontSize: 'var(--text-2xl)', marginTop: '0.35rem', marginBottom: '1rem' }}>
            Technical Skills
          </h2>
          <div className="cards-grid">
            {skills.map((group) => (
              <div key={group.group} className="card">
                <h3 style={{ fontSize: '1.0625rem', marginBottom: '0.65rem' }}>{group.group}</h3>
                <div className="tag-row">
                  {group.items.map((item) => (
                    <TechnologyTag key={item} label={item} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>

        <section aria-labelledby="about-journey-heading">
          <span className="mono-label">TIMELINE</span>
          <h2 id="about-journey-heading" style={{ fontSize: 'var(--text-2xl)', marginTop: '0.35rem', marginBottom: '1rem' }}>
            Journey
          </h2>
          <div className="card">
            <Timeline entries={journey} />
          </div>
        </section>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.75rem' }}>
          <Link to="/projects" className="btn btn-primary">
            <span>Explore Projects</span>
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
          <Link to="/contact" className="btn btn-secondary">
            <span>Get in Touch</span>
          </Link>
        </div>
      </div>
    </PageContainer>
  );
}
