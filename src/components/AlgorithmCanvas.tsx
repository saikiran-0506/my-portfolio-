import { useEffect, useMemo, useState } from 'react';
import { Play, RotateCcw } from 'lucide-react';
import { computeDpLattice, computeShortestPath, type GridCoord } from '../lib/portfolioLogic';

type CanvasMode = 'bfs' | 'tree' | 'dp';

const ROWS = 6;
const COLS = 8;
const START: GridCoord = { row: 1, col: 0 };
const END: GridCoord = { row: 4, col: 7 };
const INITIAL_WALLS = ['1,2', '2,2', '3,2', '2,5', '3,5', '4,5', '0,5'];

const DP_ROWS = 5;
const DP_COLS = 6;
const INITIAL_DP_BLOCKS = ['1,2', '2,4', '3,1'];

interface TreeNodeDef {
  id: number;
  label: number;
  x: number;
  y: number;
  left?: number;
  right?: number;
}

const TREE_NODES: TreeNodeDef[] = [
  { id: 0, label: 42, x: 240, y: 42, left: 1, right: 2 },
  { id: 1, label: 24, x: 132, y: 112, left: 3, right: 4 },
  { id: 2, label: 68, x: 348, y: 112, left: 5, right: 6 },
  { id: 3, label: 12, x: 76, y: 186 },
  { id: 4, label: 31, x: 188, y: 186 },
  { id: 5, label: 54, x: 292, y: 186 },
  { id: 6, label: 86, x: 404, y: 186 },
];

const INORDER_SEQUENCE = [3, 1, 4, 0, 5, 2, 6];
const PREORDER_SEQUENCE = [0, 1, 3, 4, 2, 5, 6];
const LEVEL_SEQUENCE = [0, 1, 2, 3, 4, 5, 6];

export default function AlgorithmCanvas() {
  const [mode, setMode] = useState<CanvasMode>('bfs');
  const [walls, setWalls] = useState<Set<string>>(() => new Set(INITIAL_WALLS));
  const [dpBlocks, setDpBlocks] = useState<Set<string>>(() => new Set(INITIAL_DP_BLOCKS));
  const [step, setStep] = useState<number>(999);
  const [isPlaying, setIsPlaying] = useState(false);
  const [treeOrder, setTreeOrder] = useState<'in' | 'pre' | 'bfs'>('in');
  const [treeStep, setTreeStep] = useState<number>(7);

  const bfsResult = useMemo(
    () => computeShortestPath(ROWS, COLS, walls, START, END),
    [walls]
  );

  const dpTable = useMemo(
    () => computeDpLattice(DP_ROWS, DP_COLS, dpBlocks),
    [dpBlocks]
  );

  const activeTreeSequence = useMemo(() => {
    if (treeOrder === 'in') return INORDER_SEQUENCE;
    if (treeOrder === 'pre') return PREORDER_SEQUENCE;
    return LEVEL_SEQUENCE;
  }, [treeOrder]);

  useEffect(() => {
    if (!isPlaying) return;
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setStep(bfsResult.visited.length + bfsResult.path.length);
      setTreeStep(activeTreeSequence.length);
      setIsPlaying(false);
      return;
    }

    const timer = window.setInterval(() => {
      if (mode === 'bfs') {
        setStep((prev) => {
          const max = bfsResult.visited.length + bfsResult.path.length;
          if (prev >= max) {
            setIsPlaying(false);
            return max;
          }
          return prev + 1;
        });
      } else if (mode === 'tree') {
        setTreeStep((prev) => {
          if (prev >= activeTreeSequence.length) {
            setIsPlaying(false);
            return activeTreeSequence.length;
          }
          return prev + 1;
        });
      } else {
        setIsPlaying(false);
      }
    }, mode === 'bfs' ? 55 : 380);

    return () => window.clearInterval(timer);
  }, [isPlaying, mode, bfsResult.visited.length, bfsResult.path.length, activeTreeSequence.length]);

  const toggleWall = (r: number, c: number) => {
    if ((r === START.row && c === START.col) || (r === END.row && c === END.col)) return;
    const key = `${r},${c}`;
    setWalls((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
    setStep(999);
    setIsPlaying(false);
  };

  const toggleDpBlock = (r: number, c: number) => {
    if ((r === 0 && c === 0) || (r === DP_ROWS - 1 && c === DP_COLS - 1)) return;
    const key = `${r},${c}`;
    setDpBlocks((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleReplay = () => {
    if (mode === 'bfs') {
      setStep(0);
      setIsPlaying(true);
    } else if (mode === 'tree') {
      setTreeStep(0);
      setIsPlaying(true);
    } else {
      setDpBlocks(new Set(INITIAL_DP_BLOCKS));
    }
  };

  const handleReset = () => {
    setIsPlaying(false);
    if (mode === 'bfs') {
      setWalls(new Set(INITIAL_WALLS));
      setStep(999);
    } else if (mode === 'tree') {
      setTreeStep(activeTreeSequence.length);
    } else {
      setDpBlocks(new Set(INITIAL_DP_BLOCKS));
    }
  };

  const visitedSet = useMemo(() => {
    const count = Math.min(step, bfsResult.visited.length);
    return new Set(bfsResult.visited.slice(0, count).map((p) => `${p.row},${p.col}`));
  }, [step, bfsResult.visited]);

  const pathSet = useMemo(() => {
    const offset = step - bfsResult.visited.length;
    if (offset <= 0) return new Set<string>();
    return new Set(bfsResult.path.slice(0, offset).map((p) => `${p.row},${p.col}`));
  }, [step, bfsResult.visited.length, bfsResult.path]);

  const activeTreeSet = useMemo(
    () => new Set(activeTreeSequence.slice(0, treeStep)),
    [activeTreeSequence, treeStep]
  );

  const lastVisitedNodeId =
    treeStep > 0 ? activeTreeSequence[Math.min(treeStep - 1, activeTreeSequence.length - 1)] : -1;

  return (
    <div
      data-testid="algorithm-canvas"
      className="hero-glass flex h-full flex-col justify-between rounded-2xl p-6"
    >
      {/* Top interactive mode selector */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-900/10 pb-4 dark:border-stone-100/10">
        <div
          role="tablist"
          aria-label="Algorithm study modes"
          className="flex items-center gap-1 rounded-lg bg-stone-900/[0.04] p-1 dark:bg-white/[0.05]"
        >
          {(
            [
              { id: 'bfs', label: 'Graph BFS' },
              { id: 'tree', label: 'Binary Tree' },
              { id: 'dp', label: 'DP Lattice' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={mode === tab.id}
              onClick={() => {
                setMode(tab.id);
                setIsPlaying(false);
                if (tab.id === 'bfs') setStep(999);
                if (tab.id === 'tree') setTreeStep(activeTreeSequence.length);
              }}
              className={`whitespace-nowrap shrink-0 rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 ${
                mode === tab.id
                  ? 'bg-white text-stone-950 shadow-sm dark:bg-white/15 dark:text-stone-50'
                  : 'text-stone-600 hover:text-stone-950 dark:text-stone-400 dark:hover:text-stone-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          {mode !== 'dp' && (
            <button
              type="button"
              onClick={handleReplay}
              className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md bg-[#1e3a8a] px-3 py-1.5 text-xs font-medium text-white transition-colors duration-150 hover:bg-[#1e40af] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:bg-[#1d4ed8] dark:text-white dark:shadow-[0_0_20px_-6px_rgba(59,130,246,0.75)] dark:hover:bg-[#2563eb]"
            >
              <Play className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Run</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset interactive sketch"
            className="inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 rounded-md border border-stone-900/15 px-2.5 py-1.5 text-xs font-medium text-stone-700 transition-colors duration-150 hover:bg-stone-900/5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-800 dark:border-stone-100/15 dark:text-stone-300 dark:hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        </div>
      </div>

      {/* Interactive Surface */}
      <div className="ethereal-grid my-5 flex min-h-[268px] flex-1 items-center justify-center rounded-xl border border-[#a47e3b]/20 bg-white/45 p-4 dark:border-blue-400/20 dark:bg-[#020612]/70">
        {mode === 'bfs' && (
          <div className="w-full max-w-[440px]">
            <div className="grid grid-cols-8 gap-1.5">
              {Array.from({ length: ROWS }).map((_, r) =>
                Array.from({ length: COLS }).map((__, c) => {
                  const key = `${r},${c}`;
                  const isStart = r === START.row && c === START.col;
                  const isEnd = r === END.row && c === END.col;
                  const isWall = walls.has(key);
                  const isPath = pathSet.has(key);
                  const isVisited = visitedSet.has(key);

                  let cellClass =
                    'bg-white/80 border-stone-900/12 hover:border-[#a47e3b] dark:bg-[#09142c]/60 dark:border-blue-300/14 dark:hover:border-blue-400/60';
                  let cellLabel = `Toggle obstacle at row ${r + 1}, column ${c + 1}`;

                  if (isStart) {
                    cellClass =
                      'bg-[#141311] border-[#141311] text-[#faf8f4] dark:bg-[#eff6ff] dark:border-[#eff6ff] dark:text-[#040a18]';
                    cellLabel = 'Start node';
                  } else if (isEnd) {
                    cellClass =
                      'bg-[#a47e3b] border-[#a47e3b] text-white dark:bg-[#60a5fa] dark:border-[#93c5fd] dark:text-[#030712] dark:shadow-[0_0_16px_-2px_rgba(96,165,250,0.7)]';
                    cellLabel = 'Target node';
                  } else if (isWall) {
                    cellClass =
                      'bg-[#2b2926] border-[#2b2926] dark:bg-[#1e293b]/90 dark:border-slate-600/70';
                    cellLabel = `Obstacle at row ${r + 1}, column ${c + 1}`;
                  } else if (isPath) {
                    cellClass =
                      'bg-[#1e3a8a] border-[#1e3a8a] dark:bg-[#1d4ed8] dark:border-[#60a5fa]/80 dark:shadow-[0_0_14px_-3px_rgba(59,130,246,0.75)]';
                  } else if (isVisited) {
                    cellClass =
                      'bg-[#dce6f7]/80 border-[#9cb4e0]/70 dark:bg-[#0f2964]/55 dark:border-[#3b82f6]/35';
                  }

                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isStart || isEnd}
                      onClick={() => toggleWall(r, c)}
                      aria-label={cellLabel}
                      className={`aspect-square w-full rounded-[6px] border font-mono text-[11px] font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-800 ${cellClass}`}
                    >
                      {isStart ? 'S' : isEnd ? 'T' : ''}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}

        {mode === 'tree' && (
          <div className="flex w-full flex-col items-center gap-4">
            <div className="flex items-center gap-1 rounded-md border border-stone-200 bg-white p-1 dark:border-blue-300/15 dark:bg-[#060f24]">
              {(
                [
                  { id: 'in', label: 'In-order' },
                  { id: 'pre', label: 'Pre-order' },
                  { id: 'bfs', label: 'Level-order' },
                ] as const
              ).map((ord) => (
                <button
                  key={ord.id}
                  type="button"
                  onClick={() => {
                    setTreeOrder(ord.id);
                    setIsPlaying(false);
                    setTreeStep(
                      ord.id === 'in'
                        ? INORDER_SEQUENCE.length
                        : ord.id === 'pre'
                          ? PREORDER_SEQUENCE.length
                          : LEVEL_SEQUENCE.length
                    );
                  }}
                  className={`whitespace-nowrap shrink-0 rounded px-2.5 py-1 text-xs font-medium transition-colors ${
                    treeOrder === ord.id
                      ? 'bg-stone-900 text-white dark:bg-[#1d4ed8] dark:text-white'
                      : 'text-stone-600 hover:text-stone-950 dark:text-slate-400 dark:hover:text-blue-100'
                  }`}
                >
                  {ord.label}
                </button>
              ))}
            </div>

            <svg
              viewBox="0 0 480 226"
              className="h-auto w-full max-w-[460px]"
              role="img"
              aria-label="Interactive binary search tree traversal diagram"
            >
              {TREE_NODES.map((node) => {
                const leftNode = node.left !== undefined ? TREE_NODES[node.left] : null;
                const rightNode = node.right !== undefined ? TREE_NODES[node.right] : null;
                return (
                  <g key={`edges-${node.id}`}>
                    {leftNode && (
                      <line
                        x1={node.x}
                        y1={node.y}
                        x2={leftNode.x}
                        y2={leftNode.y}
                        className="stroke-stone-300 dark:stroke-blue-400/25"
                        strokeWidth="1.5"
                      />
                    )}
                    {rightNode && (
                      <line
                        x1={node.x}
                        y1={node.y}
                        x2={rightNode.x}
                        y2={rightNode.y}
                        className="stroke-stone-300 dark:stroke-blue-400/25"
                        strokeWidth="1.5"
                      />
                    )}
                  </g>
                );
              })}

              {TREE_NODES.map((node) => {
                const isVisited = activeTreeSet.has(node.id);
                const isCurrent = node.id === lastVisitedNodeId && isPlaying;
                const orderIdx = activeTreeSequence.indexOf(node.id) + 1;
                return (
                  <g key={`node-${node.id}`}>
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r="20"
                      className={
                        isCurrent
                          ? 'fill-[#1e3a8a] stroke-[#1e3a8a] dark:fill-[#1d4ed8] dark:stroke-[#93c5fd]'
                          : isVisited
                            ? 'fill-[#faf8f4] stroke-[#a47e3b] dark:fill-[#07132b] dark:stroke-[#60a5fa]'
                            : 'fill-white stroke-stone-300 dark:fill-[#050c1d] dark:stroke-blue-300/25'
                      }
                      strokeWidth="1.65"
                    />
                    <text
                      x={node.x}
                      y={node.y + 4}
                      textAnchor="middle"
                      className={`font-mono text-[12px] font-medium ${
                        isCurrent
                          ? 'fill-white dark:fill-white'
                          : 'fill-stone-900 dark:fill-blue-50'
                      }`}
                    >
                      {node.label}
                    </text>
                    {isVisited && orderIdx <= treeStep && (
                      <text
                        x={node.x + 25}
                        y={node.y - 12}
                        className="fill-[#a47e3b] font-mono text-[10px] font-medium dark:fill-[#7db0ff]"
                      >
                        #{orderIdx}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
          </div>
        )}

        {mode === 'dp' && (
          <div className="w-full max-w-[420px]">
            <div className="grid grid-cols-6 gap-1.5">
              {dpTable.map((row, r) =>
                row.map((val, c) => {
                  const key = `${r},${c}`;
                  const isStart = r === 0 && c === 0;
                  const isEnd = r === DP_ROWS - 1 && c === DP_COLS - 1;
                  const isBlocked = dpBlocks.has(key);
                  return (
                    <button
                      key={key}
                      type="button"
                      disabled={isStart || isEnd}
                      onClick={() => toggleDpBlock(r, c)}
                      aria-label={
                        isBlocked
                          ? `Unblock cell ${r + 1},${c + 1}`
                          : `Block cell ${r + 1},${c + 1}, ${val} paths`
                      }
                      className={`flex aspect-[4/3] w-full items-center justify-center rounded-[6px] border font-mono text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-blue-800 ${
                        isBlocked
                          ? 'border-[#2b2926] bg-[#2b2926] text-stone-300 dark:border-slate-600/70 dark:bg-slate-800/80 dark:text-slate-300'
                          : isEnd
                            ? 'border-[#a47e3b] bg-[#a47e3b] text-white dark:border-[#93c5fd] dark:bg-[#2563eb] dark:text-white'
                            : isStart
                              ? 'border-[#141311] bg-[#141311] text-[#faf8f4] dark:border-[#eff6ff] dark:bg-[#eff6ff] dark:text-[#040a18]'
                              : 'border-stone-900/12 bg-white/85 text-stone-800 hover:border-[#a47e3b] dark:border-blue-300/15 dark:bg-[#08132b]/70 dark:text-blue-100 dark:hover:border-blue-400/60'
                      }`}
                    >
                      {isBlocked ? '×' : val}
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
      </div>

      {/* Caption footer */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600 dark:text-stone-400">
        {mode === 'bfs' && (
          <>
            <span>Click any cell to add or remove walls.</span>
            <span className="font-mono tabular-nums text-stone-900 dark:text-stone-200">
              {bfsResult.found
                ? `Shortest path: ${bfsResult.path.length - 1} steps`
                : 'Target unreachable'}
            </span>
          </>
        )}
        {mode === 'tree' && (
          <>
            <span>Sequence reflects current LeetCode &amp; HackerRank tree study.</span>
            <span className="font-mono tabular-nums text-stone-900 dark:text-stone-200">
              {activeTreeSequence
                .slice(0, treeStep)
                .map((id) => TREE_NODES[id].label)
                .join(' → ')}
            </span>
          </>
        )}
        {mode === 'dp' && (
          <>
            <span>Click cells to block routes; DP table recalculates instantly.</span>
            <span className="font-mono tabular-nums text-stone-900 dark:text-stone-200">
              Unique paths: {dpTable[DP_ROWS - 1][DP_COLS - 1]}
            </span>
          </>
        )}
      </div>
    </div>
  );
}
