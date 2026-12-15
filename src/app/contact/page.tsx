'use client';

import { useState } from 'react';
import { Loader2 } from 'lucide-react';
import { FaEnvelope, FaGithub, FaLinkedin } from 'react-icons/fa';
import CalBooking from '@/components/CalBooking';

const featureSettings = "[font-feature-settings:'cv02','cv03','cv04','cv11']";

const inputClass =
  'w-full rounded-md border border-[var(--editorial-border)] bg-[var(--editorial-card)] px-3 py-2.5 font-sans text-base text-[var(--editorial-ink)] placeholder:text-[var(--editorial-soft)] focus:border-[var(--editorial-accent)] focus:outline-none';

const iconLinkClass =
  'text-[var(--editorial-muted)] transition-colors hover:text-[var(--editorial-accent)]';

const ContactPage = () => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
    website: '', // Honeypot field - hidden from users
  });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');
    setError(false);

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = (await res.json().catch(() => ({}))) as { message?: string };
      if (!res.ok) throw new Error(data.message || 'Something went wrong. Please try again.');
      setMessage(data.message || 'Message sent.');
      setFormData({ name: '', email: '', message: '', website: '' });
    } catch (err: unknown) {
      setError(true);
      setMessage(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--editorial-bg)]">
      <div className="mx-auto max-w-[800px] px-5 pb-16 pt-14 md:px-0">
        <h1
          className={`mb-1 font-sans text-[32px] font-bold leading-[40px] text-[var(--editorial-ink)] ${featureSettings}`}
        >
          Contact
        </h1>
        <p
          className={`font-sans text-[13px] font-medium uppercase tracking-[0.08em] text-[var(--editorial-muted)] ${featureSettings}`}
        >
          New York, USA
        </p>
      </div>

      <main className="mx-auto max-w-[800px] px-5 pb-24 md:px-0">
        <section className="mb-16">
          <p className={`mb-6 font-sans text-xl leading-8 text-[var(--editorial-ink)] ${featureSettings}`}>
            Have a question or want to work together? Send a message, or book a short call below.
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <a href="mailto:shahan24h@gmail.com" aria-label="Email" title="shahan24h@gmail.com" className={iconLinkClass}>
              <FaEnvelope className="h-[22px] w-[22px]" />
            </a>
            <a href="https://github.com/shahan24h" target="_blank" rel="noopener noreferrer" aria-label="GitHub" title="GitHub" className={iconLinkClass}>
              <FaGithub className="h-[22px] w-[22px]" />
            </a>
            <a href="https://www.linkedin.com/in/shahan24h/" target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" title="LinkedIn" className={iconLinkClass}>
              <FaLinkedin className="h-[22px] w-[22px]" />
            </a>
          </div>
        </section>

        <hr className="mb-16 border-t border-[var(--editorial-border)]" />

        <section className="mb-16">
          <h2
            className={`mb-6 font-sans text-2xl font-semibold leading-8 text-[var(--editorial-ink)] ${featureSettings}`}
          >
            Send a Message
          </h2>

          <form onSubmit={handleSubmit} className={`space-y-4 font-sans ${featureSettings}`}>
            {message && (
              <p
                className={`rounded-md px-3 py-2 text-sm ${
                  error ? 'bg-red-500/10 text-red-600' : 'bg-green-500/10 text-green-700'
                }`}
              >
                {message}
              </p>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Your name"
                aria-label="Name"
                className={inputClass}
              />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                maxLength={255}
                placeholder="Email"
                aria-label="Email"
                className={inputClass}
              />
            </div>

            <div>
              <textarea
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={5}
                maxLength={5000}
                placeholder="Your message"
                aria-label="Message"
                className={`${inputClass} resize-none`}
              />
              <p className="mt-1 text-[12px] text-[var(--editorial-soft)]">
                {formData.message.length}/5000 characters
              </p>
            </div>

            {/* Honeypot field - hidden from users but visible to bots */}
            <div className="hidden" aria-hidden="true">
              <label htmlFor="website">Website (leave blank)</label>
              <input
                type="text"
                id="website"
                name="website"
                value={formData.website}
                onChange={handleChange}
                tabIndex={-1}
                autoComplete="off"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center gap-2 rounded-md bg-[var(--editorial-ink)] px-5 py-2.5 text-sm font-semibold text-[var(--editorial-bg)] transition-opacity hover:opacity-85 disabled:opacity-50"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              {loading ? 'Sending…' : 'Send message'}
            </button>
          </form>
        </section>

        <hr className="mb-16 border-t border-[var(--editorial-border)]" />

        <section id="book">
          <h2
            className={`mb-2 font-sans text-2xl font-semibold leading-8 text-[var(--editorial-ink)] ${featureSettings}`}
          >
            Book a Brief Talk
          </h2>
          <p className={`mb-8 font-sans text-base leading-7 text-[var(--editorial-muted)] ${featureSettings}`}>
            Pick an open day and time for a short conversation about research, collaboration, or a project.
          </p>
          <CalBooking />
        </section>
      </main>
    </div>
  );
};

export default ContactPage;
