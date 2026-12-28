import type { ProjectItem } from '../data/profile';

interface ProjectArtworkProps {
  id: ProjectItem['id'];
}

export default function ProjectArtwork({ id }: ProjectArtworkProps) {
  if (id === 'recovery') {
    return (
      <svg
        viewBox="0 0 560 228"
        className="h-full w-auto max-w-full"
        role="img"
        aria-label="Clinical regression curve illustration for Recovery Time Prediction"
      >
        {[44, 88, 132, 176].map((y) => (
          <line
            key={y}
            x1="44"
            y1={y}
            x2="516"
            y2={y}
            className="stroke-[#a47e3b]/15 dark:stroke-[#6ea4ff]/20"
            strokeWidth="1"
          />
        ))}
        <path
          d="M 44 182 Q 158 112 280 84 T 516 42 L 516 68 Q 358 94 280 110 T 44 196 Z"
          className="fill-[#1e3a8a]/12 dark:fill-[#2563eb]/20"
        />
        <path
          d="M 44 189 Q 158 118 280 96 T 516 52"
          fill="none"
          className="stroke-[#1e3a8a] dark:stroke-[#6ea4ff]"
          strokeWidth="2.25"
        />
        <path
          d="M 44 176 Q 188 144 328 108 T 516 74"
          fill="none"
          className="stroke-[#a47e3b]/60 dark:stroke-stone-500"
          strokeWidth="1.25"
          strokeDasharray="5 5"
        />
        {[
          [44, 189],
          [124, 146],
          [204, 115],
          [280, 96],
          [362, 77],
          [440, 62],
          [516, 52],
        ].map(([cx, cy], i) => (
          <circle
            key={i}
            cx={cx}
            cy={cy}
            r="4.25"
            className="fill-[#faf8f4] stroke-[#1e3a8a] dark:fill-[#040916] dark:stroke-[#7cb2ff]"
            strokeWidth="1.9"
          />
        ))}
        <text x="44" y="28" className="fill-stone-600 font-mono text-[11px] dark:fill-stone-400">
          Predicted recovery curve · validation band
        </text>
        <text x="44" y="216" className="fill-stone-500 font-mono text-[10px] dark:fill-stone-500">
          Day 0
        </text>
        <text x="264" y="216" className="fill-stone-500 font-mono text-[10px] dark:fill-stone-500">
          Day 12
        </text>
        <text x="480" y="216" className="fill-stone-500 font-mono text-[10px] dark:fill-stone-500">
          Day 24
        </text>
      </svg>
    );
  }

  if (id === 'volttrack') {
    const panels = [
      { label: 'Panel A-01', state: 'Locked Out', y: 46, active: true },
      { label: 'Feeder B-04', state: 'Isolated', y: 96, active: false },
      { label: 'Switch C-02', state: 'Energized', y: 146, active: false },
    ];
    return (
      <svg
        viewBox="0 0 380 220"
        className="h-full w-auto max-w-full"
        role="img"
        aria-label="Lockout Tagout panel clearance diagram for VoltTrack Pro"
      >
        <text x="24" y="28" className="fill-stone-600 font-mono text-[11px] dark:fill-stone-400">
          LOTO clearance state board
        </text>
        {panels.map((p) => (
          <g key={p.label}>
            <rect
              x="24"
              y={p.y}
              width="332"
              height="38"
              rx="7"
              className="fill-white/85 stroke-stone-900/12 dark:fill-white/[0.04] dark:stroke-white/12"
              strokeWidth="1"
            />
            <text
              x="40"
              y={p.y + 23}
              className="fill-stone-900 font-mono text-[12px] font-medium dark:fill-stone-100"
            >
              {p.label}
            </text>
            <text
              x="260"
              y={p.y + 23}
              textAnchor="end"
              className={`font-mono text-[11px] ${
                p.active
                  ? 'fill-[#1e3a8a] font-medium dark:fill-[#7db0ff]'
                  : 'fill-stone-500 dark:fill-stone-400'
              }`}
            >
              {p.state}
            </text>
            <rect
              x="278"
              y={p.y + 11}
              width="62"
              height="16"
              rx="4"
              className={
                p.active
                  ? 'fill-[#1e3a8a] dark:fill-[#2563eb]'
                  : 'fill-stone-200/80 dark:fill-white/10'
              }
            />
            <rect
              x={p.active ? 318 : 282}
              y={p.y + 14}
              width="18"
              height="10"
              rx="2"
              className="fill-white dark:fill-[#040916]"
            />
          </g>
        ))}
        <text x="24" y="206" className="fill-stone-500 font-mono text-[10px] dark:fill-stone-500">
          Offline LocalStorage · Role-based release
        </text>
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 860 220"
      className="h-full w-auto max-w-full"
      role="img"
      aria-label="Kanban collaboration board illustration for TaskStream"
    >
      <text x="28" y="28" className="fill-stone-600 font-mono text-[11px] dark:fill-stone-400">
        Project board · JWT-protected REST &amp; parameterized SQL
      </text>
      {[
        { title: 'Todo', x: 28, cards: [48, 108] },
        { title: 'In Progress', x: 308, cards: [48, 108] },
        { title: 'Done', x: 588, cards: [48] },
      ].map((col, colIdx) => (
        <g key={col.title}>
          <rect
            x={col.x}
            y="42"
            width="244"
            height="140"
            rx="10"
            className="fill-white/65 stroke-stone-900/12 dark:fill-white/[0.03] dark:stroke-white/10"
            strokeWidth="1"
          />
          <text
            x={col.x + 16}
            y="62"
            className="fill-stone-700 font-sans text-[11px] font-semibold dark:fill-stone-300"
          >
            {col.title}
          </text>
          {col.cards.map((offset, cardIdx) => {
            const top = 26 + offset;
            const highlight = colIdx === 1 && cardIdx === 0;
            return (
              <g key={cardIdx}>
                <rect
                  x={col.x + 14}
                  y={top}
                  width="216"
                  height="42"
                  rx="7"
                  className={
                    highlight
                      ? 'fill-[#1e3a8a] stroke-[#1e3a8a] dark:fill-[#1d4ed8] dark:stroke-[#60a5fa]'
                      : 'fill-white/95 stroke-stone-900/10 dark:fill-white/[0.05] dark:stroke-white/10'
                  }
                  strokeWidth="1"
                />
                <rect
                  x={col.x + 26}
                  y={top + 12}
                  width="124"
                  height="7"
                  rx="2"
                  className={
                    highlight
                      ? 'fill-white/90 dark:fill-[#050b18]/85'
                      : 'fill-stone-800/75 dark:fill-stone-200/80'
                  }
                />
                <rect
                  x={col.x + 26}
                  y={top + 25}
                  width="76"
                  height="5"
                  rx="2"
                  className={
                    highlight
                      ? 'fill-white/60 dark:fill-[#050b18]/55'
                      : 'fill-[#a47e3b]/40 dark:fill-stone-600'
                  }
                />
              </g>
            );
          })}
        </g>
      ))}
      <text x="28" y="208" className="fill-stone-500 font-mono text-[10px] dark:fill-stone-500">
        SELECT id, title, assignee, status FROM tasks WHERE status = $1 ORDER BY id DESC;
      </text>
    </svg>
  );
}
