import { useState } from 'react';
import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react';
import { PROFILE } from '../data/profile';
import { buildMailtoHref, validateContactForm, type ContactErrors } from '../lib/portfolioLogic';

export default function ContactSection() {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<ContactErrors>({});
  const [readyMailto, setReadyMailto] = useState<string | null>(null);

  const handleCopy = async (value: string, field: 'email' | 'phone') => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 2000);
    } catch {
      // Fallback: ignore if clipboard API unavailable
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateContactForm({ name, email, message });
    setErrors(validation);
    if (Object.keys(validation).length > 0) {
      setReadyMailto(null);
      return;
    }
    const href = buildMailtoHref(PROFILE.email, { name, email, message });
    setReadyMailto(href);
  };

  return (
    <section
      id="contact"
      className="border-t border-stone-900/10 py-24 lg:py-28 dark:border-white/10"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
              06. Get in Touch
            </p>
            <h2 className="mt-2.5 text-4xl font-medium tracking-[-0.02em] text-balance text-stone-950 sm:text-5xl dark:text-stone-50">
              Open to junior software, <em className="italic text-[#1e3a8a] dark:text-[#7db0ff]">backend</em>, and full-stack roles.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
              Based in {PROFILE.location}. Reach out directly by email, phone, or connect on GitHub and LinkedIn.
            </p>

            <div className="mt-8 divide-y divide-stone-900/10 border-t border-b border-stone-900/10 dark:divide-white/10 dark:border-white/10">
              <div className="flex items-center justify-between gap-3 py-3.5">
                <a
                  href={`mailto:${PROFILE.email}`}
                  className="text-sm font-medium text-stone-900 hover:text-[#1e3a8a] dark:text-stone-100 dark:hover:text-[#82b6ff]"
                >
                  {PROFILE.email}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(PROFILE.email, 'email')}
                  aria-label="Copy email address"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-stone-900/15 px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-900/5 dark:border-white/15 dark:text-stone-300 dark:hover:bg-white/10"
                >
                  {copiedField === 'email' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center justify-between gap-3 py-3.5">
                <a
                  href="tel:+918247260305"
                  className="font-mono text-sm text-stone-900 tabular-nums hover:text-[#1e3a8a] dark:text-stone-100 dark:hover:text-[#82b6ff]"
                >
                  {PROFILE.phone}
                </a>
                <button
                  type="button"
                  onClick={() => handleCopy(PROFILE.phone, 'phone')}
                  aria-label="Copy phone number"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-stone-900/15 px-2.5 py-1 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-900/5 dark:border-white/15 dark:text-stone-300 dark:hover:bg-white/10"
                >
                  {copiedField === 'phone' ? (
                    <>
                      <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>

              <div className="flex items-center gap-6 py-3.5 text-sm font-medium">
                <a
                  href={PROFILE.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-stone-800 transition-colors hover:text-[#1e3a8a] dark:text-stone-200 dark:hover:text-[#82b6ff]"
                >
                  <span>GitHub</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                <a
                  href={PROFILE.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1 text-stone-800 transition-colors hover:text-[#1e3a8a] dark:text-stone-200 dark:hover:text-[#82b6ff]"
                >
                  <span>LinkedIn</span>
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              noValidate
              className="glass-plate space-y-4 rounded-2xl p-6 lg:p-8"
            >
              <h3 className="text-2xl font-medium text-stone-950 dark:text-stone-50">
                Draft a direct message
              </h3>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="contact-name"
                    className="block text-xs font-medium text-stone-700 dark:text-stone-300"
                  >
                    Your Name
                  </label>
                  <input
                    id="contact-name"
                    type="text"
                    value={name}
                    onChange={(e) => {
                      setName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Alex Rivera"
                    className="mt-1.5 w-full rounded-lg border border-stone-900/15 bg-white/80 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-blue-800 dark:border-white/15 dark:bg-black/30 dark:text-stone-100 dark:placeholder:text-stone-500"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="contact-email"
                    className="block text-xs font-medium text-stone-700 dark:text-stone-300"
                  >
                    Your Email
                  </label>
                  <input
                    id="contact-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errors.email) setErrors((prev) => ({ ...prev, email: undefined }));
                    }}
                    placeholder="name@company.com"
                    className="mt-1.5 w-full rounded-lg border border-stone-900/15 bg-white/80 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-blue-800 dark:border-white/15 dark:bg-black/30 dark:text-stone-100 dark:placeholder:text-stone-500"
                  />
                  {errors.email && (
                    <p role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
                      {errors.email}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label
                  htmlFor="contact-message"
                  className="block text-xs font-medium text-stone-700 dark:text-stone-300"
                >
                  Message
                </label>
                <textarea
                  id="contact-message"
                  rows={4}
                  value={message}
                  onChange={(e) => {
                    setMessage(e.target.value);
                    if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
                  }}
                  placeholder="Share details about the role, team, or project."
                  className="mt-1.5 w-full rounded-lg border border-stone-900/15 bg-white/80 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-blue-800 dark:border-white/15 dark:bg-black/30 dark:text-stone-100 dark:placeholder:text-stone-500"
                />
                {errors.message && (
                  <p role="alert" className="mt-1 text-xs text-red-700 dark:text-red-400">
                    {errors.message}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#1e3a8a] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-[#1d4ed8] dark:text-white dark:shadow-[0_8px_28px_-10px_rgba(37,99,235,0.75)] dark:hover:bg-[#2563eb]"
                >
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  <span>Prepare Email Draft</span>
                </button>

                {readyMailto && (
                  <a
                    href={readyMailto}
                    className="inline-flex items-center gap-1.5 text-sm font-medium text-[#1e3a8a] underline underline-offset-4 hover:text-[#1e40af] dark:text-[#7db0ff] dark:hover:text-[#a8cbff]"
                  >
                    <span>Open in Mail App</span>
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
