import { useState } from 'react';
import { messageService } from '../../services/messageService';

const INITIAL_FORM = {
  name: '',
  email: '',
  subject: '',
  message: '',
  website: '',
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function ContactForm() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [status, setStatus] = useState({ type: 'idle', message: '' });

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const validateClient = () => {
    if (!form.name.trim()) return 'Please enter your name.';
    if (!form.email.trim() || !EMAIL_REGEX.test(form.email.trim())) {
      return 'Please enter a valid email address.';
    }
    if (!form.subject.trim()) return 'Please enter a subject.';
    if (!form.message.trim()) return 'Please enter a message.';
    return null;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (status.type === 'submitting') return;

    const validationError = validateClient();
    if (validationError) {
      setStatus({ type: 'error', message: validationError });
      return;
    }

    setStatus({ type: 'submitting', message: '' });

    try {
      const res = await messageService.submitMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
        website: form.website,
      });
      setStatus({
        type: 'success',
        message: res?.message || 'Message submitted successfully.',
      });
      setForm(INITIAL_FORM);
    } catch (error) {
      setStatus({
        type: 'error',
        message: error.message || 'Unable to submit your message.',
      });
    }
  };

  return (
    <form className="card" onSubmit={handleSubmit} noValidate style={{ display: 'grid', gap: '1.25rem' }}>
      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input
          id="contact-website"
          name="website"
          type="text"
          tabIndex={-1}
          autoComplete="off"
          value={form.website}
          onChange={handleChange}
        />
      </div>

      <div style={{ display: 'grid', gap: '0.4rem' }}>
        <label htmlFor="contact-name" className="mono-label">
          Name
        </label>
        <input
          id="contact-name"
          name="name"
          type="text"
          required
          maxLength={100}
          className="form-input"
          value={form.name}
          onChange={handleChange}
        />
      </div>

      <div style={{ display: 'grid', gap: '0.4rem' }}>
        <label htmlFor="contact-email" className="mono-label">
          Email
        </label>
        <input
          id="contact-email"
          name="email"
          type="email"
          required
          maxLength={254}
          className="form-input"
          value={form.email}
          onChange={handleChange}
        />
      </div>

      <div style={{ display: 'grid', gap: '0.4rem' }}>
        <label htmlFor="contact-subject" className="mono-label">
          Subject
        </label>
        <input
          id="contact-subject"
          name="subject"
          type="text"
          required
          maxLength={200}
          className="form-input"
          value={form.subject}
          onChange={handleChange}
        />
      </div>

      <div style={{ display: 'grid', gap: '0.4rem' }}>
        <label htmlFor="contact-message" className="mono-label">
          Message
        </label>
        <textarea
          id="contact-message"
          name="message"
          rows={5}
          required
          maxLength={5000}
          className="form-input"
          style={{ resize: 'vertical' }}
          value={form.message}
          onChange={handleChange}
        />
      </div>

      {status.type === 'error' && (
        <p role="alert" style={{ color: 'var(--color-error)', fontSize: '0.9375rem' }}>
          {status.message}
        </p>
      )}

      {status.type === 'success' && (
        <p role="status" style={{ color: 'var(--color-success)', fontSize: '0.9375rem' }}>
          {status.message}
        </p>
      )}

      <div>
        <button
          type="submit"
          className="btn btn-primary"
          disabled={status.type === 'submitting'}
        >
          {status.type === 'submitting' ? 'Sending...' : 'Send Message'}
        </button>
      </div>
    </form>
  );
}
