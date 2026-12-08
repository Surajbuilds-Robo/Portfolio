export function TechnologyTag({ label, active = false, onClick = null }) {
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`tech-tag tech-tag--button${active ? ' tech-tag--active' : ''}`}
      >
        {label}
      </button>
    );
  }

  return <span className="tech-tag">{label}</span>;
}
