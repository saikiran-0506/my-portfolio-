import { useEffect, useMemo, useState } from 'react';
import { Lock, Plus, RotateCcw, Search, ShieldAlert, Unlock } from 'lucide-react';
import {
  buildParameterizedQueryPreview,
  canTransitionLoto,
  filterAndSearchTasks,
  nextTaskStatus,
  predictRecoveryDays,
  type FieldRole,
  type LotoPanel,
  type LotoState,
  type SandboxTask,
  type TaskStatus,
} from '../lib/portfolioLogic';

export type SandboxTab = 'recovery' | 'volttrack' | 'taskstream';

const LOTO_STORAGE_KEY = 'sai_kiran_volttrack_loto_v1';

const INITIAL_PANELS: LotoPanel[] = [
  {
    id: 'A-01',
    name: 'Main Distribution Panel',
    zone: 'Bay North',
    voltage: '415 V',
    state: 'Locked Out',
    lockedBy: 'Supervisor',
    updatedAt: '09:15',
  },
  {
    id: 'B-04',
    name: 'HVAC Feeder Unit',
    zone: 'Roof East',
    voltage: '240 V',
    state: 'Isolated',
    lockedBy: null,
    updatedAt: '10:02',
  },
  {
    id: 'C-02',
    name: 'Assembly Switchgear',
    zone: 'Line 2',
    voltage: '480 V',
    state: 'Energized',
    lockedBy: null,
    updatedAt: '10:40',
  },
];

const INITIAL_TASKS: SandboxTask[] = [
  {
    id: 'T-104',
    title: 'Add JWT middleware to board routes',
    assignee: 'Sai Kiran',
    status: 'In Progress',
    priority: 'High',
  },
  {
    id: 'T-103',
    title: 'Convert filter endpoint to parameterized SQL',
    assignee: 'Ananya R.',
    status: 'Done',
    priority: 'High',
  },
  {
    id: 'T-102',
    title: 'Debounce task search input control',
    assignee: 'Sai Kiran',
    status: 'Todo',
    priority: 'Medium',
  },
  {
    id: 'T-101',
    title: 'Write validation cases for status filters',
    assignee: 'Rohan M.',
    status: 'Todo',
    priority: 'Low',
  },
];

interface SandboxSectionProps {
  activeTab: SandboxTab;
  onTabChange: (tab: SandboxTab) => void;
}

export default function SandboxSection({ activeTab, onTabChange }: SandboxSectionProps) {
  // 1. Recovery Time Estimator state
  const [age, setAge] = useState(42);
  const [severity, setSeverity] = useState(5);
  const [comorbidities, setComorbidities] = useState(1);
  const [adherence, setAdherence] = useState(78);

  const estimate = useMemo(
    () => predictRecoveryDays({ age, severity, comorbidities, adherence }),
    [age, severity, comorbidities, adherence]
  );

  // 2. VoltTrack LOTO state (persisted in LocalStorage)
  const [role, setRole] = useState<FieldRole>('Field Tech');
  const [panels, setPanels] = useState<LotoPanel[]>(() => {
    try {
      const saved = window.localStorage.getItem(LOTO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length === INITIAL_PANELS.length) {
          return parsed;
        }
      }
    } catch {
      // Ignore storage access errors
    }
    return INITIAL_PANELS;
  });
  const [lotoNotice, setLotoNotice] = useState<string | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(LOTO_STORAGE_KEY, JSON.stringify(panels));
    } catch {
      // Ignore storage quota errors
    }
  }, [panels]);

  const handlePanelChange = (panelId: string, nextState: LotoState) => {
    const panel = panels.find((p) => p.id === panelId);
    if (!panel) return;
    const check = canTransitionLoto(role, panel.state, nextState);
    if (!check.allowed) {
      setLotoNotice(check.reason ?? 'Insufficient clearance for this action.');
      return;
    }
    setLotoNotice(null);
    const now = new Date();
    const stamp = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    setPanels((prev) =>
      prev.map((p) =>
        p.id === panelId
          ? {
              ...p,
              state: nextState,
              lockedBy: nextState === 'Locked Out' ? role : null,
              updatedAt: stamp,
            }
          : p
      )
    );
  };

  const handleResetPanels = () => {
    setPanels(INITIAL_PANELS);
    setLotoNotice(null);
    try {
      window.localStorage.removeItem(LOTO_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  };

  // 3. TaskStream Board state (debounced search + SQL preview)
  const [tasks, setTasks] = useState<SandboxTask[]>(INITIAL_TASKS);
  const [statusFilter, setStatusFilter] = useState<'All' | TaskStatus>('All');
  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [taskError, setTaskError] = useState<string | null>(null);

  useEffect(() => {
    const handle = window.setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 180);
    return () => window.clearTimeout(handle);
  }, [searchInput]);

  const visibleTasks = useMemo(
    () => filterAndSearchTasks(tasks, statusFilter, debouncedQuery),
    [tasks, statusFilter, debouncedQuery]
  );

  const queryPreview = useMemo(
    () => buildParameterizedQueryPreview(statusFilter, debouncedQuery),
    [statusFilter, debouncedQuery]
  );

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTaskTitle.trim();
    if (trimmed.length < 3) {
      setTaskError('Enter a task title of at least 3 characters.');
      return;
    }
    setTaskError(null);
    const nextNumber = 101 + tasks.length;
    setTasks((prev) => [
      {
        id: `T-${nextNumber}`,
        title: trimmed,
        assignee: 'Sai Kiran',
        status: 'Todo',
        priority: 'Medium',
      },
      ...prev,
    ]);
    setNewTaskTitle('');
  };

  const handleCycleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: nextTaskStatus(t.status) } : t))
    );
  };

  // SVG chart helpers for Recovery Time Estimator
  const chartW = 540;
  const chartH = 220;
  const padL = 42;
  const padR = 20;
  const padT = 20;
  const padB = 34;
  const innerW = chartW - padL - padR;
  const innerH = chartH - padT - padB;

  const xPos = (i: number) => padL + (i / (estimate.curve.length - 1)) * innerW;
  const yPos = (val: number) => padT + innerH - (val / 100) * innerH;

  const mainLine = estimate.curve
    .map((pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(pt.mobility).toFixed(1)}`)
    .join(' ');
  const bandArea = [
    ...estimate.curve.map(
      (pt, i) => `${i === 0 ? 'M' : 'L'} ${xPos(i).toFixed(1)} ${yPos(pt.upper).toFixed(1)}`
    ),
    ...estimate.curve
      .slice()
      .reverse()
      .map((pt, i) => {
        const idx = estimate.curve.length - 1 - i;
        return `L ${xPos(idx).toFixed(1)} ${yPos(pt.lower).toFixed(1)}`;
      }),
    'Z',
  ].join(' ');

  return (
    <section
      id="sandbox"
      className="border-t border-stone-900/10 py-24 lg:py-28 dark:border-white/10"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-wide text-[#a47e3b] dark:text-[#7db0ff]">
              02. Live Engineering Sandbox
            </p>
            <h2 className="mt-2.5 text-4xl font-medium tracking-[-0.02em] text-balance text-stone-950 sm:text-5xl dark:text-stone-50">
              Test the <em className="italic text-[#1e3a8a] dark:text-[#7db0ff]">living logic</em> behind each project.
            </h2>
            <p className="mt-3 text-[15px] leading-relaxed text-stone-600 dark:text-stone-400">
              Lightweight client-side reconstructions so you can explore the regression estimator,
              role-gated Lockout/Tagout workflow, and parameterized task filter directly in the browser.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Interactive project sandboxes"
            className="flex flex-wrap items-center gap-1 rounded-xl border border-stone-900/8 bg-white/75 p-1 dark:border-white/10 dark:bg-white/[0.04]"
          >
            {(
              [
                { id: 'recovery', label: 'Recovery Estimator' },
                { id: 'volttrack', label: 'VoltTrack LOTO' },
                { id: 'taskstream', label: 'TaskStream Board' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTab === tab.id}
                onClick={() => onTabChange(tab.id)}
                className={`whitespace-nowrap shrink-0 rounded-lg px-3.5 py-2 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-blue-800 ${
                  activeTab === tab.id
                    ? 'bg-white text-stone-950 shadow-sm dark:bg-white/15 dark:text-stone-50'
                    : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sandbox Panel Container */}
        <div className="glass-plate mt-10 rounded-2xl p-6 lg:p-8">
          {/* TAB 1: Recovery Time Prediction */}
          {activeTab === 'recovery' && (
            <div className="grid gap-8 lg:grid-cols-12 lg:items-start">
              <div className="space-y-5 lg:col-span-5">
                <div>
                  <h3 className="text-2xl font-medium text-stone-950 dark:text-stone-50">
                    Recovery Duration Model
                  </h3>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    Interactive client-side demo inspired by the Flask + Scikit-learn regression app.
                  </p>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm">
                      <label htmlFor="rec-age" className="font-medium text-stone-800 dark:text-stone-200">
                        Patient Age
                      </label>
                      <span className="font-mono text-stone-700 tabular-nums dark:text-stone-300">
                        {age} yrs
                      </span>
                    </div>
                    <input
                      id="rec-age"
                      type="range"
                      min={18}
                      max={85}
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      className="mt-2 h-2 w-full cursor-pointer accent-[#1e3a8a] dark:accent-[#3b82f6]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm">
                      <label htmlFor="rec-severity" className="font-medium text-stone-800 dark:text-stone-200">
                        Clinical Severity
                      </label>
                      <span className="font-mono text-stone-700 tabular-nums dark:text-stone-300">
                        {severity} / 10
                      </span>
                    </div>
                    <input
                      id="rec-severity"
                      type="range"
                      min={1}
                      max={10}
                      value={severity}
                      onChange={(e) => setSeverity(Number(e.target.value))}
                      className="mt-2 h-2 w-full cursor-pointer accent-[#1e3a8a] dark:accent-[#3b82f6]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm">
                      <label htmlFor="rec-comorb" className="font-medium text-stone-800 dark:text-stone-200">
                        Prior Conditions
                      </label>
                      <span className="font-mono text-stone-700 tabular-nums dark:text-stone-300">
                        {comorbidities}
                      </span>
                    </div>
                    <input
                      id="rec-comorb"
                      type="range"
                      min={0}
                      max={4}
                      value={comorbidities}
                      onChange={(e) => setComorbidities(Number(e.target.value))}
                      className="mt-2 h-2 w-full cursor-pointer accent-[#1e3a8a] dark:accent-[#3b82f6]"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-sm">
                      <label htmlFor="rec-adherence" className="font-medium text-stone-800 dark:text-stone-200">
                        Therapy Adherence
                      </label>
                      <span className="font-mono text-stone-700 tabular-nums dark:text-stone-300">
                        {adherence}%
                      </span>
                    </div>
                    <input
                      id="rec-adherence"
                      type="range"
                      min={20}
                      max={100}
                      value={adherence}
                      onChange={(e) => setAdherence(Number(e.target.value))}
                      className="mt-2 h-2 w-full cursor-pointer accent-[#1e3a8a] dark:accent-[#3b82f6]"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-5 lg:col-span-7">
                <div className="grid grid-cols-3 gap-4 border-b border-stone-900/10 pb-5 dark:border-white/10">
                  <div>
                    <p className="text-xs text-stone-500 dark:text-stone-400">Estimated Duration</p>
                    <p className="mt-1 font-display text-4xl leading-none font-medium text-stone-950 tabular-nums dark:text-stone-50">
                      {estimate.days}d
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 dark:text-stone-400">Validation Interval</p>
                    <p className="mt-1 font-display text-3xl leading-none font-medium text-stone-800 tabular-nums sm:text-4xl dark:text-stone-200">
                      {estimate.lowDays}–{estimate.highDays}d
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-stone-500 dark:text-stone-400">Recovery Band</p>
                    <p className="mt-1 font-display text-3xl leading-none font-medium italic text-[#1e3a8a] sm:text-4xl dark:text-[#7db0ff]">
                      {estimate.riskBand}
                    </p>
                  </div>
                </div>

                <div className="rounded-xl border border-stone-900/10 bg-white/50 p-4 dark:border-white/10 dark:bg-black/25">
                  <svg
                    viewBox={`0 0 ${chartW} ${chartH}`}
                    className="h-auto w-full"
                    role="img"
                    aria-label={`Projected recovery progression curve over ${estimate.days} days`}
                  >
                    {[25, 50, 75, 100].map((v) => (
                      <g key={v}>
                        <line
                          x1={padL}
                          y1={yPos(v)}
                          x2={chartW - padR}
                          y2={yPos(v)}
                          className="stroke-[#a47e3b]/15 dark:stroke-white/10"
                          strokeWidth="1"
                        />
                        <text
                          x={padL - 8}
                          y={yPos(v) + 4}
                          textAnchor="end"
                          className="fill-stone-500 font-mono text-[10px] dark:fill-stone-500"
                        >
                          {v}%
                        </text>
                      </g>
                    ))}
                    <path d={bandArea} className="fill-[#1e3a8a]/12 dark:fill-[#2563eb]/20" />
                    <path
                      d={mainLine}
                      fill="none"
                      className="stroke-[#1e3a8a] dark:stroke-[#6ea4ff]"
                      strokeWidth="2.4"
                    />
                    {estimate.curve.map((pt, i) => (
                      <g key={i}>
                        <circle
                          cx={xPos(i)}
                          cy={yPos(pt.mobility)}
                          r="4"
                          className="fill-[#faf8f4] stroke-[#1e3a8a] dark:fill-[#040916] dark:stroke-[#7cb2ff]"
                          strokeWidth="2"
                        />
                        <text
                          x={xPos(i)}
                          y={chartH - 10}
                          textAnchor="middle"
                          className="fill-stone-500 font-mono text-[10px] dark:fill-stone-400"
                        >
                          D{pt.day}
                        </text>
                      </g>
                    ))}
                  </svg>
                  <p className="mt-2 text-xs text-stone-500 dark:text-stone-400">
                    Illustrative client-side regression simulation demonstrating functional recovery trajectory and validation spread.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: VoltTrack Pro LOTO */}
          {activeTab === 'volttrack' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 border-b border-stone-900/10 pb-5 sm:flex-row sm:items-center dark:border-white/10">
                <div>
                  <h3 className="text-2xl font-medium text-stone-950 dark:text-stone-50">
                    Lockout / Tagout Clearance Board
                  </h3>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    State persists in browser LocalStorage. Only Supervisor or Admin roles can release a locked-out panel.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex items-center gap-2">
                    <label
                      htmlFor="volttrack-role"
                      className="text-xs font-medium text-stone-600 dark:text-stone-400"
                    >
                      Active Role
                    </label>
                    <select
                      id="volttrack-role"
                      value={role}
                      onChange={(e) => {
                        setRole(e.target.value as FieldRole);
                        setLotoNotice(null);
                      }}
                      className="rounded-lg border border-stone-900/15 bg-white/80 px-3 py-1.5 text-sm font-medium text-stone-900 focus-visible:outline-2 focus-visible:outline-blue-800 dark:border-white/15 dark:bg-black/35 dark:text-stone-100"
                    >
                      <option value="Field Tech">Field Tech</option>
                      <option value="Supervisor">Supervisor</option>
                      <option value="Admin">Admin</option>
                    </select>
                  </div>

                  <button
                    type="button"
                    onClick={handleResetPanels}
                    className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-stone-900/15 px-3 py-1.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-900/5 dark:border-white/15 dark:text-stone-300 dark:hover:bg-white/10"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reset Board</span>
                  </button>
                </div>
              </div>

              {lotoNotice && (
                <div
                  role="alert"
                  className="flex items-start gap-2.5 rounded-lg border border-amber-300 bg-amber-50 px-4 py-3 text-sm text-amber-950 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                >
                  <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{lotoNotice}</span>
                </div>
              )}

              <div className="divide-y divide-stone-900/10 border-t border-b border-stone-900/10 dark:divide-white/10 dark:border-white/10">
                {panels.map((panel) => (
                  <div
                    key={panel.id}
                    className="flex flex-col justify-between gap-4 py-4 md:flex-row md:items-center"
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-mono text-xs text-[#a47e3b] dark:text-[#7db0ff]">
                          {panel.id}
                        </span>
                        <span className="text-base font-semibold text-stone-950 dark:text-stone-100">
                          {panel.name}
                        </span>
                      </div>
                      <p className="text-xs text-stone-500 dark:text-stone-400">
                        {panel.zone} · <span className="font-mono tabular-nums">{panel.voltage}</span> · Updated {panel.updatedAt}
                        {panel.lockedBy ? ` · Locked by ${panel.lockedBy}` : ''}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                      <span
                        className={`inline-flex items-center gap-1.5 text-xs font-medium ${
                          panel.state === 'Locked Out'
                            ? 'text-[#1e3a8a] dark:text-[#7db0ff]'
                            : 'text-stone-700 dark:text-stone-300'
                        }`}
                      >
                        {panel.state === 'Locked Out' ? (
                          <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Unlock className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        {panel.state}
                      </span>

                      <div className="flex items-center gap-1 rounded-lg bg-stone-900/[0.04] p-1 dark:bg-white/[0.05]">
                        {(['Energized', 'Isolated', 'Locked Out'] as LotoState[]).map((target) => (
                          <button
                            key={target}
                            type="button"
                            onClick={() => handlePanelChange(panel.id, target)}
                            className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                              panel.state === target
                                ? 'bg-white text-stone-950 shadow-sm dark:bg-white/15 dark:text-stone-50'
                                : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100'
                            }`}
                          >
                            {target}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 3: TaskStream Board */}
          {activeTab === 'taskstream' && (
            <div className="space-y-6">
              <div className="flex flex-col justify-between gap-4 border-b border-stone-900/10 pb-5 lg:flex-row lg:items-center dark:border-white/10">
                <div className="min-w-0">
                  <h3 className="text-2xl font-medium text-stone-950 dark:text-stone-50">
                    TaskStream Collaboration Board
                  </h3>
                  <p className="mt-1 text-sm text-stone-600 dark:text-stone-400">
                    Debounced search, status filtering, and parameterized SQL query preview for the active view.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 lg:flex-nowrap shrink-0">
                  <div className="relative">
                    <label htmlFor="task-search" className="sr-only">
                      Search tasks
                    </label>
                    <Search
                      className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-stone-400"
                      aria-hidden="true"
                    />
                    <input
                      id="task-search"
                      type="text"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      placeholder="Filter tasks or assignee"
                      className="w-52 rounded-lg border border-stone-900/15 bg-white/80 py-1.5 pr-3 pl-8 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-blue-800 dark:border-white/15 dark:bg-black/35 dark:text-stone-100 dark:placeholder:text-stone-500"
                    />
                  </div>

                  <div className="flex items-center gap-1 rounded-lg bg-stone-900/[0.04] p-1 dark:bg-white/[0.05]">
                    {(['All', 'Todo', 'In Progress', 'Done'] as const).map((status) => (
                      <button
                        key={status}
                        type="button"
                        onClick={() => setStatusFilter(status)}
                        className={`whitespace-nowrap shrink-0 rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                          statusFilter === status
                            ? 'bg-white text-stone-950 shadow-sm dark:bg-white/15 dark:text-stone-50'
                            : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100'
                        }`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <form onSubmit={handleAddTask} className="flex flex-col gap-2 sm:flex-row">
                <label htmlFor="new-task-input" className="sr-only">
                  New task title
                </label>
                <input
                  id="new-task-input"
                  type="text"
                  value={newTaskTitle}
                  onChange={(e) => {
                    setNewTaskTitle(e.target.value);
                    if (taskError) setTaskError(null);
                  }}
                  placeholder="Add a task to the board (e.g. Write REST API integration test)"
                  className="flex-1 rounded-lg border border-stone-900/15 bg-white/80 px-3.5 py-2 text-sm text-stone-900 placeholder:text-stone-400 focus-visible:outline-2 focus-visible:outline-blue-800 dark:border-white/15 dark:bg-black/35 dark:text-stone-100 dark:placeholder:text-stone-500"
                />
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#1e3a8a] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1e40af] dark:bg-[#1d4ed8] dark:text-white dark:hover:bg-[#2563eb]"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  <span>Add Task</span>
                </button>
              </form>
              {taskError && (
                <p role="alert" className="text-xs font-medium text-red-700 dark:text-red-400">
                  {taskError}
                </p>
              )}

              <div className="divide-y divide-stone-900/10 border-t border-b border-stone-900/10 dark:divide-white/10 dark:border-white/10">
                {visibleTasks.length === 0 ? (
                  <p className="py-8 text-center text-sm text-stone-500 dark:text-stone-400">
                    No tasks match the current filter. Try clearing your search query.
                  </p>
                ) : (
                  visibleTasks.map((task) => (
                    <div
                      key={task.id}
                      className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-[#a47e3b] tabular-nums dark:text-[#7db0ff]">
                            {task.id}
                          </span>
                          <span className="text-sm font-medium text-stone-950 dark:text-stone-100">
                            {task.title}
                          </span>
                        </div>
                        <p className="mt-0.5 text-xs text-stone-500 dark:text-stone-400">
                          {task.assignee} · {task.priority} priority
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleCycleTask(task.id)}
                        aria-label={`Advance status for ${task.title}`}
                        className={`whitespace-nowrap shrink-0 self-start rounded-md border px-3 py-1 text-xs font-medium transition-colors sm:self-auto ${
                          task.status === 'Done'
                            ? 'border-stone-900/15 bg-stone-900/5 text-stone-800 hover:bg-stone-900/10 dark:border-white/15 dark:bg-white/10 dark:text-stone-200'
                            : task.status === 'In Progress'
                              ? 'border-[#1e3a8a] bg-[#1e3a8a] text-white hover:bg-[#1e40af] dark:border-[#60a5fa] dark:bg-[#1d4ed8] dark:text-white'
                              : 'border-stone-900/15 bg-white/80 text-stone-800 hover:border-[#a47e3b] dark:border-white/15 dark:bg-white/[0.04] dark:text-stone-200'
                        }`}
                      >
                        {task.status}
                      </button>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-xl border border-stone-900/10 bg-white/55 p-4 font-mono text-xs dark:border-white/10 dark:bg-black/30">
                <p className="text-stone-500 dark:text-stone-400">
                  Parameterized SQL query preview
                </p>
                <p className="mt-1.5 break-words text-stone-900 dark:text-stone-100">
                  {queryPreview.sql}
                </p>
                <p className="mt-1.5 text-[#1e3a8a] dark:text-[#7db0ff]">
                  params: {JSON.stringify(queryPreview.params)}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
