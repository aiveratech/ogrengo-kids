import { Capacitor, registerPlugin } from '@capacitor/core';

export type PaidPlanTier = 'plus' | 'pro';
export type BillingPeriod = 'monthly' | 'yearly';
export type BillingRegion = 'TR' | 'GLOBAL';
export type BillingProviderId = 'google_play' | 'iyzico' | 'paytr' | 'stripe';
export type RuntimePlatform = 'android' | 'ios' | 'web';

export type BillingProductId =
  | 'ogrengo_plus_monthly'
  | 'ogrengo_plus_yearly'
  | 'ogrengo_family_monthly'
  | 'ogrengo_family_yearly';

export interface BillingProductDefinition {
  productId: BillingProductId;
  plan: PaidPlanTier;
  interval: BillingPeriod;
  priceTry: number;
  amountKurus: number;
  currency: 'TRY';
  labelTr: string;
  labelEn: string;
}

export const BILLING_PRODUCTS: Record<BillingProductId, BillingProductDefinition> = {
  ogrengo_plus_monthly: {
    productId: 'ogrengo_plus_monthly',
    plan: 'plus',
    interval: 'monthly',
    priceTry: 199,
    amountKurus: 19900,
    currency: 'TRY',
    labelTr: 'ÖğrenGo Kids Plus (Aylık)',
    labelEn: 'ÖğrenGo Kids Plus (Monthly)',
  },
  ogrengo_plus_yearly: {
    productId: 'ogrengo_plus_yearly',
    plan: 'plus',
    interval: 'yearly',
    priceTry: 1490,
    amountKurus: 149000,
    currency: 'TRY',
    labelTr: 'ÖğrenGo Kids Plus (Yıllık)',
    labelEn: 'ÖğrenGo Kids Plus (Yearly)',
  },
  ogrengo_family_monthly: {
    productId: 'ogrengo_family_monthly',
    plan: 'pro',
    interval: 'monthly',
    priceTry: 299,
    amountKurus: 29900,
    currency: 'TRY',
    labelTr: 'ÖğrenGo Kids Aile (Aylık)',
    labelEn: 'ÖğrenGo Kids Family (Monthly)',
  },
  ogrengo_family_yearly: {
    productId: 'ogrengo_family_yearly',
    plan: 'pro',
    interval: 'yearly',
    priceTry: 2290,
    amountKurus: 229000,
    currency: 'TRY',
    labelTr: 'ÖğrenGo Kids Aile (Yıllık)',
    labelEn: 'ÖğrenGo Kids Family (Yearly)',
  },
};

export const BILLING_PRODUCT_LIST: BillingProductDefinition[] = Object.values(BILLING_PRODUCTS);

export const GOOGLE_PLAY_PRODUCT_IDS: BillingProductId[] = [
  'ogrengo_plus_monthly',
  'ogrengo_plus_yearly',
  'ogrengo_family_monthly',
  'ogrengo_family_yearly',
];

export function normalizeBillingInterval(interval: string | undefined | null): BillingPeriod {
  if (interval === 'monthly') return 'monthly';
  return 'yearly';
}

export function getBillingProductId(plan: PaidPlanTier, interval: BillingPeriod | 'annual'): BillingProductId {
  const period: BillingPeriod = interval === 'monthly' ? 'monthly' : 'yearly';
  if (plan === 'pro') {
    return period === 'monthly' ? 'ogrengo_family_monthly' : 'ogrengo_family_yearly';
  }
  return period === 'monthly' ? 'ogrengo_plus_monthly' : 'ogrengo_plus_yearly';
}

export function resolveBillingProduct(productId: string): BillingProductDefinition | null {
  if (Object.prototype.hasOwnProperty.call(BILLING_PRODUCTS, productId)) {
    return BILLING_PRODUCTS[productId as BillingProductId];
  }
  return null;
}

export function getServerTryPrice(plan: PaidPlanTier, interval: BillingPeriod | 'annual'): BillingProductDefinition {
  const productId = getBillingProductId(plan, interval);
  return BILLING_PRODUCTS[productId];
}

export function detectRuntimePlatform(): RuntimePlatform {
  try {
    const platform = Capacitor.getPlatform();
    if (platform === 'android') return 'android';
    if (platform === 'ios') return 'ios';
  } catch {
    // Non-Capacitor Node/test environment
  }
  return 'web';
}

export interface ProviderPriorityOrder {
  platform: RuntimePlatform;
  region: BillingRegion;
  primary: BillingProviderId;
  alternatives: BillingProviderId[];
  ordered: BillingProviderId[];
}

export function resolveProviderPriority(
  platform: RuntimePlatform,
  region: BillingRegion
): ProviderPriorityOrder {
  if (platform === 'android') {
    const alternatives: BillingProviderId[] =
      region === 'TR' ? ['iyzico', 'paytr', 'stripe'] : ['stripe'];
    return {
      platform,
      region,
      primary: 'google_play',
      alternatives,
      ordered: ['google_play', ...alternatives],
    };
  }

  if (region === 'TR') {
    return {
      platform,
      region,
      primary: 'iyzico',
      alternatives: ['paytr', 'stripe'],
      ordered: ['iyzico', 'paytr', 'stripe'],
    };
  }

  return {
    platform,
    region,
    primary: 'stripe',
    alternatives: ['iyzico', 'paytr'],
    ordered: ['stripe', 'iyzico', 'paytr'],
  };
}

export function safeExternalCheckoutUrl(rawUrl: string | undefined | null): string | null {
  if (!rawUrl || typeof rawUrl !== 'string') return null;
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol === 'https:') return parsed.toString();
    return null;
  } catch {
    return null;
  }
}

export interface BillingProvidersStatus {
  ok: boolean;
  region: BillingRegion;
  providers: {
    stripe: boolean;
    google_play: boolean;
    iyzico: boolean;
    paytr: boolean;
  };
}

export interface GooglePlayProductInfo {
  productId: string;
  title?: string;
  formattedPrice?: string;
  currencyCode?: string;
  offerToken?: string;
}

export interface GooglePlayPurchaseResult {
  productId: string;
  purchaseToken: string;
  packageName?: string;
  orderId?: string;
}

export interface GooglePlayBillingPlugin {
  isAvailable(): Promise<{ available: boolean }>;
  getProducts(options: { productIds: string[] }): Promise<{ products: GooglePlayProductInfo[] }>;
  purchase(options: { productId: string; offerToken?: string }): Promise<GooglePlayPurchaseResult>;
  restorePurchases(): Promise<{ purchases: GooglePlayPurchaseResult[] }>;
}

const nativeGooglePlayBilling = registerPlugin<GooglePlayBillingPlugin>('GooglePlayBilling');

export async function isGooglePlayBillingAvailable(): Promise<boolean> {
  if (detectRuntimePlatform() !== 'android') return false;
  try {
    const res = await nativeGooglePlayBilling.isAvailable();
    return Boolean(res?.available);
  } catch {
    return false;
  }
}

export async function getGooglePlayProducts(
  productIds: string[] = GOOGLE_PLAY_PRODUCT_IDS
): Promise<GooglePlayProductInfo[]> {
  if (detectRuntimePlatform() !== 'android') return [];
  try {
    const res = await nativeGooglePlayBilling.getProducts({ productIds });
    return Array.isArray(res?.products) ? res.products : [];
  } catch {
    return [];
  }
}

export async function purchaseWithGooglePlay(
  productId: BillingProductId,
  offerToken?: string
): Promise<{ ok: true; purchase: GooglePlayPurchaseResult } | { ok: false; reason: string }> {
  if (detectRuntimePlatform() !== 'android') {
    return { ok: false, reason: 'PLATFORM_NOT_ANDROID' };
  }
  try {
    const avail = await nativeGooglePlayBilling.isAvailable();
    if (!avail?.available) {
      return { ok: false, reason: 'PLUGIN_UNAVAILABLE' };
    }
    const purchase = await nativeGooglePlayBilling.purchase({ productId, offerToken });
    if (!purchase?.purchaseToken) {
      return { ok: false, reason: 'MISSING_PURCHASE_TOKEN' };
    }
    return { ok: true, purchase };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'PURCHASE_CANCELLED_OR_FAILED';
    return { ok: false, reason: msg };
  }
}

export async function restoreGooglePlayPurchases(): Promise<{
  ok: true;
  purchases: GooglePlayPurchaseResult[];
} | { ok: false; reason: string; purchases: [] }> {
  if (detectRuntimePlatform() !== 'android') {
    return { ok: false, reason: 'PLATFORM_NOT_ANDROID', purchases: [] };
  }
  try {
    const avail = await nativeGooglePlayBilling.isAvailable();
    if (!avail?.available) {
      return { ok: false, reason: 'PLUGIN_UNAVAILABLE', purchases: [] };
    }
    const res = await nativeGooglePlayBilling.restorePurchases();
    return { ok: true, purchases: Array.isArray(res?.purchases) ? res.purchases : [] };
  } catch (err) {
    const msg = err instanceof Error ? err.message : 'RESTORE_FAILED';
    return { ok: false, reason: msg, purchases: [] };
  }
}
