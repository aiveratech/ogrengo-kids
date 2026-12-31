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
  responseTimeMs = 2000,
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
    nextEase = Math.max(1.3, base.easeFactor - 0.12);
    // Low ease pulls longer intervals back one rung so difficult words reappear sooner
    nextIdx = nextEase <= 1.65 && nextIdx >= 2
      ? Math.max(1, nextIdx - 1)
      : Math.max(1, nextIdx);
    correctDelta = 1;
  } else if (rating === 'good') {
    nextEase = Math.min(3.0, Math.max(1.3, base.easeFactor + 0.02));
    if (nextIdx >= 2 && nextEase >= 2.75) {
      nextIdx = Math.min(SRS_INTERVALS.length - 1, nextIdx + 2);
    } else if (nextIdx >= 2 && nextEase < 1.65) {
      // Consolidate at the current rung before stretching further when ease is low
      nextIdx = Math.max(1, nextIdx);
    } else {
      nextIdx = Math.min(SRS_INTERVALS.length - 1, nextIdx + 1);
    }
    correctDelta = 1;
  } else {
    nextEase = Math.min(3.0, base.easeFactor + 0.14);
    const jump = nextEase >= 2.85 && nextIdx >= 1 ? 3 : 2;
    nextIdx = Math.min(SRS_INTERVALS.length - 1, nextIdx + jump);
    correctDelta = 1;
  }

  const intervalDays = SRS_INTERVALS[nextIdx];
  // Scale actual wait time continuously using card easeFactor relative to default 2.5
  const easeMultiplier = Math.max(0.6, Math.min(1.35, nextEase / 2.5));
  const nextDate = new Date(
    intervalDays === 0
      ? now.getTime() + 120_000
      : now.getTime() + Math.max(0.5, intervalDays * easeMultiplier) * 86_400_000,
  );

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
