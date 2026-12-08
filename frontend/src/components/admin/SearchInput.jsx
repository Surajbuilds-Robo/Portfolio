export function SearchInput({ value, onChange, placeholder = 'Search...', ariaLabel = 'Search' }) {
  return (
    <input
      type="search"
      className="form-input"
      style={{ maxWidth: '280px' }}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      placeholder={placeholder}
      aria-label={ariaLabel}
    />
  );
}
