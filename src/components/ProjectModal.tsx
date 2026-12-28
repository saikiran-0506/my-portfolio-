import { useEffect, useState } from 'react';
import { ArrowRight, X } from 'lucide-react';
import type { ProjectItem } from '../data/profile';
import ProjectArtwork from './ProjectArtwork';

interface ProjectModalProps {
  project: ProjectItem | null;
  onClose: () => void;
  onOpenSandbox: (tab: ProjectItem['sandboxTab']) => void;
}

export default function ProjectModal({ project, onClose, onOpenSandbox }: ProjectModalProps) {
  const [activeTab, setActiveTab] = useState<'overview' | 'architecture'>('overview');

  useEffect(() => {
    setActiveTab('overview');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-4 backdrop-blur-xs sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="project-modal-title"
      onClick={onClose}
    >
      <div
        className="flex max-h-[90vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-900/12 bg-[#faf8f4] shadow-2xl dark:border-blue-300/18 dark:bg-[#050b1a] dark:shadow-[0_32px_80px_-20px_rgba(0,0,0,0.9),0_0_60px_-24px_rgba(30,80,205,0.45)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-4 border-b border-stone-900/10 px-6 py-5 dark:border-white/10">
          <div>
            <p className="text-xs font-medium text-[#a47e3b] dark:text-[#7db0ff]">
              {project.index}. {project.categoryLabel} · {project.subtitle}
            </p>
            <h3
              id="project-modal-title"
              className="mt-1 text-3xl font-medium tracking-tight text-stone-950 dark:text-stone-50"
            >
              {project.title}
            </h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close case study"
            className="rounded-lg border border-stone-900/12 p-2 text-stone-600 transition-colors hover:bg-stone-900/5 hover:text-stone-950 focus-visible:outline-2 focus-visible:outline-blue-800 dark:border-white/12 dark:text-stone-400 dark:hover:bg-white/10 dark:hover:text-stone-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable body */}
        <div className="overflow-y-auto px-6 py-5">
          <div className="flex h-[210px] w-full items-center justify-center overflow-hidden rounded-xl border border-[#a47e3b]/20 bg-[#f4efe4]/55 p-3 sm:h-[236px] dark:border-white/10 dark:bg-black/30">
            <ProjectArtwork id={project.id} />
          </div>

          {/* Modal tab switcher */}
          <div className="mt-5 flex items-center justify-between gap-4 border-b border-stone-900/10 pb-3 dark:border-white/10">
            <div className="flex items-center gap-1 rounded-lg bg-stone-900/[0.04] p-1 dark:bg-white/[0.06]">
              <button
                type="button"
                onClick={() => setActiveTab('overview')}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'overview'
                    ? 'bg-white text-stone-950 shadow-sm dark:bg-white/15 dark:text-stone-50'
                    : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                Overview
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('architecture')}
                className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors ${
                  activeTab === 'architecture'
                    ? 'bg-white text-stone-950 shadow-sm dark:bg-white/15 dark:text-stone-50'
                    : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                Architecture Flow
              </button>
            </div>

            <p className="hidden text-xs text-stone-500 sm:block dark:text-stone-400">
              {project.stack.join(' · ')}
            </p>
          </div>

          {activeTab === 'overview' ? (
            <div className="mt-5 space-y-5">
              <p className="text-[15px] leading-relaxed text-stone-700 dark:text-stone-300">
                {project.summary}
              </p>

              <div>
                <h4 className="font-sans text-sm font-semibold text-stone-950 dark:text-stone-100">
                  Key Engineering Highlights
                </h4>
                <ul className="mt-3 divide-y divide-stone-900/10 border-t border-b border-stone-900/10 dark:divide-white/10 dark:border-white/10">
                  {project.highlights.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex gap-3 py-3 text-sm leading-relaxed text-stone-700 dark:text-stone-300"
                    >
                      <span className="font-mono text-xs text-[#a47e3b] tabular-nums dark:text-[#7db0ff]">
                        0{idx + 1}
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <p className="text-xs text-stone-500 sm:hidden dark:text-stone-400">
                Stack: {project.stack.join(' · ')}
              </p>
            </div>
          ) : (
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {project.architecture.map((step, idx) => (
                <div
                  key={step.id}
                  className="rounded-xl border border-stone-900/10 bg-white/75 p-4 dark:border-white/10 dark:bg-white/[0.03]"
                >
                  <p className="text-xs font-medium text-[#1e3a8a] dark:text-[#7db0ff]">
                    0{idx + 1}. {step.layer}
                  </p>
                  <h4 className="mt-1 font-sans text-base font-semibold text-stone-950 dark:text-stone-100">
                    {step.title}
                  </h4>
                  <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                    {step.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-900/10 bg-[#f4efe4]/55 px-6 py-4 dark:border-white/10 dark:bg-black/25">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md px-3 py-2 text-sm font-medium text-stone-600 transition-colors hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100"
          >
            Close
          </button>
          <button
            type="button"
            onClick={() => {
              onOpenSandbox(project.sandboxTab);
              onClose();
            }}
            className="inline-flex items-center gap-2 whitespace-nowrap rounded-md bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-[#1d4ed8] dark:text-white dark:hover:bg-[#2563eb]"
          >
            <span>Open Interactive Demo</span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
