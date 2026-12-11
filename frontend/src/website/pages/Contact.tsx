import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { WebsiteLayout } from '../layouts/WebsiteLayout';
import { SERVICES } from '../data/services';
import { Button } from '../components/common/Button';
import { usePageSEO } from '../utils/seo';

interface FormState {
  name: string;
  email: string;
  company: string;
  phone: string;
  service: string;
  message: string;
  consent: boolean;
}

interface FormErrors {
  name?: string;
  email?: string;
  company?: string;
  message?: string;
  consent?: string;
}

export const Contact: React.FC = () => {
  usePageSEO({
    title: 'Contact Us',
    description:
      'Get in touch with Zulu Technologies to discuss software engineering, cloud solutions, quality engineering, or IT consulting.',
    canonicalPath: '/contact',
  });

  const [form, setForm] = useState<FormState>({
    name: '',
    email: '',
    company: '',
    phone: '',
    service: '',
    message: '',
    consent: false,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error' | 'unconfigured'>('idle');
  const [serverMessage, setServerMessage] = useState('');

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.name.trim()) next.name = 'Please enter your full name.';
    if (!form.email.trim()) {
      next.email = 'Please enter your business email.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.company.trim()) next.company = 'Please enter your company name.';
    if (!form.message.trim() || form.message.trim().length < 10) {
      next.message = 'Please provide a brief description of your inquiry (at least 10 characters).';
    }
    if (!form.consent) {
      next.consent = 'Please confirm that you agree to our Privacy Policy.';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    const endpoint = import.meta.env.VITE_CONTACT_ENDPOINT as string | undefined;
    if (!endpoint) {
      setStatus('unconfigured');
      setServerMessage(
        'Contact form submission endpoint is not configured yet. Please configure VITE_CONTACT_ENDPOINT in your environment variables to enable live delivery.'
      );
      return;
    }

    try {
      setStatus('submitting');
      const res = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      if (!res.ok) {
        throw new Error('Failed to submit inquiry.');
      }
      setStatus('success');
      setServerMessage('Thank you. Your inquiry has been received by our team.');
      setForm({
        name: '',
        email: '',
        company: '',
        phone: '',
        service: '',
        message: '',
        consent: false,
      });
    } catch {
      setStatus('error');
      setServerMessage('We could not send your message right now. Please try again later.');
    }
  };

  return (
    <WebsiteLayout>
      <section className="bg-zulu-dark text-white py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-zulu-orange mb-3">
              Contact Us
            </p>
            <h1 className="text-4xl sm:text-5xl font-bold leading-tight">
              Let&apos;s Build Something Meaningful Together.
            </h1>
            <p className="mt-5 text-lg text-gray-300 leading-relaxed">
              Have a business challenge or technology idea? Share a few details below and our
              team will connect with you.
            </p>
          </div>
        </div>
      </section>

      <section className="py-16 lg:py-24 bg-zulu-light">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-white border border-gray-200 rounded-sm p-8 sm:p-12 shadow-enterprise">
            <h2 className="text-2xl font-bold text-zulu-navy">Send an Inquiry</h2>
            <p className="mt-2 text-sm text-zulu-body">
              Fields marked with <span className="text-zulu-red">*</span> are required.
            </p>

            {status === 'success' && (
              <div
                role="status"
                className="mt-6 p-4 bg-emerald-50 border border-emerald-200 rounded-sm flex items-start gap-3 text-sm text-emerald-900"
              >
                <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                <span>{serverMessage}</span>
              </div>
            )}

            {(status === 'error' || status === 'unconfigured') && (
              <div
                role="alert"
                className="mt-6 p-4 bg-amber-50 border border-amber-200 rounded-sm flex items-start gap-3 text-sm text-amber-900"
              >
                <AlertCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <span>{serverMessage}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="name" className="block text-sm font-semibold text-zulu-navy mb-1.5">
                    Full Name <span className="text-zulu-red">*</span>
                  </label>
                  <input
                    id="name"
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    aria-invalid={Boolean(errors.name)}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-sm focus:outline-none focus:border-zulu-orange"
                  />
                  {errors.name && <p className="mt-1.5 text-xs text-zulu-red">{errors.name}</p>}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-semibold text-zulu-navy mb-1.5">
                    Business Email <span className="text-zulu-red">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    aria-invalid={Boolean(errors.email)}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-sm focus:outline-none focus:border-zulu-orange"
                  />
                  {errors.email && <p className="mt-1.5 text-xs text-zulu-red">{errors.email}</p>}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="company" className="block text-sm font-semibold text-zulu-navy mb-1.5">
                    Company Name <span className="text-zulu-red">*</span>
                  </label>
                  <input
                    id="company"
                    type="text"
                    value={form.company}
                    onChange={(e) => setForm({ ...form, company: e.target.value })}
                    aria-invalid={Boolean(errors.company)}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-sm focus:outline-none focus:border-zulu-orange"
                  />
                  {errors.company && <p className="mt-1.5 text-xs text-zulu-red">{errors.company}</p>}
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-semibold text-zulu-navy mb-1.5">
                    Phone Number
                  </label>
                  <input
                    id="phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-sm focus:outline-none focus:border-zulu-orange"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="service" className="block text-sm font-semibold text-zulu-navy mb-1.5">
                  Service Interested In
                </label>
                <select
                  id="service"
                  value={form.service}
                  onChange={(e) => setForm({ ...form, service: e.target.value })}
                  className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-sm bg-white focus:outline-none focus:border-zulu-orange"
                >
                  <option value="">Select a capability (optional)</option>
                  {SERVICES.map((s) => (
                    <option key={s.id} value={s.title}>
                      {s.title}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="message" className="block text-sm font-semibold text-zulu-navy mb-1.5">
                  Message <span className="text-zulu-red">*</span>
                </label>
                <textarea
                  id="message"
                  rows={5}
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  aria-invalid={Boolean(errors.message)}
                  className="w-full px-4 py-2.5 text-sm border border-gray-300 rounded-sm focus:outline-none focus:border-zulu-orange"
                />
                {errors.message && <p className="mt-1.5 text-xs text-zulu-red">{errors.message}</p>}
              </div>

              <div>
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.consent}
                    onChange={(e) => setForm({ ...form, consent: e.target.checked })}
                    className="mt-1 h-4 w-4 rounded-sm border-gray-300 text-zulu-orange focus:ring-zulu-orange"
                  />
                  <span className="text-xs text-zulu-body leading-relaxed">
                    I agree to the{' '}
                    <Link to="/privacy-policy" className="text-zulu-orange underline">
                      Privacy Policy
                    </Link>{' '}
                    and consent to Zulu Technologies processing my inquiry details to respond to my
                    request. <span className="text-zulu-red">*</span>
                  </span>
                </label>
                {errors.consent && <p className="mt-1.5 text-xs text-zulu-red">{errors.consent}</p>}
              </div>

              <div className="pt-2">
                <Button
                  type="submit"
                  variant="primary"
                  size="lg"
                  disabled={status === 'submitting'}
                  showArrow
                >
                  {status === 'submitting' ? 'Sending...' : 'Submit Inquiry'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      </section>
    </WebsiteLayout>
  );
};
