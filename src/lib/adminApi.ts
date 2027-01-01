import { apiUrl } from './apiUrl';
import type { UserRole } from '../types';
import { getActiveSupabaseSession } from './supabaseClient';
import { ApiClientError } from './api';

export interface PublicConfigStatus {
  supabaseProjectId: string;
  supabaseUrl: string;
  supabaseAnonKey?: string;
  publicAppUrl?: string;
  supabaseRegion: string;
  supabaseConfigured: boolean;
  serviceRoleConfigured: boolean;
  bootstrapSecretConfigured: boolean;
  aiConfigured: boolean;
  authMode: 'supabase_jwt' | 'local_preview_bearer' | 'production_unconfigured';
  initialSuperAdminEmail: string;
  initialSuperAdminConfigured?: boolean;
  isProduction: boolean;
}

export interface AdminStatusResponse {
  supabaseConfigured: boolean;
  serviceRoleConfigured: boolean;
  hasActiveSuperAdmin: boolean;
  initialSuperAdminEmail: string;
  initialSuperAdminConfigured?: boolean;
  bootstrapAllowed: boolean;
  connectionOk: boolean;
  tablesChecked?: Record<string, boolean>;
  error?: string;
}

export interface AuthMeResponse {
  userId: string;
  email: string;
  role: UserRole;
  accountStatus: string;
  emailVerified: boolean;
  ageGroup: string;
  consentVerified: boolean;
  tier: string;
  authMode: string;
}

export interface AdminLearnerProgressRow {
  userId: string;
  email: string;
  displayName: string;
  cefrLevel: string;
  totalXp: number;
  completedLessons: number;
  currentStreak: number;
  lastActiveDate: string | null;
}

export interface AdminLearningActivityRow {
  id: string;
  user_id: string;
  event_type: string;
  entity_slug: string | null;
  xp_awarded: number;
  score: number | null;
  created_at: string;
}

export interface AdminOverviewData {
  counts: {
    users: number;
    learners: number;
    activeLearners: number;
    parents: number;
    contentEditors: number;
    admins: number;
    courses: number;
    units: number;
    lessons: number;
    exercises: number;
    completedLessons: number;
    totalStudentXp: number;
    speakingSessions: number;
    auditLogs: number;
  };
  learnerProgressReport: AdminLearnerProgressRow[];
  recentLearningActivities: AdminLearningActivityRow[];
  recentLogs: AdminAuditLogRow[];
}

export interface AdminUserRow {
  id: string;
  email: string;
  role: UserRole;
  account_status: string;
  created_at: string;
  profile?: {
    display_name: string;
    age_group: string;
    current_cefr_level: string;
    total_xp: number;
    onboarding_completed: boolean;
    last_synced_at: string | null;
  } | null;
  streak?: {
    current_streak: number;
    longest_streak: number;
  } | null;
  parental?: {
    parent_email: string | null;
    consent_verified: boolean;
    daily_screen_limit_minutes: number;
  } | null;
  subscription?: {
    tier: string;
    status: string;
  } | null;
}

export interface AdminAuditLogRow {
  id: string;
  actor_user_id: string | null;
  actor_email: string | null;
  action: string;
  target_type: string;
  target_id: string | null;
  details: Record<string, unknown>;
  created_at: string;
}

export interface AdminParentLinkRow {
  id: string;
  parent_user_id: string;
  child_user_id: string;
  relationship: string;
  status: string;
  verified_at: string | null;
  created_at: string;
}

export interface AdminCurriculumData {
  languages: Array<Record<string, unknown>>;
  levels: Array<Record<string, unknown>>;
  courses: Array<{
    id: string;
    slug: string;
    title_en: string;
    title_tr: string;
    is_published: boolean;
    language_level_id: string;
  }>;
  units: Array<{
    id: string;
    course_id: string;
    slug: string | null;
    unit_number: number;
    title_en: string;
    title_tr: string;
    objective_en: string;
    objective_tr: string;
    is_published: boolean;
  }>;
  lessons: Array<{
    id: string;
    unit_id: string;
    slug: string | null;
    lesson_number: number;
    lesson_type: string;
    title_en: string;
    title_tr: string;
    xp_reward: number;
    estimated_minutes: number;
    is_published: boolean;
  }>;
  exercises: Array<{
    id: string;
    lesson_id: string;
    exercise_order: number;
    exercise_type: string;
    prompt_en: string;
    prompt_tr: string | null;
    answer_key: string | null;
    difficulty: number;
  }>;
  vocabularyCount: number;
}

async function getBearerHeader(): Promise<Record<string, string>> {
  const session = await getActiveSupabaseSession();
  if (!session?.access_token) {
    throw new ApiClientError(
      401,
      'AUTH_REQUIRED',
      'Please sign in with your Supabase account first.',
      'Lütfen önce Supabase hesabınızla giriş yapın.'
    );
  }
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${session.access_token}`,
  };
}

async function adminFetch<T>(
  url: string,
  options: { method?: 'GET' | 'POST' | 'PATCH' | 'DELETE'; body?: unknown; requireAuth?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> =
    options.requireAuth === false
      ? { 'Content-Type': 'application/json' }
      : await getBearerHeader();

  const res = await fetch(apiUrl(url), {
    method: options.method || 'GET',
    headers,
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    errorTr?: string;
    errorCode?: string;
  };
  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      data.errorCode || 'REQUEST_FAILED',
      data.error || `HTTP ${res.status}`,
      data.errorTr || data.error || `HTTP ${res.status}`
    );
  }
  return data;
}

export const adminApi = {
  getPublicConfig: () => adminFetch<PublicConfigStatus>('/api/config/public', { requireAuth: false }),
  getAdminStatus: () => adminFetch<AdminStatusResponse>('/api/admin/status', { requireAuth: false }),
  testConnection: () =>
    adminFetch<{
      ok: boolean;
      reachable: boolean;
      httpStatus?: number;
      supabaseConfigured: boolean;
      serviceRoleConfigured: boolean;
      tablesChecked?: Record<string, boolean>;
      missingKeys: string[];
      messageTr: string;
      messageEn: string;
    }>('/api/admin/test-connection', { method: 'POST', requireAuth: false }),
  getMe: () => adminFetch<AuthMeResponse>('/api/auth/me'),
  bootstrapSuperAdmin: (bootstrapSecret?: string) =>
    adminFetch<{ ok: boolean; userId: string; email: string; role: UserRole }>('/api/admin/bootstrap', {
      method: 'POST',
      body: bootstrapSecret ? { bootstrapSecret } : {},
    }),
  getOverview: () => adminFetch<AdminOverviewData>('/api/admin/overview'),
  getUsers: (search?: string) =>
    adminFetch<{ users: AdminUserRow[] }>(
      `/api/admin/users${search ? `?q=${encodeURIComponent(search)}` : ''}`
    ),
  updateUserRole: (userId: string, role: UserRole) =>
    adminFetch<{ ok: boolean; user: AdminUserRow }>(`/api/admin/users/${encodeURIComponent(userId)}/role`, {
      method: 'PATCH',
      body: { role },
    }),
  updateUserStatus: (userId: string, accountStatus: 'active' | 'pending_consent' | 'suspended') =>
    adminFetch<{ ok: boolean; user: AdminUserRow }>(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'PATCH',
      body: { accountStatus },
    }),
  getParents: () =>
    adminFetch<{
      links: AdminParentLinkRow[];
      parents: AdminUserRow[];
      children: AdminUserRow[];
      migration002Missing?: boolean;
    }>('/api/admin/parents'),
  verifySetup: () =>
    adminFetch<{
      adminEmail: string;
      adminRole: UserRole;
      emailConfirmedAt: string | null;
      emailVerified: boolean;
      migration002: {
        admin_audit_logs: boolean;
        parent_child_links: boolean;
        bootstrap_rpc: boolean;
      };
      migration005?: {
        xp_events: boolean;
        learning_activity_logs: boolean;
        award_xp_atomic_rpc: boolean;
      };
      migration006?: {
        billing_events: boolean;
        tts_audio_cache: boolean;
        referral_codes: boolean;
        referral_redemptions?: boolean;
        classrooms: boolean;
        classroom_members?: boolean;
        classroom_assignments?: boolean;
        product_events: boolean;
      };
      catalogCounts: {
        languages: number;
        language_levels: number;
        courses: number;
        units: number;
        lessons: number;
        exercises: number;
        vocabulary: number;
        achievements: number;
        daily_missions: number;
      };
    }>('/api/admin/verify-setup'),
  seedCatalog: () =>
    adminFetch<{ ok: boolean; messageTr: string }>('/api/admin/seed-catalog', { method: 'POST' }),
  createParentLink: (parentUserId: string, childUserId: string, relationship: 'parent' | 'guardian') =>
    adminFetch<{ ok: boolean; link: AdminParentLinkRow }>('/api/admin/parents/link', {
      method: 'POST',
      body: { parentUserId, childUserId, relationship },
    }),
  updateParentalConsent: (childUserId: string, consentVerified: boolean) =>
    adminFetch<{ ok: boolean }>(`/api/admin/parents/${encodeURIComponent(childUserId)}/consent`, {
      method: 'PATCH',
      body: { consentVerified },
    }),
  getCurriculum: () => adminFetch<AdminCurriculumData>('/api/admin/curriculum'),
  createUnit: (payload: {
    course_id: string;
    slug: string;
    unit_number: number;
    title_en: string;
    title_tr: string;
    objective_en: string;
    objective_tr: string;
    is_published: boolean;
  }) => adminFetch<{ ok: boolean }>('/api/admin/units', { method: 'POST', body: payload }),
  createLesson: (payload: {
    unit_id: string;
    slug: string;
    lesson_number: number;
    lesson_type: string;
    title_en: string;
    title_tr: string;
    xp_reward: number;
    estimated_minutes: number;
    is_published: boolean;
  }) => adminFetch<{ ok: boolean }>('/api/admin/lessons', { method: 'POST', body: payload }),
  deleteLesson: (lessonId: string) =>
    adminFetch<{ ok: boolean }>(`/api/admin/lessons/${encodeURIComponent(lessonId)}`, {
      method: 'DELETE',
    }),
  createExercise: (payload: {
    lesson_id: string;
    exercise_order: number;
    exercise_type: string;
    prompt_en: string;
    prompt_tr?: string;
    answer_key?: string;
    difficulty: number;
    options?: Array<{ label: string; is_correct: boolean }>;
  }) => adminFetch<{ ok: boolean }>('/api/admin/exercises', { method: 'POST', body: payload }),
  deleteExercise: (exerciseId: string) =>
    adminFetch<{ ok: boolean }>(`/api/admin/exercises/${encodeURIComponent(exerciseId)}`, {
      method: 'DELETE',
    }),
  togglePublish: (entity: 'course' | 'unit' | 'lesson' | 'vocabulary', id: string, isPublished: boolean) =>
    adminFetch<{ ok: boolean }>('/api/admin/publish', {
      method: 'POST',
      body: { entity, id, isPublished },
    }),
  getAuditLogs: () => adminFetch<{ logs: AdminAuditLogRow[] }>('/api/admin/audit-logs'),
  getMyChildren: () => adminFetch<{ children: AdminUserRow[] }>('/api/parent/children'),
  getInvestorMetrics: () =>
    adminFetch<{
      ok: boolean;
      migration006Ready: boolean;
      kpis: {
        totalLearners: number;
        onboardedCount: number;
        uniqueLessonCompleters: number;
        dau: number;
        wau: number;
        mau: number;
        dauMauRatio: number;
        activationRate: number;
        activeTrials: number;
        paidSubscriptions: number;
        paidConversionRate: number;
        referralRedemptions: number;
        classroomsCount: number;
        ttsCachedPhrases: number;
        ttsApiCallsSaved: number;
      };
      eventCounts30d: Record<string, number>;
    }>('/api/admin/investor-metrics'),
  generateAiUnit: (payload: { cefrLevel: string; topic: string; saveAsDraft?: boolean }) =>
    adminFetch<{
      ok: boolean;
      savedUnitId: string | null;
      unit: {
        titleEn: string;
        titleTr: string;
        objectiveEn: string;
        objectiveTr: string;
        vocabulary: Array<{ term: string; translationTr: string }>;
        lessons: Array<{ titleEn: string; titleTr: string; exercises: unknown[] }>;
      };
    }>('/api/admin/ai/generate-unit', {
      method: 'POST',
      body: payload,
    }),
  getClassrooms: () =>
    adminFetch<{
      ok: boolean;
      migration006Required?: boolean;
      classrooms: Array<{
        id: string;
        schoolName: string;
        className: string;
        joinCode: string;
        cefrLevel: string;
        seatLimit: number;
        memberCount: number;
        assignments: Array<{
          id: string;
          title: string;
          unitSlug?: string | null;
          targetXp: number;
          dueDate?: string | null;
        }>;
      }>;
    }>('/api/admin/classrooms'),
  createClassroom: (payload: {
    schoolName: string;
    className: string;
    cefrLevel: string;
    seatLimit: number;
  }) =>
    adminFetch<{ ok: boolean; classroom: { id: string; join_code: string } }>('/api/admin/classrooms', {
      method: 'POST',
      body: payload,
    }),
  createClassroomAssignment: (
    classroomId: string,
    payload: { title: string; unitSlug?: string; targetXp: number; dueDate?: string }
  ) =>
    adminFetch<{ ok: boolean }>(`/api/admin/classrooms/${encodeURIComponent(classroomId)}/assignments`, {
      method: 'POST',
      body: payload,
    }),
};
