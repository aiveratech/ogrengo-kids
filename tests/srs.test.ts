import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialReviewState,
  isCardDue,
  scheduleNextReview,
  SRS_INTERVALS,
} from '../src/lib/srs.ts';

test('SRS interval ladder stays in the configured order', () => {
  assert.deepEqual(SRS_INTERVALS, [0, 1, 3, 7, 14, 30]);
});

test('new cards are immediately due and have zero exposure', () => {
  const card = createInitialReviewState('word-red');
  assert.equal(card.vocabId, 'word-red');
  assert.equal(card.exposures, 0);
  assert.equal(card.retentionScore, 0);
  assert.equal(isCardDue(card), true);
});

test('good and easy ratings advance the review interval', () => {
  const initial = createInitialReviewState('word-blue');
  const good = scheduleNextReview(initial, 'word-blue', 'good', 1200);
  const easy = scheduleNextReview(good, 'word-blue', 'easy', 900);
  assert.equal(good.intervalDays, 1);
  assert.equal(easy.intervalDays, 7);
  assert.equal(easy.exposures, 2);
  assert.equal(easy.correctCount, 2);
  assert.ok(easy.retentionScore > good.retentionScore);
});

test('again resets interval and increases incorrect count', () => {
  const initial = createInitialReviewState('word-green');
  const mastered = scheduleNextReview(initial, 'word-green', 'easy');
  const again = scheduleNextReview(mastered, 'word-green', 'again');
  assert.equal(again.intervalDays, 0);
  assert.equal(again.incorrectCount, 1);
  assert.equal(again.correctCount, 1);
});

test('due check respects nextReviewAt', () => {
  const future = {
    ...createInitialReviewState('word-yellow'),
    nextReviewAt: new Date(Date.now() + 60_000).toISOString(),
  };
  assert.equal(isCardDue(future), false);
  assert.equal(isCardDue(future, Date.now() + 61_000), true);
});

test('easeFactor genuinely scales nextReviewAt intervals and adapts ladder steps', () => {
  const baseCard = {
    ...createInitialReviewState('word-apple'),
    intervalDays: 7 as const,
    exposures: 4,
    correctCount: 3,
  };
  const lowEaseCard = { ...baseCard, easeFactor: 1.5 };
  const highEaseCard = { ...baseCard, easeFactor: 2.9 };

  const hardNext = scheduleNextReview(lowEaseCard, 'word-apple', 'hard', 2500);
  const easyGoodNext = scheduleNextReview(highEaseCard, 'word-apple', 'good', 1000);

  // Low ease pulls back a rung on 'hard', while high ease accelerates on 'good'
  assert.equal(hardNext.intervalDays, 3);
  assert.equal(easyGoodNext.intervalDays, 30);

  // Even at identical intervalDays (e.g. 3 days), lower easeFactor schedules sooner than higher easeFactor
  const lowAt3 = scheduleNextReview({ ...baseCard, intervalDays: 3, easeFactor: 1.6 }, 'word-cat', 'good', 1500);
  const highAt3 = scheduleNextReview({ ...baseCard, intervalDays: 3, easeFactor: 2.7 }, 'word-cat', 'good', 1500);
  assert.ok(
    new Date(lowAt3.nextReviewAt).getTime() < new Date(highAt3.nextReviewAt).getTime(),
    'Lower easeFactor must schedule an earlier nextReviewAt than higher easeFactor'
  );
});

