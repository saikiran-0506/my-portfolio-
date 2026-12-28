import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEV_QUOTES,
  MEMORY_PAIRS,
  averageReactionMs,
  bitsToDecimal,
  classifyReactionMs,
  createBinaryPuzzle,
  createMemoryDeck,
  filterQuotesByTheme,
  isMemoryDeckComplete,
  isMemoryPairMatch,
  stepQuoteIndex,
  toggleBitAt,
} from './quotesAndMiniGames';

test('quotes data is valid and theme filtering & wrap-around stepping work', () => {
  assert.ok(DEV_QUOTES.length >= 6);
  for (const q of DEV_QUOTES) {
    assert.ok(q.text.trim().length > 0);
    assert.ok(q.author.trim().length > 0);
  }
  assert.equal(filterQuotesByTheme(DEV_QUOTES, 'all').length, DEV_QUOTES.length);
  const craft = filterQuotesByTheme(DEV_QUOTES, 'craft');
  assert.ok(craft.length > 0 && craft.every((q) => q.theme === 'craft'));
  assert.equal(stepQuoteIndex(0, 5, -1), 4);
  assert.equal(stepQuoteIndex(4, 5, 1), 0);
  assert.equal(stepQuoteIndex(2, 0, 1), 0);
});

test('memory deck creates valid shuffled pairs and evaluates matches cleanly', () => {
  const deck = createMemoryDeck(() => 0.42);
  assert.equal(deck.length, MEMORY_PAIRS.length * 2);
  assert.equal(isMemoryDeckComplete(deck), false);

  const pairId = deck[0].pairId;
  const partnerIdx = deck.findIndex((c, i) => i !== 0 && c.pairId === pairId);
  assert.ok(partnerIdx > 0);
  assert.equal(isMemoryPairMatch(deck, 0, partnerIdx), true);
  assert.equal(isMemoryPairMatch(deck, 0, 0), false);

  const allMatched = deck.map((c) => ({ ...c, matched: true }));
  assert.equal(isMemoryDeckComplete(allMatched), true);
});

test('binary puzzle conversion, toggling, and streak difficulty scaling work', () => {
  assert.equal(bitsToDecimal([1, 0, 1, 1]), 11);
  assert.equal(bitsToDecimal([0, 0, 0, 0]), 0);
  assert.deepEqual(toggleBitAt([0, 1, 0, 1], 0), [1, 1, 0, 1]);
  assert.deepEqual(toggleBitAt([1, 1, 0, 1], 1), [1, 0, 0, 1]);

  const easy = createBinaryPuzzle(0, () => 0);
  assert.equal(easy.bitCount, 4);
  assert.ok(easy.target >= 2 && easy.target <= 15);

  const hard = createBinaryPuzzle(5, () => 0.99);
  assert.equal(hard.bitCount, 5);
  assert.ok(hard.target >= 5 && hard.target <= 31);
});

test('reaction time classification and averaging handle normal and empty lists', () => {
  assert.equal(classifyReactionMs(195), 'Lightning');
  assert.equal(classifyReactionMs(265), 'Sharp');
  assert.equal(classifyReactionMs(360), 'Steady');
  assert.equal(classifyReactionMs(500), 'Relaxed');
  assert.equal(averageReactionMs([]), 0);
  assert.equal(averageReactionMs([200, 250, 300]), 250);
});
