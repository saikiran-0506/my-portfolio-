import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildMailtoHref,
  buildParameterizedQueryPreview,
  canTransitionLoto,
  computeDpLattice,
  computeShortestPath,
  filterAndSearchTasks,
  filterProjects,
  nextTaskStatus,
  predictRecoveryDays,
  validateContactForm,
  type SandboxTask,
} from './portfolioLogic';
import { PROJECTS } from '../data/profile';

test('predictRecoveryDays increases with severity and decreases with adherence', () => {
  const mild = predictRecoveryDays({ age: 28, severity: 2, comorbidities: 0, adherence: 90 });
  const severe = predictRecoveryDays({ age: 62, severity: 8, comorbidities: 2, adherence: 45 });

  assert.ok(severe.days > mild.days);
  assert.ok(mild.lowDays < mild.days && mild.highDays > mild.days);
  assert.equal(mild.curve.length, 7);
  assert.equal(mild.riskBand, 'Routine');
  assert.equal(severe.riskBand, 'Extended');
});

test('predictRecoveryDays clamps out-of-range inputs safely', () => {
  const low = predictRecoveryDays({ age: 5, severity: -3, comorbidities: -1, adherence: 150 });
  const high = predictRecoveryDays({ age: 140, severity: 99, comorbidities: 12, adherence: -20 });

  assert.ok(low.days >= 4);
  assert.ok(high.days <= 64);
});

test('computeShortestPath navigates around walls and detects unreachable targets', () => {
  const walls = new Set(['0,1', '1,1', '2,1']);
  const openResult = computeShortestPath(
    4,
    4,
    walls,
    { row: 0, col: 0 },
    { row: 0, col: 3 }
  );
  assert.equal(openResult.found, true);
  assert.ok(openResult.path.length > 4);
  assert.deepEqual(openResult.path[0], { row: 0, col: 0 });
  assert.deepEqual(openResult.path[openResult.path.length - 1], { row: 0, col: 3 });

  const blockedWalls = new Set(['0,1', '1,0']);
  const blockedResult = computeShortestPath(
    3,
    3,
    blockedWalls,
    { row: 0, col: 0 },
    { row: 2, col: 2 }
  );
  assert.equal(blockedResult.found, false);
  assert.equal(blockedResult.path.length, 0);
});

test('computeDpLattice counts unique monotone paths accurately', () => {
  const dp = computeDpLattice(3, 3, new Set());
  assert.equal(dp[2][2], 6);

  const dpWithBlock = computeDpLattice(3, 3, new Set(['1,1']));
  assert.equal(dpWithBlock[2][2], 2);
});

test('canTransitionLoto enforces role-based clearance on lockout release', () => {
  assert.equal(canTransitionLoto('Field Tech', 'Energized', 'Locked Out').allowed, true);
  const techUnlock = canTransitionLoto('Field Tech', 'Locked Out', 'Energized');
  assert.equal(techUnlock.allowed, false);
  assert.ok(techUnlock.reason && techUnlock.reason.length > 0);

  assert.equal(canTransitionLoto('Supervisor', 'Locked Out', 'Energized').allowed, true);
  assert.equal(canTransitionLoto('Admin', 'Locked Out', 'Isolated').allowed, true);
});

test('task filtering, cycling, and parameterized SQL preview stay consistent', () => {
  const tasks: SandboxTask[] = [
    { id: 'T-101', title: 'Build JWT middleware', assignee: 'Sai', status: 'In Progress', priority: 'High' },
    { id: 'T-102', title: 'Optimize SQL index', assignee: 'Kiran', status: 'Todo', priority: 'Medium' },
    { id: 'T-103', title: 'Verify debounced input', assignee: 'Sai', status: 'Done', priority: 'Low' },
  ];

  assert.equal(filterAndSearchTasks(tasks, 'All', '').length, 3);
  assert.equal(filterAndSearchTasks(tasks, 'In Progress', '').length, 1);
  assert.equal(filterAndSearchTasks(tasks, 'All', 'sql').length, 1);
  assert.equal(nextTaskStatus('Todo'), 'In Progress');
  assert.equal(nextTaskStatus('In Progress'), 'Done');
  assert.equal(nextTaskStatus('Done'), 'Todo');

  const query = buildParameterizedQueryPreview('Todo', 'index');
  assert.equal(query.sql.includes('$1'), true);
  assert.equal(query.sql.includes('$2'), true);
  assert.equal(query.sql.includes('index'), false);
  assert.deepEqual(query.params, ['Todo', '%index%']);
});

test('filterProjects narrows results by category', () => {
  assert.equal(filterProjects(PROJECTS, 'all').length, 3);
  assert.equal(filterProjects(PROJECTS, 'ml').length, 1);
  assert.equal(filterProjects(PROJECTS, 'field')[0].id, 'volttrack');
  assert.equal(filterProjects(PROJECTS, 'fullstack')[0].id, 'taskstream');
});

test('validateContactForm flags missing/invalid fields and builds mailto href', () => {
  const invalid = validateContactForm({ name: 'A', email: 'bad', message: 'hi' });
  assert.ok(invalid.name);
  assert.ok(invalid.email);
  assert.ok(invalid.message);

  const valid = { name: 'Hiring Team', email: 'hr@example.com', message: 'Would love to connect about a junior role.' };
  assert.deepEqual(validateContactForm(valid), {});
  const href = buildMailtoHref('saikirandulla1@gmail.com', valid);
  assert.ok(href.startsWith('mailto:saikirandulla1@gmail.com?'));
  assert.ok(href.includes('Hiring%20Team'));
});
