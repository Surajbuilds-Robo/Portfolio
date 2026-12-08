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

const toDateInput = (value) => {
  if (!value) return '';
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? '' : d.toISOString().slice(0, 10);
};

const buildInitialState = (initialData) => ({
  title: initialData?.title || '',
  slug: initialData?.slug || '',
  tagline: initialData?.tagline || '',
  description: initialData?.description || '',
  problemStatement: initialData?.problemStatement || '',
  solution: initialData?.solution || '',
  technologiesText: Array.isArray(initialData?.technologies)
    ? initialData.technologies.join(', ')
    : '',
  category: initialData?.category || '',
  coverImage: initialData?.coverImage || '',
  gallery: Array.isArray(initialData?.gallery) ? initialData.gallery : [],
  githubUrl: initialData?.githubUrl || '',
  liveDemoUrl: initialData?.liveDemoUrl || '',
  status: initialData?.status || 'draft',
  featured: Boolean(initialData?.featured),
  displayOrder: initialData?.displayOrder ?? 0,
  startDate: toDateInput(initialData?.startDate),
  completionDate: toDateInput(initialData?.completionDate),
});

export function ProjectForm({ initialData = null, onSubmit, onCancel, saving = false }) {
  const [form, setForm] = useState(() => buildInitialState(initialData));
  const [error, setError] = useState('');

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleGalleryChange = (index, field, value) => {
    setForm((prev) => {
      const next = [...prev.gallery];
      next[index] = { ...next[index], [field]: value };
      return { ...prev, gallery: next };
    });
  };

  const addGalleryItem = () => {
    setForm((prev) => ({
      ...prev,
      gallery: [...prev.gallery, { url: '', caption: '', alt: '' }],
    }));
  };

  const removeGalleryItem = (index) => {
    setForm((prev) => ({
      ...prev,
      gallery: prev.gallery.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!form.title.trim()) return setError('Title is required.');
    if (!form.slug.trim()) return setError('Slug is required.');
    if (!form.description.trim()) return setError('Description is required.');

    for (const [label, url] of [
      ['Cover image URL', form.coverImage.trim()],
      ['GitHub URL', form.githubUrl.trim()],
      ['Live demo URL', form.liveDemoUrl.trim()],
    ]) {
      if (url && !isValidHttpUrl(url)) {
        return setError(`${label} must be a valid http or https URL.`);
      }
    }

    const cleanedGallery = form.gallery
      .map((item) => ({
        url: (item.url || '').trim(),
        caption: (item.caption || '').trim(),
        alt: (item.alt || '').trim(),
      }))
      .filter((item) => item.url);

    for (let i = 0; i < cleanedGallery.length; i += 1) {
      if (!isValidHttpUrl(cleanedGallery[i].url)) {
        return setError(`Gallery image #${i + 1} URL must be a valid http or https URL.`);
      }
    }

    const payload = {
      title: form.title.trim(),
      slug: form.slug.trim().toLowerCase(),
      tagline: form.tagline.trim(),
      description: form.description.trim(),
      problemStatement: form.problemStatement.trim(),
      solution: form.solution.trim(),
      technologies: form.technologiesText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      category: form.category.trim(),
      coverImage: form.coverImage.trim(),
      gallery: cleanedGallery,
      githubUrl: form.githubUrl.trim(),
      liveDemoUrl: form.liveDemoUrl.trim(),
      status: form.status,
      featured: Boolean(form.featured),
      displayOrder: Number(form.displayOrder) || 0,
      ...(form.startDate ? { startDate: form.startDate } : {}),
      ...(form.completionDate ? { completionDate: form.completionDate } : {}),
    };

    try {
      await onSubmit(payload);
    } catch (err) {
      setError(err.message || 'Failed to save project.');
    }
    return undefined;
  };

  return (
    <form className="card" onSubmit={handleSubmit} style={{ display: 'grid', gap: '1.25rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '0.5rem' }}>
        <h2 style={{ fontSize: '1.25rem' }}>
          {initialData ? `Edit Project: ${initialData.title}` : 'Create New Project'}
        </h2>
        <button type="button" className="btn btn-secondary btn-sm" onClick={onCancel}>
          Cancel
        </button>
      </div>

      <div className="admin-form-grid">
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-title" className="mono-label">Title *</label>
          <input id="proj-title" name="title" className="form-input" required value={form.title} onChange={handleChange} />
        </div>

        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-slug" className="mono-label">Slug *</label>
          <input id="proj-slug" name="slug" className="form-input" required value={form.slug} onChange={handleChange} />
        </div>

        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-category" className="mono-label">Category</label>
          <input id="proj-category" name="category" className="form-input" value={form.category} onChange={handleChange} />
        </div>

        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-status" className="mono-label">Status</label>
          <select id="proj-status" name="status" className="form-input" value={form.status} onChange={handleChange}>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.35rem' }}>
        <label htmlFor="proj-tagline" className="mono-label">Tagline</label>
        <input id="proj-tagline" name="tagline" className="form-input" value={form.tagline} onChange={handleChange} />
      </div>

      <div style={{ display: 'grid', gap: '0.35rem' }}>
        <label htmlFor="proj-description" className="mono-label">Description *</label>
        <textarea id="proj-description" name="description" rows={4} required className="form-input" value={form.description} onChange={handleChange} />
      </div>

      <div className="admin-form-grid">
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-problem" className="mono-label">Problem Statement</label>
          <textarea id="proj-problem" name="problemStatement" rows={3} className="form-input" value={form.problemStatement} onChange={handleChange} />
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-solution" className="mono-label">Solution</label>
          <textarea id="proj-solution" name="solution" rows={3} className="form-input" value={form.solution} onChange={handleChange} />
        </div>
      </div>

      <div className="admin-form-grid">
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-tech" className="mono-label">Technologies (comma-separated)</label>
          <input id="proj-tech" name="technologiesText" className="form-input" placeholder="React, Node.js, MongoDB" value={form.technologiesText} onChange={handleChange} />
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-order" className="mono-label">Display Order</label>
          <input id="proj-order" name="displayOrder" type="number" className="form-input" value={form.displayOrder} onChange={handleChange} />
        </div>
      </div>

      <div className="admin-form-grid">
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-cover" className="mono-label">Cover Image URL</label>
          <input id="proj-cover" name="coverImage" type="url" className="form-input" placeholder="https://..." value={form.coverImage} onChange={handleChange} />
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-github" className="mono-label">GitHub URL</label>
          <input id="proj-github" name="githubUrl" type="url" className="form-input" placeholder="https://github.com/..." value={form.githubUrl} onChange={handleChange} />
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-demo" className="mono-label">Live Demo URL</label>
          <input id="proj-demo" name="liveDemoUrl" type="url" className="form-input" placeholder="https://..." value={form.liveDemoUrl} onChange={handleChange} />
        </div>
      </div>

      <div className="admin-form-grid">
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-start" className="mono-label">Start Date</label>
          <input id="proj-start" name="startDate" type="date" className="form-input" value={form.startDate} onChange={handleChange} />
        </div>
        <div style={{ display: 'grid', gap: '0.35rem' }}>
          <label htmlFor="proj-end" className="mono-label">Completion Date</label>
          <input id="proj-end" name="completionDate" type="date" className="form-input" value={form.completionDate} onChange={handleChange} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', paddingTop: '1.25rem' }}>
          <input id="proj-featured" name="featured" type="checkbox" checked={form.featured} onChange={handleChange} />
          <label htmlFor="proj-featured" className="mono-label">Featured Project</label>
        </div>
      </div>

      <div style={{ display: 'grid', gap: '0.65rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span className="mono-label">Gallery URLs</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={addGalleryItem}>
            + Add Image URL
          </button>
        </div>
        {form.gallery.map((item, idx) => (
          <div key={idx} className="admin-form-grid" style={{ alignItems: 'center' }}>
            <input
              type="url"
              className="form-input"
              placeholder="Image URL (https://...)"
              value={item.url || ''}
              onChange={(e) => handleGalleryChange(idx, 'url', e.target.value)}
            />
            <input
              type="text"
              className="form-input"
              placeholder="Caption"
              value={item.caption || ''}
              onChange={(e) => handleGalleryChange(idx, 'caption', e.target.value)}
            />
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Alt text"
                value={item.alt || ''}
                onChange={(e) => handleGalleryChange(idx, 'alt', e.target.value)}
              />
              <button
                type="button"
                className="btn btn-danger btn-sm"
                onClick={() => removeGalleryItem(idx)}
              >
                Remove
              </button>
            </div>
          </div>
        ))}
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
          {saving ? 'Saving...' : initialData ? 'Update Project' : 'Create Project'}
        </button>
      </div>
    </form>
  );
}
