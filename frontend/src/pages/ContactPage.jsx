import { ExternalLink } from 'lucide-react';
import { PageContainer } from '../components/common/PageContainer';
import { ContactForm } from '../components/common/ContactForm';
import { PORTFOLIO_CONTENT } from '../data/portfolioContent';

export function ContactPage() {
  const { contact } = PORTFOLIO_CONTENT;

  return (
    <PageContainer maxWidth="760px">
      <div style={{ display: 'grid', gap: '2rem' }}>
        <header>
          <span className="mono-label">CONTACT // DIRECT MESSAGE</span>
          <h1 style={{ fontSize: 'var(--text-3xl)', marginTop: '0.5rem', marginBottom: '0.75rem' }}>
            Contact
          </h1>
          <p style={{ color: 'var(--color-text-secondary)', maxWidth: '60ch' }}>
            {contact.intro}
          </p>
        </header>

        <ContactForm />

        <aside className="card" aria-label="Direct contact channels">
          <span className="mono-label">CHANNELS (EDITABLE PLACEHOLDERS)</span>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.25rem', marginTop: '0.75rem' }}>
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
        </aside>
      </div>
    </PageContainer>
  );
}
