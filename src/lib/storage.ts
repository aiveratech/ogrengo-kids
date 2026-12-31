import type { LearnerState, ReviewCardState, UILanguage } from '../types';
import { createInitialReviewState } from './srs';
import { VOCABULARY_BANK } from '../data/curriculum';

export const STORAGE_KEY = 'ogrengo_learner_state_v1';

// Clean Repository interface so Supabase Postgres can replace localStorage later without rewriting UI.
export interface LearnerRepository {
  load(): LearnerState;
  save(state: LearnerState): void;
  reset(): LearnerState;
  exportJson(state: LearnerState): string;
}

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createDefaultState(uiLang: UILanguage = 'tr'): LearnerState {
  const initialSchedule: Record<string, ReviewCardState> = {};
  for (const v of VOCABULARY_BANK.slice(0, 12)) {
    initialSchedule[v.id] = createInitialReviewState(v.id);
  }
  return {
    profile: {
      id: 'local-' + Math.random().toString(36).slice(2, 10),
      name: 'Ali',
      email: '',
      role: 'learner',
      ageGroup: 'child',
      uiLang,
      goal: 'everyday',
      dailyGoalXp: 30,
      currentLevel: 'A1',
      preferredTeacher: 'ogo',
      supportTurkish: true,
      onboardingCompleted: false,
      createdAt: new Date().toISOString(),
    },
    totalXp: 0,
    hearts: 5,
    currentStreak: 1,
    longestStreak: 1,
    lastActiveDate: getTodayKey(),
    todayXp: 0,
    dailyHistory: [
      { date: getTodayKey(), xp: 0, lessonsCompleted: 0, wordsReviewed: 0, speakingTurns: 0 },
    ],
    lessonProgress: {},
    reviewSchedule: initialSchedule,
    speakingSessions: [],
    pronunciationHistory: [],
    earnedAchievements: [],
    completedMissionDates: {},
    subscriptionTier: 'free',
    parentalControls: {
      parentEmail: '',
      consentVerified: false,
      dailyScreenLimitMinutes: 30,
      hidePublicLeaderboards: true,
      disableExternalMessaging: true,
      audioStorageOptIn: false,
    },
    placementScore: null,
    weakAreas: [],
    savedWords: ['v_hello', 'v_apple', 'v_morning'],
    publishedOverrides: {},
    ogoShop: {
      unlockedOutfits: ['default'],
      unlockedRooms: ['sky'],
      unlockedAccessories: ['none'],
      equippedOutfit: 'default',
      equippedRoom: 'sky',
      equippedAccessory: 'none',
      spentXp: 0,
    },
    completedStoryIds: [],
    offlineUnitIds: [],
    completedGuidedMissionIds: [],
  };
}

export const localLearnerRepository: LearnerRepository = {
  load(): LearnerState {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState('tr');
      const parsed = JSON.parse(raw) as Partial<LearnerState>;
      const fallback = createDefaultState(parsed.profile?.uiLang || 'tr');
      const today = getTodayKey();

      const merged: LearnerState = {
        ...fallback,
        ...parsed,
        profile: { ...fallback.profile, ...(parsed.profile || {}) },
        parentalControls: { ...fallback.parentalControls, ...(parsed.parentalControls || {}) },
        lessonProgress: parsed.lessonProgress || {},
        reviewSchedule: { ...fallback.reviewSchedule, ...(parsed.reviewSchedule || {}) },
        speakingSessions: Array.isArray(parsed.speakingSessions) ? parsed.speakingSessions : [],
        pronunciationHistory: Array.isArray(parsed.pronunciationHistory)
          ? parsed.pronunciationHistory.map((item) => ({
              ...item,
              method:
                (item.method as string) === 'speech_word_match'
                  ? 'word_match_transcript'
                  : item.method || 'word_match_transcript',
              acousticAvailable: Boolean(item.acousticAvailable),
            }))
          : [],
        earnedAchievements: Array.isArray(parsed.earnedAchievements) ? parsed.earnedAchievements : [],
        completedMissionDates: parsed.completedMissionDates || {},
        dailyHistory: Array.isArray(parsed.dailyHistory) ? parsed.dailyHistory : fallback.dailyHistory,
        savedWords: Array.isArray(parsed.savedWords) ? parsed.savedWords : fallback.savedWords,
        publishedOverrides: parsed.publishedOverrides || {},
        ogoShop: {
          ...fallback.ogoShop,
          ...(parsed.ogoShop || {}),
          unlockedOutfits: Array.isArray(parsed.ogoShop?.unlockedOutfits) && parsed.ogoShop.unlockedOutfits.length > 0
            ? Array.from(new Set(['default', ...parsed.ogoShop.unlockedOutfits]))
            : fallback.ogoShop.unlockedOutfits,
          unlockedRooms: Array.isArray(parsed.ogoShop?.unlockedRooms) && parsed.ogoShop.unlockedRooms.length > 0
            ? Array.from(new Set(['sky', ...parsed.ogoShop.unlockedRooms]))
            : fallback.ogoShop.unlockedRooms,
          unlockedAccessories: Array.isArray(parsed.ogoShop?.unlockedAccessories) && parsed.ogoShop.unlockedAccessories.length > 0
            ? Array.from(new Set(['none', ...parsed.ogoShop.unlockedAccessories]))
            : fallback.ogoShop.unlockedAccessories,
          spentXp: typeof parsed.ogoShop?.spentXp === 'number' && parsed.ogoShop.spentXp >= 0 ? parsed.ogoShop.spentXp : 0,
        },
        completedStoryIds: Array.isArray(parsed.completedStoryIds) ? parsed.completedStoryIds : [],
        offlineUnitIds: Array.isArray(parsed.offlineUnitIds) ? parsed.offlineUnitIds : [],
        completedGuidedMissionIds: Array.isArray(parsed.completedGuidedMissionIds) ? parsed.completedGuidedMissionIds : [],
      };

      // Roll daily XP cleanly if it is a new day, preserving streak safely.
      if (merged.lastActiveDate !== today) {
        const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
        if (merged.lastActiveDate !== yesterday && merged.todayXp === 0) {
          merged.currentStreak = Math.max(1, merged.currentStreak);
        }
        merged.todayXp = 0;
      }
      return merged;
    } catch {
      return createDefaultState('tr');
    }
  },

  save(state: LearnerState): void {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore quota errors gracefully
    }
  },

  reset(): LearnerState {
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
    return createDefaultState('tr');
  },

  exportJson(state: LearnerState): string {
    return JSON.stringify(state, null, 2);
  },
};

export function recordActivity(
  state: LearnerState,
  delta: { xp?: number; lessons?: number; words?: number; speaking?: number }
): LearnerState {
  const today = getTodayKey();
  const xpGain = delta.xp || 0;
  const lessonsGain = delta.lessons || 0;
  const wordsGain = delta.words || 0;
  const speakingGain = delta.speaking || 0;

  let nextStreak = state.currentStreak;
  let nextLongest = state.longestStreak;
  if (state.lastActiveDate !== today) {
    const yesterday = new Date(Date.now() - 86_400_000).toISOString().slice(0, 10);
    nextStreak = state.lastActiveDate === yesterday ? state.currentStreak + 1 : 1;
    nextLongest = Math.max(nextLongest, nextStreak);
  }

  const history = [...state.dailyHistory];
  const existingIdx = history.findIndex((d) => d.date === today);
  if (existingIdx >= 0) {
    history[existingIdx] = {
      ...history[existingIdx],
      xp: history[existingIdx].xp + xpGain,
      lessonsCompleted: history[existingIdx].lessonsCompleted + lessonsGain,
      wordsReviewed: history[existingIdx].wordsReviewed + wordsGain,
      speakingTurns: history[existingIdx].speakingTurns + speakingGain,
    };
  } else {
    history.push({
      date: today,
      xp: xpGain,
      lessonsCompleted: lessonsGain,
      wordsReviewed: wordsGain,
      speakingTurns: speakingGain,
    });
  }

  return {
    ...state,
    totalXp: state.totalXp + xpGain,
    todayXp: state.lastActiveDate === today ? state.todayXp + xpGain : xpGain,
    lastActiveDate: today,
    currentStreak: nextStreak,
    longestStreak: nextLongest,
    dailyHistory: history.slice(-14),
  };
}
