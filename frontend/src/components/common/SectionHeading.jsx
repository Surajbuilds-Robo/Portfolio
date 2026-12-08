import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

export function SectionHeading({
  eyebrow,
  title,
  headingId,
  actionLabel = null,
  actionTo = null,
}) {
  return (
    <div className="section-header">
      <div>
        {eyebrow && <span className="mono-label">{eyebrow}</span>}
        <h2 id={headingId} className="section-title">
          {title}
        </h2>
      </div>
      {actionLabel && actionTo && (
        <Link to={actionTo} className="btn btn-ghost">
          <span>{actionLabel}</span>
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      )}
    </div>
  );
}
