import { useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Globe,
  Lock,
  RotateCcw,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import type { BillingStatusInfo, LearnerState } from '../types';
import {
  FOUNDING_OFFER_LIMIT,
  TURKEY_COMPETITOR_BENCHMARKS,
  TURKEY_LAUNCH_PLANS,
  formatTry,
  getAnnualDiscountPct,
  getEffectiveAnnualTry,
  getMonthlyEquivalent,
  type BillingInterval,
  type PlanTierId,
} from '../data/pricing';
import {
  createCheckoutSession,
  createTurkishCheckout,
  fetchBillingStatus,
  getBillingProviders,
  startFreeTrial,
  trackProductEvent,
  verifyGooglePlayPurchase,
} from '../lib/api';
import {
  detectRuntimePlatform,
  getBillingProductId,
  purchaseWithGooglePlay,
  resolveProviderPriority,
  restoreGooglePlayPurchases,
  safeExternalCheckoutUrl,
  type BillingPeriod,
  type BillingProviderId,
  type BillingProvidersStatus,
} from '../lib/billingProviders';
import { playCelebrationSound, playTapSound } from '../lib/soundFx';
import { SPRING_PLAYFUL } from './motion/MotionPrimitives';

type PendingPurchaseAction =
  | { kind: 'trial' }
  | { kind: 'google_play'; plan: 'plus' | 'pro'; period: BillingPeriod }
  | { kind: 'restore_google_play' }
  | { kind: 'tr_checkout'; provider: 'iyzico' | 'paytr'; plan: 'plus' | 'pro'; period: BillingPeriod }
  | { kind: 'stripe'; plan: 'plus' | 'pro'; interval: BillingInterval; founding: boolean };

interface SubscriptionPanelProps {
  state: LearnerState;
  billing: BillingStatusInfo | null;
  authEmail: string | null;
  onBillingUpdated: (next: BillingStatusInfo) => void;
  onSyncCloud?: () => void;
}

function buildMathChallenge() {
  const a = 6 + Math.floor(Math.random() * 4);
  const b = 4 + Math.floor(Math.random() * 5);
  const answer = a * b;
  const wrongA = answer + (Math.random() > 0.5 ? 6 : -6);
  const wrongB = answer + (Math.random() > 0.5 ? 4 : -4);
  const options = Array.from(new Set([answer, wrongA, wrongB])).sort((x, y) => x - y);
  while (options.length < 3) {
    options.push(answer + options.length * 3);
  }
  return { question: `${a} × ${b} = ?`, answer, options };
}

function providerLabel(provider: BillingProviderId, isTr: boolean): string {
  switch (provider) {
    case 'google_play':
      return 'Google Play';
    case 'iyzico':
      return 'iyzico';
    case 'paytr':
      return 'PayTR';
    case 'stripe':
      return isTr ? 'Stripe (Yurt Dışı / Diğer Kart)' : 'Stripe (International Card)';
  }
}

export function SubscriptionPanel({
  state,
  billing,
  authEmail,
  onBillingUpdated,
  onSyncCloud,
}: SubscriptionPanelProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [interval, setInterval] = useState<BillingInterval>('annual');
  const [foundingActive, setFoundingActive] = useState(true);
  const [localGateway, setLocalGateway] = useState<'iyzico' | 'paytr'>('iyzico');
  const [providersInfo, setProvidersInfo] = useState<BillingProvidersStatus | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  const [gateAction, setGateAction] = useState<PendingPurchaseAction | null>(null);
  const [gateError, setGateError] = useState('');
  const [schoolModalOpen, setSchoolModalOpen] = useState(false);
  const [schoolSubmitted, setSchoolSubmitted] = useState(false);
  const [schoolName, setSchoolName] = useState('');
  const [schoolContact, setSchoolContact] = useState('');
  const [studentCount, setStudentCount] = useState('30–80');

  const runtimePlatform = useMemo(() => detectRuntimePlatform(), []);
  const challenge = useMemo(() => buildMathChallenge(), [gateAction]);

  useEffect(() => {
    let active = true;
    void getBillingProviders()
      .then((res) => {
        if (!active) return;
        setProvidersInfo(res);
        if (!res.providers.iyzico && res.providers.paytr) {
          setLocalGateway('paytr');
        }
      })
      .catch(() => {
        // Keep safe defaults (all providers unconfigured until server responds)
      });
    return () => {
      active = false;
    };
  }, []);

  const region = providersInfo?.region || billing?.region || 'TR';
  const available = providersInfo?.providers || billing?.providers || {
    stripe: Boolean(billing?.stripeConfigured),
    google_play: false,
    iyzico: false,
    paytr: false,
  };
  const priority = useMemo(
    () => resolveProviderPriority(runtimePlatform, region),
    [runtimePlatform, region]
  );

  const selectedLocalProvider: 'iyzico' | 'paytr' =
    localGateway === 'paytr' && available.paytr
      ? 'paytr'
      : available.iyzico
        ? 'iyzico'
        : available.paytr
          ? 'paytr'
          : localGateway;
  const anyLocalCardConfigured = available.iyzico || available.paytr;

  const activeTier: PlanTierId = billing?.tier || state.subscriptionTier;
  const activePlan = TURKEY_LAUNCH_PLANS.find((p) => p.id === activeTier) || TURKEY_LAUNCH_PLANS[0];
  const billingPeriod: BillingPeriod = interval === 'monthly' ? 'monthly' : 'yearly';

  function openParentalGate(action: PendingPurchaseAction) {
    playTapSound();
    setGateError('');
    setNotice('');
    setGateAction(action);
  }

  async function refreshBillingStatus() {
    try {
      const st = await fetchBillingStatus();
      onBillingUpdated(st);
    } catch {
      // ignore transient refresh failure
    }
  }

  async function executeConfirmedAction(action: PendingPurchaseAction) {
    setBusy(true);
    setNotice('');
    setGateAction(null);

    try {
      if (action.kind === 'trial') {
        if (!authEmail) {
          setNotice(
            isTr
              ? '7 günlük ücretsiz denemeyi başlatmak için önce hesabına giriş yap.'
              : 'Please sign in first to start your 7-day free trial.'
          );
          return;
        }
        const tr = await startFreeTrial();
        trackProductEvent('trial_started', { tier: 'plus' });
        playCelebrationSound();
        setNotice(
          isTr
            ? '7 günlük Plus denemen başladı! Süre dolmadan önce hatırlatacağız.'
            : 'Your 7-day Plus trial is active! We will remind you before it ends.'
        );
        await refreshBillingStatus();
        if (tr.ok) onSyncCloud?.();
        return;
      }

      if (!authEmail) {
        setNotice(
          isTr
            ? 'Abonelik işlemi için lütfen önce e-posta hesabınla giriş yap.'
            : 'Please sign in first to continue with subscription billing.'
        );
        return;
      }

      if (action.kind === 'google_play') {
        if (!available.google_play) {
          setNotice(
            isTr
              ? 'Google Play Billing doğrulama anahtarları henüz yapılandırılmamış. Satın alma işlemi başlatılmadı.'
              : 'Google Play Billing server credentials are not configured yet. No charge was initiated.'
          );
          return;
        }
        const productId = getBillingProductId(action.plan, action.period);
        const purchaseRes = await purchaseWithGooglePlay(productId);
        if (!purchaseRes.ok) {
          setNotice(
            isTr
              ? `Google Play satın alma başlatılamadı (${purchaseRes.reason}).`
              : `Could not start Google Play purchase (${purchaseRes.reason}).`
          );
          return;
        }
        const verified = await verifyGooglePlayPurchase({
          productId: purchaseRes.purchase.productId || productId,
          purchaseToken: purchaseRes.purchase.purchaseToken,
          packageName: purchaseRes.purchase.packageName,
        });
        playCelebrationSound();
        setNotice(
          isTr
            ? `Google Play aboneliğin doğrulandı (${verified.tier === 'pro' ? 'Aile' : 'Plus'}).`
            : `Your Google Play subscription is verified (${verified.tier === 'pro' ? 'Family' : 'Plus'}).`
        );
        await refreshBillingStatus();
        onSyncCloud?.();
        return;
      }

      if (action.kind === 'restore_google_play') {
        if (!available.google_play) {
          setNotice(
            isTr
              ? 'Google Play satın alma geri yükleme için sunucu doğrulaması henüz yapılandırılmamış.'
              : 'Google Play restore requires server verification credentials.'
          );
          return;
        }
        const restored = await restoreGooglePlayPurchases();
        if (!restored.ok || restored.purchases.length === 0) {
          setNotice(
            isTr
              ? 'Bu hesapta geri yüklenecek aktif Google Play aboneliği bulunamadı.'
              : 'No active Google Play subscriptions found to restore.'
          );
          return;
        }
        let restoredCount = 0;
        for (const p of restored.purchases) {
          await verifyGooglePlayPurchase({
            productId: p.productId,
            purchaseToken: p.purchaseToken,
            packageName: p.packageName,
          });
          restoredCount += 1;
        }
        playCelebrationSound();
        setNotice(
          isTr
            ? `${restoredCount} Google Play aboneliği doğrulandı ve hesabına bağlandı.`
            : `${restoredCount} Google Play subscription(s) verified and restored.`
        );
        await refreshBillingStatus();
        onSyncCloud?.();
        return;
      }

      if (action.kind === 'tr_checkout') {
        if (!available[action.provider]) {
          setNotice(
            isTr
              ? `${providerLabel(action.provider, true)} ödeme anahtarları sunucuda henüz yapılandırılmamış (sandbox/hazırlık modu).`
              : `${providerLabel(action.provider, false)} is not configured on the server yet.`
          );
          return;
        }
        trackProductEvent('checkout_clicked', {
          provider: action.provider,
          plan: action.plan,
          interval: action.period,
        });
        const res = await createTurkishCheckout({
          provider: action.provider,
          plan: action.plan,
          interval: action.period,
        });
        const targetUrl = safeExternalCheckoutUrl(res.checkoutUrl);
        if (targetUrl) {
          window.location.href = targetUrl;
          return;
        }
        setNotice(
          isTr
            ? `${providerLabel(res.provider, true)} ödeme oturumu oluşturuldu (${res.orderRef} · ${formatTry(res.amountTry)}).`
            : `${providerLabel(res.provider, false)} checkout initialized (${res.orderRef}).`
        );
        return;
      }

      if (!available.stripe) {
        setNotice(
          isTr
            ? 'Stripe ödeme anahtarları sunucuda henüz yapılandırılmamış.'
            : 'Stripe checkout is not configured on the server yet.'
        );
        return;
      }

      trackProductEvent('checkout_clicked', {
        provider: 'stripe',
        plan: action.plan,
        interval: action.interval,
        founding: action.founding,
      });
      const sess = await createCheckoutSession(action.plan, {
        interval: action.interval,
        founding: action.founding,
      });
      const safeStripeUrl = safeExternalCheckoutUrl(sess.url);
      if (!safeStripeUrl) {
        setNotice(
          isTr ? 'Güvenli ödeme bağlantısı doğrulanamadı.' : 'Checkout URL could not be verified.'
        );
        return;
      }
      window.location.href = safeStripeUrl;
    } catch (err) {
      setNotice(
        err instanceof Error
          ? err.message
          : isTr
            ? 'İşlem şu anda tamamlanamadı.'
            : 'Could not complete request right now.'
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Current Plan & Provider Status Header */}
      <div className="p-5 rounded-3xl bg-[#EAF2FD] border border-[#287CF5]/25 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-medium text-[#52678E]">
              {isTr ? 'Aktif Üyelik' : 'Active Plan'} · {isTr ? activePlan.nameTr : activePlan.nameEn}
              {billing?.status === 'trialing'
                ? isTr
                  ? ' · Deneme Süresinde'
                  : ' · Trialing'
                : ''}
              {billing?.provider && billing.provider !== 'none'
                ? ` · ${billing.provider}`
                : ''}
              {billing?.trialEndsAt
                ? ` · ${isTr ? 'Bitiş' : 'Ends'}: ${billing.trialEndsAt.slice(0, 10)}`
                : ''}
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B]">
              {region === 'TR'
                ? isTr
                  ? '2027 Türkiye Lansman Planları'
                  : '2027 Turkey Launch Plans'
                : isTr
                  ? 'Küresel Üyelik Planları'
                  : 'Global Subscription Plans'}
            </h2>
            <p className="text-xs text-[#52678E]">
              {isTr
                ? `Günde ${activePlan.dailyAiLimit} AI sohbet · ${activePlan.dailyTtsLimit} TTS ses kotası · ${activePlan.childProfiles} çocuk profili · Bölge: ${region}`
                : `${activePlan.dailyAiLimit} AI turns · ${activePlan.dailyTtsLimit} TTS audio / day · ${activePlan.childProfiles} child profile(s) · Region: ${region}`}
            </p>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 shrink-0">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#0D2B6B]">
              <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
              <span>
                {isTr ? 'Ebeveyn doğrulama kapısı aktif' : 'Parental checkout gate enabled'}
              </span>
            </div>
            {runtimePlatform === 'android' && (
              <button
                type="button"
                disabled={busy}
                onClick={() => openParentalGate({ kind: 'restore_google_play' })}
                className="min-h-[38px] px-3.5 rounded-xl bg-white hover:bg-[#F4F8FD] border border-[#DCE6F5] text-xs font-semibold text-[#0D2B6B] inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isTr ? 'Satın Alımları Geri Yükle' : 'Restore Purchases'}
              </button>
            )}
          </div>
        </div>

        {/* Provider Availability Summary (honest setup state — no fake upgrades) */}
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-3 border-t border-[#287CF5]/15 text-[11px] text-[#52678E]">
          {priority.ordered.map((pid) => {
            const ready = available[pid];
            return (
              <span key={pid} className="inline-flex items-center gap-1.5 font-medium">
                <span
                  className={`w-2 h-2 rounded-full ${ready ? 'bg-[#16A34A]' : 'bg-[#94A3B8]'}`}
                  aria-hidden="true"
                />
                <span className={ready ? 'text-[#0D2B6B] font-semibold' : ''}>
                  {providerLabel(pid, isTr)}:{' '}
                  {ready
                    ? isTr
                      ? 'Hazır'
                      : 'Ready'
                    : isTr
                      ? 'Yapılandırma bekliyor'
                      : 'Setup pending'}
                </span>
              </span>
            );
          })}
        </div>
      </div>

      {notice && (
        <div
          role="status"
          className="px-4 py-3 rounded-2xl bg-white border border-[#287CF5]/40 text-xs font-semibold text-[#0D2B6B]"
        >
          {notice}
        </div>
      )}

      {/* Controls: Annual / Monthly + Founding Member Early-Bird + Local TR Card Gateway Selector */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex p-1 bg-white border border-[#DCE6F5] rounded-2xl gap-1">
            {[
              { id: 'annual' as const, label: isTr ? 'Yıllık (%38’e varan indirim)' : 'Annual (Save up to 38%)' },
              { id: 'monthly' as const, label: isTr ? 'Aylık' : 'Monthly' },
            ].map((opt) => {
              const active = interval === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setInterval(opt.id);
                  }}
                  className={`relative min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                    active ? 'text-white' : 'text-[#52678E] hover:text-[#0D2B6B]'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="pricing-interval-pill"
                      transition={SPRING_PLAYFUL}
                      className="absolute inset-0 rounded-xl bg-[#0D2B6B]"
                    />
                  )}
                  <span className="relative z-10">{opt.label}</span>
                </button>
              );
            })}
          </div>

          {interval === 'annual' && (
            <label className="inline-flex items-center gap-2.5 text-xs font-semibold text-[#0D2B6B] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={foundingActive}
                onChange={(e) => {
                  playTapSound();
                  setFoundingActive(e.target.checked);
                }}
                className="accent-[#FFAB45] w-4 h-4 rounded"
              />
              <span>
                {isTr
                  ? `Kurucu Üye (İlk ${FOUNDING_OFFER_LIMIT} aile)`
                  : `Founding Family (First ${FOUNDING_OFFER_LIMIT})`}
              </span>
            </label>
          )}
        </div>

        {region === 'TR' && (
          <div className="inline-flex items-center gap-2 text-xs text-[#52678E]">
            <CreditCard className="w-4 h-4 text-[#0D2B6B] shrink-0" />
            <span className="font-semibold text-[#0D2B6B] whitespace-nowrap">
              {isTr ? 'Yerel kart:' : 'Local card:'}
            </span>
            <select
              value={selectedLocalProvider}
              onChange={(e) => {
                playTapSound();
                setLocalGateway(e.target.value === 'paytr' ? 'paytr' : 'iyzico');
              }}
              className="min-h-[38px] px-3 rounded-xl border border-[#DCE6F5] bg-white text-xs font-semibold text-[#0D2B6B] cursor-pointer"
              aria-label={isTr ? 'Yerel ödeme sağlayıcısı seç' : 'Select local card provider'}
            >
              <option value="iyzico">
                iyzico {!available.iyzico ? (isTr ? '(hazırlık)' : '(pending)') : ''}
              </option>
              <option value="paytr">
                PayTR {!available.paytr ? (isTr ? '(hazırlık)' : '(pending)') : ''}
              </option>
            </select>
          </div>
        )}
      </div>

      {/* Consumer Parent Pricing Cards (Free / Plus / Family 4 Kids) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 items-stretch">
        {TURKEY_LAUNCH_PLANS.map((plan) => {
          const isCurrent = activeTier === plan.id;
          const isAnnual = interval === 'annual';
          const effectiveAnnual = getEffectiveAnnualTry(plan, foundingActive);
          const regularAnnual = plan.annualTry;
          const showFoundingDiscount =
            isAnnual &&
            foundingActive &&
            typeof plan.foundingAnnualTry === 'number' &&
            plan.foundingAnnualTry < regularAnnual;
          const monthlyEq = isAnnual ? getMonthlyEquivalent(effectiveAnnual) : plan.monthlyTry;
          const discountPct = isAnnual ? getAnnualDiscountPct(plan.monthlyTry, effectiveAnnual) : 0;
          const perChildMonthly =
            plan.childProfiles > 1 ? Math.round(monthlyEq / plan.childProfiles) : null;
          const paidPlan = plan.id as 'plus' | 'pro';
          const canonicalProductId =
            plan.id !== 'free' ? getBillingProductId(paidPlan, billingPeriod) : null;

          return (
            <motion.div
              key={plan.id}
              whileHover={{ y: -4 }}
              transition={SPRING_PLAYFUL}
              className={`bg-white rounded-3xl border p-6 flex flex-col justify-between gap-6 ${
                plan.highlight
                  ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20 shadow-md'
                  : isCurrent
                    ? 'border-[#19C6C5] ring-2 ring-[#19C6C5]/20'
                    : 'border-[#DCE6F5]'
              }`}
            >
              <div className="space-y-4">
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 text-xs font-medium text-[#52678E]">
                    <span>{isTr ? plan.subtitleTr : plan.subtitleEn}</span>
                    <span
                      className={
                        plan.highlight
                          ? 'font-bold text-[#287CF5]'
                          : isCurrent
                            ? 'font-bold text-[#19C6C5]'
                            : ''
                      }
                    >
                      {isCurrent
                        ? isTr
                          ? 'Mevcut'
                          : 'Active'
                        : isTr
                          ? plan.badgeTr || ''
                          : plan.badgeEn || ''}
                    </span>
                  </div>
                  <h3 className="font-display text-2xl font-bold text-[#0D2B6B]">
                    {isTr ? plan.nameTr : plan.nameEn}
                    {plan.childProfiles > 1 ? (isTr ? ' (4 Çocuk)' : ' (4 Kids)') : ''}
                  </h3>
                </div>

                {/* Price Block */}
                <div className="space-y-1 pb-4 border-b border-[#DCE6F5]">
                  {plan.monthlyTry === 0 ? (
                    <div className="font-display text-3xl font-extrabold text-[#0D2B6B] tabular-nums">
                      {formatTry(0)}
                      <span className="text-sm font-medium text-[#52678E] ml-1.5">
                        {isTr ? '/ her zaman' : '/ forever'}
                      </span>
                    </div>
                  ) : isAnnual ? (
                    <>
                      <div className="flex items-baseline gap-2 flex-wrap">
                        <span className="font-display text-3xl font-extrabold text-[#0D2B6B] tabular-nums">
                          {formatTry(effectiveAnnual)}
                        </span>
                        <span className="text-xs font-semibold text-[#52678E]">
                          {isTr ? '/ yıl' : '/ year'}
                        </span>
                        {showFoundingDiscount && (
                          <span className="text-xs text-[#94A3B8] line-through tabular-nums">
                            {formatTry(regularAnnual)}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#16A34A] tabular-nums">
                        {isTr
                          ? `Ayda ~${formatTry(monthlyEq)} · %${discountPct} avantajlı`
                          : `~${formatTry(monthlyEq)}/mo · Save ${discountPct}%`}
                      </p>
                    </>
                  ) : (
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display text-3xl font-extrabold text-[#0D2B6B] tabular-nums">
                        {formatTry(plan.monthlyTry)}
                      </span>
                      <span className="text-xs font-semibold text-[#52678E]">
                        {isTr ? '/ ay' : '/ month'}
                      </span>
                    </div>
                  )}

                  {perChildMonthly !== null && (
                    <p className="text-xs font-medium text-[#287CF5] tabular-nums">
                      {isTr
                        ? `Çocuk başına ayda sadece ~${formatTry(perChildMonthly)}`
                        : `Only ~${formatTry(perChildMonthly)} per child / month`}
                    </p>
                  )}

                  <p className="text-[11px] text-[#52678E] tabular-nums">
                    {isTr
                      ? `Günlük kota: ${plan.dailyAiLimit} AI · ${plan.dailyTtsLimit} TTS`
                      : `Daily quota: ${plan.dailyAiLimit} AI · ${plan.dailyTtsLimit} TTS`}
                  </p>
                  {canonicalProductId && (
                    <p className="text-[10px] text-[#94A3B8] font-mono">
                      {canonicalProductId}
                    </p>
                  )}
                </div>

                {/* Feature List */}
                <ul className="space-y-2.5 text-xs text-[#334155]">
                  {(isTr ? plan.featuresTr : plan.featuresEn).map((feat) => (
                    <li key={feat} className="flex items-start gap-2 leading-relaxed">
                      <CheckCircle2 className="w-4 h-4 text-[#19C6C5] shrink-0 mt-0.5" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Multi-Provider Action Buttons + Parent Trust Promise */}
              <div className="space-y-2">
                {plan.id === 'free' ? (
                  <div className="w-full min-h-[44px] rounded-xl bg-[#F4F8FD] border border-[#DCE6F5] text-xs font-semibold text-[#52678E] flex items-center justify-center">
                    {isCurrent
                      ? isTr
                        ? 'Ücretsiz Plan Aktif'
                        : 'Free Plan Active'
                      : isTr
                        ? 'Başlangıç Planı'
                        : 'Starter Tier'}
                  </div>
                ) : (
                  <>
                    {plan.id === 'plus' &&
                      (billing?.trialEligible ?? state.subscriptionTier === 'free') && (
                        <button
                          type="button"
                          disabled={busy}
                          onClick={() => openParentalGate({ kind: 'trial' })}
                          className="w-full min-h-[44px] rounded-xl bg-[#0D2B6B] hover:bg-[#173D8F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60 transition-transform active:scale-[0.98]"
                        >
                          <Sparkles className="w-4 h-4 text-[#FFAB45]" />
                          {isTr ? '7 Gün Ücretsiz Dene' : 'Start 7-Day Free Trial'}
                        </button>
                      )}

                    {/* ANDROID PRIMARY: Google Play Billing */}
                    {runtimePlatform === 'android' && (
                      <>
                        <button
                          type="button"
                          disabled={busy || isCurrent || !available.google_play}
                          onClick={() =>
                            openParentalGate({
                              kind: 'google_play',
                              plan: paidPlan,
                              period: billingPeriod,
                            })
                          }
                          className={`w-full min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] ${
                            available.google_play && !isCurrent
                              ? 'bg-[#287CF5] hover:bg-[#1D68D8] text-white cursor-pointer'
                              : 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                          }`}
                        >
                          {available.google_play ? (
                            <Smartphone className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
                          )}
                          {isCurrent
                            ? isTr
                              ? 'Mevcut Planınız'
                              : 'Current Plan'
                            : isTr
                              ? 'Google Play ile Abone Ol'
                              : 'Subscribe with Google Play'}
                        </button>

                        {!isCurrent && region === 'TR' && (
                          <button
                            type="button"
                            disabled={busy || !anyLocalCardConfigured}
                            onClick={() =>
                              openParentalGate({
                                kind: 'tr_checkout',
                                provider: selectedLocalProvider,
                                plan: paidPlan,
                                period: billingPeriod,
                              })
                            }
                            className={`w-full min-h-[40px] rounded-xl border text-xs font-semibold inline-flex items-center justify-center gap-1.5 ${
                              anyLocalCardConfigured
                                ? 'bg-white hover:bg-[#F4F8FD] border-[#DCE6F5] text-[#0D2B6B] cursor-pointer'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                            }`}
                          >
                            {anyLocalCardConfigured ? (
                              <CreditCard className="w-3.5 h-3.5" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                            {isTr
                              ? `Yerel Kart ile Öde (${selectedLocalProvider === 'paytr' ? 'PayTR' : 'iyzico'})`
                              : `Local Card (${selectedLocalProvider === 'paytr' ? 'PayTR' : 'iyzico'})`}
                          </button>
                        )}
                      </>
                    )}

                    {/* WEB / PWA (TR REGION PRIMARY): iyzico / PayTR */}
                    {runtimePlatform !== 'android' && region === 'TR' && (
                      <>
                        <button
                          type="button"
                          disabled={busy || isCurrent || !anyLocalCardConfigured}
                          onClick={() =>
                            openParentalGate({
                              kind: 'tr_checkout',
                              provider: selectedLocalProvider,
                              plan: paidPlan,
                              period: billingPeriod,
                            })
                          }
                          className={`w-full min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] ${
                            anyLocalCardConfigured && !isCurrent
                              ? plan.highlight
                                ? 'bg-[#287CF5] hover:bg-[#1D68D8] text-white cursor-pointer'
                                : 'bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] cursor-pointer'
                              : 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                          }`}
                        >
                          {anyLocalCardConfigured ? (
                            <CreditCard className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
                          )}
                          {isCurrent
                            ? isTr
                              ? 'Mevcut Planınız'
                              : 'Current Plan'
                            : isTr
                              ? `Yerel Kart ile Öde (${selectedLocalProvider === 'paytr' ? 'PayTR' : 'iyzico'})`
                              : `Pay by Local Card (${selectedLocalProvider === 'paytr' ? 'PayTR' : 'iyzico'})`}
                        </button>

                        {!isCurrent && (
                          <button
                            type="button"
                            disabled={busy || !available.stripe}
                            onClick={() =>
                              openParentalGate({
                                kind: 'stripe',
                                plan: paidPlan,
                                interval,
                                founding: isAnnual && foundingActive,
                              })
                            }
                            className={`w-full min-h-[38px] rounded-xl border text-[11px] font-semibold inline-flex items-center justify-center gap-1.5 ${
                              available.stripe
                                ? 'bg-white hover:bg-[#F4F8FD] border-[#DCE6F5] text-[#52678E] cursor-pointer'
                                : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#94A3B8] cursor-not-allowed'
                            }`}
                          >
                            {available.stripe ? (
                              <Globe className="w-3.5 h-3.5" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
                            )}
                            {isTr
                              ? 'Yurt Dışı / Diğer Kart (Stripe)'
                              : 'International Card (Stripe)'}
                          </button>
                        )}
                      </>
                    )}

                    {/* GLOBAL REGION PRIMARY: Stripe */}
                    {runtimePlatform !== 'android' && region === 'GLOBAL' && (
                      <button
                        type="button"
                        disabled={busy || isCurrent || !available.stripe}
                        onClick={() =>
                          openParentalGate({
                            kind: 'stripe',
                            plan: paidPlan,
                            interval,
                            founding: isAnnual && foundingActive,
                          })
                        }
                        className={`w-full min-h-[44px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-transform active:scale-[0.98] ${
                          available.stripe && !isCurrent
                            ? plan.highlight
                              ? 'bg-[#287CF5] hover:bg-[#1D68D8] text-white cursor-pointer'
                              : 'bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] cursor-pointer'
                            : 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                        }`}
                      >
                        {available.stripe ? (
                          <Globe className="w-3.5 h-3.5" />
                        ) : (
                          <Lock className="w-3.5 h-3.5" />
                        )}
                        {isCurrent
                          ? isTr
                            ? 'Mevcut Planınız'
                            : 'Current Plan'
                          : isTr
                            ? 'Stripe ile Öde'
                            : 'Checkout with Stripe'}
                      </button>
                    )}

                    {!isCurrent &&
                      ((runtimePlatform === 'android' && !available.google_play) ||
                        (runtimePlatform !== 'android' &&
                          region === 'TR' &&
                          !anyLocalCardConfigured &&
                          !available.stripe) ||
                        (runtimePlatform !== 'android' &&
                          region === 'GLOBAL' &&
                          !available.stripe)) && (
                        <p className="text-[10px] text-[#64748B] text-center leading-snug">
                          {isTr
                            ? 'Ödeme sağlayıcı anahtarları henüz eklenmediği için tahsilat kapalıdır.'
                            : 'Checkout is disabled until provider credentials are configured.'}
                        </p>
                      )}

                    <p className="text-[11px] text-[#52678E] text-center leading-snug pt-0.5">
                      {isTr
                        ? 'Çocuklar tek başına satın alamaz · Aboneliğinizi dilediğiniz zaman iptal edebilirsiniz.'
                        : 'Children cannot purchase alone · You can cancel your subscription anytime.'}
                    </p>
                  </>
                )}
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Competitor Comparison Strip (Turkey Market Context) */}
      <section className="bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-6 space-y-4">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0D2B6B]">
            {isTr ? 'Türkiye Rakip Fiyat Karşılaştırması' : 'Turkey Market Price Comparison'}
          </h3>
          <p className="text-xs text-[#52678E] mt-0.5">
            {isTr
              ? 'Güncel aylık yaklaşık bantlara göre ÖğrenGo Kids konumlandırması.'
              : 'Approximate monthly market pricing compared with ÖğrenGo Kids.'}
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#DCE6F5] text-[#52678E]">
                <th className="py-2.5 pr-4 font-semibold">{isTr ? 'Uygulama / Model' : 'Platform'}</th>
                <th className="py-2.5 px-4 font-semibold">{isTr ? 'Aylık Band' : 'Monthly Range'}</th>
                <th className="py-2.5 pl-4 font-semibold">{isTr ? 'Özet Fark' : 'Highlight'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#DCE6F5]/70">
              {TURKEY_COMPETITOR_BENCHMARKS.map((row) => (
                <tr
                  key={row.nameTr}
                  className={row.isSelf ? 'bg-[#EAF2FD]/55 font-semibold text-[#0D2B6B]' : 'text-[#52678E]'}
                >
                  <td className="py-3 pr-4">
                    <div className="text-[#0D2B6B] font-semibold">{isTr ? row.nameTr : row.nameEn}</div>
                    <div className="text-[11px] font-normal text-[#52678E]">
                      {isTr ? row.typeTr : row.typeEn}
                    </div>
                  </td>
                  <td className="py-3 px-4 tabular-nums whitespace-nowrap font-semibold">
                    {row.monthlyRangeTr}
                  </td>
                  <td className="py-3 pl-4">{isTr ? row.noteTr : row.noteEn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Separate Schools & Preschools B2B Offer Card */}
      <section className="rounded-3xl bg-[#0D2B6B] text-white p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center shrink-0">
            <Building2 className="w-6 h-6 text-[#FFAB45]" />
          </div>
          <div className="space-y-1">
            <p className="text-xs text-white/75">
              {isTr ? 'Kurumsal Lisans · B2B' : 'Institutional Licensing · B2B'}
            </p>
            <h3 className="font-display text-xl font-bold leading-snug">
              {isTr ? 'Okullar & Kreşler İçin' : 'For Schools & Preschools'}
            </h3>
            <p className="text-xs text-white/80 max-w-xl leading-relaxed">
              {isTr
                ? 'Anaokulları ve ilkokullar için toplu öğrenci lisansı, öğretmen sınıf paneli, MEB Pre-A1 uyumlu raporlar ve yazdırılabilir etkinlik setleri.'
                : 'Bulk student licenses, teacher classroom dashboard, MEB Pre-A1 progress reports, and printable activity packs.'}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            playTapSound();
            setSchoolSubmitted(false);
            setSchoolModalOpen(true);
          }}
          className="min-h-[46px] px-6 rounded-2xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-sm cursor-pointer shrink-0 whitespace-nowrap inline-flex items-center gap-2"
        >
          <Users className="w-4 h-4" />
          {isTr ? 'Teklif Al' : 'Request Quote'}
        </button>
      </section>

      {/* Parental Verification Gate Modal */}
      <AnimatePresence>
        {gateAction && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={isTr ? 'Ebeveyn Doğrulama Kapısı' : 'Parental Verification Gate'}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={SPRING_PLAYFUL}
              className="bg-white rounded-3xl border border-[#DCE6F5] max-w-md w-full p-6 space-y-5 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-[#E6F9F9] flex items-center justify-center text-[#0D2B6B] shrink-0">
                    <ShieldCheck className="w-6 h-6 text-[#16A34A]" />
                  </div>
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#0D2B6B]">
                      {isTr ? 'Ebeveyn Doğrulaması' : 'Parental Check'}
                    </h3>
                    <p className="text-xs text-[#52678E]">
                      {isTr
                        ? 'Çocukların yanlışlıkla işlem yapmasını önler'
                        : 'Prevents accidental child purchases'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setGateAction(null)}
                  className="min-w-[36px] min-h-[36px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#52678E] cursor-pointer"
                  aria-label={isTr ? 'Kapat' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] text-center space-y-3">
                <p className="text-xs font-medium text-[#52678E]">
                  {isTr ? 'Devam etmek için işlemi yanıtlayın:' : 'Solve to confirm you are a parent:'}
                </p>
                <p className="font-display text-2xl font-extrabold text-[#0D2B6B] tabular-nums">
                  {challenge.question}
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {challenge.options.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => {
                        if (opt === challenge.answer) {
                          void executeConfirmedAction(gateAction);
                        } else {
                          setGateError(
                            isTr
                              ? 'Yanlış yanıt, lütfen tekrar deneyin.'
                              : 'Incorrect answer, please try again.'
                          );
                        }
                      }}
                      className="min-h-[46px] rounded-xl bg-white hover:bg-[#EAF2FD] border border-[#DCE6F5] font-display font-bold text-base text-[#0D2B6B] tabular-nums cursor-pointer transition-colors"
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {gateError && <p className="text-xs font-semibold text-[#DC2626]">{gateError}</p>}
              </div>

              <p className="text-[11px] text-[#52678E] text-center leading-relaxed">
                {isTr
                  ? 'Çocuklar tek başına satın alamaz · Aboneliğinizi dilediğiniz zaman iptal edebilirsiniz.'
                  : 'Children cannot purchase alone · You can cancel your subscription anytime.'}
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Schools & Preschools B2B Offer Modal */}
      <AnimatePresence>
        {schoolModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
            aria-label={isTr ? 'Okullar ve Kreşler İçin Teklif' : 'Schools & Preschools Quote'}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94 }}
              transition={SPRING_PLAYFUL}
              className="bg-white rounded-3xl border border-[#DCE6F5] max-w-lg w-full p-6 space-y-5 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="font-display text-xl font-bold text-[#0D2B6B]">
                    {isTr ? 'Okullar & Kreşler İçin Teklif' : 'Schools & Preschools Proposal'}
                  </h3>
                  <p className="text-xs text-[#52678E] mt-0.5">
                    {isTr
                      ? 'Öğrenci sayısına göre özel toplu lisanslandırma.'
                      : 'Custom bulk licensing tailored to your student count.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSchoolModalOpen(false)}
                  className="min-w-[36px] min-h-[36px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#52678E] cursor-pointer"
                  aria-label={isTr ? 'Kapat' : 'Close'}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {schoolSubmitted ? (
                <div className="p-5 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40 text-center space-y-2">
                  <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto" />
                  <p className="font-display font-bold text-base text-[#0D2B6B]">
                    {isTr ? 'Talebiniz Alındı' : 'Request Received'}
                  </p>
                  <p className="text-xs text-[#52678E]">
                    {isTr
                      ? `${schoolName || 'Kurumunuz'} için ${studentCount} öğrencilik teklif özeti hazırlandı. Ekibimiz ${schoolContact || 'iletişim adresiniz'} üzerinden dönüş yapacaktır.`
                      : `Your quote request for ${studentCount} students has been recorded.`}
                  </p>
                </div>
              ) : (
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    playCelebrationSound();
                    setSchoolSubmitted(true);
                  }}
                  className="space-y-3.5"
                >
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0D2B6B]">
                      {isTr ? 'Kurum / Kreş / Okul Adı' : 'School Name'}
                    </span>
                    <input
                      type="text"
                      required
                      value={schoolName}
                      onChange={(e) => setSchoolName(e.target.value)}
                      placeholder={isTr ? 'Örn. Güneş Anaokulu' : 'e.g. Sunshine Preschool'}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm text-[#0D2B6B]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0D2B6B]">
                      {isTr ? 'Yetkili E-posta veya Telefon' : 'Contact Email or Phone'}
                    </span>
                    <input
                      type="text"
                      required
                      value={schoolContact}
                      onChange={(e) => setSchoolContact(e.target.value)}
                      placeholder="ornek@okul.edu.tr"
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm text-[#0D2B6B]"
                    />
                  </label>
                  <label className="block space-y-1">
                    <span className="text-xs font-semibold text-[#0D2B6B]">
                      {isTr ? 'Tahmini Öğrenci Sayısı' : 'Estimated Students'}
                    </span>
                    <select
                      value={studentCount}
                      onChange={(e) => setStudentCount(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm text-[#0D2B6B]"
                    >
                      <option value="15–30">15–30</option>
                      <option value="30–80">30–80</option>
                      <option value="80–200">80–200</option>
                      <option value="200+">200+</option>
                    </select>
                  </label>

                  <button
                    type="submit"
                    className="w-full min-h-[46px] rounded-xl bg-[#0D2B6B] hover:bg-[#173D8F] text-white font-display font-bold text-sm cursor-pointer transition-transform active:scale-[0.98]"
                  >
                    {isTr ? 'Kurumsal Teklif İste' : 'Submit School Inquiry'}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
