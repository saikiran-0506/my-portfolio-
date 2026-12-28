import type { ProjectCategory, ProjectItem } from '../data/profile';

export interface RecoveryInput {
  age: number;
  severity: number; // 1 (mild) to 10 (critical)
  comorbidities: number; // 0 to 4
  adherence: number; // 20 to 100 (%)
}

export interface RecoveryPoint {
  day: number;
  mobility: number;
  upper: number;
  lower: number;
}

export interface RecoveryEstimate {
  days: number;
  lowDays: number;
  highDays: number;
  riskBand: 'Routine' | 'Moderate' | 'Extended';
  curve: RecoveryPoint[];
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function predictRecoveryDays(input: RecoveryInput): RecoveryEstimate {
  const age = clamp(input.age, 18, 90);
  const severity = clamp(input.severity, 1, 10);
  const comorbidities = clamp(Math.round(input.comorbidities), 0, 4);
  const adherence = clamp(input.adherence, 20, 100);

  // Deterministic linear regression-style estimator for the interactive demo
  const base = 4.5;
  const ageTerm = (age - 20) * 0.14;
  const severityTerm = severity * 2.85;
  const comorbidityTerm = comorbidities * 3.6;
  const adherenceBonus = ((adherence - 50) / 50) * 4.2;

  const rawDays = base + ageTerm + severityTerm + comorbidityTerm - adherenceBonus;
  const days = Math.round(clamp(rawDays, 4, 64));
  const uncertainty = Math.max(2, Math.round(days * 0.14));
  const lowDays = Math.max(2, days - uncertainty);
  const highDays = days + uncertainty;

  const riskBand: RecoveryEstimate['riskBand'] =
    days <= 16 ? 'Routine' : days <= 32 ? 'Moderate' : 'Extended';

  const curve: RecoveryPoint[] = [];
  const steps = 6;
  for (let i = 0; i <= steps; i += 1) {
    const ratio = i / steps;
    const day = Math.round(ratio * days);
    // Logistic-like recovery progress curve (0 to 100% functional baseline)
    const k = 1 - Math.pow(1 - ratio, 2.2);
    const mobility = Math.round(clamp(14 + k * 84, 14, 98));
    const upper = Math.round(clamp(mobility + (1 - ratio * 0.3) * 8, mobility, 100));
    const lower = Math.round(clamp(mobility - (1 - ratio * 0.25) * 9, 8, mobility));
    curve.push({ day, mobility, upper, lower });
  }

  return { days, lowDays, highDays, riskBand, curve };
}

export interface GridCoord {
  row: number;
  col: number;
}

export interface PathResult {
  visited: GridCoord[];
  path: GridCoord[];
  found: boolean;
}

function keyOf(r: number, c: number): string {
  return `${r},${c}`;
}

export function computeShortestPath(
  rows: number,
  cols: number,
  walls: Set<string>,
  start: GridCoord,
  end: GridCoord
): PathResult {
  const queue: GridCoord[] = [start];
  const visited: GridCoord[] = [];
  const seen = new Set<string>([keyOf(start.row, start.col)]);
  const parent = new Map<string, string>();
  const dirs: GridCoord[] = [
    { row: 0, col: 1 },
    { row: 1, col: 0 },
    { row: 0, col: -1 },
    { row: -1, col: 0 },
  ];

  let found = false;

  while (queue.length > 0) {
    const current = queue.shift()!;
    visited.push(current);

    if (current.row === end.row && current.col === end.col) {
      found = true;
      break;
    }

    for (const d of dirs) {
      const nr = current.row + d.row;
      const nc = current.col + d.col;
      const k = keyOf(nr, nc);
      if (nr < 0 || nr >= rows || nc < 0 || nc >= cols) continue;
      if (seen.has(k)) continue;
      if (walls.has(k) && !(nr === end.row && nc === end.col)) continue;
      seen.add(k);
      parent.set(k, keyOf(current.row, current.col));
      queue.push({ row: nr, col: nc });
    }
  }

  const path: GridCoord[] = [];
  if (found) {
    let cursor = keyOf(end.row, end.col);
    const startKey = keyOf(start.row, start.col);
    while (cursor !== startKey) {
      const [r, c] = cursor.split(',').map(Number);
      path.unshift({ row: r, col: c });
      const prev = parent.get(cursor);
      if (!prev) break;
      cursor = prev;
    }
    path.unshift(start);
  }

  return { visited, path, found };
}

export function computeDpLattice(rows: number, cols: number, blocked: Set<string>): number[][] {
  const dp: number[][] = Array.from({ length: rows }, () => Array(cols).fill(0));
  for (let r = 0; r < rows; r += 1) {
    for (let c = 0; c < cols; c += 1) {
      if (blocked.has(keyOf(r, c))) {
        dp[r][c] = 0;
        continue;
      }
      if (r === 0 && c === 0) {
        dp[r][c] = 1;
        continue;
      }
      const fromTop = r > 0 ? dp[r - 1][c] : 0;
      const fromLeft = c > 0 ? dp[r][c - 1] : 0;
      dp[r][c] = fromTop + fromLeft;
    }
  }
  return dp;
}

export type FieldRole = 'Field Tech' | 'Supervisor' | 'Admin';
export type LotoState = 'Energized' | 'Isolated' | 'Locked Out';

export interface LotoPanel {
  id: string;
  name: string;
  zone: string;
  voltage: string;
  state: LotoState;
  lockedBy: string | null;
  updatedAt: string;
}

export interface LotoTransitionCheck {
  allowed: boolean;
  reason?: string;
}

export function canTransitionLoto(
  role: FieldRole,
  currentState: LotoState,
  targetState: LotoState
): LotoTransitionCheck {
  if (currentState === targetState) {
    return { allowed: true };
  }
  if (targetState === 'Isolated' && currentState === 'Energized') {
    return { allowed: true };
  }
  if (targetState === 'Locked Out') {
    if (role === 'Field Tech' && currentState === 'Energized') {
      return { allowed: true };
    }
    return { allowed: true };
  }
  if (currentState === 'Locked Out' && targetState === 'Energized') {
    if (role === 'Field Tech') {
      return {
        allowed: false,
        reason: 'Supervisor or Admin clearance required to release a locked-out panel.',
      };
    }
    return { allowed: true };
  }
  if (currentState === 'Locked Out' && targetState === 'Isolated') {
    if (role === 'Field Tech') {
      return {
        allowed: false,
        reason: 'Field Tech cannot clear an active lockout tag without Supervisor review.',
      };
    }
    return { allowed: true };
  }
  return { allowed: true };
}

export type TaskStatus = 'Todo' | 'In Progress' | 'Done';

export interface SandboxTask {
  id: string;
  title: string;
  assignee: string;
  status: TaskStatus;
  priority: 'Low' | 'Medium' | 'High';
}

export function filterAndSearchTasks(
  tasks: SandboxTask[],
  statusFilter: 'All' | TaskStatus,
  query: string
): SandboxTask[] {
  const normalized = query.trim().toLowerCase();
  return tasks.filter((task) => {
    const matchesStatus = statusFilter === 'All' || task.status === statusFilter;
    const matchesQuery =
      normalized.length === 0 ||
      task.title.toLowerCase().includes(normalized) ||
      task.assignee.toLowerCase().includes(normalized);
    return matchesStatus && matchesQuery;
  });
}

export function nextTaskStatus(status: TaskStatus): TaskStatus {
  if (status === 'Todo') return 'In Progress';
  if (status === 'In Progress') return 'Done';
  return 'Todo';
}

export function buildParameterizedQueryPreview(
  statusFilter: 'All' | TaskStatus,
  query: string
): { sql: string; params: string[] } {
  const clauses: string[] = [];
  const params: string[] = [];

  if (statusFilter !== 'All') {
    clauses.push(`status = $${params.length + 1}`);
    params.push(statusFilter);
  }
  const trimmed = query.trim();
  if (trimmed.length > 0) {
    clauses.push(`(title ILIKE $${params.length + 1} OR assignee ILIKE $${params.length + 1})`);
    params.push(`%${trimmed}%`);
  }

  const where = clauses.length > 0 ? ` WHERE ${clauses.join(' AND ')}` : '';
  return {
    sql: `SELECT id, title, assignee, status, priority FROM tasks${where} ORDER BY id DESC;`,
    params,
  };
}

export function filterProjects(projects: ProjectItem[], category: ProjectCategory): ProjectItem[] {
  if (category === 'all') return projects;
  return projects.filter((p) => p.category === category);
}

export interface ContactDraft {
  name: string;
  email: string;
  message: string;
}

export interface ContactErrors {
  name?: string;
  email?: string;
  message?: string;
}

export function validateContactForm(draft: ContactDraft): ContactErrors {
  const errors: ContactErrors = {};
  if (draft.name.trim().length < 2) {
    errors.name = 'Please enter your name.';
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(draft.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (draft.message.trim().length < 10) {
    errors.message = 'Please include a short note (at least 10 characters).';
  }
  return errors;
}

export function buildMailtoHref(recipient: string, draft: ContactDraft): string {
  const subject = encodeURIComponent(`Portfolio Inquiry from ${draft.name.trim()}`);
  const body = encodeURIComponent(
    `${draft.message.trim()}\n\n— ${draft.name.trim()} (${draft.email.trim()})`
  );
  return `mailto:${recipient}?subject=${subject}&body=${body}`;
}
