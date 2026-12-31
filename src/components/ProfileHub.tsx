import { useState, useEffect } from 'react';
import {
  BarChart3,
  Trophy,
  Target,
  Award,
  Globe,
  CreditCard,
  Settings,
  ShieldCheck,
  Database,
  ChevronRight,
  Download,
  Trash2,
  CheckCircle2,
  Lock,
  Flame,
  RefreshCw,
  LogOut,
  ExternalLink,
  Share2,
  Copy,
  Gift,
  GraduationCap,
  Sparkles,
  KeyRound,
  Shirt,
  Users,
} from 'lucide-react';
import type { AgeGroup, BillingStatusInfo, ClassroomSummary, FamilyProfileMeta, LearnerState, LeagueStandingRow, OgoShopState, ProfileSubView, TeacherId, UILanguage } from '../types';
import { LANGUAGE_ROADMAP, TEACHERS } from '../data/assets';
import { CURRICULUM_UNITS, getAllLessons } from '../data/curriculum';
import { ACHIEVEMENTS, DAILY_MISSIONS, WEEKLY_LEAGUE_SAMPLE } from '../data/gamification';
import { getTodayKey } from '../lib/storage';
import { getStorageModeLabel } from '../lib/supabaseRepository';
import {
  createCheckoutSession,
  fetchBillingStatus,
  fetchLiveLeague,
  fetchMyClassrooms,
  fetchReferralStatus,
  joinClassroomByCode,
  redeemReferralCode,
  requestParentalConsentCode,
  startFreeTrial,
  trackProductEvent,
  verifyParentalConsentCode,
} from '../lib/api';
import { adminApi, type AdminUserRow } from '../lib/adminApi';
import { ResilientImage } from './Brand';
import { OgoCharacter } from './OgoCharacter';
import { OgoShopPanel } from './OgoShopPanel';
import { FamilyProfileManager } from './FamilyProfileManager';
import { ParentWeeklySummaryCard } from './ParentWeeklySummaryCard';

interface ProfileHubProps {
  state: LearnerState;
  activeSub: ProfileSubView;
  onChangeSub: (sub: ProfileSubView) => void;
  onUpdateProfile: (patch: Partial<LearnerState['profile']>) => void;
  onUpdateParental: (patch: Partial<LearnerState['parentalControls']>) => void;
  onUpdateOgoShop?: (nextShop: OgoShopState) => void;
  familyProfiles?: FamilyProfileMeta[];
  activeFamilyProfileId?: string;
  onSwitchFamilyProfile?: (profileId: string) => void;
  onAddFamilyProfile?: (input: { name: string; ageGroup: AgeGroup; preferredTeacher: TeacherId }) => void;
  onRemoveFamilyProfile?: (profileId: string) => void;
  onToggleUnitPublish: (unitId: string) => void;
  onExportData: () => void;
  onResetAllData: () => void;
  onOpenAdminPortal?: () => void;
  onSyncCloud?: () => void;
  onSignOut?: () => void | Promise<void>;
  signingOut?: boolean;
  syncStatusText?: string;
  authEmail?: string | null;
}

export function ProfileHub({
  state,
  activeSub,
  onChangeSub,
  onUpdateProfile,
  onUpdateParental,
  onUpdateOgoShop,
  familyProfiles = [],
  activeFamilyProfileId,
  onSwitchFamilyProfile,
  onAddFamilyProfile,
  onRemoveFamilyProfile,
  onToggleUnitPublish,
  onExportData,
  onResetAllData,
  onOpenAdminPortal,
  onSyncCloud,
  onSignOut,
  signingOut = false,
  syncStatusText,
  authEmail,
}: ProfileHubProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [confirmReset, setConfirmReset] = useState(false);
  const [linkedChildren, setLinkedChildren] = useState<AdminUserRow[]>([]);
  const [loadingChildren, setLoadingChildren] = useState(false);
  const [childrenErr, setChildrenErr] = useState('');

  // Phase 2-4 Live League, Referrals, Billing, Parental Code & B2B Classrooms state
  const [liveLeague, setLiveLeague] = useState<{
    standings: LeagueStandingRow[];
    leagueTier: 'bronze' | 'silver' | 'gold' | 'diamond';
    userRank: number | null;
    hidden: boolean;
    live: boolean;
  } | null>(null);
  const [referral, setReferral] = useState<{
    code: string | null;
    redeemedCount: number;
    alreadyRedeemedByMe: boolean;
    migration006Required?: boolean;
  } | null>(null);
  const [redeemInput, setRedeemInput] = useState('');
  const [referralNotice, setReferralNotice] = useState('');
  const [copiedCode, setCopiedCode] = useState(false);

  const [billing, setBilling] = useState<BillingStatusInfo | null>(null);
  const [billingBusy, setBillingBusy] = useState(false);
  const [billingNotice, setBillingNotice] = useState('');

  const [consentCodeInput, setConsentCodeInput] = useState('');
  const [consentDeclarationAccepted, setConsentDeclarationAccepted] = useState(false);
  const [consentSentMsg, setConsentSentMsg] = useState('');
  const [consentBusy, setConsentBusy] = useState(false);

  const [classrooms, setClassrooms] = useState<ClassroomSummary[]>([]);
  const [joinClassInput, setJoinClassInput] = useState('');
  const [classNotice, setClassNotice] = useState('');

  const canViewLinkedChildren =
    Boolean(authEmail) && (state.profile.role === 'parent' || state.profile.role === 'admin');

  useEffect(() => {
    if (activeSub !== 'parental' || !canViewLinkedChildren) return;
    let active = true;
    setLoadingChildren(true);
    setChildrenErr('');
    adminApi
      .getMyChildren()
      .then((res) => {
        if (active) setLinkedChildren(res.children || []);
      })
      .catch((err) => {
        if (active) setChildrenErr(err instanceof Error ? err.message : 'Veri yüklenemedi.');
      })
      .finally(() => {
        if (active) setLoadingChildren(false);
      });
    return () => {
      active = false;
    };
  }, [activeSub, canViewLinkedChildren]);

  useEffect(() => {
    if (!authEmail) return;
    if (activeSub === 'league') {
      fetchLiveLeague()
        .then((res) =>
          setLiveLeague({
            standings: res.standings,
            leagueTier: res.leagueTier,
            userRank: res.userRank,
            hidden: res.leagueHiddenByParentalControl,
            live: true,
          })
        )
        .catch(() => {});
    }
    if (activeSub === 'overview' || activeSub === 'league') {
      fetchReferralStatus()
        .then((res) =>
          setReferral({
            code: res.code,
            redeemedCount: res.redeemedCount,
            alreadyRedeemedByMe: res.alreadyRedeemedByMe,
            migration006Required: res.migration006Required,
          })
        )
        .catch(() => {});
    }
    if (activeSub === 'subscription') {
      trackProductEvent('paywall_viewed', { currentTier: state.subscriptionTier });
      fetchBillingStatus().then(setBilling).catch(() => {});
    }
    if (activeSub === 'missions') {
      fetchMyClassrooms().then((res) => setClassrooms(res.classrooms || [])).catch(() => {});
    }
  }, [activeSub, authEmail, state.subscriptionTier]);

  const allLessons = getAllLessons();
  const completedCount = allLessons.filter((l) => state.lessonProgress[l.id]?.status === 'completed').length;
  const activeTeacher = TEACHERS[state.profile.preferredTeacher];

  const todayKey = getTodayKey();
  const todayStats = state.dailyHistory.find((d) => d.date === todayKey) || {
    xp: state.todayXp,
    lessonsCompleted: 0,
    wordsReviewed: 0,
    speakingTurns: 0,
  };

  const canManageContent = state.profile.role === 'admin' || state.profile.role === 'content_editor';

  const navItems: Array<{ id: ProfileSubView; labelTr: string; labelEn: string; icon: typeof BarChart3 }> = [
    { id: 'overview', labelTr: 'Özet', labelEn: 'Overview', icon: Award },
    { id: 'wardrobe', labelTr: 'Ogo Dolabı', labelEn: 'Wardrobe', icon: Shirt },
    { id: 'family', labelTr: 'Aile', labelEn: 'Family', icon: Users },
    { id: 'analytics', labelTr: 'Analitik', labelEn: 'Analytics', icon: BarChart3 },
    { id: 'missions', labelTr: 'Görevler', labelEn: 'Missions', icon: Target },
    { id: 'league', labelTr: 'Lig', labelEn: 'League', icon: Trophy },
    { id: 'achievements', labelTr: 'Rozetler', labelEn: 'Badges', icon: Award },
    { id: 'courses', labelTr: 'Diller', labelEn: 'Courses', icon: Globe },
    { id: 'subscription', labelTr: 'Üyelik', labelEn: 'Plans', icon: CreditCard },
    { id: 'parental', labelTr: 'Ebeveyn', labelEn: 'Parental', icon: ShieldCheck },
    { id: 'settings', labelTr: 'Ayarlar', labelEn: 'Settings', icon: Settings },
    ...(canManageContent ? [{ id: 'admin' as ProfileSubView, labelTr: 'Yönetim', labelEn: 'CMS Arch', icon: Database }] : []),
  ];

  // Build 7-day chart values
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date(Date.now() - (6 - i) * 86_400_000);
    const key = d.toISOString().slice(0, 10);
    const found = state.dailyHistory.find((h) => h.date === key);
    return {
      key,
      label: d.toLocaleDateString(isTr ? 'tr-TR' : 'en-US', { weekday: 'short' }),
      xp: found?.xp || 0,
    };
  });
  const maxDayXp = Math.max(30, ...last7Days.map((d) => d.xp));

  const leagueRows = [
    ...WEEKLY_LEAGUE_SAMPLE,
    { id: 'me', name: state.profile.name, xp: state.totalXp, level: state.profile.currentLevel, isUser: true },
  ].sort((a, b) => b.xp - a.xp);

  const isChildRestricted = state.profile.ageGroup === 'child' && state.parentalControls.hidePublicLeaderboards;

  return (
    <div className="space-y-6">
      {/* Top Profile Banner */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          {state.profile.preferredTeacher === 'ogo' ? (
            <OgoCharacter
              state={state.earnedAchievements.length > 0 ? 'levelUp' : 'greeting'}
              size="sm"
              interactive
              uiLang={state.profile.uiLang}
              alt={state.profile.name}
              className="shrink-0"
            />
          ) : (
            <ResilientImage
              src={activeTeacher.avatar}
              alt={state.profile.name}
              className="w-16 h-16 rounded-2xl object-cover border border-[#DCE6F5] bg-[#F4F8FD] shrink-0"
            />
          )}
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">{state.profile.name}</h1>
            <p className="text-xs text-[#52678E] mt-0.5">
              {state.profile.currentLevel} · {state.profile.ageGroup} · {state.subscriptionTier.toUpperCase()} · {activeTeacher.name}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-6 text-sm tabular-nums">
          <div>
            <p className="text-xs text-[#52678E]">XP</p>
            <p className="font-display font-bold text-lg text-[#0D2B6B]">{state.totalXp}</p>
          </div>
          <div>
            <p className="text-xs text-[#52678E]">{isTr ? 'Seri' : 'Streak'}</p>
            <p className="font-display font-bold text-lg text-[#F59724] flex items-center gap-1">
              <Flame className="w-4 h-4" />
              {state.currentStreak}
            </p>
          </div>
          <div>
            <p className="text-xs text-[#52678E]">{isTr ? 'Ders' : 'Lessons'}</p>
            <p className="font-display font-bold text-lg text-[#19C6C5]">
              {completedCount}/{allLessons.length}
            </p>
          </div>
          {onSignOut && (
            <button
              onClick={onSignOut}
              disabled={signingOut}
              className="min-h-[38px] px-3.5 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] disabled:opacity-60 text-[#DC2626] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5" />
              {signingOut ? (isTr ? 'Çıkış…' : 'Signing out…') : isTr ? 'Çıkış Yap' : 'Sign Out'}
            </button>
          )}
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="profile-subnav pb-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = activeSub === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onChangeSub(item.id)}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 transition-colors ${
                active ? 'bg-[#0D2B6B] text-white' : 'bg-white border border-[#DCE6F5] text-[#52678E] hover:text-[#0D2B6B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {isTr ? item.labelTr : item.labelEn}
            </button>
          );
        })}
      </div>

      {/* OVERVIEW */}
      {activeSub === 'overview' && (
        <div className="space-y-4">
          <div className="bg-gradient-to-r from-[#EAF2FD] via-white to-[#E6F9F9] rounded-3xl border border-[#DCE6F5] p-5 flex items-center gap-4">
            <OgoCharacter
              state={state.earnedAchievements.length > 0 ? 'levelUp' : 'greeting'}
              size="sm"
              interactive
              uiLang={state.profile.uiLang}
              alt="Ogo"
              className="shrink-0"
            />
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#287CF5]">
                {isTr ? `Seviye: ${state.profile.currentLevel}` : `Level: ${state.profile.currentLevel}`}
              </p>
              <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
                {isTr
                  ? `${completedCount} ders ve ${state.earnedAchievements.length} rozet ile ilerliyorsun!`
                  : `Moving forward with ${completedCount} lessons and ${state.earnedAchievements.length} badges!`}
              </h2>
            </div>
          </div>

          {authEmail && referral && !referral.migration006Required && (
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-[#FFF7ED] border border-[#FFAB45]/40 text-[#E08A1E] flex items-center justify-center shrink-0">
                  <Gift className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-bold text-base text-[#0D2B6B]">
                    {isTr ? 'Arkadaşını Davet Et, İkiniz de +50 XP Kazanın!' : 'Invite a Friend, Both Earn +50 XP!'}
                  </h3>
                  <p className="text-xs text-[#52678E] mt-0.5">
                    {isTr
                      ? `Davet kodun: ${referral.code || '—'} · Davet edilen: ${referral.redeemedCount} kişi`
                      : `Your code: ${referral.code || '—'} · Invited friends: ${referral.redeemedCount}`}
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {referral.code && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(referral.code || '').catch(() => {});
                        setCopiedCode(true);
                        trackProductEvent('referral_shared', { method: 'copy' });
                        setTimeout(() => setCopiedCode(false), 1800);
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#EAF2FD] hover:bg-[#D5E6FB] text-[#0D2B6B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedCode ? (isTr ? 'Kopyalandı' : 'Copied') : referral.code}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const shareText = isTr
                          ? `ÖğrenGo ile İngilizce öğreniyorum! Davet kodum ${referral.code} ile kayıt ol, +50 XP kazan.`
                          : `Join me on ÖğrenGo! Use my code ${referral.code} to get +50 XP.`;
                        if (navigator.share) {
                          navigator.share({ title: 'ÖğrenGo', text: shareText, url: window.location.origin }).catch(() => {});
                        } else {
                          navigator.clipboard?.writeText(`${shareText} ${window.location.origin}`).catch(() => {});
                          setCopiedCode(true);
                        }
                        trackProductEvent('referral_shared', { method: 'share' });
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#0D2B6B] hover:bg-[#173D8F] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                      {isTr ? 'Paylaş' : 'Share'}
                    </button>
                  </>
                )}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { id: 'wardrobe' as ProfileSubView, titleTr: 'Ogo Dolabı', titleEn: 'Ogo Wardrobe', descTr: 'Yıldızlarınla kostüm, oda teması ve aksesuar aç', descEn: 'Unlock outfits, room themes, and accessories with stars', icon: Shirt },
            { id: 'family' as ProfileSubView, titleTr: 'Aile Profilleri', titleEn: 'Family Profiles', descTr: 'Tek hesapta 4 çocuk profili ve ayrı ilerleme takibi', descEn: 'Up to 4 child profiles with independent progress', icon: Users },
            { id: 'analytics' as ProfileSubView, titleTr: 'Öğrenme Analitiği', titleEn: 'Learning Analytics', descTr: 'Haftalık XP, kelime kalıcılığı ve beceri ilerlemesi', descEn: 'Weekly XP, retention trends, and skill breakdown', icon: BarChart3 },
            { id: 'courses' as ProfileSubView, titleTr: 'Dil ve Kurs Seçimi', titleEn: 'Courses & Languages', descTr: 'İngilizce aktif, 7 gelecek dil mimarisi hazır', descEn: 'English active, 7 future languages architected', icon: Globe },
            { id: 'league' as ProfileSubView, titleTr: 'Haftalık Lig', titleEn: 'Weekly League', descTr: 'Canlı haftalık sıralama ve çocuk gizlilik koruması', descEn: 'Live weekly standings with child privacy controls', icon: Trophy },
            { id: 'subscription' as ProfileSubView, titleTr: 'Üyelik Planları', titleEn: 'Subscription Tiers', descTr: '7 günlük Plus deneme ve Stripe abonelik yönetimi', descEn: '7-day Plus trial and Stripe subscription plans', icon: CreditCard },
            { id: 'parental' as ProfileSubView, titleTr: 'Ebeveyn Özeti & Kontrol', titleEn: 'Parent Summary & Controls', descTr: 'Haftalık Türkçe rapor, WhatsApp özeti ve çocuk güvenliği', descEn: 'Weekly progress report, WhatsApp share, and safety', icon: ShieldCheck },
            { id: 'settings' as ProfileSubView, titleTr: 'Ayarlar & Veri', titleEn: 'Settings & Privacy', descTr: 'TR/EN arayüz, öğretmen tercihi, dışa aktarma & silme', descEn: 'TR/EN UI, AI teacher preference, export & delete', icon: Settings },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => onChangeSub(card.id)}
                className="bg-white rounded-3xl border border-[#DCE6F5] p-5 text-left hover:border-[#287CF5]/60 transition-colors cursor-pointer flex flex-col justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="w-10 h-10 rounded-xl bg-[#EAF2FD] flex items-center justify-center text-[#287CF5]">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0D2B6B]">
                    {isTr ? card.titleTr : card.titleEn}
                  </h3>
                  <p className="text-xs text-[#52678E] leading-relaxed">
                    {isTr ? card.descTr : card.descEn}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#287CF5] inline-flex items-center gap-1">
                  {isTr ? 'Aç' : 'Open'}
                  <ChevronRight className="w-3.5 h-3.5" />
                </span>
              </button>
            );
          })}
          </div>
        </div>
      )}

      {/* OGO WARDROBE / SHOP */}
      {activeSub === 'wardrobe' && onUpdateOgoShop && (
        <OgoShopPanel state={state} onUpdateShop={onUpdateOgoShop} />
      )}

      {/* FAMILY PROFILES (up to 4 children) */}
      {activeSub === 'family' && (
        <FamilyProfileManager
          activeState={state}
          profiles={familyProfiles}
          activeProfileId={activeFamilyProfileId || state.profile.id}
          onSwitch={(id) => onSwitchFamilyProfile?.(id)}
          onAdd={(input) => onAddFamilyProfile?.(input)}
          onRemove={(id) => onRemoveFamilyProfile?.(id)}
        />
      )}

      {/* ANALYTICS */}
      {activeSub === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <OgoCharacter
                  variant="scientist"
                  state="thinking"
                  size="sm"
                  interactive
                  uiLang={state.profile.uiLang}
                  alt="Bilim OGO"
                  className="shrink-0"
                />
                <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
                  {isTr ? 'Son 7 Gün XP Aktivitesi' : 'Last 7 Days XP Activity'}
                </h2>
              </div>
              <span className="text-xs font-semibold text-[#52678E] tabular-nums">
                {isTr ? 'Hedef:' : 'Goal:'} {state.profile.dailyGoalXp} XP/day
              </span>
            </div>
            <div className="h-52 flex items-end gap-3 pt-4">
              {last7Days.map((d) => {
                const hPct = Math.max(6, Math.round((d.xp / maxDayXp) * 100));
                return (
                  <div key={d.key} className="flex-1 flex flex-col items-center gap-2 h-full justify-end">
                    <span className="text-[11px] font-semibold text-[#0D2B6B] tabular-nums">{d.xp}</span>
                    <div className="w-full max-w-[44px] bg-[#EAF2FD] rounded-xl overflow-hidden h-full flex items-end">
                      <div
                        className="w-full bg-gradient-to-t from-[#287CF5] to-[#19C6C5] rounded-xl transition-[height] duration-300"
                        style={{ height: `${hPct}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#52678E] font-medium">{d.label}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
              {isTr ? 'Kişisel Özet' : 'Learner Snapshot'}
            </h2>
            <div className="divide-y divide-[#DCE6F5]/70 text-sm">
              <div className="py-3 flex justify-between">
                <span className="text-[#52678E]">{isTr ? 'Tamamlanan dersler' : 'Completed lessons'}</span>
                <span className="font-bold text-[#0D2B6B] tabular-nums">{completedCount}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#52678E]">{isTr ? 'Kayıtlı konuşma oturumları' : 'Saved speaking summaries'}</span>
                <span className="font-bold text-[#0D2B6B] tabular-nums">{state.speakingSessions.length}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#52678E]">{isTr ? 'Telaffuz denemeleri' : 'Pronunciation attempts'}</span>
                <span className="font-bold text-[#0D2B6B] tabular-nums">{state.pronunciationHistory.length}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#52678E]">{isTr ? 'En uzun seri' : 'Longest streak'}</span>
                <span className="font-bold text-[#F59724] tabular-nums">{state.longestStreak} {isTr ? 'gün' : 'days'}</span>
              </div>
              <div className="py-3 flex justify-between">
                <span className="text-[#52678E]">{isTr ? 'Seviye belirleme sonucu' : 'Placement score'}</span>
                <span className="font-bold text-[#287CF5] tabular-nums">
                  {state.placementScore !== null ? `${state.placementScore}%` : isTr ? 'Atlandı' : 'Skipped'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MISSIONS & B2B CLASSROOMS */}
      {activeSub === 'missions' && (
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
            <div className="flex items-center gap-3">
              <OgoCharacter
                variant="athlete"
                state="encouraging"
                size="sm"
                interactive
                uiLang={state.profile.uiLang}
                alt="Sporcu OGO"
                className="shrink-0"
              />
              <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
                {isTr ? 'Günlük Görevler' : 'Daily Missions'}
              </h2>
            </div>
            <div className="space-y-4">
              {DAILY_MISSIONS.map((m) => {
                const cur =
                  m.metric === 'lessons'
                    ? todayStats.lessonsCompleted
                    : m.metric === 'words'
                      ? todayStats.wordsReviewed
                      : m.metric === 'speaking'
                        ? todayStats.speakingTurns
                        : todayStats.xp;
                const pct = Math.min(100, Math.round((cur / m.target) * 100));
                return (
                  <div key={m.id} className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-[#0D2B6B]">{isTr ? m.titleTr : m.titleEn}</span>
                      <span className="text-xs font-bold text-[#E08A1E] tabular-nums">+{m.xpReward} XP</span>
                    </div>
                    <div className="h-2.5 bg-[#DCE6F5] rounded-full overflow-hidden">
                      <div className="h-full bg-[#19C6C5] rounded-full" style={{ width: `${pct}%` }} />
                    </div>
                    <p className="text-xs text-[#52678E] tabular-nums">{Math.min(cur, m.target)} / {m.target}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {authEmail && (
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EAF2FD] text-[#287CF5] flex items-center justify-center">
                  <GraduationCap className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0D2B6B]">
                    {isTr ? 'Okul ve Sınıf Ödevleri' : 'School & Classroom Assignments'}
                  </h3>
                  <p className="text-xs text-[#52678E]">
                    {isTr
                      ? 'Öğretmeninden aldığın sınıf koduyla katıl ve ödev hedeflerini takip et.'
                      : 'Join with your teacher code to track classroom unit assignments.'}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={joinClassInput}
                  onChange={(e) => setJoinClassInput(e.target.value.toUpperCase())}
                  placeholder={isTr ? 'Sınıf kodu (örn: CLS-A1B234)' : 'Class code (e.g. CLS-A1B234)'}
                  className="flex-1 min-w-[200px] min-h-[42px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!joinClassInput.trim()) return;
                    setClassNotice('');
                    try {
                      const joined = await joinClassroomByCode(joinClassInput.trim());
                      trackProductEvent('classroom_joined', { schoolName: joined.schoolName });
                      setJoinClassInput('');
                      setClassNotice(`${joined.schoolName} · ${joined.className} sınıfına katıldın!`);
                      const refreshed = await fetchMyClassrooms();
                      setClassrooms(refreshed.classrooms || []);
                    } catch (err) {
                      setClassNotice(err instanceof Error ? err.message : 'Katılım başarısız.');
                    }
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-[#0D2B6B] text-white text-xs font-bold cursor-pointer"
                >
                  {isTr ? 'Sınıfa Katıl' : 'Join Class'}
                </button>
              </div>
              {classNotice && <p className="text-xs font-semibold text-[#287CF5]">{classNotice}</p>}

              {classrooms.length > 0 && (
                <div className="space-y-3 pt-1">
                  {classrooms.map((room) => (
                    <div key={room.id} className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-display font-bold text-sm text-[#0D2B6B]">
                          {room.schoolName} — {room.className}
                        </p>
                        <span className="text-xs font-semibold text-[#287CF5]">{room.cefrLevel}</span>
                      </div>
                      {room.assignments.length === 0 ? (
                        <p className="text-xs text-[#52678E]">{isTr ? 'Henüz ödev atanmadı.' : 'No assignments posted yet.'}</p>
                      ) : (
                        <div className="space-y-1.5">
                          {room.assignments.map((a) => (
                            <div key={a.id} className="flex items-center justify-between text-xs bg-white rounded-xl px-3 py-2 border border-[#DCE6F5]">
                              <span className="font-semibold text-[#0D2B6B]">{a.title}</span>
                              <span className="text-[#52678E] tabular-nums">
                                {a.targetXp} XP {a.dueDate ? `· ${a.dueDate}` : ''}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* LEAGUE */}
      {activeSub === 'league' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <OgoCharacter
                  variant="athlete"
                  state="happy"
                  size="sm"
                  interactive
                  uiLang={state.profile.uiLang}
                  alt="Sporcu OGO"
                  className="shrink-0"
                />
                <div>
                  <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
                    {liveLeague?.live
                      ? isTr
                        ? 'Haftalık Öğrenme Ligi (Canlı)'
                        : 'Weekly Learning League (Live)'
                      : isTr
                        ? 'Haftalık Öğrenme Ligi (Örnek Sıralama)'
                        : 'Weekly Learning League (Sample Standings)'}
                  </h2>
                  <p className="text-xs text-[#52678E] mt-1">
                    {liveLeague?.live
                      ? isTr
                        ? `Lig Seviyen: ${liveLeague.leagueTier.toUpperCase()} ${liveLeague.userRank ? `· Sıran: #${liveLeague.userRank}` : ''}`
                        : `Tier: ${liveLeague.leagueTier.toUpperCase()} ${liveLeague.userRank ? `· Rank: #${liveLeague.userRank}` : ''}`
                      : isTr
                        ? 'Canlı haftalık XP sıralaması oturum açıldığında yüklenir.'
                        : 'Sign in to view live weekly XP league standings.'}
                  </p>
                </div>
              </div>
            </div>

            {isChildRestricted || liveLeague?.hidden ? (
              <div className="p-5 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40 text-sm text-[#0D2B6B] flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 shrink-0 mt-0.5 text-[#0D2B6B]" />
                <p>
                  {isTr
                    ? 'Çocuk güvenliği ayarları nedeniyle herkese açık sıralamalar gizlenmiştir. Bu ayarı Ebeveyn Kontrolleri bölümünden yönetebilirsiniz.'
                    : 'Public leaderboards are hidden under Child Safety defaults. Manage this in Parental Controls.'}
                </p>
              </div>
            ) : liveLeague?.live && liveLeague.standings.length > 0 ? (
              <div className="divide-y divide-[#DCE6F5]/70">
                {liveLeague.standings.map((r) => (
                  <div
                    key={r.userId}
                    className={`py-3.5 px-3 rounded-xl flex items-center justify-between ${
                      r.isCurrentUser ? 'bg-[#EAF2FD]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 text-sm font-bold text-[#52678E] tabular-nums">{r.rank}.</span>
                      <div>
                        <p className="text-sm font-semibold text-[#0D2B6B]">
                          {r.displayName} {r.isCurrentUser ? (isTr ? '(Sen)' : '(You)') : ''}
                        </p>
                        <p className="text-xs text-[#52678E]">
                          {r.cefrLevel} · {r.streak} {isTr ? 'gün seri' : 'd streak'}
                        </p>
                      </div>
                    </div>
                    <div className="text-right tabular-nums">
                      <span className="text-sm font-bold text-[#287CF5] block">{r.weeklyXp} XP</span>
                      <span className="text-[11px] text-[#52678E]">{isTr ? 'Toplam' : 'Total'}: {r.totalXp}</span>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="divide-y divide-[#DCE6F5]/70">
                {leagueRows.map((r, idx) => (
                  <div
                    key={r.id}
                    className={`py-3.5 px-3 rounded-xl flex items-center justify-between ${
                      r.isUser ? 'bg-[#EAF2FD]' : ''
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="w-6 text-sm font-bold text-[#52678E] tabular-nums">{idx + 1}.</span>
                      <div>
                        <p className="text-sm font-semibold text-[#0D2B6B]">
                          {r.name} {r.isUser ? (isTr ? '(Sen)' : '(You)') : ''}
                        </p>
                        <p className="text-xs text-[#52678E]">{r.level}</p>
                      </div>
                    </div>
                    <span className="text-sm font-bold text-[#287CF5] tabular-nums">{r.xp} XP</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {authEmail && referral && !referral.migration006Required && !referral.alreadyRedeemedByMe && (
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 space-y-3">
              <h3 className="font-display font-bold text-sm text-[#0D2B6B]">
                {isTr ? 'Arkadaşının Davet Kodunu Kullan (+50 XP)' : 'Redeem a Friend Referral Code (+50 XP)'}
              </h3>
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  value={redeemInput}
                  onChange={(e) => setRedeemInput(e.target.value.toUpperCase())}
                  placeholder="OGR-XXXXXX"
                  className="flex-1 min-w-[180px] min-h-[42px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm uppercase"
                />
                <button
                  type="button"
                  onClick={async () => {
                    if (!redeemInput.trim()) return;
                    setReferralNotice('');
                    try {
                      const res = await redeemReferralCode(redeemInput.trim());
                      trackProductEvent('referral_redeemed', { xpAwarded: res.xpAwarded });
                      setReferralNotice(isTr ? `+${res.xpAwarded} XP hesabına eklendi!` : `+${res.xpAwarded} XP added!`);
                      setRedeemInput('');
                      onSyncCloud?.();
                    } catch (err) {
                      setReferralNotice(err instanceof Error ? err.message : 'Kod uygulanamadı.');
                    }
                  }}
                  className="min-h-[42px] px-4 rounded-xl bg-[#287CF5] text-white text-xs font-bold cursor-pointer"
                >
                  {isTr ? 'Kodu Uygula' : 'Apply Code'}
                </button>
              </div>
              {referralNotice && <p className="text-xs font-semibold text-[#287CF5]">{referralNotice}</p>}
            </div>
          )}
        </div>
      )}

      {/* ACHIEVEMENTS */}
      {activeSub === 'achievements' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 flex items-center gap-4">
            <OgoCharacter
              state={state.earnedAchievements.length > 0 ? 'celebrating' : 'encouraging'}
              size="md"
              interactive
              uiLang={state.profile.uiLang}
              alt="Ogo"
              className="shrink-0"
            />
            <div>
              <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
                {isTr ? 'Başarı Rozetleri' : 'Achievement Badges'}
              </h2>
              <p className="text-xs text-[#52678E] mt-1">
                {isTr
                  ? `${state.earnedAchievements.length} / ${ACHIEVEMENTS.length} rozet açıldı. Her yeni ders seni hedeflerine yaklaştırır.`
                  : `${state.earnedAchievements.length} / ${ACHIEVEMENTS.length} badges unlocked. Every lesson brings you closer.`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {ACHIEVEMENTS.map((ach) => {
              const earned = state.earnedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className={`rounded-3xl border p-5 space-y-2 ${
                    earned ? 'bg-white border-[#FFAB45]' : 'bg-[#F4F8FD] border-[#DCE6F5] opacity-80'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${earned ? 'bg-[#FFAB45]/20 text-[#E08A1E]' : 'bg-[#DCE6F5] text-[#52678E]'}`}>
                      {earned ? <CheckCircle2 className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                    </div>
                    <span className="text-xs font-bold text-[#287CF5] tabular-nums">+{ach.xpBonus} XP</span>
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0D2B6B]">{isTr ? ach.titleTr : ach.titleEn}</h3>
                  <p className="text-xs text-[#52678E]">{isTr ? ach.descTr : ach.descEn}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* COURSES & LANGUAGE ROADMAP */}
      {activeSub === 'courses' && (
        <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
          <div className="flex items-center gap-3">
            <OgoCharacter
              state="levelUp"
              size="sm"
              interactive
              uiLang={state.profile.uiLang}
              alt="Ogo"
              className="shrink-0"
            />
            <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
              {isTr ? 'Desteklenen Diller (Aşamalı Yayın)' : 'Supported Languages Roadmap'}
            </h2>
          </div>
          <div className="divide-y divide-[#DCE6F5]/70">
            {LANGUAGE_ROADMAP.map((lang) => (
              <div key={lang.code} className="py-3.5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <span className={`w-10 h-10 rounded-xl font-display font-bold text-xs flex items-center justify-center ${lang.status === 'live' ? 'bg-[#287CF5] text-white' : 'bg-[#F4F8FD] text-[#52678E] border border-[#DCE6F5]'}`}>
                    {lang.flag}
                  </span>
                  <div>
                    <p className="font-semibold text-sm text-[#0D2B6B]">{isTr ? lang.nameTr : lang.nameEn}</p>
                    <p className="text-xs text-[#52678E]">{isTr ? lang.noteTr : lang.noteEn}</p>
                  </div>
                </div>
                <span className={`text-xs font-semibold ${lang.status === 'live' ? 'text-[#19C6C5]' : 'text-[#52678E]'}`}>
                  {lang.status === 'live' ? (isTr ? 'Aktif' : 'Live') : isTr ? 'Planlandı' : 'Planned'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBSCRIPTION (7-Day Trial + Stripe Checkout Integration) */}
      {activeSub === 'subscription' && (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#EAF2FD] border border-[#287CF5]/30 text-xs text-[#0D2B6B] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong>
                {isTr ? 'Aktif Plan: ' : 'Current Plan: '}
                {(billing?.tier || state.subscriptionTier).toUpperCase()} ({billing?.status || 'active'})
              </strong>
              {billing?.trialEndsAt && (
                <span className="ml-2 text-[#287CF5]">
                  · {isTr ? 'Deneme Bitiş:' : 'Trial Ends:'} {billing.trialEndsAt.slice(0, 10)}
                </span>
              )}
              <p className="text-[#52678E] mt-0.5">
                {billing?.stripeConfigured
                  ? isTr
                    ? 'Stripe ödeme altyapısı aktif. Güvenli ödeme sayfası üzerinden planını yükseltebilirsin.'
                    : 'Stripe billing is active. Upgrade securely via Stripe Checkout.'
                  : isTr
                    ? '7 günlük ücretsiz Plus denemesini hemen başlatabilirsin. Canlı kart ödemesi Stripe anahtarları eklendiğinde aktifleşir.'
                    : 'Start your 7-day free Plus trial immediately. Card checkout activates once Stripe keys are set.'}
              </p>
            </div>
            {billingNotice && <span className="font-semibold text-[#287CF5]">{billingNotice}</span>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                id: 'free' as const,
                tier: 'Free',
                featuresTr: ['Temel İngilizce dersler (Pre-A1 & A1)', 'Günlük kelime tekrarları', 'Günlük 60 AI sohbet mesajı', 'Temel ilerleme özeti'],
                featuresEn: ['Core English lessons (Pre-A1 & A1)', 'Daily vocabulary review', '60 AI messages / day', 'Basic progress reports'],
              },
              {
                id: 'plus' as const,
                tier: 'Plus',
                featuresTr: ['Günlük 200 AI konuşma & telaffuz', 'AI Akustik Fonem & Akıcılık Analizi', 'Sınırsız kelime tekrar planı', '7 Gün Ücretsiz Deneme hakkı'],
                featuresEn: ['200 AI speaking & drills / day', 'AI Acoustic Phoneme & Fluency Check', 'Unlimited Smart Memory reviews', '7-day free trial eligible'],
              },
              {
                id: 'pro' as const,
                tier: 'Pro',
                featuresTr: ['Günlük 500 AI öğretmen erişimi', 'Kişisel CEFR gelişim koçu & yol haritası', 'Sınıf / Okul B2B raporları', 'Öncelikli ses sentezleme hızı'],
                featuresEn: ['500 AI tutor calls / day', 'Personal CEFR coaching & roadmap', 'Classroom / School B2B reports', 'Priority speech synthesis'],
              },
            ].map((p) => {
              const current = (billing?.tier || state.subscriptionTier) === p.id;
              return (
                <div
                  key={p.tier}
                  className={`bg-white rounded-3xl border p-6 flex flex-col justify-between gap-5 ${
                    current ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20' : 'border-[#DCE6F5]'
                  }`}
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-xl font-bold text-[#0D2B6B]">{p.tier}</h3>
                      {current && (
                        <span className="text-xs font-bold text-[#287CF5]">{isTr ? 'Mevcut' : 'Active'}</span>
                      )}
                    </div>
                    <ul className="space-y-2 text-xs text-[#52678E]">
                      {(isTr ? p.featuresTr : p.featuresEn).map((f) => (
                        <li key={f} className="flex items-start gap-2">
                          <CheckCircle2 className="w-4 h-4 text-[#19C6C5] shrink-0 mt-0.5" />
                          <span>{f}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  {p.id === 'plus' && authEmail && (
                    <div className="space-y-2">
                      {(billing?.trialEligible ?? state.subscriptionTier === 'free') && (
                        <button
                          type="button"
                          disabled={billingBusy}
                          onClick={async () => {
                            setBillingBusy(true);
                            setBillingNotice('');
                            try {
                              const tr = await startFreeTrial();
                              trackProductEvent('trial_started', { tier: 'plus' });
                              setBillingNotice(isTr ? '7 günlük Plus denemen başladı!' : '7-day Plus trial activated!');
                              const st = await fetchBillingStatus();
                              setBilling(st);
                              if (tr.ok) onSyncCloud?.();
                            } catch (err) {
                              setBillingNotice(err instanceof Error ? err.message : 'Deneme başlatılamadı.');
                            } finally {
                              setBillingBusy(false);
                            }
                          }}
                          className="w-full min-h-[42px] rounded-xl bg-[#0D2B6B] hover:bg-[#173D8F] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-60"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          {isTr ? '7 Gün Ücretsiz Dene' : 'Start 7-Day Free Trial'}
                        </button>
                      )}
                      {billing?.stripeConfigured && (
                        <button
                          type="button"
                          disabled={billingBusy}
                          onClick={async () => {
                            setBillingBusy(true);
                            setBillingNotice('');
                            try {
                              trackProductEvent('checkout_clicked', { plan: 'plus' });
                              const sess = await createCheckoutSession('plus');
                              window.location.href = sess.url;
                            } catch (err) {
                              setBillingNotice(err instanceof Error ? err.message : 'Ödeme oturumu başlatılamadı.');
                              setBillingBusy(false);
                            }
                          }}
                          className="w-full min-h-[40px] rounded-xl bg-[#287CF5] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                        >
                          {isTr ? 'Stripe ile Yükselt' : 'Upgrade with Stripe'}
                        </button>
                      )}
                    </div>
                  )}

                  {p.id === 'pro' && authEmail && billing?.stripeConfigured && (
                    <button
                      type="button"
                      disabled={billingBusy}
                      onClick={async () => {
                        setBillingBusy(true);
                        setBillingNotice('');
                        try {
                          trackProductEvent('checkout_clicked', { plan: 'pro' });
                          const sess = await createCheckoutSession('pro');
                          window.location.href = sess.url;
                        } catch (err) {
                          setBillingNotice(err instanceof Error ? err.message : 'Ödeme oturumu başlatılamadı.');
                          setBillingBusy(false);
                        }
                      }}
                      className="w-full min-h-[42px] rounded-xl bg-[#287CF5] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
                    >
                      {isTr ? 'Pro Planına Geç' : 'Upgrade to Pro'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* PARENTAL CONTROLS */}
      {activeSub === 'parental' && (
        <div className="space-y-6 max-w-3xl">
          <ParentWeeklySummaryCard state={state} />
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5">
          <div>
            <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
              {isTr ? 'Ebeveyn Kontrolleri & Çocuk Güvenliği' : 'Parental Controls & Child Safety'}
            </h2>
            <p className="text-xs text-[#52678E] mt-1">
              {isTr
                ? 'E-posta erişimi ve açık veli beyanı ayrı kaydedilir. E-posta kodu, kişinin yasal veli olduğunu tek başına kanıtlamaz.'
                : 'Mailbox access and an explicit parent declaration are recorded separately. Email verification alone does not establish legal guardianship.'}
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-[#0D2B6B] inline-flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#287CF5]" />
                {isTr ? 'E-posta ve veli beyanı doğrulaması' : 'Email and parent declaration verification'}
              </span>
              <span className={`text-xs font-bold ${state.parentalControls.consentVerified ? 'text-[#15803D]' : 'text-[#B45309]'}`}>
                {state.parentalControls.consentVerified ? (isTr ? '✓ Doğrulandı' : '✓ Verified') : isTr ? 'Bekleniyor' : 'Pending'}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              <input
                type="email"
                value={state.parentalControls.parentEmail}
                onChange={(e) => {
                  setConsentDeclarationAccepted(false);
                  onUpdateParental({ parentEmail: e.target.value });
                }}
                placeholder="parent@example.com"
                className="flex-1 min-w-[200px] min-h-[42px] px-3.5 rounded-xl border border-[#DCE6F5] bg-white text-sm"
              />
              <button
                type="button"
                disabled={consentBusy || !consentDeclarationAccepted || !state.parentalControls.parentEmail.trim()}
                onClick={async () => {
                  setConsentBusy(true);
                  setConsentSentMsg('');
                  try {
                    const r = await requestParentalConsentCode(state.parentalControls.parentEmail, consentDeclarationAccepted);
                    setConsentSentMsg(r.messageTr);
                  } catch (err) {
                    setConsentSentMsg(err instanceof Error ? err.message : 'Kod oluşturulamadı.');
                  } finally {
                    setConsentBusy(false);
                  }
                }}
                className="min-h-[42px] px-4 rounded-xl bg-[#0D2B6B] text-white text-xs font-bold cursor-pointer disabled:opacity-60"
              >
                {isTr ? 'Onay Kodu Gönder' : 'Send Code'}
              </button>
            </div>

            {!state.parentalControls.consentVerified && (
              <label className="flex items-start gap-2 text-xs text-[#52678E] leading-relaxed">
                <input
                  type="checkbox"
                  checked={consentDeclarationAccepted}
                  onChange={(e) => setConsentDeclarationAccepted(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-[#287CF5]"
                />
                <span>{isTr
                  ? 'Bu çocuk hesabının ebeveyni veya yasal vasisi olduğumu; çocuğun ÖğrenGo Kids hizmetini kullanması ve açıklanan AI destekli öğrenme özelliklerinin etkinleştirilmesi için veli beyanında bulunduğumu onaylıyorum. E-posta doğrulamasının yasal veli kimliğini tek başına doğrulamadığını biliyorum.'
                  : 'I confirm that I am the parent or legal guardian of this child and make this declaration for the child to use ÖğrenGo Kids and its described AI learning features. I understand that email verification alone does not verify legal guardianship.'}</span>
              </label>
            )}

            {!state.parentalControls.consentVerified && (
              <div className="flex flex-wrap gap-2">
                <input
                  type="text"
                  maxLength={6}
                  value={consentCodeInput}
                  onChange={(e) => setConsentCodeInput(e.target.value.replace(/\D/g, ''))}
                  placeholder={isTr ? '6 haneli kod' : '6-digit code'}
                  className="w-40 min-h-[40px] px-3.5 rounded-xl border border-[#DCE6F5] bg-white text-sm tracking-widest tabular-nums"
                />
                <button
                  type="button"
                  disabled={consentBusy || consentCodeInput.length !== 6}
                  onClick={async () => {
                    setConsentBusy(true);
                    try {
                      const res = await verifyParentalConsentCode(consentCodeInput);
                      if (res.consentVerified) {
                        onUpdateParental({ consentVerified: true });
                        setConsentSentMsg(isTr ? 'E-posta erişimi ve veli beyanı kaydedildi. Yasal veli kimliği ayrıca doğrulanmış değildir.' : 'Mailbox access and the parent declaration were recorded. Legal guardian identity has not been independently verified.');
                        setConsentCodeInput('');
                      }
                    } catch (err) {
                      setConsentSentMsg(err instanceof Error ? err.message : 'Kod doğrulanamadı.');
                    } finally {
                      setConsentBusy(false);
                    }
                  }}
                  className="min-h-[40px] px-4 rounded-xl bg-[#287CF5] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
                >
                  {isTr ? 'Kodu Doğrula' : 'Verify Code'}
                </button>
              </div>
            )}

            {consentSentMsg && <p className="text-xs font-medium text-[#287CF5]">{consentSentMsg}</p>}
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-semibold text-[#0D2B6B]">
              {isTr ? 'Günlük ekran süresi limiti:' : 'Daily screen time limit:'}{' '}
              <strong className="tabular-nums">{state.parentalControls.dailyScreenLimitMinutes} min</strong>
            </span>
            <input
              type="range"
              min={10}
              max={120}
              step={5}
              value={state.parentalControls.dailyScreenLimitMinutes}
              onChange={(e) => onUpdateParental({ dailyScreenLimitMinutes: Number(e.target.value) })}
              className="w-full accent-[#287CF5]"
            />
          </label>

          <div className="divide-y divide-[#DCE6F5]/70 text-sm">
            {[
              {
                key: 'hidePublicLeaderboards' as const,
                tr: 'Herkese açık liderlik tablolarını gizle',
                en: 'Hide public leaderboards',
              },
              {
                key: 'disableExternalMessaging' as const,
                tr: 'Harici kullanıcı mesajlaşmasını kapalı tut',
                en: 'Keep external user messaging disabled',
              },
              {
                key: 'audioStorageOptIn' as const,
                tr: 'Ses kaydı saklamaya izin ver (varsayılan: kapalı)',
                en: 'Allow audio retention (default: off)',
              },
            ].map((item) => (
              <label key={item.key} className="py-3 flex items-center justify-between gap-4 cursor-pointer">
                <span className="text-[#0D2B6B]">{isTr ? item.tr : item.en}</span>
                <input
                  type="checkbox"
                  checked={state.parentalControls[item.key]}
                  onChange={(e) => onUpdateParental({ [item.key]: e.target.checked })}
                  className="w-4 h-4 accent-[#287CF5]"
                />
              </label>
            ))}
          </div>

          {canViewLinkedChildren && (
            <div className="pt-4 border-t border-[#DCE6F5] space-y-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#0D2B6B]">
                  {isTr ? 'Bağlı Öğrenci / Çocuk Hesapları' : 'Linked Child Accounts'}
                </h3>
                {loadingChildren && (
                  <span className="text-xs text-[#52678E]">{isTr ? 'Yükleniyor…' : 'Loading…'}</span>
                )}
              </div>
              {childrenErr && (
                <p className="text-xs text-[#991B1B] bg-[#FEF2F2] border border-[#FECACA] rounded-xl p-3">
                  {childrenErr}
                </p>
              )}
              {!loadingChildren && !childrenErr && linkedChildren.length === 0 && (
                <p className="text-xs text-[#52678E] bg-[#F4F8FD] border border-[#DCE6F5] rounded-xl p-3">
                  {isTr
                    ? 'Henüz bu veli hesabına bağlı öğrenci yok. Bağlantı Süper Admin tarafından güvenli biçimde onaylanır.'
                    : 'No linked learners yet. Links are securely approved by a Super Admin.'}
                </p>
              )}
              {linkedChildren.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {linkedChildren.map((child) => (
                    <div key={child.id} className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-1.5 text-xs">
                      <p className="font-display font-bold text-[#0D2B6B] text-sm">
                        {child.profile?.display_name || child.email}
                      </p>
                      <p className="text-[#52678E] break-all">{child.email}</p>
                      <div className="flex flex-wrap gap-2 pt-1 tabular-nums text-[#0D2B6B] font-semibold">
                        <span>CEFR: {child.profile?.current_cefr_level || 'A1'}</span>
                        <span>· {child.profile?.total_xp ?? 0} XP</span>
                        <span>· {child.streak?.current_streak ?? 0} {isTr ? 'gün seri' : 'day streak'}</span>
                      </div>
                      <p className={child.parental?.consent_verified ? 'text-[#15803D] font-semibold' : 'text-[#B45309] font-semibold'}>
                        {child.parental?.consent_verified
                          ? (isTr ? '✓ Veli onayı doğrulandı' : '✓ Consent verified')
                          : (isTr ? 'Onay bekleniyor' : 'Consent pending')}
                        {' · '}
                        {isTr ? 'Limit:' : 'Limit:'} {child.parental?.daily_screen_limit_minutes ?? 30} {isTr ? 'dk' : 'min'}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
          </div>
        </div>
      )}

      {/* SETTINGS & DATA */}
      {activeSub === 'settings' && (
        <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-6 max-w-2xl">
          <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
            {isTr ? 'Ayarlar ve Veri Gizliliği' : 'Settings & Data Privacy'}
          </h2>

          <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] text-xs text-[#52678E] space-y-2">
            <div>
              <strong className="text-[#0D2B6B]">
                {isTr ? 'Veri Depolama Durumu: ' : 'Storage Mode: '}
              </strong>
              {authEmail
                ? (isTr
                    ? 'Bulut hesabına giriş yapıldı. Öğrenme ilerlemesi ve profil verileri hesabınızla eşitlenir.'
                    : 'Signed in to your cloud account. Learning progress and profile data sync with your account.')
                : (isTr
                    ? (getStorageModeLabel().configured
                        ? 'Bulut altyapısı hazır; oturum açılmadı. Veriler şu anda bu cihazda saklanıyor. Bulut eşitlemesi için giriş yapın.'
                        : 'Bulut altyapısı yapılandırılmamış. Veriler bu cihazda saklanıyor.')
                    : (getStorageModeLabel().configured
                        ? 'Cloud services are configured, but no account is signed in. Data is currently stored on this device. Sign in to sync.'
                        : 'Cloud services are not configured. Data is stored on this device.'))}
            </div>
            {authEmail && (
              <div className="text-[#0D2B6B]">
                <strong>{isTr ? 'Bağlı Hesap: ' : 'Signed in as: '}</strong>
                {authEmail} ({state.profile.role})
              </div>
            )}
            {syncStatusText && (
              <div className="text-[#287CF5] font-medium">{syncStatusText}</div>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              {onSyncCloud && (
                <button
                  onClick={onSyncCloud}
                  className="min-h-[36px] px-3 rounded-xl bg-white border border-[#DCE6F5] text-[#0D2B6B] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#EAF2FD]"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  {isTr ? 'Buluta Senkronize Et' : 'Sync to Cloud'}
                </button>
              )}
              {onSignOut && (
                <button
                  onClick={onSignOut}
                  disabled={signingOut}
                  className="min-h-[36px] px-3 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] disabled:opacity-60 text-[#DC2626] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                  {signingOut ? (isTr ? 'Çıkış yapılıyor…' : 'Signing out…') : isTr ? 'Çıkış Yap' : 'Sign Out'}
                </button>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-[#0D2B6B]">{isTr ? 'Görünen İsim' : 'Display Name'}</span>
              <input
                type="text"
                value={state.profile.name}
                onChange={(e) => onUpdateProfile({ name: e.target.value })}
                className="w-full min-h-[44px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
              />
            </label>

            <div className="flex items-center justify-between py-2">
              <span className="text-sm font-medium text-[#0D2B6B]">{isTr ? 'Arayüz Dili' : 'Interface Language'}</span>
              <div className="inline-flex p-1 bg-[#F4F8FD] rounded-xl gap-1">
                {(['tr', 'en'] as UILanguage[]).map((l) => (
                  <button
                    key={l}
                    onClick={() => onUpdateProfile({ uiLang: l })}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer ${
                      state.profile.uiLang === l ? 'bg-[#0D2B6B] text-white' : 'text-[#52678E]'
                    }`}
                  >
                    {l.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-sm font-medium text-[#0D2B6B] block">
                {isTr ? 'Varsayılan AI Öğretmen' : 'Preferred AI Teacher'}
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(['ogo', 'emma', 'alex'] as TeacherId[]).map((tid) => (
                  <button
                    key={tid}
                    onClick={() => onUpdateProfile({ preferredTeacher: tid })}
                    className={`min-h-[42px] rounded-xl border text-xs font-semibold cursor-pointer ${
                      state.profile.preferredTeacher === tid
                        ? 'border-[#287CF5] bg-[#EAF2FD] text-[#0D2B6B]'
                        : 'border-[#DCE6F5] text-[#52678E]'
                    }`}
                  >
                    {TEACHERS[tid].name}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex items-center justify-between py-2 cursor-pointer">
              <span className="text-sm font-medium text-[#0D2B6B]">
                {isTr ? 'Türkçe açıklama desteği' : 'Turkish explanation support'}
              </span>
              <input
                type="checkbox"
                checked={state.profile.supportTurkish}
                onChange={(e) => onUpdateProfile({ supportTurkish: e.target.checked })}
                className="w-4 h-4 accent-[#287CF5]"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-[#DCE6F5] flex flex-wrap gap-3">
            <button
              onClick={onExportData}
              className="min-h-[44px] px-4 rounded-xl bg-[#EAF2FD] hover:bg-[#D5E6FB] text-[#0D2B6B] font-semibold text-xs inline-flex items-center gap-2 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              {isTr ? 'Verilerimi JSON Dışa Aktar' : 'Export My Data (JSON)'}
            </button>

            {!confirmReset ? (
              <button
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] px-4 rounded-xl border border-[#FECACA] text-[#DC2626] font-semibold text-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                {isTr ? 'Tüm Verileri Sil' : 'Delete Local Data'}
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    setConfirmReset(false);
                    onResetAllData();
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#DC2626] text-white font-semibold text-xs cursor-pointer"
                >
                  {isTr ? 'Evet, sıfırla' : 'Confirm Delete'}
                </button>
                <button
                  onClick={() => setConfirmReset(false)}
                  className="min-h-[44px] px-3 rounded-xl text-xs font-medium text-[#52678E] cursor-pointer"
                >
                  {isTr ? 'Vazgeç' : 'Cancel'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ADMIN / CONTENT MANAGEMENT ARCHITECTURE */}
      {activeSub === 'admin' && canManageContent && (
        <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
                {isTr ? 'İçerik Yönetimi (CMS) Mimarisi' : 'Admin & CMS Architecture'}
              </h2>
              <p className="text-xs text-[#52678E] mt-1">
                {isTr
                  ? 'Üretimde RBAC ile korunur (supabase/migrations/001_initial_schema.sql). Burada içerik durum önizlemesi gösterilir.'
                  : 'Protected by PostgreSQL RBAC in production (see supabase/migrations/001_initial_schema.sql). Local preview toggles unit publish status.'}
              </p>
            </div>
            <div className="flex items-center gap-2 self-start">
              <span className="text-xs font-bold text-[#0D2B6B] bg-[#EAF2FD] px-3 py-1.5 rounded-xl whitespace-nowrap">
                Role: {state.profile.role}
              </span>
              {onOpenAdminPortal && (
                <button
                  onClick={onOpenAdminPortal}
                  className="min-h-[34px] px-3 rounded-xl bg-[#0D2B6B] text-white text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  {isTr ? '/admin Paneli' : '/admin Portal'}
                </button>
              )}
            </div>
          </div>

          <div className="divide-y divide-[#DCE6F5]/70">
            {CURRICULUM_UNITS.map((u) => {
              const isPub = state.publishedOverrides[u.id] ?? u.status === 'published';
              return (
                <div key={u.id} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#0D2B6B] truncate">
                      {u.cefr} · U{u.unitNumber}: {isTr ? u.titleTr : u.titleEn}
                    </p>
                    <p className="text-xs text-[#52678E]">{u.lessons.length} lesson(s) · {u.vocabIds.length} vocab items</p>
                  </div>
                  <button
                    onClick={() => onToggleUnitPublish(u.id)}
                    className={`min-h-[36px] px-3 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      isPub ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEF3C7] text-[#78350F]'
                    }`}
                  >
                    {isPub ? (isTr ? 'Yayında' : 'Published') : isTr ? 'Taslak' : 'Draft'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
