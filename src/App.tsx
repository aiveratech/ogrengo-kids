import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence, MotionConfig } from 'framer-motion';
import { Home, BookOpen, Mic, Library, User, Flame, LogOut } from 'lucide-react';
import type {
  AgeGroup,
  LearnerState,
  NavTab,
  OgoShopState,
  ProfileSubView,
  PronunciationRecord,
  SpeakingSessionRecord,
  TeacherId,
  UserProfile,
} from './types';
import { UI_COPY } from './data/i18n';
import { findLessonById } from './data/curriculum';
import { createDefaultState, localLearnerRepository, recordActivity } from './lib/storage';
import {
  addFamilyChildProfile,
  loadFamilyRegistry,
  removeFamilyProfile,
  switchFamilyProfile,
  syncActiveProfileSnapshot,
  type FamilyRegistry,
} from './lib/familyProfiles';
import {
  configureSessionIdentity,
  clearMemorySession,
  deleteCloudNotification,
  fetchCloudNotifications,
  markCloudNotificationsRead,
  saveCloudNotificationPreferences,
  setExternalAuthToken,
  syncSessionSafety,
  trackProductEvent,
} from './lib/api';
import { adminApi } from './lib/adminApi';
import {
  ensureSupabaseConfigLoaded,
  getSupabaseClient,
  isSupabaseClientConfigured,
  signOutSupabase,
  updateAccountPassword,
} from './lib/supabaseClient';
import { supabaseLearnerRepository } from './lib/supabaseRepository';
import {
  learningSync,
  type AuthoritativeLearningSnapshot,
  type SyncStatusState,
} from './lib/learningSync';
import { scheduleNextReview, type RecallRating } from './lib/srs';
import { OgrengoLogo } from './components/Brand';
import { OnboardingFlow } from './components/OnboardingFlow';
import { HomeDashboard } from './components/HomeDashboard';
import { LearningMap } from './components/LearningMap';
import { LessonPlayer } from './components/LessonPlayer';
import { SpeakStudio } from './components/SpeakStudio';
import { WordsHub } from './components/WordsHub';
import { ProfileHub } from './components/ProfileHub';
import { AdminPortal } from './components/AdminPortal';
import { PWAInstallButton, PWAOfflineAndUpdateBanner } from './components/PWAStatus';
import {
  NotificationBellButton,
  NotificationCenterModal,
  NotificationToast,
} from './components/NotificationCenter';
import {
  buildSmartNotifications,
  countUnreadNotifications,
  getLocalDateKey,
  isWithinQuietHours,
  loadNotificationStore,
  mergeNotifications,
  saveNotificationStore,
  shouldFireDailyReminder,
  showBrowserNotification,
  type AppNotification,
  type NotificationPreferences,
  type NotificationStore,
} from './lib/notifications';
import { PageTransition, SPRING_PLAYFUL } from './components/motion/MotionPrimitives';

function evaluateAchievements(next: LearnerState): LearnerState {
  const earned = new Set(next.earnedAchievements);
  const completedLessons = Object.values(next.lessonProgress).filter(
    (p) => p.status === 'completed'
  ).length;
  const reviewedTotal = Object.values(next.reviewSchedule).reduce(
    (acc, r) => acc + r.exposures,
    0
  );

  if (completedLessons >= 1) earned.add('ach_first_lesson');
  if (completedLessons >= 3) earned.add('ach_unit_master');
  if (reviewedTotal >= 10) earned.add('ach_word_collector');
  if (next.speakingSessions.length >= 1 || next.dailyHistory.some((d) => d.speakingTurns > 0)) {
    earned.add('ach_first_speak');
  }
  if (next.currentStreak >= 3) earned.add('ach_streak_3');
  if (next.totalXp >= 250) earned.add('ach_xp_250');

  return { ...next, earnedAchievements: Array.from(earned) };
}

export default function App() {
  const [state, setState] = useState<LearnerState>(() => localLearnerRepository.load());
  const [familyRegistry, setFamilyRegistry] = useState<FamilyRegistry>(() =>
    loadFamilyRegistry(localLearnerRepository.load())
  );
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeLessonId, setActiveLessonId] = useState<string | null>(null);
  const [speakTeacher, setSpeakTeacher] = useState<TeacherId | undefined>(undefined);
  const [profileSub, setProfileSub] = useState<ProfileSubView>('overview');
  const [isAdminRoute, setIsAdminRoute] = useState<boolean>(() =>
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin')
  );
  const [authEmail, setAuthEmail] = useState<string | null>(null);
  const [syncStatusText, setSyncStatusText] = useState<string>('');
  const [syncState, setSyncState] = useState<SyncStatusState>({
    kind: 'idle',
    pendingCount: 0,
    messageTr: '',
  });
  const [recoveryMode, setRecoveryMode] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [recoveryMsg, setRecoveryMsg] = useState('');
  const [authCallbackNotice, setAuthCallbackNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [signingOut, setSigningOut] = useState(false);
  const [postSignOutStep, setPostSignOutStep] = useState<'splash' | 'auth'>('splash');
  const [notifStore, setNotifStore] = useState<NotificationStore>(() =>
    loadNotificationStore(familyRegistry.activeProfileId)
  );
  const [notifOpen, setNotifOpen] = useState(false);
  const [activeToast, setActiveToast] = useState<AppNotification | null>(null);
  const prevEarnedAchievementsRef = useRef<string[]>(state.earnedAchievements);
  const cloudHydratedRef = useRef(false);
  const callbackHandledRef = useRef(false);
  const syncTimerRef = useRef<number | null>(null);
  const authEmailRef = useRef<string | null>(null);
  authEmailRef.current = authEmail;

  const applyAuthoritativeSnapshot = (snapshot: AuthoritativeLearningSnapshot) => {
    const todayKey = new Date().toISOString().slice(0, 10);
    setState((prev) => {
      const existingHistory = prev.dailyHistory.filter((d) => d.date !== todayKey);
      const lessonMission = snapshot.missions.find((m) => m.missionType === 'lesson');
      const vocabMission = snapshot.missions.find((m) => m.missionType === 'vocab');
      const speakingMission = snapshot.missions.find((m) => m.missionType === 'speaking');
      const xpMission = snapshot.missions.find((m) => m.missionType === 'xp');
      const prevToday = prev.dailyHistory.find((d) => d.date === todayKey);

      const serverTodayEntry = {
        date: todayKey,
        xp: snapshot.dailyXp ?? xpMission?.progress ?? prevToday?.xp ?? 0,
        lessonsCompleted: lessonMission?.progress ?? prevToday?.lessonsCompleted ?? 0,
        wordsReviewed: vocabMission?.progress ?? prevToday?.wordsReviewed ?? 0,
        speakingTurns: speakingMission?.progress ?? prevToday?.speakingTurns ?? 0,
      };

      const completedMissionsToday = snapshot.missions
        .filter((m) => m.completed)
        .map((m) => m.code);

      return {
        ...prev,
        totalXp: snapshot.totalXp,
        todayXp: snapshot.dailyXp,
        currentStreak: snapshot.currentStreak,
        longestStreak: snapshot.longestStreak,
        lastActiveDate: snapshot.lastActiveDate || prev.lastActiveDate,
        hearts: snapshot.profile?.hearts ?? prev.hearts,
        placementScore: snapshot.profile?.placementScore ?? prev.placementScore,
        weakAreas: snapshot.profile?.weakAreas?.length ? snapshot.profile.weakAreas : prev.weakAreas,
        savedWords: snapshot.profile?.savedWords?.length ? snapshot.profile.savedWords : prev.savedWords,
        lessonProgress:
          Object.keys(snapshot.lessonProgress).length > 0 || snapshot.curriculumSeeded
            ? snapshot.lessonProgress
            : prev.lessonProgress,
        // Preserve locally tracked Pre-A1 cards that are not seeded in Supabase yet.
        // For cards present on both sides, keep the most recently reviewed state.
        reviewSchedule: Object.entries(snapshot.reviewSchedule).reduce(
          (merged, [vocabId, serverCard]) => {
            const localCard = merged[vocabId];
            const serverIsNewer =
              !localCard?.lastReviewedAt ||
              Boolean(
                serverCard.lastReviewedAt &&
                  serverCard.lastReviewedAt >= localCard.lastReviewedAt
              );
            if (serverIsNewer) merged[vocabId] = serverCard;
            return merged;
          },
          { ...prev.reviewSchedule }
        ),
        earnedAchievements: snapshot.earnedAchievements,
        completedMissionDates: {
          ...prev.completedMissionDates,
          [todayKey]: completedMissionsToday,
        },
        dailyHistory: [...existingHistory, serverTodayEntry].slice(-30),
        profile: {
          ...prev.profile,
          id: snapshot.userId || prev.profile.id,
          email: snapshot.email || prev.profile.email,
          role:
            snapshot.role === 'admin' ||
            snapshot.role === 'content_editor' ||
            snapshot.role === 'parent'
              ? snapshot.role
              : 'learner',
          name: snapshot.profile?.name || prev.profile.name,
          ageGroup: snapshot.profile?.ageGroup || prev.profile.ageGroup,
          uiLang: snapshot.profile?.uiLang || prev.profile.uiLang,
          currentLevel: snapshot.profile?.currentLevel || prev.profile.currentLevel,
          goal: snapshot.profile?.goal || prev.profile.goal,
          dailyGoalXp: snapshot.profile?.dailyGoalXp ?? prev.profile.dailyGoalXp,
          preferredTeacher: snapshot.profile?.preferredTeacher || prev.profile.preferredTeacher,
          supportTurkish: snapshot.profile?.supportTurkish ?? prev.profile.supportTurkish,
          onboardingCompleted:
            Boolean(snapshot.profile?.onboardingCompleted) || prev.profile.onboardingCompleted,
        },
        parentalControls: snapshot.parentalControls || prev.parentalControls,
      };
    });
  };

  useEffect(() => {
    learningSync.init();
    const unsubStatus = learningSync.onStatus((next) => {
      setSyncState(next);
      if (next.messageTr) setSyncStatusText(next.messageTr);
    });
    const unsubSnap = learningSync.onSnapshot((snapshot) => {
      applyAuthoritativeSnapshot(snapshot);
    });
    return () => {
      unsubStatus();
      unsubSnap();
    };
  }, []);

  // Auto-dismiss auth notices after 4s so stale banners never cover lessons or dashboards.
  useEffect(() => {
    if (!authCallbackNotice) return;
    const timer = window.setTimeout(() => {
      setAuthCallbackNotice(null);
    }, 4000);
    return () => window.clearTimeout(timer);
  }, [authCallbackNotice]);

  useEffect(() => {
    const onPopState = () => {
      setIsAdminRoute(window.location.pathname.startsWith('/admin'));
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    localLearnerRepository.save(state);
    const updatedReg = syncActiveProfileSnapshot(state);
    setFamilyRegistry((prev) =>
      prev.activeProfileId === updatedReg.activeProfileId &&
      prev.profiles.length === updatedReg.profiles.length &&
      prev.profiles.every((p, i) => p.name === updatedReg.profiles[i]?.name && p.preferredTeacher === updatedReg.profiles[i]?.preferredTeacher)
        ? prev
        : updatedReg
    );
    configureSessionIdentity(state.profile.id, state.profile.ageGroup);
  }, [state]);

  // Reload per-profile notification store when active child profile switches
  useEffect(() => {
    setNotifStore(loadNotificationStore(familyRegistry.activeProfileId));
    prevEarnedAchievementsRef.current = state.earnedAchievements;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [familyRegistry.activeProfileId]);

  // Persist notifications per active family profile
  useEffect(() => {
    saveNotificationStore(familyRegistry.activeProfileId, notifStore);
  }, [familyRegistry.activeProfileId, notifStore]);

  // Auto-dismiss notification toast after 4.5s
  useEffect(() => {
    if (!activeToast) return;
    const t = window.setTimeout(() => setActiveToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [activeToast]);

  const pushNotification = (item: AppNotification, showToastNow = true) => {
    setNotifStore((prev) => {
      if (!prev.preferences.inAppEnabled) return prev;
      const merged = mergeNotifications(prev.notifications, [item]);
      return { ...prev, notifications: merged };
    });
    if (showToastNow && notifStore.preferences.inAppEnabled) {
      setActiveToast(item);
      if (
        notifStore.preferences.browserPushEnabled &&
        !isWithinQuietHours(new Date(), notifStore.preferences)
      ) {
        const isTr = state.profile.uiLang === 'tr';
        showBrowserNotification(
          isTr ? item.titleTr : item.titleEn,
          isTr ? item.bodyTr : item.bodyEn,
          item.dedupeKey || item.id
        );
      }
    }
  };

  // Evaluate smart reminders from real learner state (review due, streak, daily goal, parent summary)
  useEffect(() => {
    if (!state.profile.onboardingCompleted) return;
    const smart = buildSmartNotifications(state, notifStore.preferences, new Date());
    if (smart.length === 0) return;
    setNotifStore((prev) => {
      const merged = mergeNotifications(prev.notifications, smart);
      return merged.length === prev.notifications.length ? prev : { ...prev, notifications: merged };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    state.profile.onboardingCompleted,
    state.currentStreak,
    state.todayXp,
    state.profile.dailyGoalXp,
    notifStore.preferences.inAppEnabled,
    notifStore.preferences.streakReminders,
    notifStore.preferences.reviewReminders,
    notifStore.preferences.parentWeeklySummary,
    notifStore.preferences.quietHoursEnabled,
  ]);

  // Lightweight 60s daily study reminder checker (respects quiet hours & goal completion)
  useEffect(() => {
    if (!state.profile.onboardingCompleted) return;
    const checkReminder = () => {
      const now = new Date();
      setNotifStore((prev) => {
        if (
          !shouldFireDailyReminder(
            now,
            prev.preferences,
            state.todayXp,
            state.profile.dailyGoalXp,
            prev.lastDailyReminderDate
          )
        ) {
          return prev;
        }
        const todayKey = getLocalDateKey(now);
        const reminder: AppNotification = {
          id: `notif-daily-${todayKey}`,
          dedupeKey: `daily_reminder:${todayKey}`,
          category: 'lesson',
          titleTr: 'Bugünkü mini ders zamanı!',
          titleEn: 'Time for today’s mini lesson!',
          bodyTr: 'Ogo seni bekliyor. 3 dakikalık eğlenceli bir dersle günlük hedefine ulaş.',
          bodyEn: 'Ogo is waiting! Finish one fun 3-minute lesson to hit your daily goal.',
          actionTab: 'learn',
          isRead: false,
          createdAt: now.toISOString(),
        };
        setActiveToast(reminder);
        if (prev.preferences.browserPushEnabled) {
          const isTr = state.profile.uiLang === 'tr';
          showBrowserNotification(
            isTr ? reminder.titleTr : reminder.titleEn,
            isTr ? reminder.bodyTr : reminder.bodyEn,
            reminder.dedupeKey
          );
        }
        return {
          ...prev,
          lastDailyReminderDate: todayKey,
          notifications: mergeNotifications(prev.notifications, [reminder]),
        };
      });
    };
    checkReminder();
    const timer = window.setInterval(checkReminder, 60_000);
    return () => window.clearInterval(timer);
  }, [state.profile.onboardingCompleted, state.todayXp, state.profile.dailyGoalXp, state.profile.uiLang]);

  // Emit real achievement notifications whenever a new badge is unlocked
  useEffect(() => {
    const prevIds = new Set(prevEarnedAchievementsRef.current);
    const newlyUnlocked = state.earnedAchievements.filter((id) => !prevIds.has(id));
    prevEarnedAchievementsRef.current = state.earnedAchievements;
    if (newlyUnlocked.length === 0 || !notifStore.preferences.achievementAlerts) return;
    for (const achId of newlyUnlocked) {
      pushNotification({
        id: `notif-ach-${achId}`,
        dedupeKey: `achievement:${achId}`,
        category: 'achievement',
        titleTr: 'Yeni rozet kazandın!',
        titleEn: 'New badge unlocked!',
        bodyTr: 'Tebrikler! Rozetler bölümünden yeni başarını görebilirsin.',
        bodyEn: 'Congratulations! Check your new badge in the Badges tab.',
        actionTab: 'profile',
        actionSub: 'achievements',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.earnedAchievements]);

  // Hydrate cloud notifications & preferences once authenticated
  useEffect(() => {
    if (!authEmail) return;
    let active = true;
    void fetchCloudNotifications()
      .then((res) => {
        if (!active || !res.configured) return;
        setNotifStore((prev) => ({
          ...prev,
          notifications: mergeNotifications(prev.notifications, res.notifications || []),
          preferences: res.preferences ? res.preferences : prev.preferences,
        }));
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [authEmail]);

  const handleMarkNotificationRead = (id: string) => {
    setNotifStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.id === id ? { ...n, isRead: true, readAt: new Date().toISOString() } : n
      ),
    }));
    if (authEmail) {
      void markCloudNotificationsRead({ id }).catch(() => {});
    }
  };

  const handleMarkAllNotificationsRead = () => {
    const nowIso = new Date().toISOString();
    setNotifStore((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.isRead ? n : { ...n, isRead: true, readAt: nowIso }
      ),
    }));
    if (authEmail) {
      void markCloudNotificationsRead({ all: true }).catch(() => {});
    }
  };

  const handleDeleteNotification = (id: string) => {
    setNotifStore((prev) => ({
      ...prev,
      notifications: prev.notifications.filter((n) => n.id !== id),
    }));
    if (authEmail) {
      void deleteCloudNotification(id).catch(() => {});
    }
  };

  const handleUpdateNotificationPreferences = (patch: Partial<NotificationPreferences>) => {
    setNotifStore((prev) => {
      const nextPrefs = { ...prev.preferences, ...patch };
      if (authEmail) {
        void saveCloudNotificationPreferences(nextPrefs).catch(() => {});
      }
      return { ...prev, preferences: nextPrefs };
    });
  };

  const handleSyncNotificationsCloud = async (): Promise<string> => {
    const isTr = state.profile.uiLang === 'tr';
    if (!authEmail) {
      return isTr
        ? 'Bulut eşitleme için önce hesabına giriş yap.'
        : 'Sign in first to sync notifications.';
    }
    try {
      const saveRes = await saveCloudNotificationPreferences(notifStore.preferences);
      const listRes = await fetchCloudNotifications();
      if (listRes.configured) {
        setNotifStore((prev) => ({
          ...prev,
          notifications: mergeNotifications(prev.notifications, listRes.notifications || []),
          preferences: listRes.preferences ? listRes.preferences : prev.preferences,
        }));
      }
      if (saveRes.migrationPending || listRes.migrationPending) {
        return isTr
          ? 'Bulut bildirim tablosu hazır değil (014 migrasyonu uygulanmadı). Bildirimler cihazda güvende.'
          : 'Cloud notification table pending migration (014). Alerts remain saved on this device.';
      }
      return saveRes.configured
        ? isTr
          ? 'Bildirimler ve tercihler bulutla eşitlendi.'
          : 'Notifications and preferences synced.'
        : isTr
          ? 'Bulut bağlantısı kapalı; bildirimler bu cihazda saklanıyor.'
          : 'Cloud sync unavailable; alerts stay stored locally.';
    } catch {
      return isTr
        ? 'Buluta ulaşılamadı; bildirimler cihazda güvende.'
        : 'Could not reach cloud; alerts remain on this device.';
    }
  };

  const handleSendSampleNotification = () => {
    pushNotification({
      id: `notif-sample-${Date.now()}`,
      category: 'system',
      titleTr: 'ÖğrenGo Kids · Örnek Bildirim',
      titleEn: 'ÖğrenGo Kids · Sample Alert',
      bodyTr: 'Bildirim merkezi hazır! Günlük derslerin, rozetlerin ve veli özetlerin burada görünecek.',
      bodyEn: 'Notification center is ready! Daily lessons, badges, and parent updates appear here.',
      actionTab: 'learn',
      isRead: false,
      createdAt: new Date().toISOString(),
    });
  };

  const unreadNotificationsCount = countUnreadNotifications(notifStore.notifications);

  // Automatically sync non-XP user preferences only (XP/progress/missions flow strictly via /api/learning/*).
  useEffect(() => {
    if (!authEmail || !cloudHydratedRef.current || !isSupabaseClientConfigured()) return;
    if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    syncTimerRef.current = window.setTimeout(() => {
      supabaseLearnerRepository.syncProfilePreferencesOnly(state).catch(() => {});
    }, 2500);
    return () => {
      if (syncTimerRef.current) window.clearTimeout(syncTimerRef.current);
    };
  }, [
    authEmail,
    state.profile,
    state.parentalControls,
    state.placementScore,
    state.weakAreas,
    state.savedWords,
  ]);

  // Listen to real Supabase Auth state changes, verify session & role, and handle email verification callbacks.
  useEffect(() => {
    let cancelled = false;
    let unsubscribe: (() => void) | undefined;

    const searchParams = new URLSearchParams(window.location.search);
    const rawHash = window.location.hash.startsWith('#') ? window.location.hash.slice(1) : window.location.hash;
    const hashParams = new URLSearchParams(rawHash);

    const callbackType = hashParams.get('type') || searchParams.get('type') || '';
    const isRecoveryCallback =
      searchParams.get('recovery') === '1' || callbackType === 'recovery';
    const isAuthCallback =
      searchParams.has('code') ||
      hashParams.has('access_token') ||
      callbackType === 'signup' ||
      callbackType === 'email' ||
      callbackType === 'magiclink' ||
      callbackType === 'invite';
    const callbackErrorDesc =
      searchParams.get('error_description') || hashParams.get('error_description') || '';

    if (isRecoveryCallback) {
      setRecoveryMode(true);
    }

    const cleanAuthUrl = (targetPath?: string) => {
      const nextUrl = targetPath || (window.location.pathname.startsWith('/admin') ? '/admin' : '/');
      window.history.replaceState({}, '', nextUrl);
    };

    if (callbackErrorDesc) {
      setAuthCallbackNotice({
        type: 'err',
        text: `Doğrulama bağlantısı geçersiz veya süresi dolmuş: ${decodeURIComponent(callbackErrorDesc.replace(/\+/g, ' '))}`,
      });
      cleanAuthUrl('/');
    }

    const applySession = async (
      accessToken: string | null,
      userId: string | null,
      email: string | null,
      fromCallback: boolean
    ) => {
      setExternalAuthToken(accessToken);
      supabaseLearnerRepository.setSession(accessToken, userId);
      setAuthEmail(email);
      learningSync.setSessionUser(accessToken && userId ? userId : null);
      if (!accessToken || !userId) return;

      // Verify the user role from the authoritative backend/Supabase database (never trust client state).
      let resolvedRole: string | null = null;
      try {
        const me = await adminApi.getMe();
        resolvedRole = me.role;
      } catch {
        resolvedRole = null;
      }

      // Flush any offline-queued learning mutations first, then hydrate authoritative DB state.
      await learningSync.flushQueue(true);
      const authStateRes = await learningSync.fetchAuthoritativeState();
      if (!cancelled && authStateRes.ok && authStateRes.state) {
        applyAuthoritativeSnapshot(authStateRes.state);
        if (fromCallback) {
          setState((prev) => ({
            ...prev,
            profile: { ...prev.profile, onboardingCompleted: true },
          }));
        }
        if (authStateRes.state.curriculumSeeded && authStateRes.state.xpLedgerReady) {
          setSyncStatusText('Supabase ile senkronize edildi.');
        }
      } else {
        const res = await supabaseLearnerRepository.loadFromRemote();
        if (!cancelled && res.ok && res.state) {
          setState((prev) => ({
            ...res.state!,
            profile: {
              ...res.state!.profile,
              onboardingCompleted:
                res.state!.profile.onboardingCompleted || prev.profile.onboardingCompleted || fromCallback,
            },
          }));
          setSyncStatusText('Supabase profil verisi yüklendi.');
        } else if (!cancelled && fromCallback) {
          setState((prev) => ({
            ...prev,
            profile: {
              ...prev.profile,
              onboardingCompleted: true,
            },
          }));
        }
      }

      if (cancelled) return;
      cloudHydratedRef.current = true;
      if (!fromCallback) {
        setAuthCallbackNotice(null);
      }

      // Enforce strict learner vs admin separation after email verification callback.
      const isPrivileged = resolvedRole === 'admin' || resolvedRole === 'content_editor';
      if (fromCallback && !isRecoveryCallback && !callbackHandledRef.current) {
        callbackHandledRef.current = true;
        if (window.location.pathname.startsWith('/admin') && !isPrivileged) {
          cleanAuthUrl('/');
          setIsAdminRoute(false);
          setActiveTab('home');
        } else if (!window.location.pathname.startsWith('/admin')) {
          cleanAuthUrl('/');
          setActiveTab('home');
        } else {
          cleanAuthUrl('/admin');
        }
        setAuthCallbackNotice({
          type: 'ok',
          text: isPrivileged
            ? 'E-posta doğrulandı. Yönetici hesabınızla oturum açıldı.'
            : 'E-posta doğrulandı. Öğrenci paneline yönlendirildiniz.',
        });
      }
    };

    (async () => {
      const ready = await ensureSupabaseConfigLoaded();
      if (!ready || cancelled) return;
      const client = getSupabaseClient();
      if (!client) return;

      const { data } = await client.auth.getSession();
      const s = data.session;
      if (s?.access_token && s.user && !cancelled) {
        // Re-verify the JWT against Supabase Auth server before trusting the session.
        const { data: verified, error: verifyErr } = await client.auth.getUser(s.access_token);
        if (!verifyErr && verified.user && !cancelled) {
          await applySession(
            s.access_token,
            verified.user.id,
            verified.user.email || s.user.email || null,
            isAuthCallback
          );
        } else if (verifyErr && !cancelled) {
          await client.auth.signOut().catch(() => {});
          clearMemorySession();
          supabaseLearnerRepository.setSession(null, null);
          cloudHydratedRef.current = false;
          setAuthEmail(null);
          if (isAuthCallback) {
            setAuthCallbackNotice({
              type: 'err',
              text: 'Oturum doğrulanamadı. Lütfen yeniden giriş yapın.',
            });
            cleanAuthUrl('/');
          }
        }
      }

      const { data: listener } = client.auth.onAuthStateChange((event, session) => {
        if (event === 'PASSWORD_RECOVERY') {
          setRecoveryMode(true);
        }
        if (session?.access_token && session.user) {
          const isSignInFromCallback = isAuthCallback && (event === 'SIGNED_IN' || event === 'USER_UPDATED');
          // Defer async work to prevent Supabase Auth JS v2 lock re-entrancy deadlocks.
          window.setTimeout(() => {
            if (!cancelled) {
              void applySession(
                session.access_token,
                session.user.id,
                session.user.email || null,
                isSignInFromCallback
              );
            }
          }, 0);
        } else if (event === 'SIGNED_OUT') {
          cloudHydratedRef.current = false;
          callbackHandledRef.current = false;
          clearMemorySession();
          supabaseLearnerRepository.setSession(null, null);
          learningSync.setSessionUser(null);
          setAuthEmail(null);
          setSyncStatusText('');
        }
      });
      unsubscribe = () => listener.subscription.unsubscribe();
    })();

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  }, []);

  function navigateToAdmin() {
    window.history.pushState({}, '', '/admin');
    setIsAdminRoute(true);
  }

  function navigateToApp() {
    window.history.pushState({}, '', '/');
    setIsAdminRoute(false);
  }

  async function handleCloudSync() {
    if (!isSupabaseClientConfigured()) {
      setSyncStatusText('Supabase anahtarları yapılandırılmadı; veriler yerel cihazda saklanıyor.');
      return;
    }
    setSyncStatusText('Senkronize ediliyor…');
    await learningSync.flushQueue(true);
    const [prefRes, snapRes] = await Promise.all([
      supabaseLearnerRepository.syncProfilePreferencesOnly(state),
      learningSync.fetchAuthoritativeState(),
    ]);
    if (prefRes.ok && snapRes.ok) {
      setSyncStatusText('Tercihler ve öğrenme verileri Supabase ile eşitlendi.');
    } else if (snapRes.errorTr) {
      setSyncStatusText(`Senkronizasyon uyarısı: ${snapRes.errorTr}`);
    } else {
      setSyncStatusText(`Senkronizasyon uyarısı: ${prefRes.reason || 'bilinmeyen hata'}`);
    }
  }

  function resetToLoggedOutScreen(uiLang: 'tr' | 'en') {
    if (syncTimerRef.current) {
      window.clearTimeout(syncTimerRef.current);
      syncTimerRef.current = null;
    }
    cloudHydratedRef.current = false;
    callbackHandledRef.current = false;
    clearMemorySession();
    supabaseLearnerRepository.setSession(null, null);
    learningSync.clearQueueOnSignOut();
    setAuthEmail(null);
    setActiveLessonId(null);
    setActiveTab('home');
    setProfileSub('overview');
    setPostSignOutStep('auth');
    localLearnerRepository.reset();
    setState(createDefaultState(uiLang));
  }

  async function handleSignOut() {
    if (signingOut) return;
    setSigningOut(true);
    const currentLang = state.profile.uiLang;
    try {
      if (authEmailRef.current && (typeof navigator === 'undefined' || navigator.onLine !== false)) {
        await Promise.race([
          learningSync.flushQueue(true),
          new Promise<void>((resolve) => setTimeout(resolve, 2000)),
        ]).catch(() => {});
      }
      await signOutSupabase();
    } finally {
      resetToLoggedOutScreen(currentLang);
      setSigningOut(false);
      setSyncStatusText('Oturum kapatıldı.');
      setAuthCallbackNotice({
        type: 'ok',
        text:
          currentLang === 'tr'
            ? 'Oturum güvenli biçimde kapatıldı.'
            : 'You have been signed out safely.',
      });
    }
  }

  const t = UI_COPY[state.profile.uiLang];

  function handleOnboardingComplete(profilePatch: Partial<UserProfile>, placementScore: number | null) {
    setAuthCallbackNotice(null);
    setPostSignOutStep('splash');
    trackProductEvent('onboarding_completed', {
      level: profilePatch.currentLevel || 'A1',
      placementScore,
    });
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...profilePatch, onboardingCompleted: true },
      placementScore,
      parentalControls: {
        ...prev.parentalControls,
        hidePublicLeaderboards: profilePatch.ageGroup === 'child' ? true : prev.parentalControls.hidePublicLeaderboards,
        disableExternalMessaging: true,
      },
    }));
  }

  function handleLessonStart(lessonId: string) {
    trackProductEvent('first_lesson_started', { lessonId });
    if (authEmailRef.current && isSupabaseClientConfigured()) {
      learningSync.enqueueLessonStart(lessonId);
    }
  }

  function handleAnswerSubmitted(payload: {
    lessonId: string;
    exerciseId: string;
    exerciseOrder: number;
    submittedAnswer: string;
    isCorrect: boolean;
    responseTimeMs: number;
  }) {
    // A missed Pre-A1 target is immediately queued for another local SRS exposure.
    // Keep this local until the corresponding editorial vocabulary is seeded in Supabase.
    if (!payload.isCorrect) {
      const found = findLessonById(payload.lessonId);
      const target = found?.lesson.exercises.find((item) => item.id === payload.exerciseId)?.displayText;
      if (found?.unit.id.startsWith('u_kids_') && target) {
        const vocabId = `v_kids_${target.trim().toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
        setState((prev) => ({
          ...prev,
          reviewSchedule: {
            ...prev.reviewSchedule,
            [vocabId]: scheduleNextReview(
              prev.reviewSchedule[vocabId],
              vocabId,
              'again',
              payload.responseTimeMs
            ),
          },
        }));
        // Persist the missed target to the learner's cloud review schedule as well.
        if (authEmailRef.current && isSupabaseClientConfigured()) {
          learningSync.enqueueVocabReview({
            vocabId,
            rating: 'again',
            responseMs: payload.responseTimeMs,
          });
        }
      }
    }
    if (authEmailRef.current && isSupabaseClientConfigured()) {
      learningSync.enqueueAnswer(payload);
    }
  }

  function handleLessonComplete(result: {
    lessonId: string;
    score: number;
    xpEarned: number;
    vocabIds: string[];
    pronunciation?: Omit<PronunciationRecord, 'id' | 'createdAt'>;
  }) {
    const isRemoteAuth = Boolean(authEmailRef.current && isSupabaseClientConfigured());
    setState((prev) => {
      const existing = prev.lessonProgress[result.lessonId];
      const alreadyCompleted = existing?.status === 'completed';
      // Single-award XP locally too so repeating a completed lesson never inflates optimistic UI.
      const withActivity = alreadyCompleted
        ? prev
        : recordActivity(prev, { xp: result.xpEarned, lessons: 1 });
      const nextSchedule = { ...withActivity.reviewSchedule };
      for (const vid of result.vocabIds) {
        if (!nextSchedule[vid]) {
          nextSchedule[vid] = scheduleNextReview(undefined, vid, result.score >= 70 ? 'good' : 'again');
        }
      }
      const nextPron = result.pronunciation
        ? [
            {
              ...result.pronunciation,
              id: 'pron-' + Date.now(),
              createdAt: new Date().toISOString(),
            },
            ...withActivity.pronunciationHistory,
          ].slice(0, 30)
        : withActivity.pronunciationHistory;

      return evaluateAchievements({
        ...withActivity,
        lessonProgress: {
          ...withActivity.lessonProgress,
          [result.lessonId]: {
            lessonId: result.lessonId,
            status: 'completed',
            bestScore: Math.max(existing?.bestScore || 0, result.score),
            attempts: (existing?.attempts || 0) + 1,
            completedAt: existing?.completedAt || new Date().toISOString(),
          },
        },
        reviewSchedule: nextSchedule,
        pronunciationHistory: nextPron,
      });
    });

    trackProductEvent('lesson_completed', {
      lessonId: result.lessonId,
      score: result.score,
    });

    if (notifStore.preferences.achievementAlerts) {
      pushNotification({
        id: `notif-lesson-${result.lessonId}-${Date.now()}`,
        dedupeKey: `lesson_done:${result.lessonId}:${getLocalDateKey()}`,
        category: 'lesson',
        titleTr: `Ders tamamlandı! (%${result.score})`,
        titleEn: `Lesson completed! (${result.score}%)`,
        bodyTr: `Harika iş! Bir sonraki mikro ders seni Öğrenme Haritasında bekliyor.`,
        bodyEn: `Great job! Your next micro-lesson is waiting on the Learning Map.`,
        actionTab: 'learn',
        isRead: false,
        createdAt: new Date().toISOString(),
      });
    }

    if (isRemoteAuth) {
      learningSync.enqueueLessonComplete({
        lessonId: result.lessonId,
        score: result.score,
        vocabIds: result.vocabIds,
      });
    }

    setActiveLessonId(null);
    setActiveTab('learn');
  }

  function handleReviewCard(vocabId: string, rating: RecallRating, responseMs: number) {
    const isRemoteAuth = Boolean(authEmailRef.current && isSupabaseClientConfigured());
    setState((prev) => {
      const updatedCard = scheduleNextReview(prev.reviewSchedule[vocabId], vocabId, rating, responseMs);
      const withActivity = recordActivity(prev, { xp: 5, words: 1 });
      return evaluateAchievements({
        ...withActivity,
        reviewSchedule: {
          ...withActivity.reviewSchedule,
          [vocabId]: updatedCard,
        },
      });
    });
    if (isRemoteAuth) {
      learningSync.enqueueVocabReview({ vocabId, rating, responseMs });
    }
  }

  function handleSaveSpeakingSession(session: SpeakingSessionRecord) {
    setState((prev) => {
      if (isSupabaseClientConfigured() && authEmail) {
        supabaseLearnerRepository.syncSpeakingSession(session, prev.profile.currentLevel).catch(() => {});
      }
      return evaluateAchievements({
        ...prev,
        speakingSessions: [session, ...prev.speakingSessions].slice(0, 25),
      });
    });
  }

  function handleSavePronunciation(rec: Omit<PronunciationRecord, 'id' | 'createdAt'>) {
    setState((prev) => {
      const withActivity = recordActivity(prev, { xp: 8, speaking: 1 });
      return evaluateAchievements({
        ...withActivity,
        pronunciationHistory: [
          { ...rec, id: 'pron-' + Date.now(), createdAt: new Date().toISOString() },
          ...withActivity.pronunciationHistory,
        ].slice(0, 40),
      });
    });
  }

  function handleSpeakingTurn(xp: number) {
    const isRemoteAuth = Boolean(authEmailRef.current && isSupabaseClientConfigured());
    trackProductEvent('speaking_practiced', { xp });
    setState((prev) => evaluateAchievements(recordActivity(prev, { xp, speaking: 1 })));
    if (isRemoteAuth) {
      learningSync.enqueueSpeakingTurn('speak_studio');
    }
  }

  function handleExportJson() {
    const json = localLearnerRepository.exportJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ogrengo-progress-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleResetAll() {
    clearMemorySession();
    const fresh = localLearnerRepository.reset();
    setState(fresh);
    setActiveTab('home');
    setActiveLessonId(null);
    setProfileSub('overview');
  }

  function handleUpdateOgoShop(nextShop: OgoShopState) {
    setState((prev) => ({ ...prev, ogoShop: nextShop }));
  }

  function handleCompleteStory(storyId: string, xpReward: number) {
    setState((prev) => {
      if (prev.completedStoryIds.includes(storyId)) return prev;
      const withActivity = recordActivity(prev, { xp: xpReward });
      return evaluateAchievements({
        ...withActivity,
        completedStoryIds: [...withActivity.completedStoryIds, storyId],
      });
    });
  }

  function handleMarkUnitOffline(unitId: string) {
    setState((prev) => {
      if (prev.offlineUnitIds.includes(unitId)) return prev;
      return { ...prev, offlineUnitIds: [...prev.offlineUnitIds, unitId] };
    });
  }

  function handleCompleteGuidedMission(missionId: string, xpReward: number) {
    setState((prev) => {
      const already = prev.completedGuidedMissionIds.includes(missionId);
      const withActivity = already ? prev : recordActivity(prev, { xp: xpReward, speaking: 2 });
      return evaluateAchievements({
        ...withActivity,
        completedGuidedMissionIds: already
          ? withActivity.completedGuidedMissionIds
          : [...withActivity.completedGuidedMissionIds, missionId],
      });
    });
  }

  function handleSwitchFamilyProfile(profileId: string) {
    const res = switchFamilyProfile(state, profileId);
    setFamilyRegistry(res.registry);
    setState(res.targetState);
    setActiveLessonId(null);
  }

  function handleAddFamilyProfile(input: { name: string; ageGroup: AgeGroup; preferredTeacher: TeacherId }) {
    const res = addFamilyChildProfile(state, input);
    setFamilyRegistry(res.registry);
    if (res.ok && res.newState) {
      setState(res.newState);
      setActiveLessonId(null);
    }
  }

  function handleRemoveFamilyProfile(profileId: string) {
    const res = removeFamilyProfile(state, profileId);
    setFamilyRegistry(res.registry);
    setState(res.activeState);
  }

  if (isAdminRoute) {
    return <AdminPortal onBackToApp={navigateToApp} />;
  }

  if (recoveryMode) {
    return (
      <div className="min-h-screen bg-[#F4F8FD] flex items-center justify-center px-4">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 shadow-sm space-y-4">
          <OgrengoLogo compact />
          <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">Yeni Parola Belirle</h1>
          <p className="text-xs text-[#52678E]">Supabase doğrulama bağlantısı açıldı. En az 8 karakterli yeni parolanızı girin.</p>
          <input
            type="password"
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            placeholder="Yeni parola"
            className="w-full min-h-[46px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
          />
          {recoveryMsg && <p className="text-xs font-medium text-[#0D2B6B]">{recoveryMsg}</p>}
          <button
            onClick={async () => {
              if (newPassword.length < 8) {
                setRecoveryMsg('Parola en az 8 karakter olmalıdır.');
                return;
              }
              const res = await updateAccountPassword(newPassword);
              if (res.ok) {
                setRecoveryMsg('Parolanız güncellendi.');
                setTimeout(() => {
                  setRecoveryMode(false);
                  window.history.replaceState({}, '', '/');
                }, 900);
              } else {
                setRecoveryMsg(res.errorTr || 'Parola güncellenemedi.');
              }
            }}
            className="w-full min-h-[46px] rounded-xl bg-[#287CF5] text-white font-semibold text-sm cursor-pointer"
          >
            Parolayı Güncelle
          </button>
          <button
            onClick={() => setRecoveryMode(false)}
            className="w-full text-xs text-[#52678E] cursor-pointer"
          >
            Kapat
          </button>
        </div>
      </div>
    );
  }

  if (!state.profile.onboardingCompleted) {
    return (
      <>
        {authCallbackNotice && (
          <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md px-4 py-3 rounded-2xl border shadow-sm flex items-center justify-between gap-3 text-xs font-medium bg-white border-[#DCE6F5] text-[#0D2B6B]">
            <span className={authCallbackNotice.type === 'err' ? 'text-[#991B1B]' : 'text-[#14532D]'}>
              {authCallbackNotice.text}
            </span>
            <button
              onClick={() => setAuthCallbackNotice(null)}
              className="font-semibold text-[#52678E] hover:text-[#0D2B6B] cursor-pointer shrink-0"
            >
              Kapat
            </button>
          </div>
        )}
        <OnboardingFlow
          initialLang={state.profile.uiLang}
          initialStep={postSignOutStep}
          initialAuthMode={postSignOutStep === 'auth' ? 'login' : 'register'}
          onComplete={handleOnboardingComplete}
        />
      </>
    );
  }

  const navItems: Array<{ id: NavTab; label: string; icon: typeof Home }> = [
    { id: 'home', label: t.nav.home, icon: Home },
    { id: 'learn', label: t.nav.learn, icon: BookOpen },
    { id: 'speak', label: t.nav.speak, icon: Mic },
    { id: 'words', label: t.nav.words, icon: Library },
    { id: 'profile', label: t.nav.profile, icon: User },
  ];

  return (
    <MotionConfig reducedMotion="user">
    <div className="min-h-screen bg-[#F4F8FD] flex flex-col lg:flex-row">
      {authCallbackNotice && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 z-50 w-[calc(100%-2rem)] max-w-md px-4 py-3 rounded-2xl border shadow-sm flex items-center justify-between gap-3 text-xs font-medium bg-white border-[#DCE6F5] text-[#0D2B6B]">
          <span className={authCallbackNotice.type === 'err' ? 'text-[#991B1B]' : 'text-[#14532D]'}>
            {authCallbackNotice.text}
          </span>
          <button
            onClick={() => setAuthCallbackNotice(null)}
            className="font-semibold text-[#52678E] hover:text-[#0D2B6B] cursor-pointer shrink-0"
          >
            Kapat
          </button>
        </div>
      )}
      {/* Desktop Persistent Sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-[#DCE6F5] px-5 py-6 justify-between z-30">
        <div className="space-y-8">
          <OgrengoLogo compact />

          <nav className="space-y-1.5" aria-label="Main navigation">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = activeTab === item.id && !activeLessonId;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveLessonId(null);
                    setActiveTab(item.id);
                    if (item.id === 'profile') setProfileSub('overview');
                  }}
                  className={`relative w-full min-h-[46px] px-4 rounded-2xl flex items-center gap-3 text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'text-[#287CF5]'
                      : 'text-[#52678E] hover:bg-[#F4F8FD] hover:text-[#0D2B6B]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="desktop-nav-active"
                      transition={SPRING_PLAYFUL}
                      className="absolute inset-0 rounded-2xl bg-[#EAF2FD] -z-0"
                    />
                  )}
                  <motion.span
                    animate={active ? { scale: 1.12 } : { scale: 1 }}
                    transition={SPRING_PLAYFUL}
                    className="relative z-10 flex items-center"
                  >
                    <Icon className="w-5 h-5 shrink-0" />
                  </motion.span>
                  <span className="relative z-10">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Bottom Compact Learner Summary */}
        <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-2">
          <div className="flex items-center justify-between text-xs font-bold text-[#0D2B6B] tabular-nums">
            <span className="inline-flex items-center gap-1 text-[#F59724]">
              <Flame className="w-4 h-4" />
              {state.currentStreak}d
            </span>
            <span>{state.totalXp} XP</span>
          </div>
          <div className="flex items-center justify-between pt-2 border-t border-[#DCE6F5]">
            <span className="text-xs font-medium text-[#52678E]">{state.profile.currentLevel} · English</span>
            <button
              onClick={() =>
                setState((prev) => ({
                  ...prev,
                  profile: {
                    ...prev.profile,
                    uiLang: prev.profile.uiLang === 'tr' ? 'en' : 'tr',
                  },
                }))
              }
              className="text-xs font-bold text-[#287CF5] hover:underline cursor-pointer"
            >
              {state.profile.uiLang.toUpperCase()}
            </button>
          </div>
          <div className="pt-1 flex justify-center">
            <PWAInstallButton
              lang={state.profile.uiLang}
              onInstalled={() => trackProductEvent('pwa_installed', { surface: 'sidebar' })}
            />
          </div>
          <NotificationBellButton
            unreadCount={unreadNotificationsCount}
            lang={state.profile.uiLang}
            onClick={() => setNotifOpen(true)}
          />
          <button
            onClick={handleSignOut}
            disabled={signingOut}
            className="w-full min-h-[34px] px-3 rounded-xl bg-white hover:bg-[#FEF2F2] border border-[#DCE6F5] text-xs font-semibold text-[#DC2626] inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors disabled:opacity-60"
          >
            <LogOut className="w-3.5 h-3.5" />
            {signingOut
              ? state.profile.uiLang === 'tr'
                ? 'Çıkış yapılıyor…'
                : 'Signing out…'
              : state.profile.uiLang === 'tr'
                ? 'Çıkış Yap'
                : 'Sign Out'}
          </button>
        </div>
      </aside>

      {/* Mobile Compact Top Bar (<= 52px) */}
      <header className="mobile-top-bar lg:hidden sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#DCE6F5] px-4 flex items-center justify-between">
        <OgrengoLogo compact />
        <div className="flex items-center gap-2 text-xs font-bold tabular-nums">
          <PWAInstallButton
            lang={state.profile.uiLang}
            onInstalled={() => trackProductEvent('pwa_installed', { surface: 'mobile_header' })}
          />
          <NotificationBellButton
            compact
            unreadCount={unreadNotificationsCount}
            lang={state.profile.uiLang}
            onClick={() => setNotifOpen(true)}
          />
          <span className="inline-flex items-center gap-1 text-[#F59724]">
            <Flame className="w-4 h-4" />
            {state.currentStreak}
          </span>
          <button
            onClick={() =>
              setState((prev) => ({
                ...prev,
                profile: {
                  ...prev.profile,
                  uiLang: prev.profile.uiLang === 'tr' ? 'en' : 'tr',
                },
              }))
            }
            className="min-w-[36px] min-h-[32px] px-2 rounded-lg bg-[#EAF2FD] text-[#0D2B6B] font-bold cursor-pointer"
          >
            {state.profile.uiLang.toUpperCase()}
          </button>
        </div>
      </header>

      {/* Main Content Canvas */}
      <main className="flex-1 lg:pl-64 w-full">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-10 py-4 sm:py-6 mobile-content-safe-bottom lg:pb-10">
          {authEmail &&
            (syncState.kind === 'queued' ||
              syncState.kind === 'warning' ||
              syncState.kind === 'error') &&
            syncState.messageTr && (
              <div
                className={`mb-4 px-4 py-2.5 rounded-2xl border text-xs font-medium flex items-center justify-between gap-3 ${
                  syncState.kind === 'error'
                    ? 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
                    : syncState.kind === 'warning'
                      ? 'bg-[#FEF3C7] border-[#FCD34D] text-[#78350F]'
                      : 'bg-[#EAF2FD] border-[#287CF5]/30 text-[#0D2B6B]'
                }`}
              >
                <span>{syncState.messageTr}</span>
                {syncState.pendingCount > 0 && (
                  <button
                    onClick={() => void learningSync.flushQueue(true)}
                    className="font-bold underline shrink-0 cursor-pointer"
                  >
                    Şimdi Dene
                  </button>
                )}
              </div>
            )}
          <AnimatePresence mode="wait">
          <PageTransition pageKey={activeLessonId ? `lesson-${activeLessonId}` : `tab-${activeTab}`}>
          {activeLessonId ? (
            <LessonPlayer
              lessonId={activeLessonId}
              state={state}
              onExit={() => setActiveLessonId(null)}
              onLessonStart={handleLessonStart}
              onAnswerSubmitted={handleAnswerSubmitted}
              onComplete={handleLessonComplete}
            />
          ) : activeTab === 'home' ? (
            <HomeDashboard
              state={state}
              onNavigate={(tab) => setActiveTab(tab)}
              onStartLesson={(lid) => setActiveLessonId(lid)}
              onOpenTeacher={(tid) => {
                setSpeakTeacher(tid);
                setActiveTab('speak');
              }}
              onOpenProfileView={(sub) => {
                setProfileSub(sub);
                setActiveTab('profile');
              }}
              onCompleteStory={handleCompleteStory}
            />
          ) : activeTab === 'learn' ? (
            <LearningMap
              state={state}
              onStartLesson={(lid) => setActiveLessonId(lid)}
              onCompleteStory={handleCompleteStory}
              onMarkUnitOffline={handleMarkUnitOffline}
            />
          ) : activeTab === 'speak' ? (
            <SpeakStudio
              state={state}
              initialTeacher={speakTeacher}
              onSelectTeacher={(tid) =>
                setState((prev) => ({ ...prev, profile: { ...prev.profile, preferredTeacher: tid } }))
              }
              onSaveSession={handleSaveSpeakingSession}
              onSavePronunciation={handleSavePronunciation}
              onSpeakingTurn={handleSpeakingTurn}
              onCompleteGuidedMission={handleCompleteGuidedMission}
            />
          ) : activeTab === 'words' ? (
            <WordsHub state={state} onReviewCard={handleReviewCard} />
          ) : (
            <ProfileHub
              state={state}
              activeSub={profileSub}
              onChangeSub={setProfileSub}
              onUpdateProfile={(patch) => {
                setState((prev) => ({ ...prev, profile: { ...prev.profile, ...patch } }));
                if (patch.ageGroup) {
                  syncSessionSafety({ ageGroup: patch.ageGroup }).catch(() => {});
                }
              }}
              onUpdateParental={(patch) => {
                setState((prev) => {
                  const nextParental = { ...prev.parentalControls, ...patch };
                  syncSessionSafety({
                    parentEmail: nextParental.parentEmail || undefined,
                    consentVerified: nextParental.consentVerified,
                  }).catch(() => {});
                  return {
                    ...prev,
                    parentalControls: nextParental,
                  };
                });
              }}
              onUpdateOgoShop={handleUpdateOgoShop}
              familyProfiles={familyRegistry.profiles}
              activeFamilyProfileId={familyRegistry.activeProfileId}
              onSwitchFamilyProfile={handleSwitchFamilyProfile}
              onAddFamilyProfile={handleAddFamilyProfile}
              onRemoveFamilyProfile={handleRemoveFamilyProfile}
              onToggleUnitPublish={(unitId) =>
                setState((prev) => {
                  const cur = prev.publishedOverrides[unitId] ?? true;
                  return {
                    ...prev,
                    publishedOverrides: { ...prev.publishedOverrides, [unitId]: !cur },
                  };
                })
              }
              onExportData={handleExportJson}
              onResetAllData={handleResetAll}
              onOpenAdminPortal={navigateToAdmin}
              onSyncCloud={handleCloudSync}
              onSignOut={handleSignOut}
              signingOut={signingOut}
              syncStatusText={syncStatusText}
              authEmail={authEmail}
              notificationPreferences={notifStore.preferences}
              unreadNotificationsCount={unreadNotificationsCount}
              onUpdateNotificationPreferences={handleUpdateNotificationPreferences}
              onOpenNotificationsCenter={() => setNotifOpen(true)}
              onSendSampleNotification={handleSendSampleNotification}
              onSyncNotificationsCloud={handleSyncNotificationsCloud}
            />
          )}
          </PageTransition>
          </AnimatePresence>
        </div>
      </main>

      {/* Mobile Fixed 5-Tab Bottom Navigation (64px) — matches exact reference bar */}
      {!activeLessonId && (
      <nav
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 mobile-bottom-nav bg-white/95 backdrop-blur-md border-t border-[#DCE6F5] grid grid-cols-5 items-center"
        aria-label="Bottom navigation"
      >
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id && !activeLessonId;
          return (
            <button
              key={item.id}
              onClick={() => {
                setActiveLessonId(null);
                setActiveTab(item.id);
                if (item.id === 'profile') setProfileSub('overview');
              }}
              className={`relative min-h-[48px] flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                active ? 'text-[#287CF5]' : 'text-[#52678E]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="mobile-nav-indicator"
                  transition={SPRING_PLAYFUL}
                  className="absolute top-0 left-1/2 -translate-x-1/2 w-8 h-1 rounded-full bg-[#287CF5]"
                />
              )}
              <motion.span
                animate={active ? { y: -2, scale: 1.14 } : { y: 0, scale: 1 }}
                transition={SPRING_PLAYFUL}
              >
                <Icon className={`w-5 h-5 ${active ? 'stroke-[2.5]' : 'stroke-[1.9]'}`} />
              </motion.span>
              <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[68px]">
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
      )}
      <NotificationCenterModal
        open={notifOpen}
        notifications={notifStore.notifications}
        lang={state.profile.uiLang}
        onClose={() => setNotifOpen(false)}
        onMarkRead={handleMarkNotificationRead}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onDelete={handleDeleteNotification}
        onOpenSettings={() => {
          setActiveLessonId(null);
          setActiveTab('profile');
          setProfileSub('notifications');
        }}
        onNavigate={(tab, sub, lessonId) => {
          if (lessonId) {
            setActiveLessonId(lessonId);
            return;
          }
          setActiveLessonId(null);
          setActiveTab(tab);
          if (tab === 'profile' && sub) setProfileSub(sub);
        }}
      />
      <NotificationToast
        notification={activeToast}
        lang={state.profile.uiLang}
        onDismiss={() => setActiveToast(null)}
        onOpen={(n) => {
          handleMarkNotificationRead(n.id);
          setActiveToast(null);
          if (n.actionLessonId) {
            setActiveLessonId(n.actionLessonId);
          } else if (n.actionTab) {
            setActiveLessonId(null);
            setActiveTab(n.actionTab);
            if (n.actionTab === 'profile' && n.actionSub) setProfileSub(n.actionSub);
          }
        }}
      />
      <PWAOfflineAndUpdateBanner lang={state.profile.uiLang} />
    </div>
    </MotionConfig>
  );
}
