import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Play,
  RotateCcw,
  Trophy,
  XCircle,
} from 'lucide-react';
import {
  BLITZ_STATEMENTS,
  OUTPUT_CHALLENGES,
  QUIZ_QUESTIONS,
  computeAccuracyPercent,
  evaluateBlitzAnswer,
  evaluateChoiceAnswer,
  filterQuizQuestions,
  type QuizTopic,
} from '../lib/gamesLogic';
import SmallGamesPanel, { type SmallGameTab } from './SmallGamesPanel';

type GameTab = 'quiz' | 'output' | 'blitz' | SmallGameTab;

interface BestScores {
  quiz: number;
  output: number;
  blitz: number;
}

const BEST_SCORES_KEY = 'sai_kiran_games_best_v1';
const BLITZ_DURATION_SECONDS = 30;
const LETTERS = ['A', 'B', 'C', 'D'] as const;

function loadBestScores(): BestScores {
  if (typeof window === 'undefined') return { quiz: 0, output: 0, blitz: 0 };
  try {
    const raw = window.localStorage.getItem(BEST_SCORES_KEY);
    if (!raw) return { quiz: 0, output: 0, blitz: 0 };
    const parsed = JSON.parse(raw) as Partial<BestScores>;
    return {
      quiz: typeof parsed.quiz === 'number' ? parsed.quiz : 0,
      output: typeof parsed.output === 'number' ? parsed.output : 0,
      blitz: typeof parsed.blitz === 'number' ? parsed.blitz : 0,
    };
  } catch {
    return { quiz: 0, output: 0, blitz: 0 };
  }
}

export default function QuestionGamesSection() {
  const [activeTab, setActiveTab] = useState<GameTab>('quiz');
  const [bestScores, setBestScores] = useState<BestScores>(() => loadBestScores());

  const saveBest = useCallback((game: 'quiz' | 'output' | 'blitz', score: number) => {
    setBestScores((prev) => {
      if (score <= prev[game]) return prev;
      const next = { ...prev, [game]: score };
      try {
        window.localStorage.setItem(BEST_SCORES_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  // --- Game 1: CS & Dev Quiz ---
  const [quizTopic, setQuizTopic] = useState<QuizTopic>('all');
  const quizPool = useMemo(
    () => filterQuizQuestions(QUIZ_QUESTIONS, quizTopic),
    [quizTopic]
  );
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizSelected, setQuizSelected] = useState<number | null>(null);
  const [quizScore, setQuizScore] = useState(0);
  const [quizCorrect, setQuizCorrect] = useState(0);
  const [quizStreak, setQuizStreak] = useState(0);
  const [quizBestStreak, setQuizBestStreak] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  const resetQuiz = useCallback((nextTopic?: QuizTopic) => {
    if (nextTopic) setQuizTopic(nextTopic);
    setQuizIdx(0);
    setQuizSelected(null);
    setQuizScore(0);
    setQuizCorrect(0);
    setQuizStreak(0);
    setQuizBestStreak(0);
    setQuizDone(false);
  }, []);

  const currentQuiz = quizPool[quizIdx];

  const handleQuizAnswer = (optionIdx: number) => {
    if (!currentQuiz || quizSelected !== null || quizDone) return;
    const res = evaluateChoiceAnswer({
      selectedIndex: optionIdx,
      correctIndex: currentQuiz.correctIndex,
      currentScore: quizScore,
      currentStreak: quizStreak,
      currentBestStreak: quizBestStreak,
      basePoints: 100,
    });
    setQuizSelected(optionIdx);
    setQuizScore(res.score);
    setQuizStreak(res.streak);
    setQuizBestStreak(res.bestStreak);
    if (res.isCorrect) setQuizCorrect((c) => c + 1);
    saveBest('quiz', res.score);
  };

  const handleQuizNext = () => {
    if (quizIdx + 1 >= quizPool.length) {
      setQuizDone(true);
    } else {
      setQuizIdx((i) => i + 1);
      setQuizSelected(null);
    }
  };

  // --- Game 2: Code Output Predictor ---
  const [outIdx, setOutIdx] = useState(0);
  const [outSelected, setOutSelected] = useState<number | null>(null);
  const [outScore, setOutScore] = useState(0);
  const [outCorrect, setOutCorrect] = useState(0);
  const [outStreak, setOutStreak] = useState(0);
  const [outBestStreak, setOutBestStreak] = useState(0);
  const [outDone, setOutDone] = useState(false);

  const currentOutput = OUTPUT_CHALLENGES[outIdx];

  const resetOutput = () => {
    setOutIdx(0);
    setOutSelected(null);
    setOutScore(0);
    setOutCorrect(0);
    setOutStreak(0);
    setOutBestStreak(0);
    setOutDone(false);
  };

  const handleOutputAnswer = (optionIdx: number) => {
    if (!currentOutput || outSelected !== null || outDone) return;
    const res = evaluateChoiceAnswer({
      selectedIndex: optionIdx,
      correctIndex: currentOutput.correctIndex,
      currentScore: outScore,
      currentStreak: outStreak,
      currentBestStreak: outBestStreak,
      basePoints: 120,
    });
    setOutSelected(optionIdx);
    setOutScore(res.score);
    setOutStreak(res.streak);
    setOutBestStreak(res.bestStreak);
    if (res.isCorrect) setOutCorrect((c) => c + 1);
    saveBest('output', res.score);
  };

  const handleOutputNext = () => {
    if (outIdx + 1 >= OUTPUT_CHALLENGES.length) {
      setOutDone(true);
    } else {
      setOutIdx((i) => i + 1);
      setOutSelected(null);
    }
  };

  // --- Game 3: True / False Blitz ---
  const [blitzPhase, setBlitzPhase] = useState<'idle' | 'playing' | 'done'>('idle');
  const [blitzTimeLeft, setBlitzTimeLeft] = useState(BLITZ_DURATION_SECONDS);
  const [blitzIdx, setBlitzIdx] = useState(0);
  const [blitzScore, setBlitzScore] = useState(0);
  const [blitzStreak, setBlitzStreak] = useState(0);
  const [blitzBestStreak, setBlitzBestStreak] = useState(0);
  const [blitzCorrect, setBlitzCorrect] = useState(0);
  const [blitzAnswered, setBlitzAnswered] = useState(0);
  const [blitzFeedback, setBlitzFeedback] = useState<{
    isCorrect: boolean;
    note: string;
  } | null>(null);

  const currentBlitz = BLITZ_STATEMENTS[blitzIdx % BLITZ_STATEMENTS.length];

  useEffect(() => {
    if (blitzPhase !== 'playing' || activeTab !== 'blitz') return;
    const timer = window.setInterval(() => {
      setBlitzTimeLeft((prev) => {
        if (prev <= 1) {
          setBlitzPhase('done');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [blitzPhase, activeTab]);

  const startBlitz = () => {
    setBlitzPhase('playing');
    setBlitzTimeLeft(BLITZ_DURATION_SECONDS);
    setBlitzIdx(0);
    setBlitzScore(0);
    setBlitzStreak(0);
    setBlitzBestStreak(0);
    setBlitzCorrect(0);
    setBlitzAnswered(0);
    setBlitzFeedback(null);
  };

  const handleBlitzAnswer = (guess: boolean) => {
    if (blitzPhase !== 'playing') return;
    const res = evaluateBlitzAnswer({
      guess,
      actual: currentBlitz.answer,
      currentScore: blitzScore,
      currentStreak: blitzStreak,
      currentBestStreak: blitzBestStreak,
    });
    setBlitzScore(res.score);
    setBlitzStreak(res.streak);
    setBlitzBestStreak(res.bestStreak);
    setBlitzAnswered((a) => a + 1);
    if (res.isCorrect) setBlitzCorrect((c) => c + 1);
    setBlitzFeedback({
      isCorrect: res.isCorrect,
      note: res.isCorrect
        ? `Previous (+${res.pointsDelta} pts): ${currentBlitz.explanation}`
        : `Previous (missed): ${currentBlitz.explanation}`,
    });
    saveBest('blitz', res.score);
    setBlitzIdx((i) => i + 1);
  };

  return (
    <section
      id="games"
      className="border-t border-stone-900/10 py-24 lg:py-28 dark:border-blue-300/12"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6">
          <div className="max-w-2xl">
            <p className="text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
              03. Questions &amp; Small Games
            </p>
            <h2 className="mt-2.5 text-4xl font-medium tracking-[-0.02em] text-balance text-stone-950 sm:text-5xl dark:text-[#f4f7ff]">
              Play the <em className="italic text-[#1e3a8a] dark:text-[#7db0ff]">question</em> &amp;
              logic games.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-slate-300/90">
              Switch between three quick CS question challenges and three lightweight mini-games.
              Your personal bests save automatically in this browser.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Games"
            className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between"
          >
            <div
              role="presentation"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-stone-900/8 bg-white/75 p-1 dark:border-blue-300/15 dark:bg-[#081228]/80"
            >
              {(
                [
                  { id: 'quiz', label: 'CS & Dev Quiz' },
                  { id: 'output', label: 'Code Output' },
                  { id: 'blitz', label: 'True / False Blitz' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-white text-stone-950 shadow-sm dark:bg-[#1d4ed8]/45 dark:text-blue-50 dark:ring-1 dark:ring-blue-400/35'
                      : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <div
              role="presentation"
              className="flex flex-wrap items-center gap-1 rounded-xl border border-stone-900/8 bg-white/75 p-1 dark:border-blue-300/15 dark:bg-[#081228]/80"
            >
              {(
                [
                  { id: 'memory', label: 'Memory Match' },
                  { id: 'binary', label: 'Binary Bits' },
                  { id: 'reflex', label: 'Starlight Reflex' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-white text-stone-950 shadow-sm dark:bg-[#1d4ed8]/45 dark:text-blue-50 dark:ring-1 dark:ring-blue-400/35'
                      : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="glass-plate mt-8 rounded-2xl p-6 lg:p-8">
          {/* ---------------- GAME 1: CS & DEV QUIZ ---------------- */}
          {activeTab === 'quiz' && (
            <div data-testid="game-quiz">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-900/10 pb-5 dark:border-blue-300/12">
                <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Quiz topic">
                  {(
                    [
                      { id: 'all', label: 'All Topics' },
                      { id: 'dsa', label: 'DSA & Logic' },
                      { id: 'web', label: 'Web & SQL' },
                      { id: 'ml', label: 'Python & ML' },
                    ] as const
                  ).map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => resetQuiz(topic.id)}
                      className={`whitespace-nowrap shrink-0 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
                        quizTopic === topic.id
                          ? 'border-[#1e3a8a] bg-[#1e3a8a] text-white dark:border-blue-400/50 dark:bg-[#1d4ed8] dark:text-white'
                          : 'border-stone-900/12 bg-white/70 text-stone-700 hover:border-[#a47e3b] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-slate-300 dark:hover:border-blue-400/45'
                      }`}
                    >
                      {topic.label}
                    </button>
                  ))}
                </div>

                <div className="flex items-center gap-6 text-right">
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Score</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-950 dark:text-blue-50">
                      {quizScore}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Streak</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-[#1e3a8a] dark:text-[#7db0ff]">
                      {quizStreak}×
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Best</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-700 dark:text-slate-200">
                      {bestScores.quiz}
                    </p>
                  </div>
                </div>
              </div>

              {!quizDone && currentQuiz ? (
                <div className="mt-6">
                  {/* Thin progress bar */}
                  <div className="h-1 w-full overflow-hidden rounded-full bg-stone-900/10 dark:bg-blue-950/80">
                    <div
                      className="h-full bg-[#1e3a8a] transition-all duration-300 dark:bg-[#60a5fa]"
                      style={{
                        width: `${((quizIdx + (quizSelected !== null ? 1 : 0)) / quizPool.length) * 100}%`,
                      }}
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-2 text-xs text-stone-500 dark:text-slate-400">
                    <span className="font-medium text-[#a47e3b] dark:text-[#7db0ff]">
                      {currentQuiz.topicLabel}
                    </span>
                    <span className="font-mono tabular-nums">
                      Question {quizIdx + 1} / {quizPool.length}
                    </span>
                  </div>

                  <h3 className="mt-2.5 max-w-3xl text-2xl leading-snug font-medium text-stone-950 sm:text-3xl dark:text-[#f4f7ff]">
                    {currentQuiz.prompt}
                  </h3>

                  <div className="mt-6 grid gap-3 sm:grid-cols-2">
                    {currentQuiz.options.map((opt, idx) => {
                      const isPicked = quizSelected === idx;
                      const isRight = idx === currentQuiz.correctIndex;
                      let stateClass =
                        'border-stone-900/12 bg-white/75 text-stone-800 hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-slate-100 dark:hover:border-blue-400/60 dark:hover:bg-[#0d1f47]/80';

                      if (quizSelected !== null) {
                        if (isRight) {
                          stateClass =
                            'border-emerald-600/70 bg-emerald-500/10 text-emerald-950 dark:border-emerald-400/60 dark:bg-emerald-500/15 dark:text-emerald-100';
                        } else if (isPicked) {
                          stateClass =
                            'border-rose-600/70 bg-rose-500/10 text-rose-950 dark:border-rose-400/60 dark:bg-rose-500/15 dark:text-rose-100';
                        } else {
                          stateClass =
                            'border-stone-900/8 bg-white/40 text-stone-500 dark:border-blue-300/8 dark:bg-[#050c1d]/40 dark:text-slate-500';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={quizSelected !== null}
                          onClick={() => handleQuizAnswer(idx)}
                          className={`flex items-start gap-3 rounded-xl border p-4 text-left text-sm leading-relaxed transition-all duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${stateClass}`}
                        >
                          <span className="mt-0.5 font-mono text-xs font-medium text-[#a47e3b] dark:text-[#7db0ff]">
                            {LETTERS[idx]}
                          </span>
                          <span className="flex-1">{opt}</span>
                        </button>
                      );
                    })}
                  </div>

                  {quizSelected !== null && (
                    <div className="mt-6 flex flex-col justify-between gap-4 border-t border-stone-900/10 pt-5 sm:flex-row sm:items-center dark:border-blue-300/12">
                      <div className="flex items-start gap-2.5 text-sm leading-relaxed text-stone-700 dark:text-slate-200">
                        {quizSelected === currentQuiz.correctIndex ? (
                          <CheckCircle2
                            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400"
                            aria-hidden="true"
                          />
                        ) : (
                          <XCircle
                            className="mt-0.5 h-4 w-4 shrink-0 text-rose-600 dark:text-rose-400"
                            aria-hidden="true"
                          />
                        )}
                        <p>
                          <strong className="font-semibold">
                            {quizSelected === currentQuiz.correctIndex ? 'Correct.' : 'Not quite.'}
                          </strong>{' '}
                          {currentQuiz.explanation}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={handleQuizNext}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                      >
                        <span>{quizIdx + 1 >= quizPool.length ? 'View Results' : 'Next Question'}</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <div className="py-10 text-center">
                  <Trophy
                    className="mx-auto h-9 w-9 text-[#a47e3b] dark:text-[#7db0ff]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-4xl font-medium text-stone-950 dark:text-[#f4f7ff]">
                    Round complete — {quizScore} points
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 dark:text-slate-300">
                    {quizCorrect} / {quizPool.length} correct ·{' '}
                    {computeAccuracyPercent(quizCorrect, quizPool.length)}% accuracy · Best streak{' '}
                    {quizBestStreak}×
                  </p>
                  <button
                    type="button"
                    onClick={() => resetQuiz()}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Play Again</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---------------- GAME 2: CODE OUTPUT PREDICTOR ---------------- */}
          {activeTab === 'output' && (
            <div data-testid="game-output">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-900/10 pb-5 dark:border-blue-300/12">
                <div>
                  <h3 className="text-2xl font-medium text-stone-950 dark:text-[#f4f7ff]">
                    Trace the snippet
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-slate-400">
                    Predict exact output across Python, JavaScript, and SQL.
                  </p>
                </div>

                <div className="flex items-center gap-6 text-right">
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Score</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-950 dark:text-blue-50">
                      {outScore}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Streak</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-[#1e3a8a] dark:text-[#7db0ff]">
                      {outStreak}×
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Best</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-700 dark:text-slate-200">
                      {bestScores.output}
                    </p>
                  </div>
                </div>
              </div>

              {!outDone && currentOutput ? (
                <div className="mt-6 grid gap-6 lg:grid-cols-12 lg:items-start">
                  <div className="lg:col-span-6">
                    <div className="overflow-hidden rounded-xl border border-stone-900/12 bg-[#0b1224] text-blue-50 dark:border-blue-300/20 dark:bg-[#020612]">
                      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2.5 text-xs text-blue-200/80">
                        <span className="font-medium">{currentOutput.title}</span>
                        <span className="font-mono text-[#8eb8ff]">{currentOutput.language}</span>
                      </div>
                      <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-relaxed text-blue-50">
                        <code>{currentOutput.code}</code>
                      </pre>
                    </div>
                  </div>

                  <div className="lg:col-span-6">
                    <div className="flex items-center justify-between text-xs text-stone-500 dark:text-slate-400">
                      <span>{currentOutput.prompt}</span>
                      <span className="font-mono tabular-nums">
                        Snippet {outIdx + 1} / {OUTPUT_CHALLENGES.length}
                      </span>
                    </div>

                    <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                      {currentOutput.options.map((opt, idx) => {
                        const isPicked = outSelected === idx;
                        const isRight = idx === currentOutput.correctIndex;
                        let stateClass =
                          'border-stone-900/12 bg-white/75 text-stone-900 hover:border-[#1e3a8a] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-blue-50 dark:hover:border-blue-400/60';
                        if (outSelected !== null) {
                          if (isRight) {
                            stateClass =
                              'border-emerald-600/70 bg-emerald-500/10 text-emerald-950 dark:border-emerald-400/60 dark:bg-emerald-500/15 dark:text-emerald-100';
                          } else if (isPicked) {
                            stateClass =
                              'border-rose-600/70 bg-rose-500/10 text-rose-950 dark:border-rose-400/60 dark:bg-rose-500/15 dark:text-rose-100';
                          } else {
                            stateClass =
                              'border-stone-900/8 bg-white/40 text-stone-500 dark:border-blue-300/8 dark:bg-[#050c1d]/40 dark:text-slate-500';
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            disabled={outSelected !== null}
                            onClick={() => handleOutputAnswer(idx)}
                            className={`rounded-xl border px-4 py-3.5 text-left font-mono text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 ${stateClass}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {outSelected !== null && (
                      <div className="mt-5 space-y-4 border-t border-stone-900/10 pt-4 dark:border-blue-300/12">
                        <p className="text-sm leading-relaxed text-stone-700 dark:text-slate-200">
                          <strong className="font-semibold">
                            {outSelected === currentOutput.correctIndex ? 'Exact match.' : 'Close — trace:'}
                          </strong>{' '}
                          {currentOutput.explanation}
                        </p>
                        <button
                          type="button"
                          onClick={handleOutputNext}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                        >
                          <span>
                            {outIdx + 1 >= OUTPUT_CHALLENGES.length ? 'View Results' : 'Next Snippet'}
                          </span>
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-10 text-center">
                  <Trophy
                    className="mx-auto h-9 w-9 text-[#a47e3b] dark:text-[#7db0ff]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-4xl font-medium text-stone-950 dark:text-[#f4f7ff]">
                    Snippets complete — {outScore} points
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 dark:text-slate-300">
                    {outCorrect} / {OUTPUT_CHALLENGES.length} predicted accurately · Best streak{' '}
                    {outBestStreak}×
                  </p>
                  <button
                    type="button"
                    onClick={resetOutput}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Play Again</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---------------- GAME 3: TRUE / FALSE BLITZ ---------------- */}
          {activeTab === 'blitz' && (
            <div data-testid="game-blitz">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-stone-900/10 pb-5 dark:border-blue-300/12">
                <div>
                  <h3 className="text-2xl font-medium text-stone-950 dark:text-[#f4f7ff]">
                    30-second engineering blitz
                  </h3>
                  <p className="text-sm text-stone-600 dark:text-slate-400">
                    Judge each statement as true or false to build your combo multiplier.
                  </p>
                </div>

                <div className="flex items-center gap-6 text-right">
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Time</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-950 dark:text-blue-50">
                      {blitzTimeLeft}s
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Score</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-[#1e3a8a] dark:text-[#7db0ff]">
                      {blitzScore}
                    </p>
                  </div>
                  <div>
                    <p className="text-[11px] text-stone-500 dark:text-slate-400">Best</p>
                    <p className="font-display text-2xl leading-none font-medium lining-nums tabular-nums text-stone-700 dark:text-slate-200">
                      {bestScores.blitz}
                    </p>
                  </div>
                </div>
              </div>

              {blitzPhase === 'idle' && (
                <div className="py-12 text-center">
                  <p className="mx-auto max-w-md text-[15px] leading-relaxed text-stone-600 dark:text-slate-300">
                    Every consecutive right answer increases your bonus from +10 up to +35 points.
                    Ready for 30 seconds?
                  </p>
                  <button
                    type="button"
                    onClick={startBlitz}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-6 py-3 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:shadow-[0_10px_30px_-10px_rgba(37,99,235,0.75)] dark:hover:bg-[#2563eb]"
                  >
                    <Play className="h-4 w-4" aria-hidden="true" />
                    <span>Start 30s Blitz</span>
                  </button>
                </div>
              )}

              {blitzPhase === 'playing' && (
                <div className="mt-6">
                  <div className="h-1 w-full overflow-hidden rounded-full bg-stone-900/10 dark:bg-blue-950/80">
                    <div
                      className="h-full bg-[#1e3a8a] transition-all duration-300 dark:bg-[#60a5fa]"
                      style={{ width: `${(blitzTimeLeft / BLITZ_DURATION_SECONDS) * 100}%` }}
                    />
                  </div>

                  <div className="py-8 text-center">
                    <p className="text-xs font-medium text-[#a47e3b] dark:text-[#7db0ff]">
                      {currentBlitz.category} · Streak {blitzStreak}×
                    </p>
                    <h4 className="mx-auto mt-3 max-w-2xl font-display text-3xl leading-snug font-medium text-stone-950 sm:text-4xl dark:text-[#f4f7ff]">
                      “{currentBlitz.statement}”
                    </h4>

                    <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                      <button
                        type="button"
                        onClick={() => handleBlitzAnswer(true)}
                        className="min-w-[144px] rounded-xl border border-emerald-600/40 bg-emerald-500/10 px-6 py-3.5 text-sm font-semibold text-emerald-900 transition-colors hover:bg-emerald-500/20 dark:border-emerald-400/40 dark:bg-emerald-500/15 dark:text-emerald-100 dark:hover:bg-emerald-500/25"
                      >
                        True
                      </button>
                      <button
                        type="button"
                        onClick={() => handleBlitzAnswer(false)}
                        className="min-w-[144px] rounded-xl border border-rose-600/40 bg-rose-500/10 px-6 py-3.5 text-sm font-semibold text-rose-900 transition-colors hover:bg-rose-500/20 dark:border-rose-400/40 dark:bg-rose-500/15 dark:text-rose-100 dark:hover:bg-rose-500/25"
                      >
                        False
                      </button>
                    </div>

                    {blitzFeedback && (
                      <p
                        role="status"
                        className={`mx-auto mt-6 max-w-xl text-sm ${
                          blitzFeedback.isCorrect
                            ? 'text-emerald-800 dark:text-emerald-300'
                            : 'text-rose-800 dark:text-rose-300'
                        }`}
                      >
                        {blitzFeedback.note}
                      </p>
                    )}
                  </div>
                </div>
              )}

              {blitzPhase === 'done' && (
                <div className="py-10 text-center">
                  <Trophy
                    className="mx-auto h-9 w-9 text-[#a47e3b] dark:text-[#7db0ff]"
                    aria-hidden="true"
                  />
                  <h3 className="mt-3 text-4xl font-medium text-stone-950 dark:text-[#f4f7ff]">
                    Time’s up — {blitzScore} points
                  </h3>
                  <p className="mt-2 text-sm text-stone-600 dark:text-slate-300">
                    {blitzCorrect} / {blitzAnswered} right (
                    {computeAccuracyPercent(blitzCorrect, blitzAnswered)}%) · Best streak{' '}
                    {blitzBestStreak}×
                  </p>
                  <button
                    type="button"
                    onClick={startBlitz}
                    className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#1e3a8a] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:hover:bg-[#2563eb]"
                  >
                    <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    <span>Run Blitz Again</span>
                  </button>
                </div>
              )}
            </div>
          )}

          {/* ---------------- SMALL GAMES ---------------- */}
          {(activeTab === 'memory' || activeTab === 'binary' || activeTab === 'reflex') && (
            <SmallGamesPanel activeMini={activeTab} />
          )}
        </div>
      </div>
    </section>
  );
}
