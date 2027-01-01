import type { LearnerState, NavTab, ProfileSubView } from '../types';
import { isCardDue } from './srs';

export type NotificationCategory =
  | 'lesson'
  | 'streak'
  | 'achievement'
  | 'review'
  | 'parent'
  | 'billing'
  | 'system';

export interface AppNotification {
  id: string;
  category: NotificationCategory;
  titleTr: string;
  titleEn: string;
  bodyTr: string;
  bodyEn: string;
  actionTab?: NavTab;
  actionSub?: ProfileSubView;
  actionLessonId?: string;
  dedupeKey?: string;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
}

export interface NotificationPreferences {
  inAppEnabled: boolean;
  browserPushEnabled: boolean;
  dailyReminderEnabled: boolean;
  dailyReminderTime: string; // HH:MM
  streakReminders: boolean;
  reviewReminders: boolean;
  achievementAlerts: boolean;
  parentWeeklySummary: boolean;
  billingReminders: boolean;
  quietHoursEnabled: boolean;
  quietHoursStart: string; // HH:MM
  quietHoursEnd: string; // HH:MM
}

export interface NotificationStore {
  notifications: AppNotification[];
  preferences: NotificationPreferences;
  lastDailyReminderDate: string | null;
}

export const MAX_STORED_NOTIFICATIONS = 60;

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  inAppEnabled: true,
  browserPushEnabled: false,
  dailyReminderEnabled: true,
  dailyReminderTime: '18:00',
  streakReminders: true,
  reviewReminders: true,
  achievementAlerts: true,
  parentWeeklySummary: true,
  billingReminders: true,
  quietHoursEnabled: true,
  quietHoursStart: '21:00',
  quietHoursEnd: '08:00',
};

const TIME_HH_MM_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

export function isValidTimeHHMM(value: unknown): value is string {
  return typeof value === 'string' && TIME_HH_MM_RE.test(value.trim());
}

export function sanitizeNotificationPreferences(
  raw: Partial<NotificationPreferences> | null | undefined,
  fallback: NotificationPreferences = DEFAULT_NOTIFICATION_PREFERENCES
): NotificationPreferences {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  return {
    inAppEnabled: typeof raw.inAppEnabled === 'boolean' ? raw.inAppEnabled : fallback.inAppEnabled,
    browserPushEnabled:
      typeof raw.browserPushEnabled === 'boolean'
        ? raw.browserPushEnabled
        : fallback.browserPushEnabled,
    dailyReminderEnabled:
      typeof raw.dailyReminderEnabled === 'boolean'
        ? raw.dailyReminderEnabled
        : fallback.dailyReminderEnabled,
    dailyReminderTime: isValidTimeHHMM(raw.dailyReminderTime)
      ? raw.dailyReminderTime.trim()
      : fallback.dailyReminderTime,
    streakReminders:
      typeof raw.streakReminders === 'boolean' ? raw.streakReminders : fallback.streakReminders,
    reviewReminders:
      typeof raw.reviewReminders === 'boolean' ? raw.reviewReminders : fallback.reviewReminders,
    achievementAlerts:
      typeof raw.achievementAlerts === 'boolean'
        ? raw.achievementAlerts
        : fallback.achievementAlerts,
    parentWeeklySummary:
      typeof raw.parentWeeklySummary === 'boolean'
        ? raw.parentWeeklySummary
        : fallback.parentWeeklySummary,
    billingReminders:
      typeof raw.billingReminders === 'boolean' ? raw.billingReminders : fallback.billingReminders,
    quietHoursEnabled:
      typeof raw.quietHoursEnabled === 'boolean'
        ? raw.quietHoursEnabled
        : fallback.quietHoursEnabled,
    quietHoursStart: isValidTimeHHMM(raw.quietHoursStart)
      ? raw.quietHoursStart.trim()
      : fallback.quietHoursStart,
    quietHoursEnd: isValidTimeHHMM(raw.quietHoursEnd)
      ? raw.quietHoursEnd.trim()
      : fallback.quietHoursEnd,
  };
}

function parseMinutes(hhmm: string): number {
  const [h, m] = hhmm.split(':').map(Number);
  return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
}

/**
 * Checks whether `now` falls inside configured quiet hours (handles overnight windows like 21:00 -> 08:00).
 */
export function isWithinQuietHours(now: Date, prefs: NotificationPreferences): boolean {
  if (!prefs.quietHoursEnabled) return false;
  if (!isValidTimeHHMM(prefs.quietHoursStart) || !isValidTimeHHMM(prefs.quietHoursEnd)) {
    return false;
  }
  const current = now.getHours() * 60 + now.getMinutes();
  const start = parseMinutes(prefs.quietHoursStart);
  const end = parseMinutes(prefs.quietHoursEnd);
  if (start === end) return false;
  if (start < end) {
    return current >= start && current < end;
  }
  // Overnight range (e.g. 21:00 to 08:00)
  return current >= start || current < end;
}

export function getLocalDateKey(now: Date = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function shouldFireDailyReminder(
  now: Date,
  prefs: NotificationPreferences,
  todayXp: number,
  dailyGoalXp: number,
  lastFiredDate: string | null
): boolean {
  if (!prefs.inAppEnabled || !prefs.dailyReminderEnabled) return false;
  if (isWithinQuietHours(now, prefs)) return false;
  const todayKey = getLocalDateKey(now);
  if (lastFiredDate === todayKey) return false;
  if (dailyGoalXp > 0 && todayXp >= dailyGoalXp) return false;
  if (!isValidTimeHHMM(prefs.dailyReminderTime)) return false;
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const targetMinutes = parseMinutes(prefs.dailyReminderTime);
  return currentMinutes >= targetMinutes;
}

export function buildNotificationStorageKey(profileId: string): string {
  const clean = (profileId || 'default').replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 64) || 'default';
  return `ogrengo_notifications_v1:${clean}`;
}

export function loadNotificationStore(profileId: string): NotificationStore {
  const empty: NotificationStore = {
    notifications: [],
    preferences: { ...DEFAULT_NOTIFICATION_PREFERENCES },
    lastDailyReminderDate: null,
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(buildNotificationStorageKey(profileId));
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<NotificationStore>;
    const list = Array.isArray(parsed.notifications)
      ? parsed.notifications.filter((n): n is AppNotification => Boolean(n && typeof n.id === 'string'))
      : [];
    return {
      notifications: list.slice(0, MAX_STORED_NOTIFICATIONS),
      preferences: sanitizeNotificationPreferences(parsed.preferences),
      lastDailyReminderDate:
        typeof parsed.lastDailyReminderDate === 'string' ? parsed.lastDailyReminderDate : null,
    };
  } catch {
    return empty;
  }
}

export function saveNotificationStore(profileId: string, store: NotificationStore): void {
  if (typeof window === 'undefined') return;
  try {
    const trimmed: NotificationStore = {
      ...store,
      notifications: store.notifications.slice(0, MAX_STORED_NOTIFICATIONS),
    };
    window.localStorage.setItem(buildNotificationStorageKey(profileId), JSON.stringify(trimmed));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

/**
 * Merges incoming notifications into existing list without duplicating dedupeKeys
 * and preserving read state of existing items.
 */
export function mergeNotifications(
  existing: AppNotification[],
  incoming: AppNotification[]
): AppNotification[] {
  const byKey = new Map<string, AppNotification>();
  const ordered: AppNotification[] = [];

  for (const item of existing) {
    const key = item.dedupeKey || item.id;
    if (!byKey.has(key)) {
      byKey.set(key, item);
      ordered.push(item);
    }
  }

  for (const item of incoming) {
    const key = item.dedupeKey || item.id;
    if (!byKey.has(key)) {
      byKey.set(key, item);
      ordered.unshift(item);
    }
  }

  return ordered
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : a.createdAt > b.createdAt ? -1 : 0))
    .slice(0, MAX_STORED_NOTIFICATIONS);
}

export function countUnreadNotifications(list: AppNotification[]): number {
  let count = 0;
  for (const item of list) {
    if (!item.isRead) count += 1;
  }
  return count;
}

/**
 * Generates real, state-backed smart notifications for the current day without inventing fake data.
 */
export function buildSmartNotifications(
  state: LearnerState,
  prefs: NotificationPreferences,
  now: Date = new Date()
): AppNotification[] {
  if (!prefs.inAppEnabled) return [];
  const items: AppNotification[] = [];
  const todayKey = getLocalDateKey(now);
  const nowIso = now.toISOString();
  const quiet = isWithinQuietHours(now, prefs);

  // 1. Vocabulary review reminder when actual SRS cards are due
  if (prefs.reviewReminders && !quiet) {
    const dueCount = Object.values(state.reviewSchedule).filter((c) => isCardDue(c)).length;
    if (dueCount > 0) {
      items.push({
        id: `notif-review-${todayKey}`,
        dedupeKey: `review_due:${todayKey}`,
        category: 'review',
        titleTr: `${dueCount} kelime tekrar bekliyor`,
        titleEn: `${dueCount} word(s) ready to review`,
        bodyTr: 'Kısa bir kelime tekrarıyla öğrendiklerini kalıcı hale getirebilirsin.',
        bodyEn: 'A quick review helps keep your words fresh.',
        actionTab: 'words',
        isRead: false,
        createdAt: nowIso,
      });
    }
  }

  // 2. Streak reminder if learner has an active streak and no XP earned today yet
  if (prefs.streakReminders && !quiet && state.currentStreak > 0 && state.todayXp === 0) {
    items.push({
      id: `notif-streak-${todayKey}`,
      dedupeKey: `streak_keep:${todayKey}`,
      category: 'streak',
      titleTr: `${state.currentStreak} günlük serini koru!`,
      titleEn: `Protect your ${state.currentStreak}-day streak!`,
      bodyTr: 'Bugün 3 dakikalık bir mikro dersle Ogo ile serini sürdür.',
      bodyEn: 'Finish one short micro-lesson today to keep your streak alive.',
      actionTab: 'learn',
      isRead: false,
      createdAt: nowIso,
    });
  }

  // 3. Daily goal celebration once reached
  if (state.profile.dailyGoalXp > 0 && state.todayXp >= state.profile.dailyGoalXp) {
    items.push({
      id: `notif-goal-${todayKey}`,
      dedupeKey: `daily_goal:${todayKey}`,
      category: 'lesson',
      titleTr: 'Harika! Günlük hedef tamamlandı',
      titleEn: 'Awesome! Daily goal reached',
      bodyTr: `Bugün ${state.todayXp} XP kazandın. Ogo seninle gurur duyuyor!`,
      bodyEn: `You earned ${state.todayXp} XP today. Ogo is proud of you!`,
      actionTab: 'home',
      isRead: false,
      createdAt: nowIso,
    });
  }

  // 4. Weekly parent summary hint on Sundays or after 3+ completed lessons
  const completedLessons = Object.values(state.lessonProgress).filter(
    (p) => p.status === 'completed'
  ).length;
  if (prefs.parentWeeklySummary && (now.getDay() === 0 || completedLessons >= 3)) {
    const weekNumber = Math.ceil(now.getDate() / 7);
    const weekKey = `${now.getFullYear()}-${now.getMonth() + 1}-w${weekNumber}`;
    items.push({
      id: `notif-parent-${weekKey}`,
      dedupeKey: `parent_summary:${weekKey}`,
      category: 'parent',
      titleTr: 'Haftalık veli raporu hazır',
      titleEn: 'Weekly parent report ready',
      bodyTr: 'Çocuğunuzun haftalık ilerlemesini ve evde oyun önerilerini Ebeveyn bölümünden inceleyin.',
      bodyEn: 'Review weekly progress and home play tips in the Parental section.',
      actionTab: 'profile',
      actionSub: 'parental',
      isRead: false,
      createdAt: nowIso,
    });
  }

  return items;
}

export type BrowserNotificationPermissionState =
  | 'granted'
  | 'denied'
  | 'default'
  | 'unsupported';

export function getBrowserNotificationPermission(): BrowserNotificationPermissionState {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function requestBrowserNotificationPermission(): Promise<BrowserNotificationPermissionState> {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') {
    return 'unsupported';
  }
  try {
    return await Notification.requestPermission();
  } catch {
    return Notification.permission || 'unsupported';
  }
}

export function showBrowserNotification(
  title: string,
  body: string,
  tag?: string
): boolean {
  if (typeof window === 'undefined' || typeof Notification === 'undefined') return false;
  if (Notification.permission !== 'granted') return false;
  try {
    // Prefer service worker notification when available for mobile/PWA reliability
    if (navigator.serviceWorker?.controller) {
      navigator.serviceWorker.ready
        .then((reg) => {
          return reg.showNotification(title, {
            body,
            icon: '/pwa-192x192.png',
            badge: '/pwa-192x192.png',
            tag: tag || 'ogrengo-kids',
          });
        })
        .catch(() => {
          new Notification(title, { body, icon: '/pwa-192x192.png', tag });
        });
      return true;
    }
    new Notification(title, { body, icon: '/pwa-192x192.png', tag });
    return true;
  } catch {
    return false;
  }
}
