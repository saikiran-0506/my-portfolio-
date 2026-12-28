import { useMemo, useState } from 'react';
import { Bookmark, ChevronLeft, ChevronRight, Shuffle } from 'lucide-react';
import {
  DEV_QUOTES,
  filterQuotesByTheme,
  stepQuoteIndex,
  type QuoteTheme,
} from '../lib/quotesAndMiniGames';

const SAVED_QUOTES_KEY = 'sai_kiran_saved_quotes_v1';

function loadSavedQuoteIds(): string[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SAVED_QUOTES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((id): id is string => typeof id === 'string') : [];
  } catch {
    return [];
  }
}

export default function QuotesBand() {
  const [theme, setTheme] = useState<QuoteTheme>('all');
  const [quoteIdx, setQuoteIdx] = useState(0);
  const [savedIds, setSavedIds] = useState<string[]>(() => loadSavedQuoteIds());

  const pool = useMemo(() => filterQuotesByTheme(DEV_QUOTES, theme), [theme]);
  const safeIdx = pool.length > 0 ? quoteIdx % pool.length : 0;
  const activeQuote = pool[safeIdx] ?? DEV_QUOTES[0];
  const isSaved = savedIds.includes(activeQuote.id);

  const handleThemeChange = (next: QuoteTheme) => {
    setTheme(next);
    setQuoteIdx(0);
  };

  const handleStep = (direction: -1 | 1) => {
    setQuoteIdx((prev) => stepQuoteIndex(prev % pool.length, pool.length, direction));
  };

  const handleShuffle = () => {
    if (pool.length <= 1) return;
    let next = Math.floor(Math.random() * pool.length);
    if (next === safeIdx) next = (next + 1) % pool.length;
    setQuoteIdx(next);
  };

  const toggleSave = () => {
    setSavedIds((prev) => {
      const next = prev.includes(activeQuote.id)
        ? prev.filter((id) => id !== activeQuote.id)
        : [...prev, activeQuote.id];
      try {
        window.localStorage.setItem(SAVED_QUOTES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  return (
    <section
      id="quotes"
      aria-label="Engineering quotes"
      className="border-t border-stone-900/10 py-20 lg:py-24 dark:border-blue-300/12"
    >
      <div className="mx-auto max-w-5xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
            Words That Shape the Craft
          </p>

          <div
            role="group"
            aria-label="Quote theme"
            className="flex flex-wrap items-center gap-4 text-xs font-medium"
          >
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'craft', label: 'Craft' },
                { id: 'algorithms', label: 'Algorithms' },
                { id: 'mindset', label: 'Mindset' },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => handleThemeChange(item.id)}
                className={`whitespace-nowrap pb-1 transition-colors ${
                  theme === item.id
                    ? 'border-b border-[#1e3a8a] text-stone-950 dark:border-[#7db0ff] dark:text-blue-50'
                    : 'text-stone-500 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <div className="glass-plate relative mt-7 rounded-2xl px-7 py-10 sm:px-12 sm:py-12">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-4 left-6 select-none font-display text-7xl leading-none text-[#a47e3b]/20 sm:left-9 sm:text-8xl dark:text-[#7db0ff]/18"
          >
            “
          </span>

          <div className="relative z-10 mx-auto max-w-3xl text-center">
            <blockquote className="font-display text-[clamp(1.65rem,3.3vw,2.6rem)] leading-[1.22] font-normal italic text-balance text-stone-950 dark:text-[#f4f7ff]">
              “{activeQuote.text}”
            </blockquote>

            <div className="mt-6">
              <p className="text-sm font-medium text-[#1e3a8a] dark:text-[#82b6ff]">
                — {activeQuote.author}
              </p>
              <p className="mt-0.5 text-xs text-stone-500 dark:text-slate-400">
                {activeQuote.role}
              </p>
            </div>
          </div>

          <div className="relative z-10 mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-stone-900/10 pt-5 dark:border-blue-300/12">
            <span className="font-mono text-xs lining-nums tabular-nums text-stone-500 dark:text-slate-400">
              {String(safeIdx + 1).padStart(2, '0')} / {String(pool.length).padStart(2, '0')}
              {savedIds.length > 0 ? ` · ${savedIds.length} saved` : ''}
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={toggleSave}
                aria-pressed={isSaved}
                aria-label={isSaved ? 'Remove quote from saved' : 'Save quote'}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors ${
                  isSaved
                    ? 'border-[#1e3a8a]/50 bg-[#1e3a8a]/10 text-[#1e3a8a] dark:border-blue-400/50 dark:bg-[#1d4ed8]/25 dark:text-blue-100'
                    : 'border-stone-900/12 bg-white/70 text-stone-700 hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-slate-300 dark:hover:border-blue-400/45'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isSaved ? 'fill-current' : ''}`}
                  aria-hidden="true"
                />
                <span>{isSaved ? 'Saved' : 'Save'}</span>
              </button>

              <button
                type="button"
                onClick={handleShuffle}
                aria-label="Show random quote"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-900/12 bg-white/70 text-stone-700 transition-colors hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-slate-300 dark:hover:border-blue-400/45"
              >
                <Shuffle className="h-3.5 w-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => handleStep(-1)}
                aria-label="Previous quote"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-900/12 bg-white/70 text-stone-700 transition-colors hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-slate-300 dark:hover:border-blue-400/45"
              >
                <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => handleStep(1)}
                aria-label="Next quote"
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-stone-900/12 bg-white/70 text-stone-700 transition-colors hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-slate-300 dark:hover:border-blue-400/45"
              >
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
