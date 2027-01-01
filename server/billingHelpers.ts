import crypto from 'crypto';
import {
  BILLING_PRODUCTS,
  getBillingProductId,
  resolveBillingProduct,
  type BillingPeriod,
  type BillingProductDefinition,
  type BillingRegion,
  type PaidPlanTier,
} from '../src/lib/billingProviders';

export const ALLOWED_IYZICO_HOSTS = new Set(['sandbox-api.iyzipay.com', 'api.iyzipay.com']);

export function resolveActiveBillingRegion(rawRegion?: string | null): BillingRegion {
  return String(rawRegion || 'TR').trim().toUpperCase() === 'GLOBAL' ? 'GLOBAL' : 'TR';
}

export function getCanonicalTurkishPlan(
  plan: unknown,
  interval: unknown
): BillingProductDefinition | null {
  if (plan !== 'plus' && plan !== 'pro') return null;
  if (interval !== 'monthly' && interval !== 'yearly') return null;
  const productId = getBillingProductId(plan as PaidPlanTier, interval as BillingPeriod);
  return BILLING_PRODUCTS[productId];
}

export function validateTurkishCheckoutPayload(body: unknown):
  | {
      ok: true;
      provider: 'iyzico' | 'paytr';
      product: BillingProductDefinition;
    }
  | {
      ok: false;
      code: string;
      en: string;
      tr: string;
    } {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      code: 'INVALID_CHECKOUT_REQUEST',
      en: 'Invalid checkout request body.',
      tr: 'Geçersiz ödeme isteği.',
    };
  }
  const rec = body as Record<string, unknown>;
  const provider = rec.provider;
  if (provider !== 'iyzico' && provider !== 'paytr') {
    return {
      ok: false,
      code: 'INVALID_PROVIDER',
      en: 'Supported local providers are iyzico and paytr.',
      tr: 'Desteklenen yerel sağlayıcılar: iyzico ve paytr.',
    };
  }
  const product = getCanonicalTurkishPlan(rec.plan, rec.interval);
  if (!product) {
    return {
      ok: false,
      code: 'INVALID_PLAN_OR_INTERVAL',
      en: 'Invalid plan or billing interval. Allowed plans: plus, pro. Intervals: monthly, yearly.',
      tr: 'Geçersiz plan veya dönem seçimi (plus/pro ve monthly/yearly).',
    };
  }
  return { ok: true, provider, product };
}

export function validateGooglePlayVerifyPayload(body: unknown):
  | {
      ok: true;
      product: BillingProductDefinition;
      purchaseToken: string;
      packageName: string | null;
    }
  | {
      ok: false;
      code: string;
      en: string;
      tr: string;
    } {
  if (!body || typeof body !== 'object') {
    return {
      ok: false,
      code: 'INVALID_PLAY_PAYLOAD',
      en: 'Invalid Google Play verification payload.',
      tr: 'Geçersiz Google Play doğrulama verisi.',
    };
  }
  const rec = body as Record<string, unknown>;
  const rawProductId = typeof rec.productId === 'string' ? rec.productId.trim() : '';
  const product = resolveBillingProduct(rawProductId);
  if (!product) {
    return {
      ok: false,
      code: 'INVALID_PRODUCT_ID',
      en: 'Unknown Google Play subscription productId.',
      tr: 'Bilinmeyen Google Play abonelik ürün kimliği.',
    };
  }
  const rawToken = typeof rec.purchaseToken === 'string' ? rec.purchaseToken.trim() : '';
  if (rawToken.length < 16 || rawToken.length > 4096 || !/^[A-Za-z0-9._\-:=]+$/.test(rawToken)) {
    return {
      ok: false,
      code: 'INVALID_PURCHASE_TOKEN',
      en: 'A valid Google Play purchaseToken is required.',
      tr: 'Geçerli bir Google Play satın alma belirteci (purchaseToken) gereklidir.',
    };
  }
  const rawPkg = typeof rec.packageName === 'string' ? rec.packageName.trim() : '';
  const packageName = rawPkg && /^[a-zA-Z0-9._]{3,160}$/.test(rawPkg) ? rawPkg : null;
  return { ok: true, product, purchaseToken: rawToken, packageName };
}

export function validateIyzipayBaseUrl(rawUrl?: string | null): string | null {
  const candidate = (rawUrl || 'https://sandbox-api.iyzipay.com').trim().replace(/\/+$/, '');
  try {
    const parsed = new URL(candidate);
    if (parsed.protocol !== 'https:') return null;
    if (!ALLOWED_IYZICO_HOSTS.has(parsed.hostname.toLowerCase())) return null;
    return `${parsed.protocol}//${parsed.hostname}`;
  } catch {
    return null;
  }
}

export function timingSafeEqualStrings(a: string, b: string): boolean {
  if (!a || !b) return false;
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

/**
 * Computes PayTR iFrame API token HMAC-SHA256 base64 string.
 * Formula per PayTR docs:
 * hash_str = merchant_id + user_ip + merchant_oid + email + payment_amount + user_basket + no_installment + max_installment + currency + test_mode
 * paytr_token = base64(hmac_sha256(hash_str + merchant_salt, merchant_key))
 */
export function buildPaytrTokenHash(params: {
  merchantId: string;
  merchantKey: string;
  merchantSalt: string;
  userIp: string;
  merchantOid: string;
  email: string;
  paymentAmountKurus: number;
  userBasketBase64: string;
  noInstallment: '0' | '1';
  maxInstallment: string;
  currency: 'TL' | 'TRY' | 'EUR' | 'USD';
  testMode: '0' | '1';
}): string {
  const hashStr =
    `${params.merchantId}${params.userIp}${params.merchantOid}${params.email}` +
    `${params.paymentAmountKurus}${params.userBasketBase64}` +
    `${params.noInstallment}${params.maxInstallment}${params.currency}${params.testMode}`;
  return crypto
    .createHmac('sha256', params.merchantKey)
    .update(hashStr + params.merchantSalt, 'utf8')
    .digest('base64');
}

/**
 * Verifies PayTR webhook callback HMAC-SHA256 base64 signature.
 * Formula: base64(hmac_sha256(merchant_oid + merchant_salt + status + total_amount, merchant_key))
 */
export function verifyPaytrCallbackHash(params: {
  merchantOid: string;
  status: string;
  totalAmount: string;
  receivedHash: string;
  merchantKey: string;
  merchantSalt: string;
}): boolean {
  if (!params.merchantOid || !params.status || !params.totalAmount || !params.receivedHash) {
    return false;
  }
  const expected = crypto
    .createHmac('sha256', params.merchantKey)
    .update(
      `${params.merchantOid}${params.merchantSalt}${params.status}${params.totalAmount}`,
      'utf8'
    )
    .digest('base64');
  return timingSafeEqualStrings(expected, params.receivedHash.trim());
}

/**
 * Builds iyzico IYZWSv2 Authorization header.
 */
export function buildIyzipayV2AuthHeader(params: {
  apiKey: string;
  secretKey: string;
  uriPath: string;
  bodyJson: string;
  randomKey: string;
}): string {
  const signature = crypto
    .createHmac('sha256', params.secretKey)
    .update(`${params.randomKey}${params.uriPath}${params.bodyJson}`, 'utf8')
    .digest('hex');
  const authString = `apiKey:${params.apiKey}&randomKey:${params.randomKey}&signature:${signature}`;
  return `IYZWSv2 ${Buffer.from(authString, 'utf8').toString('base64')}`;
}

/**
 * Maps Google Play subscriptionsv2 subscriptionState to ÖğrenGo subscription status.
 */
export function mapGooglePlaySubscriptionState(state: string | undefined | null): {
  status: 'active' | 'trialing' | 'past_due' | 'cancelled';
  entitled: boolean;
} {
  switch (String(state || '').toUpperCase()) {
    case 'SUBSCRIPTION_STATE_ACTIVE':
      return { status: 'active', entitled: true };
    case 'SUBSCRIPTION_STATE_IN_GRACE_PERIOD':
      return { status: 'past_due', entitled: true };
    case 'SUBSCRIPTION_STATE_ON_HOLD':
      return { status: 'past_due', entitled: false };
    case 'SUBSCRIPTION_STATE_PAUSED':
      return { status: 'past_due', entitled: false };
    case 'SUBSCRIPTION_STATE_CANCELED':
      return { status: 'cancelled', entitled: false };
    case 'SUBSCRIPTION_STATE_EXPIRED':
      return { status: 'cancelled', entitled: false };
    default:
      return { status: 'cancelled', entitled: false };
  }
}

export function buildPeriodEndIso(interval: BillingPeriod, fromMs: number = Date.now()): string {
  const days = interval === 'yearly' ? 365 : 30;
  return new Date(fromMs + days * 86_400_000).toISOString();
}

export function buildCheckoutOrderRef(prefix: 'IYZ' | 'PTR'): string {
  const stamp = Date.now().toString(36).toUpperCase();
  const rand = crypto.randomBytes(6).toString('hex').toUpperCase();
  // PayTR merchant_oid must be strictly alphanumeric (no hyphens/underscores)
  return `OGR${prefix}${stamp}${rand}`;
}
