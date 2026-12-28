export type QuoteTheme = 'all' | 'craft' | 'algorithms' | 'mindset';

export interface EngineeringQuote {
  id: string;
  text: string;
  author: string;
  role: string;
  theme: Exclude<QuoteTheme, 'all'>;
}

export const DEV_QUOTES: EngineeringQuote[] = [
  {
    id: 'q-abelson',
    text: 'Programs must be written for people to read, and only incidentally for machines to execute.',
    author: 'Harold Abelson',
    role: 'Co-author, Structure and Interpretation of Computer Programs',
    theme: 'craft',
  },
  {
    id: 'q-dijkstra',
    text: 'Simplicity is prerequisite for reliability.',
    author: 'Edsger W. Dijkstra',
    role: 'Computer Scientist & Turing Award Laureate',
    theme: 'craft',
  },
  {
    id: 'q-knuth',
    text: 'An algorithm must be seen to be believed.',
    author: 'Donald E. Knuth',
    role: 'Author, The Art of Computer Programming',
    theme: 'algorithms',
  },
  {
    id: 'q-kay',
    text: 'Simple things should be simple, complex things should be possible.',
    author: 'Alan Kay',
    role: 'Pioneer of Object-Oriented Programming',
    theme: 'craft',
  },
  {
    id: 'q-kernighan',
    text: 'Debugging is twice as hard as writing the code in the first place.',
    author: 'Brian W. Kernighan',
    role: 'Co-author, The C Programming Language',
    theme: 'mindset',
  },
  {
    id: 'q-torvalds',
    text: 'Bad programmers worry about the code. Good programmers worry about data structures and their relationships.',
    author: 'Linus Torvalds',
    role: 'Creator of Linux & Git',
    theme: 'algorithms',
  },
  {
    id: 'q-hopper',
    text: 'The most dangerous phrase in the language is, “We’ve always done it this way.”',
    author: 'Grace Hopper',
    role: 'Pioneer of Computer Programming',
    theme: 'mindset',
  },
  {
    id: 'q-beck',
    text: 'Make it work, make it right, make it fast.',
    author: 'Kent Beck',
    role: 'Creator of Extreme Programming',
    theme: 'mindset',
  },
];

export function filterQuotesByTheme(
  quotes: EngineeringQuote[],
  theme: QuoteTheme
): EngineeringQuote[] {
  if (theme === 'all') return quotes;
  return quotes.filter((q) => q.theme === theme);
}

export function stepQuoteIndex(
  currentIndex: number,
  length: number,
  direction: -1 | 1
): number {
  if (length <= 0) return 0;
  return (currentIndex + direction + length) % length;
}

// --- Small Game 1: Memory Match ---
export interface MemoryPairDefinition {
  pairId: string;
  label: string;
  hint: string;
}

export interface MemoryCard {
  uid: string;
  pairId: string;
  label: string;
  hint: string;
  matched: boolean;
}

export const MEMORY_PAIRS: MemoryPairDefinition[] = [
  { pairId: 'bfs', label: 'BFS', hint: 'Shortest path' },
  { pairId: 'sql', label: 'SQL', hint: 'Bound query' },
  { pairId: 'jwt', label: 'JWT', hint: 'Signed auth' },
  { pairId: 'dp', label: 'DP', hint: 'Cached grid' },
  { pairId: 'api', label: 'REST', hint: 'HTTP verbs' },
  { pairId: 'ml', label: 'MAE', hint: 'Model error' },
];

export function createMemoryDeck(randomFn: () => number = Math.random): MemoryCard[] {
  const deck: MemoryCard[] = [];
  for (const pair of MEMORY_PAIRS) {
    deck.push({
      uid: `${pair.pairId}-a`,
      pairId: pair.pairId,
      label: pair.label,
      hint: pair.hint,
      matched: false,
    });
    deck.push({
      uid: `${pair.pairId}-b`,
      pairId: pair.pairId,
      label: pair.label,
      hint: pair.hint,
      matched: false,
    });
  }
  for (let i = deck.length - 1; i > 0; i -= 1) {
    const j = Math.floor(randomFn() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export function isMemoryPairMatch(
  deck: MemoryCard[],
  firstIndex: number,
  secondIndex: number
): boolean {
  if (firstIndex === secondIndex) return false;
  const first = deck[firstIndex];
  const second = deck[secondIndex];
  if (!first || !second) return false;
  return first.pairId === second.pairId;
}

export function isMemoryDeckComplete(deck: MemoryCard[]): boolean {
  return deck.length > 0 && deck.every((card) => card.matched);
}

// --- Small Game 2: Binary Bits Puzzle ---
export function bitsToDecimal(bits: readonly number[]): number {
  let value = 0;
  for (const bit of bits) {
    value = value * 2 + (bit ? 1 : 0);
  }
  return value;
}

export function toggleBitAt(bits: readonly number[], index: number): number[] {
  return bits.map((bit, i) => (i === index ? (bit ? 0 : 1) : bit));
}

export function createBinaryPuzzle(
  streak: number,
  randomFn: () => number = Math.random
): { bitCount: number; target: number } {
  const bitCount = streak >= 4 ? 5 : 4;
  const max = Math.pow(2, bitCount) - 1;
  const min = streak >= 4 ? 5 : 2;
  const target = min + Math.floor(randomFn() * (max - min + 1));
  return { bitCount, target };
}

// --- Small Game 3: Starlight Reflex ---
export type ReactionRating = 'Lightning' | 'Sharp' | 'Steady' | 'Relaxed';

export function classifyReactionMs(ms: number): ReactionRating {
  if (ms < 220) return 'Lightning';
  if (ms < 300) return 'Sharp';
  if (ms < 420) return 'Steady';
  return 'Relaxed';
}

export function averageReactionMs(samples: readonly number[]): number {
  if (samples.length === 0) return 0;
  const total = samples.reduce((sum, n) => sum + n, 0);
  return Math.round(total / samples.length);
}
