import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  FileText,
  Gamepad2,
  Moon,
  Quote,
  Search,
  Sparkles,
  Sun,
  X,
} from 'lucide-react';
import { PROJECTS, type ProjectItem } from '../data/profile';
import type { SandboxTab } from './SandboxSection';

export interface CommandItem {
  id: string;
  group: 'Navigate' | 'Projects' | 'Actions';
  label: string;
  hint: string;
  icon: 'nav' | 'project' | 'resume' | 'theme' | 'game' | 'quote';
  run: () => void;
}

interface CommandPaletteProps {
  open: boolean;
  darkMode: boolean;
  onClose: () => void;
  onToggleTheme: () => void;
  onOpenResume: () => void;
  onSelectProject: (project: ProjectItem) => void;
  onOpenSandbox: (tab: SandboxTab) => void;
}

export default function CommandPalette({
  open,
  darkMode,
  onClose,
  onToggleTheme,
  onOpenResume,
  onSelectProject,
  onOpenSandbox,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIdx, setActiveIdx] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const jumpTo = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  const items = useMemo<CommandItem[]>(
    () => [
      {
        id: 'nav-work',
        group: 'Navigate',
        label: 'Selected Work',
        hint: '01',
        icon: 'nav',
        run: () => jumpTo('work'),
      },
      {
        id: 'nav-sandbox',
        group: 'Navigate',
        label: 'Engineering Sandbox',
        hint: '02',
        icon: 'nav',
        run: () => onOpenSandbox('recovery'),
      },
      {
        id: 'nav-quotes',
        group: 'Navigate',
        label: 'Engineering Quotes',
        hint: 'Interlude',
        icon: 'quote',
        run: () => jumpTo('quotes'),
      },
      {
        id: 'nav-games',
        group: 'Navigate',
        label: 'Question & Logic Games',
        hint: '03',
        icon: 'game',
        run: () => jumpTo('games'),
      },
      {
        id: 'nav-skills',
        group: 'Navigate',
        label: 'Technical Capabilities',
        hint: '04',
        icon: 'nav',
        run: () => jumpTo('skills'),
      },
      {
        id: 'nav-background',
        group: 'Navigate',
        label: 'Background & Credentials',
        hint: '05',
        icon: 'nav',
        run: () => jumpTo('background'),
      },
      {
        id: 'nav-contact',
        group: 'Navigate',
        label: 'Get in Touch',
        hint: '06',
        icon: 'nav',
        run: () => jumpTo('contact'),
      },
      ...PROJECTS.map((project) => ({
        id: `proj-${project.id}`,
        group: 'Projects' as const,
        label: project.title,
        hint: project.categoryLabel,
        icon: 'project' as const,
        run: () => onSelectProject(project),
      })),
      {
        id: 'act-resume',
        group: 'Actions',
        label: 'Open ATS-Friendly Resume',
        hint: 'PDF / Text',
        icon: 'resume',
        run: onOpenResume,
      },
      {
        id: 'act-theme',
        group: 'Actions',
        label: darkMode ? 'Switch to Alabaster Edition' : 'Switch to Midnight Edition',
        hint: 'Theme',
        icon: 'theme',
        run: onToggleTheme,
      },
    ],
    [darkMode, onOpenResume, onOpenSandbox, onSelectProject, onToggleTheme]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter(
      (item) =>
        item.label.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        item.hint.toLowerCase().includes(q)
    );
  }, [items, query]);

  useEffect(() => {
    if (!open) return;
    setQuery('');
    setActiveIdx(0);
    const id = window.setTimeout(() => inputRef.current?.focus(), 20);
    return () => window.clearTimeout(id);
  }, [open]);

  useEffect(() => {
    setActiveIdx(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i + 1) % filtered.length : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActiveIdx((i) => (filtered.length ? (i - 1 + filtered.length) % filtered.length : 0));
      } else if (e.key === 'Enter' && filtered[activeIdx]) {
        e.preventDefault();
        filtered[activeIdx].run();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, filtered, activeIdx, onClose]);

  if (!open) return null;

  const renderIcon = (kind: CommandItem['icon']) => {
    if (kind === 'resume') return <FileText className="h-4 w-4" aria-hidden="true" />;
    if (kind === 'game') return <Gamepad2 className="h-4 w-4" aria-hidden="true" />;
    if (kind === 'quote') return <Quote className="h-4 w-4" aria-hidden="true" />;
    if (kind === 'theme') {
      return darkMode ? (
        <Sun className="h-4 w-4" aria-hidden="true" />
      ) : (
        <Moon className="h-4 w-4" aria-hidden="true" />
      );
    }
    if (kind === 'project') return <Sparkles className="h-4 w-4" aria-hidden="true" />;
    return <ArrowRight className="h-4 w-4" aria-hidden="true" />;
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Quick command palette"
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-start justify-center bg-stone-950/70 px-4 pt-[12vh] backdrop-blur-xs"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl overflow-hidden rounded-2xl border border-stone-900/12 bg-[#faf8f4] shadow-2xl dark:border-blue-300/20 dark:bg-[#050c1f]"
      >
        <div className="flex items-center gap-3 border-b border-stone-900/10 px-4 py-3.5 dark:border-blue-300/14">
          <Search className="h-4 w-4 shrink-0 text-stone-400 dark:text-[#7db0ff]" aria-hidden="true" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to work, games, quotes, projects, or resume…"
            aria-label="Search commands"
            className="w-full bg-transparent text-sm text-stone-950 placeholder:text-stone-400 focus:outline-none dark:text-blue-50 dark:placeholder:text-slate-400"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close command palette"
            className="rounded-md p-1 text-stone-500 hover:bg-stone-900/5 hover:text-stone-950 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-blue-50"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <ul className="max-h-[340px] overflow-y-auto p-2" role="listbox" aria-label="Quick actions">
          {filtered.length === 0 ? (
            <li className="px-3 py-8 text-center text-sm text-stone-500 dark:text-slate-400">
              No matching commands.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const isActive = idx === activeIdx;
              return (
                <li key={item.id} role="option" aria-selected={isActive}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIdx(idx)}
                    onClick={() => {
                      item.run();
                      onClose();
                    }}
                    className={`flex w-full items-center justify-between gap-3 rounded-xl px-3.5 py-2.5 text-left text-sm transition-colors ${
                      isActive
                        ? 'bg-[#1e3a8a]/10 text-[#1e3a8a] dark:bg-[#1d4ed8]/30 dark:text-blue-50'
                        : 'text-stone-700 hover:bg-stone-900/[0.04] dark:text-slate-300'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <span className="opacity-75">{renderIcon(item.icon)}</span>
                      <span className="font-medium">{item.label}</span>
                    </span>
                    <span className="font-mono text-[11px] text-stone-400 dark:text-slate-400">
                      {item.hint}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>

        <div className="flex items-center justify-between border-t border-stone-900/10 px-4 py-2 text-[11px] text-stone-500 dark:border-blue-300/12 dark:text-slate-400">
          <span>Use ↑ ↓ arrows to navigate · Enter to open</span>
          <span className="font-mono">Esc</span>
        </div>
      </div>
    </div>
  );
}
