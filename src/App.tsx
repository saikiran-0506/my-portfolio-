import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { ArrowDownRight, ArrowUpRight, FileText, Moon, Search, Sun } from 'lucide-react';
import {
  CERTIFICATIONS,
  EDUCATION,
  MARQUEE_TOKENS,
  PROFILE,
  PROJECTS,
  PROOF_METRICS,
  RESUME_URL,
  SKILL_GROUPS,
  type ProjectCategory,
  type ProjectItem,
} from './data/profile';
import { filterProjects } from './lib/portfolioLogic';
import CelestialBackdrop from './components/CelestialBackdrop';
import AlgorithmCanvas from './components/AlgorithmCanvas';
import ProjectArtwork from './components/ProjectArtwork';
import ProjectModal from './components/ProjectModal';
import ResumeModal from './components/ResumeModal';
import SandboxSection, { type SandboxTab } from './components/SandboxSection';
import QuestionGamesSection from './components/QuestionGamesSection';
import QuotesBand from './components/QuotesBand';
import CommandPalette from './components/CommandPalette';
import ContactSection from './components/ContactSection';

const THEME_KEY = 'sai_kiran_portfolio_theme_v2';

export default function App() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    try {
      const saved = window.localStorage.getItem(THEME_KEY);
      return saved ? saved === 'dark' : true;
    } catch {
      return true;
    }
  });
  const [projectFilter, setProjectFilter] = useState<ProjectCategory>('all');
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [sandboxTab, setSandboxTab] = useState<SandboxTab>('recovery');
  const [activeSkillId, setActiveSkillId] = useState<string | null>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const veilRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, []);

  useEffect(() => {
    const veil = veilRef.current;
    if (!veil) return;
    const prefersReduced =
      window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    let nextX = 0;
    let nextY = 0;
    const handlePointer = (e: PointerEvent) => {
      nextX = e.clientX;
      nextY = e.clientY;
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        veil.style.setProperty('--sky-x', `${nextX}px`);
        veil.style.setProperty('--sky-y', `${nextY}px`);
        rafId = 0;
      });
    };
    window.addEventListener('pointermove', handlePointer, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handlePointer);
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      window.localStorage.setItem(THEME_KEY, darkMode ? 'dark' : 'light');
    } catch {
      // Ignore storage errors
    }
  }, [darkMode]);

  useEffect(() => {
    const handleScroll = () => {
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      setScrollProgress(Math.min(1, Math.max(0, window.scrollY / max)));
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const filteredProjects = useMemo(
    () => filterProjects(PROJECTS, projectFilter),
    [projectFilter]
  );

  const handleOpenSandbox = (tab: SandboxTab) => {
    setSandboxTab(tab);
    const el = document.getElementById('sandbox');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const handleCardSheen = (e: MouseEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - rect.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - rect.top}px`);
  };

  const highlightedProjectIds = useMemo(() => {
    if (!activeSkillId) return new Set<ProjectItem['id']>();
    const group = SKILL_GROUPS.find((g) => g.id === activeSkillId);
    return new Set(group ? group.relatedProjects : []);
  }, [activeSkillId]);

  return (
    <div className="heaven-canvas relative min-h-screen text-[#141311] transition-colors duration-300 dark:text-[#f3f6fc]">
      {/* Global ambient sapphire moonlight veil following pointer without React re-renders */}
      <div
        ref={veilRef}
        aria-hidden="true"
        className="sky-veil pointer-events-none fixed inset-0 z-0"
      />
      {/* Strict 3-zone Top Bar Contract with whisper-thin reading progress line */}
      <header className="sticky top-0 z-40 border-b border-stone-900/10 bg-[#faf8f4]/90 backdrop-blur-sm dark:border-blue-300/12 dark:bg-[#02040a]/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-8 px-6 lg:px-8">
          <a
            href="#top"
            className="whitespace-nowrap shrink-0 font-display text-2xl font-medium tracking-tight text-stone-950 dark:text-stone-50"
          >
            {PROFILE.displayName}
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden items-center gap-7 text-sm font-medium text-stone-600 md:flex dark:text-stone-400"
          >
            <a
              href="#work"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 dark:hover:text-stone-100"
            >
              Work
            </a>
            <a
              href="#sandbox"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 dark:hover:text-stone-100"
            >
              Sandbox
            </a>
            <a
              href="#games"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 dark:hover:text-stone-100"
            >
              Games
            </a>
            <a
              href="#skills"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 dark:hover:text-stone-100"
            >
              Skills
            </a>
            <a
              href="#background"
              className="whitespace-nowrap shrink-0 transition-colors hover:text-stone-950 hover:underline hover:underline-offset-4 dark:hover:text-stone-100"
            >
              Background
            </a>
          </nav>

          <button
            type="button"
            onClick={() => setResumeOpen(true)}
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-lg bg-[#141311] px-4 py-2 text-xs font-medium text-[#faf8f4] transition-colors hover:bg-[#1e3a8a] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-[#1e40af] dark:text-[#f5f8ff] dark:shadow-[0_0_24px_-8px_rgba(59,130,246,0.75)] dark:hover:bg-[#2563eb]"
          >
            <FileText className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Resume</span>
          </button>
        </div>

        {/* Hairline progress indicator driven via GPU transform */}
        <div
          aria-hidden="true"
          className="h-[1.5px] w-full origin-left bg-gradient-to-r from-[#a47e3b] via-[#1e3a8a] to-[#a47e3b] transition-transform duration-150 dark:from-[#1e3a8a] dark:via-[#60a5fa] dark:to-[#1d4ed8]"
          style={{ transform: `scaleX(${scrollProgress})` }}
        />
      </header>

      <main id="top" className="relative z-10">
        {/* Celestial Split-Screen Hero with live silk ribbon & constellation canvas */}
        <section className="relative overflow-hidden">
          <CelestialBackdrop darkMode={darkMode} />

          <div className="relative z-10 mx-auto max-w-6xl px-6 pt-10 pb-10 lg:px-8 lg:pt-11 lg:pb-10">
            <div className="grid gap-12 lg:grid-cols-12 lg:items-stretch">
              <div className="flex flex-col justify-between lg:col-span-6">
                <div>
                  <p className="hero-rise text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
                    {PROFILE.location} · {PROFILE.graduation}
                  </p>

                  <h1 className="hero-rise-delay-1 mt-5 max-w-xl text-[clamp(3rem,5.4vw,4.9rem)] leading-[0.98] font-medium tracking-[-0.025em] text-balance text-stone-950 dark:text-[#f4f7ff]">
                    Software shaped by{' '}
                    <em className="italic font-normal text-[#1e3a8a] dark:text-[#7cb2ff]">
                      clarity,
                    </em>{' '}
                    data, and craft.
                  </h1>

                  <p className="hero-rise-delay-2 mt-6 max-w-lg text-[16px] leading-[1.7] text-stone-600 dark:text-slate-300/90">
                    {PROFILE.summary}
                  </p>

                  <div className="hero-rise-delay-2 mt-9 flex flex-wrap items-center gap-5">
                    <a
                      href="#work"
                      className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg bg-[#1e3a8a] px-6 py-3 text-sm font-medium text-white shadow-sm transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-[#1d4ed8] dark:text-white dark:shadow-[0_10px_34px_-10px_rgba(37,99,235,0.75)] dark:hover:bg-[#2563eb]"
                    >
                      <span>Explore Work</span>
                      <ArrowDownRight className="h-4 w-4" aria-hidden="true" />
                    </a>

                    <a
                      href={PROFILE.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap px-1 py-2 text-sm font-medium text-stone-700 transition-colors hover:text-[#1e3a8a] hover:underline hover:underline-offset-4 dark:text-slate-300 dark:hover:text-[#82b6ff]"
                    >
                      <span>GitHub</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>

                    <a
                      href={PROFILE.linkedinUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 whitespace-nowrap px-1 py-2 text-sm font-medium text-stone-700 transition-colors hover:text-[#1e3a8a] hover:underline hover:underline-offset-4 dark:text-slate-300 dark:hover:text-[#82b6ff]"
                    >
                      <span>LinkedIn</span>
                      <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </a>
                  </div>
                </div>

                {/* Edition Atmosphere Switch (Midnight / Alabaster) + Quick Palette trigger */}
                <div className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-stone-900/10 pt-5 dark:border-blue-300/12">
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-medium text-stone-500 dark:text-slate-400">
                      Edition
                    </span>
                    <div className="inline-flex items-center gap-1 rounded-lg border border-stone-900/10 bg-white/75 p-1 dark:border-blue-300/15 dark:bg-[#081228]/80">
                      <button
                        type="button"
                        onClick={() => setDarkMode(true)}
                        aria-pressed={darkMode}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          darkMode
                            ? 'bg-[#1d4ed8]/45 text-blue-50 shadow-sm ring-1 ring-blue-400/35'
                            : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                        }`}
                      >
                        <Moon className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Midnight</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDarkMode(false)}
                        aria-pressed={!darkMode}
                        className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          !darkMode
                            ? 'bg-white text-stone-950 shadow-sm'
                            : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                        }`}
                      >
                        <Sun className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Alabaster</span>
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setPaletteOpen(true)}
                    className="inline-flex items-center gap-2 whitespace-nowrap rounded-lg border border-stone-900/10 bg-white/75 px-3 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-[#1e3a8a] hover:text-stone-950 dark:border-blue-300/15 dark:bg-[#081228]/80 dark:text-slate-300 dark:hover:border-blue-400/45 dark:hover:text-blue-50"
                  >
                    <Search className="h-3.5 w-3.5 opacity-75" aria-hidden="true" />
                    <span>Quick Jump</span>
                    <kbd className="font-mono text-[10px] opacity-65">⌘K</kbd>
                  </button>
                </div>
              </div>

              <div className="hero-rise-delay-2 lg:col-span-6">
                <AlgorithmCanvas />
              </div>
            </div>

            {/* Full-width Proof Strip rendered in soaring Cormorant Garamond figures */}
            <div className="mt-10 grid grid-cols-2 gap-8 border-t border-stone-900/10 pt-7 md:grid-cols-4 dark:border-white/10">
              {PROOF_METRICS.map((metric) => (
                <div key={metric.label}>
                  <p className="font-display text-5xl leading-none font-medium tracking-tight text-stone-950 lining-nums tabular-nums dark:text-stone-50">
                    {metric.value}
                  </p>
                  <p className="mt-2 text-sm font-medium text-stone-800 dark:text-stone-200">
                    {metric.label}
                  </p>
                  <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                    {metric.note}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quiet Frosted Marquee Ribbon Divider */}
        <div
          aria-hidden="true"
          className="marquee-wrapper overflow-hidden border-y border-stone-900/10 bg-white/65 py-4 dark:border-white/10 dark:bg-white/[0.02]"
        >
          <div className="animate-marquee items-center gap-10 text-xs font-medium tracking-wide text-stone-500 dark:text-stone-400">
            {[...MARQUEE_TOKENS, ...MARQUEE_TOKENS].map((token, idx) => (
              <span key={idx} className="inline-flex items-center gap-10 whitespace-nowrap">
                <span>{token}</span>
                <span className="text-[#a47e3b] dark:text-[#7db0ff]">·</span>
              </span>
            ))}
          </div>
        </div>

        {/* Selected Works Monograph Bento */}
        <section id="work" className="mx-auto max-w-6xl px-6 py-24 lg:px-8 lg:py-28">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div className="max-w-xl">
              <p className="text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
                01. Selected Work
              </p>
              <h2 className="mt-2.5 text-4xl font-medium tracking-[-0.02em] text-balance text-stone-950 sm:text-5xl dark:text-stone-50">
                Built from clinical models to{' '}
                <em className="italic text-[#1e3a8a] dark:text-[#7db0ff]">full-stack</em> boards.
              </h2>
            </div>

            <div
              role="group"
              aria-label="Filter projects by category"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-stone-900/8 bg-white/75 p-1 dark:border-white/10 dark:bg-white/[0.04]"
            >
              {(
                [
                  { id: 'all', label: 'All Work' },
                  { id: 'ml', label: 'ML & Analytics' },
                  { id: 'field', label: 'Field Systems' },
                  { id: 'fullstack', label: 'Full-Stack' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProjectFilter(tab.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors duration-150 ${
                    projectFilter === tab.id
                      ? 'bg-white text-stone-950 shadow-sm dark:bg-white/15 dark:text-stone-50'
                      : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-12 grid gap-7 md:grid-cols-12">
            {filteredProjects.map((project, idx) => {
              const spanClass =
                projectFilter !== 'all'
                  ? 'md:col-span-12'
                  : idx === 0
                    ? 'md:col-span-7'
                    : idx === 1
                      ? 'md:col-span-5'
                      : 'md:col-span-12';
              return (
                <article
                  key={project.id}
                  onMouseMove={handleCardSheen}
                  className={`glass-plate sheen-card flex flex-col rounded-2xl transition-all duration-200 hover:-translate-y-0.5 hover:border-[#a47e3b]/50 dark:hover:border-blue-400/45 ${spanClass}`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="group relative z-10 flex h-full w-full flex-col text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-blue-800"
                  >
                    <div className="flex h-[214px] w-full items-center justify-center overflow-hidden border-b border-stone-900/8 bg-[#f4efe4]/50 px-3 py-2 sm:h-[232px] dark:border-white/10 dark:bg-black/25">
                      <ProjectArtwork id={project.id} />
                    </div>

                    <div className="flex flex-1 flex-col justify-between p-6 lg:p-7">
                      <div>
                        <p className="text-xs font-medium text-[#a47e3b] dark:text-[#7db0ff]">
                          {project.index}. {project.categoryLabel} · {project.subtitle}
                        </p>
                        <h3 className="mt-2 text-3xl font-medium tracking-tight text-stone-950 transition-colors group-hover:text-[#1e3a8a] dark:text-stone-50 dark:group-hover:text-[#82b6ff]">
                          {project.title}
                        </h3>
                        <p className="mt-2.5 max-w-2xl text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                          {project.summary}
                        </p>
                      </div>

                      <div
                        className={`mt-6 border-t border-stone-900/10 pt-4 dark:border-white/10 ${
                          idx === 1 && projectFilter === 'all'
                            ? 'flex flex-col items-start gap-2'
                            : 'flex flex-wrap items-center justify-between gap-x-4 gap-y-2'
                        }`}
                      >
                        <p className="text-xs text-stone-500 dark:text-stone-400">
                          {project.stack.join(' · ')}
                        </p>
                        <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap text-xs font-semibold text-[#1e3a8a] dark:text-[#7db0ff]">
                          <span>Inspect Case Study</span>
                          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </span>
                      </div>
                    </div>
                  </button>
                </article>
              );
            })}
          </div>
        </section>

        {/* Signature Live Engineering Sandbox */}
        <SandboxSection activeTab={sandboxTab} onTabChange={setSandboxTab} />

        {/* Serene Engineering Quotes Interlude */}
        <QuotesBand />

        {/* Interactive Question & Small Games */}
        <QuestionGamesSection />

        {/* Technical Capabilities Index */}
        <section
          id="skills"
          className="border-t border-stone-900/10 py-24 lg:py-28 dark:border-white/10"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
              <div className="max-w-xl">
                <p className="text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
                  04. Technical Capabilities
                </p>
                <h2 className="mt-2.5 text-4xl font-medium tracking-[-0.02em] text-balance text-stone-950 sm:text-5xl dark:text-stone-50">
                  Core languages, web stacks, and{' '}
                  <em className="italic text-[#1e3a8a] dark:text-[#7db0ff]">fundamentals.</em>
                </h2>
              </div>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                Select any row to view matching projects.
              </p>
            </div>

            <div className="mt-12 divide-y divide-stone-900/10 border-t border-b border-stone-900/10 dark:divide-white/10 dark:border-white/10">
              {SKILL_GROUPS.map((group) => {
                const isActive = activeSkillId === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setActiveSkillId(isActive ? null : group.id)}
                    aria-expanded={isActive}
                    className={`flex w-full flex-col gap-3 py-6 text-left transition-colors md:flex-row md:items-baseline md:justify-between ${
                      isActive
                        ? 'text-[#1e3a8a] dark:text-[#7db0ff]'
                        : 'hover:text-[#1e3a8a] dark:hover:text-[#82b6ff]'
                    }`}
                  >
                    <span className="w-52 shrink-0 font-display text-2xl font-medium text-stone-950 dark:text-stone-100">
                      {group.label}
                    </span>
                    <span className="flex-1 text-[15px] leading-relaxed text-stone-700 dark:text-stone-300">
                      {group.items.join(' · ')}
                    </span>
                    <span className="shrink-0 font-mono text-xs text-stone-500 tabular-nums dark:text-stone-400">
                      {group.relatedProjects.length} project{group.relatedProjects.length === 1 ? '' : 's'}
                    </span>
                  </button>
                );
              })}
            </div>

            {activeSkillId && (
              <div className="mt-6 flex flex-wrap items-center gap-4 text-sm">
                <span className="text-stone-500 dark:text-stone-400">Applied in:</span>
                {PROJECTS.filter((p) => highlightedProjectIds.has(p.id)).map((project) => (
                  <button
                    key={project.id}
                    type="button"
                    onClick={() => setSelectedProject(project)}
                    className="inline-flex items-center gap-1 font-medium text-[#1e3a8a] underline underline-offset-4 hover:text-[#1e40af] dark:text-[#7db0ff] dark:hover:text-[#a8cbff]"
                  >
                    <span>{project.title}</span>
                    <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Education, Certifications & Daily Practice */}
        <section
          id="background"
          className="border-t border-stone-900/10 py-24 lg:py-28 dark:border-white/10"
        >
          <div className="mx-auto max-w-6xl px-6 lg:px-8">
            <p className="text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
              05. Background &amp; Credentials
            </p>
            <h2 className="mt-2.5 text-4xl font-medium tracking-[-0.02em] text-balance text-stone-950 sm:text-5xl dark:text-stone-50">
              Education, certifications, and{' '}
              <em className="italic text-[#1e3a8a] dark:text-[#7db0ff]">daily practice.</em>
            </h2>

            <div className="mt-14 grid gap-14 lg:grid-cols-12">
              <div className="lg:col-span-6">
                <h3 className="font-sans text-xs font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400">
                  Education
                </h3>
                <div className="mt-4 divide-y divide-stone-900/10 border-t border-b border-stone-900/10 dark:divide-white/10 dark:border-white/10">
                  {EDUCATION.map((entry) => (
                    <div key={entry.degree} className="py-6">
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <p className="font-mono text-xs text-stone-500 tabular-nums dark:text-stone-400">
                          {entry.period}
                        </p>
                        <p className="font-mono text-xs font-medium text-[#a47e3b] tabular-nums dark:text-[#7db0ff]">
                          {entry.score}
                        </p>
                      </div>
                      <h4 className="mt-2 font-display text-2xl font-medium text-stone-950 dark:text-stone-50">
                        {entry.degree}
                      </h4>
                      <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                        {entry.institution}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-10 lg:col-span-6">
                <div>
                  <h3 className="font-sans text-xs font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400">
                    Certifications &amp; Workshops
                  </h3>
                  <div className="mt-4 divide-y divide-stone-900/10 border-t border-b border-stone-900/10 dark:divide-white/10 dark:border-white/10">
                    {CERTIFICATIONS.map((cert) => (
                      <div key={cert.title} className="py-6">
                        <p className="text-xs font-medium text-[#a47e3b] dark:text-[#7db0ff]">
                          {cert.issuer}
                        </p>
                        <h4 className="mt-1.5 font-display text-2xl font-medium text-stone-950 dark:text-stone-50">
                          {cert.title}
                        </h4>
                        <p className="mt-1.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                          {cert.detail}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="grid gap-8 sm:grid-cols-2">
                  <div>
                    <h3 className="font-sans text-xs font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400">
                      Problem Solving
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                      {PROFILE.problemSolving}
                    </p>
                  </div>

                  <div>
                    <h3 className="font-sans text-xs font-semibold tracking-wider text-stone-500 uppercase dark:text-stone-400">
                      Languages
                    </h3>
                    <p className="mt-2.5 text-sm leading-relaxed text-stone-600 dark:text-stone-400">
                      {PROFILE.languages.map((l) => `${l.name} (${l.level})`).join(' · ')}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Contact Section */}
        <ContactSection />
      </main>

      {/* Quiet Alabaster/Starlight Footer */}
      <footer className="relative z-10 border-t border-stone-900/10 bg-white/55 py-10 dark:border-white/10 dark:bg-black/25">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 text-xs text-stone-500 sm:flex-row sm:items-center lg:px-8 dark:text-stone-400">
          <p>
            © {new Date().getFullYear()} {PROFILE.fullName} · {PROFILE.location}
          </p>
          <div className="flex flex-wrap items-center gap-6">
            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#1e3a8a] dark:hover:text-[#82b6ff]"
            >
              GitHub
            </a>
            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#1e3a8a] dark:hover:text-[#82b6ff]"
            >
              LinkedIn
            </a>
            <a
              href={RESUME_URL}
              download="Dulla_Sai_Kiran_Resume.pdf"
              className="hover:text-[#1e3a8a] dark:hover:text-[#82b6ff]"
            >
              Download Resume
            </a>
            <a
              href={`mailto:${PROFILE.email}`}
              className="hover:text-[#1e3a8a] dark:hover:text-[#82b6ff]"
            >
              Email
            </a>
          </div>
        </div>
      </footer>

      <ProjectModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
        onOpenSandbox={handleOpenSandbox}
      />
      <ResumeModal open={resumeOpen} onClose={() => setResumeOpen(false)} />
      <CommandPalette
        open={paletteOpen}
        darkMode={darkMode}
        onClose={() => setPaletteOpen(false)}
        onToggleTheme={() => setDarkMode((prev) => !prev)}
        onOpenResume={() => setResumeOpen(true)}
        onSelectProject={(project) => setSelectedProject(project)}
        onOpenSandbox={handleOpenSandbox}
      />
    </div>
  );
}
