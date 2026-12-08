import { useState } from 'react';

const isValidHttpUrl = (val) => {
  if (!val) return true;
  try {
    const parsed = new URL(val);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

function SafePreview({ content }) {
  if (!content.trim()) {
    return (
      <p style={{ color: 'var(--color-text-muted)', fontStyle: 'italic' }}>
        Nothing to preview yet.
      </p>
    );
  }
  const blocks = content.split(/\n{2,}/);
  return (
    <div style={{ display: 'grid', gap: '1rem', color: 'var(--color-text-secondary)' }}>
      {blocks.map((block, idx) => {
        const trimmed = block.trim();
        if (!trimmed) return null;
        if (trimmed.startsWith('## ')) {
          return <h2 key={idx} style={{ fontSize: '1.35rem' }}>{trimmed.slice(3)}</h2>;
        }
        if (trimmed.startsWith('### ')) {
          return <h3 key={idx} style={{ fontSize: '1.15rem' }}>{trimmed.slice(4)}</h3>;
        }
        return <p key={idx} style={{ whiteSpace: 'pre-line' }}>{trimmed}</p>;
      })}
    </div>
  );
}

export function BlogForm({ initialData = null, onSubmit, onCancel, saving = false }) {
  const [form, setForm] = useState({
    title: initialData?.title || '',
    slug: initialData?.slug || '',
    excerpt: initialData?.excerpt || '',
    content: initialData?.content || '',
    coverImage: initialData?.coverImage || '',
    tagsText: Array.isArray(initialData?.tags) ? initialData.tags.join(', ') : '',
    category: initialData?.category || '',
    status: initialData?.status || 'draft',
    readingTime: initialData?.readingTime ?? '',
  });

  const [showPreview, setShowPreview] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.title.trim()) return setError('Title is required.');
    if (!form.content.trim()) return setError('Content is required.');

    if (form.coverImage.trim() && !isValidHttpUrl(form.coverImage.trim())) {
      return setError('Cover image URL must be a valid http or https URL.');
    }

    const payload = {
      title: form.title.trim(),
      ...(form.slug.trim() ? { slug: form.slug.trim().toLowerCase() } : {}),
      excerpt: form.excerpt.trim(),
      content: form.content,
      coverImage: form.coverImage.trim(),
      tags: form.tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      category: form.category.trim(),
      status: form.status,
      ...(form.readingTime !== '' && Number.isFinite(Number(form.readingTime))
        ? { readingTime: Number(form.readingTime) }
        : {}),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || 'Failed to save article.');
    }
    return undefined;
  };

  return (
    <form className="card" onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>
          {initialData ? `Edit Article: ${initialData.title}` : 'Create New Article'}
        </h2>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setShowPreview((p) => !p)}
          >
            {showPreview ? 'Edit Content' : 'Safe Preview'}
          </button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
            Cancel
          </button>
        </div>
      </div>

      <div className="admin-form-grid">
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="blog-title" className="mono-label">Title *</label>
          <input id="blog-title" name="title" className="form-input" required value={form.title} onChange={handleChange} />
        </div>

        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="blog-slug" className="mono-label">Slug (optional on create)</label>
          <input id="blog-slug" name="slug" className="form-input" placeholder="auto-generated-from-title" value={form.slug} onChange={handleChange} />
        </div>

        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="blog-category" className="mono-label">Category</label>
          <input id="blog-category" name="category" className="form-input" value={form.category} onChange={handleChange} />
        </div>

        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="blog-status" className="mono-label">Status</label>
          <select id="blog-status" name="status" className="form-input" value={form.status} onChange={handleChange}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.35rem' }}>
        <label htmlFor="blog-excerpt" className="mono-label">Excerpt</label>
        <textarea id="blog-excerpt" name="excerpt" rows={2} className="form-input" value={form.excerpt} onChange={handleChange} />
      </div>

      <div style={{ display: 'grid', gap: '0.35rem' }}>
        <label htmlFor="blog-content" className="mono-label">
          {showPreview ? 'Safe Content Preview' : 'Content *'}
        </label>
        {showPreview ? (
          <div className="card" style={{ backgroundColor: 'var(--color-bg)', minHeight: '220px' }}>
            <SafePreview content={form.content} />
          </div>
        ) : (
          <textarea
            id="blog-content"
            name="content"
            rows={10}
            required
            className="form-input"
            value={form.content}
            onChange={handleChange}
          />
        )}
      </div>

      <div className="admin-form-grid">
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="blog-tags" className="mono-label">Tags (comma-separated)</label>
          <input id="blog-tags" name="tagsText" className="form-input" placeholder="systems, robotics, nodejs" value={form.tagsText} onChange={handleChange} />
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="blog-cover" className="mono-label">Cover Image URL</label>
          <input id="blog-cover" name="coverImage" type="url" className="form-input" placeholder="https://..." value={form.coverImage} onChange={handleChange} />
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="blog-reading-time" className="mono-label">Reading Time (min, optional)</label>
          <input id="blog-reading-time" name="readingTime" type="number" min={0} className="form-input" value={form.readingTime} onChange={handleChange} />
        </div>
      </div>

      {error && (
        <p role="alert" style={{ color: 'var(--color-error)', fontSize: '0.9rem' }}>
          {error}
        </p>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={saving}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Saving...' : initialData ? 'Update Article' : 'Create Article'}
        </button>
      </div>
    </form>
  );
}
