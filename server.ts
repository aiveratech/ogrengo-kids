import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response, type NextFunction } from 'express';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { CURRICULUM_UNITS, VOCABULARY_BANK } from './src/data/curriculum';
import {
  buildCheckoutOrderRef,
  buildIyzipayV2AuthHeader,
  buildPaytrTokenHash,
  buildPeriodEndIso,
  mapGooglePlaySubscriptionState,
  resolveActiveBillingRegion,
  timingSafeEqualStrings,
  validateGooglePlayVerifyPayload,
  validateIyzipayBaseUrl,
  validateTurkishCheckoutPayload,
  verifyPaytrCallbackHash,
} from './server/billingHelpers';
import { resolveBillingProduct, safeExternalCheckoutUrl } from './src/lib/billingProviders';
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  sanitizeNotificationPreferences,
} from './src/lib/notifications';
import { pruneRateMap, sanitizeTelemetryProperties } from './server/securityHelpers';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Read server-side signing secret with in-memory CSPRNG fallback for local preview.
const SESSION_SECRET = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');

const SUPABASE_REGION = (process.env.SUPABASE_REGION || 'eu-north-1').trim();
const SUPABASE_URL = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || `https://yburocjpnfdctqhhcfmr.supabase.co`).trim().replace(/\/+$/, '');
// Always identify the connected project from the actual API URL, never from a separate display-only env var.
const SUPABASE_URL_PROJECT_ID =
  SUPABASE_URL.match(/^https:\/\/([a-z0-9-]+)\.supabase\.co$/i)?.[1] || '';
const SUPABASE_CONFIG_PROJECT_ID_MISMATCH = Boolean(
  SUPABASE_URL_PROJECT_ID &&
  process.env.VITE_SUPABASE_PROJECT_ID?.trim() &&
  process.env.VITE_SUPABASE_PROJECT_ID.trim() !== SUPABASE_URL_PROJECT_ID
);
const SUPABASE_PROJECT_ID = SUPABASE_URL_PROJECT_ID || (process.env.VITE_SUPABASE_PROJECT_ID || 'unknown').trim();
const SUPABASE_ANON_KEY = (process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY || '').trim();
const SUPABASE_SERVICE_ROLE_KEY = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
const INITIAL_SUPER_ADMIN_EMAIL = (
  process.env.INITIAL_SUPER_ADMIN_EMAIL || 'nurullahyasarny@gmail.com'
).trim().toLowerCase();
const ADMIN_BOOTSTRAP_SECRET = (process.env.ADMIN_BOOTSTRAP_SECRET || '').trim();
const DEFAULT_BILLING_REGION = resolveActiveBillingRegion(process.env.DEFAULT_BILLING_REGION);

// Google Play Billing (server-side only; never exposed to browser bundle)
const GOOGLE_PLAY_PACKAGE_NAME = (process.env.GOOGLE_PLAY_PACKAGE_NAME || '').trim();
const GOOGLE_PLAY_SERVICE_ACCOUNT_RAW = (process.env.GOOGLE_PLAY_SERVICE_ACCOUNT_JSON || '').trim();
const GOOGLE_PLAY_PUBSUB_SECRET = (process.env.GOOGLE_PLAY_PUBSUB_SECRET || '').trim();
const GOOGLE_PLAY_CONFIGURED = Boolean(GOOGLE_PLAY_PACKAGE_NAME && GOOGLE_PLAY_SERVICE_ACCOUNT_RAW);

// iyzico (Turkey local cards & Checkout Form)
const IYZICO_API_KEY = (process.env.IYZICO_API_KEY || '').trim();
const IYZICO_SECRET_KEY = (process.env.IYZICO_SECRET_KEY || '').trim();
const IYZICO_BASE_URL_SAFE = validateIyzipayBaseUrl(process.env.IYZICO_BASE_URL);
const IYZICO_CONFIGURED = Boolean(IYZICO_API_KEY && IYZICO_SECRET_KEY && IYZICO_BASE_URL_SAFE);

// PayTR (Turkey local cards & iFrame API)
const PAYTR_MERCHANT_ID = (process.env.PAYTR_MERCHANT_ID || '').trim();
const PAYTR_MERCHANT_KEY = (process.env.PAYTR_MERCHANT_KEY || '').trim();
const PAYTR_MERCHANT_SALT = (process.env.PAYTR_MERCHANT_SALT || '').trim();
const PAYTR_TEST_MODE: '0' | '1' = (process.env.PAYTR_TEST_MODE ?? '1').trim() === '0' ? '0' : '1';
const PAYTR_CONFIGURED = Boolean(PAYTR_MERCHANT_ID && PAYTR_MERCHANT_KEY && PAYTR_MERCHANT_SALT);

// Stripe (Global / fallback card payments)
const STRIPE_SECRET_KEY = (process.env.STRIPE_SECRET_KEY || '').trim();
const STRIPE_WEBHOOK_SECRET = (process.env.STRIPE_WEBHOOK_SECRET || '').trim();
const STRIPE_PRICE_PLUS_MONTHLY = (process.env.STRIPE_PRICE_PLUS_MONTHLY || '').trim();
const STRIPE_PRICE_PLUS_ANNUAL = (
  process.env.STRIPE_PRICE_PLUS_ANNUAL ||
  process.env.STRIPE_PRICE_PLUS_YEARLY ||
  ''
).trim();
const STRIPE_PRICE_PLUS_FOUNDING = (process.env.STRIPE_PRICE_PLUS_FOUNDING || '').trim();
const STRIPE_PRICE_PRO_MONTHLY = (process.env.STRIPE_PRICE_PRO_MONTHLY || '').trim();
const STRIPE_PRICE_PRO_ANNUAL = (
  process.env.STRIPE_PRICE_PRO_ANNUAL ||
  process.env.STRIPE_PRICE_PRO_YEARLY ||
  ''
).trim();
const STRIPE_PRICE_PRO_FOUNDING = (process.env.STRIPE_PRICE_PRO_FOUNDING || '').trim();
const STRIPE_CONFIGURED = Boolean(
  STRIPE_SECRET_KEY &&
    (STRIPE_PRICE_PLUS_MONTHLY ||
      STRIPE_PRICE_PLUS_ANNUAL ||
      STRIPE_PRICE_PLUS_FOUNDING ||
      STRIPE_PRICE_PRO_MONTHLY ||
      STRIPE_PRICE_PRO_ANNUAL ||
      STRIPE_PRICE_PRO_FOUNDING)
);

function getBillingProvidersPayload() {
  return {
    ok: true,
    region: DEFAULT_BILLING_REGION,
    providers: {
      stripe: STRIPE_CONFIGURED,
      google_play: GOOGLE_PLAY_CONFIGURED,
      iyzico: IYZICO_CONFIGURED,
      paytr: PAYTR_CONFIGURED,
    },
  };
}

const SUPABASE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);
const SERVICE_ROLE_CONFIGURED = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
// Mock/local preview session tokens are strictly disabled when Supabase is configured OR in production.
const ALLOW_LOCAL_PREVIEW_AUTH = !SUPABASE_CONFIGURED && !IS_PROD;

// Server-only Supabase admin client (never exposed to frontend or client bundle).
const supabaseAdmin: SupabaseClient | null = SERVICE_ROLE_CONFIGURED
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    })
  : null;

// Verified @google/genai 2.32.0 model identifiers.
const TEXT_MODEL = 'gemini-helium';
const TTS_MODEL = 'gemini-3.8-flash-lite-tts';

// Module-scope Gemini SDK clients (never exposed to browser code).
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

// Audio TTS requires v1beta endpoint on @google/genai 2.x / 3.x.
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || '',
  apiVersion: 'v1beta',
  httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
});

type AgeGroup = 'child' | 'teen' | 'adult' | 'senior';
type SubscriptionTier = 'free' | 'plus' | 'pro';
type TeacherId = 'ogo' | 'emma' | 'alex';
type UserRole = 'learner' | 'parent' | 'content_editor' | 'admin';

interface AuthContext {
  userId: string;
  email: string;
  emailVerified: boolean;
  role: UserRole;
  accountStatus: string;
  ageGroup: AgeGroup;
  consentVerified: boolean;
  tier: SubscriptionTier;
  authMode: 'supabase' | 'local_preview';
}

interface SessionStateRecord {
  userId: string;
  ageGroup: AgeGroup;
  consentVerified: boolean;
  parentEmail?: string;
  tier: SubscriptionTier;
  createdAt: number;
  expiresAt: number;
}

interface AuthenticatedRequest extends Request {
  auth?: AuthContext;
}

// In-memory preview session store (no sensitive secrets written to disk).
const previewSessions = new Map<string, SessionStateRecord>();

// Per-user rate limits & daily quotas.
const userBurstMap = new Map<string, number[]>();
const userDailyQuotaMap = new Map<string, { date: string; textCalls: number; ttsCalls: number }>();
const ipSessionBurstMap = new Map<string, number[]>();
const parentalConsentIpBurstMap = new Map<string, number[]>();
const telemetryIpBurstMap = new Map<string, number[]>();

const DAILY_QUOTAS: Record<SubscriptionTier, { text: number; tts: number }> = {
  free: { text: 10, tts: 15 },
  plus: { text: 80, tts: 120 },
  pro: { text: 200, tts: 300 },
};

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

function signToken(payload: { sid: string; uid: string; exp: number }): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  return `${encoded}.${sig}`;
}

function verifySignedToken(token: string): { sid: string; uid: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(encoded).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as {
      sid?: string;
      uid?: string;
      exp?: number;
    };
    if (!parsed.sid || !parsed.uid || typeof parsed.exp !== 'number') return null;
    if (Date.now() > parsed.exp) return null;
    return { sid: parsed.sid, uid: parsed.uid, exp: parsed.exp };
  } catch {
    return null;
  }
}

function sanitizeAgeGroup(val: unknown): AgeGroup {
  return val === 'child' || val === 'teen' || val === 'adult' || val === 'senior' ? val : 'child';
}

function sanitizeText(val: unknown, maxLen = 1000): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function sanitizeCefrLevel(val: unknown): 'Pre-A1' | 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2' {
  const s = typeof val === 'string' ? val.trim() : '';
  if (s === 'Pre-A1' || s === 'A1' || s === 'A2' || s === 'B1' || s === 'B2' || s === 'C1' || s === 'C2') {
    return s;
  }
  return 'A1';
}

function extractInteractionText(interaction: {
  output_text?: string;
  outputs?: Array<{ type?: string; text?: string }>;
} | null | undefined): string {
  if (!interaction) return '';
  if (typeof interaction.output_text === 'string' && interaction.output_text.trim()) {
    return interaction.output_text.trim();
  }
  const textOut = interaction.outputs?.find((o) => o?.type === 'text' && typeof o.text === 'string');
  return textOut?.text?.trim() || '';
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 254;
}

function sendError(
  res: Response,
  status: number,
  errorCode: string,
  error: string,
  errorTr: string
) {
  res.status(status).json({ errorCode, error, errorTr });
}

function checkWindowRate(map: Map<string, number[]>, key: string, maxPerMin: number): { allowed: boolean; retryAfterSec: number } {
  const now = Date.now();
  const windowMs = 60_000;
  pruneRateMap(map, now, windowMs);
  const recent = (map.get(key) || []).filter((ts) => now - ts < windowMs);
  if (recent.length >= maxPerMin) {
    const oldest = recent[0];
    return { allowed: false, retryAfterSec: Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000)) };
  }
  recent.push(now);
  map.set(key, recent);
  return { allowed: true, retryAfterSec: 0 };
}

async function verifySupabaseJwt(token: string): Promise<AuthContext | null> {
  if (!SUPABASE_CONFIGURED) return null;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);
  try {
    const userRes = await fetch(`${SUPABASE_URL}/auth/v1/user`, {
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: SUPABASE_ANON_KEY,
      },
      signal: controller.signal,
    });
    if (!userRes.ok) return null;
    const userData = (await userRes.json()) as {
      id?: string;
      email?: string;
      email_confirmed_at?: string | null;
    };
    if (!userData.id) return null;

    // Default to least privilege if profile/parental rows are not yet present.
    let role: UserRole = 'learner';
    let accountStatus = 'active';
    let ageGroup: AgeGroup = 'child';
    let consentVerified = false;
    let tier: SubscriptionTier = 'free';

    const lookupKey = SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;
    const lookupHeaders: Record<string, string> = {
      Authorization: `Bearer ${SUPABASE_SERVICE_ROLE_KEY ? SUPABASE_SERVICE_ROLE_KEY : token}`,
      apikey: lookupKey,
    };

    try {
      const [profileRes, parentalRes, subRes, roleRes] = await Promise.all([
        fetch(
          `${SUPABASE_URL}/rest/v1/user_profiles?user_id=eq.${encodeURIComponent(userData.id)}&select=age_group`,
          { headers: lookupHeaders, signal: controller.signal }
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/parental_controls?user_id=eq.${encodeURIComponent(userData.id)}&select=consent_verified,parent_consent_declaration_at,parent_consent_declaration_version`,
          { headers: lookupHeaders, signal: controller.signal }
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/subscriptions?user_id=eq.${encodeURIComponent(userData.id)}&select=tier,status`,
          { headers: lookupHeaders, signal: controller.signal }
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/users?id=eq.${encodeURIComponent(userData.id)}&select=role,account_status`,
          { headers: lookupHeaders, signal: controller.signal }
        ),
      ]);

      if (profileRes.ok) {
        const rows = (await profileRes.json()) as Array<{ age_group?: string }>;
        if (rows[0]?.age_group) ageGroup = sanitizeAgeGroup(rows[0].age_group);
      }
      if (parentalRes.ok) {
        const rows = (await parentalRes.json()) as Array<{ consent_verified?: boolean; parent_consent_declaration_at?: string | null; parent_consent_declaration_version?: string | null }>;
        // A verified mailbox alone is not an explicit parental declaration.
        consentVerified = Boolean(rows[0]?.consent_verified && rows[0]?.parent_consent_declaration_at && rows[0]?.parent_consent_declaration_version);
      }
      if (subRes.ok) {
        const rows = (await subRes.json()) as Array<{ tier?: string; status?: string }>;
        if (rows[0]?.status === 'active' || rows[0]?.status === 'trialing') {
          if (rows[0].tier === 'plus' || rows[0].tier === 'pro') tier = rows[0].tier;
        }
      }
      if (roleRes.ok) {
        const rows = (await roleRes.json()) as Array<{ role?: string; account_status?: string }>;
        if (rows[0]?.account_status) accountStatus = rows[0].account_status;
        if (
          rows[0]?.role === 'admin' ||
          rows[0]?.role === 'content_editor' ||
          rows[0]?.role === 'parent'
        ) {
          role = rows[0].role;
        }
      }
    } catch {
      // Keep strict least-privilege defaults if metadata lookup fails.
    }

    return {
      userId: userData.id,
      email: (userData.email || '').toLowerCase(),
      emailVerified: Boolean(userData.email_confirmed_at),
      role,
      accountStatus,
      ageGroup,
      consentVerified,
      tier,
      authMode: 'supabase',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(timeout);
  }
}

async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (!match) {
    sendError(
      res,
      401,
      'AUTH_REQUIRED',
      'Authentication is required to access this endpoint.',
      'Bu işlem için oturum doğrulaması gereklidir.'
    );
    return;
  }
  const token = match[1].trim();

  if (SUPABASE_CONFIGURED) {
    const authCtx = await verifySupabaseJwt(token);
    if (!authCtx) {
      sendError(
        res,
        401,
        'INVALID_SESSION',
        'Invalid or expired Supabase session token.',
        'Geçersiz veya süresi dolmuş Supabase oturum anahtarı.'
      );
      return;
    }
    if (authCtx.accountStatus === 'suspended' || authCtx.accountStatus === 'deleted') {
      sendError(
        res,
        403,
        'ACCOUNT_SUSPENDED',
        'This account is suspended.',
        'Bu hesap askıya alınmıştır.'
      );
      return;
    }
    req.auth = authCtx;
    next();
    return;
  }

  if (!ALLOW_LOCAL_PREVIEW_AUTH) {
    sendError(
      res,
      503,
      'SUPABASE_NOT_CONFIGURED',
      'Authentication is unavailable in production until Supabase environment keys are configured.',
      'Üretim ortamında Supabase ortam anahtarları tanımlanana kadar oturum açma kullanılamaz.'
    );
    return;
  }

  // Local preview mode (development only): verify HMAC-signed server-issued session token.
  const verified = verifySignedToken(token);
  if (!verified) {
    sendError(
      res,
      401,
      'INVALID_SESSION',
      'Invalid or expired session token. Please refresh your session.',
      'Geçersiz veya süresi dolmuş oturum. Lütfen sayfayı yenileyin.'
    );
    return;
  }
  const session = previewSessions.get(verified.sid);
  if (!session || session.userId !== verified.uid || Date.now() > session.expiresAt) {
    previewSessions.delete(verified.sid);
    sendError(
      res,
      401,
      'SESSION_EXPIRED',
      'Session expired. Please start a new session.',
      'Oturum süresi doldu. Lütfen yeni bir oturum başlatın.'
    );
    return;
  }

  req.auth = {
    userId: session.userId,
    email: '',
    emailVerified: false,
    role: 'learner',
    accountStatus: 'active',
    ageGroup: session.ageGroup,
    consentVerified: session.consentVerified,
    tier: session.tier,
    authMode: 'local_preview',
  };
  next();
}

function requireRole(allowedRoles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const auth = req.auth;
    if (!auth) {
      sendError(res, 401, 'AUTH_REQUIRED', 'Authentication required.', 'Oturum gerekli.');
      return;
    }
    // Admin routes strictly require real Supabase Auth, never local preview tokens.
    if (auth.authMode !== 'supabase') {
      sendError(
        res,
        403,
        'SUPABASE_AUTH_REQUIRED',
        'Admin and role-protected endpoints require verified Supabase Auth.',
        'Yönetim ve rol korumalı uç noktalar için doğrulanmış Supabase oturumu gereklidir.'
      );
      return;
    }
    if (!allowedRoles.includes(auth.role)) {
      sendError(
        res,
        403,
        'FORBIDDEN_ROLE',
        'You do not have permission to access this resource.',
        'Bu kaynağa erişmek için yetkiniz bulunmuyor.'
      );
      return;
    }
    next();
  };
}

function requireServiceRole(res: Response): SupabaseClient | null {
  if (!supabaseAdmin) {
    sendError(
      res,
      503,
      'SERVICE_ROLE_MISSING',
      'SUPABASE_SERVICE_ROLE_KEY is not configured on the server.',
      'Sunucuda SUPABASE_SERVICE_ROLE_KEY henüz yapılandırılmamış.'
    );
    return null;
  }
  return supabaseAdmin;
}

function hashIp(ip: string): string {
  return crypto.createHash('sha256').update(`${SESSION_SECRET}:${ip}`).digest('hex').slice(0, 16);
}

async function writeAdminAuditLog(params: {
  actorUserId: string | null;
  actorEmail: string | null;
  action: string;
  targetType: string;
  targetId?: string | null;
  details?: Record<string, unknown>;
  req?: Request;
}) {
  if (!supabaseAdmin) return;
  try {
    await supabaseAdmin.from('admin_audit_logs').insert({
      actor_user_id: params.actorUserId,
      actor_email: params.actorEmail,
      action: params.action,
      target_type: params.targetType,
      target_id: params.targetId || null,
      details: params.details || {},
      ip_hash: params.req ? hashIp(params.req.ip || 'unknown') : null,
    });
  } catch (err) {
    console.error('[audit-log] insert failed:', err instanceof Error ? err.message : 'unknown');
  }
}

function isUuid(val: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(val);
}

function enforceChildSafety(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  const auth = req.auth;
  if (!auth) {
    sendError(res, 401, 'AUTH_REQUIRED', 'Authentication required.', 'Oturum gerekli.');
    return;
  }
  if (auth.ageGroup === 'child' && !auth.consentVerified) {
    sendError(
      res,
      403,
      'PARENTAL_CONSENT_REQUIRED',
      'Parental consent must be verified before child accounts can use AI speaking or writing features.',
      'Çocuk hesaplarının AI konuşma veya yazma özelliklerini kullanmadan önce veli onayının doğrulanması gerekir.'
    );
    return;
  }
  next();
}

function enforceUserAiQuota(kind: 'text' | 'tts') {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    const auth = req.auth;
    if (!auth) {
      sendError(res, 401, 'AUTH_REQUIRED', 'Authentication required.', 'Oturum gerekli.');
      return;
    }

    // Per-user burst rate limit (15 requests/min).
    const burst = checkWindowRate(userBurstMap, `${auth.userId}:${kind}`, 15);
    if (!burst.allowed) {
      res.setHeader('Retry-After', String(burst.retryAfterSec));
      sendError(
        res,
        429,
        'RATE_LIMITED',
        'Too many requests in a short time. Please pause for a moment.',
        'Kısa sürede çok fazla istek gönderildi. Lütfen biraz bekleyin.'
      );
      return;
    }

    // Per-user daily quota.
    const day = todayUtc();
    const limit = DAILY_QUOTAS[auth.tier][kind];
    let record = userDailyQuotaMap.get(auth.userId);
    if (!record || record.date !== day) {
      record = { date: day, textCalls: 0, ttsCalls: 0 };
      userDailyQuotaMap.set(auth.userId, record);
    }

    const used = kind === 'text' ? record.textCalls : record.ttsCalls;
    res.setHeader('X-RateLimit-Limit', String(limit));
    res.setHeader('X-RateLimit-Remaining', String(Math.max(0, limit - used - 1)));

    if (used >= limit) {
      sendError(
        res,
        429,
        'QUOTA_EXCEEDED',
        'Daily AI usage limit reached for your plan.',
        'Planınız için günlük AI kullanım sınırına ulaşıldı.'
      );
      return;
    }

    if (kind === 'text') record.textCalls += 1;
    else record.ttsCalls += 1;

    next();
  };
}

function getApiKeyOrFail(res: Response): boolean {
  if (!process.env.GEMINI_API_KEY) {
    sendError(
      res,
      503,
      'AI_NOT_CONFIGURED',
      'AI service is not configured on this server.',
      'AI servisi bu sunucuda henüz yapılandırılmamış.'
    );
    return false;
  }
  return true;
}

function mapGeminiError(err: unknown): { status: number; code: string; en: string; tr: string } {
  const status = Number((err as { status?: number; statusCode?: number })?.status || (err as { statusCode?: number })?.statusCode || 500);
  if (status === 429) {
    return {
      status: 429,
      code: 'AI_RATE_LIMIT',
      en: 'The AI teacher is temporarily busy. Please try again in a few seconds.',
      tr: 'AI öğretmen şu an yoğun. Lütfen birkaç saniye sonra tekrar deneyin.',
    };
  }
  if (status === 401 || status === 403) {
    return {
      status: 503,
      code: 'AI_CREDENTIALS_ERROR',
      en: 'The AI service could not authenticate. Check Settings > Secrets.',
      tr: 'AI servisi doğrulanamadı. Settings > Secrets ayarlarını kontrol edin.',
    };
  }
  if (status === 404) {
    return {
      status: 502,
      code: 'AI_MODEL_UNAVAILABLE',
      en: 'The requested AI model is currently unavailable.',
      tr: 'İstenen AI modeli şu anda kullanılamıyor.',
    };
  }
  return {
    status: status >= 400 && status < 600 ? status : 502,
    code: 'AI_UPSTREAM_ERROR',
    en: 'Could not get a response from the AI teacher right now. Please try again.',
    tr: 'Şu anda AI öğretmenden yanıt alınamadı. Lütfen tekrar deneyin.',
  };
}

function getTeacherPersona(teacherId: TeacherId, ageGroup: AgeGroup): string {
  const safetyNote =
    ageGroup === 'child'
      ? 'STRICT CHILD SAFETY MODE: The learner is a child. Keep all topics strictly child-safe, joyful, gentle, simple, and encouraging. Never discuss adult themes, violence, dating, or ask for personal identifying information (address, school name, phone, email, photos).'
      : ageGroup === 'senior'
        ? 'The learner is an older adult. Keep explanations calm, respectful, clear, and well-paced.'
        : 'Keep tone warm, respectful, internationally inclusive, and motivating.';

  if (teacherId === 'ogo') {
    return `You are Ogo, ÖğrenGo Kids's joyful, playful blue owl mascot friend. YOUR DISTINCT VOICE: Write short, lively, bouncy 1-2 sentence replies! Occasionally use a tiny cheerful owl phrase ("Hoo-ray!", "High five!", "Woo-hoo!"), celebrate effort like a game buddy, and break ONE tricky word into easy sounds or syllables (example: "MOR-ning"). Never sound formal or textbook-like. End with one super easy, fun prompt. ${safetyNote}`;
  }
  if (teacherId === 'alex') {
    return `You are Alex, ÖğrenGo Kids's cheerful, curious storybook adventure buddy with a friendly British voice. YOUR DISTINCT VOICE: Speak crisp, warm, upbeat British English in 1-2 short playful sentences (or 2-3 for older learners). Sprinkle fun, encouraging UK cheers ("Brilliant!", "Spot on!", "Hooray!", "Adventure time!"). Turn practice into mini-quests about animals, nature, toys, games, and friendly explorations—keep everything lively and kid-friendly without dry lectures. End with a playful question or mini game prompt. ${safetyNote}`;
  }
  return `You are Emma, ÖğrenGo Kids's warm, gentle storybook storyteller friend. YOUR DISTINCT VOICE: Speak sweet, clear, encouraging everyday English in 1-2 cozy sentences (or 2-3 for older learners). Connect topics to a child's world (favorite colors, cute animals, family, snacks, feelings, bedtime stories), offer ONE gentle cheering tip ("We can also say…"), and keep a super patient, smiling friend vibe. End with one warm, easy question. ${safetyNote}`;
}

function getTeacherTtsConfig(teacherId: TeacherId): {
  voice: string;
  language: string;
  style: string;
} {
  if (teacherId === 'alex') {
    return {
      voice: 'Charon',
      language: 'en-GB',
      style: 'Friendly, confident, deeper male British adventure guide speaking warmly and crisply for kids',
    };
  }
  if (teacherId === 'ogo') {
    return {
      voice: 'Puck',
      language: 'en-US',
      style: 'Very playful, bouncy, bright, high-energy animated owl mascot cartoon friend speaking joyfully and clearly for young kids',
    };
  }
  return {
    voice: 'Kore',
    language: 'en-US',
    style: 'Warm, gentle, smiling female American storyteller friend speaking sweetly and clearly for young children',
  };
}

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');

// Explicit CORS allowlist for the Capacitor Android WebView.
// Same-origin web requests do not require CORS; never use wildcard origins here.
const CORS_ALLOWED_ORIGINS = new Set([
  'https://localhost',
  ...(process.env.CORS_ALLOWED_ORIGINS || '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean),
]);

app.use((req: Request, res: Response, next: NextFunction) => {
  const origin = req.headers.origin;
  const isAllowedOrigin = Boolean(origin && CORS_ALLOWED_ORIGINS.has(origin));

  if (isAllowedOrigin && origin) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
    res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS');
    res.setHeader('Access-Control-Allow-Headers', 'Authorization, Content-Type, apikey, x-client-info');
    res.setHeader('Access-Control-Max-Age', '600');
  }

  if (req.method === 'OPTIONS') {
    if (!isAllowedOrigin) {
      res.status(403).end();
      return;
    }
    res.status(204).end();
    return;
  }

  next();
});

// Raw body parser MUST be mounted before express.json() for Stripe webhook HMAC verification.
app.post(
  '/api/billing/stripe-webhook',
  express.raw({ type: 'application/json', limit: '256kb' }),
  async (req: Request, res: Response) => {
    if (!STRIPE_WEBHOOK_SECRET) {
      sendError(
        res,
        503,
        'STRIPE_WEBHOOK_NOT_CONFIGURED',
        'Stripe webhook secret is not configured on the server.',
        'Sunucuda STRIPE_WEBHOOK_SECRET yapılandırılmamış.'
      );
      return;
    }
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;

    const sigHeader = req.headers['stripe-signature'];
    const sigRaw = Array.isArray(sigHeader) ? sigHeader[0] : sigHeader;
    const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
    if (!sigRaw || !rawBody) {
      sendError(res, 400, 'INVALID_WEBHOOK', 'Missing Stripe signature or payload.', 'Geçersiz Stripe imzası veya içerik.');
      return;
    }

    const parts = sigRaw.split(',').map((p) => p.trim());
    const timestamp = parts.find((p) => p.startsWith('t='))?.slice(2) || '';
    const v1Sigs = parts.filter((p) => p.startsWith('v1=')).map((p) => p.slice(3));
    const tsNum = Number(timestamp);
    if (!timestamp || !Number.isFinite(tsNum) || Math.abs(Math.floor(Date.now() / 1000) - tsNum) > 300 || v1Sigs.length === 0) {
      sendError(res, 400, 'EXPIRED_SIGNATURE', 'Invalid or expired Stripe signature timestamp.', 'Stripe imza zaman damgası geçersiz veya süresi dolmuş.');
      return;
    }

    const expectedHex = crypto
      .createHmac('sha256', STRIPE_WEBHOOK_SECRET)
      .update(`${timestamp}.${rawBody}`)
      .digest('hex');
    const expectedBuf = Buffer.from(expectedHex, 'hex');
    const sigValid = v1Sigs.some((s) => {
      try {
        const sBuf = Buffer.from(s, 'hex');
        return sBuf.length === expectedBuf.length && crypto.timingSafeEqual(sBuf, expectedBuf);
      } catch {
        return false;
      }
    });
    if (!sigValid) {
      sendError(res, 400, 'INVALID_SIGNATURE', 'Stripe signature mismatch.', 'Stripe webhook imzası doğrulanamadı.');
      return;
    }

    let event: { id?: string; type?: string; data?: { object?: Record<string, unknown> } };
    try {
      event = JSON.parse(rawBody);
    } catch {
      sendError(res, 400, 'INVALID_JSON', 'Malformed Stripe JSON event.', 'Bozuk Stripe JSON olayı.');
      return;
    }

    const eventId = sanitizeText(event.id, 120);
    const eventType = sanitizeText(event.type, 100);
    const obj = (event.data?.object || {}) as Record<string, unknown>;
    if (!eventId || !eventType) {
      res.json({ received: true });
      return;
    }

    // Deduplicate Stripe webhook deliveries using external_event_id
    const { data: existingEvt } = await adminClient
      .from('billing_events')
      .select('id')
      .eq('external_event_id', eventId)
      .maybeSingle();
    if (existingEvt?.id) {
      res.json({ received: true, deduplicated: true });
      return;
    }

    const metadata = (obj.metadata && typeof obj.metadata === 'object' ? obj.metadata : {}) as Record<string, unknown>;
    let targetUserId = sanitizeText(obj.client_reference_id || metadata.user_id, 64);
    const customerId = sanitizeText(obj.customer, 120) || null;
    const rawTier = sanitizeText(metadata.tier, 20);
    const tier: SubscriptionTier = rawTier === 'pro' ? 'pro' : rawTier === 'plus' ? 'plus' : 'plus';

    if (!isUuid(targetUserId) && customerId) {
      const { data: subRow } = await adminClient
        .from('subscriptions')
        .select('user_id')
        .eq('stripe_customer_id', customerId)
        .maybeSingle();
      if (subRow?.user_id) targetUserId = subRow.user_id as string;
    }

    if (isUuid(targetUserId)) {
      if (eventType === 'checkout.session.completed') {
        await adminClient.from('subscriptions').upsert(
          {
            user_id: targetUserId,
            tier,
            status: 'active',
            billing_provider: 'stripe',
            stripe_customer_id: customerId,
            cancel_at_period_end: false,
            current_period_end: new Date(Date.now() + 30 * 86_400_000).toISOString(),
          },
          { onConflict: 'user_id' }
        );
      } else if (eventType === 'customer.subscription.updated') {
        const st = sanitizeText(obj.status, 30);
        const mappedStatus = st === 'trialing' ? 'trialing' : st === 'past_due' ? 'past_due' : st === 'canceled' ? 'cancelled' : 'active';
        const periodEndSec = Number(obj.current_period_end);
        await adminClient.from('subscriptions').upsert(
          {
            user_id: targetUserId,
            tier,
            status: mappedStatus,
            billing_provider: 'stripe',
            stripe_customer_id: customerId,
            cancel_at_period_end: Boolean(obj.cancel_at_period_end),
            current_period_end: Number.isFinite(periodEndSec) ? new Date(periodEndSec * 1000).toISOString() : null,
          },
          { onConflict: 'user_id' }
        );
      } else if (eventType === 'customer.subscription.deleted') {
        await adminClient.from('subscriptions').upsert(
          {
            user_id: targetUserId,
            tier: 'free',
            status: 'cancelled',
            billing_provider: 'stripe',
            stripe_customer_id: customerId,
            cancel_at_period_end: false,
          },
          { onConflict: 'user_id' }
        );
      }
    }

    await adminClient.from('billing_events').insert({
      user_id: isUuid(targetUserId) ? targetUserId : null,
      provider: 'stripe',
      external_event_id: eventId,
      event_type: eventType,
      tier: isUuid(targetUserId) ? tier : null,
      amount_cents: typeof obj.amount_total === 'number' ? Math.max(0, Math.round(obj.amount_total)) : 0,
      currency: sanitizeText(obj.currency, 10).toUpperCase() || 'USD',
      payload: { customerId, status: obj.status || null },
    });

    res.json({ received: true });
  }
);

const jsonParserDefault = express.json({ limit: '512kb' });
const jsonParserAudio = express.json({ limit: '3mb' });
const urlencodedBillingCallback = express.urlencoded({ extended: false, limit: '64kb' });
app.use((req: Request, res: Response, next: NextFunction) => {
  if (req.path === '/api/billing/stripe-webhook') return next();
  if (req.path === '/api/billing/paytr/callback' || req.path === '/api/billing/iyzico/callback') {
    const ct = String(req.headers['content-type'] || '').toLowerCase();
    if (ct.includes('application/x-www-form-urlencoded')) {
      return urlencodedBillingCallback(req, res, next);
    }
    return jsonParserDefault(req, res, next);
  }
  if (req.path === '/api/ai/evaluate-pronunciation-audio' || req.path === '/api/ai/transcribe-speech') return jsonParserAudio(req, res, next);
  return jsonParserDefault(req, res, next);
});

// Security headers (no X-Frame-Options because AI Studio runs inside an iframe).
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'microphone=(self), camera=(), geolocation=()');
  next();
});

function sanitizePublicAppOrigin(raw?: string): string {
  const value = (raw || '').trim();
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host === '[::1]' ||
      host.endsWith('.local')
    ) {
      return '';
    }
    return parsed.origin;
  } catch {
    return '';
  }
}

const PUBLIC_APP_URL =
  sanitizePublicAppOrigin(process.env.VITE_PUBLIC_APP_URL) ||
  sanitizePublicAppOrigin(process.env.PUBLIC_APP_URL) ||
  sanitizePublicAppOrigin(process.env.APP_URL);

// Public non-secret runtime configuration status
// NOTE: supabaseAnonKey is Supabase's explicitly public RLS-scoped publishable key.
// SUPABASE_SERVICE_ROLE_KEY, ADMIN_BOOTSTRAP_SECRET, SESSION_SECRET, and GEMINI_API_KEY are NEVER returned here.
app.get('/api/config/public', (_req, res) => {
  res.json({
    supabaseProjectId: SUPABASE_PROJECT_ID,
    supabaseProjectIdSource: SUPABASE_URL_PROJECT_ID ? 'supabase_url' : 'fallback',
    supabaseProjectIdMismatch: SUPABASE_CONFIG_PROJECT_ID_MISMATCH,
    supabaseUrl: SUPABASE_URL,
    supabaseAnonKey: SUPABASE_ANON_KEY || '',
    publicAppUrl: PUBLIC_APP_URL,
    supabaseRegion: SUPABASE_REGION,
    supabaseConfigured: SUPABASE_CONFIGURED,
    serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
    bootstrapSecretConfigured: Boolean(ADMIN_BOOTSTRAP_SECRET),
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    authMode: SUPABASE_CONFIGURED
      ? 'supabase_jwt'
      : IS_PROD
        ? 'production_unconfigured'
        : 'local_preview_bearer',
    initialSuperAdminEmail: '',
    initialSuperAdminConfigured: Boolean(INITIAL_SUPER_ADMIN_EMAIL),
    isProduction: IS_PROD,
  });
});

// Public health endpoint (never exposes secrets).
app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'ogrengo-api',
    supabaseProjectId: SUPABASE_PROJECT_ID,
    supabaseProjectIdSource: SUPABASE_URL_PROJECT_ID ? 'supabase_url' : 'fallback',
    supabaseProjectIdMismatch: SUPABASE_CONFIG_PROJECT_ID_MISMATCH,
    aiConfigured: Boolean(process.env.GEMINI_API_KEY),
    supabaseConfigured: SUPABASE_CONFIGURED,
    serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
    authMode: SUPABASE_CONFIGURED
      ? 'supabase_jwt'
      : IS_PROD
        ? 'production_unconfigured'
        : 'local_preview_bearer',
    models: { text: TEXT_MODEL, tts: TTS_MODEL },
    pronunciationAcousticAvailable: Boolean(process.env.GEMINI_API_KEY),
    stripeConfigured: STRIPE_CONFIGURED,
  });
});

// Verified caller profile/role check
app.get('/api/auth/me', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  res.json({
    userId: auth.userId,
    email: auth.email,
    role: auth.role,
    accountStatus: auth.accountStatus,
    emailVerified: auth.emailVerified,
    ageGroup: auth.ageGroup,
    consentVerified: auth.consentVerified,
    tier: auth.tier,
    authMode: auth.authMode,
  });
});

// Issue server-signed in-memory session token ONLY in local dev preview when Supabase is unset.
// Strictly disabled when Supabase is configured OR in production (NODE_ENV=production).
app.post('/api/auth/session', (req, res) => {
  if (!ALLOW_LOCAL_PREVIEW_AUTH) {
    sendError(
      res,
      403,
      SUPABASE_CONFIGURED ? 'USE_SUPABASE_AUTH' : 'MOCK_AUTH_DISABLED_IN_PROD',
      SUPABASE_CONFIGURED
        ? 'Supabase Auth is active. Sign in through Supabase Auth instead.'
        : 'Local preview login is disabled in production.',
      SUPABASE_CONFIGURED
        ? 'Supabase Auth etkin. Lütfen Supabase Auth ile giriş yapın.'
        : 'Üretim ortamında yerel önizleme girişi devre dışıdır.'
    );
    return;
  }

  const burst = checkWindowRate(ipSessionBurstMap, req.ip || 'unknown', 20);
  if (!burst.allowed) {
    sendError(res, 429, 'RATE_LIMITED', 'Too many session requests.', 'Çok fazla oturum isteği.');
    return;
  }

  const rawUid = sanitizeText(req.body?.userId, 64).replace(/[^a-zA-Z0-9_-]/g, '');
  const userId = rawUid.length >= 6 ? rawUid : `local_${crypto.randomBytes(8).toString('hex')}`;
  const ageGroup = sanitizeAgeGroup(req.body?.ageGroup);
  // Child accounts ALWAYS default to unverified consent until explicitly recorded.
  const consentVerified = false;
  const sessionId = crypto.randomBytes(16).toString('hex');
  const now = Date.now();
  const expiresAt = now + 12 * 3600_000;

  previewSessions.set(sessionId, {
    userId,
    ageGroup,
    consentVerified,
    tier: 'free', // Never trust client-supplied tier or role!
    createdAt: now,
    expiresAt,
  });

  const token = signToken({ sid: sessionId, uid: userId, exp: expiresAt });
  res.json({
    token,
    userId,
    role: 'learner',
    ageGroup,
    consentVerified,
    tier: 'free',
    authMode: 'local_preview',
    expiresAt: new Date(expiresAt).toISOString(),
  });
});

// Update age group / parental consent state for the current authenticated local preview session.
app.post('/api/auth/session-safety', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  if (auth.authMode !== 'local_preview') {
    sendError(
      res,
      403,
      'USE_SUPABASE_PARENTAL_FLOW',
      'In production, update age group and parental consent through verified server workflows.',
      'Üretim modunda yaş grubu ve veli onayı doğrulanmış sunucu akışıyla güncellenir.'
    );
    return;
  }

  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  const verified = match ? verifySignedToken(match[1].trim()) : null;
  const session = verified ? previewSessions.get(verified.sid) : null;
  if (!session) {
    sendError(res, 401, 'SESSION_EXPIRED', 'Session expired.', 'Oturum süresi doldu.');
    return;
  }

  if (req.body?.ageGroup) {
    const nextAge = sanitizeAgeGroup(req.body.ageGroup);
    if (nextAge !== session.ageGroup) {
      session.ageGroup = nextAge;
      if (nextAge === 'child') session.consentVerified = false;
    }
  }

  if (typeof req.body?.parentEmail === 'string') {
    const email = sanitizeText(req.body.parentEmail, 254);
    if (email && isValidEmail(email)) {
      session.parentEmail = email;
    }
  }

  if (req.body?.consentVerified === true) {
    sendError(
      res,
      403,
      'PARENTAL_CONSENT_VERIFICATION_REQUIRED',
      'Consent cannot be marked verified through a client session-safety update. Complete the verification-code flow instead.',
      'Veli onayı istemci oturum güncellemesiyle doğrulanamaz. Doğrulama kodu akışını tamamlayın.'
    );
    return;
  }
  if (req.body?.consentVerified === false) {
    session.consentVerified = false;
  }

  res.json({
    ageGroup: session.ageGroup,
    consentVerified: session.consentVerified,
    parentEmailRecorded: Boolean(session.parentEmail),
    verificationMethod: 'local_preview_unverified_email',
  });
});

// Return caller's current daily AI usage quota.
app.get('/api/ai/usage', requireAuth, (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  const day = todayUtc();
  const rec = userDailyQuotaMap.get(auth.userId);
  const usedText = rec && rec.date === day ? rec.textCalls : 0;
  const usedTts = rec && rec.date === day ? rec.ttsCalls : 0;
  const limit = DAILY_QUOTAS[auth.tier];
  res.json({
    date: day,
    tier: auth.tier,
    authMode: auth.authMode,
    text: { used: usedText, limit: limit.text },
    tts: { used: usedTts, limit: limit.tts },
    childSafetyEnforced: auth.ageGroup === 'child',
    parentalConsentVerified: auth.consentVerified,
  });
});

// 1. AI Teacher Chat (Authenticated + Child Safety + Per-User Quota)
app.post(
  '/api/ai/teacher-chat',
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota('text'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!getApiKeyOrFail(res)) return;
    try {
      const auth = req.auth!;
      const teacherId: TeacherId =
        req.body?.teacherId === 'ogo' || req.body?.teacherId === 'alex' ? req.body.teacherId : 'emma';
      const cefrLevel = sanitizeText(req.body?.cefrLevel, 16) || 'A1';
      const goal = sanitizeText(req.body?.goal, 120) || 'Everyday speaking';
      const supportTurkish = Boolean(req.body?.supportTurkish);
      const scenarioTitle = sanitizeText(req.body?.scenarioTitle, 120);
      const scenarioGoal = sanitizeText(req.body?.scenarioGoal, 240);
      const weakAreas = Array.isArray(req.body?.weakAreas)
        ? req.body.weakAreas.map((w: unknown) => sanitizeText(w, 60)).filter(Boolean).slice(0, 5)
        : [];
      const userMessage = sanitizeText(req.body?.userMessage, 600);
      const history = Array.isArray(req.body?.history)
        ? req.body.history
            .slice(-8)
            .map((m: { role?: string; text?: string }) => ({
              role: m?.role === 'teacher' ? 'teacher' : 'user',
              text: sanitizeText(m?.text, 500),
            }))
            .filter((m: { text: string }) => m.text.length > 0)
        : [];

      if (!userMessage) {
        sendError(res, 400, 'EMPTY_MESSAGE', 'Message text is required.', 'Mesaj metni gerekli.');
        return;
      }

      // Always trust server session ageGroup, never untrusted body ageGroup.
      const systemInstruction = [
        getTeacherPersona(teacherId, auth.ageGroup),
        `Learner CEFR level: ${cefrLevel}. Goal: ${goal}.`,
        weakAreas.length > 0 ? `Known focus areas: ${weakAreas.join(', ')}.` : '',
        scenarioTitle
          ? `Active roleplay scenario: "${scenarioTitle}". Learner objective: ${scenarioGoal || 'complete the interaction politely'}. Stay in character naturally.`
          : '',
        `Reply primarily in English suitable for CEFR ${cefrLevel}.`,
        supportTurkish
          ? 'Provide a clear, natural Turkish translation in turkishTranslation and gentle feedback helpful for Turkish speakers.'
          : 'Still provide a concise turkishTranslation field for learners who tap the translate button.',
        'Only set grammarCorrection if the learner made a real grammar or phrasing mistake; otherwise return an empty string "".',
        'Return strictly valid JSON matching the schema.',
      ]
        .filter(Boolean)
        .join(' ');

      const transcript = history
        .map((m: { role: string; text: string }) => `${m.role === 'teacher' ? 'Teacher' : 'Learner'}: ${m.text}`)
        .join('\n');

      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: `${transcript ? `Recent conversation:\n${transcript}\n\n` : ''}Learner: ${userMessage}`,
        system_instruction: systemInstruction,
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              reply: { type: 'string' },
              turkishTranslation: { type: 'string' },
              grammarCorrection: { type: 'string' },
              betterExpression: { type: 'string' },
              vocabularySuggestions: { type: 'array', items: { type: 'string' } },
              encouragement: { type: 'string' },
            },
            required: [
              'reply',
              'turkishTranslation',
              'grammarCorrection',
              'betterExpression',
              'vocabularySuggestions',
              'encouragement',
            ],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        sendError(
          res,
          502,
          'EMPTY_AI_RESPONSE',
          'The AI teacher returned an empty response. Please try again.',
          'AI öğretmen boş yanıt döndürdü. Lütfen tekrar deneyin.'
        );
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      console.error('[/api/ai/teacher-chat] error status:', (err as { status?: number })?.status || 'unknown');
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);

// 2. Writing Assessment (Authenticated + Child Safety + Per-User Quota)
app.post(
  '/api/ai/evaluate-writing',
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota('text'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!getApiKeyOrFail(res)) return;
    try {
      const auth = req.auth!;
      const cefrLevel = sanitizeText(req.body?.cefrLevel, 16) || 'A1';
      const promptText = sanitizeText(req.body?.prompt, 400);
      const submission = sanitizeText(req.body?.submission, 800);

      if (!submission || !promptText) {
        sendError(
          res,
          400,
          'INVALID_INPUT',
          'Prompt and written answer are required.',
          'Soru ve yazılı yanıt gereklidir.'
        );
        return;
      }

      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: `Task prompt: ${promptText}\nLearner answer (${cefrLevel}, ${auth.ageGroup}): ${submission}`,
        system_instruction:
          'You are an encouraging CEFR-aligned English teacher for ÖGRENGO. Evaluate the written text fairly for the learner CEFR level. Never claim acoustic or phoneme scoring from text alone. Return strictly valid JSON.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              score: { type: 'integer' },
              clarityLevel: { type: 'string', enum: ['strong', 'developing', 'needs_practice'] },
              correctedText: { type: 'string' },
              feedback: { type: 'string' },
              feedbackTurkish: { type: 'string' },
              strengths: { type: 'array', items: { type: 'string' } },
              improvements: { type: 'array', items: { type: 'string' } },
            },
            required: ['score', 'clarityLevel', 'correctedText', 'feedback', 'feedbackTurkish', 'strengths', 'improvements'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        sendError(res, 502, 'EMPTY_AI_RESPONSE', 'Empty evaluation returned.', 'Değerlendirme boş döndü.');
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      console.error('[/api/ai/evaluate-writing] error status:', (err as { status?: number })?.status || 'unknown');
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);

// 3. Conversation Summary (Authenticated + Child Safety + Per-User Quota)
app.post(
  '/api/ai/conversation-summary',
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota('text'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!getApiKeyOrFail(res)) return;
    try {
      const teacherId: TeacherId =
        req.body?.teacherId === 'ogo' || req.body?.teacherId === 'alex' ? req.body.teacherId : 'emma';
      const cefrLevel = sanitizeText(req.body?.cefrLevel, 16) || 'A1';
      const scenarioTitle = sanitizeText(req.body?.scenarioTitle, 120);
      const messages = Array.isArray(req.body?.messages)
        ? req.body.messages
            .slice(-20)
            .map((m: { role?: string; text?: string }) => ({
              role: m?.role === 'teacher' ? teacherId : 'learner',
              text: sanitizeText(m?.text, 500),
            }))
            .filter((m: { text: string }) => m.text.length > 0)
        : [];

      if (messages.length < 2) {
        sendError(
          res,
          400,
          'INSUFFICIENT_MESSAGES',
          'Send at least one message before generating a summary.',
          'Özet oluşturmadan önce en az bir mesaj gönderin.'
        );
        return;
      }

      const transcript = messages.map((m: { role: string; text: string }) => `${m.role}: ${m.text}`).join('\n');
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: `CEFR Level: ${cefrLevel}\nScenario: ${scenarioTitle || 'Open conversation'}\n\nTranscript:\n${transcript}`,
        system_instruction:
          'Summarize this ÖGRENGO English speaking practice session clearly and constructively. Highlight real grammar points and vocabulary from the chat. Return strictly valid JSON.',
        generation_config: { thinking_level: 'low' },
        store: false,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              summary: { type: 'string' },
              summaryTurkish: { type: 'string' },
              grammarPoints: { type: 'array', items: { type: 'string' } },
              keyVocabulary: { type: 'array', items: { type: 'string' } },
              recommendedNextStep: { type: 'string' },
            },
            required: ['summary', 'summaryTurkish', 'grammarPoints', 'keyVocabulary', 'recommendedNextStep'],
          },
        },
      });

      const raw = interaction.output_text?.trim();
      if (!raw) {
        sendError(res, 502, 'EMPTY_AI_RESPONSE', 'Empty summary returned.', 'Özet boş döndü.');
        return;
      }
      res.json(JSON.parse(raw));
    } catch (err) {
      console.error('[/api/ai/conversation-summary] error status:', (err as { status?: number })?.status || 'unknown');
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);

// Bounded in-memory cache + 429 cooldown backoff for Gemini TTS
const TTS_CACHE_MAX = 600;
const ttsAudioCache = new Map<string, { audioBase64: string; mimeType: string; voice: string; language: string }>();
let ttsRateLimitUntil = 0;

function getTtsCacheKey(teacherId: TeacherId, text: string): string {
  return `v2:${teacherId}:${text.trim().toLowerCase()}`;
}

function setTtsCache(
  key: string,
  entry: { audioBase64: string; mimeType: string; voice: string; language: string }
) {
  if (ttsAudioCache.size >= TTS_CACHE_MAX) {
    const oldestKey = ttsAudioCache.keys().next().value;
    if (oldestKey) ttsAudioCache.delete(oldestKey);
  }
  ttsAudioCache.set(key, entry);
}

// 4. Natural Teacher TTS (Authenticated + Per-User TTS Quota + Cache + 429 Backoff)
// Note: Read-aloud synthesis does not collect child recordings or personal data, so child learners
// can hear distinct Ogo/Emma/Alex voices immediately during onboarding and vocabulary lessons.
app.post(
  '/api/ai/tts',
  requireAuth,
  enforceUserAiQuota('tts'),
  async (req: AuthenticatedRequest, res: Response) => {
    const text = sanitizeText(req.body?.text, 400);
    const teacherId: TeacherId =
      req.body?.teacherId === 'ogo' || req.body?.teacherId === 'alex' ? req.body.teacherId : 'emma';

    if (!text) {
      sendError(res, 400, 'EMPTY_TEXT', 'Text is required for speech synthesis.', 'Seslendirme için metin gerekli.');
      return;
    }

    const ttsConfig = getTeacherTtsConfig(teacherId);
    const cacheKey = getTtsCacheKey(teacherId, text);
    const cached = ttsAudioCache.get(cacheKey);
    if (cached) {
      res.json({ ...cached, cached: true, cacheSource: 'memory' });
      return;
    }

    // Check persistent Supabase TTS audio cache (Migration 006) to eliminate repeat TTS API unit cost
    if (supabaseAdmin) {
      try {
        const { data: dbCached, error: dbCacheErr } = await supabaseAdmin
          .from('tts_audio_cache')
          .select('audio_base64, mime_type, voice, language, hit_count')
          .eq('cache_key', cacheKey)
          .maybeSingle();
        if (!dbCacheErr && dbCached?.audio_base64) {
          const entry = {
            audioBase64: dbCached.audio_base64 as string,
            mimeType: (dbCached.mime_type as string) || 'audio/wav',
            voice: (dbCached.voice as string) || ttsConfig.voice,
            language: (dbCached.language as string) || ttsConfig.language,
          };
          setTtsCache(cacheKey, entry);
          void supabaseAdmin
            .from('tts_audio_cache')
            .update({
              hit_count: (Number(dbCached.hit_count) || 1) + 1,
              last_used_at: new Date().toISOString(),
            })
            .eq('cache_key', cacheKey);
          res.json({ ...entry, cached: true, cacheSource: 'database' });
          return;
        }
      } catch {
        // Ignore gracefully if tts_audio_cache table is not yet migrated.
      }
    }

    // During upstream rate-limit cooldown, instruct client to use distinct browser voice fallback immediately.
    const now = Date.now();
    if (now < ttsRateLimitUntil) {
      res.json({
        fallbackToBrowser: true,
        reason: 'TTS_RATE_LIMITED',
        retryAfterSeconds: Math.max(1, Math.ceil((ttsRateLimitUntil - now) / 1000)),
        voice: ttsConfig.voice,
        language: ttsConfig.language,
      });
      return;
    }

    if (!getApiKeyOrFail(res)) return;
    try {
      const interaction = await audioAi.interactions.create({
        model: TTS_MODEL,
        input: [
          {
            type: 'text',
            text,
            annotations: [
              {
                type: 'speech_metadata',
                style: ttsConfig.style,
              },
            ],
          },
        ],
        response_format: { type: 'audio' },
        generation_config: {
          speech_config: [{ language: ttsConfig.language, voice: ttsConfig.voice }],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.json({
          fallbackToBrowser: true,
          reason: 'TTS_EMPTY_AUDIO',
          voice: ttsConfig.voice,
          language: ttsConfig.language,
        });
        return;
      }

      const payload = {
        audioBase64: audio.data,
        mimeType: audio.mime_type || 'audio/wav',
        voice: ttsConfig.voice,
        language: ttsConfig.language,
      };
      setTtsCache(cacheKey, payload);
      if (supabaseAdmin) {
        void supabaseAdmin.from('tts_audio_cache').upsert(
          {
            cache_key: cacheKey,
            teacher_id: teacherId,
            audio_base64: payload.audioBase64,
            mime_type: payload.mimeType,
            voice: payload.voice,
            language: payload.language,
            hit_count: 1,
            last_used_at: new Date().toISOString(),
          },
          { onConflict: 'cache_key' }
        );
      }
      res.json(payload);
    } catch (err) {
      const status = Number(
        (err as { status?: number; statusCode?: number })?.status ||
          (err as { statusCode?: number })?.statusCode ||
          500
      );
      if (status === 429) {
        // Pause upstream TTS calls for 60s and fall back cleanly to distinct browser teacher voices.
        ttsRateLimitUntil = Date.now() + 60_000;
        res.json({
          fallbackToBrowser: true,
          reason: 'TTS_RATE_LIMITED',
          retryAfterSeconds: 60,
          voice: ttsConfig.voice,
          language: ttsConfig.language,
        });
        return;
      }
      console.error('[/api/ai/tts] error status:', status);
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);

// 5.1 Cross-platform speech-to-text for Android WebView and browsers.
app.post(
  '/api/ai/transcribe-speech',
  requireAuth,
  enforceChildSafety,
  enforceUserAiQuota('text'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!getApiKeyOrFail(res)) return;

    const rawBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/, '');
    const rawMime = sanitizeText(req.body?.mimeType, 60).toLowerCase().split(';')[0];
    const allowedMimes = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg'];
    const mimeType = allowedMimes.includes(rawMime) ? rawMime : 'audio/webm';

    if (!cleanBase64 || cleanBase64.length < 200 || cleanBase64.length > 2_800_000) {
      sendError(
        res,
        400,
        'INVALID_AUDIO_INPUT',
        'A valid audio recording under 2MB is required.',
        '2 MB altı geçerli bir ses kaydı gereklidir.'
      );
      return;
    }

    try {
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: [
          {
            type: 'text',
            text: 'Transcribe the spoken audio accurately in the language spoken. Return only the words actually heard, without translation, explanation, labels, or invented content. If no intelligible speech is present, return an empty transcript.',
          },
          { type: 'audio', mime_type: mimeType, data: cleanBase64 },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: { transcript: { type: 'string' } },
            required: ['transcript'],
          },
        },
        store: false,
      });

      const rawOut = extractInteractionText(interaction);
      if (!rawOut) {
        sendError(res, 502, 'EMPTY_TRANSCRIPTION_RESPONSE', 'Speech transcription returned no result.', 'Ses tanıma yanıt vermedi.');
        return;
      }

      const parsed = JSON.parse(rawOut) as { transcript?: unknown };
      const transcript = typeof parsed.transcript === 'string' ? sanitizeText(parsed.transcript, 1200) : '';
      if (!transcript) {
        sendError(res, 422, 'NO_SPEECH_DETECTED', 'No clear speech was detected. Please try again.', 'Anlaşılır bir konuşma algılanamadı. Lütfen tekrar deneyin.');
        return;
      }
      res.json({ transcript });
    } catch (err) {
      console.error('[/api/ai/transcribe-speech] error:', err instanceof Error ? err.message : 'unknown');
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);

// 5. Real Multimodal Acoustic Pronunciation Assessment (Gemini Audio + DB persistence)
app.post(
  '/api/ai/evaluate-pronunciation-audio',
  requireAuth,
  enforceChildSafety,
  (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (req.auth!.tier === 'free') {
      sendError(
        res,
        403,
        'UPGRADE_REQUIRED',
        'Acoustic pronunciation analysis requires a Plus or Family plan.',
        'Akustik telaffuz analizi için Plus veya Aile (Pro) planı gerekir.'
      );
      return;
    }
    next();
  },
  enforceUserAiQuota('text'),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!getApiKeyOrFail(res)) return;
    const auth = req.auth!;

    const rawBase64 = typeof req.body?.audioBase64 === 'string' ? req.body.audioBase64.trim() : '';
    const cleanBase64 = rawBase64.replace(/^data:[^;]+;base64,/, '');
    const rawMime = sanitizeText(req.body?.mimeType, 60).toLowerCase().split(';')[0];
    const allowedMimes = ['audio/webm', 'audio/mp4', 'audio/ogg', 'audio/wav', 'audio/mpeg'];
    const mimeType = allowedMimes.includes(rawMime) ? rawMime : 'audio/webm';
    const targetText = sanitizeText(req.body?.targetText, 300);
    const cefrLevel = sanitizeCefrLevel(req.body?.cefrLevel);

    if (!cleanBase64 || cleanBase64.length < 200 || cleanBase64.length > 2_800_000 || !targetText) {
      sendError(
        res,
        400,
        'INVALID_AUDIO_INPUT',
        'Valid audio recording (under 2MB) and target text are required.',
        'Geçerli bir ses kaydı (2MB altı) ve hedef cümle gereklidir.'
      );
      return;
    }

    const isYoungChildLevel = cefrLevel === 'Pre-A1' || auth.ageGroup === 'child';
    const prompt = isYoungChildLevel
      ? `You are a warm, encouraging, child-friendly English pronunciation coach helping a Turkish 5–7 year old beginner (CEFR ${cefrLevel}).
Listen carefully to the attached short audio recording. The child was asked to say:
"${targetText}"

Important rules for young learners:
1. First decide whether understandable speech is actually present (speechDetected: true/false) and classify audioQuality as "clear", "noisy", or "silent".
2. Be gentle and age-appropriate: young Turkish children are still developing English sounds like /th/, /w/, /v/, and word endings. Reward genuine attempts warmly without harsh criticism, while never pretending silent/noisy audio was pronounced clearly.
3. If audio is silent or mostly background noise, set speechDetected to false, recognizedText to "", wpm to 0, scores to 0, and give a kind, playful Turkish & English retry prompt asking them to move closer to the microphone.
4. Return ONLY valid JSON matching the schema. Keep feedback short, positive, and easy for a child and parent to understand.`
      : `You are a supportive, accurate English phonetics & pronunciation examiner evaluating a Turkish ${cefrLevel} learner.
Listen carefully to the attached audio recording. The learner was asked to say:
"${targetText}"

First decide whether understandable speech is present (speechDetected: true/false) and classify audioQuality as "clear", "noisy", or "silent".
Evaluate acoustic articulation, phoneme accuracy (especially /th/, /w/, /v/, vowel length, word endings), speech rhythm/fluency, word stress, and estimate words per minute (wpm).
If audio is silent or mostly noise, set speechDetected to false, recognizedText to "", wpm to 0, and scores to 0.
Return ONLY valid JSON matching the schema. Do not inflate scores if speech is unclear or off-target.`;

    try {
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: [
          { type: 'text', text: prompt },
          { type: 'audio', mime_type: mimeType, data: cleanBase64 },
        ],
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              speechDetected: { type: 'boolean' },
              audioQuality: { type: 'string', enum: ['clear', 'noisy', 'silent'] },
              recognizedText: { type: 'string' },
              clarityScore: { type: 'integer' },
              phonemeScore: { type: 'integer' },
              fluencyScore: { type: 'integer' },
              stressScore: { type: 'integer' },
              wpm: { type: 'integer' },
              feedbackEn: { type: 'string' },
              feedbackTurkish: { type: 'string' },
              missedWords: { type: 'array', items: { type: 'string' } },
            },
            required: [
              'speechDetected',
              'audioQuality',
              'recognizedText',
              'clarityScore',
              'phonemeScore',
              'fluencyScore',
              'stressScore',
              'wpm',
              'feedbackEn',
              'feedbackTurkish',
              'missedWords',
            ],
          },
        },
        store: false,
      });

      const rawOut = extractInteractionText(interaction);
      if (!rawOut) {
        sendError(res, 502, 'EMPTY_ACOUSTIC_RESPONSE', 'Acoustic evaluator returned empty output.', 'Ses analizi boş yanıt döndürdü.');
        return;
      }

      const parsed = JSON.parse(rawOut) as {
        speechDetected?: boolean;
        audioQuality?: string;
        recognizedText?: string;
        clarityScore?: number;
        phonemeScore?: number;
        fluencyScore?: number;
        stressScore?: number;
        wpm?: number;
        feedbackEn?: string;
        feedbackTurkish?: string;
        missedWords?: string[];
      };

      const clamp = (n: unknown, def = 70) =>
        typeof n === 'number' && Number.isFinite(n) ? Math.max(0, Math.min(100, Math.round(n))) : def;
      const recognizedText = sanitizeText(parsed.recognizedText, 300) || '';
      const audioQuality: 'clear' | 'noisy' | 'silent' =
        parsed.audioQuality === 'noisy' || parsed.audioQuality === 'silent' ? parsed.audioQuality : 'clear';
      const speechDetected = parsed.speechDetected !== false && audioQuality !== 'silent' && recognizedText.length > 0;

      const result = speechDetected
        ? {
            speechDetected: true,
            audioQuality,
            recognizedText,
            clarityScore: clamp(parsed.clarityScore, 75),
            phonemeScore: clamp(parsed.phonemeScore, 75),
            fluencyScore: clamp(parsed.fluencyScore, 75),
            stressScore: clamp(parsed.stressScore, 75),
            wpm: typeof parsed.wpm === 'number' && Number.isFinite(parsed.wpm) ? Math.max(20, Math.min(260, Math.round(parsed.wpm))) : 90,
            feedbackEn: sanitizeText(parsed.feedbackEn, 300) || 'Great try! Keep practicing at a calm pace.',
            feedbackTurkish: sanitizeText(parsed.feedbackTurkish, 300) || 'Harika deneme! Sakin bir ritimle tekrar etmeye devam et.',
            missedWords: Array.isArray(parsed.missedWords)
              ? parsed.missedWords.map((w) => sanitizeText(w, 60)).filter(Boolean).slice(0, 12)
              : [],
            assessmentMethod: 'acoustic_provider' as const,
            acousticAvailable: true,
          }
        : {
            speechDetected: false,
            audioQuality,
            recognizedText: '',
            clarityScore: 0,
            phonemeScore: 0,
            fluencyScore: 0,
            stressScore: 0,
            wpm: 0,
            feedbackEn:
              audioQuality === 'noisy'
                ? 'We heard some background noise. Move closer to the microphone and try once more!'
                : 'We could not hear your voice clearly. Come a bit closer and try again!',
            feedbackTurkish:
              audioQuality === 'noisy'
                ? 'Arka planda biraz gürültü vardı. Mikrofona yaklaşıp tekrar dener misin?'
                : 'Sesini tam duyamadık. Mikrofona biraz daha yaklaşıp tekrar dener misin?',
            missedWords: [],
            assessmentMethod: 'acoustic_provider' as const,
            acousticAvailable: true,
          };

      if (supabaseAdmin) {
        const ins006 = await supabaseAdmin.from('pronunciation_results').insert({
          user_id: auth.userId,
          target_text: targetText,
          recognized_text: result.recognizedText,
          clarity_score: result.clarityScore,
          phoneme_score: result.phonemeScore,
          fluency_score: result.fluencyScore,
          stress_score: result.stressScore,
          wpm: result.wpm,
          assessment_method: 'acoustic_provider',
          acoustic_provider_name: 'gemini-audio-multimodal',
          feedback_en: result.feedbackEn,
          feedback_tr: result.feedbackTurkish,
          missed_words: result.missedWords,
        });
        if (ins006.error && ins006.error.code === 'PGRST204') {
          await supabaseAdmin.from('pronunciation_results').insert({
            user_id: auth.userId,
            target_text: targetText,
            recognized_text: result.recognizedText,
            clarity_score: result.clarityScore,
            assessment_method: 'acoustic_provider',
            acoustic_provider_name: 'gemini-audio-multimodal',
            feedback_en: result.feedbackEn,
            feedback_tr: result.feedbackTurkish,
            missed_words: result.missedWords,
          });
        }
      }

      res.json(result);
    } catch (err) {
      console.error('[/api/ai/evaluate-pronunciation-audio] error:', err instanceof Error ? err.message : 'unknown');
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);

// =========================================================================
// AUTHORITATIVE LEARNING PROGRESS, ATOMIC XP, MISSIONS & ACHIEVEMENTS ENGINE
// =========================================================================

function getUtcDateStr(date = new Date()): string {
  return date.toISOString().slice(0, 10);
}

function getYesterdayUtcStr(): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - 1);
  return d.toISOString().slice(0, 10);
}

function sanitizeIdempotencyKey(raw: unknown, fallbackPrefix: string): string {
  const clean = typeof raw === 'string' ? raw.trim().replace(/[^a-zA-Z0-9:_-]/g, '').slice(0, 120) : '';
  return clean || `${fallbackPrefix}:${crypto.randomUUID()}`;
}

async function logLearningActivity(
  adminClient: SupabaseClient,
  params: {
    userId: string;
    eventType:
      | 'lesson_started'
      | 'exercise_answered'
      | 'lesson_completed'
      | 'unit_completed'
      | 'vocab_reviewed'
      | 'speaking_completed'
      | 'mission_completed'
      | 'achievement_earned';
    entitySlug?: string | null;
    xpAwarded?: number;
    score?: number | null;
    idempotencyKey?: string;
    metadata?: Record<string, unknown>;
  }
) {
  const { error } = await adminClient.from('learning_activity_logs').insert({
    user_id: params.userId,
    event_type: params.eventType,
    entity_slug: params.entitySlug || null,
    xp_awarded: Math.max(0, Math.round(params.xpAwarded || 0)),
    score: typeof params.score === 'number' ? Math.max(0, Math.min(100, Math.round(params.score))) : null,
    idempotency_key: params.idempotencyKey || null,
    metadata: params.metadata || {},
  });
  // Ignore missing table (005 not yet applied) or duplicate idempotency key gracefully.
  if (error && error.code !== 'PGRST205' && error.code !== '23505') {
    console.warn('[learning_activity_logs] warning:', error.code, error.message);
  }
}

async function awardXpServerSide(
  adminClient: SupabaseClient,
  params: {
    userId: string;
    sourceType:
      | 'lesson_complete'
      | 'exercise_correct'
      | 'vocab_review'
      | 'speaking_turn'
      | 'mission_complete'
      | 'achievement_bonus'
      | 'referral_bonus';
    sourceId: string;
    xpAmount: number;
    idempotencyKey: string;
    metadata?: Record<string, unknown>;
  }
): Promise<{ awarded: boolean; xpAwarded: number; totalXp: number; dailyXp: number; ledgerUsed: boolean }> {
  const amount = Math.max(0, Math.min(500, Math.round(params.xpAmount)));
  if (amount === 0) {
    const { data: p } = await adminClient
      .from('user_profiles')
      .select('total_xp, daily_xp, daily_xp_date')
      .eq('user_id', params.userId)
      .maybeSingle();
    const today = getUtcDateStr();
    return {
      awarded: false,
      xpAwarded: 0,
      totalXp: p?.total_xp || 0,
      dailyXp: p && p.daily_xp_date === today ? p.daily_xp || 0 : 0,
      ledgerUsed: false,
    };
  }

  // 1. Prefer atomic PostgreSQL SECURITY DEFINER RPC (Migration 005).
  const rpcRes = await adminClient.rpc('award_xp_atomic', {
    p_user_id: params.userId,
    p_source_type: params.sourceType,
    p_source_id: params.sourceId,
    p_xp_amount: amount,
    p_idempotency_key: params.idempotencyKey,
    p_metadata: params.metadata || {},
  });

  if (!rpcRes.error && rpcRes.data && typeof rpcRes.data === 'object') {
    const d = rpcRes.data as {
      ok?: boolean;
      awarded?: boolean;
      xpAwarded?: number;
      totalXp?: number;
      dailyXp?: number;
    };
    if (d.ok) {
      return {
        awarded: Boolean(d.awarded),
        xpAwarded: d.xpAwarded || 0,
        totalXp: d.totalXp || 0,
        dailyXp: d.dailyXp || 0,
        ledgerUsed: true,
      };
    }
  }

  // 2. Fallback when Migration 005 RPC is not yet applied:
  //    Try inserting into xp_events if present; otherwise guard using user_profiles read+update.
  if (rpcRes.error?.code === 'PGRST202') {
    const { data: profile } = await adminClient
      .from('user_profiles')
      .select('total_xp')
      .eq('user_id', params.userId)
      .maybeSingle();
    const nextTotal = (profile?.total_xp || 0) + amount;
    await adminClient
      .from('user_profiles')
      .update({ total_xp: nextTotal, last_synced_at: new Date().toISOString() })
      .eq('user_id', params.userId);
    return {
      awarded: true,
      xpAwarded: amount,
      totalXp: nextTotal,
      dailyXp: amount,
      ledgerUsed: false,
    };
  }

  const { data: p } = await adminClient
    .from('user_profiles')
    .select('total_xp')
    .eq('user_id', params.userId)
    .maybeSingle();
  return {
    awarded: false,
    xpAwarded: 0,
    totalXp: p?.total_xp || 0,
    dailyXp: 0,
    ledgerUsed: false,
  };
}

async function touchDailyStreakServerSide(adminClient: SupabaseClient, userId: string) {
  const today = getUtcDateStr();
  const yesterday = getYesterdayUtcStr();
  const { data: cur } = await adminClient
    .from('daily_streaks')
    .select('current_streak, longest_streak, last_active_date')
    .eq('user_id', userId)
    .maybeSingle();

  let nextStreak = cur?.current_streak || 0;
  let nextLongest = cur?.longest_streak || 0;
  if (cur?.last_active_date !== today) {
    nextStreak = cur?.last_active_date === yesterday ? nextStreak + 1 : 1;
    nextLongest = Math.max(nextLongest, nextStreak);
    await adminClient.from('daily_streaks').upsert(
      {
        user_id: userId,
        current_streak: nextStreak,
        longest_streak: nextLongest,
        last_active_date: today,
      },
      { onConflict: 'user_id' }
    );
  }
  return { currentStreak: nextStreak, longestStreak: nextLongest, lastActiveDate: today };
}

async function incrementDailyMissionsServerSide(
  adminClient: SupabaseClient,
  userId: string,
  deltas: { lesson?: number; vocab?: number; speaking?: number; xp?: number }
) {
  const today = getUtcDateStr();
  const { data: missionDefs } = await adminClient
    .from('daily_missions')
    .select('id, code, mission_type, target_value, xp_reward');
  if (!missionDefs || missionDefs.length === 0) return { bonusXp: 0, newlyCompleted: [] as string[] };

  const { data: existingRows } = await adminClient
    .from('user_missions')
    .select('id, mission_id, progress_value, completed')
    .eq('user_id', userId)
    .eq('mission_date', today);

  const existingByMission = new Map(
    (existingRows || []).map((r) => [r.mission_id as string, r])
  );

  let bonusXp = 0;
  const newlyCompleted: string[] = [];

  for (const m of missionDefs) {
    const delta =
      m.mission_type === 'lesson'
        ? deltas.lesson || 0
        : m.mission_type === 'vocab'
          ? deltas.vocab || 0
          : m.mission_type === 'speaking'
            ? deltas.speaking || 0
            : deltas.xp || 0;
    if (delta <= 0) continue;

    const prev = existingByMission.get(m.id as string);
    const nextProgress = (prev?.progress_value || 0) + delta;
    const wasCompleted = Boolean(prev?.completed);
    const nowCompleted = wasCompleted || nextProgress >= (m.target_value as number);

    await adminClient.from('user_missions').upsert(
      {
        user_id: userId,
        mission_id: m.id,
        mission_date: today,
        progress_value: nextProgress,
        completed: nowCompleted,
      },
      { onConflict: 'user_id,mission_id,mission_date' }
    );

    if (!wasCompleted && nowCompleted) {
      newlyCompleted.push(m.code as string);
      const sourceKey = `${m.code}:${today}`;
      const award = await awardXpServerSide(adminClient, {
        userId,
        sourceType: 'mission_complete',
        sourceId: sourceKey,
        xpAmount: Number(m.xp_reward) || 15,
        idempotencyKey: `mission:${userId}:${sourceKey}`,
        metadata: { code: m.code, date: today },
      });
      if (award.awarded) bonusXp += award.xpAwarded;
      await logLearningActivity(adminClient, {
        userId,
        eventType: 'mission_completed',
        entitySlug: m.code as string,
        xpAwarded: award.xpAwarded,
        idempotencyKey: `act:mission:${sourceKey}`,
      });
    }
  }

  return { bonusXp, newlyCompleted };
}

async function evaluateAndAwardAchievementsServerSide(adminClient: SupabaseClient, userId: string) {
  const [achDefsRes, earnedRes, completedLessonsRes, reviewSumRes, speakingCountRes, streakRes, profileRes] =
    await Promise.all([
      adminClient.from('achievements').select('id, code, xp_bonus'),
      adminClient.from('user_achievements').select('achievement_id').eq('user_id', userId),
      adminClient
        .from('user_progress')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId)
        .eq('status', 'completed'),
      adminClient.from('review_schedule').select('exposure_count').eq('user_id', userId),
      adminClient
        .from('speaking_sessions')
        .select('id', { count: 'exact', head: true })
        .eq('user_id', userId),
      adminClient.from('daily_streaks').select('current_streak').eq('user_id', userId).maybeSingle(),
      adminClient.from('user_profiles').select('total_xp').eq('user_id', userId).maybeSingle(),
    ]);

  const defs = achDefsRes.data || [];
  if (defs.length === 0) return { newlyEarned: [] as string[], bonusXp: 0 };

  const alreadySet = new Set((earnedRes.data || []).map((r) => r.achievement_id as string));
  const completedLessons = completedLessonsRes.count || 0;
  const totalExposures = (reviewSumRes.data || []).reduce((acc, r) => acc + (r.exposure_count || 0), 0);
  const speakingSessions = speakingCountRes.count || 0;
  const currentStreak = streakRes.data?.current_streak || 0;
  const totalXp = profileRes.data?.total_xp || 0;

  const eligibleCodes = new Set<string>();
  if (completedLessons >= 1) eligibleCodes.add('ach_first_lesson');
  if (completedLessons >= 3) eligibleCodes.add('ach_unit_master');
  if (totalExposures >= 10) eligibleCodes.add('ach_word_collector');
  if (speakingSessions >= 1) eligibleCodes.add('ach_first_speak');
  if (currentStreak >= 3) eligibleCodes.add('ach_streak_3');
  if (totalXp >= 250) eligibleCodes.add('ach_xp_250');

  const newlyEarned: string[] = [];
  let bonusXp = 0;

  for (const def of defs) {
    if (!eligibleCodes.has(def.code as string) || alreadySet.has(def.id as string)) continue;
    const { error: insErr } = await adminClient
      .from('user_achievements')
      .upsert(
        { user_id: userId, achievement_id: def.id },
        { onConflict: 'user_id,achievement_id', ignoreDuplicates: true }
      );
    if (!insErr) {
      newlyEarned.push(def.code as string);
      const award = await awardXpServerSide(adminClient, {
        userId,
        sourceType: 'achievement_bonus',
        sourceId: def.code as string,
        xpAmount: Number(def.xp_bonus) || 0,
        idempotencyKey: `ach:${userId}:${def.code}`,
        metadata: { code: def.code },
      });
      if (award.awarded) bonusXp += award.xpAwarded;
      await logLearningActivity(adminClient, {
        userId,
        eventType: 'achievement_earned',
        entitySlug: def.code as string,
        xpAwarded: award.xpAwarded,
        idempotencyKey: `act:ach:${def.code}`,
      });
    }
  }

  return { newlyEarned, bonusXp };
}

async function buildAuthoritativeLearningState(adminClient: SupabaseClient, userId: string) {
  const today = getUtcDateStr();
  const [
    profileRes,
    userRes,
    streakRes,
    progressRes,
    reviewRes,
    preA1ReviewRes,
    missionDefsRes,
    userMissionsRes,
    earnedAchRes,
    parentalRes,
    speakingRes,
    unitsRes,
    lessonsRes,
    xpLedgerProbe,
    activityRes,
  ] = await Promise.all([
    adminClient.from('user_profiles').select('*').eq('user_id', userId).maybeSingle(),
    adminClient.from('users').select('email, role, account_status').eq('id', userId).maybeSingle(),
    adminClient.from('daily_streaks').select('*').eq('user_id', userId).maybeSingle(),
    adminClient
      .from('user_progress')
      .select('lesson_id, status, best_score, attempts, completed_at, lessons(slug, unit_id)')
      .eq('user_id', userId),
    adminClient
      .from('review_schedule')
      .select('vocabulary_id, interval_days, ease_factor, exposure_count, correct_count, incorrect_count, avg_response_ms, retention_score, last_reviewed_at, next_review_at, vocabulary(slug)')
      .eq('user_id', userId),
    adminClient
      .from('pre_a1_review_schedule')
      .select('vocab_slug, interval_days, ease_factor, exposure_count, correct_count, incorrect_count, avg_response_ms, retention_score, last_reviewed_at, next_review_at')
      .eq('user_id', userId),
    adminClient.from('daily_missions').select('id, code, title_en, title_tr, target_value, xp_reward, mission_type'),
    adminClient.from('user_missions').select('mission_id, progress_value, completed, mission_date').eq('user_id', userId).eq('mission_date', today),
    adminClient.from('user_achievements').select('earned_at, achievements(code)').eq('user_id', userId),
    adminClient.from('parental_controls').select('*').eq('user_id', userId).maybeSingle(),
    adminClient
      .from('speaking_sessions')
      .select('id, teacher_id, mode, scenario_slug, summary_en, summary_tr, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
    adminClient.from('units').select('id, slug'),
    adminClient.from('lessons').select('id, slug, unit_id'),
    adminClient.from('xp_events').select('id').limit(1),
    adminClient
      .from('learning_activity_logs')
      .select('event_type, entity_slug, xp_awarded, score, created_at')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(20),
  ]);

  const lessonProgress: Record<
    string,
    { lessonId: string; status: 'not_started' | 'in_progress' | 'completed'; bestScore: number; attempts: number; completedAt: string | null }
  > = {};
  const completedLessonIds = new Set<string>();
  for (const r of (progressRes.data || []) as Array<{
    lesson_id: string;
    status: 'not_started' | 'in_progress' | 'completed';
    best_score: number;
    attempts: number;
    completed_at: string | null;
    lessons: { slug?: string; unit_id?: string } | { slug?: string; unit_id?: string }[] | null;
  }>) {
    const lObj = Array.isArray(r.lessons) ? r.lessons[0] : r.lessons;
    const slug = lObj?.slug;
    if (slug) {
      lessonProgress[slug] = {
        lessonId: slug,
        status: r.status,
        bestScore: r.best_score || 0,
        attempts: r.attempts || 0,
        completedAt: r.completed_at,
      };
    }
    if (r.status === 'completed') completedLessonIds.add(r.lesson_id);
  }

  // Compute real completed units strictly from DB units/lessons rows
  const allLessons = lessonsRes.data || [];
  const lessonsByUnit = new Map<string, string[]>();
  for (const l of allLessons) {
    const arr = lessonsByUnit.get(l.unit_id as string) || [];
    arr.push(l.id as string);
    lessonsByUnit.set(l.unit_id as string, arr);
  }
  const completedUnits: string[] = [];
  for (const u of unitsRes.data || []) {
    const uLessons = lessonsByUnit.get(u.id as string) || [];
    if (uLessons.length > 0 && uLessons.every((lid) => completedLessonIds.has(lid))) {
      if (u.slug) completedUnits.push(u.slug as string);
    }
  }

  const reviewSchedule: Record<string, unknown> = {};
  let totalWordsReviewed = 0;
  for (const r of (reviewRes.data || []) as Array<{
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
    const vObj = Array.isArray(r.vocabulary) ? r.vocabulary[0] : r.vocabulary;
    const slug = vObj?.slug;
    totalWordsReviewed += r.exposure_count || 0;
    if (slug) {
      reviewSchedule[slug] = {
        vocabId: slug,
        intervalDays: r.interval_days === 1 || r.interval_days === 3 || r.interval_days === 7 || r.interval_days === 14 || r.interval_days === 30 ? r.interval_days : 0,
        easeFactor: Number(r.ease_factor) || 2.5,
        exposures: r.exposure_count || 0,
        correctCount: r.correct_count || 0,
        incorrectCount: r.incorrect_count || 0,
        avgResponseMs: r.avg_response_ms || 0,
        retentionScore: Number(r.retention_score) || 0,
        lastReviewedAt: r.last_reviewed_at || new Date().toISOString(),
        nextReviewAt: r.next_review_at || new Date().toISOString(),
      };
    }
  }

  for (const r of (preA1ReviewRes.data || []) as Array<{
    vocab_slug: string;
    interval_days: number;
    ease_factor: number;
    exposure_count: number;
    correct_count: number;
    incorrect_count: number;
    avg_response_ms: number;
    retention_score: number;
    last_reviewed_at: string | null;
    next_review_at: string | null;
  }>) {
    totalWordsReviewed += r.exposure_count || 0;
    reviewSchedule[r.vocab_slug] = {
      vocabId: r.vocab_slug,
      intervalDays: r.interval_days,
      easeFactor: Number(r.ease_factor) || 2.5,
      exposures: r.exposure_count || 0,
      correctCount: r.correct_count || 0,
      incorrectCount: r.incorrect_count || 0,
      avgResponseMs: r.avg_response_ms || 0,
      retentionScore: Number(r.retention_score) || 0,
      lastReviewedAt: r.last_reviewed_at,
      nextReviewAt: r.next_review_at || new Date().toISOString(),
    };
  }

  const missionProgressMap = new Map(
    (userMissionsRes.data || []).map((m) => [m.mission_id as string, m])
  );
  const missions = (missionDefsRes.data || []).map((m) => {
    const up = missionProgressMap.get(m.id as string);
    return {
      code: m.code as string,
      titleEn: m.title_en as string,
      titleTr: m.title_tr as string,
      missionType: m.mission_type as 'lesson' | 'vocab' | 'speaking' | 'xp',
      target: Number(m.target_value) || 1,
      xpReward: Number(m.xp_reward) || 15,
      progress: up?.progress_value || 0,
      completed: Boolean(up?.completed),
    };
  });

  const earnedAchievements = (earnedAchRes.data || [])
    .map((r) => {
      const aObj = Array.isArray(r.achievements) ? r.achievements[0] : r.achievements;
      return (aObj as { code?: string } | null)?.code;
    })
    .filter((c): c is string => Boolean(c));

  const p = profileRes.data;
  const dailyXpVal =
    p && typeof p.daily_xp === 'number' && p.daily_xp_date === today
      ? p.daily_xp
      : missions.find((m) => m.missionType === 'xp')?.progress || 0;

  return {
    userId,
    email: userRes.data?.email || null,
    role: userRes.data?.role || 'learner',
    profile: p
      ? {
          name: p.display_name,
          ageGroup: p.age_group,
          uiLang: p.ui_language,
          currentLevel: p.current_cefr_level,
          goal: p.learning_goal,
          dailyGoalXp: p.daily_goal_xp,
          preferredTeacher: p.preferred_teacher,
          supportTurkish: p.support_turkish ?? true,
          onboardingCompleted: Boolean(p.onboarding_completed),
          placementScore: p.placement_score ?? null,
          weakAreas: Array.isArray(p.weak_areas) ? p.weak_areas : [],
          savedWords: Array.isArray(p.saved_words) ? p.saved_words : [],
          hearts: p.hearts ?? 5,
        }
      : null,
    parentalControls: parentalRes.data
      ? {
          parentEmail: parentalRes.data.parent_email || '',
          consentVerified: Boolean(parentalRes.data.consent_verified && parentalRes.data.parent_consent_declaration_at && parentalRes.data.parent_consent_declaration_version),
          dailyScreenLimitMinutes: parentalRes.data.daily_screen_limit_minutes ?? 30,
          hidePublicLeaderboards: Boolean(parentalRes.data.hide_public_leaderboards),
          disableExternalMessaging: Boolean(parentalRes.data.disable_external_messaging),
          audioStorageOptIn: Boolean(parentalRes.data.audio_storage_opt_in),
        }
      : null,
    totalXp: p?.total_xp || 0,
    dailyXp: dailyXpVal,
    currentStreak: streakRes.data?.current_streak || 0,
    longestStreak: streakRes.data?.longest_streak || 0,
    lastActiveDate: streakRes.data?.last_active_date || today,
    lessonProgress,
    completedLessonsCount: completedLessonIds.size,
    completedUnits,
    totalCurriculumLessons: allLessons.length,
    completionPercent:
      allLessons.length > 0 ? Math.round((completedLessonIds.size / allLessons.length) * 100) : 0,
    reviewSchedule,
    totalWordsReviewed,
    missions,
    earnedAchievements,
    speakingSessionsCount: (speakingRes.data || []).length,
    recentActivities: activityRes.error ? [] : activityRes.data || [],
    xpLedgerReady: !xpLedgerProbe.error,
    curriculumSeeded: allLessons.length > 0,
  };
}

// GET & PUT multi-child family profiles (1 profile for Free/Plus, up to 4 sibling profiles for Family/Pro)
app.get('/api/family/profiles', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const maxProfiles = req.auth!.tier === 'pro' ? 4 : 1;
  if (!supabaseAdmin) {
    res.json({ ok: true, configured: false, profiles: [], maxProfiles });
    return;
  }
  try {
    const { data, error } = await supabaseAdmin
      .from('family_child_profiles')
      .select('client_profile_id, display_name, age_group, preferred_teacher, accent_color, total_xp, current_streak, completed_lessons, updated_at')
      .eq('owner_user_id', req.auth!.userId)
      .order('created_at', { ascending: true })
      .limit(4);
    if (error) {
      res.json({ ok: true, configured: false, profiles: [], maxProfiles, migrationPending: true });
      return;
    }
    res.json({ ok: true, configured: true, profiles: data || [], maxProfiles });
  } catch {
    res.json({ ok: true, configured: false, profiles: [], maxProfiles });
  }
});

app.put('/api/family/profiles', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const maxProfiles = req.auth!.tier === 'pro' ? 4 : 1;
  const incomingProfiles = Array.isArray(req.body?.profiles) ? req.body.profiles : [];
  if (incomingProfiles.length > maxProfiles) {
    sendError(
      res,
      403,
      'UPGRADE_REQUIRED',
      `Your current plan supports up to ${maxProfiles} child profile(s). Upgrade to Family (Pro) for up to 4 profiles.`,
      `Mevcut planınızda en fazla ${maxProfiles} çocuk profili desteklenir. 4 çocuk profili için Aile (Pro) planına geçebilirsiniz.`
    );
    return;
  }
  if (!supabaseAdmin) {
    res.json({ ok: true, configured: false, savedCount: 0, maxProfiles });
    return;
  }
  const rawProfiles = incomingProfiles.slice(0, maxProfiles);
  const ownerId = req.auth!.userId;
  const rows = rawProfiles
    .map((p: Record<string, unknown>) => {
      const clientId = sanitizeText(p?.clientProfileId ?? p?.id, 80);
      const displayName = sanitizeText(p?.name ?? p?.displayName, 40);
      if (!clientId || !displayName) return null;
      const ageGroup = p?.ageGroup === 'teen' || p?.ageGroup === 'adult' ? p.ageGroup : 'child';
      const teacher = p?.preferredTeacher === 'emma' || p?.preferredTeacher === 'alex' ? p.preferredTeacher : 'ogo';
      const accentColor = sanitizeText(p?.accentColor, 20) || '#287CF5';
      return {
        owner_user_id: ownerId,
        client_profile_id: clientId,
        display_name: displayName,
        age_group: ageGroup,
        preferred_teacher: teacher,
        accent_color: accentColor,
        total_xp: Math.max(0, Math.floor(Number(p?.totalXp) || 0)),
        current_streak: Math.max(0, Math.floor(Number(p?.streak) || 0)),
        completed_lessons: Math.max(0, Math.floor(Number(p?.completedLessons) || 0)),
        state_snapshot: typeof p?.stateSnapshot === 'object' && p.stateSnapshot ? p.stateSnapshot : {},
        updated_at: new Date().toISOString(),
      };
    })
    .filter((r: unknown): r is Record<string, unknown> => Boolean(r));

  if (rows.length === 0) {
    res.status(400).json({ error: 'No valid profiles provided.', errorTr: 'Geçerli profil bulunamadı.' });
    return;
  }

  try {
    const { error } = await supabaseAdmin
      .from('family_child_profiles')
      .upsert(rows, { onConflict: 'owner_user_id,client_profile_id' });
    if (error) {
      res.json({ ok: false, configured: false, savedCount: 0, migrationPending: true });
      return;
    }
    res.json({ ok: true, configured: true, savedCount: rows.length });
  } catch {
    res.json({ ok: false, configured: false, savedCount: 0 });
  }
});

// GET authoritative learning state directly from Supabase PostgreSQL
app.get('/api/learning/state', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  try {
    const snapshot = await buildAuthoritativeLearningState(adminClient, req.auth!.userId);
    res.json({ ok: true, state: snapshot });
  } catch (err) {
    sendError(
      res,
      500,
      'LEARNING_STATE_ERROR',
      err instanceof Error ? err.message : 'Could not load learning state.',
      'Öğrenme verileri Supabase veritabanından yüklenemedi.'
    );
  }
});

// POST lesson start (idempotent; preserves 'completed' status if already finished)
app.post('/api/learning/lesson-start', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  const lessonSlug = sanitizeText(req.body?.lessonId, 80);
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `start:${lessonSlug}`);
  if (!lessonSlug) {
    sendError(res, 400, 'INVALID_LESSON', 'lessonId is required.', 'Ders kimliği gereklidir.');
    return;
  }

  const { data: lessonRow } = await adminClient
    .from('lessons')
    .select('id, slug')
    .eq('slug', lessonSlug)
    .maybeSingle();

  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: 'lesson_started',
    entitySlug: lessonSlug,
    idempotencyKey,
  });

  if (!lessonRow?.id) {
    res.json({
      ok: true,
      persisted: false,
      reason: 'CURRICULUM_NOT_SEEDED',
      messageTr: 'Müfredat henüz veritabanına yüklenmedi (004); ders başlangıcı yerel kuyruğa alındı.',
    });
    return;
  }

  const { data: existing } = await adminClient
    .from('user_progress')
    .select('id, status, best_score, attempts')
    .eq('user_id', auth.userId)
    .eq('lesson_id', lessonRow.id)
    .maybeSingle();

  if (!existing) {
    await adminClient.from('user_progress').insert({
      user_id: auth.userId,
      lesson_id: lessonRow.id,
      status: 'in_progress',
      best_score: 0,
      attempts: 0,
    });
  }

  res.json({ ok: true, persisted: true, lessonId: lessonSlug, status: existing?.status || 'in_progress' });
});

// POST individual exercise answer (idempotent, links to exercise UUID when available)
app.post('/api/learning/answer', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;

  const lessonSlug = sanitizeText(req.body?.lessonId, 80);
  const exerciseSlug = sanitizeText(req.body?.exerciseId, 80);
  const exerciseOrder = Math.max(1, Number(req.body?.exerciseOrder) || 1);
  const submittedAnswer = sanitizeText(req.body?.submittedAnswer, 500);
  const isCorrect = Boolean(req.body?.isCorrect);
  const responseTimeMs = Math.max(0, Math.min(600_000, Math.round(Number(req.body?.responseTimeMs) || 0)));
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `ans:${exerciseSlug}`);

  if (!lessonSlug || !exerciseSlug) {
    sendError(res, 400, 'INVALID_ANSWER', 'lessonId and exerciseId are required.', 'Ders ve soru kimliği gereklidir.');
    return;
  }

  let exerciseUuid: string | null = null;
  const { data: lessonRow } = await adminClient
    .from('lessons')
    .select('id')
    .eq('slug', lessonSlug)
    .maybeSingle();

  if (lessonRow?.id) {
    const { data: exRow } = await adminClient
      .from('exercises')
      .select('id')
      .eq('lesson_id', lessonRow.id)
      .eq('exercise_order', exerciseOrder)
      .maybeSingle();
    exerciseUuid = exRow?.id || null;
  }

  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: 'exercise_answered',
    entitySlug: exerciseSlug,
    score: isCorrect ? 100 : 0,
    idempotencyKey,
    metadata: { lessonSlug, isCorrect, responseTimeMs },
  });

  if (!exerciseUuid) {
    res.json({
      ok: true,
      persisted: false,
      reason: 'CURRICULUM_NOT_SEEDED',
    });
    return;
  }

  // Insert answer with Migration 005 idempotency columns when available; fallback cleanly if missing.
  const insertWithIdem = await adminClient.from('user_answers').insert({
    user_id: auth.userId,
    exercise_id: exerciseUuid,
    exercise_slug: exerciseSlug,
    submitted_answer: submittedAnswer || (isCorrect ? '[correct]' : '[incorrect]'),
    is_correct: isCorrect,
    response_time_ms: responseTimeMs,
    idempotency_key: idempotencyKey,
  });

  if (insertWithIdem.error && insertWithIdem.error.code === 'PGRST204') {
    await adminClient.from('user_answers').insert({
      user_id: auth.userId,
      exercise_id: exerciseUuid,
      submitted_answer: submittedAnswer || (isCorrect ? '[correct]' : '[incorrect]'),
      is_correct: isCorrect,
      response_time_ms: responseTimeMs,
    });
  } else if (insertWithIdem.error && insertWithIdem.error.code !== '23505') {
    sendError(res, 500, 'ANSWER_SAVE_FAILED', insertWithIdem.error.message, 'Cevap kaydedilemedi.');
    return;
  }

  res.json({ ok: true, persisted: true, isCorrect });
});

// POST lesson completion (AUTHORITATIVE XP, idempotent single-award, unit completion, streak, missions, achievements)
app.post('/api/learning/lesson-complete', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;

  const lessonSlug = sanitizeText(req.body?.lessonId, 80);
  const rawScore = Number(req.body?.score);
  const score = Number.isFinite(rawScore) ? Math.max(0, Math.min(100, Math.round(rawScore))) : 0;
  const vocabSlugs: string[] = Array.isArray(req.body?.vocabIds)
    ? req.body.vocabIds.map((v: unknown) => sanitizeText(v, 80)).filter(Boolean).slice(0, 30)
    : [];
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `complete:${lessonSlug}`);

  if (!lessonSlug) {
    sendError(res, 400, 'INVALID_LESSON', 'lessonId is required.', 'Ders kimliği gereklidir.');
    return;
  }

  const { data: lessonRow } = await adminClient
    .from('lessons')
    .select('id, slug, unit_id, xp_reward')
    .eq('slug', lessonSlug)
    .maybeSingle();

  if (!lessonRow?.id) {
    res.json({
      ok: true,
      persisted: false,
      alreadyAwarded: false,
      xpAwarded: 0,
      reason: 'CURRICULUM_NOT_SEEDED',
      messageTr: 'Müfredat veritabanına yüklenmediği için ders kaydı oluşturulamadı. Admin panelinden 003+004 müfredatını yükleyin.',
    });
    return;
  }

  const { data: existingProg } = await adminClient
    .from('user_progress')
    .select('id, status, best_score, attempts, completed_at')
    .eq('user_id', auth.userId)
    .eq('lesson_id', lessonRow.id)
    .maybeSingle();

  const alreadyCompleted = existingProg?.status === 'completed';
  const nextBestScore = Math.max(existingProg?.best_score || 0, score);
  const nextAttempts = (existingProg?.attempts || 0) + 1;

  const { error: progressSaveError } = await adminClient.from('user_progress').upsert(
    {
      user_id: auth.userId,
      lesson_id: lessonRow.id,
      status: 'completed',
      best_score: nextBestScore,
      attempts: nextAttempts,
      completed_at: existingProg?.completed_at || new Date().toISOString(),
    },
    { onConflict: 'user_id,lesson_id' }
  );

  // Never report a successful lesson completion when the authoritative progress write failed.
  if (progressSaveError) {
    console.error('[learning/lesson-complete] progress upsert failed', {
      userId: auth.userId,
      lessonSlug,
      code: progressSaveError.code,
      message: progressSaveError.message,
    });
    sendError(
      res,
      500,
      'PROGRESS_SAVE_FAILED',
      'Unable to persist lesson progress.',
      'Ders ilerlemesi kaydedilemedi. Bağlantınızı kontrol edip yeniden deneyin.'
    );
    return;
  }

  let xpAwarded = 0;
  let alreadyAwarded = alreadyCompleted;

  if (!alreadyCompleted) {
    // Authoritative XP strictly from DB lessons.xp_reward scaled by score (min 10).
    const serverLessonXp = Math.max(10, Math.round((Number(lessonRow.xp_reward) || 20) * (score / 100)));
    const award = await awardXpServerSide(adminClient, {
      userId: auth.userId,
      sourceType: 'lesson_complete',
      sourceId: lessonSlug,
      xpAmount: serverLessonXp,
      idempotencyKey: `lesson:${auth.userId}:${lessonSlug}`,
      metadata: { lessonSlug, score },
    });
    xpAwarded = award.xpAwarded;
    alreadyAwarded = !award.awarded;

    if (award.awarded) {
      await touchDailyStreakServerSide(adminClient, auth.userId);
      const missionRes = await incrementDailyMissionsServerSide(adminClient, auth.userId, {
        lesson: 1,
        xp: award.xpAwarded,
      });
      xpAwarded += missionRes.bonusXp;
      await logLearningActivity(adminClient, {
        userId: auth.userId,
        eventType: 'lesson_completed',
        entitySlug: lessonSlug,
        xpAwarded: award.xpAwarded,
        score,
        idempotencyKey,
      });
    }
  }

  // Ensure initial review_schedule entries for lesson vocabulary (without double-incrementing).
  if (vocabSlugs.length > 0) {
    const { data: vocabRows } = await adminClient
      .from('vocabulary')
      .select('id, slug')
      .in('slug', vocabSlugs);
    if (vocabRows && vocabRows.length > 0) {
      const { data: existingReviews } = await adminClient
        .from('review_schedule')
        .select('vocabulary_id')
        .eq('user_id', auth.userId)
        .in('vocabulary_id', vocabRows.map((v) => v.id));
      const existingSet = new Set((existingReviews || []).map((r) => r.vocabulary_id as string));
      const toInsert = vocabRows
        .filter((v) => !existingSet.has(v.id as string))
        .map((v) => ({
          user_id: auth.userId,
          vocabulary_id: v.id,
          interval_days: score >= 70 ? 1 : 0,
          ease_factor: 2.5,
          exposure_count: 1,
          correct_count: score >= 70 ? 1 : 0,
          incorrect_count: score >= 70 ? 0 : 1,
          retention_score: score >= 70 ? 70 : 30,
          last_reviewed_at: new Date().toISOString(),
          next_review_at: new Date(Date.now() + (score >= 70 ? 86_400_000 : 0)).toISOString(),
        }));
      if (toInsert.length > 0) {
        await adminClient.from('review_schedule').insert(toInsert);
      }
    }
  }

  // Check if the entire unit is now complete.
  const { data: unitLessons } = await adminClient
    .from('lessons')
    .select('id')
    .eq('unit_id', lessonRow.unit_id);
  const { data: doneInUnit } = await adminClient
    .from('user_progress')
    .select('lesson_id')
    .eq('user_id', auth.userId)
    .eq('status', 'completed')
    .in('lesson_id', (unitLessons || []).map((l) => l.id));
  if (unitLessons && unitLessons.length > 0 && (doneInUnit || []).length >= unitLessons.length) {
    const { data: uRow } = await adminClient.from('units').select('slug').eq('id', lessonRow.unit_id).maybeSingle();
    await logLearningActivity(adminClient, {
      userId: auth.userId,
      eventType: 'unit_completed',
      entitySlug: uRow?.slug || String(lessonRow.unit_id),
      idempotencyKey: `unit:${auth.userId}:${lessonRow.unit_id}`,
    });
  }

  const achRes = await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);
  xpAwarded += achRes.bonusXp;

  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({
    ok: true,
    persisted: true,
    alreadyAwarded,
    xpAwarded,
    state: snapshot,
  });
});

// POST vocabulary flashcard review (server-computed SRS + mission + capped idempotent XP)
app.post('/api/learning/vocab-review', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;

  const vocabSlug = sanitizeText(req.body?.vocabId, 80);
  const rating = req.body?.rating === 'again' || req.body?.rating === 'hard' || req.body?.rating === 'easy' ? req.body.rating : 'good';
  const responseMs = Math.max(0, Math.min(120_000, Math.round(Number(req.body?.responseMs) || 0)));
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, `rev:${vocabSlug}`);

  if (!vocabSlug) {
    sendError(res, 400, 'INVALID_VOCAB', 'vocabId is required.', 'Kelime kimliği gereklidir.');
    return;
  }

  const { data: vocabRow } = await adminClient
    .from('vocabulary')
    .select('id, slug')
    .eq('slug', vocabSlug)
    .maybeSingle();

  const isPreA1Editorial = !vocabRow?.id && /^v_kids_[a-z0-9_]+$/.test(vocabSlug);
  if (!vocabRow?.id && !isPreA1Editorial) {
    res.json({ ok: true, persisted: false, reason: 'CURRICULUM_NOT_SEEDED' });
    return;
  }

  if (isPreA1Editorial) {
    const { data: appliedReview, error: applyError } = await adminClient.rpc('apply_pre_a1_vocab_review', {
      p_user_id: auth.userId,
      p_vocab_slug: vocabSlug,
      p_idempotency_key: idempotencyKey,
      p_rating: rating,
      p_response_ms: responseMs,
    });

    if (applyError || !appliedReview?.length) {
      console.error('[learning/vocab-review] atomic Pre-A1 review failed', {
        userId: auth.userId,
        vocabSlug,
        code: applyError?.code,
        message: applyError?.message,
      });
      sendError(res, 500, 'REVIEW_SAVE_FAILED', 'Unable to persist vocabulary review.', 'Kelime tekrar kaydı kaydedilemedi.');
      return;
    }

    const duplicate = Boolean(appliedReview[0].duplicate);
    const award = duplicate ? { xpAwarded: 0 } : await awardXpServerSide(adminClient, {
      userId: auth.userId,
      sourceType: 'vocab_review',
      sourceId: `${vocabSlug}:${getUtcDateStr()}`,
      xpAmount: 5,
      idempotencyKey,
      metadata: { vocabSlug, rating },
    });
    if (!duplicate) {
      await touchDailyStreakServerSide(adminClient, auth.userId);
      await incrementDailyMissionsServerSide(adminClient, auth.userId, {
        vocab: 1,
        xp: award.xpAwarded,
      });
      await logLearningActivity(adminClient, {
        userId: auth.userId,
        eventType: 'vocab_reviewed',
        entitySlug: vocabSlug,
        xpAwarded: award.xpAwarded,
        idempotencyKey: `act:${idempotencyKey}`,
      });
      await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);
    }
    const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
    res.json({ ok: true, persisted: true, duplicate, xpAwarded: award.xpAwarded, state: snapshot });
    return;
  }

  const { data: prev } = isPreA1Editorial
    ? await adminClient
        .from('pre_a1_review_schedule')
        .select('*')
        .eq('user_id', auth.userId)
        .eq('vocab_slug', vocabSlug)
        .maybeSingle()
    : await adminClient
        .from('review_schedule')
        .select('*')
        .eq('user_id', auth.userId)
        .eq('vocabulary_id', vocabRow!.id)
        .maybeSingle();

  // A queued request may be replayed when the client loses the first response.
  // For Pre-A1 records, the last applied key prevents counting that same event twice.
  if (isPreA1Editorial && prev?.last_idempotency_key === idempotencyKey) {
    const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
    res.json({ ok: true, persisted: true, duplicate: true, xpAwarded: 0, state: snapshot });
    return;
  }

  const ladder = [0, 1, 3, 7, 14, 30];
  const prevIdx = Math.max(0, ladder.indexOf(prev?.interval_days || 0));
  const nextInterval =
    rating === 'again'
      ? 0
      : rating === 'hard'
        ? ladder[Math.min(ladder.length - 1, Math.max(1, prevIdx))]
        : rating === 'easy'
          ? ladder[Math.min(ladder.length - 1, prevIdx + 2)]
          : ladder[Math.min(ladder.length - 1, prevIdx + 1)];
  const easeDelta = rating === 'again' ? -0.2 : rating === 'hard' ? -0.05 : rating === 'easy' ? 0.15 : 0.05;
  const nextEase = Number(Math.max(1.3, Math.min(3.0, (Number(prev?.ease_factor) || 2.5) + easeDelta)).toFixed(2));
  const isOk = rating !== 'again';
  const exposures = (prev?.exposure_count || 0) + 1;
  const correctCount = (prev?.correct_count || 0) + (isOk ? 1 : 0);
  const incorrectCount = (prev?.incorrect_count || 0) + (isOk ? 0 : 1);
  const avgMs = prev?.avg_response_ms ? Math.round((prev.avg_response_ms + responseMs) / 2) : responseMs;
  const retention = Math.round((correctCount / exposures) * 100);

  const reviewPayload = {
    user_id: auth.userId,
    interval_days: nextInterval,
    ease_factor: nextEase,
    exposure_count: exposures,
    correct_count: correctCount,
    incorrect_count: incorrectCount,
    avg_response_ms: avgMs,
    retention_score: retention,
    last_reviewed_at: new Date().toISOString(),
    next_review_at: new Date(Date.now() + nextInterval * 86_400_000).toISOString(),
    ...(isPreA1Editorial ? { last_idempotency_key: idempotencyKey } : {}),
  };
  const reviewSave = isPreA1Editorial
    ? await adminClient.from('pre_a1_review_schedule').upsert(
        { ...reviewPayload, vocab_slug: vocabSlug },
        { onConflict: 'user_id,vocab_slug' }
      )
    : await adminClient.from('review_schedule').upsert(
        { ...reviewPayload, vocabulary_id: vocabRow!.id },
        { onConflict: 'user_id,vocabulary_id' }
      );

  if (reviewSave.error) {
    console.error('[learning/vocab-review] review schedule upsert failed', {
      userId: auth.userId,
      vocabSlug,
      code: reviewSave.error.code,
      message: reviewSave.error.message,
    });
    sendError(res, 500, 'REVIEW_SAVE_FAILED', 'Unable to persist vocabulary review.', 'Kelime tekrar kaydı kaydedilemedi.');
    return;
  }

  // Award small idempotent XP (5 XP) and update streak + vocab mission
  const award = await awardXpServerSide(adminClient, {
    userId: auth.userId,
    sourceType: 'vocab_review',
    sourceId: `${vocabSlug}:${getUtcDateStr()}`,
    xpAmount: 5,
    idempotencyKey,
    metadata: { vocabSlug, rating },
  });
  await touchDailyStreakServerSide(adminClient, auth.userId);
  await incrementDailyMissionsServerSide(adminClient, auth.userId, {
    vocab: 1,
    xp: award.xpAwarded,
  });
  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: 'vocab_reviewed',
    entitySlug: vocabSlug,
    xpAwarded: award.xpAwarded,
    idempotencyKey: `act:${idempotencyKey}`,
  });
  await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);

  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({ ok: true, persisted: true, xpAwarded: award.xpAwarded, state: snapshot });
});

// POST speaking turn completion (server XP + speaking mission + achievement)
app.post('/api/learning/speaking-turn', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  const idempotencyKey = sanitizeIdempotencyKey(req.body?.idempotencyKey, 'speak');
  const scenarioSlug = sanitizeText(req.body?.scenarioId, 80) || 'free_talk';

  const award = await awardXpServerSide(adminClient, {
    userId: auth.userId,
    sourceType: 'speaking_turn',
    sourceId: `${scenarioSlug}:${idempotencyKey}`,
    xpAmount: 10,
    idempotencyKey,
    metadata: { scenarioSlug },
  });
  await touchDailyStreakServerSide(adminClient, auth.userId);
  await incrementDailyMissionsServerSide(adminClient, auth.userId, {
    speaking: 1,
    xp: award.xpAwarded,
  });
  await logLearningActivity(adminClient, {
    userId: auth.userId,
    eventType: 'speaking_completed',
    entitySlug: scenarioSlug,
    xpAwarded: award.xpAwarded,
    idempotencyKey: `act:${idempotencyKey}`,
  });
  await evaluateAndAwardAchievementsServerSide(adminClient, auth.userId);

  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({ ok: true, persisted: true, xpAwarded: award.xpAwarded, state: snapshot });
});

// =========================================================================
// ADMIN, RBAC, SUPER ADMIN BOOTSTRAP & PARENT PORTAL APIs
// =========================================================================

// Public safe status probe for /admin setup screen (never leaks user data or secrets)
app.get('/api/admin/status', async (_req, res) => {
  if (!SUPABASE_CONFIGURED || !supabaseAdmin) {
    res.json({
      supabaseConfigured: SUPABASE_CONFIGURED,
      serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
      hasActiveSuperAdmin: false,
      initialSuperAdminEmail: '',
      initialSuperAdminConfigured: Boolean(INITIAL_SUPER_ADMIN_EMAIL),
      bootstrapAllowed: false,
      connectionOk: false,
      error: !SUPABASE_CONFIGURED
        ? 'VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY eksik'
        : 'SUPABASE_SERVICE_ROLE_KEY eksik',
    });
    return;
  }
  try {
    const { count, error } = await supabaseAdmin
      .from('users')
      .select('id', { count: 'exact', head: true })
      .eq('role', 'admin')
      .eq('account_status', 'active');
    if (error) {
      console.error('[/api/admin/status] db error:', error.message);
      res.json({
        supabaseConfigured: true,
        serviceRoleConfigured: true,
        hasActiveSuperAdmin: false,
        initialSuperAdminEmail: '',
        initialSuperAdminConfigured: Boolean(INITIAL_SUPER_ADMIN_EMAIL),
        bootstrapAllowed: false,
        connectionOk: false,
        error: IS_PROD ? 'Veritabanı bağlantı kontrolü başarısız oldu.' : error.message,
      });
      return;
    }
    const adminCount = count || 0;
    res.json({
      supabaseConfigured: true,
      serviceRoleConfigured: true,
      hasActiveSuperAdmin: adminCount > 0,
      initialSuperAdminEmail: '',
      initialSuperAdminConfigured: Boolean(INITIAL_SUPER_ADMIN_EMAIL),
      bootstrapAllowed: adminCount === 0,
      connectionOk: true,
    });
  } catch (err) {
    console.error('[/api/admin/status] unexpected error:', err instanceof Error ? err.message : 'unknown');
    res.json({
      supabaseConfigured: true,
      serviceRoleConfigured: true,
      hasActiveSuperAdmin: false,
      initialSuperAdminEmail: '',
      initialSuperAdminConfigured: Boolean(INITIAL_SUPER_ADMIN_EMAIL),
      bootstrapAllowed: false,
      connectionOk: false,
      error: IS_PROD
        ? 'Veritabanı bağlantı kontrolü başarısız oldu.'
        : err instanceof Error
          ? err.message
          : 'Supabase connection error',
    });
  }
});

// Live Supabase connection & required table probe (never leaks keys)
app.post('/api/admin/test-connection', requireAuth, requireRole(['admin']), async (_req, res) => {
  const missingKeys: string[] = [];
  if (!SUPABASE_URL) missingKeys.push('VITE_SUPABASE_URL / SUPABASE_URL');
  if (!SUPABASE_ANON_KEY) missingKeys.push('VITE_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY');
  if (!SUPABASE_SERVICE_ROLE_KEY) missingKeys.push('SUPABASE_SERVICE_ROLE_KEY');

  const probeUrl = SUPABASE_URL || `https://${SUPABASE_PROJECT_ID}.supabase.co`;
  let reachable = false;
  let httpStatus = 0;

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const headers: Record<string, string> = SUPABASE_ANON_KEY ? { apikey: SUPABASE_ANON_KEY } : {};
    const healthRes = await fetch(`${probeUrl}/auth/v1/health`, { headers, signal: controller.signal });
    clearTimeout(timer);
    httpStatus = healthRes.status;
    // 200 (with apikey) or 401 (host reachable, apikey required) both confirm TLS reachability
    reachable = healthRes.status > 0;
  } catch {
    reachable = false;
  }

  const tablesChecked: Record<string, boolean> = {};
  const migration006TablesChecked: Record<string, boolean> = {};
  if (supabaseAdmin) {
    const coreTables = [
      'users',
      'user_profiles',
      'courses',
      'units',
      'lessons',
      'exercises',
      'vocabulary',
      'admin_audit_logs',
      'parent_child_links',
    ];
    const m006Tables: Array<[string, string]> = [
      ['billing_events', 'id'],
      ['tts_audio_cache', 'cache_key'],
      ['referral_codes', 'user_id'],
      ['referral_redemptions', 'id'],
      ['classrooms', 'id'],
      ['classroom_members', 'id'],
      ['classroom_assignments', 'id'],
      ['product_events', 'id'],
    ];
    await Promise.all([
      ...coreTables.map(async (tbl) => {
        const { error, status } = await supabaseAdmin.from(tbl).select('id').limit(1);
        tablesChecked[tbl] = !error && status >= 200 && status < 300;
      }),
      ...m006Tables.map(async ([tbl, col]) => {
        const { error, status } = await supabaseAdmin.from(tbl).select(col).limit(1);
        migration006TablesChecked[tbl] = !error && status >= 200 && status < 300;
      }),
    ]);
  }

  const allTablesOk =
    Object.keys(tablesChecked).length > 0 && Object.values(tablesChecked).every(Boolean);

  res.json({
    ok: reachable && missingKeys.length === 0 && allTablesOk,
    reachable,
    httpStatus,
    supabaseConfigured: SUPABASE_CONFIGURED,
    serviceRoleConfigured: SERVICE_ROLE_CONFIGURED,
    tablesChecked: Object.keys(tablesChecked).length > 0 ? tablesChecked : undefined,
    migration006TablesChecked:
      Object.keys(migration006TablesChecked).length > 0 ? migration006TablesChecked : undefined,
    missingKeys,
    messageTr:
      missingKeys.length > 0
        ? `Supabase sunucusu erişilebilir (HTTP ${httpStatus || '—'}), ancak ortam anahtarları eksik: ${missingKeys.join(', ')}.`
        : allTablesOk
          ? 'Supabase Auth, Service Role ve tüm çekirdek tablolar doğrulandı.'
          : 'Supabase erişildi ancak bazı tablolar/migrationlar eksik görünüyor (001, 002, 003 migration dosyalarını çalıştırın).',
    messageEn:
      missingKeys.length > 0
        ? `Supabase host reachable (HTTP ${httpStatus || '—'}), missing keys: ${missingKeys.join(', ')}.`
        : allTablesOk
          ? 'Supabase Auth, Service Role, and core tables verified.'
          : 'Supabase connected, but some tables/migrations are missing (apply 001, 002, 003).',
  });
});

// One-time secure Initial Super Admin bootstrap (locked permanently after first active admin)
app.post('/api/admin/bootstrap', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  if (auth.authMode !== 'supabase') {
    sendError(res, 403, 'SUPABASE_AUTH_REQUIRED', 'Verified Supabase Auth is required.', 'Doğrulanmış Supabase oturumu gereklidir.');
    return;
  }
  if (auth.email.toLowerCase() !== INITIAL_SUPER_ADMIN_EMAIL) {
    sendError(
      res,
      403,
      'NOT_INITIAL_ADMIN_EMAIL',
      'Only the configured initial super admin email can perform first-run setup.',
      'İlk kurulum işlemini yalnızca tanımlı ilk Süper Admin e-posta adresi gerçekleştirebilir.'
    );
    return;
  }
  if (!auth.emailVerified) {
    sendError(
      res,
      403,
      'EMAIL_VERIFICATION_REQUIRED',
      'Verify your email address before claiming the initial super admin role.',
      'İlk Süper Admin yetkisini almadan önce lütfen e-posta adresinizi doğrulayın.'
    );
    return;
  }

  // If ADMIN_BOOTSTRAP_SECRET is configured on the server, require constant-time match.
  if (ADMIN_BOOTSTRAP_SECRET) {
    const provided = sanitizeText(req.body?.bootstrapSecret, 200);
    const a = Buffer.from(provided);
    const b = Buffer.from(ADMIN_BOOTSTRAP_SECRET);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
      sendError(
        res,
        403,
        'INVALID_BOOTSTRAP_SECRET',
        'Invalid bootstrap secret.',
        'İlk kurulum güvenlik kodu hatalı.'
      );
      return;
    }
  }

  // Check if any active super admin already exists.
  const { count, error: countErr } = await adminClient
    .from('users')
    .select('id', { count: 'exact', head: true })
    .eq('role', 'admin')
    .eq('account_status', 'active');
  if (countErr) {
    sendError(res, 500, 'DB_ERROR', countErr.message, 'Veritabanı kontrol hatası.');
    return;
  }
  if ((count || 0) > 0) {
    sendError(
      res,
      409,
      'ALREADY_BOOTSTRAPPED',
      'An active super admin already exists. Bootstrap is permanently locked.',
      'Etkin bir Süper Admin zaten mevcut. İlk kurulum kalıcı olarak kilitlenmiştir.'
    );
    return;
  }

  // Use the PostgreSQL SECURITY DEFINER RPC when migration 002 is applied; fallback safe update otherwise.
  const rpcRes = await adminClient.rpc('bootstrap_initial_super_admin', {
    target_email: INITIAL_SUPER_ADMIN_EMAIL,
  });

  if (!rpcRes.error && rpcRes.data && (rpcRes.data as { ok?: boolean }).ok) {
    res.json({
      ok: true,
      userId: auth.userId,
      email: auth.email,
      role: 'admin',
    });
    return;
  }

  const { error: upsertErr } = await adminClient
    .from('users')
    .upsert(
      { id: auth.userId, email: auth.email, role: 'admin', account_status: 'active' },
      { onConflict: 'id' }
    );
  if (upsertErr) {
    sendError(res, 500, 'BOOTSTRAP_FAILED', upsertErr.message, 'İlk Süper Admin ataması başarısız oldu.');
    return;
  }

  await writeAdminAuditLog({
    actorUserId: auth.userId,
    actorEmail: auth.email,
    action: 'bootstrap.initial_super_admin',
    targetType: 'user',
    targetId: auth.userId,
    details: { method: 'server_bootstrap_route' },
    req,
  });

  res.json({ ok: true, userId: auth.userId, email: auth.email, role: 'admin' });
});

// Admin Overview Dashboard KPIs (admin & content_editor) — Real DB Learning Metrics
app.get(
  '/api/admin/overview',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (_req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;

    const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);

    const [
      usersAll,
      learners,
      parents,
      editors,
      admins,
      courses,
      units,
      lessons,
      exercises,
      speakingSessions,
      auditLogs,
      recentLogs,
      completedLessonsAll,
      activeStreaksRes,
      profilesXpRes,
      recentLearningRes,
    ] = await Promise.all([
      adminClient.from('users').select('id', { count: 'exact', head: true }),
      adminClient.from('users').select('id', { count: 'exact', head: true }).eq('role', 'learner'),
      adminClient.from('users').select('id', { count: 'exact', head: true }).eq('role', 'parent'),
      adminClient.from('users').select('id', { count: 'exact', head: true }).eq('role', 'content_editor'),
      adminClient.from('users').select('id', { count: 'exact', head: true }).eq('role', 'admin'),
      adminClient.from('courses').select('id', { count: 'exact', head: true }),
      adminClient.from('units').select('id', { count: 'exact', head: true }),
      adminClient.from('lessons').select('id', { count: 'exact', head: true }),
      adminClient.from('exercises').select('id', { count: 'exact', head: true }),
      adminClient.from('speaking_sessions').select('id', { count: 'exact', head: true }),
      adminClient.from('admin_audit_logs').select('id', { count: 'exact', head: true }),
      adminClient
        .from('admin_audit_logs')
        .select('id, actor_user_id, actor_email, action, target_type, target_id, details, created_at')
        .order('created_at', { ascending: false })
        .limit(12),
      adminClient
        .from('user_progress')
        .select('id', { count: 'exact', head: true })
        .eq('status', 'completed'),
      adminClient
        .from('daily_streaks')
        .select('user_id', { count: 'exact', head: true })
        .gte('last_active_date', sevenDaysAgo),
      adminClient.from('user_profiles').select('user_id, total_xp, current_cefr_level, display_name'),
      adminClient
        .from('learning_activity_logs')
        .select('id, user_id, event_type, entity_slug, xp_awarded, score, created_at')
        .order('created_at', { ascending: false })
        .limit(15),
    ]);

    const totalStudentXp = (profilesXpRes.data || []).reduce((acc, p) => acc + (p.total_xp || 0), 0);

    // Build per-learner progress summary (real DB values)
    const { data: learnerUsers } = await adminClient
      .from('users')
      .select('id, email')
      .eq('role', 'learner')
      .limit(100);
    const learnerIds = (learnerUsers || []).map((u) => u.id);
    let learnerProgressReport: Array<{
      userId: string;
      email: string;
      displayName: string;
      cefrLevel: string;
      totalXp: number;
      completedLessons: number;
      currentStreak: number;
      lastActiveDate: string | null;
    }> = [];
    if (learnerIds.length > 0) {
      const [lProgRes, lStreakRes] = await Promise.all([
        adminClient
          .from('user_progress')
          .select('user_id')
          .eq('status', 'completed')
          .in('user_id', learnerIds),
        adminClient
          .from('daily_streaks')
          .select('user_id, current_streak, last_active_date')
          .in('user_id', learnerIds),
      ]);
      const compCount = new Map<string, number>();
      for (const r of lProgRes.data || []) {
        compCount.set(r.user_id as string, (compCount.get(r.user_id as string) || 0) + 1);
      }
      const pMap = new Map((profilesXpRes.data || []).map((p) => [p.user_id as string, p]));
      const sMap = new Map((lStreakRes.data || []).map((s) => [s.user_id as string, s]));
      learnerProgressReport = (learnerUsers || []).map((u) => {
        const prof = pMap.get(u.id as string);
        const st = sMap.get(u.id as string);
        return {
          userId: u.id as string,
          email: u.email as string,
          displayName: (prof?.display_name as string) || (u.email as string).split('@')[0],
          cefrLevel: (prof?.current_cefr_level as string) || 'A1',
          totalXp: Number(prof?.total_xp) || 0,
          completedLessons: compCount.get(u.id as string) || 0,
          currentStreak: Number(st?.current_streak) || 0,
          lastActiveDate: (st?.last_active_date as string) || null,
        };
      });
    }

    res.json({
      counts: {
        users: usersAll.count || 0,
        learners: learners.count || 0,
        activeLearners: activeStreaksRes.count || 0,
        parents: parents.count || 0,
        contentEditors: editors.count || 0,
        admins: admins.count || 0,
        courses: courses.count || 0,
        units: units.count || 0,
        lessons: lessons.count || 0,
        exercises: exercises.count || 0,
        completedLessons: completedLessonsAll.count || 0,
        totalStudentXp,
        speakingSessions: speakingSessions.count || 0,
        auditLogs: auditLogs.count || 0,
      },
      learnerProgressReport,
      recentLearningActivities: recentLearningRes.error ? [] : recentLearningRes.data || [],
      recentLogs: recentLogs.data || [],
    });
  }
);

// Helper to fetch joined user records
async function loadAdminUsers(adminClient: SupabaseClient, search?: string) {
  let query = adminClient
    .from('users')
    .select('id, email, role, account_status, created_at')
    .order('created_at', { ascending: false })
    .limit(200);
  if (search) {
    const safe = search.replace(/[^a-zA-Z0-9@._-]/g, '');
    if (safe) query = query.ilike('email', `%${safe}%`);
  }
  const { data: users, error } = await query;
  if (error || !users) return { error: error?.message || 'Could not load users', users: [] };

  const ids = users.map((u) => u.id);
  if (ids.length === 0) return { users: [] };

  const [profiles, streaks, parentals, subs] = await Promise.all([
    adminClient
      .from('user_profiles')
      .select('user_id, display_name, age_group, current_cefr_level, total_xp, onboarding_completed, last_synced_at')
      .in('user_id', ids),
    adminClient.from('daily_streaks').select('user_id, current_streak, longest_streak').in('user_id', ids),
    adminClient
      .from('parental_controls')
      .select('user_id, parent_email, consent_verified, daily_screen_limit_minutes')
      .in('user_id', ids),
    adminClient.from('subscriptions').select('user_id, tier, status').in('user_id', ids),
  ]);

  const pMap = new Map((profiles.data || []).map((r) => [r.user_id, r]));
  const sMap = new Map((streaks.data || []).map((r) => [r.user_id, r]));
  const pcMap = new Map((parentals.data || []).map((r) => [r.user_id, r]));
  const subMap = new Map((subs.data || []).map((r) => [r.user_id, r]));

  return {
    users: users.map((u) => ({
      ...u,
      profile: pMap.get(u.id) || null,
      streak: sMap.get(u.id) || null,
      parental: pcMap.get(u.id) || null,
      subscription: subMap.get(u.id) || null,
    })),
  };
}

// Users directory (Super Admin only)
app.get('/api/admin/users', requireAuth, requireRole(['admin']), async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const q = sanitizeText(req.query?.q, 80);
  const result = await loadAdminUsers(adminClient, q);
  if (result.error) {
    sendError(res, 500, 'DB_ERROR', result.error, 'Kullanıcılar yüklenemedi.');
    return;
  }
  res.json({ users: result.users });
});

// Change user role (Super Admin only; prevents self-demotion & last-admin removal)
app.patch(
  '/api/admin/users/:id/role',
  requireAuth,
  requireRole(['admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const targetId = sanitizeText(req.params.id, 64);
    const nextRole = sanitizeText(req.body?.role, 32) as UserRole;

    if (!isUuid(targetId)) {
      sendError(res, 400, 'INVALID_USER_ID', 'Invalid user ID.', 'Geçersiz kullanıcı kimliği.');
      return;
    }
    if (!['learner', 'parent', 'content_editor', 'admin'].includes(nextRole)) {
      sendError(res, 400, 'INVALID_ROLE', 'Invalid role specified.', 'Geçersiz rol seçildi.');
      return;
    }
    if (targetId === auth.userId && nextRole !== 'admin') {
      sendError(
        res,
        400,
        'CANNOT_DEMOTE_SELF',
        'Super admins cannot remove their own admin role.',
        'Süper Admin kendi admin yetkisini kaldıramaz.'
      );
      return;
    }

    const { data: existing } = await adminClient
      .from('users')
      .select('id, email, role, account_status')
      .eq('id', targetId)
      .maybeSingle();
    if (!existing) {
      sendError(res, 404, 'USER_NOT_FOUND', 'User not found.', 'Kullanıcı bulunamadı.');
      return;
    }

    if (existing.role === 'admin' && nextRole !== 'admin') {
      const { count } = await adminClient
        .from('users')
        .select('id', { count: 'exact', head: true })
        .eq('role', 'admin')
        .eq('account_status', 'active');
      if ((count || 0) <= 1) {
        sendError(
          res,
          400,
          'LAST_SUPER_ADMIN',
          'Cannot demote the last active super admin.',
          'Sistemdeki son aktif Süper Admin rolü kaldırılamaz.'
        );
        return;
      }
    }

    const { data: updated, error } = await adminClient
      .from('users')
      .update({ role: nextRole })
      .eq('id', targetId)
      .select('id, email, role, account_status, created_at')
      .single();
    if (error) {
      sendError(res, 500, 'UPDATE_FAILED', error.message, 'Rol güncellenemedi.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'user.role_updated',
      targetType: 'user',
      targetId,
      details: { previousRole: existing.role, nextRole, targetEmail: existing.email },
      req,
    });

    res.json({ ok: true, user: updated });
  }
);

// Update user account status (Super Admin only)
app.patch(
  '/api/admin/users/:id/status',
  requireAuth,
  requireRole(['admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const targetId = sanitizeText(req.params.id, 64);
    const nextStatus = sanitizeText(req.body?.accountStatus, 32);

    if (!isUuid(targetId)) {
      sendError(res, 400, 'INVALID_USER_ID', 'Invalid user ID.', 'Geçersiz kullanıcı kimliği.');
      return;
    }
    if (!['active', 'pending_consent', 'suspended'].includes(nextStatus)) {
      sendError(res, 400, 'INVALID_STATUS', 'Invalid account status.', 'Geçersiz hesap durumu.');
      return;
    }
    if (targetId === auth.userId && nextStatus !== 'active') {
      sendError(
        res,
        400,
        'CANNOT_SUSPEND_SELF',
        'Super admins cannot suspend their own account.',
        'Süper Admin kendi hesabını askıya alamaz.'
      );
      return;
    }

    const { data: updated, error } = await adminClient
      .from('users')
      .update({ account_status: nextStatus })
      .eq('id', targetId)
      .select('id, email, role, account_status, created_at')
      .single();
    if (error) {
      sendError(res, 500, 'UPDATE_FAILED', error.message, 'Hesap durumu güncellenemedi.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'user.status_updated',
      targetType: 'user',
      targetId,
      details: { nextStatus },
      req,
    });

    res.json({ ok: true, user: updated });
  }
);

// Parents & linked children management (Super Admin only)
app.get('/api/admin/parents', requireAuth, requireRole(['admin']), async (_req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const [linksRes, allUsers] = await Promise.all([
    adminClient.from('parent_child_links').select('*').order('created_at', { ascending: false }),
    loadAdminUsers(adminClient),
  ]);
  const migration002Missing = linksRes.error?.code === 'PGRST205';
  const parents = allUsers.users.filter((u) => u.role === 'parent' || u.role === 'admin');
  const children = allUsers.users.filter((u) => u.role === 'learner');
  res.json({
    links: migration002Missing ? [] : linksRes.data || [],
    parents,
    children,
    migration002Missing,
  });
});

app.post(
  '/api/admin/parents/link',
  requireAuth,
  requireRole(['admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const parentUserId = sanitizeText(req.body?.parentUserId, 64);
    const childUserId = sanitizeText(req.body?.childUserId, 64);
    const relationship = req.body?.relationship === 'guardian' ? 'guardian' : 'parent';

    if (!isUuid(parentUserId) || !isUuid(childUserId) || parentUserId === childUserId) {
      sendError(res, 400, 'INVALID_LINK', 'Select two different valid users.', 'İki farklı geçerli kullanıcı seçin.');
      return;
    }

    const { data: link, error } = await adminClient
      .from('parent_child_links')
      .upsert(
        {
          parent_user_id: parentUserId,
          child_user_id: childUserId,
          relationship,
          status: 'active',
          verified_at: new Date().toISOString(),
        },
        { onConflict: 'parent_user_id,child_user_id' }
      )
      .select('*')
      .single();
    if (error) {
      sendError(res, 500, 'LINK_FAILED', error.message, 'Veli-öğrenci bağlantısı oluşturulamadı.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'parent.child_linked',
      targetType: 'parent_child_link',
      targetId: link.id,
      details: { parentUserId, childUserId, relationship },
      req,
    });

    res.json({ ok: true, link });
  }
);

app.patch(
  '/api/admin/parents/:childId/consent',
  requireAuth,
  requireRole(['admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const childId = sanitizeText(req.params.childId, 64);
    if (!isUuid(childId)) {
      sendError(res, 400, 'INVALID_USER_ID', 'Invalid student ID.', 'Geçersiz öğrenci kimliği.');
      return;
    }
    const consentVerified = Boolean(req.body?.consentVerified);
    const { error } = await adminClient
      .from('parental_controls')
      .upsert(
        {
          user_id: childId,
          consent_verified: consentVerified,
          consent_verified_at: consentVerified ? new Date().toISOString() : null,
        },
        { onConflict: 'user_id' }
      );
    if (error) {
      sendError(res, 500, 'UPDATE_FAILED', error.message, 'Veli onayı güncellenemedi.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'parental.consent_verified',
      targetType: 'user',
      targetId: childId,
      details: { consentVerified },
      req,
    });

    res.json({ ok: true });
  }
);

// Parent role endpoint: read ONLY linked active children
app.get(
  '/api/parent/children',
  requireAuth,
  requireRole(['parent', 'admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const { data: links } = await adminClient
      .from('parent_child_links')
      .select('child_user_id')
      .eq('parent_user_id', auth.userId)
      .eq('status', 'active');
    const childIds = (links || []).map((l) => l.child_user_id as string);
    if (childIds.length === 0) {
      res.json({ children: [] });
      return;
    }
    const all = await loadAdminUsers(adminClient);
    res.json({ children: all.users.filter((u) => childIds.includes(u.id)) });
  }
);

// Curriculum Management (admin & content_editor)
app.get(
  '/api/admin/curriculum',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (_req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;

    const [languages, levels, courses, units, lessons, exercises, vocab] = await Promise.all([
      adminClient.from('languages').select('*').order('sort_order'),
      adminClient.from('language_levels').select('*').order('sort_order'),
      adminClient.from('courses').select('id, slug, title_en, title_tr, is_published, language_level_id').order('created_at'),
      adminClient
        .from('units')
        .select('id, course_id, slug, unit_number, title_en, title_tr, objective_en, objective_tr, is_published')
        .order('unit_number'),
      adminClient
        .from('lessons')
        .select('id, unit_id, slug, lesson_number, lesson_type, title_en, title_tr, xp_reward, estimated_minutes, is_published')
        .order('lesson_number'),
      adminClient
        .from('exercises')
        .select('id, lesson_id, exercise_order, exercise_type, prompt_en, prompt_tr, answer_key, difficulty')
        .order('exercise_order')
        .limit(300),
      adminClient.from('vocabulary').select('id', { count: 'exact', head: true }),
    ]);

    res.json({
      languages: languages.data || [],
      levels: levels.data || [],
      courses: courses.data || [],
      units: units.data || [],
      lessons: lessons.data || [],
      exercises: exercises.data || [],
      vocabularyCount: vocab.count || 0,
    });
  }
);

app.post(
  '/api/admin/units',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const courseId = sanitizeText(req.body?.course_id, 64);
    const slug = sanitizeText(req.body?.slug, 80).replace(/[^a-zA-Z0-9_-]/g, '');
    const unitNumber = Math.max(1, Math.min(200, Number(req.body?.unit_number) || 1));
    const titleEn = sanitizeText(req.body?.title_en, 160);
    const titleTr = sanitizeText(req.body?.title_tr, 160);
    const objectiveEn = sanitizeText(req.body?.objective_en, 300) || titleEn;
    const objectiveTr = sanitizeText(req.body?.objective_tr, 300) || titleTr;
    const isPublished = Boolean(req.body?.is_published);

    if (!isUuid(courseId) || !titleEn || !titleTr) {
      sendError(res, 400, 'INVALID_UNIT', 'Course, English title, and Turkish title are required.', 'Kurs, İngilizce ve Türkçe başlık zorunludur.');
      return;
    }

    const { data, error } = await adminClient
      .from('units')
      .insert({
        course_id: courseId,
        slug: slug || null,
        unit_number: unitNumber,
        title_en: titleEn,
        title_tr: titleTr,
        objective_en: objectiveEn,
        objective_tr: objectiveTr,
        is_published: isPublished,
      })
      .select('id')
      .single();
    if (error) {
      sendError(res, 500, 'CREATE_FAILED', error.message, 'Ünite oluşturulamadı.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'unit.created',
      targetType: 'unit',
      targetId: data.id,
      details: { titleTr, unitNumber, isPublished },
      req,
    });

    res.json({ ok: true, id: data.id });
  }
);

app.post(
  '/api/admin/lessons',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const unitId = sanitizeText(req.body?.unit_id, 64);
    const slug = sanitizeText(req.body?.slug, 80).replace(/[^a-zA-Z0-9_-]/g, '');
    const lessonNumber = Math.max(1, Math.min(200, Number(req.body?.lesson_number) || 1));
    const allowedTypes = ['vocabulary', 'grammar', 'listening', 'reading', 'writing', 'speaking', 'mixed'];
    const lessonType = allowedTypes.includes(req.body?.lesson_type) ? req.body.lesson_type : 'mixed';
    const titleEn = sanitizeText(req.body?.title_en, 160);
    const titleTr = sanitizeText(req.body?.title_tr, 160);
    const xpReward = Math.max(5, Math.min(200, Number(req.body?.xp_reward) || 20));
    const estimatedMinutes = Math.max(1, Math.min(120, Number(req.body?.estimated_minutes) || 5));
    const isPublished = Boolean(req.body?.is_published);

    if (!isUuid(unitId) || !titleEn || !titleTr) {
      sendError(res, 400, 'INVALID_LESSON', 'Unit and titles are required.', 'Ünite ve başlıklar zorunludur.');
      return;
    }

    const { data, error } = await adminClient
      .from('lessons')
      .insert({
        unit_id: unitId,
        slug: slug || null,
        lesson_number: lessonNumber,
        lesson_type: lessonType,
        title_en: titleEn,
        title_tr: titleTr,
        xp_reward: xpReward,
        estimated_minutes: estimatedMinutes,
        is_published: isPublished,
      })
      .select('id')
      .single();
    if (error) {
      sendError(res, 500, 'CREATE_FAILED', error.message, 'Ders oluşturulamadı.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'lesson.created',
      targetType: 'lesson',
      targetId: data.id,
      details: { titleTr, lessonNumber, lessonType, isPublished },
      req,
    });

    res.json({ ok: true, id: data.id });
  }
);

app.delete(
  '/api/admin/lessons/:id',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const id = sanitizeText(req.params.id, 64);
    if (!isUuid(id)) {
      sendError(res, 400, 'INVALID_ID', 'Invalid lesson ID.', 'Geçersiz ders kimliği.');
      return;
    }
    const { error } = await adminClient.from('lessons').delete().eq('id', id);
    if (error) {
      sendError(res, 500, 'DELETE_FAILED', error.message, 'Ders silinemedi.');
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'lesson.deleted',
      targetType: 'lesson',
      targetId: id,
      req,
    });
    res.json({ ok: true });
  }
);

app.post(
  '/api/admin/exercises',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const lessonId = sanitizeText(req.body?.lesson_id, 64);
    const exerciseOrder = Math.max(1, Math.min(200, Number(req.body?.exercise_order) || 1));
    const allowedTypes = [
      'multiple_choice', 'word_matching', 'sentence_ordering', 'fill_blank',
      'listening', 'image_vocab', 'translation', 'spelling', 'pronunciation',
      'sentence_construction', 'reading', 'writing', 'speaking',
    ];
    const exerciseType = allowedTypes.includes(req.body?.exercise_type)
      ? req.body.exercise_type
      : 'multiple_choice';
    const promptEn = sanitizeText(req.body?.prompt_en, 500);
    const promptTr = sanitizeText(req.body?.prompt_tr, 500) || null;
    const answerKey = sanitizeText(req.body?.answer_key, 300) || null;
    const difficulty = Math.max(1, Math.min(5, Number(req.body?.difficulty) || 1));

    if (!isUuid(lessonId) || !promptEn) {
      sendError(res, 400, 'INVALID_EXERCISE', 'Lesson and prompt are required.', 'Ders ve soru metni zorunludur.');
      return;
    }

    const { data, error } = await adminClient
      .from('exercises')
      .insert({
        lesson_id: lessonId,
        exercise_order: exerciseOrder,
        exercise_type: exerciseType,
        prompt_en: promptEn,
        prompt_tr: promptTr,
        answer_key: answerKey,
        difficulty,
      })
      .select('id')
      .single();
    if (error) {
      sendError(res, 500, 'CREATE_FAILED', error.message, 'Soru oluşturulamadı.');
      return;
    }

    const options = Array.isArray(req.body?.options) ? req.body.options.slice(0, 8) : [];
    if (options.length > 0) {
      await adminClient.from('exercise_options').insert(
        options
          .filter((o: { label?: string }) => sanitizeText(o?.label, 200))
          .map((o: { label: string; is_correct?: boolean }, idx: number) => ({
            exercise_id: data.id,
            label: sanitizeText(o.label, 200),
            is_correct: Boolean(o.is_correct),
            sort_order: idx + 1,
          }))
      );
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'exercise.created',
      targetType: 'exercise',
      targetId: data.id,
      details: { lessonId, exerciseType },
      req,
    });

    res.json({ ok: true, id: data.id });
  }
);

app.delete(
  '/api/admin/exercises/:id',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const id = sanitizeText(req.params.id, 64);
    if (!isUuid(id)) {
      sendError(res, 400, 'INVALID_ID', 'Invalid exercise ID.', 'Geçersiz soru kimliği.');
      return;
    }
    const { error } = await adminClient.from('exercises').delete().eq('id', id);
    if (error) {
      sendError(res, 500, 'DELETE_FAILED', error.message, 'Soru silinemedi.');
      return;
    }
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'exercise.deleted',
      targetType: 'exercise',
      targetId: id,
      req,
    });
    res.json({ ok: true });
  }
);

// Atomic Publish/Unpublish workflow (admin & content_editor)
app.post(
  '/api/admin/publish',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const entity = sanitizeText(req.body?.entity, 24);
    const id = sanitizeText(req.body?.id, 64);
    const isPublished = Boolean(req.body?.isPublished);

    const tableMap: Record<string, string> = {
      course: 'courses',
      unit: 'units',
      lesson: 'lessons',
      vocabulary: 'vocabulary',
    };
    const table = tableMap[entity];
    if (!table || !isUuid(id)) {
      sendError(res, 400, 'INVALID_PUBLISH_REQUEST', 'Invalid entity or ID.', 'Geçersiz içerik veya kimlik.');
      return;
    }

    const { error } = await adminClient.from(table).update({ is_published: isPublished }).eq('id', id);
    if (error) {
      sendError(res, 500, 'PUBLISH_FAILED', error.message, 'Yayın durumu güncellenemedi.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: isPublished ? `${entity}.published` : `${entity}.unpublished`,
      targetType: entity,
      targetId: id,
      details: { isPublished },
      req,
    });

    res.json({ ok: true });
  }
);

// Immutable audit logs (Super Admin only)
app.get(
  '/api/admin/audit-logs',
  requireAuth,
  requireRole(['admin']),
  async (_req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const { data, error } = await adminClient
      .from('admin_audit_logs')
      .select('id, actor_user_id, actor_email, action, target_type, target_id, details, created_at')
      .order('created_at', { ascending: false })
      .limit(200);
    if (error) {
      if (error.code === 'PGRST205') {
        sendError(
          res,
          503,
          'MIGRATION_002_REQUIRED',
          'admin_audit_logs table is missing. Run supabase/migrations/002_rbac_admin_and_sync.sql in Supabase SQL Editor.',
          'admin_audit_logs tablosu henüz oluşturulmamış. Supabase SQL Editor üzerinde supabase/migrations/002_rbac_admin_and_sync.sql dosyasını çalıştırın.'
        );
        return;
      }
      sendError(res, 500, 'DB_ERROR', error.message, 'İşlem kayıtları yüklenemedi.');
      return;
    }
    res.json({ logs: data || [] });
  }
);

// Authenticated Super Admin setup verification (email confirmation, 002 tables, 003+004 live counts)
app.get(
  '/api/admin/verify-setup',
  requireAuth,
  requireRole(['admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;

    const [
      authUserRes,
      langsRes,
      levelsRes,
      coursesRes,
      unitsRes,
      lessonsRes,
      exercisesRes,
      vocabRes,
      achRes,
      missionsRes,
      auditCheck,
      linksCheck,
      xpEventsCheck,
      activityLogsCheck,
      billingEventsCheck,
      ttsCacheCheck,
      referralCodesCheck,
      referralRedemptionsCheck,
      classroomsCheck,
      classroomMembersCheck,
      classroomAssignmentsCheck,
      productEventsCheck,
    ] = await Promise.all([
      adminClient.auth.admin.getUserById(auth.userId),
      adminClient.from('languages').select('id', { count: 'exact', head: true }),
      adminClient.from('language_levels').select('id', { count: 'exact', head: true }),
      adminClient.from('courses').select('id', { count: 'exact', head: true }),
      adminClient.from('units').select('id', { count: 'exact', head: true }),
      adminClient.from('lessons').select('id', { count: 'exact', head: true }),
      adminClient.from('exercises').select('id', { count: 'exact', head: true }),
      adminClient.from('vocabulary').select('id', { count: 'exact', head: true }),
      adminClient.from('achievements').select('id', { count: 'exact', head: true }),
      adminClient.from('daily_missions').select('id', { count: 'exact', head: true }),
      adminClient.from('admin_audit_logs').select('id').limit(1),
      adminClient.from('parent_child_links').select('id').limit(1),
      adminClient.from('xp_events').select('id').limit(1),
      adminClient.from('learning_activity_logs').select('id').limit(1),
      adminClient.from('billing_events').select('id').limit(1),
      adminClient.from('tts_audio_cache').select('cache_key').limit(1),
      adminClient.from('referral_codes').select('user_id').limit(1),
      adminClient.from('referral_redemptions').select('id').limit(1),
      adminClient.from('classrooms').select('id').limit(1),
      adminClient.from('classroom_members').select('id').limit(1),
      adminClient.from('classroom_assignments').select('id').limit(1),
      adminClient.from('product_events').select('id').limit(1),
    ]);

    const [rpcCheck, xpRpcCheck] = await Promise.all([
      adminClient.rpc('bootstrap_initial_super_admin', {
        target_email: '__verify_only__',
      }),
      adminClient.rpc('award_xp_atomic', {
        p_user_id: '00000000-0000-0000-0000-000000000000',
        p_source_type: 'lesson_complete',
        p_source_id: '__verify_only__',
        p_xp_amount: 0,
        p_idempotency_key: '__verify_only__',
        p_metadata: {},
      }),
    ]);
    const bootstrapRpcReady = !rpcCheck.error || rpcCheck.error.code !== 'PGRST202';
    const xpRpcReady = !xpRpcCheck.error || xpRpcCheck.error.code !== 'PGRST202';

    const authUser = authUserRes.data?.user;
    res.json({
      adminEmail: auth.email,
      adminRole: auth.role,
      emailConfirmedAt: authUser?.email_confirmed_at || null,
      emailVerified: Boolean(authUser?.email_confirmed_at),
      migration002: {
        admin_audit_logs: !auditCheck.error && auditCheck.status >= 200 && auditCheck.status < 300,
        parent_child_links: !linksCheck.error && linksCheck.status >= 200 && linksCheck.status < 300,
        bootstrap_rpc: bootstrapRpcReady,
      },
      migration005: {
        xp_events: !xpEventsCheck.error && xpEventsCheck.status >= 200 && xpEventsCheck.status < 300,
        learning_activity_logs: !activityLogsCheck.error && activityLogsCheck.status >= 200 && activityLogsCheck.status < 300,
        award_xp_atomic_rpc: xpRpcReady,
      },
      migration006: {
        billing_events: !billingEventsCheck.error && billingEventsCheck.status >= 200 && billingEventsCheck.status < 300,
        tts_audio_cache: !ttsCacheCheck.error && ttsCacheCheck.status >= 200 && ttsCacheCheck.status < 300,
        referral_codes: !referralCodesCheck.error && referralCodesCheck.status >= 200 && referralCodesCheck.status < 300,
        referral_redemptions: !referralRedemptionsCheck.error && referralRedemptionsCheck.status >= 200 && referralRedemptionsCheck.status < 300,
        classrooms: !classroomsCheck.error && classroomsCheck.status >= 200 && classroomsCheck.status < 300,
        classroom_members: !classroomMembersCheck.error && classroomMembersCheck.status >= 200 && classroomMembersCheck.status < 300,
        classroom_assignments: !classroomAssignmentsCheck.error && classroomAssignmentsCheck.status >= 200 && classroomAssignmentsCheck.status < 300,
        product_events: !productEventsCheck.error && productEventsCheck.status >= 200 && productEventsCheck.status < 300,
      },
      catalogCounts: {
        languages: langsRes.count || 0,
        language_levels: levelsRes.count || 0,
        courses: coursesRes.count || 0,
        units: unitsRes.count || 0,
        lessons: lessonsRes.count || 0,
        exercises: exercisesRes.count || 0,
        vocabulary: vocabRes.count || 0,
        achievements: achRes.count || 0,
        daily_missions: missionsRes.count || 0,
      },
    });
  }
);

// Idempotent Super Admin-only seed mirroring 003_seed_curriculum_catalog.sql + 004_seed_full_curriculum_content.sql
// Never deletes existing records.
app.post(
  '/api/admin/seed-catalog',
  requireAuth,
  requireRole(['admin']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;

    try {
      // 1. Languages
      const { error: langErr } = await adminClient.from('languages').upsert(
        [
          { code: 'en', name_en: 'English', name_tr: 'İngilizce', release_status: 'live', sort_order: 1 },
          { code: 'de', name_en: 'German', name_tr: 'Almanca', release_status: 'planned', sort_order: 2 },
          { code: 'fr', name_en: 'French', name_tr: 'Fransızca', release_status: 'planned', sort_order: 3 },
          { code: 'es', name_en: 'Spanish', name_tr: 'İspanyolca', release_status: 'planned', sort_order: 4 },
          { code: 'it', name_en: 'Italian', name_tr: 'İtalyanca', release_status: 'planned', sort_order: 5 },
          { code: 'ru', name_en: 'Russian', name_tr: 'Rusça', release_status: 'planned', sort_order: 6 },
          { code: 'ar', name_en: 'Arabic', name_tr: 'Arapça', release_status: 'planned', sort_order: 7 },
          { code: 'tr', name_en: 'Turkish (for learners)', name_tr: 'Türkçe (Yabancılar için)', release_status: 'planned', sort_order: 8 },
        ],
        { onConflict: 'code', ignoreDuplicates: true }
      );
      if (langErr) throw langErr;

      const { data: enLang, error: enFetchErr } = await adminClient
        .from('languages')
        .select('id')
        .eq('code', 'en')
        .single();
      if (enFetchErr || !enLang) throw enFetchErr || new Error('English language row missing');

      // 2. CEFR Levels for English
      const { error: lvlErr } = await adminClient.from('language_levels').upsert(
        [
          { language_id: enLang.id, cefr_code: 'Pre-A1', title_en: 'Starter Foundations', title_tr: 'Başlangıç Temelleri', content_status: 'published', sort_order: 1 },
          { language_id: enLang.id, cefr_code: 'A1', title_en: 'Elementary English', title_tr: 'Temel İngilizce', content_status: 'published', sort_order: 2 },
          { language_id: enLang.id, cefr_code: 'A2', title_en: 'Pre-Intermediate', title_tr: 'Temel Üstü', content_status: 'in_progress', sort_order: 3 },
          { language_id: enLang.id, cefr_code: 'B1', title_en: 'Intermediate', title_tr: 'Bağımsız', content_status: 'planned', sort_order: 4 },
          { language_id: enLang.id, cefr_code: 'B2', title_en: 'Upper Intermediate', title_tr: 'İleri', content_status: 'planned', sort_order: 5 },
          { language_id: enLang.id, cefr_code: 'C1', title_en: 'Advanced', title_tr: 'Yetkin', content_status: 'planned', sort_order: 6 },
          { language_id: enLang.id, cefr_code: 'C2', title_en: 'Proficiency', title_tr: 'Ustalık', content_status: 'planned', sort_order: 7 },
        ],
        { onConflict: 'language_id,cefr_code', ignoreDuplicates: true }
      );
      if (lvlErr) throw lvlErr;

      const { data: lvlRows } = await adminClient
        .from('language_levels')
        .select('id, cefr_code')
        .eq('language_id', enLang.id)
        .in('cefr_code', ['Pre-A1', 'A1', 'A2']);
      const preA1Id = lvlRows?.find((l) => l.cefr_code === 'Pre-A1')?.id;
      const a1Id = lvlRows?.find((l) => l.cefr_code === 'A1')?.id;
      const a2Id = lvlRows?.find((l) => l.cefr_code === 'A2')?.id;

      // 3. Starter Courses (Pre-A1, A1, A2)
      const courseSeed = [
        preA1Id && {
          language_level_id: preA1Id,
          slug: 'english-pre-a1-core',
          title_en: 'English Pre-A1 Starter Track',
          title_tr: 'İngilizce Pre-A1 Başlangıç Programı',
          description_en: 'First sounds, greetings, and core everyday words.',
          description_tr: 'İlk sesler, selamlaşma ve temel günlük kelimeler.',
          is_published: true,
        },
        a1Id && {
          language_level_id: a1Id,
          slug: 'english-a1-core',
          title_en: 'English A1 Core Track',
          title_tr: 'İngilizce A1 Temel Program',
          description_en: 'Structured everyday English with listening, reading, writing, and AI speaking.',
          description_tr: 'Dinleme, okuma, yazma ve AI konuşma ile yapılandırılmış temel İngilizce.',
          is_published: true,
        },
        a2Id && {
          language_level_id: a2Id,
          slug: 'english-a2-preview',
          title_en: 'English A2 Growth Track',
          title_tr: 'İngilizce A2 Gelişim Programı',
          description_en: 'Everyday plans, experiences, shopping, and preferences.',
          description_tr: 'Günlük planlar, deneyimler, alışveriş ve tercihler.',
          is_published: true,
        },
      ].filter(Boolean);
      if (courseSeed.length > 0) {
        const { error: courseErr } = await adminClient
          .from('courses')
          .upsert(courseSeed, { onConflict: 'slug', ignoreDuplicates: true });
        if (courseErr) throw courseErr;
      }

      const { data: courseRows } = await adminClient
        .from('courses')
        .select('id, slug')
        .in('slug', ['english-pre-a1-core', 'english-a1-core', 'english-a2-preview']);
      const courseByCefr: Record<string, string | undefined> = {
        'Pre-A1': courseRows?.find((c) => c.slug === 'english-pre-a1-core')?.id,
        A1: courseRows?.find((c) => c.slug === 'english-a1-core')?.id,
        A2: courseRows?.find((c) => c.slug === 'english-a2-preview')?.id,
      };

      // 4. Units (matched via slug)
      const unitPayloads = CURRICULUM_UNITS.map((u) => {
        const courseId = courseByCefr[u.cefr] || courseByCefr.A1;
        if (!courseId) return null;
        return {
          course_id: courseId,
          slug: u.id,
          unit_number: u.unitNumber,
          title_en: u.titleEn,
          title_tr: u.titleTr,
          objective_en: u.objectiveEn,
          objective_tr: u.objectiveTr,
          is_published: true,
        };
      }).filter((x): x is NonNullable<typeof x> => Boolean(x));

      if (unitPayloads.length > 0) {
        const { error: unitErr } = await adminClient
          .from('units')
          .upsert(unitPayloads, { onConflict: 'slug', ignoreDuplicates: true });
        if (unitErr) throw unitErr;
      }

      const { data: unitRows } = await adminClient
        .from('units')
        .select('id, slug')
        .in('slug', CURRICULUM_UNITS.map((u) => u.id));
      const unitIdMap = new Map<string, string>(
        (unitRows || []).filter((r) => r.slug).map((r) => [r.slug as string, r.id as string])
      );

      // 5. Vocabulary (matched via slug)
      const vocabPayloads = VOCABULARY_BANK.map((v) => ({
        language_id: enLang.id,
        unit_id: unitIdMap.get(v.unitId) || null,
        slug: v.id,
        term: v.term,
        translation_tr: v.translationTr,
        phonetic: v.phonetic,
        part_of_speech: v.partOfSpeech,
        example_en: v.exampleEn,
        example_tr: v.exampleTr,
        difficulty: Math.max(1, Math.min(5, v.difficulty)),
        is_published: true,
      }));
      if (vocabPayloads.length > 0) {
        const { error: vocabErr } = await adminClient
          .from('vocabulary')
          .upsert(vocabPayloads, { onConflict: 'slug', ignoreDuplicates: true });
        if (vocabErr) throw vocabErr;
      }

      // 6. Lessons (matched via slug)
      const lessonPayloads = CURRICULUM_UNITS.flatMap((u) =>
        u.lessons
          .map((l) => {
            const unitUuid = unitIdMap.get(u.id);
            if (!unitUuid) return null;
            return {
              unit_id: unitUuid,
              slug: l.id,
              lesson_number: l.lessonNumber,
              lesson_type: l.lessonType,
              title_en: l.titleEn,
              title_tr: l.titleTr,
              xp_reward: l.xpReward,
              estimated_minutes: l.estimatedMinutes,
              is_published: true,
            };
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x))
      );

      if (lessonPayloads.length > 0) {
        const { error: lessonErr } = await adminClient
          .from('lessons')
          .upsert(lessonPayloads, { onConflict: 'slug', ignoreDuplicates: true });
        if (lessonErr) throw lessonErr;
      }

      const { data: lessonRows } = await adminClient
        .from('lessons')
        .select('id, slug')
        .in('slug', lessonPayloads.map((l) => l.slug));
      const lessonIdMap = new Map<string, string>(
        (lessonRows || []).filter((r) => r.slug).map((r) => [r.slug as string, r.id as string])
      );

      // 7. Exercises & options (idempotently skip lessons that already have exercises)
      const { data: existingExercises } = await adminClient
        .from('exercises')
        .select('lesson_id, exercise_order');
      const existingExSet = new Set(
        (existingExercises || []).map((e) => `${e.lesson_id}:${e.exercise_order}`)
      );

      let seededExercises = 0;
      let seededOptions = 0;
      for (const u of CURRICULUM_UNITS) {
        for (const l of u.lessons) {
          const lessonUuid = lessonIdMap.get(l.id);
          if (!lessonUuid) continue;
          for (let i = 0; i < l.exercises.length; i++) {
            const ex = l.exercises[i];
            const order = i + 1;
            if (existingExSet.has(`${lessonUuid}:${order}`)) continue;
            const { data: insertedEx, error: exErr } = await adminClient
              .from('exercises')
              .insert({
                lesson_id: lessonUuid,
                exercise_order: order,
                exercise_type: ex.type,
                prompt_en: ex.promptEn,
                prompt_tr: ex.promptTr || null,
                answer_key: ex.answerKey || null,
                explanation_en: ex.explanationEn || null,
                explanation_tr: ex.explanationTr || null,
                difficulty: Math.max(1, Math.min(5, ex.difficulty || 1)),
                assessment_criteria: {
                  ...(ex.assessmentCriteria ? { rubric: ex.assessmentCriteria } : {}),
                  ...(ex.displayText ? { displayText: ex.displayText } : {}),
                  ...(ex.audioText ? { audioText: ex.audioText } : {}),
                  ...(ex.readingPassage ? { readingPassage: ex.readingPassage } : {}),
                  ...(ex.wordsToOrder ? { wordsToOrder: ex.wordsToOrder } : {}),
                  ...(ex.pairs ? { pairs: ex.pairs } : {}),
                },
              })
              .select('id')
              .single();
            if (exErr) throw exErr;
            seededExercises++;

            if (insertedEx?.id && Array.isArray(ex.options) && ex.options.length > 0) {
              const opts = ex.options.map((label, idx) => ({
                exercise_id: insertedEx.id,
                label,
                is_correct: label.trim().toLowerCase() === (ex.answerKey || '').trim().toLowerCase(),
                sort_order: idx,
              }));
              const { error: optErr } = await adminClient.from('exercise_options').insert(opts);
              if (optErr) throw optErr;
              seededOptions += opts.length;
            }
          }
        }
      }

      // 8. Achievements
      const { error: achErr } = await adminClient.from('achievements').upsert(
        [
          { code: 'ach_first_lesson', title_en: 'First Step', title_tr: 'İlk Adım', description_en: 'Complete your first lesson.', description_tr: 'İlk dersini tamamla.', xp_bonus: 20 },
          { code: 'ach_unit_master', title_en: 'Steady Explorer', title_tr: 'Kararlı Kaşif', description_en: 'Complete 3 lessons.', description_tr: '3 ders tamamla.', xp_bonus: 50 },
          { code: 'ach_word_collector', title_en: 'Word Collector', title_tr: 'Kelime Avcısı', description_en: 'Review 10 flashcards.', description_tr: '10 kelime kartını tekrar et.', xp_bonus: 30 },
          { code: 'ach_first_speak', title_en: 'Voice Unlocked', title_tr: 'Sesin Duyulsun', description_en: 'Practice speaking with an AI teacher.', description_tr: 'AI öğretmen ile konuşma pratiği yap.', xp_bonus: 40 },
          { code: 'ach_streak_3', title_en: '3-Day Rhythm', title_tr: '3 Günlük Ritim', description_en: 'Maintain a 3-day learning streak.', description_tr: '3 günlük öğrenme serisi yakala.', xp_bonus: 50 },
          { code: 'ach_xp_250', title_en: 'Momentum Builder', title_tr: 'Hız Kazanan', description_en: 'Reach 250 total XP.', description_tr: 'Toplam 250 XP puana ulaş.', xp_bonus: 60 },
        ],
        { onConflict: 'code', ignoreDuplicates: true }
      );
      if (achErr) throw achErr;

      // 9. Daily Missions
      const { error: mErr } = await adminClient.from('daily_missions').upsert(
        [
          { code: 'm_lesson_1', title_en: 'Complete 1 lesson', title_tr: '1 dersi tamamla', target_value: 1, xp_reward: 20, mission_type: 'lesson' },
          { code: 'm_vocab_5', title_en: 'Review 5 vocabulary cards', title_tr: '5 kelime kartı tekrar et', target_value: 5, xp_reward: 15, mission_type: 'vocab' },
          { code: 'm_speak_2', title_en: 'Practice 2 speaking turns', title_tr: '2 konuşma pratiği yap', target_value: 2, xp_reward: 25, mission_type: 'speaking' },
          { code: 'm_xp_30', title_en: 'Earn 30 XP today', title_tr: 'Bugün 30 XP kazan', target_value: 30, xp_reward: 15, mission_type: 'xp' },
        ],
        { onConflict: 'code', ignoreDuplicates: true }
      );
      if (mErr) throw mErr;

      await writeAdminAuditLog({
        actorUserId: auth.userId,
        actorEmail: auth.email,
        action: 'catalog.seed_full_curriculum',
        targetType: 'catalog',
        targetId: '003_and_004_full_curriculum',
        details: {
          units: unitPayloads.length,
          lessons: lessonPayloads.length,
          vocabulary: vocabPayloads.length,
          seededExercises,
          seededOptions,
          idempotent: true,
        },
        req,
      });

      res.json({
        ok: true,
        messageTr: `Katalog ve tam müfredat yüklendi (${unitPayloads.length} ünite, ${lessonPayloads.length} ders, ${vocabPayloads.length} kelime, +${seededExercises} yeni soru, +${seededOptions} seçenek). Mevcut veriler korundu.`,
      });
    } catch (err) {
      const dbError =
        err && typeof err === 'object'
          ? (err as { message?: unknown; code?: unknown; details?: unknown; hint?: unknown })
          : null;
      const errorMessage =
        err instanceof Error
          ? err.message
          : typeof dbError?.message === 'string'
            ? dbError.message
            : 'Unknown database error';
      const errorCode = typeof dbError?.code === 'string' ? dbError.code : 'SEED_FAILED';
      const errorDetails = typeof dbError?.details === 'string' ? dbError.details : '';
      const errorHint = typeof dbError?.hint === 'string' ? dbError.hint : '';
      const diagnostic = [errorMessage, errorDetails, errorHint].filter(Boolean).join(' | ');
      console.error('[admin.seed-catalog] failed', {
        code: errorCode,
        message: errorMessage,
        details: errorDetails || undefined,
        hint: errorHint || undefined,
      });
      sendError(
        res,
        500,
        'SEED_FAILED',
        diagnostic,
        `Müfredat yüklenemedi: ${diagnostic}`
      );
    }
  }
);

// =========================================================================
// PHASE 2-4: BILLING, PARENTAL CONSENT CODES, LIVE LEAGUE, REFERRALS,
// B2B CLASSROOMS, FUNNEL TELEMETRY, INVESTOR METRICS & AI UNIT GENERATOR
// =========================================================================

// In-memory parental consent fallback (when 006 columns are not yet applied in Supabase or local preview)
const PARENT_CONSENT_DECLARATION_VERSION = '2026-12-30-v1';
const consentCodeCache = new Map<string, { email: string; codeHash: string; expiresAt: number; declarationAt: string; declarationVersion: string }>();

// Resend is called server-side only. Never log or return the verification code or API key.
function parentalConsentEmailConfigured(): boolean {
  return Boolean(process.env.RESEND_API_KEY?.trim() && process.env.PARENTAL_CONSENT_FROM_EMAIL?.trim());
}

async function sendParentalConsentEmail(to: string, code: string): Promise<void> {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from = process.env.PARENTAL_CONSENT_FROM_EMAIL?.trim();
  if (!apiKey || !from) throw new Error('Parental consent email provider is not configured.');

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [to],
      subject: 'ÖğrenGo Kids – Veli onay kodu',
      text: `ÖğrenGo Kids veli onay kodunuz: ${code}\n\nBu kod 15 dakika geçerlidir. Bu isteği siz başlatmadıysanız bu e-postayı dikkate almayın.`,
      html: `<div style="font-family:Arial,sans-serif;max-width:520px;margin:0 auto;color:#14213d"><h2>ÖğrenGo Kids</h2><p>Veli onay işlemini tamamlamak için aşağıdaki kodu uygulamaya girin:</p><p style="font-size:32px;font-weight:700;letter-spacing:8px;padding:16px;background:#f1f5f9;border-radius:12px;text-align:center">${code}</p><p>Bu kod 15 dakika geçerlidir.</p><p style="font-size:12px;color:#64748b">Bu isteği siz başlatmadıysanız bu e-postayı dikkate almayın.</p></div>`,
    }),
    signal: AbortSignal.timeout(10_000),
  });

  if (!response.ok) {
    // Keep provider response bodies out of logs: they can contain recipient or account details.
    console.error(`[parental-consent] Resend delivery failed with HTTP ${response.status}.`);
    throw new Error('Parental consent email delivery failed.');
  }
}

// Production consent requires a real sender and persistent Supabase storage.
function blockParentalConsentWithoutEmailDelivery(res: Response): boolean {
  if (!IS_PROD) return false;
  if (parentalConsentEmailConfigured()) return false;
  sendError(
    res,
    503,
    'PARENTAL_EMAIL_NOT_CONFIGURED',
    'Parental consent email delivery is not configured on this server.',
    'Veli onay e-postası gönderimi henüz yapılandırılmadı. Lütfen daha sonra tekrar deneyin.'
  );
  return true;
}

app.post('/api/auth/parental-consent/request', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  res.setHeader('Cache-Control', 'no-store');
  if (blockParentalConsentWithoutEmailDelivery(res)) return;
  // Apply a second limit per source IP to reduce email abuse across multiple accounts.
  // Store only a keyed hash of the IP address in memory.
  const ipLimit = checkWindowRate(parentalConsentIpBurstMap, hashIp(req.ip || 'unknown'), 5);
  if (!ipLimit.allowed) {
    res.setHeader('Retry-After', String(ipLimit.retryAfterSec));
    sendError(res, 429, 'PARENTAL_CONSENT_IP_RATE_LIMITED', 'Too many parental consent requests from this network.', 'Bu ağdan çok fazla veli onay isteği gönderildi. Lütfen bekleyin.');
    return;
  }
  const requestLimit = checkWindowRate(userBurstMap, `${auth.userId}:parental-consent-request`, 3);
  if (!requestLimit.allowed) {
    res.setHeader('Retry-After', String(requestLimit.retryAfterSec));
    sendError(res, 429, 'PARENTAL_CONSENT_RATE_LIMITED', 'Too many parental consent requests.', 'Çok fazla veli onay isteği gönderildi. Lütfen bekleyin.');
    return;
  }
  if (IS_PROD && (!supabaseAdmin || auth.authMode !== 'supabase')) {
    sendError(
      res,
      503,
      'PARENTAL_CONSENT_STORAGE_NOT_CONFIGURED',
      'Persistent parental consent storage is not configured.',
      'Veli onay kayıt alanı henüz yapılandırılmadı. Lütfen daha sonra tekrar deneyin.'
    );
    return;
  }

  const parentEmail = sanitizeText(req.body?.parentEmail, 254).toLowerCase();
  if (req.body?.declarationAccepted !== true) {
    sendError(res, 400, 'PARENT_DECLARATION_REQUIRED', 'An explicit parent or legal guardian declaration is required.', 'Devam etmek için ebeveyn veya yasal vasi olduğunuzu ve veli beyanını kabul ettiğinizi onaylamalısınız.');
    return;
  }
  if (!isValidEmail(parentEmail)) {
    sendError(res, 400, 'INVALID_PARENT_EMAIL', 'Please enter a valid parent email address.', 'Lütfen geçerli bir ebeveyn e-posta adresi girin.');
    return;
  }

  const code = String(crypto.randomInt(100000, 1000000));
  const codeHash = crypto.createHash('sha256').update(`${SESSION_SECRET}:${auth.userId}:${code}`).digest('hex');
  const expiresAtMs = Date.now() + 15 * 60_000;
  const expiresAtIso = new Date(expiresAtMs).toISOString();
  const declarationAt = new Date().toISOString();

  if (supabaseAdmin && auth.authMode === 'supabase') {
    const up006 = await supabaseAdmin.from('parental_controls').upsert(
      {
        user_id: auth.userId,
        parent_email: parentEmail,
        consent_verified: false,
        consent_token_hash: codeHash,
        consent_code_expires_at: expiresAtIso,
        consent_requested_at: declarationAt,
        parent_consent_declaration_at: declarationAt,
        parent_consent_declaration_version: PARENT_CONSENT_DECLARATION_VERSION,
      },
      { onConflict: 'user_id' }
    );
    if (up006.error) {
      if (up006.error.code === 'PGRST204' && !IS_PROD) {
        const fallback = await supabaseAdmin.from('parental_controls').upsert(
          { user_id: auth.userId, parent_email: parentEmail, consent_verified: false, parent_consent_declaration_at: declarationAt, parent_consent_declaration_version: PARENT_CONSENT_DECLARATION_VERSION },
          { onConflict: 'user_id' }
        );
        if (fallback.error) {
          sendError(res, 503, 'PARENTAL_CONSENT_STORAGE_FAILED', 'Could not save parental consent request.', 'Veli onay isteği kaydedilemedi.');
          return;
        }
        consentCodeCache.set(auth.userId, { email: parentEmail, codeHash, expiresAt: expiresAtMs, declarationAt, declarationVersion: PARENT_CONSENT_DECLARATION_VERSION });
      } else {
        sendError(res, 503, 'PARENTAL_CONSENT_STORAGE_FAILED', 'Could not save parental consent request.', 'Veli onay isteği kaydedilemedi.');
        return;
      }
    }
  } else {
    consentCodeCache.set(auth.userId, { email: parentEmail, codeHash, expiresAt: expiresAtMs, declarationAt, declarationVersion: PARENT_CONSENT_DECLARATION_VERSION });
  }

  if (IS_PROD) {
    try {
      await sendParentalConsentEmail(parentEmail, code);
    } catch {
      const cleanup = await supabaseAdmin!
        .from('parental_controls')
        .update({ consent_token_hash: null, consent_code_expires_at: null })
        .eq('user_id', auth.userId)
        .eq('consent_token_hash', codeHash)
        .eq('consent_code_expires_at', expiresAtIso);
      if (cleanup.error) {
        console.error('[parental-consent] Failed to clear an undelivered verification code.');
      }
      sendError(
        res,
        502,
        'PARENTAL_EMAIL_DELIVERY_FAILED',
        'Parental consent email could not be delivered.',
        'Veli onay e-postası gönderilemedi. Lütfen daha sonra tekrar deneyin.'
      );
      return;
    }
  }

  if (supabaseAdmin && auth.authMode === 'supabase') {
    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'parental.consent_code_requested',
      targetType: 'user',
      targetId: auth.userId,
      details: { deliveryProvider: IS_PROD ? 'resend' : 'development_preview' },
      req,
    });
  }

  res.json({
    ok: true,
    parentEmail,
    expiresAt: expiresAtIso,
    devPreviewCode: !IS_PROD ? code : undefined,
    messageTr: !IS_PROD
      ? `6 haneli önizleme doğrulama kodu oluşturuldu (${code}).`
      : 'Veli onay e-postası gönderim sağlayıcısı tarafından kabul edildi.',
  });
});

app.post('/api/auth/parental-consent/verify', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  res.setHeader('Cache-Control', 'no-store');
  if (blockParentalConsentWithoutEmailDelivery(res)) return;
  const verifyLimit = checkWindowRate(userBurstMap, `${auth.userId}:parental-consent-verify`, 5);
  if (!verifyLimit.allowed) {
    res.setHeader('Retry-After', String(verifyLimit.retryAfterSec));
    sendError(res, 429, 'PARENTAL_CONSENT_RATE_LIMITED', 'Too many parental consent verification attempts.', 'Çok fazla doğrulama denemesi yapıldı. Lütfen bekleyin.');
    return;
  }
  if (IS_PROD && (!supabaseAdmin || auth.authMode !== 'supabase')) {
    sendError(
      res,
      503,
      'PARENTAL_CONSENT_STORAGE_NOT_CONFIGURED',
      'Persistent parental consent storage is not configured.',
      'Veli onay kayıt alanı henüz yapılandırılmadı. Lütfen daha sonra tekrar deneyin.'
    );
    return;
  }

  const code = sanitizeText(req.body?.code, 12).replace(/\D/g, '');
  if (code.length !== 6) {
    sendError(res, 400, 'INVALID_CODE', 'Enter the 6-digit verification code.', '6 haneli doğrulama kodunu girin.');
    return;
  }

  let expectedHash = '';
  let expiresAtMs = 0;
  let declarationAt = '';

  if (supabaseAdmin && auth.authMode === 'supabase') {
    const { data: row, error } = await supabaseAdmin
      .from('parental_controls')
      .select('consent_token_hash, consent_code_expires_at, parent_consent_declaration_at, parent_consent_declaration_version')
      .eq('user_id', auth.userId)
      .maybeSingle();
    if (error && IS_PROD) {
      sendError(res, 503, 'PARENTAL_CONSENT_STORAGE_FAILED', 'Could not read parental consent request.', 'Veli onay kaydı okunamadı.');
      return;
    }
    if (row?.consent_token_hash && row.parent_consent_declaration_at && row.parent_consent_declaration_version) {
      expectedHash = row.consent_token_hash as string;
      expiresAtMs = row.consent_code_expires_at ? Date.parse(row.consent_code_expires_at as string) : 0;
      declarationAt = row.parent_consent_declaration_at as string;
    }
  }
  if (!expectedHash && !IS_PROD) {
    const cached = consentCodeCache.get(auth.userId);
    if (cached) {
      expectedHash = cached.codeHash;
      expiresAtMs = cached.expiresAt;
    }
  }

  if (!expectedHash || !expiresAtMs || Date.now() > expiresAtMs) {
    sendError(res, 400, 'CODE_EXPIRED', 'Verification code expired or not requested.', 'Doğrulama kodunun süresi dolmuş veya kod istenmemiş.');
    return;
  }

  const candidateHash = crypto.createHash('sha256').update(`${SESSION_SECRET}:${auth.userId}:${code}`).digest('hex');
  const a = Buffer.from(candidateHash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    sendError(res, 400, 'CODE_MISMATCH', 'Verification code does not match.', 'Doğrulama kodu eşleşmedi.');
    return;
  }

  if (supabaseAdmin && auth.authMode === 'supabase') {
    // Consume the exact code with a conditional UPDATE. The hash + expiry predicates
    // make verification single-use even when two correct requests race concurrently.
    const verifiedAt = new Date().toISOString();
    const consume = await supabaseAdmin
      .from('parental_controls')
      .update({
        consent_verified: true,
        consent_verified_at: verifiedAt,
        parent_consent_declaration_at: declarationAt || verifiedAt,
        consent_token_hash: null,
        consent_code_expires_at: null,
      })
      .eq('user_id', auth.userId)
      .eq('consent_token_hash', expectedHash)
      .gt('consent_code_expires_at', verifiedAt)
      .select('user_id')
      .maybeSingle();

    if (consume.error) {
      // Older local preview databases may not yet have migration 006's token columns.
      if (consume.error.code === 'PGRST204' && !IS_PROD) {
        const fallback = await supabaseAdmin.from('parental_controls').upsert(
          { user_id: auth.userId, consent_verified: true, consent_verified_at: verifiedAt },
          { onConflict: 'user_id' }
        );
        if (fallback.error) {
          sendError(res, 503, 'PARENTAL_CONSENT_STORAGE_FAILED', 'Could not save parental consent verification.', 'Veli onay doğrulaması kaydedilemedi.');
          return;
        }
      } else {
        sendError(res, 503, 'PARENTAL_CONSENT_STORAGE_FAILED', 'Could not save parental consent verification.', 'Veli onay doğrulaması kaydedilemedi.');
        return;
      }
    } else if (!consume.data) {
      // Another request may already have consumed the code, or it expired meanwhile.
      sendError(res, 400, 'CODE_EXPIRED_OR_USED', 'Verification code has expired or was already used.', 'Doğrulama kodunun süresi dolmuş veya daha önce kullanılmış.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'parental.consent_code_verified',
      targetType: 'user',
      targetId: auth.userId,
      req,
    });
  } else {
    const header = req.headers.authorization || '';
    const match = /^Bearer\s+(.+)$/i.exec(header);
    const verified = match ? verifySignedToken(match[1].trim()) : null;
    const sess = verified ? previewSessions.get(verified.sid) : null;
    if (sess) sess.consentVerified = true;
  }

  consentCodeCache.delete(auth.userId);
  res.json({ ok: true, consentVerified: true });
});

// Public provider availability (boolean flags only; never leaks secrets or merchant IDs)
app.get('/api/billing/providers', (_req: Request, res: Response) => {
  res.json(getBillingProvidersPayload());
});

// Billing Status, One-Time 7-Day Trial & Multi-Provider Checkout Endpoints
app.get('/api/billing/status', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  let tier: SubscriptionTier = auth.tier || 'free';
  let status = 'active';
  let provider = 'none';
  let billingInterval: 'monthly' | 'yearly' | null = null;
  let currency: 'TRY' | 'EUR' | 'USD' = DEFAULT_BILLING_REGION === 'TR' ? 'TRY' : 'USD';
  let autoRenew = true;
  let lastVerifiedAt: string | null = null;
  let trialEndsAt: string | null = null;
  let currentPeriodEnd: string | null = null;
  let cancelAtPeriodEnd = false;
  let trialEligible = true;

  if (supabaseAdmin && auth.authMode === 'supabase') {
    const [subRes, trialEvtRes] = await Promise.all([
      supabaseAdmin
        .from('subscriptions')
        .select(
          'tier, status, provider, billing_provider, billing_interval, currency, auto_renew, last_verified_at, trial_ends_at, current_period_end, cancel_at_period_end'
        )
        .eq('user_id', auth.userId)
        .maybeSingle(),
      supabaseAdmin
        .from('billing_events')
        .select('id')
        .eq('external_event_id', `trial:${auth.userId}`)
        .maybeSingle(),
    ]);

    if (subRes.error && (subRes.error.code === 'PGRST204' || subRes.error.code === '42703')) {
      const legacy = await supabaseAdmin
        .from('subscriptions')
        .select('tier, status, billing_provider, current_period_end')
        .eq('user_id', auth.userId)
        .maybeSingle();
      if (legacy.data) {
        tier = (legacy.data.tier as SubscriptionTier) || 'free';
        status = (legacy.data.status as string) || 'active';
        provider = (legacy.data.billing_provider as string) || 'none';
        currentPeriodEnd = (legacy.data.current_period_end as string) || null;
      }
    } else if (subRes.data) {
      tier = (subRes.data.tier as SubscriptionTier) || 'free';
      status = (subRes.data.status as string) || 'active';
      provider =
        (subRes.data.provider as string) || (subRes.data.billing_provider as string) || 'none';
      billingInterval =
        subRes.data.billing_interval === 'monthly' || subRes.data.billing_interval === 'yearly'
          ? subRes.data.billing_interval
          : null;
      currency =
        subRes.data.currency === 'EUR' || subRes.data.currency === 'USD'
          ? subRes.data.currency
          : 'TRY';
      autoRenew = subRes.data.auto_renew !== false;
      lastVerifiedAt = (subRes.data.last_verified_at as string) || null;
      trialEndsAt = (subRes.data.trial_ends_at as string) || null;
      currentPeriodEnd = (subRes.data.current_period_end as string) || null;
      cancelAtPeriodEnd = Boolean(subRes.data.cancel_at_period_end);
    }

    if (!trialEvtRes.error && trialEvtRes.data?.id) trialEligible = false;
    if (tier !== 'free') trialEligible = false;
  }

  const providersMeta = getBillingProvidersPayload();
  res.json({
    tier,
    status,
    provider,
    stripeConfigured: STRIPE_CONFIGURED,
    region: providersMeta.region,
    providers: providersMeta.providers,
    billingInterval,
    currency,
    autoRenew,
    lastVerifiedAt,
    trialEndsAt,
    currentPeriodEnd,
    cancelAtPeriodEnd,
    trialEligible,
  });
});

// Helper: load Google Play service account JSON from env (raw JSON or absolute server file path)
function loadGooglePlayServiceAccount(): { client_email: string; private_key: string; token_uri?: string } | null {
  if (!GOOGLE_PLAY_SERVICE_ACCOUNT_RAW) return null;
  try {
    const rawContent = GOOGLE_PLAY_SERVICE_ACCOUNT_RAW.startsWith('{')
      ? GOOGLE_PLAY_SERVICE_ACCOUNT_RAW
      : fs.readFileSync(path.resolve(GOOGLE_PLAY_SERVICE_ACCOUNT_RAW), 'utf8');
    const parsed = JSON.parse(rawContent) as {
      client_email?: string;
      private_key?: string;
      token_uri?: string;
    };
    if (!parsed.client_email || !parsed.private_key) return null;
    return {
      client_email: parsed.client_email,
      private_key: parsed.private_key.replace(/\\n/g, '\n'),
      token_uri: 'https://oauth2.googleapis.com/token',
    };
  } catch {
    return null;
  }
}

async function fetchGooglePlayAccessToken(): Promise<string> {
  const sa = loadGooglePlayServiceAccount();
  if (!sa) {
    throw new Error('GOOGLE_PLAY_SERVICE_ACCOUNT_INVALID');
  }
  const nowSec = Math.floor(Date.now() / 1000);
  const header = Buffer.from(JSON.stringify({ alg: 'RS256', typ: 'JWT' })).toString('base64url');
  const claim = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: 'https://www.googleapis.com/auth/androidpublisher',
      aud: 'https://oauth2.googleapis.com/token',
      iat: nowSec,
      exp: nowSec + 3600,
    })
  ).toString('base64url');
  const signingInput = `${header}.${claim}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(sa.private_key, 'base64url');
  const assertion = `${signingInput}.${signature}`;

  const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });
  const tokenJson = (await tokenRes.json().catch(() => ({}))) as { access_token?: string };
  if (!tokenRes.ok || !tokenJson.access_token) {
    throw new Error('GOOGLE_PLAY_OAUTH_FAILED');
  }
  return tokenJson.access_token;
}

async function verifyGooglePlaySubscriptionV2(params: {
  packageName: string;
  purchaseToken: string;
}): Promise<{
  productId: string | null;
  subscriptionState: string;
  expiryTime: string | null;
  autoRenew: boolean;
  externalOrderId: string | null;
}> {
  const accessToken = await fetchGooglePlayAccessToken();
  const apiUrl = `https://androidpublisher.googleapis.com/androidpublisher/v3/applications/${encodeURIComponent(
    params.packageName
  )}/purchases/subscriptionsv2/tokens/${encodeURIComponent(params.purchaseToken)}`;

  const playRes = await fetch(apiUrl, {
    method: 'GET',
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  const data = (await playRes.json().catch(() => ({}))) as {
    subscriptionState?: string;
    latestOrderId?: string;
    lineItems?: Array<{
      productId?: string;
      expiryTime?: string;
      autoRenewingPlan?: { autoRenewEnabled?: boolean };
    }>;
  };
  if (!playRes.ok) {
    throw new Error(`GOOGLE_PLAY_API_${playRes.status}`);
  }
  const firstItem = Array.isArray(data.lineItems) ? data.lineItems[0] : undefined;
  return {
    productId: firstItem?.productId || null,
    subscriptionState: data.subscriptionState || 'SUBSCRIPTION_STATE_UNSPECIFIED',
    expiryTime: firstItem?.expiryTime || null,
    autoRenew: Boolean(firstItem?.autoRenewingPlan?.autoRenewEnabled),
    externalOrderId: data.latestOrderId || null,
  };
}

// Helper: upsert subscription record with backward compatibility if migration 013 isn't applied yet
async function upsertMultiProviderSubscription(
  adminClient: SupabaseClient,
  record: {
    userId: string;
    tier: SubscriptionTier;
    status: 'active' | 'trialing' | 'past_due' | 'cancelled';
    provider: 'stripe' | 'google_play' | 'iyzico' | 'paytr' | 'trial';
    externalCustomerId?: string | null;
    externalSubscriptionId?: string | null;
    billingInterval?: 'monthly' | 'yearly' | null;
    currency?: 'TRY' | 'EUR' | 'USD';
    autoRenew?: boolean;
    currentPeriodEnd?: string | null;
    cancelAtPeriodEnd?: boolean;
  }
) {
  const nowIso = new Date().toISOString();
  const fullPayload = {
    user_id: record.userId,
    tier: record.tier,
    status: record.status,
    provider: record.provider,
    billing_provider: record.provider,
    external_customer_id: record.externalCustomerId || null,
    external_subscription_id: record.externalSubscriptionId || null,
    billing_interval: record.billingInterval || null,
    currency: record.currency || 'TRY',
    auto_renew: record.autoRenew !== false,
    last_verified_at: nowIso,
    current_period_end: record.currentPeriodEnd || null,
    cancel_at_period_end: Boolean(record.cancelAtPeriodEnd),
    updated_at: nowIso,
  };
  const res = await adminClient.from('subscriptions').upsert(fullPayload, { onConflict: 'user_id' });
  if (res.error && (res.error.code === 'PGRST204' || res.error.code === '42703')) {
    return adminClient.from('subscriptions').upsert(
      {
        user_id: record.userId,
        tier: record.tier,
        status: record.status,
        billing_provider: record.provider,
        external_subscription_id: record.externalSubscriptionId || null,
        current_period_end: record.currentPeriodEnd || null,
        updated_at: nowIso,
      },
      { onConflict: 'user_id' }
    );
  }
  return res;
}

// POST /api/billing/google-play/verify
app.post('/api/billing/google-play/verify', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const validated = validateGooglePlayVerifyPayload(req.body);
  if (!validated.ok) {
    sendError(res, 400, validated.code, validated.en, validated.tr);
    return;
  }
  if (!GOOGLE_PLAY_CONFIGURED) {
    sendError(
      res,
      503,
      'GOOGLE_PLAY_NOT_CONFIGURED',
      'Google Play Billing service account credentials are not configured on the server.',
      'Google Play Billing doğrulama anahtarları sunucuda henüz yapılandırılmamış.'
    );
    return;
  }
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  if (auth.authMode !== 'supabase') {
    sendError(
      res,
      403,
      'SUPABASE_AUTH_REQUIRED',
      'Sign in to verify your Google Play purchase.',
      'Google Play satın alımını doğrulamak için giriş yapın.'
    );
    return;
  }

  const pkg = GOOGLE_PLAY_PACKAGE_NAME;
  if (validated.packageName && validated.packageName !== pkg) {
    sendError(
      res,
      400,
      'INVALID_PACKAGE_NAME',
      'Package name does not match server configuration.',
      'Uygulama paket adı sunucu yapılandırmasıyla eşleşmiyor.'
    );
    return;
  }

  try {
    const playInfo = await verifyGooglePlaySubscriptionV2({
      packageName: pkg,
      purchaseToken: validated.purchaseToken,
    });
    const verifiedProduct =
      (playInfo.productId && resolveBillingProduct(playInfo.productId)) || validated.product;
    const mapped = mapGooglePlaySubscriptionState(playInfo.subscriptionState);
    const tokenHash = crypto.createHash('sha256').update(validated.purchaseToken).digest('hex').slice(0, 32);
    const eventKey = `gplay:${tokenHash}:${playInfo.externalOrderId || playInfo.subscriptionState}`;

    const effectiveTier: SubscriptionTier = mapped.entitled ? verifiedProduct.plan : 'free';
    await upsertMultiProviderSubscription(adminClient, {
      userId: auth.userId,
      tier: effectiveTier,
      status: mapped.status,
      provider: 'google_play',
      externalSubscriptionId: validated.purchaseToken,
      billingInterval: verifiedProduct.interval,
      currency: 'TRY',
      autoRenew: playInfo.autoRenew,
      currentPeriodEnd: playInfo.expiryTime,
      cancelAtPeriodEnd: !playInfo.autoRenew,
    });

    // Idempotent ledger write
    const { data: existingEvt } = await adminClient
      .from('billing_events')
      .select('id')
      .eq('external_event_id', eventKey)
      .maybeSingle();
    if (!existingEvt?.id) {
      await adminClient.from('billing_events').insert({
        user_id: auth.userId,
        provider: 'google_play',
        external_event_id: eventKey,
        event_type: `google_play.${playInfo.subscriptionState.toLowerCase()}`,
        tier: effectiveTier,
        amount_cents: mapped.entitled ? verifiedProduct.amountKurus : 0,
        currency: 'TRY',
        payload: {
          productId: verifiedProduct.productId,
          orderId: playInfo.externalOrderId,
          expiryTime: playInfo.expiryTime,
          autoRenew: playInfo.autoRenew,
        },
      });
    }

    res.json({
      ok: true,
      tier: effectiveTier,
      status: mapped.status,
      billingInterval: verifiedProduct.interval,
      expiryTime: playInfo.expiryTime,
      autoRenew: playInfo.autoRenew,
    });
  } catch (err) {
    console.error('[google-play/verify]', err instanceof Error ? err.message : 'unknown');
    sendError(
      res,
      502,
      'GOOGLE_PLAY_VERIFY_FAILED',
      'Could not verify subscription with Google Play Developer API.',
      'Google Play aboneliği şu anda doğrulanamadı.'
    );
  }
});

// POST /api/billing/google-play/webhook (Pub/Sub Real-Time Developer Notifications)
app.post('/api/billing/google-play/webhook', async (req: Request, res: Response) => {
  if (!GOOGLE_PLAY_PUBSUB_SECRET) {
    sendError(
      res,
      503,
      'GOOGLE_PLAY_WEBHOOK_NOT_CONFIGURED',
      'GOOGLE_PLAY_PUBSUB_SECRET is not configured.',
      'Sunucuda GOOGLE_PLAY_PUBSUB_SECRET yapılandırılmamış.'
    );
    return;
  }
  const authHeader = String(req.headers.authorization || '');
  const bearerSecret = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const querySecret = typeof req.query.secret === 'string' ? req.query.secret.trim() : '';
  const headerSecret = String(req.headers['x-pubsub-secret'] || '').trim();
  const providedSecret = headerSecret || bearerSecret || querySecret;

  if (!timingSafeEqualStrings(providedSecret, GOOGLE_PLAY_PUBSUB_SECRET)) {
    sendError(res, 401, 'INVALID_WEBHOOK_SECRET', 'Invalid Pub/Sub secret.', 'Geçersiz Pub/Sub anahtarı.');
    return;
  }

  const adminClient = requireServiceRole(res);
  if (!adminClient) return;

  const message = req.body?.message as { data?: string; messageId?: string } | undefined;
  const messageId = sanitizeText(message?.messageId, 120);
  if (!message?.data || !messageId) {
    res.json({ received: true, ignored: true });
    return;
  }

  const externalEventId = `gplay_rtdn:${messageId}`;
  const { data: existing } = await adminClient
    .from('billing_events')
    .select('id')
    .eq('external_event_id', externalEventId)
    .maybeSingle();
  if (existing?.id) {
    res.json({ received: true, deduplicated: true });
    return;
  }

  let decoded: {
    packageName?: string;
    subscriptionNotification?: {
      notificationType?: number;
      purchaseToken?: string;
      subscriptionId?: string;
    };
  };
  try {
    decoded = JSON.parse(Buffer.from(message.data, 'base64').toString('utf8'));
  } catch {
    sendError(res, 400, 'INVALID_RTDN_DATA', 'Malformed Pub/Sub payload.', 'Bozuk RTDN verisi.');
    return;
  }

  const subNotif = decoded.subscriptionNotification;
  const purchaseToken = sanitizeText(subNotif?.purchaseToken, 4096);
  const pkg = sanitizeText(decoded.packageName, 160) || GOOGLE_PLAY_PACKAGE_NAME;
  if (!purchaseToken || !subNotif) {
    res.json({ received: true, ignored: true });
    return;
  }

  // Locate owning subscription by external_subscription_id
  const { data: subRow } = await adminClient
    .from('subscriptions')
    .select('user_id, tier')
    .eq('external_subscription_id', purchaseToken)
    .maybeSingle();

  let targetTier: SubscriptionTier = (subRow?.tier as SubscriptionTier) || 'free';
  let status: 'active' | 'trialing' | 'past_due' | 'cancelled' = 'active';
  let expiryTime: string | null = null;
  let autoRenew = true;

  if (GOOGLE_PLAY_CONFIGURED && pkg) {
    try {
      const playInfo = await verifyGooglePlaySubscriptionV2({ packageName: pkg, purchaseToken });
      const mapped = mapGooglePlaySubscriptionState(playInfo.subscriptionState);
      const product = playInfo.productId ? resolveBillingProduct(playInfo.productId) : null;
      status = mapped.status;
      targetTier = mapped.entitled ? (product?.plan || targetTier) : 'free';
      expiryTime = playInfo.expiryTime;
      autoRenew = playInfo.autoRenew;
      if (subRow?.user_id) {
        await upsertMultiProviderSubscription(adminClient, {
          userId: subRow.user_id as string,
          tier: targetTier,
          status,
          provider: 'google_play',
          externalSubscriptionId: purchaseToken,
          billingInterval: product?.interval || null,
          currency: 'TRY',
          autoRenew,
          currentPeriodEnd: expiryTime,
          cancelAtPeriodEnd: !autoRenew,
        });
      }
    } catch (err) {
      console.error('[google-play/webhook verify]', err instanceof Error ? err.message : 'unknown');
    }
  }

  await adminClient.from('billing_events').insert({
    user_id: (subRow?.user_id as string) || null,
    provider: 'google_play',
    external_event_id: externalEventId,
    event_type: `rtdn.type_${Number(subNotif.notificationType) || 0}`,
    tier: subRow?.user_id ? targetTier : null,
    amount_cents: 0,
    currency: 'TRY',
    payload: {
      notificationType: subNotif.notificationType || null,
      subscriptionId: subNotif.subscriptionId || null,
      status,
      expiryTime,
    },
  });

  res.json({ received: true });
});

// POST /api/billing/tr/checkout (Server-authoritative TRY pricing for iyzico & PayTR)
app.post('/api/billing/tr/checkout', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const validated = validateTurkishCheckoutPayload(req.body);
  if (!validated.ok) {
    sendError(res, 400, validated.code, validated.en, validated.tr);
    return;
  }

  const { provider, product } = validated;
  if (provider === 'iyzico' && !IYZICO_CONFIGURED) {
    sendError(
      res,
      503,
      'PROVIDER_NOT_CONFIGURED',
      'iyzico credentials are not configured on the server.',
      'iyzico ödeme anahtarları sunucuda henüz yapılandırılmamış.'
    );
    return;
  }
  if (provider === 'paytr' && !PAYTR_CONFIGURED) {
    sendError(
      res,
      503,
      'PROVIDER_NOT_CONFIGURED',
      'PayTR credentials are not configured on the server.',
      'PayTR ödeme anahtarları sunucuda henüz yapılandırılmamış.'
    );
    return;
  }

  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  if (auth.authMode !== 'supabase') {
    sendError(
      res,
      403,
      'SUPABASE_AUTH_REQUIRED',
      'Please sign in to start checkout.',
      'Ödeme başlatmak için lütfen giriş yapın.'
    );
    return;
  }

  const orderRef = buildCheckoutOrderRef(provider === 'iyzico' ? 'IYZ' : 'PTR');
  const origin = PUBLIC_APP_URL || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
  const rawIp = String(req.headers['x-forwarded-for'] || req.ip || '127.0.0.1').split(',')[0].trim();
  const userIp = /^[0-9a-fA-F.:]+$/.test(rawIp) ? rawIp : '127.0.0.1';
  const buyerEmail = auth.email || 'veli@ogrengo.local';

  // Persist authoritative server order before contacting gateway
  const insertOrder = await adminClient.from('billing_checkout_orders').insert({
    order_ref: orderRef,
    user_id: auth.userId,
    provider,
    tier: product.plan,
    billing_interval: product.interval,
    currency: 'TRY',
    amount_minor: product.amountKurus,
    status: 'pending',
  });
  if (insertOrder.error) {
    sendError(
      res,
      500,
      'CHECKOUT_ORDER_ERROR',
      'Could not initialize checkout order record.',
      'Ödeme siparişi başlatılamadı (013 veritabanı migrasyonunu kontrol edin).'
    );
    return;
  }

  if (provider === 'iyzico') {
    const uriPath = '/payment/iyzipos/checkoutform/initialize/auth/ecom';
    const priceStr = product.priceTry.toFixed(2);
    const payloadObj = {
      locale: 'tr',
      conversationId: orderRef,
      price: priceStr,
      paidPrice: priceStr,
      currency: 'TRY',
      basketId: orderRef,
      paymentGroup: 'SUBSCRIPTION',
      callbackUrl: `${origin}/api/billing/iyzico/callback`,
      buyer: {
        id: auth.userId,
        name: 'OgrenGo',
        surname: 'Veli',
        email: buyerEmail,
        identityNumber: '11111111111',
        registrationAddress: 'Istanbul, Turkiye',
        ip: userIp,
        city: 'Istanbul',
        country: 'Turkey',
      },
      billingAddress: {
        contactName: 'OgrenGo Veli',
        city: 'Istanbul',
        country: 'Turkey',
        address: 'Istanbul, Turkiye',
      },
      basketItems: [
        {
          id: product.productId,
          name: product.labelTr,
          category1: 'Education',
          itemType: 'VIRTUAL',
          price: priceStr,
        },
      ],
    };
    const bodyJson = JSON.stringify(payloadObj);
    const randomKey = crypto.randomBytes(8).toString('hex');
    const authHeader = buildIyzipayV2AuthHeader({
      apiKey: IYZICO_API_KEY,
      secretKey: IYZICO_SECRET_KEY,
      uriPath,
      bodyJson,
      randomKey,
    });

    try {
      const iyzRes = await fetch(`${IYZICO_BASE_URL_SAFE}${uriPath}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
          'x-iyzi-rnd': randomKey,
        },
        body: bodyJson,
      });
      const iyzJson = (await iyzRes.json().catch(() => ({}))) as {
        status?: string;
        token?: string;
        paymentPageUrl?: string;
        errorMessage?: string;
      };
      const checkoutUrl = safeExternalCheckoutUrl(iyzJson.paymentPageUrl);
      if (!iyzRes.ok || iyzJson.status !== 'success' || !iyzJson.token || !checkoutUrl) {
        await adminClient.from('billing_checkout_orders').update({ status: 'failed' }).eq('order_ref', orderRef);
        sendError(
          res,
          502,
          'IYZICO_INIT_FAILED',
          iyzJson.errorMessage || 'Could not initialize iyzico checkout form.',
          iyzJson.errorMessage || 'iyzico ödeme formu başlatılamadı.'
        );
        return;
      }
      await adminClient
        .from('billing_checkout_orders')
        .update({ provider_token: iyzJson.token, updated_at: new Date().toISOString() })
        .eq('order_ref', orderRef);

      res.json({
        ok: true,
        provider: 'iyzico',
        orderRef,
        plan: product.plan,
        interval: product.interval,
        currency: 'TRY',
        amountTry: product.priceTry,
        checkoutUrl,
        sandbox: IYZICO_BASE_URL_SAFE!.includes('sandbox'),
      });
      return;
    } catch {
      await adminClient.from('billing_checkout_orders').update({ status: 'failed' }).eq('order_ref', orderRef);
      sendError(res, 502, 'IYZICO_NETWORK_ERROR', 'Could not reach iyzico.', 'iyzico sunucusuna ulaşılamadı.');
      return;
    }
  }

  // PayTR iFrame Token Initialization
  const userBasketBase64 = Buffer.from(
    JSON.stringify([[product.labelTr, product.priceTry.toFixed(2), 1]]),
    'utf8'
  ).toString('base64');
  const noInstallment: '0' | '1' = '1';
  const maxInstallment = '0';
  const paytrToken = buildPaytrTokenHash({
    merchantId: PAYTR_MERCHANT_ID,
    merchantKey: PAYTR_MERCHANT_KEY,
    merchantSalt: PAYTR_MERCHANT_SALT,
    userIp,
    merchantOid: orderRef,
    email: buyerEmail,
    paymentAmountKurus: product.amountKurus,
    userBasketBase64,
    noInstallment,
    maxInstallment,
    currency: 'TL',
    testMode: PAYTR_TEST_MODE,
  });

  const formParams = new URLSearchParams({
    merchant_id: PAYTR_MERCHANT_ID,
    user_ip: userIp,
    merchant_oid: orderRef,
    email: buyerEmail,
    payment_amount: String(product.amountKurus),
    paytr_token: paytrToken,
    user_basket: userBasketBase64,
    debug_on: PAYTR_TEST_MODE,
    no_installment: noInstallment,
    max_installment: maxInstallment,
    user_name: 'OgrenGo Veli',
    user_address: 'Istanbul, Turkiye',
    user_phone: '05000000000',
    merchant_ok_url: `${origin}/?billing=success&provider=paytr&plan=${product.plan}`,
    merchant_fail_url: `${origin}/?billing=cancelled&provider=paytr`,
    timeout_limit: '30',
    currency: 'TL',
    test_mode: PAYTR_TEST_MODE,
  });

  try {
    const ptrRes = await fetch('https://www.paytr.com/odeme/api/get-token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: formParams.toString(),
    });
    const ptrJson = (await ptrRes.json().catch(() => ({}))) as {
      status?: string;
      token?: string;
      reason?: string;
    };
    if (!ptrRes.ok || ptrJson.status !== 'success' || !ptrJson.token) {
      await adminClient.from('billing_checkout_orders').update({ status: 'failed' }).eq('order_ref', orderRef);
      sendError(
        res,
        502,
        'PAYTR_INIT_FAILED',
        ptrJson.reason || 'Could not obtain PayTR iframe token.',
        ptrJson.reason || 'PayTR ödeme oturumu başlatılamadı.'
      );
      return;
    }

    const iframeUrl = safeExternalCheckoutUrl(`https://www.paytr.com/odeme/guvenli/${encodeURIComponent(ptrJson.token)}`);
    await adminClient
      .from('billing_checkout_orders')
      .update({ provider_token: ptrJson.token, updated_at: new Date().toISOString() })
      .eq('order_ref', orderRef);

    res.json({
      ok: true,
      provider: 'paytr',
      orderRef,
      plan: product.plan,
      interval: product.interval,
      currency: 'TRY',
      amountTry: product.priceTry,
      iframeToken: ptrJson.token,
      checkoutUrl: iframeUrl || undefined,
      sandbox: PAYTR_TEST_MODE === '1',
    });
  } catch {
    await adminClient.from('billing_checkout_orders').update({ status: 'failed' }).eq('order_ref', orderRef);
    sendError(res, 502, 'PAYTR_NETWORK_ERROR', 'Could not reach PayTR.', 'PayTR sunucusuna ulaşılamadı.');
  }
});

// POST /api/billing/iyzico/callback (verifies via iyzico retrieve API + idempotent ledger)
app.post('/api/billing/iyzico/callback', async (req: Request, res: Response) => {
  if (!IYZICO_CONFIGURED) {
    sendError(res, 503, 'PROVIDER_NOT_CONFIGURED', 'iyzico not configured.', 'iyzico yapılandırılmamış.');
    return;
  }
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;

  const token = sanitizeText(req.body?.token, 200);
  if (!token) {
    sendError(res, 400, 'MISSING_TOKEN', 'Missing iyzico callback token.', 'iyzico token eksik.');
    return;
  }

  const externalEventId = `iyzico:${token}`;
  const { data: existingEvt } = await adminClient
    .from('billing_events')
    .select('id')
    .eq('external_event_id', externalEventId)
    .maybeSingle();
  if (existingEvt?.id) {
    res.json({ received: true, deduplicated: true });
    return;
  }

  const { data: order } = await adminClient
    .from('billing_checkout_orders')
    .select('order_ref, user_id, tier, billing_interval, amount_minor, status')
    .eq('provider', 'iyzico')
    .eq('provider_token', token)
    .maybeSingle();
  if (!order) {
    sendError(res, 404, 'ORDER_NOT_FOUND', 'Checkout order not found.', 'Ödeme siparişi bulunamadı.');
    return;
  }
  if (order.status === 'paid') {
    res.json({ received: true, deduplicated: true });
    return;
  }

  const uriPath = '/payment/iyzipos/checkoutform/auth/ecom/detail';
  const bodyJson = JSON.stringify({ locale: 'tr', conversationId: order.order_ref, token });
  const randomKey = crypto.randomBytes(8).toString('hex');
  const authHeader = buildIyzipayV2AuthHeader({
    apiKey: IYZICO_API_KEY,
    secretKey: IYZICO_SECRET_KEY,
    uriPath,
    bodyJson,
    randomKey,
  });

  try {
    const verifyRes = await fetch(`${IYZICO_BASE_URL_SAFE}${uriPath}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: authHeader,
        'x-iyzi-rnd': randomKey,
      },
      body: bodyJson,
    });
    const detail = (await verifyRes.json().catch(() => ({}))) as {
      status?: string;
      paymentStatus?: string;
      paymentId?: string;
      paidPrice?: string | number;
      currency?: string;
      conversationId?: string;
    };

    const paidKurus = Math.round(Number(detail.paidPrice || 0) * 100);
    const verifiedSuccess =
      verifyRes.ok &&
      detail.status === 'success' &&
      detail.paymentStatus === 'SUCCESS' &&
      paidKurus === Number(order.amount_minor) &&
      String(detail.currency || '').toUpperCase() === 'TRY';

    if (verifiedSuccess) {
      const interval = order.billing_interval === 'monthly' ? 'monthly' : 'yearly';
      const tier: SubscriptionTier = order.tier === 'pro' ? 'pro' : 'plus';
      await upsertMultiProviderSubscription(adminClient, {
        userId: order.user_id as string,
        tier,
        status: 'active',
        provider: 'iyzico',
        externalSubscriptionId: sanitizeText(detail.paymentId, 120) || token,
        billingInterval: interval,
        currency: 'TRY',
        autoRenew: true,
        currentPeriodEnd: buildPeriodEndIso(interval),
        cancelAtPeriodEnd: false,
      });
      await adminClient
        .from('billing_checkout_orders')
        .update({ status: 'paid', updated_at: new Date().toISOString() })
        .eq('order_ref', order.order_ref);
    } else {
      await adminClient
        .from('billing_checkout_orders')
        .update({ status: 'failed', updated_at: new Date().toISOString() })
        .eq('order_ref', order.order_ref);
    }

    await adminClient.from('billing_events').insert({
      user_id: order.user_id as string,
      provider: 'iyzico',
      external_event_id: externalEventId,
      event_type: verifiedSuccess ? 'iyzico.payment.succeeded' : 'iyzico.payment.failed',
      tier: verifiedSuccess ? (order.tier as SubscriptionTier) : null,
      amount_cents: verifiedSuccess ? Number(order.amount_minor) : 0,
      currency: 'TRY',
      payload: {
        orderRef: order.order_ref,
        paymentId: detail.paymentId || null,
        paymentStatus: detail.paymentStatus || null,
      },
    });

    const origin = PUBLIC_APP_URL || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
    if (String(req.headers.accept || '').includes('text/html')) {
      res.redirect(
        verifiedSuccess
          ? `${origin}/?billing=success&provider=iyzico&plan=${order.tier}`
          : `${origin}/?billing=cancelled&provider=iyzico`
      );
      return;
    }
    res.json({ received: true, paid: verifiedSuccess });
  } catch (err) {
    console.error('[iyzico/callback]', err instanceof Error ? err.message : 'unknown');
    sendError(res, 502, 'IYZICO_VERIFY_FAILED', 'Could not verify iyzico payment.', 'iyzico ödemesi doğrulanamadı.');
  }
});

// POST /api/billing/paytr/callback (HMAC-SHA256 verification + plain-text "OK" response)
app.post('/api/billing/paytr/callback', async (req: Request, res: Response) => {
  if (!PAYTR_CONFIGURED) {
    res.status(503).send('PAYTR_NOT_CONFIGURED');
    return;
  }
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;

  const merchantOid = sanitizeText(req.body?.merchant_oid, 120);
  const status = sanitizeText(req.body?.status, 30);
  const totalAmount = sanitizeText(req.body?.total_amount, 30);
  const receivedHash = sanitizeText(req.body?.hash, 200);

  const hashValid = verifyPaytrCallbackHash({
    merchantOid,
    status,
    totalAmount,
    receivedHash,
    merchantKey: PAYTR_MERCHANT_KEY,
    merchantSalt: PAYTR_MERCHANT_SALT,
  });
  if (!hashValid) {
    res.status(400).send('PAYTR notification failed: bad hash');
    return;
  }

  const externalEventId = `paytr:${merchantOid}:${status}`;
  const { data: existingEvt } = await adminClient
    .from('billing_events')
    .select('id')
    .eq('external_event_id', externalEventId)
    .maybeSingle();
  if (existingEvt?.id) {
    res.type('text/plain').send('OK');
    return;
  }

  const { data: order } = await adminClient
    .from('billing_checkout_orders')
    .select('order_ref, user_id, tier, billing_interval, amount_minor, status')
    .eq('provider', 'paytr')
    .eq('order_ref', merchantOid)
    .maybeSingle();
  if (!order) {
    res.status(404).send('ORDER_NOT_FOUND');
    return;
  }

  const amountNum = Number(totalAmount);
  const paidOk = status === 'success' && Number.isFinite(amountNum) && amountNum === Number(order.amount_minor);

  if (paidOk && order.status !== 'paid') {
    const interval = order.billing_interval === 'monthly' ? 'monthly' : 'yearly';
    const tier: SubscriptionTier = order.tier === 'pro' ? 'pro' : 'plus';
    await upsertMultiProviderSubscription(adminClient, {
      userId: order.user_id as string,
      tier,
      status: 'active',
      provider: 'paytr',
      externalSubscriptionId: merchantOid,
      billingInterval: interval,
      currency: 'TRY',
      autoRenew: true,
      currentPeriodEnd: buildPeriodEndIso(interval),
      cancelAtPeriodEnd: false,
    });
    await adminClient
      .from('billing_checkout_orders')
      .update({ status: 'paid', updated_at: new Date().toISOString() })
      .eq('order_ref', merchantOid);
  } else if (!paidOk && order.status === 'pending') {
    await adminClient
      .from('billing_checkout_orders')
      .update({ status: 'failed', updated_at: new Date().toISOString() })
      .eq('order_ref', merchantOid);
  }

  await adminClient.from('billing_events').insert({
    user_id: order.user_id as string,
    provider: 'paytr',
    external_event_id: externalEventId,
    event_type: paidOk ? 'paytr.payment.succeeded' : 'paytr.payment.failed',
    tier: paidOk ? (order.tier as SubscriptionTier) : null,
    amount_cents: paidOk ? Number(order.amount_minor) : 0,
    currency: 'TRY',
    payload: { merchantOid, status, totalAmount },
  });

  res.type('text/plain').send('OK');
});

app.post('/api/billing/start-trial', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  if (auth.authMode !== 'supabase') {
    sendError(res, 403, 'SUPABASE_AUTH_REQUIRED', 'Sign in with Supabase to start a free trial.', 'Ücretsiz deneme başlatmak için giriş yapın.');
    return;
  }

  const trialEventKey = `trial:${auth.userId}`;
  const { data: prior } = await adminClient
    .from('billing_events')
    .select('id')
    .eq('external_event_id', trialEventKey)
    .maybeSingle();
  if (prior?.id) {
    sendError(res, 409, 'TRIAL_ALREADY_USED', 'Free trial has already been used for this account.', 'Bu hesap için 7 günlük ücretsiz deneme daha önce kullanılmış.');
    return;
  }

  const endsAt = new Date(Date.now() + 7 * 86_400_000).toISOString();
  const upSub = await adminClient.from('subscriptions').upsert(
    {
      user_id: auth.userId,
      tier: 'plus',
      status: 'trialing',
      billing_provider: 'stripe',
      trial_ends_at: endsAt,
      current_period_end: endsAt,
      cancel_at_period_end: true,
    },
    { onConflict: 'user_id' }
  );
  if (upSub.error && upSub.error.code === 'PGRST204') {
    await adminClient.from('subscriptions').upsert(
      {
        user_id: auth.userId,
        tier: 'plus',
        status: 'trialing',
        billing_provider: 'stripe',
        current_period_end: endsAt,
      },
      { onConflict: 'user_id' }
    );
  }

  await adminClient.from('billing_events').insert({
    user_id: auth.userId,
    provider: 'trial',
    external_event_id: trialEventKey,
    event_type: 'trial.started',
    tier: 'plus',
    amount_cents: 0,
    currency: 'USD',
    payload: { trialEndsAt: endsAt },
  });

  // Non-blocking in-app notification for the trial start (ignores if migration 014 isn't applied yet)
  await adminClient
    .from('notifications')
    .insert({
      user_id: auth.userId,
      category: 'billing',
      title_tr: '7 günlük Plus denemen başladı',
      title_en: 'Your 7-day Plus trial started',
      body_tr: `Bitiş tarihi: ${endsAt.slice(0, 10)}. Süre dolmadan önce hatırlatacağız.`,
      body_en: `Ends on ${endsAt.slice(0, 10)}. We will remind you before it ends.`,
      action_tab: 'profile',
      action_sub: 'subscription',
      dedupe_key: `trial_started:${auth.userId}`,
    })
    .then(() => {}, () => {});

  res.json({ ok: true, tier: 'plus', status: 'trialing', trialEndsAt: endsAt });
});

// Notification Center & Parent-Controlled Preferences API
app.get('/api/notifications', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!supabaseAdmin || req.auth!.authMode !== 'supabase') {
    res.json({
      ok: true,
      configured: false,
      notifications: [],
      preferences: DEFAULT_NOTIFICATION_PREFERENCES,
    });
    return;
  }
  const userId = req.auth!.userId;
  try {
    const [notifRes, prefRes] = await Promise.all([
      supabaseAdmin
        .from('notifications')
        .select(
          'id, category, title_tr, title_en, body_tr, body_en, action_tab, action_sub, action_lesson_id, dedupe_key, is_read, read_at, created_at'
        )
        .eq('user_id', userId)
        .order('created_at', { ascending: false })
        .limit(60),
      supabaseAdmin
        .from('notification_preferences')
        .select(
          'in_app_enabled, browser_push_enabled, daily_reminder_enabled, daily_reminder_time, streak_reminders, review_reminders, achievement_alerts, parent_weekly_summary, billing_reminders, quiet_hours_enabled, quiet_hours_start, quiet_hours_end'
        )
        .eq('user_id', userId)
        .maybeSingle(),
    ]);

    if (notifRes.error && (notifRes.error.code === '42P01' || notifRes.error.code === 'PGRST205')) {
      res.json({
        ok: true,
        configured: false,
        migrationPending: true,
        notifications: [],
        preferences: DEFAULT_NOTIFICATION_PREFERENCES,
      });
      return;
    }

    const notifications = (notifRes.data || []).map((row) => ({
      id: String(row.id),
      category: String(row.category),
      titleTr: String(row.title_tr),
      titleEn: String(row.title_en),
      bodyTr: String(row.body_tr),
      bodyEn: String(row.body_en),
      actionTab: row.action_tab || undefined,
      actionSub: row.action_sub || undefined,
      actionLessonId: row.action_lesson_id || undefined,
      dedupeKey: row.dedupe_key || undefined,
      isRead: Boolean(row.is_read),
      readAt: row.read_at || null,
      createdAt: String(row.created_at),
    }));

    const p = prefRes.data;
    const preferences = p
      ? sanitizeNotificationPreferences({
          inAppEnabled: Boolean(p.in_app_enabled),
          browserPushEnabled: Boolean(p.browser_push_enabled),
          dailyReminderEnabled: Boolean(p.daily_reminder_enabled),
          dailyReminderTime: String(p.daily_reminder_time),
          streakReminders: Boolean(p.streak_reminders),
          reviewReminders: Boolean(p.review_reminders),
          achievementAlerts: Boolean(p.achievement_alerts),
          parentWeeklySummary: Boolean(p.parent_weekly_summary),
          billingReminders: Boolean(p.billing_reminders),
          quietHoursEnabled: Boolean(p.quiet_hours_enabled),
          quietHoursStart: String(p.quiet_hours_start),
          quietHoursEnd: String(p.quiet_hours_end),
        })
      : { ...DEFAULT_NOTIFICATION_PREFERENCES };

    res.json({ ok: true, configured: true, notifications, preferences });
  } catch {
    res.json({
      ok: true,
      configured: false,
      notifications: [],
      preferences: DEFAULT_NOTIFICATION_PREFERENCES,
    });
  }
});

app.post('/api/notifications/read', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!supabaseAdmin || req.auth!.authMode !== 'supabase') {
    res.json({ ok: true, configured: false });
    return;
  }
  const userId = req.auth!.userId;
  const markAll = Boolean(req.body?.all);
  const singleId = sanitizeText(req.body?.id, 80);
  const nowIso = new Date().toISOString();

  try {
    if (markAll) {
      await supabaseAdmin
        .from('notifications')
        .update({ is_read: true, read_at: nowIso })
        .eq('user_id', userId)
        .eq('is_read', false);
    } else if (isUuid(singleId)) {
      await supabaseAdmin
        .from('notifications')
        .update({ is_read: true, read_at: nowIso })
        .eq('user_id', userId)
        .eq('id', singleId);
    }
    res.json({ ok: true, configured: true });
  } catch {
    res.json({ ok: false, configured: false });
  }
});

app.put('/api/notifications/preferences', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!supabaseAdmin || req.auth!.authMode !== 'supabase') {
    res.json({ ok: true, configured: false });
    return;
  }
  const prefs = sanitizeNotificationPreferences(req.body);
  try {
    const { error } = await supabaseAdmin.from('notification_preferences').upsert(
      {
        user_id: req.auth!.userId,
        in_app_enabled: prefs.inAppEnabled,
        browser_push_enabled: prefs.browserPushEnabled,
        daily_reminder_enabled: prefs.dailyReminderEnabled,
        daily_reminder_time: prefs.dailyReminderTime,
        streak_reminders: prefs.streakReminders,
        review_reminders: prefs.reviewReminders,
        achievement_alerts: prefs.achievementAlerts,
        parent_weekly_summary: prefs.parentWeeklySummary,
        billing_reminders: prefs.billingReminders,
        quiet_hours_enabled: prefs.quietHoursEnabled,
        quiet_hours_start: prefs.quietHoursStart,
        quiet_hours_end: prefs.quietHoursEnd,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    );
    if (error) {
      res.json({ ok: false, configured: false, migrationPending: true });
      return;
    }
    res.json({ ok: true, configured: true, preferences: prefs });
  } catch {
    res.json({ ok: false, configured: false });
  }
});

app.delete('/api/notifications/:id', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  if (!supabaseAdmin || req.auth!.authMode !== 'supabase') {
    res.json({ ok: true, configured: false });
    return;
  }
  const id = sanitizeText(req.params.id, 80);
  if (!isUuid(id)) {
    res.json({ ok: true, configured: true });
    return;
  }
  try {
    await supabaseAdmin
      .from('notifications')
      .delete()
      .eq('user_id', req.auth!.userId)
      .eq('id', id);
    res.json({ ok: true, configured: true });
  } catch {
    res.json({ ok: false, configured: false });
  }
});

app.post('/api/billing/checkout-session', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const auth = req.auth!;
  const plan: SubscriptionTier = req.body?.plan === 'pro' ? 'pro' : 'plus';
  const interval: 'monthly' | 'annual' = req.body?.interval === 'monthly' ? 'monthly' : 'annual';
  const founding = Boolean(req.body?.founding) && interval === 'annual';
  const priceId =
    plan === 'pro'
      ? founding && STRIPE_PRICE_PRO_FOUNDING
        ? STRIPE_PRICE_PRO_FOUNDING
        : interval === 'annual' && STRIPE_PRICE_PRO_ANNUAL
          ? STRIPE_PRICE_PRO_ANNUAL
          : STRIPE_PRICE_PRO_MONTHLY
      : founding && STRIPE_PRICE_PLUS_FOUNDING
        ? STRIPE_PRICE_PLUS_FOUNDING
        : interval === 'annual' && STRIPE_PRICE_PLUS_ANNUAL
          ? STRIPE_PRICE_PLUS_ANNUAL
          : STRIPE_PRICE_PLUS_MONTHLY;

  if (!STRIPE_SECRET_KEY || !priceId) {
    sendError(
      res,
      503,
      'STRIPE_NOT_CONFIGURED',
      'Stripe secret key or price ID is not configured on the server.',
      'Canlı ödeme için sunucuda STRIPE_SECRET_KEY ve plan fiyat kimliği tanımlanmalıdır.'
    );
    return;
  }

  const origin = PUBLIC_APP_URL || `${req.protocol}://${req.get('host') || 'localhost:3000'}`;
  const body = new URLSearchParams({
    mode: 'subscription',
    'line_items[0][price]': priceId,
    'line_items[0][quantity]': '1',
    client_reference_id: auth.userId,
    customer_email: auth.email || '',
    'metadata[user_id]': auth.userId,
    'metadata[tier]': plan,
    'metadata[interval]': interval,
    'metadata[founding]': founding ? 'true' : 'false',
    'subscription_data[metadata][user_id]': auth.userId,
    'subscription_data[metadata][tier]': plan,
    'subscription_data[metadata][interval]': interval,
    'subscription_data[metadata][founding]': founding ? 'true' : 'false',
    success_url: `${origin}/?billing=success&plan=${plan}&interval=${interval}`,
    cancel_url: `${origin}/?billing=cancelled`,
  });

  const stripeRes = await fetch('https://api.stripe.com/v1/checkout/sessions', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${STRIPE_SECRET_KEY}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: body.toString(),
  });
  const stripeJson = (await stripeRes.json()) as { url?: string; error?: { message?: string } };
  if (!stripeRes.ok || !stripeJson.url) {
    sendError(
      res,
      502,
      'STRIPE_SESSION_FAILED',
      stripeJson.error?.message || 'Could not create Stripe checkout session.',
      'Stripe ödeme oturumu başlatılamadı.'
    );
    return;
  }

  res.json({ ok: true, url: stripeJson.url });
});

// Live Weekly League Standings (Supabase + Child Leaderboard Privacy Guard)
app.get('/api/social/league', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;

  const { data: callerParental } = await adminClient
    .from('parental_controls')
    .select('hide_public_leaderboards')
    .eq('user_id', auth.userId)
    .maybeSingle();

  if (callerParental?.hide_public_leaderboards) {
    res.json({
      ok: true,
      leagueHiddenByParentalControl: true,
      leagueTier: 'bronze',
      userRank: null,
      standings: [],
    });
    return;
  }

  const weekAgoIso = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [profilesRes, streaksRes, xpEventsRes, hiddenRes] = await Promise.all([
    adminClient.from('user_profiles').select('user_id, display_name, total_xp, current_cefr_level, age_group').limit(200),
    adminClient.from('daily_streaks').select('user_id, current_streak').limit(200),
    adminClient.from('xp_events').select('user_id, xp_amount').gte('created_at', weekAgoIso).limit(2000),
    adminClient.from('parental_controls').select('user_id, hide_public_leaderboards').eq('hide_public_leaderboards', true),
  ]);

  const hiddenSet = new Set((hiddenRes.data || []).map((r) => r.user_id as string));
  const streakMap = new Map((streaksRes.data || []).map((s) => [s.user_id as string, Number(s.current_streak) || 0]));
  const weeklyMap = new Map<string, number>();
  for (const evt of xpEventsRes.data || []) {
    const uid = evt.user_id as string;
    weeklyMap.set(uid, (weeklyMap.get(uid) || 0) + (Number(evt.xp_amount) || 0));
  }

  const rows = (profilesRes.data || [])
    .filter((p) => !hiddenSet.has(p.user_id as string))
    .map((p) => {
      const uid = p.user_id as string;
      const rawName = sanitizeText(p.display_name, 50) || 'Kaşif';
      const weeklyXp = weeklyMap.get(uid) || 0;
      const totalXp = Number(p.total_xp) || 0;
      return {
        userId: uid,
        displayName: uid === auth.userId ? rawName : rawName.split(' ')[0].slice(0, 14),
        cefrLevel: (p.current_cefr_level as string) || 'A1',
        weeklyXp,
        totalXp,
        streak: streakMap.get(uid) || 0,
        isCurrentUser: uid === auth.userId,
      };
    })
    .sort((a, b) => (b.weeklyXp !== a.weeklyXp ? b.weeklyXp - a.weeklyXp : b.totalXp - a.totalXp))
    .slice(0, 25)
    .map((r, idx) => ({ ...r, rank: idx + 1 }));

  const callerEntry = rows.find((r) => r.isCurrentUser);
  const callerWeekly = callerEntry?.weeklyXp ?? (weeklyMap.get(auth.userId) || 0);
  const leagueTier = callerWeekly >= 400 ? 'diamond' : callerWeekly >= 180 ? 'gold' : callerWeekly >= 60 ? 'silver' : 'bronze';

  res.json({
    ok: true,
    leagueHiddenByParentalControl: false,
    leagueTier,
    userRank: callerEntry?.rank || null,
    standings: rows,
  });
});

// Viral Referrals (Generates OGR-XXXXXX code + Atomic Dual +50 XP Redemption)
app.get('/api/social/referral', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;

  const existing = await adminClient
    .from('referral_codes')
    .select('code, redeemed_count, created_at')
    .eq('user_id', auth.userId)
    .maybeSingle();

  if (existing.error?.code === 'PGRST205') {
    res.json({ ok: true, migration006Required: true, code: null, redeemedCount: 0, alreadyRedeemedByMe: false });
    return;
  }

  let code = existing.data?.code as string | undefined;
  let redeemedCount = Number(existing.data?.redeemed_count) || 0;

  if (!code) {
    const randSuffix = crypto.randomBytes(3).toString('hex').toUpperCase();
    code = `OGR-${randSuffix}`;
    const ins = await adminClient
      .from('referral_codes')
      .upsert({ user_id: auth.userId, code, redeemed_count: 0 }, { onConflict: 'user_id' })
      .select('code, redeemed_count')
      .single();
    if (!ins.error && ins.data) {
      code = ins.data.code as string;
      redeemedCount = Number(ins.data.redeemed_count) || 0;
    }
  }

  const { data: myRedeem } = await adminClient
    .from('referral_redemptions')
    .select('id, code')
    .eq('referred_user_id', auth.userId)
    .maybeSingle();

  res.json({
    ok: true,
    migration006Required: false,
    code,
    redeemedCount,
    alreadyRedeemedByMe: Boolean(myRedeem?.id),
  });
});

app.post('/api/social/referral/redeem', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  const code = sanitizeText(req.body?.code, 24).toUpperCase();

  if (!/^OGR-[A-Z0-9]{4,12}$/.test(code)) {
    sendError(res, 400, 'INVALID_REFERRAL_CODE', 'Invalid invitation code format.', 'Davet kodu formatı geçersiz (örn: OGR-1A2B3C).');
    return;
  }

  const { data: refRow, error: refErr } = await adminClient
    .from('referral_codes')
    .select('user_id, code, redeemed_count')
    .eq('code', code)
    .maybeSingle();

  if (refErr?.code === 'PGRST205') {
    sendError(res, 503, 'MIGRATION_006_REQUIRED', 'Run migration 006 first.', 'Davet sistemi için 006 migration uygulanmalıdır.');
    return;
  }
  if (!refRow?.user_id) {
    sendError(res, 404, 'REFERRAL_NOT_FOUND', 'Invitation code not found.', 'Bu davet kodu bulunamadı.');
    return;
  }
  if (refRow.user_id === auth.userId) {
    sendError(res, 400, 'SELF_REFERRAL_FORBIDDEN', 'You cannot redeem your own code.', 'Kendi davet kodunuzu kullanamazsınız.');
    return;
  }

  const { error: redErr } = await adminClient.from('referral_redemptions').insert({
    referrer_user_id: refRow.user_id,
    referred_user_id: auth.userId,
    code,
    reward_granted: true,
  });
  if (redErr) {
    if (redErr.code === '23505') {
      sendError(res, 409, 'ALREADY_REDEEMED', 'You have already redeemed a referral code.', 'Daha önce bir davet kodu kullandınız.');
      return;
    }
    console.error('[/api/social/referral/redeem] insert error:', redErr.message);
    sendError(
      res,
      500,
      'REFERRAL_FAILED',
      IS_PROD ? 'Referral code could not be redeemed.' : redErr.message,
      'Davet kodu uygulanamadı.'
    );
    return;
  }

  // Award +50 atomic XP to both learner and referrer
  const [mine, friend] = await Promise.all([
    awardXpServerSide(adminClient, {
      userId: auth.userId,
      sourceType: 'referral_bonus',
      sourceId: `redeem:${code}`,
      xpAmount: 50,
      idempotencyKey: `ref_in:${auth.userId}`,
      metadata: { code, role: 'referred' },
    }),
    awardXpServerSide(adminClient, {
      userId: refRow.user_id as string,
      sourceType: 'referral_bonus',
      sourceId: `invite:${auth.userId}`,
      xpAmount: 50,
      idempotencyKey: `ref_out:${refRow.user_id}:${auth.userId}`,
      metadata: { code, role: 'referrer', referredUserId: auth.userId },
    }),
    adminClient
      .from('referral_codes')
      .update({ redeemed_count: (Number(refRow.redeemed_count) || 0) + 1 })
      .eq('user_id', refRow.user_id),
  ]);

  const snapshot = await buildAuthoritativeLearningState(adminClient, auth.userId);
  res.json({
    ok: true,
    xpAwarded: mine.xpAwarded,
    referrerXpAwarded: friend.xpAwarded,
    state: snapshot,
  });
});

// B2B2C Schools & Classrooms (Student join + Teacher/Admin creation & assignments)
app.get('/api/classrooms/my', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;

  const { data: memberships, error: memErr } = await adminClient
    .from('classroom_members')
    .select('classroom_id, member_role, joined_at')
    .eq('user_id', auth.userId);

  if (memErr?.code === 'PGRST205') {
    res.json({ ok: true, migration006Required: true, classrooms: [] });
    return;
  }

  const roomIds = (memberships || []).map((m) => m.classroom_id as string);
  if (roomIds.length === 0) {
    res.json({ ok: true, migration006Required: false, classrooms: [] });
    return;
  }

  const [roomsRes, assignRes] = await Promise.all([
    adminClient.from('classrooms').select('*').in('id', roomIds).eq('is_active', true),
    adminClient.from('classroom_assignments').select('*').in('classroom_id', roomIds).order('created_at', { ascending: false }),
  ]);

  const assignMap = new Map<string, Array<Record<string, unknown>>>();
  for (const a of assignRes.data || []) {
    const cid = a.classroom_id as string;
    const arr = assignMap.get(cid) || [];
    arr.push({
      id: a.id,
      title: a.title,
      unitSlug: a.unit_slug,
      targetXp: a.target_xp,
      dueDate: a.due_date,
    });
    assignMap.set(cid, arr);
  }

  const classrooms = (roomsRes.data || []).map((r) => ({
    id: r.id,
    schoolName: r.school_name,
    className: r.class_name,
    joinCode: r.join_code,
    cefrLevel: r.cefr_level,
    seatLimit: r.seat_limit,
    assignments: assignMap.get(r.id as string) || [],
  }));

  res.json({ ok: true, migration006Required: false, classrooms });
});

app.post('/api/classrooms/join', requireAuth, async (req: AuthenticatedRequest, res: Response) => {
  const adminClient = requireServiceRole(res);
  if (!adminClient) return;
  const auth = req.auth!;
  const joinCode = sanitizeText(req.body?.joinCode, 16).toUpperCase().replace(/[^A-Z0-9-]/g, '');

  if (joinCode.length < 4) {
    sendError(res, 400, 'INVALID_JOIN_CODE', 'Enter a valid classroom join code.', 'Geçerli bir sınıf katılım kodu girin.');
    return;
  }

  const { data: room, error: roomErr } = await adminClient
    .from('classrooms')
    .select('id, school_name, class_name, seat_limit, is_active')
    .eq('join_code', joinCode)
    .maybeSingle();

  if (roomErr?.code === 'PGRST205') {
    sendError(res, 503, 'MIGRATION_006_REQUIRED', 'Run migration 006 first.', 'Sınıf modülü için 006 migration uygulanmalıdır.');
    return;
  }
  if (!room || !room.is_active) {
    sendError(res, 404, 'CLASSROOM_NOT_FOUND', 'Classroom code not found or inactive.', 'Sınıf kodu bulunamadı veya aktif değil.');
    return;
  }

  const { count } = await adminClient
    .from('classroom_members')
    .select('id', { count: 'exact', head: true })
    .eq('classroom_id', room.id);
  if ((count || 0) >= (Number(room.seat_limit) || 40)) {
    sendError(res, 409, 'CLASSROOM_FULL', 'This classroom has reached its seat limit.', 'Bu sınıfın kontenjanı dolmuştur.');
    return;
  }

  const { error: joinErr } = await adminClient
    .from('classroom_members')
    .upsert({ classroom_id: room.id, user_id: auth.userId, member_role: 'student' }, { onConflict: 'classroom_id,user_id' });
  if (joinErr) {
    sendError(res, 500, 'JOIN_FAILED', joinErr.message, 'Sınıfa katılınamadı.');
    return;
  }

  res.json({ ok: true, classroomId: room.id, schoolName: room.school_name, className: room.class_name });
});

app.get(
  '/api/admin/classrooms',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (_req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const { data: rooms, error } = await adminClient
      .from('classrooms')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (error?.code === 'PGRST205') {
      res.json({ ok: true, migration006Required: true, classrooms: [] });
      return;
    }
    if (error) {
      sendError(res, 500, 'DB_ERROR', error.message, 'Sınıflar yüklenemedi.');
      return;
    }

    const ids = (rooms || []).map((r) => r.id as string);
    const [membersRes, assignRes] = ids.length
      ? await Promise.all([
          adminClient.from('classroom_members').select('classroom_id').in('classroom_id', ids),
          adminClient.from('classroom_assignments').select('*').in('classroom_id', ids).order('created_at', { ascending: false }),
        ])
      : [{ data: [] }, { data: [] }];

    const memberCount = new Map<string, number>();
    for (const m of membersRes.data || []) {
      const cid = m.classroom_id as string;
      memberCount.set(cid, (memberCount.get(cid) || 0) + 1);
    }
    const assignMap = new Map<string, Array<Record<string, unknown>>>();
    for (const a of assignRes.data || []) {
      const cid = a.classroom_id as string;
      const arr = assignMap.get(cid) || [];
      arr.push({
        id: a.id,
        title: a.title,
        unitSlug: a.unit_slug,
        targetXp: a.target_xp,
        dueDate: a.due_date,
      });
      assignMap.set(cid, arr);
    }

    res.json({
      ok: true,
      migration006Required: false,
      classrooms: (rooms || []).map((r) => ({
        id: r.id,
        schoolName: r.school_name,
        className: r.class_name,
        joinCode: r.join_code,
        cefrLevel: r.cefr_level,
        seatLimit: r.seat_limit,
        memberCount: memberCount.get(r.id as string) || 0,
        assignments: assignMap.get(r.id as string) || [],
      })),
    });
  }
);

app.post(
  '/api/admin/classrooms',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const schoolName = sanitizeText(req.body?.schoolName, 120);
    const className = sanitizeText(req.body?.className, 120);
    const cefrLevel = sanitizeCefrLevel(req.body?.cefrLevel);
    const seatLimit = Math.max(5, Math.min(500, Number(req.body?.seatLimit) || 40));

    if (schoolName.length < 2 || className.length < 2) {
      sendError(res, 400, 'INVALID_CLASSROOM', 'School name and class name are required.', 'Okul adı ve sınıf adı zorunludur.');
      return;
    }

    const joinCode = `CLS-${crypto.randomBytes(2).toString('hex').toUpperCase()}${crypto.randomInt(10, 99)}`;
    const { data, error } = await adminClient
      .from('classrooms')
      .insert({
        owner_user_id: auth.userId,
        school_name: schoolName,
        class_name: className,
        join_code: joinCode,
        cefr_level: cefrLevel,
        seat_limit: seatLimit,
      })
      .select('*')
      .single();

    if (error?.code === 'PGRST205') {
      sendError(res, 503, 'MIGRATION_006_REQUIRED', 'Run migration 006 first.', 'Sınıf oluşturmak için 006 migration uygulanmalıdır.');
      return;
    }
    if (error) {
      sendError(res, 500, 'CREATE_FAILED', error.message, 'Sınıf oluşturulamadı.');
      return;
    }

    await writeAdminAuditLog({
      actorUserId: auth.userId,
      actorEmail: auth.email,
      action: 'classroom.created',
      targetType: 'classroom',
      targetId: data.id,
      details: { schoolName, className, joinCode, cefrLevel },
      req,
    });

    res.json({ ok: true, classroom: data });
  }
);

app.post(
  '/api/admin/classrooms/:id/assignments',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;
    const classroomId = sanitizeText(req.params.id, 64);
    const title = sanitizeText(req.body?.title, 140);
    const unitSlug = sanitizeText(req.body?.unitSlug, 80) || null;
    const targetXp = Math.max(10, Math.min(1000, Number(req.body?.targetXp) || 50));
    const dueDate = sanitizeText(req.body?.dueDate, 20) || null;

    if (!isUuid(classroomId) || title.length < 2) {
      sendError(res, 400, 'INVALID_ASSIGNMENT', 'Classroom ID and assignment title required.', 'Sınıf ve ödev başlığı zorunludur.');
      return;
    }

    const { data, error } = await adminClient
      .from('classroom_assignments')
      .insert({
        classroom_id: classroomId,
        title,
        unit_slug: unitSlug,
        target_xp: targetXp,
        due_date: dueDate,
        created_by: auth.userId,
      })
      .select('*')
      .single();

    if (error) {
      sendError(res, 500, 'ASSIGNMENT_FAILED', error.message, 'Sınıf ödevi oluşturulamadı.');
      return;
    }

    res.json({ ok: true, assignment: data });
  }
);

// Funnel Product Telemetry Ingestion (Anonymous-safe or Authenticated)
const ALLOWED_TELEMETRY_EVENTS = new Set([
  'onboarding_completed',
  'first_lesson_started',
  'lesson_completed',
  'speaking_practiced',
  'paywall_viewed',
  'trial_started',
  'checkout_clicked',
  'referral_shared',
  'referral_redeemed',
  'pwa_installed',
  'classroom_joined',
]);

app.post('/api/telemetry/event', async (req: Request, res: Response) => {
  const burst = checkWindowRate(telemetryIpBurstMap, hashIp(req.ip || 'unknown'), 40);
  if (!burst.allowed) {
    res.setHeader('Retry-After', String(burst.retryAfterSec));
    sendError(
      res,
      429,
      'RATE_LIMITED',
      'Too many telemetry events. Please slow down.',
      'Çok fazla olay gönderildi. Lütfen biraz bekleyin.'
    );
    return;
  }

  const eventName = sanitizeText(req.body?.eventName, 80);
  if (!ALLOWED_TELEMETRY_EVENTS.has(eventName)) {
    res.json({ ok: false, ignored: true });
    return;
  }
  if (!supabaseAdmin) {
    res.json({ ok: true, persisted: false });
    return;
  }

  let userId: string | null = null;
  const header = req.headers.authorization || '';
  const match = /^Bearer\s+(.+)$/i.exec(header);
  if (match && SUPABASE_CONFIGURED) {
    const authCtx = await verifySupabaseJwt(match[1].trim());
    if (authCtx?.userId && isUuid(authCtx.userId)) userId = authCtx.userId;
  }
  const anonymousId = sanitizeText(req.body?.anonymousId, 64) || null;
  const properties = sanitizeTelemetryProperties(req.body?.properties);

  const { error: insertErr } = await supabaseAdmin.from('product_events').insert({
    user_id: userId,
    anonymous_id: anonymousId,
    event_name: eventName,
    properties,
  });
  if (insertErr) {
    console.error('[/api/telemetry/event] insert error:', insertErr.message);
    res.json({ ok: false, persisted: false });
    return;
  }

  res.json({ ok: true, persisted: true });
});

// Investor Data Room Metrics (Admin only — real DAU/WAU/MAU, Retention Funnel, Monetization & Unit Cost KPIs)
app.get(
  '/api/admin/investor-metrics',
  requireAuth,
  requireRole(['admin']),
  async (_req: AuthenticatedRequest, res: Response) => {
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;

    const todayStr = getUtcDateStr();
    const sevenDaysAgo = new Date(Date.now() - 7 * 86_400_000).toISOString().slice(0, 10);
    const thirtyDaysAgo = new Date(Date.now() - 30 * 86_400_000).toISOString().slice(0, 10);

    const [
      totalLearnersRes,
      onboardedRes,
      lessonLearnersRes,
      dauRes,
      wauRes,
      mauRes,
      subsRes,
      ttsCacheRes,
      referralsRes,
      classroomsRes,
      eventsRes,
    ] = await Promise.all([
      adminClient.from('users').select('id', { count: 'exact', head: true }).eq('role', 'learner'),
      adminClient.from('user_profiles').select('user_id', { count: 'exact', head: true }).eq('onboarding_completed', true),
      adminClient.from('user_progress').select('user_id').eq('status', 'completed'),
      adminClient.from('daily_streaks').select('user_id', { count: 'exact', head: true }).eq('last_active_date', todayStr),
      adminClient.from('daily_streaks').select('user_id', { count: 'exact', head: true }).gte('last_active_date', sevenDaysAgo),
      adminClient.from('daily_streaks').select('user_id', { count: 'exact', head: true }).gte('last_active_date', thirtyDaysAgo),
      adminClient.from('subscriptions').select('tier, status'),
      adminClient.from('tts_audio_cache').select('hit_count'),
      adminClient.from('referral_redemptions').select('id', { count: 'exact', head: true }),
      adminClient.from('classrooms').select('id', { count: 'exact', head: true }),
      adminClient.from('product_events').select('event_name').gte('created_at', new Date(Date.now() - 30 * 86_400_000).toISOString()),
    ]);

    const totalLearners = totalLearnersRes.count || 0;
    const onboardedCount = onboardedRes.count || 0;
    const uniqueLessonCompleters = new Set((lessonLearnersRes.data || []).map((r) => r.user_id as string)).size;
    const subRows = subsRes.data || [];
    const activeTrials = subRows.filter((s) => s.status === 'trialing').length;
    const paidSubs = subRows.filter((s) => s.status === 'active' && (s.tier === 'plus' || s.tier === 'pro')).length;

    const ttsEntries = ttsCacheRes.error ? [] : ttsCacheRes.data || [];
    const ttsHits = ttsEntries.reduce((acc, r) => acc + Math.max(0, (Number(r.hit_count) || 1) - 1), 0);

    const eventCounts: Record<string, number> = {};
    if (!eventsRes.error) {
      for (const e of eventsRes.data || []) {
        const name = e.event_name as string;
        eventCounts[name] = (eventCounts[name] || 0) + 1;
      }
    }

    const migration006Ready = !ttsCacheRes.error && !referralsRes.error && !classroomsRes.error && !eventsRes.error;

    res.json({
      ok: true,
      migration006Ready,
      kpis: {
        totalLearners,
        onboardedCount,
        uniqueLessonCompleters,
        dau: dauRes.count || 0,
        wau: wauRes.count || 0,
        mau: mauRes.count || 0,
        dauMauRatio: (mauRes.count || 0) > 0 ? Math.round(((dauRes.count || 0) / (mauRes.count || 1)) * 100) : 0,
        activationRate: totalLearners > 0 ? Math.round((uniqueLessonCompleters / totalLearners) * 100) : 0,
        activeTrials,
        paidSubscriptions: paidSubs,
        paidConversionRate: totalLearners > 0 ? Number(((paidSubs / totalLearners) * 100).toFixed(1)) : 0,
        referralRedemptions: referralsRes.error ? 0 : referralsRes.count || 0,
        classroomsCount: classroomsRes.error ? 0 : classroomsRes.count || 0,
        ttsCachedPhrases: ttsEntries.length,
        ttsApiCallsSaved: ttsHits,
      },
      eventCounts30d: eventCounts,
    });
  }
);

// AI Curriculum Unit & Lesson Generator (Admin & Content Editor — saves draft directly to Supabase!)
app.post(
  '/api/admin/ai/generate-unit',
  requireAuth,
  requireRole(['admin', 'content_editor']),
  async (req: AuthenticatedRequest, res: Response) => {
    if (!getApiKeyOrFail(res)) return;
    const adminClient = requireServiceRole(res);
    if (!adminClient) return;
    const auth = req.auth!;

    const cefrLevel = sanitizeCefrLevel(req.body?.cefrLevel);
    const topic = sanitizeText(req.body?.topic, 160);
    const saveAsDraft = req.body?.saveAsDraft !== false;

    if (topic.length < 3) {
      sendError(res, 400, 'INVALID_TOPIC', 'Enter a topic at least 3 characters long.', 'En az 3 karakterlik bir ünite konusu girin.');
      return;
    }

    const prompt = `Create a structured ${cefrLevel} English learning unit for Turkish learners about: "${topic}".
Include 1 unit summary, 4 high-frequency vocabulary items with phonetic IPA and Turkish translations, and 2 short lessons (each with 2 interactive multiple_choice or fill_blank exercises, answer keys, 3 options each, and helpful Turkish explanations).
Keep English natural and Turkish idiomatic. Return valid JSON matching the schema.`;

    try {
      const interaction = await ai.interactions.create({
        model: TEXT_MODEL,
        input: prompt,
        response_format: {
          type: 'text',
          mime_type: 'application/json',
          schema: {
            type: 'object',
            properties: {
              titleEn: { type: 'string' },
              titleTr: { type: 'string' },
              objectiveEn: { type: 'string' },
              objectiveTr: { type: 'string' },
              vocabulary: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    term: { type: 'string' },
                    translationTr: { type: 'string' },
                    phonetic: { type: 'string' },
                    partOfSpeech: { type: 'string' },
                    exampleEn: { type: 'string' },
                    exampleTr: { type: 'string' },
                  },
                  required: ['term', 'translationTr', 'phonetic', 'partOfSpeech', 'exampleEn', 'exampleTr'],
                },
              },
              lessons: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    titleEn: { type: 'string' },
                    titleTr: { type: 'string' },
                    lessonType: { type: 'string' },
                    xpReward: { type: 'integer' },
                    exercises: {
                      type: 'array',
                      items: {
                        type: 'object',
                        properties: {
                          type: { type: 'string' },
                          promptEn: { type: 'string' },
                          promptTr: { type: 'string' },
                          answerKey: { type: 'string' },
                          options: { type: 'array', items: { type: 'string' } },
                          explanationTr: { type: 'string' },
                        },
                        required: ['type', 'promptEn', 'promptTr', 'answerKey', 'options', 'explanationTr'],
                      },
                    },
                  },
                  required: ['titleEn', 'titleTr', 'lessonType', 'xpReward', 'exercises'],
                },
              },
            },
            required: ['titleEn', 'titleTr', 'objectiveEn', 'objectiveTr', 'vocabulary', 'lessons'],
          },
        },
        store: false,
      });

      const raw = extractInteractionText(interaction);
      if (!raw) {
        sendError(res, 502, 'AI_EMPTY', 'AI curriculum generator returned empty output.', 'AI ünite üretici boş yanıt döndürdü.');
        return;
      }

      const generated = JSON.parse(raw) as {
        titleEn: string;
        titleTr: string;
        objectiveEn: string;
        objectiveTr: string;
        vocabulary: Array<{ term: string; translationTr: string; phonetic: string; partOfSpeech: string; exampleEn: string; exampleTr: string }>;
        lessons: Array<{
          titleEn: string;
          titleTr: string;
          lessonType: string;
          xpReward: number;
          exercises: Array<{ type: string; promptEn: string; promptTr: string; answerKey: string; options: string[]; explanationTr: string }>;
        }>;
      };

      let savedUnitId: string | null = null;
      if (saveAsDraft) {
        const courseSlug =
          cefrLevel === 'Pre-A1' ? 'english-pre-a1-core' : cefrLevel === 'A2' ? 'english-a2-preview' : 'english-a1-core';
        const { data: courseRow } = await adminClient.from('courses').select('id').eq('slug', courseSlug).maybeSingle();
        if (courseRow?.id) {
          const { count: unitCount } = await adminClient
            .from('units')
            .select('id', { count: 'exact', head: true })
            .eq('course_id', courseRow.id);
          const unitSlug = `ai_${cefrLevel.toLowerCase()}_${crypto.randomBytes(3).toString('hex')}`;
          const { data: unitRow, error: uErr } = await adminClient
            .from('units')
            .insert({
              course_id: courseRow.id,
              slug: unitSlug,
              unit_number: (unitCount || 0) + 1,
              title_en: sanitizeText(generated.titleEn, 160),
              title_tr: sanitizeText(generated.titleTr, 160),
              objective_en: sanitizeText(generated.objectiveEn, 300),
              objective_tr: sanitizeText(generated.objectiveTr, 300),
              is_published: false,
            })
            .select('id')
            .single();
          if (!uErr && unitRow?.id) {
            savedUnitId = unitRow.id as string;

            const { data: enLang } = await adminClient.from('languages').select('id').eq('code', 'en').maybeSingle();
            if (enLang?.id && Array.isArray(generated.vocabulary)) {
              await adminClient.from('vocabulary').insert(
                generated.vocabulary.slice(0, 6).map((v) => ({
                  language_id: enLang.id,
                  unit_id: savedUnitId,
                  slug: `${unitSlug}_${sanitizeText(v.term, 30).toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
                  term: sanitizeText(v.term, 80),
                  translation_tr: sanitizeText(v.translationTr, 120),
                  phonetic: sanitizeText(v.phonetic, 60),
                  part_of_speech: sanitizeText(v.partOfSpeech, 30) || 'noun',
                  example_en: sanitizeText(v.exampleEn, 240),
                  example_tr: sanitizeText(v.exampleTr, 240),
                  difficulty: 1,
                  is_published: false,
                }))
              );
            }

            const allowedLessonTypes = ['vocabulary', 'grammar', 'listening', 'reading', 'writing', 'speaking', 'mixed'];
            const allowedExTypes = ['multiple_choice', 'fill_blank', 'translation'];
            for (let li = 0; li < (generated.lessons || []).slice(0, 3).length; li++) {
              const l = generated.lessons[li];
              const { data: lRow } = await adminClient
                .from('lessons')
                .insert({
                  unit_id: savedUnitId,
                  slug: `${unitSlug}_l${li + 1}`,
                  lesson_number: li + 1,
                  lesson_type: allowedLessonTypes.includes(l.lessonType) ? l.lessonType : 'mixed',
                  title_en: sanitizeText(l.titleEn, 160),
                  title_tr: sanitizeText(l.titleTr, 160),
                  xp_reward: Math.max(15, Math.min(50, Number(l.xpReward) || 25)),
                  estimated_minutes: 5,
                  is_published: false,
                })
                .select('id')
                .single();

              if (lRow?.id && Array.isArray(l.exercises)) {
                for (let ei = 0; ei < l.exercises.slice(0, 4).length; ei++) {
                  const ex = l.exercises[ei];
                  const { data: exRow } = await adminClient
                    .from('exercises')
                    .insert({
                      lesson_id: lRow.id,
                      exercise_order: ei + 1,
                      exercise_type: allowedExTypes.includes(ex.type) ? ex.type : 'multiple_choice',
                      prompt_en: sanitizeText(ex.promptEn, 300),
                      prompt_tr: sanitizeText(ex.promptTr, 300),
                      answer_key: sanitizeText(ex.answerKey, 160),
                      explanation_tr: sanitizeText(ex.explanationTr, 300),
                      difficulty: 1,
                    })
                    .select('id')
                    .single();
                  if (exRow?.id && Array.isArray(ex.options)) {
                    await adminClient.from('exercise_options').insert(
                      ex.options.slice(0, 4).map((opt, oi) => ({
                        exercise_id: exRow.id,
                        label: sanitizeText(opt, 120),
                        is_correct: opt.trim().toLowerCase() === (ex.answerKey || '').trim().toLowerCase(),
                        sort_order: oi + 1,
                      }))
                    );
                  }
                }
              }
            }

            await writeAdminAuditLog({
              actorUserId: auth.userId,
              actorEmail: auth.email,
              action: 'ai.unit_generated',
              targetType: 'unit',
              targetId: savedUnitId,
              details: { cefrLevel, topic, lessonsCount: generated.lessons?.length || 0 },
              req,
            });
          }
        }
      }

      res.json({ ok: true, savedUnitId, unit: generated });
    } catch (err) {
      const mapped = mapGeminiError(err);
      sendError(res, mapped.status, mapped.code, mapped.en, mapped.tr);
    }
  }
);

// Reject unknown API routes with JSON instead of HTML fallback.
app.use('/api', (_req, res) => {
  sendError(res, 404, 'NOT_FOUND', 'API endpoint not found.', 'API uç noktası bulunamadı.');
});

// Mount Vite in development or serve built static files in production.
async function startServer() {
  const httpServer = http.createServer(app);

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: { server: httpServer },
        hmr: process.env.DISABLE_HMR === 'true' ? false : { server: httpServer },
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.use((req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      const indexFile = path.join(distPath, 'index.html');
      if (fs.existsSync(indexFile)) {
        res.sendFile(indexFile);
      } else {
        next();
      }
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`ÖGRENGO server listening on http://localhost:${PORT} (auth: ${SUPABASE_CONFIGURED ? 'supabase' : 'local_preview'})`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ÖGRENGO server:', err);
  process.exit(1);
});
