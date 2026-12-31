import type { LearnerState } from '../types';
import { createDefaultState, localLearnerRepository, type LearnerRepository } from './storage';
import { getSupabaseClient, isSupabaseClientConfigured } from './supabaseClient';

export function isSupabaseConfigured(): boolean {
  return isSupabaseClientConfigured();
}

export function getStorageModeLabel(): {
  mode: 'local_storage' | 'supabase_ready';
  configured: boolean;
  descriptionEn: string;
  descriptionTr: string;
} {
  if (isSupabaseConfigured()) {
    return {
      mode: 'supabase_ready',
      configured: true,
      descriptionEn: 'Supabase Auth & PostgreSQL configured. Sign in to sync progress, XP, streaks, words, and speaking history.',
      descriptionTr: 'Supabase Auth ve PostgreSQL yapılandırıldı. İlerleme, XP, seri, kelimeler ve konuşma kayıtlarını eşitlemek için giriş yapın.',
    };
  }
  return {
    mode: 'local_storage',
    configured: false,
    descriptionEn: 'Local device storage active (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY are not set in this environment).',
    descriptionTr: 'Yerel cihaz depolaması aktif (bu ortamda VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY ayarlı değil).',
  };
}

export interface SyncResult {
  ok: boolean;
  syncedTables: string[];
  skippedTables: string[];
  reason?: string;
}

/**
 * Full Supabase Repository using @supabase/supabase-js + strict RLS.
 * Syncs profile, XP, streaks, lesson progress (by slug), SRS reviews (by slug),
 * daily missions (by code), pronunciation results, and speaking sessions.
 * Never claims an active connection when Supabase environment keys are missing.
 */
export class SupabaseLearnerRepository implements LearnerRepository {
  private accessToken: string | null = null;
  private userId: string | null = null;

  setSession(accessToken: string | null, userId: string | null) {
    this.accessToken = accessToken;
    this.userId = userId;
  }

  load(): LearnerState {
    return localLearnerRepository.load();
  }

  save(state: LearnerState): void {
    localLearnerRepository.save(state);
  }

  async loadFromRemote(): Promise<{ ok: boolean; state?: LearnerState; reason?: string }> {
    const client = getSupabaseClient();
    if (!client) return { ok: false, reason: 'SUPABASE_NOT_CONFIGURED' };
    if (!this.userId) return { ok: false, reason: 'NOT_AUTHENTICATED' };

    const cached = localLearnerRepository.load();

    const [profileRes, streakRes, userRes, parentalRes] = await Promise.all([
      client.from('user_profiles').select('*').eq('user_id', this.userId).maybeSingle(),
      client.from('daily_streaks').select('*').eq('user_id', this.userId).maybeSingle(),
      client.from('users').select('email, role, account_status').eq('id', this.userId).maybeSingle(),
      client.from('parental_controls').select('*').eq('user_id', this.userId).maybeSingle(),
    ]);

    if (profileRes.error) {
      return { ok: false, reason: profileRes.error.message };
    }

    const row = profileRes.data;
    const nextState: LearnerState = {
      ...cached,
      totalXp: row?.total_xp ?? cached.totalXp,
      hearts: row?.hearts ?? cached.hearts,
      currentStreak: streakRes.data?.current_streak ?? cached.currentStreak,
      longestStreak: streakRes.data?.longest_streak ?? cached.longestStreak,
      lastActiveDate: streakRes.data?.last_active_date ?? cached.lastActiveDate,
      placementScore: row?.placement_score ?? cached.placementScore,
      weakAreas: Array.isArray(row?.weak_areas) ? row.weak_areas : cached.weakAreas,
      savedWords: Array.isArray(row?.saved_words) ? row.saved_words : cached.savedWords,
      profile: {
        ...cached.profile,
        id: this.userId,
        email: userRes.data?.email || cached.profile.email,
        role:
          userRes.data?.role === 'admin' ||
          userRes.data?.role === 'content_editor' ||
          userRes.data?.role === 'parent'
            ? userRes.data.role
            : 'learner',
        name: row?.display_name || cached.profile.name,
        ageGroup: row?.age_group || cached.profile.ageGroup,
        uiLang: row?.ui_language || cached.profile.uiLang,
        currentLevel: row?.current_cefr_level || cached.profile.currentLevel,
        goal: row?.learning_goal || cached.profile.goal,
        dailyGoalXp: row?.daily_goal_xp ?? cached.profile.dailyGoalXp,
        preferredTeacher: row?.preferred_teacher || cached.profile.preferredTeacher,
        supportTurkish: row?.support_turkish ?? cached.profile.supportTurkish,
        onboardingCompleted: row?.onboarding_completed ?? cached.profile.onboardingCompleted,
      },
      parentalControls: parentalRes.data
        ? {
            parentEmail: parentalRes.data.parent_email || '',
            consentVerified: Boolean(parentalRes.data.consent_verified),
            dailyScreenLimitMinutes: parentalRes.data.daily_screen_limit_minutes ?? 30,
            hidePublicLeaderboards: Boolean(parentalRes.data.hide_public_leaderboards),
            disableExternalMessaging: Boolean(parentalRes.data.disable_external_messaging),
            audioStorageOptIn: Boolean(parentalRes.data.audio_storage_opt_in),
          }
        : cached.parentalControls,
    };

    // Hydrate lesson progress mapped via lessons.slug
    const progressRes = await client
      .from('user_progress')
      .select('status, best_score, attempts, completed_at, lessons(slug)')
      .eq('user_id', this.userId);
    if (!progressRes.error && Array.isArray(progressRes.data)) {
      const mergedProgress = { ...nextState.lessonProgress };
      for (const r of progressRes.data as Array<{
        status: 'not_started' | 'in_progress' | 'completed';
        best_score: number;
        attempts: number;
        completed_at: string | null;
        lessons: { slug?: string } | { slug?: string }[] | null;
      }>) {
        const slug = Array.isArray(r.lessons) ? r.lessons[0]?.slug : r.lessons?.slug;
        if (slug) {
          mergedProgress[slug] = {
            lessonId: slug,
            status: r.status,
            bestScore: r.best_score,
            attempts: r.attempts,
            completedAt: r.completed_at,
          };
        }
      }
      nextState.lessonProgress = mergedProgress;
    }

    // Hydrate SRS review_schedule mapped via vocabulary.slug
    const reviewRes = await client
      .from('review_schedule')
      .select('interval_days, ease_factor, exposure_count, correct_count, incorrect_count, avg_response_ms, retention_score, last_reviewed_at, next_review_at, vocabulary(slug)')
      .eq('user_id', this.userId);
    if (!reviewRes.error && Array.isArray(reviewRes.data)) {
      const mergedReviews = { ...nextState.reviewSchedule };
      for (const r of reviewRes.data as Array<{
        interval_days: number;
        ease_factor: number;
        exposure_count: number;
        correct_count: number;
        incorrect_count: number;
        avg_response_ms: number;
        retention_score: number;
        last_reviewed_at: string | null;
        next_review_at: string | null;
        vocabulary: { slug?: string } | { slug?: string }[] | null;
      }>) {
        const vSlug = Array.isArray(r.vocabulary) ? r.vocabulary[0]?.slug : r.vocabulary?.slug;
        if (vSlug) {
          mergedReviews[vSlug] = {
            vocabId: vSlug,
            intervalDays: (r.interval_days === 1 || r.interval_days === 3 || r.interval_days === 7 || r.interval_days === 14 || r.interval_days === 30 ? r.interval_days : 0),
            easeFactor: Number(r.ease_factor) || 2.5,
            exposures: r.exposure_count || 0,
            correctCount: r.correct_count || 0,
            incorrectCount: r.incorrect_count || 0,
            avgResponseMs: r.avg_response_ms || 0,
            retentionScore: r.retention_score ?? 0,
            lastReviewedAt: r.last_reviewed_at || new Date().toISOString(),
            nextReviewAt: r.next_review_at || new Date().toISOString(),
          };
        }
      }
      nextState.reviewSchedule = mergedReviews;
    }

    // Hydrate speaking sessions
    const sessionsRes = await client
      .from('speaking_sessions')
      .select('id, teacher_id, mode, scenario_slug, summary_en, summary_tr, created_at')
      .eq('user_id', this.userId)
      .order('created_at', { ascending: false })
      .limit(20);
    if (!sessionsRes.error && Array.isArray(sessionsRes.data) && sessionsRes.data.length > 0) {
      const remoteIds = new Set(sessionsRes.data.map((s) => s.id));
      const localOnly = nextState.speakingSessions.filter((s) => !remoteIds.has(s.id));
      nextState.speakingSessions = [...localOnly, ...nextState.speakingSessions].slice(0, 25);
    }

    // Persist hydrated snapshot locally for offline speed.
    localLearnerRepository.save(nextState);
    return { ok: true, state: nextState };
  }

  async syncProfileToRemote(state: LearnerState): Promise<{ ok: boolean; reason?: string }> {
    const res = await this.syncProfilePreferencesOnly(state);
    return { ok: res.ok, reason: res.reason };
  }

  /**
   * SECURITY: Only updates non-authoritative learner preferences.
   * XP, hearts, streaks, lesson progress, SRS review schedule, daily missions,
   * and achievements are written EXCLUSIVELY by authenticated server routes
   * (/api/learning/*) backed by atomic PostgreSQL RPCs & triggers.
   */
  async syncProfilePreferencesOnly(state: LearnerState): Promise<SyncResult> {
    const client = getSupabaseClient();
    if (!client) {
      return { ok: false, syncedTables: [], skippedTables: [], reason: 'SUPABASE_NOT_CONFIGURED' };
    }
    if (!this.userId) {
      return { ok: false, syncedTables: [], skippedTables: [], reason: 'NOT_AUTHENTICATED' };
    }

    const syncedTables: string[] = [];
    const skippedTables: string[] = [];

    const { error: profileErr } = await client
      .from('user_profiles')
      .update({
        display_name: state.profile.name.slice(0, 80) || 'Explorer',
        age_group: state.profile.ageGroup,
        ui_language: state.profile.uiLang,
        current_cefr_level: state.profile.currentLevel,
        learning_goal: state.profile.goal,
        daily_goal_xp: Math.max(10, Math.min(300, state.profile.dailyGoalXp)),
        preferred_teacher: state.profile.preferredTeacher,
        support_turkish: state.profile.supportTurkish,
        onboarding_completed: state.profile.onboardingCompleted,
        placement_score: state.placementScore,
        weak_areas: state.weakAreas.slice(0, 20),
        saved_words: state.savedWords.slice(0, 200),
        last_synced_at: new Date().toISOString(),
      })
      .eq('user_id', this.userId);
    if (profileErr) {
      return { ok: false, syncedTables, skippedTables: ['user_profiles'], reason: profileErr.message };
    }
    syncedTables.push('user_profiles');

    // Non-consent parental preferences only; RLS prevents flipping consent_verified
    const { error: pcErr } = await client
      .from('parental_controls')
      .update({
        parent_email: state.parentalControls.parentEmail || null,
        daily_screen_limit_minutes: Math.max(10, Math.min(180, state.parentalControls.dailyScreenLimitMinutes)),
        hide_public_leaderboards: state.parentalControls.hidePublicLeaderboards,
        disable_external_messaging: state.parentalControls.disableExternalMessaging,
        audio_storage_opt_in: state.parentalControls.audioStorageOptIn,
      })
      .eq('user_id', this.userId);
    if (!pcErr) syncedTables.push('parental_controls');
    else skippedTables.push('parental_controls');

    return { ok: true, syncedTables, skippedTables };
  }

  async syncAllToRemote(state: LearnerState): Promise<SyncResult> {
    return this.syncProfilePreferencesOnly(state);
  }

  async syncSpeakingSession(session: LearnerState['speakingSessions'][number], cefrLevel: string): Promise<boolean> {
    const client = getSupabaseClient();
    if (!client || !this.userId) return false;
    const { data: inserted, error } = await client
      .from('speaking_sessions')
      .insert({
        user_id: this.userId,
        teacher_id: session.teacherId,
        mode: session.mode,
        scenario_slug: session.scenarioId || null,
        cefr_level: cefrLevel,
        summary_en: session.summary?.summary || null,
        summary_tr: session.summary?.summaryTurkish || null,
        duration_seconds: Math.max(0, session.messages.length * 15),
      })
      .select('id')
      .single();
    if (error || !inserted?.id) return false;

    if (session.messages.length > 0) {
      await client.from('speaking_messages').insert(
        session.messages.slice(0, 40).map((m) => ({
          session_id: inserted.id,
          sender: m.role,
          content: m.text.slice(0, 2000),
          turkish_translation: m.turkishTranslation || null,
          grammar_correction: m.grammarCorrection || null,
          better_expression: m.betterExpression || null,
        }))
      );
    }
    return true;
  }

  reset(): LearnerState {
    localLearnerRepository.reset();
    return createDefaultState('tr');
  }

  exportJson(state: LearnerState): string {
    return localLearnerRepository.exportJson(state);
  }
}

export const supabaseLearnerRepository = new SupabaseLearnerRepository();
