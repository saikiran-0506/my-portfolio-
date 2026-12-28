import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BLITZ_STATEMENTS,
  OUTPUT_CHALLENGES,
  QUIZ_QUESTIONS,
  computeAccuracyPercent,
  evaluateBlitzAnswer,
  evaluateChoiceAnswer,
  filterQuizQuestions,
} from './gamesLogic';

test('all question banks contain valid indices and non-empty prompts/explanations', () => {
  assert.ok(QUIZ_QUESTIONS.length >= 8);
  for (const q of QUIZ_QUESTIONS) {
    assert.ok(q.prompt.trim().length > 0);
    assert.equal(q.options.length, 4);
    assert.ok(q.correctIndex >= 0 && q.correctIndex <= 3);
    assert.ok(q.explanation.trim().length > 0);
  }

  assert.ok(OUTPUT_CHALLENGES.length >= 5);
  for (const c of OUTPUT_CHALLENGES) {
    assert.ok(c.code.trim().length > 0);
    assert.equal(c.options.length, 4);
    assert.ok(c.correctIndex >= 0 && c.correctIndex <= 3);
    assert.ok(c.explanation.trim().length > 0);
  }

  assert.ok(BLITZ_STATEMENTS.length >= 10);
  for (const s of BLITZ_STATEMENTS) {
    assert.ok(s.statement.trim().length > 0);
    assert.equal(typeof s.answer, 'boolean');
    assert.ok(s.explanation.trim().length > 0);
  }
});

test('filterQuizQuestions filters cleanly by topic', () => {
  assert.equal(filterQuizQuestions(QUIZ_QUESTIONS, 'all').length, QUIZ_QUESTIONS.length);
  const dsa = filterQuizQuestions(QUIZ_QUESTIONS, 'dsa');
  assert.ok(dsa.length > 0);
  assert.ok(dsa.every((q) => q.topic === 'dsa'));
  const web = filterQuizQuestions(QUIZ_QUESTIONS, 'web');
  assert.ok(web.length > 0);
  assert.ok(web.every((q) => q.topic === 'web'));
  const ml = filterQuizQuestions(QUIZ_QUESTIONS, 'ml');
  assert.ok(ml.length > 0);
  assert.ok(ml.every((q) => q.topic === 'ml'));
});

test('evaluateChoiceAnswer scales streak bonus and resets streak on miss', () => {
  const r1 = evaluateChoiceAnswer({
    selectedIndex: 1,
    correctIndex: 1,
    currentScore: 0,
    currentStreak: 0,
    currentBestStreak: 0,
  });
  assert.equal(r1.isCorrect, true);
  assert.equal(r1.pointsAwarded, 100);
  assert.equal(r1.score, 100);
  assert.equal(r1.streak, 1);

  const r2 = evaluateChoiceAnswer({
    selectedIndex: 2,
    correctIndex: 2,
    currentScore: r1.score,
    currentStreak: r1.streak,
    currentBestStreak: r1.bestStreak,
  });
  assert.equal(r2.isCorrect, true);
  assert.equal(r2.pointsAwarded, 125);
  assert.equal(r2.score, 225);
  assert.equal(r2.bestStreak, 2);

  const miss = evaluateChoiceAnswer({
    selectedIndex: 0,
    correctIndex: 2,
    currentScore: r2.score,
    currentStreak: r2.streak,
    currentBestStreak: r2.bestStreak,
  });
  assert.equal(miss.isCorrect, false);
  assert.equal(miss.score, 225);
  assert.equal(miss.streak, 0);
  assert.equal(miss.bestStreak, 2);
});

test('evaluateBlitzAnswer calculates combo bonuses and preserves best streak', () => {
  const hit1 = evaluateBlitzAnswer({
    guess: true,
    actual: true,
    currentScore: 0,
    currentStreak: 0,
    currentBestStreak: 0,
  });
  assert.equal(hit1.score, 10);
  assert.equal(hit1.streak, 1);

  const hit2 = evaluateBlitzAnswer({
    guess: false,
    actual: false,
    currentScore: hit1.score,
    currentStreak: hit1.streak,
    currentBestStreak: hit1.bestStreak,
  });
  assert.equal(hit2.score, 25);
  assert.equal(hit2.streak, 2);

  const miss = evaluateBlitzAnswer({
    guess: true,
    actual: false,
    currentScore: hit2.score,
    currentStreak: hit2.streak,
    currentBestStreak: hit2.bestStreak,
  });
  assert.equal(miss.isCorrect, false);
  assert.equal(miss.score, 25);
  assert.equal(miss.streak, 0);
  assert.equal(miss.bestStreak, 2);
});

test('computeAccuracyPercent handles zero total safely', () => {
  assert.equal(computeAccuracyPercent(0, 0), 0);
  assert.equal(computeAccuracyPercent(3, 4), 75);
  assert.equal(computeAccuracyPercent(10, 10), 100);
});
