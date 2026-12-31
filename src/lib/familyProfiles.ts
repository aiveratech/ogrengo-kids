import type { AgeGroup, FamilyProfileMeta, LearnerState, TeacherId } from '../types';
import { createDefaultState, STORAGE_KEY } from './storage';

export const FAMILY_INDEX_KEY = 'ogrengo_family_profiles_v1';
export const MAX_FAMILY_PROFILES = 4;
const PROFILE_STATE_PREFIX = 'ogrengo_profile_state_';

export const FAMILY_AVATAR_COLORS = ['#287CF5', '#19C6C5', '#FFAB45', '#16A34A'] as const;

export interface FamilyRegistry {
  activeProfileId: string;
  profiles: FamilyProfileMeta[];
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Gracefully ignore storage quota issues
  }
}

export function loadFamilyRegistry(currentState: LearnerState): FamilyRegistry {
  const existing = readJson<FamilyRegistry>(FAMILY_INDEX_KEY);
  if (existing && Array.isArray(existing.profiles) && existing.profiles.length > 0) {
    const activeExists = existing.profiles.some((p) => p.id === existing.activeProfileId);
    return {
      activeProfileId: activeExists ? existing.activeProfileId : existing.profiles[0].id,
      profiles: existing.profiles.slice(0, MAX_FAMILY_PROFILES),
    };
  }

  const initialMeta: FamilyProfileMeta = {
    id: currentState.profile.id,
    name: currentState.profile.name || 'Ali',
    ageGroup: currentState.profile.ageGroup,
    preferredTeacher: currentState.profile.preferredTeacher,
    accentColor: FAMILY_AVATAR_COLORS[0],
    createdAt: currentState.profile.createdAt || new Date().toISOString(),
  };

  const registry: FamilyRegistry = {
    activeProfileId: initialMeta.id,
    profiles: [initialMeta],
  };
  saveFamilyRegistry(registry);
  writeJson(PROFILE_STATE_PREFIX + initialMeta.id, currentState);
  return registry;
}

export function saveFamilyRegistry(registry: FamilyRegistry): void {
  writeJson(FAMILY_INDEX_KEY, registry);
}

export function syncActiveProfileSnapshot(state: LearnerState): FamilyRegistry {
  const registry = loadFamilyRegistry(state);
  const idx = registry.profiles.findIndex((p) => p.id === registry.activeProfileId);
  const updatedProfiles = [...registry.profiles];
  if (idx >= 0) {
    updatedProfiles[idx] = {
      ...updatedProfiles[idx],
      name: state.profile.name || updatedProfiles[idx].name,
      ageGroup: state.profile.ageGroup,
      preferredTeacher: state.profile.preferredTeacher,
    };
  }
  const nextRegistry: FamilyRegistry = {
    ...registry,
    profiles: updatedProfiles,
  };
  saveFamilyRegistry(nextRegistry);
  writeJson(PROFILE_STATE_PREFIX + nextRegistry.activeProfileId, state);
  writeJson(STORAGE_KEY, state);
  return nextRegistry;
}

export function addFamilyChildProfile(
  currentState: LearnerState,
  input: { name: string; ageGroup: AgeGroup; preferredTeacher: TeacherId },
): { ok: boolean; reason?: string; registry: FamilyRegistry; newState?: LearnerState } {
  const registry = syncActiveProfileSnapshot(currentState);
  if (registry.profiles.length >= MAX_FAMILY_PROFILES) {
    return { ok: false, reason: 'max_reached', registry };
  }

  const cleanName = input.name.trim();
  if (!cleanName) {
    return { ok: false, reason: 'empty_name', registry };
  }

  const baseState = createDefaultState(currentState.profile.uiLang);
  const newId = 'child-' + Math.random().toString(36).slice(2, 10);
  const color = FAMILY_AVATAR_COLORS[registry.profiles.length % FAMILY_AVATAR_COLORS.length];

  const newState: LearnerState = {
    ...baseState,
    profile: {
      ...baseState.profile,
      id: newId,
      name: cleanName,
      ageGroup: input.ageGroup,
      preferredTeacher: input.preferredTeacher,
      currentLevel: input.ageGroup === 'child' ? 'Pre-A1' : 'A1',
      onboardingCompleted: true,
      createdAt: new Date().toISOString(),
    },
    subscriptionTier: currentState.subscriptionTier,
    parentalControls: {
      ...currentState.parentalControls,
      hidePublicLeaderboards: input.ageGroup === 'child' ? true : currentState.parentalControls.hidePublicLeaderboards,
    },
  };

  const newMeta: FamilyProfileMeta = {
    id: newId,
    name: cleanName,
    ageGroup: input.ageGroup,
    preferredTeacher: input.preferredTeacher,
    accentColor: color,
    createdAt: newState.profile.createdAt,
  };

  const nextRegistry: FamilyRegistry = {
    activeProfileId: newId,
    profiles: [...registry.profiles, newMeta],
  };

  writeJson(PROFILE_STATE_PREFIX + newId, newState);
  writeJson(STORAGE_KEY, newState);
  saveFamilyRegistry(nextRegistry);

  return { ok: true, registry: nextRegistry, newState };
}

export function switchFamilyProfile(
  currentState: LearnerState,
  targetProfileId: string,
): { registry: FamilyRegistry; targetState: LearnerState } {
  const registry = syncActiveProfileSnapshot(currentState);
  const targetMeta = registry.profiles.find((p) => p.id === targetProfileId);
  if (!targetMeta || targetMeta.id === registry.activeProfileId) {
    return { registry, targetState: currentState };
  }

  const savedTarget = readJson<LearnerState>(PROFILE_STATE_PREFIX + targetMeta.id);
  const fallback = createDefaultState(currentState.profile.uiLang);
  const targetState: LearnerState = savedTarget
    ? {
        ...fallback,
        ...savedTarget,
        profile: {
          ...fallback.profile,
          ...savedTarget.profile,
          id: targetMeta.id,
          name: targetMeta.name,
          onboardingCompleted: true,
        },
        subscriptionTier: currentState.subscriptionTier,
        ogoShop: { ...fallback.ogoShop, ...(savedTarget.ogoShop || {}) },
        completedStoryIds: Array.isArray(savedTarget.completedStoryIds) ? savedTarget.completedStoryIds : [],
        offlineUnitIds: Array.isArray(savedTarget.offlineUnitIds) ? savedTarget.offlineUnitIds : [],
        completedGuidedMissionIds: Array.isArray(savedTarget.completedGuidedMissionIds) ? savedTarget.completedGuidedMissionIds : [],
      }
    : {
        ...fallback,
        profile: {
          ...fallback.profile,
          id: targetMeta.id,
          name: targetMeta.name,
          ageGroup: targetMeta.ageGroup,
          preferredTeacher: targetMeta.preferredTeacher,
          onboardingCompleted: true,
        },
        subscriptionTier: currentState.subscriptionTier,
      };

  const nextRegistry: FamilyRegistry = {
    ...registry,
    activeProfileId: targetMeta.id,
  };
  saveFamilyRegistry(nextRegistry);
  writeJson(STORAGE_KEY, targetState);

  return { registry: nextRegistry, targetState };
}

export function removeFamilyProfile(
  currentState: LearnerState,
  targetProfileId: string,
): { ok: boolean; registry: FamilyRegistry; activeState: LearnerState } {
  const registry = syncActiveProfileSnapshot(currentState);
  if (registry.profiles.length <= 1) {
    return { ok: false, registry, activeState: currentState };
  }

  const remaining = registry.profiles.filter((p) => p.id !== targetProfileId);
  if (remaining.length === registry.profiles.length) {
    return { ok: false, registry, activeState: currentState };
  }

  try {
    localStorage.removeItem(PROFILE_STATE_PREFIX + targetProfileId);
  } catch {
    // ignore
  }

  if (registry.activeProfileId === targetProfileId) {
    const fallbackMeta = remaining[0];
    const saved = readJson<LearnerState>(PROFILE_STATE_PREFIX + fallbackMeta.id);
    const nextState = saved || currentState;
    const nextRegistry: FamilyRegistry = {
      activeProfileId: fallbackMeta.id,
      profiles: remaining,
    };
    saveFamilyRegistry(nextRegistry);
    writeJson(STORAGE_KEY, nextState);
    return { ok: true, registry: nextRegistry, activeState: nextState };
  }

  const nextRegistry: FamilyRegistry = {
    ...registry,
    profiles: remaining,
  };
  saveFamilyRegistry(nextRegistry);
  return { ok: true, registry: nextRegistry, activeState: currentState };
}

export function getProfileQuickStats(profileId: string, fallbackState?: LearnerState): {
  totalXp: number;
  streak: number;
  completedLessons: number;
} {
  const data =
    fallbackState && fallbackState.profile.id === profileId
      ? fallbackState
      : readJson<LearnerState>(PROFILE_STATE_PREFIX + profileId);
  if (!data) return { totalXp: 0, streak: 1, completedLessons: 0 };
  const completedLessons = Object.values(data.lessonProgress || {}).filter(
    (p) => p.status === 'completed',
  ).length;
  return {
    totalXp: data.totalXp || 0,
    streak: data.currentStreak || 1,
    completedLessons,
  };
}
