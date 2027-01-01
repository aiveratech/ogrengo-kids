import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  BILLING_PRODUCTS,
  GOOGLE_PLAY_PRODUCT_IDS,
  getBillingProductId,
  purchaseWithGooglePlay,
  resolveBillingProduct,
  resolveProviderPriority,
  restoreGooglePlayPurchases,
  safeExternalCheckoutUrl,
} from '../src/lib/billingProviders';
import {
  buildPaytrTokenHash,
  getCanonicalTurkishPlan,
  mapGooglePlaySubscriptionState,
  resolveActiveBillingRegion,
  validateGooglePlayVerifyPayload,
  validateIyzipayBaseUrl,
  validateTurkishCheckoutPayload,
  verifyPaytrCallbackHash,
} from '../server/billingHelpers';

test('Canonical product IDs and TRY prices map accurately for Plus and Family (pro)', () => {
  assert.deepEqual(GOOGLE_PLAY_PRODUCT_IDS, [
    'ogrengo_plus_monthly',
    'ogrengo_plus_yearly',
    'ogrengo_family_monthly',
    'ogrengo_family_yearly',
  ]);

  assert.equal(getBillingProductId('plus', 'monthly'), 'ogrengo_plus_monthly');
  assert.equal(getBillingProductId('plus', 'yearly'), 'ogrengo_plus_yearly');
  assert.equal(getBillingProductId('plus', 'annual'), 'ogrengo_plus_yearly');
  assert.equal(getBillingProductId('pro', 'monthly'), 'ogrengo_family_monthly');
  assert.equal(getBillingProductId('pro', 'yearly'), 'ogrengo_family_yearly');

  assert.equal(BILLING_PRODUCTS.ogrengo_plus_monthly.priceTry, 199);
  assert.equal(BILLING_PRODUCTS.ogrengo_plus_monthly.amountKurus, 19900);
  assert.equal(BILLING_PRODUCTS.ogrengo_plus_yearly.priceTry, 1490);
  assert.equal(BILLING_PRODUCTS.ogrengo_plus_yearly.amountKurus, 149000);
  assert.equal(BILLING_PRODUCTS.ogrengo_family_monthly.priceTry, 299);
  assert.equal(BILLING_PRODUCTS.ogrengo_family_monthly.amountKurus, 29900);
  assert.equal(BILLING_PRODUCTS.ogrengo_family_yearly.priceTry, 2290);
  assert.equal(BILLING_PRODUCTS.ogrengo_family_yearly.amountKurus, 229000);

  assert.equal(resolveBillingProduct('ogrengo_hacked_plan'), null);
});

test('Server TR checkout ignores client price manipulation and enforces canonical TRY table', () => {
  const tampered = validateTurkishCheckoutPayload({
    provider: 'iyzico',
    plan: 'pro',
    interval: 'yearly',
    priceTry: 1,
    amount: 0.01,
    currency: 'USD',
  });
  assert.equal(tampered.ok, true);
  if (tampered.ok) {
    assert.equal(tampered.product.priceTry, 2290);
    assert.equal(tampered.product.amountKurus, 229000);
    assert.equal(tampered.product.currency, 'TRY');
    assert.equal(tampered.product.plan, 'pro');
  }

  const invalidProvider = validateTurkishCheckoutPayload({
    provider: 'fake_gateway',
    plan: 'plus',
    interval: 'monthly',
  });
  assert.equal(invalidProvider.ok, false);
  if (!invalidProvider.ok) assert.equal(invalidProvider.code, 'INVALID_PROVIDER');

  assert.equal(getCanonicalTurkishPlan('free', 'monthly'), null);
  assert.equal(getCanonicalTurkishPlan('plus', 'weekly'), null);
});

test('Provider priority logic routes android -> google_play, web TR -> iyzico/paytr, GLOBAL -> stripe', () => {
  const androidTr = resolveProviderPriority('android', 'TR');
  assert.equal(androidTr.primary, 'google_play');
  assert.deepEqual(androidTr.alternatives, ['iyzico', 'paytr', 'stripe']);

  const androidGlobal = resolveProviderPriority('android', 'GLOBAL');
  assert.equal(androidGlobal.primary, 'google_play');
  assert.deepEqual(androidGlobal.alternatives, ['stripe']);

  const webTr = resolveProviderPriority('web', 'TR');
  assert.equal(webTr.primary, 'iyzico');
  assert.deepEqual(webTr.alternatives, ['paytr', 'stripe']);

  const webGlobal = resolveProviderPriority('web', 'GLOBAL');
  assert.equal(webGlobal.primary, 'stripe');
  assert.deepEqual(webGlobal.alternatives, ['iyzico', 'paytr']);

  assert.equal(resolveActiveBillingRegion('TR'), 'TR');
  assert.equal(resolveActiveBillingRegion('global'), 'GLOBAL');
  assert.equal(resolveActiveBillingRegion(undefined), 'TR');
});

test('PayTR HMAC-SHA256 token & callback verification reject tampered payloads', () => {
  const merchantKey = 'test_merchant_key_123';
  const merchantSalt = 'test_merchant_salt_456';
  const oid = 'OGRPTRTEST0001';
  const status = 'success';
  const totalAmount = '149000';

  const token = buildPaytrTokenHash({
    merchantId: '999999',
    merchantKey,
    merchantSalt,
    userIp: '127.0.0.1',
    merchantOid: oid,
    email: 'parent@example.com',
    paymentAmountKurus: 149000,
    userBasketBase64: Buffer.from('[]').toString('base64'),
    noInstallment: '1',
    maxInstallment: '0',
    currency: 'TL',
    testMode: '1',
  });
  assert.ok(token.length > 20);

  const validHash = crypto
    .createHmac('sha256', merchantKey)
    .update(`${oid}${merchantSalt}${status}${totalAmount}`, 'utf8')
    .digest('base64');

  assert.equal(
    verifyPaytrCallbackHash({
      merchantOid: oid,
      status,
      totalAmount,
      receivedHash: validHash,
      merchantKey,
      merchantSalt,
    }),
    true
  );

  // Tampered amount must fail HMAC verification
  assert.equal(
    verifyPaytrCallbackHash({
      merchantOid: oid,
      status,
      totalAmount: '100',
      receivedHash: validHash,
      merchantKey,
      merchantSalt,
    }),
    false
  );
});

test('Google Play validation, state mapping, SSRF host allowlist, and non-Android fallback behave safely', async () => {
  const invalidToken = validateGooglePlayVerifyPayload({
    productId: 'ogrengo_plus_monthly',
    purchaseToken: 'short',
  });
  assert.equal(invalidToken.ok, false);

  const invalidProduct = validateGooglePlayVerifyPayload({
    productId: 'unknown_sku',
    purchaseToken: 'valid_token_1234567890_abcdef',
  });
  assert.equal(invalidProduct.ok, false);

  const valid = validateGooglePlayVerifyPayload({
    productId: 'ogrengo_family_yearly',
    purchaseToken: 'valid_token_1234567890_abcdef',
    packageName: 'com.ogrengo.kids',
  });
  assert.equal(valid.ok, true);

  assert.deepEqual(mapGooglePlaySubscriptionState('SUBSCRIPTION_STATE_ACTIVE'), {
    status: 'active',
    entitled: true,
  });
  assert.deepEqual(mapGooglePlaySubscriptionState('SUBSCRIPTION_STATE_EXPIRED'), {
    status: 'cancelled',
    entitled: false,
  });

  // SSRF / URL safety checks
  assert.equal(validateIyzipayBaseUrl('https://sandbox-api.iyzipay.com'), 'https://sandbox-api.iyzipay.com');
  assert.equal(validateIyzipayBaseUrl('https://api.iyzipay.com'), 'https://api.iyzipay.com');
  assert.equal(validateIyzipayBaseUrl('http://127.0.0.1:8080'), null);
  assert.equal(validateIyzipayBaseUrl('https://evil.example.com'), null);
  assert.equal(safeExternalCheckoutUrl('javascript:alert(1)'), null);
  assert.equal(safeExternalCheckoutUrl('https://www.paytr.com/odeme/guvenli/tok'), 'https://www.paytr.com/odeme/guvenli/tok');

  // Safe non-Android Capacitor fallback (never throws or fakes success)
  const playBuy = await purchaseWithGooglePlay('ogrengo_plus_monthly');
  assert.equal(playBuy.ok, false);
  if (!playBuy.ok) assert.equal(playBuy.reason, 'PLATFORM_NOT_ANDROID');

  const playRestore = await restoreGooglePlayPurchases();
  assert.equal(playRestore.ok, false);
  assert.deepEqual(playRestore.purchases, []);
});

test('Environment example defines all server-side billing keys without VITE_ secret prefixes', () => {
  const envExample = fs.readFileSync(path.join(process.cwd(), '.env.example'), 'utf8');
  const requiredKeys = [
    'DEFAULT_BILLING_REGION',
    'GOOGLE_PLAY_PACKAGE_NAME',
    'GOOGLE_PLAY_SERVICE_ACCOUNT_JSON',
    'GOOGLE_PLAY_PUBSUB_SECRET',
    'IYZICO_API_KEY',
    'IYZICO_SECRET_KEY',
    'IYZICO_BASE_URL',
    'PAYTR_MERCHANT_ID',
    'PAYTR_MERCHANT_KEY',
    'PAYTR_MERCHANT_SALT',
    'PAYTR_TEST_MODE',
    'STRIPE_SECRET_KEY',
    'STRIPE_WEBHOOK_SECRET',
    'STRIPE_PRICE_PLUS_MONTHLY',
    'STRIPE_PRICE_PLUS_ANNUAL',
    'STRIPE_PRICE_PLUS_YEARLY',
    'STRIPE_PRICE_PRO_MONTHLY',
    'STRIPE_PRICE_PRO_ANNUAL',
    'STRIPE_PRICE_PRO_YEARLY',
  ];
  for (const key of requiredKeys) {
    assert.ok(envExample.includes(`${key}=`), `Missing ${key} in .env.example`);
    assert.ok(!envExample.includes(`VITE_${key}=`), `Secret ${key} must never have VITE_ prefix`);
  }
});
