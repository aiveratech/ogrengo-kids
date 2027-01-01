import { apiUrl } from './apiUrl';
import type { AgeGroup, CEFRLevel, LearningGoal, TeacherId, UILanguage } from '../types';

export interface TeacherChatResponse {
  reply: string;
  turkishTranslation: string;
  grammarCorrection: string;
  betterExpression: string;
  vocabularySuggestions: string[];
  encouragement: string;
}

export interface WritingEvaluationResponse {
  score: number;
  clarityLevel: 'strong' | 'developing' | 'needs_practice';
  correctedText: string;
  feedback: string;
  feedbackTurkish: string;
  strengths: string[];
  improvements: string[];
}

export interface ConversationSummaryResponse {
  summary: string;
  summaryTurkish: string;
  grammarPoints: string[];
  keyVocabulary: string[];
  recommendedNextStep: string;
}

export interface AiUsageStatus {
  date: string;
  tier: 'free' | 'plus' | 'pro';
  authMode: 'supabase' | 'local_preview';
  text: { used: number; limit: number };
  tts: { used: number; limit: number };
  childSafetyEnforced: boolean;
  parentalConsentVerified: boolean;
}

export class ApiClientError extends Error {
  status: number;
  errorCode: string;
  errorTr: string;

  constructor(status: number, errorCode: string, message: string, errorTr?: string) {
    super(message);
    this.status = status;
    this.errorCode = errorCode;
    this.errorTr = errorTr || message;
  }
}

// Keep Bearer session token strictly in memory (never localStorage / sessionStorage).
let memorySessionToken: string | null = null;
let pendingSessionPromise: Promise<string> | null = null;
let lastKnownUserId: string | null = null;
let lastKnownAgeGroup: AgeGroup = 'adult';

export function setExternalAuthToken(token: string | null) {
  memorySessionToken = token;
}

export function clearMemorySession() {
  memorySessionToken = null;
}

export function configureSessionIdentity(userId: string, ageGroup: AgeGroup) {
  lastKnownUserId = userId;
  lastKnownAgeGroup = ageGroup;
}

async function ensureBearerToken(): Promise<string> {
  if (memorySessionToken) return memorySessionToken;
  if (pendingSessionPromise) return pendingSessionPromise;

  pendingSessionPromise = (async () => {
    const res = await fetch(apiUrl('/api/auth/session'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: lastKnownUserId || undefined,
        ageGroup: lastKnownAgeGroup,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      token?: string;
      error?: string;
      errorTr?: string;
      errorCode?: string;
    };
    if (!res.ok || !data.token) {
      throw new ApiClientError(
        res.status,
        data.errorCode || 'SESSION_ERROR',
        data.error || 'Could not start an authenticated session.',
        data.errorTr || 'Güvenli oturum başlatılamadı.'
      );
    }
    memorySessionToken = data.token;
    return data.token;
  })();

  try {
    return await pendingSessionPromise;
  } finally {
    pendingSessionPromise = null;
  }
}

async function authenticatedRequest<T>(
  url: string,
  options: { method: 'GET' | 'POST' | 'PUT'; body?: unknown; signal?: AbortSignal },
  allowRetry = true
): Promise<T> {
  const token = await ensureBearerToken();
  const res = await fetch(apiUrl(url), {
    method: options.method,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
    signal: options.signal,
  });

  const data = (await res.json().catch(() => ({}))) as T & {
    error?: string;
    errorTr?: string;
    errorCode?: string;
  };

  if (res.status === 401 && allowRetry) {
    memorySessionToken = null;
    return authenticatedRequest<T>(url, options, false);
  }

  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      data.errorCode || 'REQUEST_FAILED',
      data.error || `Request failed (${res.status})`,
      data.errorTr || 'İstek tamamlanamadı.'
    );
  }
  return data;
}

export async function syncSessionSafety(payload: {
  ageGroup?: AgeGroup;
  parentEmail?: string;
  consentVerified?: boolean;
}): Promise<{ ageGroup: AgeGroup; consentVerified: boolean; verificationMethod: string }> {
  return authenticatedRequest('/api/auth/session-safety', {
    method: 'POST',
    body: payload,
  });
}

export function fetchAiUsage(): Promise<AiUsageStatus> {
  return authenticatedRequest<AiUsageStatus>('/api/ai/usage', { method: 'GET' });
}

export function sendTeacherChat(payload: {
  teacherId: TeacherId;
  cefrLevel: CEFRLevel;
  ageGroup: AgeGroup;
  goal: LearningGoal;
  uiLang: UILanguage;
  supportTurkish: boolean;
  scenarioTitle?: string;
  scenarioGoal?: string;
  weakAreas?: string[];
  history: Array<{ role: 'user' | 'teacher'; text: string }>;
  userMessage: string;
}): Promise<TeacherChatResponse> {
  return authenticatedRequest<TeacherChatResponse>('/api/ai/teacher-chat', {
    method: 'POST',
    body: payload,
  });
}

export function evaluateWritingWithAi(payload: {
  cefrLevel: CEFRLevel;
  prompt: string;
  submission: string;
  ageGroup: AgeGroup;
  supportTurkish: boolean;
}): Promise<WritingEvaluationResponse> {
  return authenticatedRequest<WritingEvaluationResponse>('/api/ai/evaluate-writing', {
    method: 'POST',
    body: payload,
  });
}

export function summarizeConversationWithAi(payload: {
  teacherId: TeacherId;
  cefrLevel: CEFRLevel;
  scenarioTitle?: string;
  messages: Array<{ role: 'user' | 'teacher'; text: string }>;
}): Promise<ConversationSummaryResponse> {
  return authenticatedRequest<ConversationSummaryResponse>('/api/ai/conversation-summary', {
    method: 'POST',
    body: payload,
  });
}

export interface TeacherTtsResponse {
  audioBase64?: string;
  mimeType?: string;
  voice?: string;
  language?: string;
  cached?: boolean;
  fallbackToBrowser?: boolean;
  reason?: string;
  retryAfterSeconds?: number;
}

export function requestTeacherTts(
  text: string,
  teacherId: TeacherId,
  signal?: AbortSignal
): Promise<TeacherTtsResponse> {
  return authenticatedRequest<TeacherTtsResponse>('/api/ai/tts', {
    method: 'POST',
    body: { text, teacherId },
    signal,
  });
}

export function transcribeSpeechAudio(payload: {
  audioBase64: string;
  mimeType: string;
}): Promise<{ transcript: string }> {
  return authenticatedRequest('/api/ai/transcribe-speech', {
    method: 'POST',
    body: payload,
  });
}

export interface AcousticPronunciationResponse {
  recognizedText: string;
  clarityScore: number;
  phonemeScore: number;
  fluencyScore: number;
  stressScore: number;
  wpm: number;
  feedbackEn: string;
  feedbackTurkish: string;
  missedWords: string[];
  assessmentMethod: 'acoustic_provider';
  acousticAvailable: boolean;
  speechDetected?: boolean;
  audioQuality?: 'clear' | 'noisy' | 'silent';
}

export function evaluatePronunciationAudio(payload: {
  audioBase64: string;
  mimeType: string;
  targetText: string;
  cefrLevel: CEFRLevel;
}): Promise<AcousticPronunciationResponse> {
  return authenticatedRequest<AcousticPronunciationResponse>('/api/ai/evaluate-pronunciation-audio', {
    method: 'POST',
    body: payload,
  });
}

export function requestParentalConsentCode(parentEmail: string, declarationAccepted: boolean): Promise<{
  ok: boolean;
  parentEmail: string;
  expiresAt: string;
  devPreviewCode?: string;
  messageTr: string;
}> {
  return authenticatedRequest('/api/auth/parental-consent/request', {
    method: 'POST',
    body: { parentEmail, declarationAccepted },
  });
}

export function verifyParentalConsentCode(code: string): Promise<{ ok: boolean; consentVerified: boolean }> {
  return authenticatedRequest('/api/auth/parental-consent/verify', {
    method: 'POST',
    body: { code },
  });
}

export function fetchBillingStatus(): Promise<import('../types').BillingStatusInfo> {
  return authenticatedRequest('/api/billing/status', { method: 'GET' });
}

export function startFreeTrial(): Promise<{ ok: boolean; tier: 'plus'; status: 'trialing'; trialEndsAt: string }> {
  return authenticatedRequest('/api/billing/start-trial', { method: 'POST', body: {} });
}

export function createCheckoutSession(
  plan: 'plus' | 'pro',
  options?: { interval?: 'monthly' | 'annual'; founding?: boolean }
): Promise<{ ok: boolean; url: string }> {
  return authenticatedRequest('/api/billing/checkout-session', {
    method: 'POST',
    body: {
      plan,
      interval: options?.interval || 'annual',
      founding: Boolean(options?.founding),
    },
  });
}

export async function getBillingProviders(): Promise<import('./billingProviders').BillingProvidersStatus> {
  const res = await fetch(apiUrl('/api/billing/providers'));
  const data = (await res.json().catch(() => ({}))) as import('./billingProviders').BillingProvidersStatus & {
    error?: string;
    errorTr?: string;
    errorCode?: string;
  };
  if (!res.ok) {
    throw new ApiClientError(
      res.status,
      data.errorCode || 'PROVIDERS_FETCH_FAILED',
      data.error || 'Could not load billing providers.',
      data.errorTr || 'Ödeme sağlayıcı bilgisi alınamadı.'
    );
  }
  return data;
}

export function verifyGooglePlayPurchase(payload: {
  productId: string;
  purchaseToken: string;
  packageName?: string;
}): Promise<{
  ok: boolean;
  tier: 'plus' | 'pro';
  status: 'active' | 'trialing' | 'past_due' | 'cancelled';
  billingInterval: 'monthly' | 'yearly';
  expiryTime: string | null;
  autoRenew: boolean;
}> {
  return authenticatedRequest('/api/billing/google-play/verify', {
    method: 'POST',
    body: payload,
  });
}

export function createTurkishCheckout(payload: {
  provider: 'iyzico' | 'paytr';
  plan: 'plus' | 'pro';
  interval: 'monthly' | 'yearly';
}): Promise<{
  ok: boolean;
  provider: 'iyzico' | 'paytr';
  orderRef: string;
  plan: 'plus' | 'pro';
  interval: 'monthly' | 'yearly';
  currency: 'TRY';
  amountTry: number;
  checkoutUrl?: string;
  iframeToken?: string;
  sandbox?: boolean;
}> {
  return authenticatedRequest('/api/billing/tr/checkout', {
    method: 'POST',
    body: payload,
  });
}

export function fetchLiveLeague(): Promise<{
  ok: boolean;
  leagueHiddenByParentalControl: boolean;
  leagueTier: 'bronze' | 'silver' | 'gold' | 'diamond';
  userRank: number | null;
  standings: import('../types').LeagueStandingRow[];
}> {
  return authenticatedRequest('/api/social/league', { method: 'GET' });
}

export function fetchReferralStatus(): Promise<{
  ok: boolean;
  migration006Required?: boolean;
  code: string | null;
  redeemedCount: number;
  alreadyRedeemedByMe: boolean;
}> {
  return authenticatedRequest('/api/social/referral', { method: 'GET' });
}

export function redeemReferralCode(code: string): Promise<{
  ok: boolean;
  xpAwarded: number;
  referrerXpAwarded: number;
}> {
  return authenticatedRequest('/api/social/referral/redeem', {
    method: 'POST',
    body: { code },
  });
}

export function fetchMyClassrooms(): Promise<{
  ok: boolean;
  migration006Required?: boolean;
  classrooms: import('../types').ClassroomSummary[];
}> {
  return authenticatedRequest('/api/classrooms/my', { method: 'GET' });
}

export function joinClassroomByCode(joinCode: string): Promise<{
  ok: boolean;
  classroomId: string;
  schoolName: string;
  className: string;
}> {
  return authenticatedRequest('/api/classrooms/join', {
    method: 'POST',
    body: { joinCode },
  });
}

export function trackProductEvent(
  eventName:
    | 'onboarding_completed'
    | 'first_lesson_started'
    | 'lesson_completed'
    | 'speaking_practiced'
    | 'paywall_viewed'
    | 'trial_started'
    | 'checkout_clicked'
    | 'referral_shared'
    | 'referral_redeemed'
    | 'pwa_installed'
    | 'classroom_joined',
  properties?: Record<string, unknown>
): void {
  if (typeof window === 'undefined') return;
  let anonId = window.localStorage.getItem('ogrengo_anon_id');
  if (!anonId) {
    anonId = `anon_${Math.random().toString(36).slice(2, 12)}`;
    window.localStorage.setItem('ogrengo_anon_id', anonId);
  }
  const headers: Record<string, string> = { 'Content-Type': 'application/json' };
  if (memorySessionToken) {
    headers.Authorization = `Bearer ${memorySessionToken}`;
  }
  void fetch(apiUrl('/api/telemetry/event'), {
    method: 'POST',
    headers,
    body: JSON.stringify({ eventName, anonymousId: anonId, properties: properties || {} }),
    keepalive: true,
  }).catch(() => {});
}

export async function checkBackendHealth(): Promise<{
  ok: boolean;
  aiConfigured: boolean;
  supabaseConfigured: boolean;
  authMode?: string;
  pronunciationAcousticAvailable?: boolean;
  stripeConfigured?: boolean;
}> {
  try {
    const res = await fetch(apiUrl('/api/health'));
    if (!res.ok) return { ok: false, aiConfigured: false, supabaseConfigured: false };
    return (await res.json()) as {
      ok: boolean;
      aiConfigured: boolean;
      supabaseConfigured: boolean;
      authMode?: string;
      pronunciationAcousticAvailable?: boolean;
      stripeConfigured?: boolean;
    };
  } catch {
    return { ok: false, aiConfigured: false, supabaseConfigured: false };
  }
}

export interface CloudFamilyProfilePayload {
  clientProfileId: string;
  name: string;
  ageGroup: AgeGroup;
  preferredTeacher: TeacherId;
  accentColor: string;
  totalXp: number;
  streak: number;
  completedLessons: number;
}

export async function saveCloudFamilyProfiles(
  profiles: CloudFamilyProfilePayload[]
): Promise<{ ok: boolean; configured: boolean; savedCount: number; migrationPending?: boolean }> {
  return authenticatedRequest('/api/family/profiles', {
    method: 'PUT',
    body: { profiles: profiles.slice(0, 4) },
  });
}

export async function fetchCloudFamilyProfiles(): Promise<{
  ok: boolean;
  configured: boolean;
  profiles: Array<Record<string, unknown>>;
  migrationPending?: boolean;
}> {
  return authenticatedRequest('/api/family/profiles', {
    method: 'GET',
  });
}

export async function fetchCloudNotifications(): Promise<{
  ok: boolean;
  configured: boolean;
  notifications: import('./notifications').AppNotification[];
  preferences: import('./notifications').NotificationPreferences | null;
  migrationPending?: boolean;
}> {
  return authenticatedRequest('/api/notifications', { method: 'GET' });
}

export async function markCloudNotificationsRead(
  payload: { id?: string; all?: boolean }
): Promise<{ ok: boolean; configured: boolean }> {
  return authenticatedRequest('/api/notifications/read', {
    method: 'POST',
    body: payload,
  });
}

export async function saveCloudNotificationPreferences(
  preferences: import('./notifications').NotificationPreferences
): Promise<{ ok: boolean; configured: boolean; preferences?: import('./notifications').NotificationPreferences; migrationPending?: boolean }> {
  return authenticatedRequest('/api/notifications/preferences', {
    method: 'PUT',
    body: preferences,
  });
}

export async function deleteCloudNotification(id: string): Promise<{ ok: boolean; configured: boolean }> {
  const token = await ensureBearerToken();
  const res = await fetch(apiUrl(`/api/notifications/${encodeURIComponent(id)}`), {
    method: 'DELETE',
    headers: { Authorization: `Bearer ${token}` },
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; configured?: boolean };
  return { ok: Boolean(res.ok && data.ok), configured: Boolean(data.configured) };
}


