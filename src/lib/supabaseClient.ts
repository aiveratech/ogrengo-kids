import { apiUrl } from './apiUrl';
import { createClient, type Session, type SupabaseClient, type User } from '@supabase/supabase-js';

export const SUPABASE_PROJECT_ID =
  (import.meta.env.VITE_SUPABASE_PROJECT_ID || 'yburocjpnfdctqhhcfmr').trim();

export const INITIAL_SUPER_ADMIN_EMAIL = 'nurullahyasarny@gmail.com';

const ALLOWED_REDIRECT_PATHS = new Set<string>(['/', '/admin', '/?recovery=1']);

function isLocalHostname(hostname: string): boolean {
  const host = hostname.toLowerCase();
  return (
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '0.0.0.0' ||
    host === '::1' ||
    host === '[::1]' ||
    host.endsWith('.local')
  );
}

/**
 * Validates and normalizes an app base URL to its origin.
 * Strictly rejects localhost/loopback addresses and non-HTTP(S) schemes so
 * verification/reset emails never contain unreachable mobile URLs.
 */
export function sanitizePublicOrigin(raw?: string | null): string {
  const value = (raw || '').trim();
  if (!value) return '';
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return '';
    if (isLocalHostname(parsed.hostname)) return '';
    return parsed.origin;
  } catch {
    return '';
  }
}

let runtimeSupabaseUrl =
  (import.meta.env.VITE_SUPABASE_URL || '').trim().replace(/\/+$/, '');

let runtimeSupabaseAnonKey =
  (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

let runtimePublicAppUrl =
  sanitizePublicOrigin(import.meta.env.VITE_PUBLIC_APP_URL);

let supabaseInstance: SupabaseClient | null = null;
let configLoadPromise: Promise<boolean> | null = null;

export function hydrateSupabaseRuntimeConfig(url: string, anonKey: string, publicAppUrl?: string) {
  const cleanUrl = (url || '').trim().replace(/\/+$/, '');
  const cleanKey = (anonKey || '').trim();
  const cleanAppUrl = sanitizePublicOrigin(publicAppUrl);

  if (cleanAppUrl && runtimePublicAppUrl !== cleanAppUrl) {
    runtimePublicAppUrl = cleanAppUrl;
  }
  if (!cleanUrl || !cleanKey) return;
  if (runtimeSupabaseUrl !== cleanUrl || runtimeSupabaseAnonKey !== cleanKey) {
    runtimeSupabaseUrl = cleanUrl;
    runtimeSupabaseAnonKey = cleanKey;
    supabaseInstance = null;
  }
}

/**
 * Centralized public application URL resolver.
 * Priority:
 *   1. VITE_PUBLIC_APP_URL (build-time) or server-provided publicAppUrl (/api/config/public)
 *   2. Current browser origin ONLY if it is NOT localhost/loopback
 *   3. Returns null if only localhost is available (letting Supabase use its Site URL)
 */
export function getPublicAppUrl(): string | null {
  if (runtimePublicAppUrl) return runtimePublicAppUrl;
  if (typeof window !== 'undefined') {
    const browserOrigin = sanitizePublicOrigin(window.location.origin);
    if (browserOrigin) return browserOrigin;
  }
  return null;
}

/**
 * Resolves a validated, allowlisted auth redirect URL for Supabase Auth emails.
 * Returns undefined when no valid non-localhost public URL is configured, so
 * Supabase falls back to its Dashboard "Site URL" instead of localhost:3000.
 */
export function resolveSafeAuthRedirectUrl(targetPathOrUrl?: string): string | undefined {
  const baseOrigin = getPublicAppUrl();
  if (!baseOrigin) return undefined;

  const raw = (targetPathOrUrl || '/').trim();
  if (!raw || raw === '/') return baseOrigin;

  // Relative allowlisted paths only (reject protocol-relative '//evil.com').
  if (raw.startsWith('/') && !raw.startsWith('//')) {
    return ALLOWED_REDIRECT_PATHS.has(raw) ? `${baseOrigin}${raw}` : baseOrigin;
  }

  // Absolute URL must strictly match our trusted public origin and allowlisted path.
  try {
    const parsed = new URL(raw);
    if (parsed.origin !== baseOrigin || isLocalHostname(parsed.hostname)) {
      return baseOrigin;
    }
    const candidatePath = `${parsed.pathname}${parsed.search}`;
    return ALLOWED_REDIRECT_PATHS.has(candidatePath) ? `${baseOrigin}${candidatePath}` : baseOrigin;
  } catch {
    return baseOrigin;
  }
}

export function getAuthRedirectDiagnostics(): {
  publicAppUrl: string | null;
  emailVerificationRedirect: string | null;
  adminVerificationRedirect: string | null;
  passwordResetRedirect: string | null;
  usingSupabaseSiteUrlFallback: boolean;
} {
  const publicAppUrl = getPublicAppUrl();
  const emailVerificationRedirect = resolveSafeAuthRedirectUrl('/') ?? null;
  const adminVerificationRedirect = resolveSafeAuthRedirectUrl('/admin') ?? null;
  const passwordResetRedirect = resolveSafeAuthRedirectUrl('/?recovery=1') ?? null;
  return {
    publicAppUrl,
    emailVerificationRedirect,
    adminVerificationRedirect,
    passwordResetRedirect,
    usingSupabaseSiteUrlFallback: !publicAppUrl,
  };
}

export function isSupabaseClientConfigured(): boolean {
  return Boolean(runtimeSupabaseUrl && runtimeSupabaseAnonKey);
}

export async function ensureSupabaseConfigLoaded(): Promise<boolean> {
  if (isSupabaseClientConfigured() && runtimePublicAppUrl) return true;
  if (configLoadPromise) return configLoadPromise;
  configLoadPromise = (async () => {
    try {
      const res = await fetch(apiUrl('/api/config/public'));
      if (!res.ok) return isSupabaseClientConfigured();
      const cfg = (await res.json()) as {
        supabaseUrl?: string;
        supabaseAnonKey?: string;
        publicAppUrl?: string;
        supabaseConfigured?: boolean;
      };
      if (cfg.supabaseConfigured && cfg.supabaseUrl && cfg.supabaseAnonKey) {
        hydrateSupabaseRuntimeConfig(cfg.supabaseUrl, cfg.supabaseAnonKey, cfg.publicAppUrl);
        return true;
      }
      if (cfg.publicAppUrl) {
        runtimePublicAppUrl = sanitizePublicOrigin(cfg.publicAppUrl);
      }
      return isSupabaseClientConfigured();
    } catch {
      return isSupabaseClientConfigured();
    } finally {
      configLoadPromise = null;
    }
  })();
  return configLoadPromise;
}

export function getSupabaseClient(): SupabaseClient | null {
  if (!isSupabaseClientConfigured()) return null;
  if (!supabaseInstance) {
    supabaseInstance = createClient(runtimeSupabaseUrl, runtimeSupabaseAnonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
        detectSessionInUrl: true,
      },
    });
  }
  return supabaseInstance;
}

export interface AuthActionResult {
  ok: boolean;
  user?: User | null;
  session?: Session | null;
  needsEmailVerification?: boolean;
  redirectUsed?: string | null;
  errorCode?: string;
  errorEn?: string;
  errorTr?: string;
}

function mapSupabaseAuthError(message: string): { code: string; en: string; tr: string } {
  const lower = (message || '').toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return {
      code: 'INVALID_CREDENTIALS',
      en: 'Email or password is incorrect.',
      tr: 'E-posta veya parola hatalı.',
    };
  }
  if (lower.includes('email not confirmed')) {
    return {
      code: 'EMAIL_NOT_CONFIRMED',
      en: 'Please verify your email address before signing in.',
      tr: 'Giriş yapmadan önce lütfen e-posta adresinizi doğrulayın.',
    };
  }
  if (lower.includes('already registered') || lower.includes('user already exists')) {
    return {
      code: 'EMAIL_ALREADY_REGISTERED',
      en: 'This email is already registered. Try signing in instead.',
      tr: 'Bu e-posta adresi zaten kayıtlı. Giriş yapmayı deneyin.',
    };
  }
  if (lower.includes('rate limit')) {
    return {
      code: 'RATE_LIMITED',
      en: 'Too many attempts. Please wait a minute and try again.',
      tr: 'Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.',
    };
  }
  if (lower.includes('password should be')) {
    return {
      code: 'WEAK_PASSWORD',
      en: 'Password must be at least 8 characters long.',
      tr: 'Parola en az 8 karakter uzunluğunda olmalıdır.',
    };
  }
  if (lower.includes('redirect')) {
    return {
      code: 'INVALID_REDIRECT_URL',
      en: 'Redirect URL is not allowed in Supabase Auth URL Configuration.',
      tr: 'Yönlendirme adresi Supabase Auth URL yapılandırmasında izinli değil.',
    };
  }
  return {
    code: 'AUTH_ERROR',
    en: message || 'Authentication failed.',
    tr: message || 'Kimlik doğrulama işlemi başarısız oldu.',
  };
}

export async function signUpWithEmail(params: {
  email: string;
  password: string;
  displayName: string;
  redirectTo?: string;
}): Promise<AuthActionResult> {
  await ensureSupabaseConfigLoaded();
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      errorCode: 'SUPABASE_NOT_CONFIGURED',
      errorEn: 'Supabase environment keys (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) are not configured.',
      errorTr: 'Supabase ortam anahtarları (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY) yapılandırılmadı.',
    };
  }

  const emailRedirectTo = resolveSafeAuthRedirectUrl(params.redirectTo || '/');
  const options: { data: { display_name: string }; emailRedirectTo?: string } = {
    data: { display_name: params.displayName.trim() || 'Explorer' },
  };
  // Omit emailRedirectTo when no valid public non-localhost URL exists so Supabase uses Site URL.
  if (emailRedirectTo) {
    options.emailRedirectTo = emailRedirectTo;
  }

  const { data, error } = await client.auth.signUp({
    email: params.email.trim().toLowerCase(),
    password: params.password,
    options,
  });
  if (error) {
    const mapped = mapSupabaseAuthError(error.message);
    return { ok: false, errorCode: mapped.code, errorEn: mapped.en, errorTr: mapped.tr };
  }
  const needsEmailVerification = Boolean(data.user && !data.session);
  return {
    ok: true,
    user: data.user,
    session: data.session,
    needsEmailVerification,
    redirectUsed: emailRedirectTo ?? null,
  };
}

export async function signInWithEmail(email: string, password: string): Promise<AuthActionResult> {
  await ensureSupabaseConfigLoaded();
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      errorCode: 'SUPABASE_NOT_CONFIGURED',
      errorEn: 'Supabase environment keys are missing.',
      errorTr: 'Supabase ortam anahtarları eksik.',
    };
  }
  const { data, error } = await client.auth.signInWithPassword({
    email: email.trim().toLowerCase(),
    password,
  });
  if (error) {
    const mapped = mapSupabaseAuthError(error.message);
    return { ok: false, errorCode: mapped.code, errorEn: mapped.en, errorTr: mapped.tr };
  }
  return { ok: true, user: data.user, session: data.session };
}

export async function resendVerificationEmail(
  email: string,
  redirectTo?: string
): Promise<AuthActionResult> {
  await ensureSupabaseConfigLoaded();
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      errorCode: 'SUPABASE_NOT_CONFIGURED',
      errorEn: 'Supabase environment keys are missing.',
      errorTr: 'Supabase ortam anahtarları eksik.',
    };
  }

  const emailRedirectTo = resolveSafeAuthRedirectUrl(redirectTo || '/');
  const { error } = await client.auth.resend({
    type: 'signup',
    email: email.trim().toLowerCase(),
    options: emailRedirectTo ? { emailRedirectTo } : undefined,
  });
  if (error) {
    const mapped = mapSupabaseAuthError(error.message);
    return { ok: false, errorCode: mapped.code, errorEn: mapped.en, errorTr: mapped.tr };
  }
  return { ok: true, redirectUsed: emailRedirectTo ?? null };
}

export async function requestPasswordReset(
  email: string,
  redirectTo?: string
): Promise<AuthActionResult> {
  await ensureSupabaseConfigLoaded();
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      errorCode: 'SUPABASE_NOT_CONFIGURED',
      errorEn: 'Supabase environment keys are missing.',
      errorTr: 'Supabase ortam anahtarları eksik.',
    };
  }

  const safeRedirectTo = resolveSafeAuthRedirectUrl(redirectTo || '/?recovery=1');
  const { error } = await client.auth.resetPasswordForEmail(
    email.trim().toLowerCase(),
    safeRedirectTo ? { redirectTo: safeRedirectTo } : undefined
  );
  if (error) {
    const mapped = mapSupabaseAuthError(error.message);
    return { ok: false, errorCode: mapped.code, errorEn: mapped.en, errorTr: mapped.tr };
  }
  return { ok: true, redirectUsed: safeRedirectTo ?? null };
}

export async function updateAccountPassword(newPassword: string): Promise<AuthActionResult> {
  const client = getSupabaseClient();
  if (!client) {
    return {
      ok: false,
      errorCode: 'SUPABASE_NOT_CONFIGURED',
      errorEn: 'Supabase environment keys are missing.',
      errorTr: 'Supabase ortam anahtarları eksik.',
    };
  }
  const { data, error } = await client.auth.updateUser({ password: newPassword });
  if (error) {
    const mapped = mapSupabaseAuthError(error.message);
    return { ok: false, errorCode: mapped.code, errorEn: mapped.en, errorTr: mapped.tr };
  }
  return { ok: true, user: data.user };
}

export async function signOutSupabase(): Promise<void> {
  const client = getSupabaseClient();
  if (client) {
    await Promise.race([
      client.auth.signOut({ scope: 'global' }).catch(() => {}),
      new Promise<void>((resolve) => setTimeout(resolve, 2500)),
    ]);
    await client.auth.signOut({ scope: 'local' }).catch(() => {});
  }
  if (typeof window !== 'undefined') {
    const clearStorage = (storage: Storage) => {
      try {
        const toRemove: string[] = [];
        for (let i = 0; i < storage.length; i++) {
          const k = storage.key(i);
          if (k && (k.startsWith('sb-') || k.includes('supabase.auth'))) {
            toRemove.push(k);
          }
        }
        toRemove.forEach((k) => storage.removeItem(k));
      } catch {
        // Ignore storage errors
      }
    };
    clearStorage(window.localStorage);
    clearStorage(window.sessionStorage);
  }
}

export async function getActiveSupabaseSession(): Promise<Session | null> {
  const client = getSupabaseClient();
  if (!client) return null;
  const { data } = await client.auth.getSession();
  return data.session;
}
