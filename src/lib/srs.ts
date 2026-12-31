import type { ReviewCardState } from '../types';

// Configured ÖğrenGo Kids spaced repetition ladder: immediate, 1, 3, 7, 14, 30 days.
export const SRS_INTERVALS: Array<0 | 1 | 3 | 7 | 14 | 30> = [0, 1, 3, 7, 14, 30];

export type RecallRating = 'again' | 'hard' | 'good' | 'easy';

export function createInitialReviewState(vocabId: string): ReviewCardState {
  return {
    vocabId,
    intervalDays: 0,
    easeFactor: 2.5,
    exposures: 0,
    correctCount: 0,
    incorrectCount: 0,
    avgResponseMs: 0,
    retentionScore: 0,
    lastReviewedAt: null,
    nextReviewAt: new Date().toISOString(),
  };
}

export function scheduleNextReview(
  current: ReviewCardState | undefined,
  vocabId: string,
  rating: RecallRating,
  responseTimeMs = 2000
): ReviewCardState {
  const base = current ?? createInitialReviewState(vocabId);
  const now = new Date();
  const idx = SRS_INTERVALS.indexOf(base.intervalDays);

  let nextIdx = idx === -1 ? 0 : idx;
  let nextEase = base.easeFactor;
  let correctDelta = 0;
  let incorrectDelta = 0;

  if (rating === 'again') {
    nextIdx = 0;
    nextEase = Math.max(1.3, base.easeFactor - 0.2);
    incorrectDelta = 1;
  } else if (rating === 'hard') {
    nextIdx = Math.max(1, nextIdx);
    nextEase = Math.max(1.3, base.easeFactor - 0.08);
    correctDelta = 1;
  } else if (rating === 'good') {
    nextIdx = Math.min(SRS_INTERVALS.length - 1, nextIdx + 1);
    correctDelta = 1;
  } else {
    nextIdx = Math.min(SRS_INTERVALS.length - 1, nextIdx + 2);
    nextEase = Math.min(3.0, base.easeFactor + 0.12);
    correctDelta = 1;
  }

  const intervalDays = SRS_INTERVALS[nextIdx];
  const nextDate = new Date(now.getTime() + intervalDays * 86_400_000);
  if (intervalDays === 0) {
    // Immediate review in 2 minutes
    nextDate.setTime(now.getTime() + 120_000);
  }

  const exposures = base.exposures + 1;
  const correctCount = base.correctCount + correctDelta;
  const incorrectCount = base.incorrectCount + incorrectDelta;
  const avgResponseMs =
    base.exposures === 0
      ? Math.round(responseTimeMs)
      : Math.round((base.avgResponseMs * base.exposures + responseTimeMs) / exposures);

  const accuracyRatio = correctCount / Math.max(1, exposures);
  const intervalBonus = (nextIdx / (SRS_INTERVALS.length - 1)) * 30;
  const retentionScore = Math.min(100, Math.round(accuracyRatio * 70 + intervalBonus));

  return {
    vocabId,
    intervalDays,
    easeFactor: Number(nextEase.toFixed(2)),
    exposures,
    correctCount,
    incorrectCount,
    avgResponseMs,
    retentionScore,
    lastReviewedAt: now.toISOString(),
    nextReviewAt: nextDate.toISOString(),
  };
}

export function isCardDue(card: ReviewCardState | undefined, now = Date.now()): boolean {
  if (!card) return true;
  return new Date(card.nextReviewAt).getTime() <= now;
}
