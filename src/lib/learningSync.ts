import { apiUrl } from './apiUrl';
import type {
  CEFRLevel,
  LessonProgressRecord,
  ReviewCardState,
  TeacherId,
  UILanguage,
  AgeGroup,
  LearningGoal,
} from '../types';
import { getActiveSupabaseSession } from './supabaseClient';
import type { RecallRating } from './srs';

export interface ServerMissionItem {
  code: string;
  titleEn: string;
  titleTr: string;
  missionType: 'lesson' | 'vocab' | 'speaking' | 'xp';
  target: number;
  xpReward: number;
  progress: number;
  completed: boolean;
}

export interface ServerActivityLog {
  event_type: string;
  entity_slug: string | null;
  xp_awarded: number;
  score: number | null;
  created_at: string;
}

export interface AuthoritativeLearningSnapshot {
  userId: string;
  email: string | null;
  role: string;
  profile: {
    name: string;
    ageGroup: AgeGroup;
    uiLang: UILanguage;
    currentLevel: CEFRLevel;
    goal: LearningGoal;
    dailyGoalXp: number;
    preferredTeacher: TeacherId;
    supportTurkish: boolean;
    onboardingCompleted: boolean;
    placementScore: number | null;
    weakAreas: string[];
    savedWords: string[];
    hearts: number;
  } | null;
  parentalControls: {
    parentEmail: string;
    consentVerified: boolean;
    dailyScreenLimitMinutes: number;
    hidePublicLeaderboards: boolean;
    disableExternalMessaging: boolean;
    audioStorageOptIn: boolean;
  } | null;
  totalXp: number;
  dailyXp: number;
  currentStreak: number;
  longestStreak: number;
  lastActiveDate: string;
  lessonProgress: Record<string, LessonProgressRecord>;
  completedLessonsCount: number;
  completedUnits: string[];
  totalCurriculumLessons: number;
  completionPercent: number;
  reviewSchedule: Record<string, ReviewCardState>;
  totalWordsReviewed: number;
  missions: ServerMissionItem[];
  earnedAchievements: string[];
  speakingSessionsCount: number;
  recentActivities: ServerActivityLog[];
  xpLedgerReady: boolean;
  curriculumSeeded: boolean;
}

export type SyncStatusState = {
  kind: 'idle' | 'syncing' | 'synced' | 'queued' | 'warning' | 'error';
  pendingCount: number;
  messageTr: string;
};

type QueuedEventType =
  | 'lesson_start'
  | 'answer'
  | 'lesson_complete'
  | 'vocab_review'
  | 'speaking_turn';

export interface QueuedLearningEvent {
  id: string;
  type: QueuedEventType;
  endpoint: string;
  payload: Record<string, unknown>;
  idempotencyKey: string;
  attempts: number;
  createdAt: number;
  nextRetryAt: number;
}

const QUEUE_STORAGE_PREFIX = 'ogrengo_pending_sync_v2:';

type StatusListener = (status: SyncStatusState) => void;
type SnapshotListener = (snapshot: AuthoritativeLearningSnapshot) => void;

export function makeIdempotencyKey(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}:${rand}`;
}

/**
 * Pure helper to enqueue an event while deduplicating by idempotencyKey.
 * Exported for standalone unit verification.
 */
export function appendQueuedEvent(
  queue: QueuedLearningEvent[],
  event: QueuedLearningEvent
): QueuedLearningEvent[] {
  if (queue.some((item) => item.idempotencyKey === event.idempotencyKey)) {
    return queue;
  }
  // Preserve every event; never evict older learning records to make room.
  return [...queue, event];
}

/**
 * Pure exponential backoff calculator (cap at 5 minutes).
 */
export function computeRetryDelayMs(attempts: number): number {
  const safeAttempts = Math.max(1, attempts);
  return Math.min(300_000, 1500 * Math.pow(2, safeAttempts - 1));
}

function readQueueFromStorage(storageKey: string): QueuedLearningEvent[] {
  if (typeof window === 'undefined' || !window.localStorage) return [];
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as QueuedLearningEvent[]) : [];
  } catch {
    return [];
  }
}

function writeQueueToStorage(storageKey: string, queue: QueuedLearningEvent[]): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(queue));
  } catch {
    // Storage quota full — silently keep in-memory queue.
  }
}

async function authorizedJsonFetch<T>(
  url: string,
  options: { method: 'GET' | 'POST'; body?: Record<string, unknown> }
): Promise<{ status: number; ok: boolean; data: T & { error?: string; errorTr?: string; reason?: string } }> {
  const session = await getActiveSupabaseSession();
  if (!session?.access_token) {
    throw new Error('NOT_AUTHENTICATED');
  }

  const res = await fetch(apiUrl(url), {
    method: options.method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${session.access_token}`,
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    errorTr?: string;
    reason?: string;
  };
  return { status: res.status, ok: res.ok, data };
}

class LearningSyncManager {
  private queue: QueuedLearningEvent[] = [];
  private flushing = false;
  private initialized = false;
  private activeUserId: string | null = null;
  private retryTimer: number | null = null;
  private statusListeners = new Set<StatusListener>();
  private snapshotListeners = new Set<SnapshotListener>();
  private status: SyncStatusState = {
    kind: 'idle',
    pendingCount: 0,
    messageTr: '',
  };

  init() {
    if (this.initialized || typeof window === 'undefined') return;
    this.initialized = true;
    // Queues are loaded only after the authenticated user identity is known.
    this.updateStatus({ kind: 'idle', pendingCount: 0, messageTr: '' });

    window.addEventListener('online', () => {
      void this.flushQueue(true);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && this.queue.length > 0) {
        void this.flushQueue(false);
      }
    });
  }

  onStatus(listener: StatusListener): () => void {
    this.statusListeners.add(listener);
    listener(this.status);
    return () => this.statusListeners.delete(listener);
  }

  onSnapshot(listener: SnapshotListener): () => void {
    this.snapshotListeners.add(listener);
    return () => this.snapshotListeners.delete(listener);
  }

  getStatus(): SyncStatusState {
    return this.status;
  }

  getPendingCount(): number {
    return this.queue.length;
  }

  private updateStatus(next: SyncStatusState) {
    this.status = next;
    for (const listener of this.statusListeners) {
      listener(next);
    }
  }

  private emitSnapshot(snapshot: AuthoritativeLearningSnapshot) {
    for (const listener of this.snapshotListeners) {
      listener(snapshot);
    }
  }

  private storageKey(userId: string): string {
    return `${QUEUE_STORAGE_PREFIX}${userId}`;
  }

  setSessionUser(userId: string | null) {
    this.init();
    if (this.activeUserId === userId) return;
    if (this.activeUserId) {
      writeQueueToStorage(this.storageKey(this.activeUserId), this.queue);
    }
    if (this.retryTimer && typeof window !== 'undefined') window.clearTimeout(this.retryTimer);
    this.retryTimer = null;
    this.flushing = false;
    this.activeUserId = userId;
    this.queue = userId ? readQueueFromStorage(this.storageKey(userId)) : [];
    this.updateStatus(this.queue.length > 0
      ? { kind: 'queued', pendingCount: this.queue.length, messageTr: `${this.queue.length} öğrenme kaydı eşitlenmeyi bekliyor.` }
      : { kind: 'idle', pendingCount: 0, messageTr: '' });
  }

  private persistQueue(next: QueuedLearningEvent[]) {
    this.queue = next;
    if (this.activeUserId) writeQueueToStorage(this.storageKey(this.activeUserId), next);
  }

  clearQueueOnSignOut() {
    if (this.retryTimer) {
      window.clearTimeout(this.retryTimer);
      this.retryTimer = null;
    }
    this.flushing = false;
    if (this.activeUserId) writeQueueToStorage(this.storageKey(this.activeUserId), this.queue);
    this.activeUserId = null;
    this.queue = [];
    this.updateStatus({ kind: 'idle', pendingCount: 0, messageTr: '' });
  }

  private scheduleRetry() {
    if (typeof window === 'undefined') return;
    if (this.retryTimer) window.clearTimeout(this.retryTimer);
    if (this.queue.length === 0) return;
    const earliest = Math.min(...this.queue.map((e) => e.nextRetryAt));
    const waitMs = Math.max(1000, Math.min(30_000, earliest - Date.now()));
    this.retryTimer = window.setTimeout(() => {
      void this.flushQueue(false);
    }, waitMs);
  }

  async fetchAuthoritativeState(): Promise<{
    ok: boolean;
    state?: AuthoritativeLearningSnapshot;
    errorTr?: string;
  }> {
    try {
      const res = await authorizedJsonFetch<{ ok: boolean; state?: AuthoritativeLearningSnapshot }>(
        '/api/learning/state',
        { method: 'GET' }
      );
      if (!res.ok || !res.data.state) {
        return {
          ok: false,
          errorTr: res.data.errorTr || res.data.error || 'Öğrenme verileri yüklenemedi.',
        };
      }
      const snapshot = res.data.state;
      if (!snapshot.curriculumSeeded) {
        this.updateStatus({
          kind: 'warning',
          pendingCount: this.queue.length,
          messageTr:
            'Uyarı: Müfredat tabloları (004) Supabase veritabanında boş. İlerlemenizin kalıcı olması için Admin panelinden 003+004 yüklenmelidir.',
        });
      } else if (!snapshot.xpLedgerReady) {
        this.updateStatus({
          kind: 'warning',
          pendingCount: this.queue.length,
          messageTr:
            'Uyarı: Atomik XP defteri (005 migration) henüz Supabase üzerinde uygulanmadı.',
        });
      }
      this.emitSnapshot(snapshot);
      return { ok: true, state: snapshot };
    } catch (err) {
      if (err instanceof Error && err.message === 'NOT_AUTHENTICATED') {
        return { ok: false, errorTr: 'Oturum açık değil.' };
      }
      return { ok: false, errorTr: 'Supabase sunucusuna bağlanılamadı.' };
    }
  }

  private enqueue(
    type: QueuedEventType,
    endpoint: string,
    payload: Record<string, unknown>,
    idempotencyKey: string
  ) {
    this.init();
    if (!this.activeUserId) {
      this.updateStatus({ kind: 'warning', pendingCount: this.queue.length, messageTr: 'Öğrenme kaydı için kullanıcı oturumu doğrulanmalı.' });
      return;
    }
    const event: QueuedLearningEvent = {
      id: idempotencyKey,
      type,
      endpoint,
      payload: { ...payload, idempotencyKey },
      idempotencyKey,
      attempts: 0,
      createdAt: Date.now(),
      nextRetryAt: Date.now(),
    };
    const next = appendQueuedEvent(this.queue, event);
    this.persistQueue(next);
    void this.flushQueue(true);
  }

  enqueueLessonStart(lessonId: string) {
    const key = makeIdempotencyKey(`start:${lessonId}`);
    this.enqueue('lesson_start', '/api/learning/lesson-start', { lessonId }, key);
  }

  enqueueAnswer(params: {
    lessonId: string;
    exerciseId: string;
    exerciseOrder: number;
    submittedAnswer: string;
    isCorrect: boolean;
    responseTimeMs: number;
  }) {
    const key = makeIdempotencyKey(`ans:${params.lessonId}:${params.exerciseId}`);
    this.enqueue('answer', '/api/learning/answer', params, key);
  }

  enqueueLessonComplete(params: {
    lessonId: string;
    score: number;
    vocabIds: string[];
  }) {
    // Deterministic per-completion attempt key; server enforces single-award XP per (user, lesson).
    const key = makeIdempotencyKey(`complete:${params.lessonId}`);
    this.enqueue('lesson_complete', '/api/learning/lesson-complete', params, key);
  }

  enqueueVocabReview(params: {
    vocabId: string;
    rating: RecallRating;
    responseMs: number;
  }) {
    const key = makeIdempotencyKey(`rev:${params.vocabId}`);
    this.enqueue('vocab_review', '/api/learning/vocab-review', params, key);
  }

  enqueueSpeakingTurn(scenarioId?: string) {
    const key = makeIdempotencyKey(`speak:${scenarioId || 'free_talk'}`);
    this.enqueue('speaking_turn', '/api/learning/speaking-turn', { scenarioId: scenarioId || 'free_talk' }, key);
  }

  async flushQueue(force = false): Promise<void> {
    if (!this.activeUserId || this.flushing || this.queue.length === 0) return;
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      this.updateStatus({
        kind: 'queued',
        pendingCount: this.queue.length,
        messageTr: `Çevrimdışı mod: ${this.queue.length} kayıt bağlantı gelince eşitlenecek.`,
      });
      return;
    }

    const flushUserId = this.activeUserId;
    const session = await getActiveSupabaseSession();
    if (!session?.access_token || session.user.id !== flushUserId || this.activeUserId !== flushUserId) {
      return;
    }

    this.flushing = true;
    this.updateStatus({
      kind: 'syncing',
      pendingCount: this.queue.length,
      messageTr: `${this.queue.length} kayıt Supabase ile eşitleniyor…`,
    });

    let lastWarning = '';
    let lastError = '';
    let remaining = [...this.queue];
    const now = Date.now();

    for (const item of this.queue) {
      if (!force && item.nextRetryAt > now) continue;

      try {
        const res = await authorizedJsonFetch<{
          ok?: boolean;
          persisted?: boolean;
          reason?: string;
          messageTr?: string;
          xpAwarded?: number;
          alreadyAwarded?: boolean;
          state?: AuthoritativeLearningSnapshot;
        }>(item.endpoint, { method: 'POST', body: item.payload });

        // A different account may have signed in while this request was in flight.
        if (this.activeUserId !== flushUserId) return;

        if (res.status === 401) {
          lastError = 'Oturum süresi doldu; lütfen yeniden giriş yapın.';
          break;
        }

        if (res.ok && res.data.ok) {
          if (res.data.persisted === false && res.data.reason === 'CURRICULUM_NOT_SEEDED') {
            lastWarning =
              res.data.messageTr ||
              'Müfredat henüz veritabanına yüklenmediği için (004) bu kayıt geçici olarak bekletildi.';
            // Keep lesson_complete in queue only? No, drop endless retries if 004 missing and warn user honestly.
            remaining = remaining.filter((q) => q.idempotencyKey !== item.idempotencyKey);
          } else {
            remaining = remaining.filter((q) => q.idempotencyKey !== item.idempotencyKey);
          }
          if (res.data.state) {
            this.emitSnapshot(res.data.state);
          }
          this.persistQueue(remaining);
          continue;
        }

        // Never silently discard a learning event. Even permanent 4xx responses
        // remain queued for inspection/recovery instead of losing learner progress.
        const nextAttempts = item.attempts + 1;
        remaining = remaining.map((q) =>
          q.idempotencyKey === item.idempotencyKey
            ? {
                ...q,
                attempts: nextAttempts,
                nextRetryAt: Date.now() + computeRetryDelayMs(nextAttempts),
              }
            : q
        );
        lastError = res.data.errorTr
          || res.data.error
          || (res.status >= 400 && res.status < 500
            ? `Kayıt sunucu tarafından reddedildi (HTTP ${res.status}); kayıt kuyrukta korundu.`
            : 'Geçici sunucu hatası; kayıt kuyrukta korunarak yeniden denenecek.');
        this.persistQueue(remaining);
        if (res.status >= 400 && res.status < 500) {
          // Continue with independent events; this event remains persisted.
          continue;
        }
      } catch (err) {
        if (this.activeUserId !== flushUserId) return;
        if (err instanceof Error && err.message === 'NOT_AUTHENTICATED') {
          break;
        }
        const nextAttempts = item.attempts + 1;
        remaining = remaining.map((q) =>
          q.idempotencyKey === item.idempotencyKey
            ? {
                ...q,
                attempts: nextAttempts,
                nextRetryAt: Date.now() + computeRetryDelayMs(nextAttempts),
              }
            : q
        );
        this.persistQueue(remaining);
        lastError = 'Bağlantı kesildi; kayıtlar güvenli kuyrukta saklandı ve tekrar denenecek.';
        break;
      }
    }

    this.flushing = false;

    if (lastWarning) {
      this.updateStatus({
        kind: 'warning',
        pendingCount: remaining.length,
        messageTr: lastWarning,
      });
    } else if (remaining.length > 0) {
      this.updateStatus({
        kind: 'queued',
        pendingCount: remaining.length,
        messageTr: lastError || `${remaining.length} kayıt yeniden denenmeyi bekliyor.`,
      });
      this.scheduleRetry();
    } else if (lastError) {
      this.updateStatus({
        kind: 'error',
        pendingCount: 0,
        messageTr: lastError,
      });
    } else {
      this.updateStatus({
        kind: 'synced',
        pendingCount: 0,
        messageTr: 'Supabase ile eşitlendi.',
      });
    }
  }
}

export const learningSync = new LearningSyncManager();
