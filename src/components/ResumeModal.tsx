import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, ExternalLink, Printer, X } from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  PORTFOLIO_RESUME_ENTRY,
  PROFILE,
  PROJECTS,
  RESUME_URL,
  SKILL_GROUPS,
} from '../data/profile';
import { buildAtsResumeText } from '../lib/resumeAts';

interface ResumeModalProps {
  open: boolean;
  onClose: () => void;
}

type ResumeTab = 'ats' | 'pdf';

export default function ResumeModal({ open, onClose }: ResumeModalProps) {
  const [tab, setTab] = useState<ResumeTab>('ats');
  const [copied, setCopied] = useState(false);

  const plainText = useMemo(
    () =>
      buildAtsResumeText({
        profile: PROFILE,
        portfolioEntry: PORTFOLIO_RESUME_ENTRY,
        projects: PROJECTS,
        skills: SKILL_GROUPS,
        education: EDUCATION,
        certifications: CERTIFICATIONS,
      }),
    []
  );

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(plainText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Fallback ignored safely in restricted iframe environments
    }
  };

  const handlePrint = () => {
    setTab('ats');
    window.setTimeout(() => window.print(), 60);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/70 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="resume-modal-title"
      onClick={onClose}
    >
      <div
        className="flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-stone-900/12 bg-[#faf8f4] shadow-2xl dark:border-blue-300/18 dark:bg-[#050b1a]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-900/10 px-5 py-3.5 sm:px-6 dark:border-white/10">
          <div className="flex flex-wrap items-center gap-3">
            <div>
              <h3
                id="resume-modal-title"
                className="text-xl font-medium text-stone-950 sm:text-2xl dark:text-stone-50"
              >
                {PROFILE.fullName} — Resume
              </h3>
              <p className="text-xs text-stone-500 dark:text-slate-400">
                Single-column ATS format · Includes portfolio link
              </p>
            </div>

            <div
              role="tablist"
              aria-label="Resume view"
              className="flex items-center gap-1 rounded-lg border border-stone-900/10 bg-white/75 p-0.5 dark:border-blue-300/15 dark:bg-[#081228]/80"
            >
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'ats'}
                onClick={() => setTab('ats')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  tab === 'ats'
                    ? 'bg-stone-950 text-white dark:bg-[#1d4ed8] dark:text-white'
                    : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                }`}
              >
                ATS Resume
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={tab === 'pdf'}
                onClick={() => setTab('pdf')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  tab === 'pdf'
                    ? 'bg-stone-950 text-white dark:bg-[#1d4ed8] dark:text-white'
                    : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                }`}
              >
                Original PDF
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {tab === 'ats' ? (
              <>
                <button
                  type="button"
                  onClick={handlePrint}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#1e3a8a] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                >
                  <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Print / Save ATS PDF</span>
                </button>
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-stone-900/15 px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-900/5 dark:border-blue-300/20 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5 text-emerald-500" aria-hidden="true" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{copied ? 'Copied' : 'Copy Text'}</span>
                </button>
              </>
            ) : (
              <>
                <a
                  href={RESUME_URL}
                  download="Dulla_Sai_Kiran_Resume.pdf"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-[#1e3a8a] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
                <a
                  href={RESUME_URL}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Open resume PDF in new tab"
                  className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-stone-900/15 px-3 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-900/5 dark:border-white/15 dark:text-stone-300 dark:hover:bg-white/10"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Open</span>
                </a>
              </>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close resume viewer"
              className="rounded-md border border-stone-900/12 p-2 text-stone-600 transition-colors hover:bg-stone-900/5 hover:text-stone-950 dark:border-white/12 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-stone-100"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {tab === 'ats' ? (
          <div className="flex-1 overflow-y-auto bg-stone-200/80 p-4 sm:p-8 dark:bg-[#02050c]">
            <article
              id="ats-resume-sheet"
              aria-label="ATS-friendly resume"
              className="mx-auto max-w-[760px] rounded-sm border border-stone-300 bg-white px-7 py-8 font-sans text-[12.5px] leading-[1.48] text-neutral-900 shadow-sm sm:px-11 sm:py-10"
            >
              {/* Pure single-column semantic ATS header */}
              <header className="border-b-2 border-neutral-900 pb-3 text-center">
                <h1 className="font-sans text-[22px] font-bold tracking-wide text-neutral-950 uppercase">
                  {PROFILE.fullName}
                </h1>
                <p className="mt-1 text-[11.5px] text-neutral-700">
                  {PROFILE.location} | {PROFILE.phone} |{' '}
                  <a href={`mailto:${PROFILE.email}`} className="underline">
                    {PROFILE.email}
                  </a>
                </p>
                <p className="mt-1 text-[11px] text-neutral-700 break-words">
                  Portfolio:{' '}
                  <a
                    href={PROFILE.portfolioUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    {PROFILE.portfolioUrl}
                  </a>
                </p>
                <p className="mt-0.5 text-[11px] text-neutral-700 break-words">
                  GitHub:{' '}
                  <a
                    href={PROFILE.githubUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    github.com/{PROFILE.githubHandle}
                  </a>{' '}
                  | LinkedIn:{' '}
                  <a
                    href={PROFILE.linkedinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="underline"
                  >
                    linkedin.com/in/sai-kiran-dulla-40856839a
                  </a>
                </p>
              </header>

              <section className="mt-4">
                <h2 className="border-b border-neutral-400 pb-0.5 font-sans text-[11.5px] font-bold tracking-wider text-neutral-950 uppercase">
                  Professional Summary
                </h2>
                <p className="mt-1.5 text-neutral-800">{PROFILE.summary}</p>
              </section>

              <section className="mt-4">
                <h2 className="border-b border-neutral-400 pb-0.5 font-sans text-[11.5px] font-bold tracking-wider text-neutral-950 uppercase">
                  Technical Skills
                </h2>
                <ul className="mt-1.5 space-y-1 text-neutral-800">
                  {SKILL_GROUPS.map((group) => (
                    <li key={group.id}>
                      <strong className="font-semibold text-neutral-950">{group.label}:</strong>{' '}
                      {group.items.join(', ')}
                    </li>
                  ))}
                </ul>
              </section>

              <section className="mt-4">
                <h2 className="border-b border-neutral-400 pb-0.5 font-sans text-[11.5px] font-bold tracking-wider text-neutral-950 uppercase">
                  Projects
                </h2>

                <div className="mt-2 space-y-3">
                  <div>
                    <p className="font-semibold text-neutral-950">
                      {PORTFOLIO_RESUME_ENTRY.title} — {PORTFOLIO_RESUME_ENTRY.subtitle}
                    </p>
                    <p className="text-[11.5px] italic text-neutral-700">
                      {PORTFOLIO_RESUME_ENTRY.stack.join(', ')} |{' '}
                      <a
                        href={PORTFOLIO_RESUME_ENTRY.url}
                        target="_blank"
                        rel="noreferrer"
                        className="underline"
                      >
                        Live Portfolio
                      </a>
                    </p>
                    <ul className="mt-1 list-disc space-y-0.5 pl-5 text-neutral-800">
                      {PORTFOLIO_RESUME_ENTRY.highlights.map((item) => (
                        <li key={item}>{item}</li>
                      ))}
                    </ul>
                  </div>

                  {PROJECTS.map((project) => (
                    <div key={project.id}>
                      <p className="font-semibold text-neutral-950">
                        {project.title} — {project.subtitle}
                      </p>
                      <p className="text-[11.5px] italic text-neutral-700">
                        {project.stack.join(', ')}
                      </p>
                      <ul className="mt-1 list-disc space-y-0.5 pl-5 text-neutral-800">
                        {project.highlights.map((item) => (
                          <li key={item}>{item}</li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-4">
                <h2 className="border-b border-neutral-400 pb-0.5 font-sans text-[11.5px] font-bold tracking-wider text-neutral-950 uppercase">
                  Education
                </h2>
                <div className="mt-1.5 space-y-1.5 text-neutral-800">
                  {EDUCATION.map((entry) => (
                    <div key={entry.degree}>
                      <p className="font-semibold text-neutral-950">
                        {entry.degree} | {entry.period}
                      </p>
                      <p className="text-[11.5px]">
                        {entry.institution} | {entry.score}
                      </p>
                    </div>
                  ))}
                </div>
              </section>

              <section className="mt-4">
                <h2 className="border-b border-neutral-400 pb-0.5 font-sans text-[11.5px] font-bold tracking-wider text-neutral-950 uppercase">
                  Certifications &amp; Problem Solving
                </h2>
                <ul className="mt-1.5 list-disc space-y-0.5 pl-5 text-neutral-800">
                  {CERTIFICATIONS.map((cert) => (
                    <li key={cert.title}>
                      <strong className="font-semibold text-neutral-950">{cert.title}</strong> —{' '}
                      {cert.issuer}
                    </li>
                  ))}
                  <li>{PROFILE.problemSolving}</li>
                </ul>
              </section>

              <section className="mt-4">
                <h2 className="border-b border-neutral-400 pb-0.5 font-sans text-[11.5px] font-bold tracking-wider text-neutral-950 uppercase">
                  Languages
                </h2>
                <p className="mt-1.5 text-neutral-800">
                  {PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(' | ')}
                </p>
              </section>
            </article>
          </div>
        ) : (
          <div className="flex-1 bg-stone-100 dark:bg-[#02050c]">
            <iframe
              src={RESUME_URL}
              title="Dulla Sai Kiran Resume PDF"
              className="h-full w-full border-0"
            />
          </div>
        )}
      </div>
    </div>
  );
}
