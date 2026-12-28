export type QuizTopic = 'all' | 'dsa' | 'web' | 'ml';

export interface QuizQuestion {
  id: string;
  topic: Exclude<QuizTopic, 'all'>;
  topicLabel: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface OutputChallenge {
  id: string;
  language: 'Python' | 'JavaScript' | 'SQL';
  title: string;
  code: string;
  prompt: string;
  options: [string, string, string, string];
  correctIndex: 0 | 1 | 2 | 3;
  explanation: string;
}

export interface BlitzStatement {
  id: string;
  category: string;
  statement: string;
  answer: boolean;
  explanation: string;
}

export const QUIZ_QUESTIONS: QuizQuestion[] = [
  {
    id: 'q-bfs-shortest',
    topic: 'dsa',
    topicLabel: 'DSA & Logic',
    prompt: 'Which graph traversal guarantees the shortest path in an unweighted grid?',
    options: [
      'Depth-First Search (DFS)',
      'Breadth-First Search (BFS)',
      'Pre-order tree traversal',
      'Topological sort',
    ],
    correctIndex: 1,
    explanation:
      'BFS explores nodes level by level, so the first time it reaches the target is guaranteed to use the fewest edges.',
  },
  {
    id: 'q-bst-inorder',
    topic: 'dsa',
    topicLabel: 'DSA & Logic',
    prompt: 'In what order does an in-order traversal visit a valid Binary Search Tree?',
    options: [
      'Descending sorted order',
      'Level by level from root',
      'Ascending sorted order',
      'Leaves first, then root',
    ],
    correctIndex: 2,
    explanation:
      'Visiting left subtree, node, then right subtree yields every key in ascending sorted order.',
  },
  {
    id: 'q-dp-overlap',
    topic: 'dsa',
    topicLabel: 'DSA & Logic',
    prompt: 'Which two properties tell you a problem is a strong candidate for dynamic programming?',
    options: [
      'Random access and pointer arithmetic',
      'Overlapping subproblems and optimal substructure',
      'Weighted edges and negative cycles',
      'Constant space and lazy evaluation',
    ],
    correctIndex: 1,
    explanation:
      'Caching answers to repeated subproblems lets DP build the global optimum efficiently from smaller optimal states.',
  },
  {
    id: 'q-sql-param',
    topic: 'web',
    topicLabel: 'Web & SQL',
    prompt: 'Why use parameterized SQL queries ($1, ?) instead of string concatenation?',
    options: [
      'They bypass database indexes for speed',
      'They prevent SQL injection by separating code from data',
      'They automatically encrypt table backups',
      'They replace the need for foreign keys',
    ],
    correctIndex: 1,
    explanation:
      'Database drivers bind parameter values strictly as data, so untrusted input cannot alter SQL syntax.',
  },
  {
    id: 'q-jwt-purpose',
    topic: 'web',
    topicLabel: 'Web & SQL',
    prompt: 'In a REST API using JWT authentication, how does the server verify a signed token?',
    options: [
      'By re-querying the password hash on every GET call',
      'By checking its cryptographic signature against the server key',
      'By decoding the Base64 header alone',
      'By asking the browser cookie jar for confirmation',
    ],
    correctIndex: 1,
    explanation:
      'Verifying the HMAC or asymmetric signature proves the payload has not been tampered with after issuance.',
  },
  {
    id: 'q-debounce',
    topic: 'web',
    topicLabel: 'Web & SQL',
    prompt: 'What does debouncing a search input in React help prevent?',
    options: [
      'Stale CSS animations during theme toggles',
      'Firing redundant API or filter calls on every single keystroke',
      'Duplicate primary keys in local SQL tables',
      'Memory leaks in static HTML pages',
    ],
    correctIndex: 1,
    explanation:
      'Debouncing waits until typing pauses briefly before triggering expensive network requests or list filtering.',
  },
  {
    id: 'q-react-memo',
    topic: 'web',
    topicLabel: 'Web & SQL',
    prompt: 'Why do React list items need a stable, unique key prop?',
    options: [
      'To encrypt props passed to child components',
      'To help React reconcile which items changed, moved, or were removed',
      'To expose DOM nodes on window for debugging',
      'To disable re-renders across sibling components',
    ],
    correctIndex: 1,
    explanation:
      'Stable keys preserve component identity and state cleanly across insertions, deletions, and sorting.',
  },
  {
    id: 'q-ml-validation',
    topic: 'ml',
    topicLabel: 'Python & ML',
    prompt: 'Why evaluate a regression model on a held-out validation set instead of training data alone?',
    options: [
      'To make training run on fewer CPU cores',
      'To detect overfitting and measure generalization to unseen inputs',
      'To guarantee zero prediction error in production',
      'To convert continuous targets into binary labels',
    ],
    correctIndex: 1,
    explanation:
      'A model can memorize training rows; validation performance reveals how accurately it predicts new cases.',
  },
  {
    id: 'q-ml-pandas',
    topic: 'ml',
    topicLabel: 'Python & ML',
    prompt: 'Which Scikit-learn metric measures average absolute difference between predicted and actual days?',
    options: [
      'Mean Absolute Error (MAE)',
      'Confusion Matrix Accuracy',
      'F1 Macro Score',
      'Cross-Entropy Loss',
    ],
    correctIndex: 0,
    explanation:
      'MAE averages |predicted − actual| directly in the original unit (such as recovery days).',
  },
  {
    id: 'q-py-dict',
    topic: 'ml',
    topicLabel: 'Python & ML',
    prompt: 'What is the average time complexity of looking up a key in a Python dictionary?',
    options: ['O(n log n)', 'O(n)', 'O(log n)', 'O(1)'],
    correctIndex: 3,
    explanation:
      'Python dicts are hash tables, so key lookup takes constant time on average.',
  },
];

export const OUTPUT_CHALLENGES: OutputChallenge[] = [
  {
    id: 'out-py-slice',
    language: 'Python',
    title: 'List Slicing Step',
    code: `nums = [10, 20, 30, 40, 50]
print(nums[1::2])`,
    prompt: 'What does Python print?',
    options: ['[10, 30, 50]', '[20, 40]', '[20, 30, 40]', '[40, 20]'],
    correctIndex: 1,
    explanation:
      'Starting at index 1 (20) and stepping by 2 picks indices 1 and 3, producing [20, 40].',
  },
  {
    id: 'out-js-const-ref',
    language: 'JavaScript',
    title: 'Chained Array Pipeline',
    code: `const res = [1, 2, 3, 4]
  .filter(n => n % 2 === 0)
  .map(n => n * 3);
console.log(res.join('-'));`,
    prompt: 'What gets logged?',
    options: ['2-4', '3-6-9-12', '6-12', '12-6'],
    correctIndex: 2,
    explanation:
      'filter keeps [2, 4], map multiplies each by 3 to get [6, 12], and join formats them as "6-12".',
  },
  {
    id: 'out-py-dict-get',
    language: 'Python',
    title: 'Safe Dictionary Lookup',
    code: `counts = {"todo": 2, "done": 1}
print(counts.get("blocked", 0) + counts["todo"])`,
    prompt: 'What is printed?',
    options: ['KeyError', 'None', '2', '3'],
    correctIndex: 2,
    explanation:
      '.get("blocked", 0) safely returns the default 0 instead of raising KeyError, so 0 + 2 = 2.',
  },
  {
    id: 'out-sql-null',
    language: 'SQL',
    title: 'COUNT with NULL Values',
    code: `-- table scores(val): (10), (NULL), (20), (NULL)
SELECT COUNT(*), COUNT(val) FROM scores;`,
    prompt: 'Which pair of numbers does SQL return?',
    options: ['4, 4', '2, 2', '4, 2', '2, 4'],
    correctIndex: 2,
    explanation:
      'COUNT(*) counts all 4 rows, whereas COUNT(val) skips NULL values and returns 2.',
  },
  {
    id: 'out-js-loop-closure',
    language: 'JavaScript',
    title: 'Block Scope vs Function Scope',
    code: `let sum = 0;
for (let i = 1; i <= 3; i++) {
  sum += i;
}
console.log(sum, typeof sum);`,
    prompt: 'What does this log?',
    options: ['3 "number"', '6 "number"', '6 "string"', 'ReferenceError'],
    correctIndex: 1,
    explanation:
      '1 + 2 + 3 equals 6, and typeof 6 evaluates to "number".',
  },
  {
    id: 'out-py-fib-dp',
    language: 'Python',
    title: 'Dynamic Grid Paths',
    code: `dp = [[1, 1, 1], [1, 0, 0]]
for c in range(1, 3):
  dp[1][c] = dp[0][c] + dp[1][c-1]
print(dp[1][2])`,
    prompt: 'What value ends up at dp[1][2]?',
    options: ['2', '3', '4', '6'],
    correctIndex: 1,
    explanation:
      'dp[1][1] becomes 1+1 = 2, then dp[1][2] becomes 1+2 = 3 unique paths down/right.',
  },
];

export const BLITZ_STATEMENTS: BlitzStatement[] = [
  {
    id: 'b-stack-lifo',
    category: 'DSA',
    statement: 'A stack follows Last-In, First-Out (LIFO) ordering.',
    answer: true,
    explanation: 'The most recently pushed item is always popped first.',
  },
  {
    id: 'b-http-get',
    category: 'REST',
    statement: 'HTTP GET requests should be used to delete records in a production REST API.',
    answer: false,
    explanation: 'GET should be safe and idempotent; use DELETE for removals.',
  },
  {
    id: 'b-sql-like',
    category: 'SQL',
    statement: 'Parameterized queries eliminate the risk of SQL injection in bound values.',
    answer: true,
    explanation: 'Bound parameters are treated strictly as literal data, never SQL commands.',
  },
  {
    id: 'b-git-branch',
    category: 'Tools',
    statement: 'Creating a new Git branch duplicates the entire repository history into a second folder.',
    answer: false,
    explanation: 'A Git branch is simply a lightweight pointer to a commit.',
  },
  {
    id: 'b-bfs-queue',
    category: 'DSA',
    statement: 'Breadth-First Search typically uses a queue data structure.',
    answer: true,
    explanation: 'A FIFO queue guarantees vertices are visited in increasing distance order.',
  },
  {
    id: 'b-js-strict',
    category: 'JavaScript',
    statement: 'In JavaScript, === compares both value and type without implicit coercion.',
    answer: true,
    explanation: 'For example, 5 === "5" is false while 5 == "5" is true.',
  },
  {
    id: 'b-localstorage-size',
    category: 'Web',
    statement: 'Browser LocalStorage automatically syncs user data across different devices and browsers.',
    answer: false,
    explanation: 'LocalStorage stays strictly local to the current browser profile and origin.',
  },
  {
    id: 'b-ml-overfit',
    category: 'ML',
    statement: 'Overfitting happens when a model performs poorly on training data but brilliantly on unseen data.',
    answer: false,
    explanation: 'Overfitting is the opposite: very strong training fit with weaker unseen generalization.',
  },
  {
    id: 'b-py-tuple',
    category: 'Python',
    statement: 'Python tuples are immutable sequences once created.',
    answer: true,
    explanation: 'You cannot reassign, append, or remove elements of an existing tuple.',
  },
  {
    id: 'b-binary-search',
    category: 'DSA',
    statement: 'Binary search requires the target array to be sorted first.',
    answer: true,
    explanation: 'Without sorted ordering, discarding half the search space can skip the target.',
  },
  {
    id: 'b-css-flex',
    category: 'CSS',
    statement: 'CSS Grid is strictly limited to one-dimensional rows only.',
    answer: false,
    explanation: 'Grid handles two-dimensional rows and columns together; Flexbox is one-dimensional.',
  },
  {
    id: 'b-jwt-encrypt',
    category: 'Security',
    statement: 'A standard signed JWT payload is hidden and unreadable to the client.',
    answer: false,
    explanation: 'Standard JWS tokens are Base64URL-encoded and readable; signatures only prevent tampering.',
  },
];

export function filterQuizQuestions(
  questions: QuizQuestion[],
  topic: QuizTopic
): QuizQuestion[] {
  if (topic === 'all') return questions;
  return questions.filter((q) => q.topic === topic);
}

export function evaluateChoiceAnswer(params: {
  selectedIndex: number;
  correctIndex: number;
  currentScore: number;
  currentStreak: number;
  currentBestStreak: number;
  basePoints?: number;
}): {
  isCorrect: boolean;
  pointsAwarded: number;
  score: number;
  streak: number;
  bestStreak: number;
} {
  const basePoints = params.basePoints ?? 100;
  const isCorrect = params.selectedIndex === params.correctIndex;
  if (!isCorrect) {
    return {
      isCorrect: false,
      pointsAwarded: 0,
      score: params.currentScore,
      streak: 0,
      bestStreak: params.currentBestStreak,
    };
  }
  const streak = params.currentStreak + 1;
  const pointsAwarded = basePoints + Math.min(streak - 1, 4) * 25;
  return {
    isCorrect: true,
    pointsAwarded,
    score: params.currentScore + pointsAwarded,
    streak,
    bestStreak: Math.max(params.currentBestStreak, streak),
  };
}

export function evaluateBlitzAnswer(params: {
  guess: boolean;
  actual: boolean;
  currentScore: number;
  currentStreak: number;
  currentBestStreak: number;
}): {
  isCorrect: boolean;
  pointsDelta: number;
  score: number;
  streak: number;
  bestStreak: number;
} {
  const isCorrect = params.guess === params.actual;
  if (!isCorrect) {
    return {
      isCorrect: false,
      pointsDelta: 0,
      score: params.currentScore,
      streak: 0,
      bestStreak: params.currentBestStreak,
    };
  }
  const streak = params.currentStreak + 1;
  const pointsDelta = 10 + Math.min(streak - 1, 5) * 5;
  return {
    isCorrect: true,
    pointsDelta,
    score: params.currentScore + pointsDelta,
    streak,
    bestStreak: Math.max(params.currentBestStreak, streak),
  };
}

export function computeAccuracyPercent(correct: number, total: number): number {
  if (total <= 0) return 0;
  return Math.round((correct / total) * 100);
}
