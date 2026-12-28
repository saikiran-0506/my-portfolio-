import { useEffect, useRef, useState } from 'react';
import { RotateCcw, Sparkles, Trophy } from 'lucide-react';
import {
  averageReactionMs,
  bitsToDecimal,
  classifyReactionMs,
  createBinaryPuzzle,
  createMemoryDeck,
  isMemoryDeckComplete,
  isMemoryPairMatch,
  toggleBitAt,
  type MemoryCard,
} from '../lib/quotesAndMiniGames';

export type SmallGameTab = 'memory' | 'binary' | 'reflex';

interface MiniBestScores {
  memoryMoves: number; // 0 means not set yet (lower is better)
  binaryStreak: number;
  reflexMs: number; // 0 means not set yet (lower is better)
}

const MINI_BEST_KEY = 'sai_kiran_mini_games_best_v1';

function loadMiniBest(): MiniBestScores {
  if (typeof window === 'undefined') {
    return { memoryMoves: 0, binaryStreak: 0, reflexMs: 0 };
  }
  try {
    const raw = window.localStorage.getItem(MINI_BEST_KEY);
    if (!raw) return { memoryMoves: 0, binaryStreak: 0, reflexMs: 0 };
    const parsed = JSON.parse(raw) as Partial<MiniBestScores>;
    return {
      memoryMoves: typeof parsed.memoryMoves === 'number' ? parsed.memoryMoves : 0,
      binaryStreak: typeof parsed.binaryStreak === 'number' ? parsed.binaryStreak : 0,
      reflexMs: typeof parsed.reflexMs === 'number' ? parsed.reflexMs : 0,
    };
  } catch {
    return { memoryMoves: 0, binaryStreak: 0, reflexMs: 0 };
  }
}

interface SmallGamesPanelProps {
  activeMini: SmallGameTab;
}

export default function SmallGamesPanel({ activeMini }: SmallGamesPanelProps) {
  const [best, setBest] = useState<MiniBestScores>(() => loadMiniBest());

  const persistBest = (patch: Partial<MiniBestScores>) => {
    setBest((prev) => {
      const next = { ...prev, ...patch };
      try {
        window.localStorage.setItem(MINI_BEST_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  };

  // --- Small Game 1: Memory Match ---
  const [deck, setDeck] = useState<MemoryCard[]>(() => createMemoryDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const flipTimeoutRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (flipTimeoutRef.current !== null) window.clearTimeout(flipTimeoutRef.current);
    };
  }, []);

  const matchedPairs = deck.filter((c) => c.matched).length / 2;
  const memoryComplete = isMemoryDeckComplete(deck);

  const resetMemory = () => {
    if (flipTimeoutRef.current !== null) window.clearTimeout(flipTimeoutRef.current);
    setDeck(createMemoryDeck());
    setFlipped([]);
    setMoves(0);
    setLocked(false);
  };

  const handleCardFlip = (idx: number) => {
    if (locked || memoryComplete || flipped.includes(idx) || deck[idx]?.matched) return;
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const [firstIdx, secondIdx] = nextFlipped;
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (isMemoryPairMatch(deck, firstIdx, secondIdx)) {
        const updatedDeck = deck.map((card, i) =>
          i === firstIdx || i === secondIdx ? { ...card, matched: true } : card
        );
        setDeck(updatedDeck);
        setFlipped([]);
        if (
          isMemoryDeckComplete(updatedDeck) &&
          (best.memoryMoves === 0 || nextMoves < best.memoryMoves)
        ) {
          persistBest({ memoryMoves: nextMoves });
        }
      } else {
        setLocked(true);
        flipTimeoutRef.current = window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 650);
      }
    }
  };

  // --- Small Game 2: Binary Bits ---
  const [binaryPuzzle, setBinaryPuzzle] = useState(() => createBinaryPuzzle(0));
  const [bits, setBits] = useState<number[]>(() => Array(4).fill(0));
  const [binaryStreak, setBinaryStreak] = useState(0);
  const [binaryFeedback, setBinaryFeedback] = useState<string | null>(null);
  const currentDecimal = bitsToDecimal(bits);
  const binarySolved = currentDecimal === binaryPuzzle.target;

  const advanceBinary = (nextStreak: number) => {
    const next = createBinaryPuzzle(nextStreak);
    setBinaryPuzzle(next);
    setBits(Array(next.bitCount).fill(0));
  };

  const handleToggleBit = (idx: number) => {
    const nextBits = toggleBitAt(bits, idx);
    setBits(nextBits);
    const val = bitsToDecimal(nextBits);
    if (val === binaryPuzzle.target) {
      const nextStreak = binaryStreak + 1;
      setBinaryStreak(nextStreak);
      setBinaryFeedback(`Exact match: ${binaryPuzzle.target} in binary.`);
      if (nextStreak > best.binaryStreak) {
        persistBest({ binaryStreak: nextStreak });
      }
    } else {
      setBinaryFeedback(null);
    }
  };

  const resetBinary = () => {
    setBinaryStreak(0);
    setBinaryFeedback(null);
    advanceBinary(0);
  };

  // --- Small Game 3: Starlight Reflex ---
  const [reflexPhase, setReflexPhase] = useState<'idle' | 'waiting' | 'ready' | 'early' | 'result'>(
    'idle'
  );
  const [lastMs, setLastMs] = useState<number | null>(null);
  const [samples, setSamples] = useState<number[]>([]);
  const reflexTimerRef = useRef<number | null>(null);
  const reflexStartRef = useRef<number>(0);

  useEffect(() => {
    return () => {
      if (reflexTimerRef.current !== null) window.clearTimeout(reflexTimerRef.current);
    };
  }, []);

  const startReflex = () => {
    if (reflexTimerRef.current !== null) window.clearTimeout(reflexTimerRef.current);
    setReflexPhase('waiting');
    const delayMs = 1400 + Math.floor(Math.random() * 2000);
    reflexTimerRef.current = window.setTimeout(() => {
      reflexStartRef.current = performance.now();
      setReflexPhase('ready');
    }, delayMs);
  };

  const handleReflexClick = () => {
    if (reflexPhase === 'idle' || reflexPhase === 'early' || reflexPhase === 'result') {
      startReflex();
      return;
    }
    if (reflexPhase === 'waiting') {
      if (reflexTimerRef.current !== null) window.clearTimeout(reflexTimerRef.current);
      setReflexPhase('early');
      return;
    }
    if (reflexPhase === 'ready') {
      const elapsed = Math.max(1, Math.round(performance.now() - reflexStartRef.current));
      setLastMs(elapsed);
      setSamples((prev) => [...prev.slice(-4), elapsed]);
      setReflexPhase('result');
      if (best.reflexMs === 0 || elapsed < best.reflexMs) {
        persistBest({ reflexMs: elapsed });
      }
    }
  };

  const avgMs = averageReactionMs(samples);

  // ---------------- RENDER ----------------
  if (activeMini === 'memory') {
    return (
      <div data-testid="game-memory">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-900/10 pb-5 dark:border-blue-300/12">
          <div>
            <h3 className="text-2xl font-medium text-stone-950 dark:text-[#f4f7ff]">
              CS concept memory match
            </h3>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Flip tiles and pair all six engineering symbols in the fewest moves.
            </p>
          </div>

          <div className="flex items-center gap-6 text-right">
            <div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Pairs</p>
              <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-950 dark:text-blue-50">
                {matchedPairs}/6
              </p>
            </div>
            <div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Moves</p>
              <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-[#1e3a8a] dark:text-[#7db0ff]">
                {moves}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Best</p>
              <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-700 dark:text-slate-200">
                {best.memoryMoves > 0 ? `${best.memoryMoves}` : '—'}
              </p>
            </div>
          </div>
        </div>

        {memoryComplete ? (
          <div className="py-10 text-center">
            <Trophy
              className="mx-auto h-9 w-9 text-[#a47e3b] dark:text-[#7db0ff]"
              aria-hidden="true"
            />
            <h3 className="mt-3 text-4xl font-medium text-stone-950 dark:text-[#f4f7ff]">
              All pairs matched in {moves} moves
            </h3>
            <p className="mt-2 text-sm text-stone-600 dark:text-slate-300">
              {best.memoryMoves > 0 ? `Personal best: ${best.memoryMoves} moves.` : 'Clean sweep.'}
            </p>
            <button
              type="button"
              onClick={resetMemory}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
            >
              <RotateCcw className="h-4 w-4" aria-hidden="true" />
              <span>Shuffle &amp; Replay</span>
            </button>
          </div>
        ) : (
          <div className="mt-6">
            <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
              {deck.map((card, idx) => {
                const isFaceUp = card.matched || flipped.includes(idx);
                return (
                  <button
                    key={card.uid}
                    type="button"
                    disabled={card.matched}
                    onClick={() => handleCardFlip(idx)}
                    aria-label={isFaceUp ? `${card.label} — ${card.hint}` : `Hidden tile ${idx + 1}`}
                    className={`flex h-20 flex-col items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:h-24 ${
                      card.matched
                        ? 'border-emerald-600/50 bg-emerald-500/12 text-emerald-950 dark:border-emerald-400/50 dark:bg-emerald-500/15 dark:text-emerald-100'
                        : isFaceUp
                          ? 'border-[#1e3a8a] bg-white text-stone-950 shadow-sm dark:border-blue-400/60 dark:bg-[#102658] dark:text-blue-50'
                          : 'border-stone-900/12 bg-white/60 text-stone-400 hover:border-[#1e3a8a]/50 hover:bg-white/90 dark:border-blue-300/15 dark:bg-[#060f23]/80 dark:text-blue-300/35 dark:hover:border-blue-400/45 dark:hover:bg-[#0b1c40]/90'
                    }`}
                  >
                    {isFaceUp ? (
                      <>
                        <span className="font-mono text-base font-semibold tracking-tight sm:text-lg">
                          {card.label}
                        </span>
                        <span className="mt-0.5 text-[11px] opacity-75">{card.hint}</span>
                      </>
                    ) : (
                      <Sparkles className="h-4 w-4" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={resetMemory}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-600 transition-colors hover:text-[#1e3a8a] dark:text-slate-400 dark:hover:text-[#7db0ff]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Reset Deck</span>
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (activeMini === 'binary') {
    return (
      <div data-testid="game-binary">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-900/10 pb-5 dark:border-blue-300/12">
          <div>
            <h3 className="text-2xl font-medium text-stone-950 dark:text-[#f4f7ff]">
              Binary bit builder
            </h3>
            <p className="text-sm text-stone-600 dark:text-slate-400">
              Toggle bits on or off to match the target decimal number.
            </p>
          </div>

          <div className="flex items-center gap-6 text-right">
            <div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Current</p>
              <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-950 dark:text-blue-50">
                {currentDecimal}
              </p>
            </div>
            <div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Streak</p>
              <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-[#1e3a8a] dark:text-[#7db0ff]">
                {binaryStreak}×
              </p>
            </div>
            <div>
              <p className="text-[11px] text-stone-500 dark:text-slate-400">Best</p>
              <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-700 dark:text-slate-200">
                {best.binaryStreak}×
              </p>
            </div>
          </div>
        </div>

        <div className="py-8 text-center">
          <p className="text-xs font-medium text-[#a47e3b] dark:text-[#7db0ff]">
            Target Decimal ({binaryPuzzle.bitCount}-bit)
          </p>
          <p className="mt-1 font-display text-6xl leading-none font-medium lining-nums tabular-nums text-stone-950 dark:text-[#f4f7ff]">
            {binaryPuzzle.target}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {bits.map((bit, idx) => {
              const weight = Math.pow(2, bits.length - 1 - idx);
              return (
                <button
                  key={`${binaryPuzzle.bitCount}-${idx}`}
                  type="button"
                  aria-pressed={bit === 1}
                  aria-label={`Bit ${weight}, currently ${bit}`}
                  onClick={() => handleToggleBit(idx)}
                  disabled={binarySolved}
                  className={`flex h-20 w-16 flex-col items-center justify-center rounded-xl border transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 sm:h-24 sm:w-20 ${
                    bit === 1
                      ? 'border-[#1e3a8a] bg-[#1e3a8a] text-white shadow-sm dark:border-blue-400 dark:bg-[#1d4ed8] dark:shadow-[0_0_24px_-6px_rgba(96,165,250,0.65)]'
                      : 'border-stone-900/12 bg-white/75 text-stone-700 hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#08132b]/75 dark:text-slate-300 dark:hover:border-blue-400/50'
                  }`}
                >
                  <span className="font-mono text-2xl font-semibold lining-nums tabular-nums">
                    {bit}
                  </span>
                  <span
                    className={`mt-1 font-mono text-[11px] lining-nums tabular-nums ${
                      bit === 1 ? 'text-blue-100' : 'text-stone-400 dark:text-slate-500'
                    }`}
                  >
                    {weight}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="mt-7 min-h-[2.75rem]">
            {binarySolved ? (
              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-300">
                  {binaryFeedback}
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setBinaryFeedback(null);
                    advanceBinary(binaryStreak);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                >
                  Next Number
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={resetBinary}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-500 transition-colors hover:text-[#1e3a8a] dark:text-slate-400 dark:hover:text-[#7db0ff]"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                <span>New Target</span>
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="game-reflex">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-900/10 pb-5 dark:border-blue-300/12">
        <div>
          <h3 className="text-2xl font-medium text-stone-950 dark:text-[#f4f7ff]">
            Starlight reflex
          </h3>
          <p className="text-sm text-stone-600 dark:text-slate-400">
            Wait for the deep blue horizon to bloom into bright light, then click immediately.
          </p>
        </div>

        <div className="flex items-center gap-6 text-right">
          <div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">Last</p>
            <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-950 dark:text-blue-50">
              {lastMs !== null ? `${lastMs}ms` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">Avg</p>
            <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-[#1e3a8a] dark:text-[#7db0ff]">
              {avgMs > 0 ? `${avgMs}ms` : '—'}
            </p>
          </div>
          <div>
            <p className="text-[11px] text-stone-500 dark:text-slate-400">Best</p>
            <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-700 dark:text-slate-200">
              {best.reflexMs > 0 ? `${best.reflexMs}ms` : '—'}
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6">
        <button
          type="button"
          onClick={handleReflexClick}
          className={`flex h-52 w-full flex-col items-center justify-center rounded-2xl border px-6 text-center transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${
            reflexPhase === 'ready'
              ? 'border-blue-300 bg-[#2563eb] text-white shadow-[0_0_60px_-10px_rgba(96,165,250,0.9)]'
              : reflexPhase === 'early'
                ? 'border-rose-500/50 bg-rose-500/12 text-rose-900 dark:text-rose-200'
                : reflexPhase === 'waiting'
                  ? 'border-[#1e3a8a]/50 bg-[#071533] text-blue-100'
                  : 'border-stone-900/12 bg-white/75 text-stone-900 hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#050d22]/85 dark:text-blue-50 dark:hover:border-blue-400/50'
          }`}
        >
          {reflexPhase === 'idle' && (
            <>
              <span className="font-display text-4xl font-medium">Begin Reflex Test</span>
              <span className="mt-2 text-sm opacity-75">Click anywhere inside this panel to start</span>
            </>
          )}
          {reflexPhase === 'waiting' && (
            <>
              <span className="font-display text-4xl font-medium italic">Wait for the light…</span>
              <span className="mt-2 text-xs text-blue-200/75">Hold steady until the panel brightens</span>
            </>
          )}
          {reflexPhase === 'ready' && (
            <>
              <span className="font-display text-5xl font-semibold">Click now</span>
              <span className="mt-2 text-sm text-blue-50">Measure your response time</span>
            </>
          )}
          {reflexPhase === 'early' && (
            <>
              <span className="font-display text-4xl font-medium">Too soon</span>
              <span className="mt-2 text-sm opacity-80">Click to try again</span>
            </>
          )}
          {reflexPhase === 'result' && lastMs !== null && (
            <>
              <span className="font-display text-5xl font-medium lining-nums tabular-nums">
                {lastMs} ms
              </span>
              <span className="mt-2 text-sm font-medium text-[#1e3a8a] dark:text-[#7db0ff]">
                {classifyReactionMs(lastMs)} · Click to go again
              </span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
