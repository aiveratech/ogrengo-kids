import { useState, useEffect, useCallback } from 'react';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  ShieldCheck,
  BookOpen,
  Layers,
  HelpCircle,
  Send,
  KeyRound,
  History,
  LogOut,
  ArrowLeft,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Plus,
  Trash2,
  Search,
  Database,
  Lock,
  TrendingUp,
  Building2,
  Sparkles,
  Copy,
} from 'lucide-react';
import type { UserRole } from '../types';
import { OgrengoLogo } from './Brand';
import {
  INITIAL_SUPER_ADMIN_EMAIL,
  getAuthRedirectDiagnostics,
  getSupabaseClient,
  hydrateSupabaseRuntimeConfig,
  isSupabaseClientConfigured,
  resendVerificationEmail,
  signInWithEmail,
  signOutSupabase,
  signUpWithEmail,
} from '../lib/supabaseClient';
import { clearMemorySession } from '../lib/api';
import { learningSync } from '../lib/learningSync';
import {
  adminApi,
  type AdminAuditLogRow,
  type AdminCurriculumData,
  type AdminOverviewData,
  type AdminParentLinkRow,
  type AdminStatusResponse,
  type AdminUserRow,
  type AuthMeResponse,
  type PublicConfigStatus,
} from '../lib/adminApi';

type AdminModule =
  | 'overview'
  | 'investor'
  | 'users'
  | 'learners'
  | 'parents'
  | 'classrooms'
  | 'content'
  | 'units'
  | 'exercises'
  | 'publishing'
  | 'roles'
  | 'audit';

interface AdminPortalProps {
  onBackToApp: () => void;
}

const ROLE_LABELS: Record<UserRole, { tr: string; cls: string }> = {
  admin: { tr: 'Süper Admin', cls: 'bg-[#0D2B6B] text-white' },
  content_editor: { tr: 'İçerik Editörü', cls: 'bg-[#EAF2FD] text-[#287CF5]' },
  parent: { tr: 'Veli', cls: 'bg-[#E6F9F9] text-[#0D2B6B]' },
  learner: { tr: 'Öğrenci', cls: 'bg-[#F4F8FD] text-[#52678E]' },
};

export function AdminPortal({ onBackToApp }: AdminPortalProps) {
  const [loadingInit, setLoadingInit] = useState(true);
  const [publicConfig, setPublicConfig] = useState<PublicConfigStatus | null>(null);
  const [adminStatus, setAdminStatus] = useState<AdminStatusResponse | null>(null);
  const [me, setMe] = useState<AuthMeResponse | null>(null);

  // Connection test state
  const [testingConn, setTestingConn] = useState(false);
  const [connResult, setConnResult] = useState<{
    ok: boolean;
    reachable: boolean;
    httpStatus?: number;
    tablesChecked?: Record<string, boolean>;
    missingKeys: string[];
    messageTr: string;
  } | null>(null);

  // Auth form state
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [email, setEmail] = useState(INITIAL_SUPER_ADMIN_EMAIL);
  const [password, setPassword] = useState('');
  const [displayName, setDisplayName] = useState('Nurullah Yaşar');
  const [bootstrapSecret, setBootstrapSecret] = useState('');
  const [authError, setAuthError] = useState('');
  const [authInfo, setAuthInfo] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Active module & data
  const [activeMod, setActiveMod] = useState<AdminModule>('overview');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [overview, setOverview] = useState<AdminOverviewData | null>(null);
  const [setupReport, setSetupReport] = useState<{
    adminEmail: string;
    adminRole: UserRole;
    emailConfirmedAt: string | null;
    emailVerified: boolean;
    migration002: {
      admin_audit_logs: boolean;
      parent_child_links: boolean;
      bootstrap_rpc: boolean;
    };
    migration005?: {
      xp_events: boolean;
      learning_activity_logs: boolean;
      award_xp_atomic_rpc: boolean;
    };
    migration006?: {
      billing_events: boolean;
      tts_audio_cache: boolean;
      referral_codes: boolean;
      referral_redemptions?: boolean;
      classrooms: boolean;
      classroom_members?: boolean;
      classroom_assignments?: boolean;
      product_events: boolean;
    };
    catalogCounts: {
      languages: number;
      language_levels: number;
      courses: number;
      units: number;
      lessons: number;
      exercises: number;
      vocabulary: number;
      achievements: number;
      daily_missions: number;
    };
  } | null>(null);
  const [users, setUsers] = useState<AdminUserRow[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [parentData, setParentData] = useState<{
    links: AdminParentLinkRow[];
    parents: AdminUserRow[];
    children: AdminUserRow[];
  }>({ links: [], parents: [], children: [] });
  const [curriculum, setCurriculum] = useState<AdminCurriculumData | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);
  const [auditLogs, setAuditLogs] = useState<AdminAuditLogRow[]>([]);
  const [investorMetrics, setInvestorMetrics] = useState<Awaited<
    ReturnType<typeof adminApi.getInvestorMetrics>
  > | null>(null);
  const [classroomsData, setClassroomsData] = useState<Awaited<
    ReturnType<typeof adminApi.getClassrooms>
  > | null>(null);

  // Form states for creating records
  const [linkParentId, setLinkParentId] = useState('');
  const [linkChildId, setLinkChildId] = useState('');
  const [newUnit, setNewUnit] = useState({
    course_id: '',
    slug: '',
    unit_number: 1,
    title_tr: '',
    title_en: '',
    objective_tr: '',
    objective_en: '',
    is_published: false,
  });
  const [aiUnitForm, setAiUnitForm] = useState({
    cefrLevel: 'A1',
    topic: '',
  });
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiUnitPreview, setAiUnitPreview] = useState<
    Awaited<ReturnType<typeof adminApi.generateAiUnit>> | null
  >(null);
  const [newClassroom, setNewClassroom] = useState({
    schoolName: '',
    className: '',
    cefrLevel: 'A1',
    seatLimit: 40,
  });
  const [assignmentForms, setAssignmentForms] = useState<
    Record<string, { title: string; unitSlug: string; targetXp: number; dueDate: string }>
  >({});
  const [newLesson, setNewLesson] = useState({
    unit_id: '',
    slug: '',
    lesson_number: 1,
    lesson_type: 'mixed',
    title_tr: '',
    title_en: '',
    xp_reward: 20,
    estimated_minutes: 5,
    is_published: false,
  });
  const [newExercise, setNewExercise] = useState({
    lesson_id: '',
    exercise_order: 1,
    exercise_type: 'multiple_choice',
    prompt_en: '',
    prompt_tr: '',
    answer_key: '',
    difficulty: 1,
    optionsText: '',
  });

  const flash = (type: 'ok' | 'err', text: string) => {
    setNotice({ type, text });
    setTimeout(() => setNotice((cur) => (cur?.text === text ? null : cur)), 5000);
  };

  const refreshBootstrapState = useCallback(async () => {
    setLoadingInit(true);
    try {
      const [cfg, status] = await Promise.all([
        adminApi.getPublicConfig(),
        adminApi.getAdminStatus(),
      ]);
      setPublicConfig(cfg);
      setAdminStatus(status);
      if (cfg.supabaseConfigured && cfg.supabaseUrl && cfg.supabaseAnonKey) {
        hydrateSupabaseRuntimeConfig(cfg.supabaseUrl, cfg.supabaseAnonKey, cfg.publicAppUrl);
      }

      if (cfg.supabaseConfigured && isSupabaseClientConfigured()) {
        const client = getSupabaseClient();
        const sess = await client?.auth.getSession();
        if (sess?.data.session?.access_token) {
          try {
            const profile = await adminApi.getMe();
            setMe(profile);
          } catch {
            setMe(null);
          }
        } else {
          setMe(null);
        }
      } else {
        setMe(null);
      }
    } catch {
      setMe(null);
    } finally {
      setLoadingInit(false);
    }
  }, []);

  useEffect(() => {
    refreshBootstrapState();
  }, [refreshBootstrapState]);

  const loadModuleData = useCallback(
    async (mod: AdminModule) => {
      if (!me || (me.role !== 'admin' && me.role !== 'content_editor')) return;
      setBusy(true);
      try {
        if (mod === 'overview') {
          const data = await adminApi.getOverview();
          setOverview(data);
          if (me.role === 'admin') {
            adminApi.verifySetup().then(setSetupReport).catch(() => {});
          }
        } else if (mod === 'investor') {
          const data = await adminApi.getInvestorMetrics();
          setInvestorMetrics(data);
        } else if (mod === 'users' || mod === 'learners' || mod === 'roles') {
          const data = await adminApi.getUsers(mod === 'users' ? userSearch : undefined);
          setUsers(data.users);
        } else if (mod === 'parents') {
          const data = await adminApi.getParents();
          setParentData(data);
        } else if (mod === 'classrooms') {
          const [cls, cur] = await Promise.all([
            adminApi.getClassrooms(),
            curriculum ? Promise.resolve(curriculum) : adminApi.getCurriculum(),
          ]);
          setClassroomsData(cls);
          if (!curriculum && cur) setCurriculum(cur);
        } else if (mod === 'content' || mod === 'units' || mod === 'exercises' || mod === 'publishing') {
          const data = await adminApi.getCurriculum();
          setCurriculum(data);
          if (data.courses[0] && !newUnit.course_id) {
            setNewUnit((u) => ({ ...u, course_id: data.courses[0].id }));
          }
          if (data.units[0] && !newLesson.unit_id) {
            setNewLesson((l) => ({ ...l, unit_id: data.units[0].id }));
          }
          if (data.lessons[0] && !newExercise.lesson_id) {
            setNewExercise((e) => ({ ...e, lesson_id: data.lessons[0].id }));
          }
        } else if (mod === 'audit') {
          const data = await adminApi.getAuditLogs();
          setAuditLogs(data.logs);
        }
      } catch (err) {
        flash('err', err instanceof Error ? err.message : 'Veriler yüklenemedi.');
      } finally {
        setBusy(false);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [me, userSearch]
  );

  useEffect(() => {
    if (me && (me.role === 'admin' || me.role === 'content_editor')) {
      loadModuleData(activeMod);
    }
  }, [activeMod, me, loadModuleData]);

  async function handleTestConnection() {
    setTestingConn(true);
    try {
      const res = await adminApi.testConnection();
      setConnResult(res);
    } catch (err) {
      setConnResult({
        ok: false,
        reachable: false,
        missingKeys: ['connection_error'],
        messageTr: err instanceof Error ? err.message : 'Bağlantı testi başarısız oldu.',
      });
    } finally {
      setTestingConn(false);
    }
  }

  async function handleAuthSubmit(e: React.FormEvent) {
    e.preventDefault();
    setAuthError('');
    setAuthInfo('');
    setAuthBusy(true);
    try {
      if (authTab === 'login') {
        const res = await signInWithEmail(email, password);
        if (!res.ok) {
          setAuthError(res.errorTr || res.errorEn || 'Giriş başarısız.');
        } else {
          await refreshBootstrapState();
        }
      } else {
        const res = await signUpWithEmail({
          email,
          password,
          displayName,
          redirectTo: '/admin',
        });
        if (!res.ok) {
          setAuthError(res.errorTr || res.errorEn || 'Kayıt başarısız.');
        } else if (res.needsEmailVerification) {
          setAuthInfo(
            'Doğrulama e-postası gönderildi. E-postanızı doğruladıktan sonra giriş yapıp ilk Süper Admin kurulumunu tamamlayabilirsiniz.'
          );
        } else {
          await refreshBootstrapState();
        }
      }
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleBootstrapClaim() {
    setAuthError('');
    setAuthInfo('');
    setAuthBusy(true);
    try {
      await adminApi.bootstrapSuperAdmin(bootstrapSecret || undefined);
      setAuthInfo('İlk Süper Admin yetkisi güvenli biçimde tanımlandı.');
      await refreshBootstrapState();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Kurulum tamamlanamadı.');
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    await signOutSupabase();
    clearMemorySession();
    learningSync.clearQueueOnSignOut();
    setMe(null);
    setOverview(null);
  }

  if (loadingInit) {
    return (
      <div className="min-h-screen bg-[#F4F8FD] flex flex-col items-center justify-center gap-3 p-6">
        <OgrengoLogo compact />
        <p className="text-sm text-[#52678E] font-medium">Yönetim sistemi durumu kontrol ediliyor…</p>
      </div>
    );
  }

  // Case 1: Supabase keys are missing in this runtime environment -> Show honest setup & live probe screen
  if (!publicConfig?.supabaseConfigured || !isSupabaseClientConfigured()) {
    const items = [
      {
        label: 'GEMINI_API_KEY (Sunucu AI)',
        ok: Boolean(publicConfig?.aiConfigured),
      },
      {
        label: 'VITE_SUPABASE_URL / SUPABASE_URL',
        ok: Boolean(publicConfig?.supabaseConfigured),
      },
      {
        label: 'VITE_SUPABASE_ANON_KEY / SUPABASE_ANON_KEY',
        ok: Boolean(publicConfig?.supabaseConfigured),
      },
      {
        label: 'SUPABASE_SERVICE_ROLE_KEY (Yalnızca Sunucu)',
        ok: Boolean(publicConfig?.serviceRoleConfigured),
      },
    ];

    return (
      <div className="min-h-screen bg-[#F4F8FD] px-4 py-8">
        <div className="max-w-3xl mx-auto space-y-6">
          <div className="flex items-center justify-between gap-4">
            <OgrengoLogo compact />
            <button
              onClick={onBackToApp}
              className="min-h-[40px] px-4 rounded-xl bg-white border border-[#DCE6F5] text-xs font-semibold text-[#0D2B6B] inline-flex items-center gap-1.5 cursor-pointer hover:bg-[#EAF2FD]"
            >
              <ArrowLeft className="w-4 h-4" />
              Uygulamaya Dön
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 space-y-6 shadow-sm">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FFAB45]/20 flex items-center justify-center text-[#E08A1E] shrink-0">
                <Database className="w-6 h-6" />
              </div>
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">
                  ÖğrenGo Kids Süper Admin Kurulumu
                </h1>
                <p className="text-sm text-[#52678E] mt-1">
                  Gerçek yönetim paneli, Supabase Auth ve veritabanı işlemleri yalnızca gerekli
                  ortam anahtarları tanımlandığında etkinleşir. Bu ortamda eksik anahtarlar nedeniyle
                  canlı veritabanı bağlantısı sahte olarak gösterilmemektedir.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
                <span className="text-[#52678E] block">Supabase Proje ID</span>
                <strong className="text-[#0D2B6B] font-mono">{publicConfig?.supabaseProjectId || 'trqpkjmcyrmqqbnhceat'}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
                <span className="text-[#52678E] block">Bölge</span>
                <strong className="text-[#0D2B6B] font-mono">{publicConfig?.supabaseRegion || 'eu-central-1'}</strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] sm:col-span-2">
                <span className="text-[#52678E] block">Proje URL</span>
                <strong className="text-[#0D2B6B] font-mono break-all">
                  {publicConfig?.supabaseUrl || 'https://trqpkjmcyrmqqbnhceat.supabase.co'}
                </strong>
              </div>
              <div className="p-3.5 rounded-2xl bg-[#EAF2FD] border border-[#287CF5]/30 sm:col-span-2">
                <span className="text-[#52678E] block">İlk Süper Admin E-posta</span>
                <strong className="text-[#0D2B6B] font-mono">
                  {publicConfig?.initialSuperAdminEmail || INITIAL_SUPER_ADMIN_EMAIL}
                </strong>
              </div>
            </div>

            <div className="space-y-2.5">
              <h2 className="font-display text-sm font-bold text-[#0D2B6B]">Ortam Değişkeni Durumu</h2>
              <div className="divide-y divide-[#DCE6F5]/70 border border-[#DCE6F5] rounded-2xl overflow-hidden">
                {items.map((item) => (
                  <div key={item.label} className="px-4 py-3 flex items-center justify-between gap-3 bg-white text-xs">
                    <span className="font-mono text-[#0D2B6B]">{item.label}</span>
                    {item.ok ? (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#15803D]">
                        <CheckCircle2 className="w-4 h-4" />
                        Tanımlı
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-semibold text-[#B45309]">
                        <XCircle className="w-4 h-4" />
                        Eksik
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-2 text-xs text-[#52678E]">
              <p className="font-bold text-[#0D2B6B]">Uygulanacak Migration Dosyaları (Sırasıyla):</p>
              <ol className="list-decimal list-inside space-y-1 font-mono text-[11px] text-[#0D2B6B]">
                <li>supabase/migrations/001_initial_schema.sql (25 tablo & temel RLS)</li>
                <li>supabase/migrations/002_rbac_admin_and_sync.sql (RBAC, audit logs, parent_child_links, bootstrap RPC)</li>
                <li>supabase/migrations/003_seed_curriculum_catalog.sql (İngilizce katalog, görev & rozet başlangıç verileri)</li>
                <li>supabase/migrations/004_full_curriculum_catalog.sql (Pre-A1–B1 tam ünite, ders ve kelime setleri)</li>
                <li>supabase/migrations/005_atomic_learning_progress_and_xp.sql (Atomik XP, aktivite logları & günlük görevler)</li>
                <li>supabase/migrations/006_growth_billing_b2b_and_analytics.sql (Stripe abonelik, TTS önbellek, lig/davet, B2B sınıf & KPI olayları)</li>
              </ol>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                onClick={handleTestConnection}
                disabled={testingConn}
                className="min-h-[44px] px-5 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] disabled:bg-[#93C5FD] text-white font-semibold text-xs inline-flex items-center gap-2 cursor-pointer"
              >
                <RefreshCw className={`w-4 h-4 ${testingConn ? 'animate-spin' : ''}`} />
                Supabase Bağlantısını Test Et
              </button>
              <button
                onClick={refreshBootstrapState}
                className="min-h-[44px] px-4 rounded-xl bg-[#EAF2FD] text-[#0D2B6B] font-semibold text-xs cursor-pointer"
              >
                Durumu Yenile
              </button>
            </div>

            {connResult && (
              <div
                className={`p-4 rounded-2xl border text-xs space-y-2 ${
                  connResult.ok
                    ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]'
                    : 'bg-[#FEF3C7] border-[#FCD34D] text-[#78350F]'
                }`}
              >
                <p className="font-semibold">{connResult.messageTr}</p>
                {connResult.missingKeys.length > 0 && (
                  <p className="font-mono text-[11px]">
                    Eksik: {connResult.missingKeys.join(', ')}
                  </p>
                )}
                {connResult.tablesChecked && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1">
                    {Object.entries(connResult.tablesChecked).map(([tbl, ok]) => (
                      <span key={tbl} className="font-mono text-[11px]">
                        {ok ? '✓' : '✗'} {tbl}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Case 2: Supabase IS configured, but caller is not authenticated yet
  if (!me) {
    return (
      <div className="min-h-screen bg-[#F4F8FD] flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md space-y-5">
          <div className="flex items-center justify-between">
            <OgrengoLogo compact />
            <button
              onClick={onBackToApp}
              className="text-xs font-semibold text-[#52678E] hover:text-[#0D2B6B] inline-flex items-center gap-1 cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Ana Uygulama
            </button>
          </div>

          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 shadow-sm space-y-5">
            <div className="space-y-1">
              <div className="flex items-center gap-2 text-[#287CF5] text-xs font-bold">
                <Lock className="w-4 h-4" />
                <span>ÖğrenGo Kids Yönetim Erişimi</span>
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">
                {adminStatus?.bootstrapAllowed ? 'İlk Süper Admin Kurulumu' : 'Yönetici Girişi'}
              </h1>
              <p className="text-xs text-[#52678E]">
                {adminStatus?.bootstrapAllowed
                  ? `Henüz aktif Süper Admin tanımlı değil. Yalnızca ${INITIAL_SUPER_ADMIN_EMAIL} e-posta adresiyle doğrulanmış hesap ilk kurulumu yapabilir.`
                  : 'Supabase Auth hesabınızla güvenli biçimde giriş yapın.'}
              </p>
            </div>

            {adminStatus?.bootstrapAllowed && (
              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F8FD] rounded-xl">
                <button
                  type="button"
                  onClick={() => setAuthTab('login')}
                  className={`py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                    authTab === 'login' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
                  }`}
                >
                  Giriş Yap
                </button>
                <button
                  type="button"
                  onClick={() => setAuthTab('signup')}
                  className={`py-2 text-xs font-semibold rounded-lg cursor-pointer ${
                    authTab === 'signup' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
                  }`}
                >
                  İlk Hesabı Oluştur
                </button>
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-3.5">
              {authTab === 'signup' && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#0D2B6B]">Ad Soyad</span>
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
                  />
                </label>
              )}
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#0D2B6B]">E-posta</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#0D2B6B]">Parola</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
                />
              </label>

              {authError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {authError}
                </div>
              )}
              {authInfo && (
                <div className="p-3 rounded-xl bg-[#E6F9F9] border border-[#19C6C5]/40 text-xs text-[#0D2B6B]">
                  {authInfo}
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full min-h-[46px] rounded-xl bg-[#0D2B6B] hover:bg-[#173A8C] disabled:bg-[#52678E] text-white font-display font-semibold text-sm cursor-pointer"
              >
                {authBusy ? 'İşleniyor…' : authTab === 'login' ? 'Giriş Yap' : 'Doğrulamalı Hesap Oluştur'}
              </button>
            </form>

            {authError.includes('doğrulayın') && (
              <button
                type="button"
                onClick={async () => {
                  const res = await resendVerificationEmail(email, '/admin');
                  if (res.ok) setAuthInfo('Doğrulama bağlantısı yeniden gönderildi.');
                  else setAuthError(res.errorTr || 'Gönderilemedi.');
                }}
                className="w-full text-xs font-semibold text-[#287CF5] hover:underline cursor-pointer"
              >
                Doğrulama e-postasını yeniden gönder
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Case 3: Signed in, no active super admin yet, and user is initial super admin email -> One-time Bootstrap Claim
  if (me.role !== 'admin' && me.role !== 'content_editor') {
    const canBootstrap =
      Boolean(adminStatus?.bootstrapAllowed) &&
      me.email.toLowerCase() === INITIAL_SUPER_ADMIN_EMAIL.toLowerCase();

    return (
      <div className="min-h-screen bg-[#F4F8FD] flex flex-col items-center justify-center px-4 py-10">
        <div className="w-full max-w-md bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 shadow-sm space-y-5">
          {canBootstrap ? (
            <>
              <div className="w-12 h-12 rounded-2xl bg-[#E6F9F9] flex items-center justify-center text-[#0D2B6B]">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">
                Süper Admin Kurulumunu Onayla
              </h1>
              <p className="text-sm text-[#52678E]">
                Oturum: <strong className="text-[#0D2B6B]">{me.email}</strong>.
                {!me.emailVerified
                  ? ' Devam etmek için önce e-posta adresinizi doğrulamanız gerekir.'
                  : ' Sistemde henüz aktif Süper Admin yok. Tek seferlik kurulum işlemini sunucu tarafında doğrulayarak başlatabilirsiniz.'}
              </p>

              {publicConfig?.bootstrapSecretConfigured && (
                <label className="block space-y-1">
                  <span className="text-xs font-semibold text-[#0D2B6B]">İlk Kurulum Güvenlik Kodu (ADMIN_BOOTSTRAP_SECRET)</span>
                  <input
                    type="password"
                    value={bootstrapSecret}
                    onChange={(e) => setBootstrapSecret(e.target.value)}
                    className="w-full min-h-[44px] px-3.5 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
                  />
                </label>
              )}

              {authError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B]">
                  {authError}
                </div>
              )}

              <button
                onClick={handleBootstrapClaim}
                disabled={authBusy || !me.emailVerified}
                className="w-full min-h-[46px] rounded-xl bg-[#287CF5] disabled:bg-[#C4D4EB] text-white font-display font-semibold text-sm cursor-pointer"
              >
                {authBusy ? 'Doğrulanıyor…' : 'İlk Süper Admin Yetkisini Etkinleştir'}
              </button>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-2xl bg-[#FEF2F2] flex items-center justify-center text-[#DC2626]">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">Erişim Engellendi</h1>
              <p className="text-sm text-[#52678E]">
                Bu yönetim paneli yalnızca <strong>admin</strong> ve <strong>content_editor</strong> rolleri içindir.
                Mevcut rolünüz: <strong>{me.role}</strong> ({me.email}).
              </p>
            </>
          )}

          <div className="flex items-center justify-between pt-2 border-t border-[#DCE6F5]">
            <button onClick={onBackToApp} className="text-xs font-semibold text-[#287CF5] cursor-pointer">
              Ana Uygulamaya Dön
            </button>
            <button onClick={handleSignOut} className="text-xs font-semibold text-[#DC2626] cursor-pointer">
              Çıkış Yap
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Case 4: Verified Super Admin or Content Editor Dashboard
  const isSuperAdmin = me.role === 'admin';
  const sidebarItems: Array<{
    id: AdminModule;
    label: string;
    icon: typeof LayoutDashboard;
    adminOnly?: boolean;
  }> = [
    { id: 'overview', label: 'Genel Panel', icon: LayoutDashboard },
    { id: 'investor', label: 'Yatırımcı KPI', icon: TrendingUp, adminOnly: true },
    { id: 'users', label: 'Kullanıcılar', icon: Users, adminOnly: true },
    { id: 'learners', label: 'Öğrenciler', icon: GraduationCap, adminOnly: true },
    { id: 'parents', label: 'Veliler & Onay', icon: ShieldCheck, adminOnly: true },
    { id: 'classrooms', label: 'Okul & Sınıflar', icon: Building2 },
    { id: 'content', label: 'Ders Yönetimi', icon: BookOpen },
    { id: 'units', label: 'Ünite & Müfredat', icon: Layers },
    { id: 'exercises', label: 'Soru & Etkinlik', icon: HelpCircle },
    { id: 'publishing', label: 'Yayınlama', icon: Send },
    { id: 'roles', label: 'Rol & Yetkiler', icon: KeyRound, adminOnly: true },
    { id: 'audit', label: 'İşlem Kayıtları', icon: History, adminOnly: true },
  ];

  const visibleNav = sidebarItems.filter((item) => !item.adminOnly || isSuperAdmin);

  return (
    <div className="min-h-screen bg-[#F4F8FD] flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="lg:w-64 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-b lg:border-b-0 lg:border-r border-[#DCE6F5] p-4 flex flex-col gap-4 z-30">
        <div className="flex items-center justify-between">
          <OgrengoLogo compact />
          <span className="text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-lg bg-[#0D2B6B] text-white">
            Admin
          </span>
        </div>

        <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
          {visibleNav.map((item) => {
            const Icon = item.icon;
            const active = activeMod === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveMod(item.id)}
                className={`min-h-[40px] px-3 rounded-xl flex items-center gap-2.5 text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  active ? 'bg-[#EAF2FD] text-[#287CF5]' : 'text-[#52678E] hover:bg-[#F4F8FD] hover:text-[#0D2B6B]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:flex flex-col gap-2 mt-auto pt-3 border-t border-[#DCE6F5]">
          <div className="text-[11px]">
            <p className="font-semibold text-[#0D2B6B] truncate">{me.email}</p>
            <p className="text-[#52678E]">{ROLE_LABELS[me.role].tr}</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={onBackToApp}
              className="flex-1 min-h-[36px] rounded-xl bg-[#F4F8FD] text-[#0D2B6B] text-xs font-semibold cursor-pointer"
            >
              Uygulama
            </button>
            <button
              onClick={handleSignOut}
              className="min-h-[36px] px-3 rounded-xl bg-[#FEF2F2] text-[#DC2626] text-xs font-semibold cursor-pointer inline-flex items-center justify-center"
              title="Çıkış Yap"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 lg:pl-64 p-4 sm:p-6 lg:p-8 max-w-6xl w-full mx-auto space-y-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">
              {visibleNav.find((n) => n.id === activeMod)?.label}
            </h1>
            <p className="text-xs text-[#52678E]">
              Supabase Proje: <span className="font-mono">{publicConfig.supabaseProjectId}</span> ({publicConfig.supabaseRegion})
            </p>
          </div>
          <button
            onClick={() => loadModuleData(activeMod)}
            disabled={busy}
            className="min-h-[38px] px-3.5 rounded-xl bg-white border border-[#DCE6F5] text-xs font-semibold text-[#0D2B6B] inline-flex items-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${busy ? 'animate-spin' : ''}`} />
            Yenile
          </button>
        </div>

        {notice && (
          <div
            className={`p-3.5 rounded-2xl border text-xs font-medium ${
              notice.type === 'ok'
                ? 'bg-[#DCFCE7] border-[#86EFAC] text-[#14532D]'
                : 'bg-[#FEF2F2] border-[#FECACA] text-[#991B1B]'
            }`}
          >
            {notice.text}
          </div>
        )}

        {/* OVERVIEW */}
        {activeMod === 'overview' && overview && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Toplam Kullanıcı', value: overview.counts.users },
                { label: 'Öğrenci', value: overview.counts.learners },
                { label: 'Aktif Öğrenci (7g)', value: overview.counts.activeLearners ?? 0 },
                { label: 'Tamamlanan Ders', value: overview.counts.completedLessons ?? 0 },
                { label: 'Toplam Öğrenci XP', value: overview.counts.totalStudentXp ?? 0 },
                { label: 'Ünite', value: overview.counts.units },
                { label: 'Ders', value: overview.counts.lessons },
                { label: 'Soru / Etkinlik', value: overview.counts.exercises },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl border border-[#DCE6F5] p-5">
                  <p className="text-xs text-[#52678E] font-medium">{stat.label}</p>
                  <p className="font-display text-3xl font-bold text-[#0D2B6B] tabular-nums mt-1">{stat.value}</p>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0D2B6B]">
                    Admin Setup Verification (Canlı Kurulum Doğrulama)
                  </h2>
                  <p className="text-xs text-[#52678E] mt-0.5">
                    Süper Admin hesabı, Migration 002 (RBAC / Audit / Veli-Öğrenci) ve Migration 003 katalog durumlarını canlı denetler.
                  </p>
                </div>
                {isSuperAdmin && (
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={async () => {
                        try {
                          const v = await adminApi.verifySetup();
                          setSetupReport(v);
                          const m002 =
                            v.migration002.admin_audit_logs &&
                            v.migration002.parent_child_links &&
                            v.migration002.bootstrap_rpc;
                          flash(
                            m002 ? 'ok' : 'err',
                            m002
                              ? 'Tüm Migration 002 bileşenleri doğrulandı.'
                              : 'Migration 002 eksik: supabase/migrations/002_rbac_admin_and_sync.sql dosyasını Supabase SQL Editor içinde çalıştırın.'
                          );
                        } catch (err) {
                          flash('err', err instanceof Error ? err.message : 'Doğrulama başarısız.');
                        }
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#EAF2FD] text-[#0D2B6B] text-xs font-semibold cursor-pointer"
                    >
                      Kurulumu Yeniden Doğrula
                    </button>
                    <button
                      onClick={async () => {
                        try {
                          const r = await adminApi.seedCatalog();
                          flash('ok', r.messageTr);
                          loadModuleData('overview');
                        } catch (err) {
                          flash('err', err instanceof Error ? err.message : 'Katalog yüklenemedi.');
                        }
                      }}
                      className="min-h-[38px] px-3.5 rounded-xl bg-[#287CF5] text-white text-xs font-semibold cursor-pointer"
                    >
                      Tüm Müfredat ve Kataloğu Yükle (003 + 004)
                    </button>
                  </div>
                )}
              </div>

              {setupReport && (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3 text-xs pt-1">
                  <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-1.5">
                    <p className="font-bold text-[#0D2B6B]">Süper Admin Hesabı</p>
                    <p className="text-[#52678E] break-all">{setupReport.adminEmail}</p>
                    <p className="font-semibold text-[#0D2B6B]">Rol: {setupReport.adminRole}</p>
                    <p className={setupReport.emailVerified ? 'text-[#15803D] font-semibold' : 'text-[#B45309] font-semibold'}>
                      {setupReport.emailVerified
                        ? `✓ E-posta doğrulandı (${setupReport.emailConfirmedAt ? new Date(setupReport.emailConfirmedAt).toLocaleDateString('tr-TR') : ''})`
                        : '✗ E-posta henüz doğrulanmadı'}
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-1.5">
                    <p className="font-bold text-[#0D2B6B]">Migration 002 Durumu</p>
                    <p className={setupReport.migration002.admin_audit_logs ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration002.admin_audit_logs ? '✓' : '✗'} admin_audit_logs
                    </p>
                    <p className={setupReport.migration002.parent_child_links ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration002.parent_child_links ? '✓' : '✗'} parent_child_links
                    </p>
                    <p className={setupReport.migration002.bootstrap_rpc ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration002.bootstrap_rpc ? '✓' : '✗'} bootstrap_initial_super_admin RPC
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-1.5">
                    <p className="font-bold text-[#0D2B6B]">Migration 005 Durumu</p>
                    <p className={setupReport.migration005?.xp_events ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration005?.xp_events ? '✓' : '✗'} xp_events
                    </p>
                    <p className={setupReport.migration005?.learning_activity_logs ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration005?.learning_activity_logs ? '✓' : '✗'} learning_activity_logs
                    </p>
                    <p className={setupReport.migration005?.award_xp_atomic_rpc ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration005?.award_xp_atomic_rpc ? '✓' : '✗'} award_xp_atomic RPC
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-1">
                    <p className="font-bold text-[#0D2B6B]">Migration 006 (Ölçek)</p>
                    <p className={setupReport.migration006?.billing_events ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration006?.billing_events ? '✓' : '✗'} billing_events
                    </p>
                    <p className={setupReport.migration006?.tts_audio_cache ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration006?.tts_audio_cache ? '✓' : '✗'} tts_audio_cache
                    </p>
                    <p className={setupReport.migration006?.referral_codes && setupReport.migration006?.referral_redemptions ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration006?.referral_codes && setupReport.migration006?.referral_redemptions ? '✓' : '✗'} referral_codes & redemptions
                    </p>
                    <p className={setupReport.migration006?.classrooms && setupReport.migration006?.classroom_members && setupReport.migration006?.classroom_assignments ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration006?.classrooms && setupReport.migration006?.classroom_members && setupReport.migration006?.classroom_assignments ? '✓' : '✗'} classrooms, members & assignments
                    </p>
                    <p className={setupReport.migration006?.product_events ? 'text-[#15803D]' : 'text-[#B45309] font-semibold'}>
                      {setupReport.migration006?.product_events ? '✓' : '✗'} product_events
                    </p>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-1.5 tabular-nums">
                    <p className="font-bold text-[#0D2B6B]">Katalog & Müfredat (003 + 004)</p>
                    <p className="text-[#52678E]">Diller: <strong className="text-[#0D2B6B]">{setupReport.catalogCounts.languages}</strong> · CEFR: <strong className="text-[#0D2B6B]">{setupReport.catalogCounts.language_levels}</strong> · Kurs: <strong className="text-[#0D2B6B]">{setupReport.catalogCounts.courses}</strong></p>
                    <p className="text-[#52678E]">Ünite: <strong className={setupReport.catalogCounts.units > 0 ? 'text-[#15803D]' : 'text-[#B45309]'}>{setupReport.catalogCounts.units}</strong> · Ders: <strong className={setupReport.catalogCounts.lessons > 0 ? 'text-[#15803D]' : 'text-[#B45309]'}>{setupReport.catalogCounts.lessons}</strong></p>
                    <p className="text-[#52678E]">Soru: <strong className={setupReport.catalogCounts.exercises > 0 ? 'text-[#15803D]' : 'text-[#B45309]'}>{setupReport.catalogCounts.exercises}</strong> · Kelime: <strong className={setupReport.catalogCounts.vocabulary > 0 ? 'text-[#15803D]' : 'text-[#B45309]'}>{setupReport.catalogCounts.vocabulary}</strong></p>
                    <p className="text-[#52678E]">Rozet: <strong className="text-[#0D2B6B]">{setupReport.catalogCounts.achievements}</strong> · Görev: <strong className="text-[#0D2B6B]">{setupReport.catalogCounts.daily_missions}</strong></p>
                  </div>
                </div>
              )}

              {(() => {
                const diag = getAuthRedirectDiagnostics();
                return (
                  <div className="p-3.5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] text-xs space-y-1.5">
                    <p className="font-bold text-[#0D2B6B]">
                      E-posta Doğrulama & Yönlendirme Adresleri (URL Configuration)
                    </p>
                    <p className="text-[#52678E]">
                      Public App URL:{' '}
                      <span className="font-mono text-[#0D2B6B] break-all">
                        {diag.publicAppUrl || 'Tanımsız (Supabase Site URL kullanılacak)'}
                      </span>
                    </p>
                    <p className="text-[#52678E]">
                      Kayıt Doğrulama:{' '}
                      <span className="font-mono text-[#0D2B6B] break-all">
                        {diag.emailVerificationRedirect || 'Supabase Site URL fallback'}
                      </span>
                    </p>
                    <p className="text-[#52678E]">
                      Admin Doğrulama:{' '}
                      <span className="font-mono text-[#0D2B6B] break-all">
                        {diag.adminVerificationRedirect || 'Supabase Site URL fallback'}
                      </span>
                    </p>
                    <p className="text-[#52678E]">
                      Parola Sıfırlama:{' '}
                      <span className="font-mono text-[#0D2B6B] break-all">
                        {diag.passwordResetRedirect || 'Supabase Site URL fallback'}
                      </span>
                    </p>
                    <p className="text-[11px] text-[#52678E] pt-1">
                      Supabase Dashboard → Authentication → URL Configuration bölümünde Site URL ve Redirect URLs listesini bu adreslerle eşleştirin (localhost:3000 üretim doğrulama bağlantılarında kullanılmaz).
                    </p>
                  </div>
                );
              })()}
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D2B6B]">
                Öğrenci İlerleme Raporu (Canlı DB)
              </h2>
              {(overview.learnerProgressReport || []).length === 0 ? (
                <p className="text-xs text-[#52678E]">Henüz kayıtlı öğrenci bulunmuyor.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="text-[#52678E] border-b border-[#DCE6F5]">
                      <tr>
                        <th className="py-2 pr-4">Öğrenci</th>
                        <th className="py-2 pr-4">E-posta</th>
                        <th className="py-2 pr-4">CEFR</th>
                        <th className="py-2 pr-4">Toplam XP</th>
                        <th className="py-2 pr-4">Ders</th>
                        <th className="py-2 pr-4">Seri</th>
                        <th className="py-2">Son Aktivite</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE6F5]/60 tabular-nums">
                      {overview.learnerProgressReport.map((row) => (
                        <tr key={row.userId}>
                          <td className="py-2.5 pr-4 font-semibold text-[#0D2B6B]">{row.displayName}</td>
                          <td className="py-2.5 pr-4 text-[#52678E]">{row.email}</td>
                          <td className="py-2.5 pr-4 font-semibold text-[#287CF5]">{row.cefrLevel}</td>
                          <td className="py-2.5 pr-4 font-bold text-[#E08A1E]">{row.totalXp}</td>
                          <td className="py-2.5 pr-4 text-[#0D2B6B]">{row.completedLessons}</td>
                          <td className="py-2.5 pr-4 text-[#0D2B6B]">{row.currentStreak}g</td>
                          <td className="py-2.5 text-[#52678E]">{row.lastActiveDate || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D2B6B]">
                Son Öğrenme Aktiviteleri
              </h2>
              {(overview.recentLearningActivities || []).length === 0 ? (
                <p className="text-xs text-[#52678E]">
                  Henüz öğrenme aktivite kaydı yok (Migration 005 uygulandıktan ve öğrenciler ders çözdükten sonra görünür).
                </p>
              ) : (
                <div className="divide-y divide-[#DCE6F5]/70 text-xs">
                  {overview.recentLearningActivities.map((act) => (
                    <div key={act.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono font-semibold text-[#0D2B6B]">{act.event_type}</span>
                        {act.entity_slug && (
                          <span className="text-[#52678E] ml-2">{act.entity_slug}</span>
                        )}
                        {act.xp_awarded > 0 && (
                          <span className="font-bold text-[#E08A1E] ml-2 tabular-nums">+{act.xp_awarded} XP</span>
                        )}
                        {typeof act.score === 'number' && (
                          <span className="text-[#15803D] ml-2 tabular-nums">({act.score}%)</span>
                        )}
                      </div>
                      <span className="text-[#52678E] tabular-nums whitespace-nowrap">
                        {new Date(act.created_at).toLocaleString('tr-TR')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D2B6B]">Son İşlem Kayıtları</h2>
              {overview.recentLogs.length === 0 ? (
                <p className="text-xs text-[#52678E]">Henüz işlem kaydı yok (002 migration uygulandıktan sonra görünür).</p>
              ) : (
                <div className="divide-y divide-[#DCE6F5]/70 text-xs">
                  {overview.recentLogs.map((log) => (
                    <div key={log.id} className="py-2.5 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <span className="font-mono font-semibold text-[#0D2B6B]">{log.action}</span>
                        <span className="text-[#52678E] ml-2">{log.actor_email || 'sistem'}</span>
                      </div>
                      <span className="text-[#52678E] tabular-nums whitespace-nowrap">
                        {new Date(log.created_at).toLocaleString('tr-TR')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* INVESTOR DATA ROOM */}
        {activeMod === 'investor' && investorMetrics && (
          <div className="space-y-6">
            {!investorMetrics.migration006Ready && (
              <div className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#FCD34D] text-xs text-[#78350F] flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Migration 006 tabloları henüz tam uygulanmamış görünüyor.</p>
                  <p className="mt-0.5">
                    Yatırımcı telemetrisi, TTS maliyet tasarrufu ve B2B sınıf metriklerinin tamamı için{' '}
                    <code className="font-mono">supabase/migrations/006_growth_billing_b2b_and_analytics.sql</code> dosyasını Supabase SQL Editor içinde çalıştırın.
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'DAU (Günlük Aktif)', value: investorMetrics.kpis.dau },
                { label: 'WAU (Haftalık Aktif)', value: investorMetrics.kpis.wau },
                { label: 'MAU (Aylık Aktif)', value: investorMetrics.kpis.mau },
                { label: 'DAU / MAU Tutunma', value: `%${investorMetrics.kpis.dauMauRatio}` },
                { label: 'Aktivasyon Oranı', value: `%${investorMetrics.kpis.activationRate}` },
                { label: 'Aktif 7g Deneme', value: investorMetrics.kpis.activeTrials },
                { label: 'Ücretli Abone', value: investorMetrics.kpis.paidSubscriptions },
                { label: 'Ödeme Dönüşümü', value: `%${investorMetrics.kpis.paidConversionRate}` },
                { label: 'Toplam Öğrenci', value: investorMetrics.kpis.totalLearners },
                { label: 'Ders Tamamlayanlar', value: investorMetrics.kpis.uniqueLessonCompleters },
                { label: 'Davet Dönüşümü', value: investorMetrics.kpis.referralRedemptions },
                { label: 'B2B Okul Sınıfı', value: investorMetrics.kpis.classroomsCount },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl border border-[#DCE6F5] p-5">
                  <p className="text-xs text-[#52678E] font-medium">{stat.label}</p>
                  <p className="font-display text-3xl font-bold text-[#0D2B6B] tabular-nums mt-1">
                    {stat.value}
                  </p>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="font-display text-base font-bold text-[#0D2B6B]">
                    AI Maliyet & TTS Önbellek Verimliliği
                  </h2>
                  <span className="text-[11px] font-bold px-2.5 py-1 rounded-lg bg-[#DCFCE7] text-[#14532D]">
                    Canlı DB
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
                    <span className="text-[#52678E] block">Önbellekteki Ses İfadesi</span>
                    <strong className="font-display text-2xl text-[#0D2B6B] tabular-nums">
                      {investorMetrics.kpis.ttsCachedPhrases}
                    </strong>
                  </div>
                  <div className="p-4 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40">
                    <span className="text-[#0D2B6B] block">Engellenen API Çağrısı (Hit)</span>
                    <strong className="font-display text-2xl text-[#0D2B6B] tabular-nums">
                      {investorMetrics.kpis.ttsApiCallsSaved}
                    </strong>
                  </div>
                </div>
                <p className="text-xs text-[#52678E]">
                  Her önbellek eşleşmesi (hit) harici Gemini TTS üretim maliyetini sıfırlar ve sesli yanıt süresini ~50 ms altına indirir.
                </p>
              </div>

              <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
                <h2 className="font-display text-base font-bold text-[#0D2B6B]">
                  30 Günlük Ürün Hunisi Olayları
                </h2>
                {Object.keys(investorMetrics.eventCounts30d).length === 0 ? (
                  <p className="text-xs text-[#52678E]">
                    Son 30 günde kaydedilmiş telemetri olayı bulunmuyor.
                  </p>
                ) : (
                  <div className="space-y-2.5 text-xs">
                    {Object.entries(investorMetrics.eventCounts30d)
                      .sort((a, b) => b[1] - a[1])
                      .map(([ev, cnt]) => {
                        const maxVal = Math.max(
                          ...Object.values(investorMetrics.eventCounts30d),
                          1
                        );
                        const pct = Math.max(8, Math.round((cnt / maxVal) * 100));
                        return (
                          <div key={ev} className="space-y-1">
                            <div className="flex items-center justify-between">
                              <span className="font-mono font-semibold text-[#0D2B6B]">{ev}</span>
                              <span className="font-bold text-[#287CF5] tabular-nums">{cnt}</span>
                            </div>
                            <div className="h-2 rounded-full bg-[#F4F8FD] overflow-hidden">
                              <div
                                className="h-full rounded-full bg-[#287CF5]"
                                style={{ width: `${pct}%` }}
                              />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* USERS */}
        {activeMod === 'users' && (
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
            <div className="flex gap-2">
              <div className="relative flex-1 max-w-sm">
                <Search className="w-4 h-4 text-[#52678E] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  value={userSearch}
                  onChange={(e) => setUserSearch(e.target.value)}
                  placeholder="E-posta ile ara..."
                  className="w-full min-h-[40px] pl-9 pr-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-xs"
                />
              </div>
              <button
                onClick={() => loadModuleData('users')}
                className="min-h-[40px] px-4 rounded-xl bg-[#287CF5] text-white text-xs font-semibold cursor-pointer"
              >
                Ara
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="text-[#52678E] border-b border-[#DCE6F5]">
                  <tr>
                    <th className="py-2.5 pr-4">E-posta</th>
                    <th className="py-2.5 pr-4">İsim</th>
                    <th className="py-2.5 pr-4">Rol</th>
                    <th className="py-2.5 pr-4">Durum</th>
                    <th className="py-2.5">İşlem</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE6F5]/60">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-medium text-[#0D2B6B]">{u.email}</td>
                      <td className="py-3 pr-4 text-[#52678E]">{u.profile?.display_name || '—'}</td>
                      <td className="py-3 pr-4">
                        <span className={`px-2 py-0.5 rounded-lg font-semibold ${ROLE_LABELS[u.role].cls}`}>
                          {ROLE_LABELS[u.role].tr}
                        </span>
                      </td>
                      <td className="py-3 pr-4 text-[#52678E]">{u.account_status}</td>
                      <td className="py-3">
                        {u.id !== me.userId && (
                          <button
                            onClick={async () => {
                              const next = u.account_status === 'active' ? 'suspended' : 'active';
                              try {
                                await adminApi.updateUserStatus(u.id, next);
                                flash('ok', 'Kullanıcı durumu güncellendi.');
                                loadModuleData('users');
                              } catch (err) {
                                flash('err', err instanceof Error ? err.message : 'Güncellenemedi.');
                              }
                            }}
                            className="text-xs font-semibold text-[#287CF5] hover:underline cursor-pointer"
                          >
                            {u.account_status === 'active' ? 'Askıya Al' : 'Aktifleştir'}
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* LEARNERS */}
        {activeMod === 'learners' && (
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead className="text-[#52678E] border-b border-[#DCE6F5]">
                <tr>
                  <th className="py-2.5 pr-4">Öğrenci</th>
                  <th className="py-2.5 pr-4">Yaş Grubu</th>
                  <th className="py-2.5 pr-4">Seviye</th>
                  <th className="py-2.5 pr-4">XP</th>
                  <th className="py-2.5 pr-4">Seri</th>
                  <th className="py-2.5">Son Senkron</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#DCE6F5]/60">
                {users
                  .filter((u) => u.role === 'learner')
                  .map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-[#0D2B6B]">{u.profile?.display_name || u.email}</p>
                        <p className="text-[#52678E]">{u.email}</p>
                      </td>
                      <td className="py-3 pr-4">{u.profile?.age_group || '—'}</td>
                      <td className="py-3 pr-4 font-semibold">{u.profile?.current_cefr_level || '—'}</td>
                      <td className="py-3 pr-4 tabular-nums font-bold text-[#287CF5]">{u.profile?.total_xp ?? 0}</td>
                      <td className="py-3 pr-4 tabular-nums">{u.streak?.current_streak ?? 0} gün</td>
                      <td className="py-3 text-[#52678E]">
                        {u.profile?.last_synced_at
                          ? new Date(u.profile.last_synced_at).toLocaleString('tr-TR')
                          : 'Henüz yok'}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PARENTS & CONSENT */}
        {activeMod === 'parents' && (
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#0D2B6B]">Veli – Öğrenci Bağlantısı Oluştur</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <select
                  value={linkParentId}
                  onChange={(e) => setLinkParentId(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-xs"
                >
                  <option value="">Veli hesabı seç...</option>
                  {parentData.parents.map((p) => (
                    <option key={p.id} value={p.id}>{p.email}</option>
                  ))}
                </select>
                <select
                  value={linkChildId}
                  onChange={(e) => setLinkChildId(e.target.value)}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-xs"
                >
                  <option value="">Öğrenci hesabı seç...</option>
                  {parentData.children.map((c) => (
                    <option key={c.id} value={c.id}>{c.email}</option>
                  ))}
                </select>
                <button
                  onClick={async () => {
                    try {
                      await adminApi.createParentLink(linkParentId, linkChildId, 'parent');
                      flash('ok', 'Veli-öğrenci bağlantısı aktif edildi.');
                      loadModuleData('parents');
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'Bağlanamadı.');
                    }
                  }}
                  className="min-h-[42px] rounded-xl bg-[#287CF5] text-white text-xs font-semibold cursor-pointer"
                >
                  Bağlantıyı Kaydet
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-3">
              <h2 className="font-display text-base font-bold text-[#0D2B6B]">Öğrenci Veli Onay Durumları</h2>
              <div className="divide-y divide-[#DCE6F5]/70 text-xs">
                {parentData.children.map((child) => (
                  <div key={child.id} className="py-3 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-semibold text-[#0D2B6B]">{child.profile?.display_name || child.email}</p>
                      <p className="text-[#52678E]">
                        {child.email} · Yaş: {child.profile?.age_group || 'adult'} · Veli e-posta: {child.parental?.parent_email || '—'}
                      </p>
                    </div>
                    <button
                      onClick={async () => {
                        const next = !child.parental?.consent_verified;
                        try {
                          await adminApi.updateParentalConsent(child.id, next);
                          flash('ok', next ? 'Veli onayı doğrulandı.' : 'Veli onayı kaldırıldı.');
                          loadModuleData('parents');
                        } catch (err) {
                          flash('err', err instanceof Error ? err.message : 'Güncellenemedi.');
                        }
                      }}
                      className={`min-h-[34px] px-3 rounded-xl font-semibold cursor-pointer ${
                        child.parental?.consent_verified
                          ? 'bg-[#DCFCE7] text-[#14532D]'
                          : 'bg-[#FEF3C7] text-[#78350F]'
                      }`}
                    >
                      {child.parental?.consent_verified ? 'Onaylı' : 'Onay Bekliyor'}
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* B2B CLASSROOMS & SCHOOLS */}
        {activeMod === 'classrooms' && (
          <div className="space-y-5">
            {classroomsData?.migration006Required && (
              <div className="p-4 rounded-2xl bg-[#FEF3C7] border border-[#FCD34D] text-xs text-[#78350F]">
                Okul ve sınıf tabloları için <code className="font-mono">006_growth_billing_b2b_and_analytics.sql</code> migration dosyasını uygulayın.
              </div>
            )}

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#0D2B6B] inline-flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#287CF5]" /> Yeni Okul / Sınıf Oluştur
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-5 gap-3 text-xs">
                <input
                  value={newClassroom.schoolName}
                  onChange={(e) => setNewClassroom({ ...newClassroom, schoolName: e.target.value })}
                  placeholder="Okul / Kurum adı"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newClassroom.className}
                  onChange={(e) => setNewClassroom({ ...newClassroom, className: e.target.value })}
                  placeholder="Sınıf (ör: 5-A İngilizce)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <select
                  value={newClassroom.cefrLevel}
                  onChange={(e) => setNewClassroom({ ...newClassroom, cefrLevel: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                >
                  {['Pre-A1', 'A1', 'A2', 'B1'].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
                <input
                  type="number"
                  min={5}
                  max={500}
                  value={newClassroom.seatLimit}
                  onChange={(e) =>
                    setNewClassroom({ ...newClassroom, seatLimit: Number(e.target.value) || 40 })
                  }
                  placeholder="Kontenjan"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <button
                  onClick={async () => {
                    if (!newClassroom.schoolName.trim() || !newClassroom.className.trim()) {
                      flash('err', 'Okul ve sınıf adı zorunludur.');
                      return;
                    }
                    try {
                      const res = await adminApi.createClassroom(newClassroom);
                      flash('ok', `Sınıf oluşturuldu. Katılım Kodu: ${res.classroom.join_code}`);
                      setNewClassroom({ schoolName: '', className: '', cefrLevel: 'A1', seatLimit: 40 });
                      loadModuleData('classrooms');
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'Sınıf oluşturulamadı.');
                    }
                  }}
                  className="min-h-[42px] rounded-xl bg-[#287CF5] text-white font-semibold cursor-pointer"
                >
                  Sınıf Oluştur
                </button>
              </div>
            </div>

            <div className="space-y-4">
              {(classroomsData?.classrooms || []).length === 0 ? (
                <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 text-xs text-[#52678E]">
                  Henüz oluşturulmuş bir B2B okul sınıfı bulunmuyor.
                </div>
              ) : (
                (classroomsData?.classrooms || []).map((cls) => {
                  const form = assignmentForms[cls.id] || {
                    title: '',
                    unitSlug: curriculum?.units[0]?.slug || '',
                    targetXp: 60,
                    dueDate: '',
                  };
                  return (
                    <div
                      key={cls.id}
                      className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="font-display text-base font-bold text-[#0D2B6B]">
                            {cls.schoolName} · {cls.className}
                          </p>
                          <p className="text-xs text-[#52678E]">
                            Seviye: <strong className="text-[#0D2B6B]">{cls.cefrLevel}</strong> · Öğrenci:{' '}
                            <strong className="text-[#0D2B6B] tabular-nums">
                              {cls.memberCount} / {cls.seatLimit}
                            </strong>
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            navigator.clipboard?.writeText(cls.joinCode).catch(() => {});
                            flash('ok', `Katılım kodu kopyalandı: ${cls.joinCode}`);
                          }}
                          className="min-h-[38px] px-3.5 rounded-xl bg-[#EAF2FD] text-[#0D2B6B] text-xs font-mono font-bold inline-flex items-center gap-2 cursor-pointer"
                        >
                          <span>Kod: {cls.joinCode}</span>
                          <Copy className="w-3.5 h-3.5 text-[#287CF5]" />
                        </button>
                      </div>

                      {cls.assignments.length > 0 && (
                        <div className="space-y-1.5 border-t border-[#DCE6F5]/70 pt-3">
                          <p className="text-[11px] font-bold text-[#52678E] uppercase">
                            Sınıf Ödevleri
                          </p>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                            {cls.assignments.map((a) => (
                              <div
                                key={a.id}
                                className="p-3 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] flex items-center justify-between gap-2"
                              >
                                <div className="min-w-0">
                                  <p className="font-semibold text-[#0D2B6B] truncate">{a.title}</p>
                                  <p className="text-[#52678E] font-mono text-[11px]">
                                    {a.unitSlug || 'Genel'} {a.dueDate ? `· Son: ${a.dueDate}` : ''}
                                  </p>
                                </div>
                                <span className="font-bold text-[#287CF5] tabular-nums whitespace-nowrap">
                                  {a.targetXp} XP
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-5 gap-2.5 text-xs pt-2 border-t border-[#DCE6F5]/70">
                        <input
                          value={form.title}
                          onChange={(e) =>
                            setAssignmentForms((prev) => ({
                              ...prev,
                              [cls.id]: { ...form, title: e.target.value },
                            }))
                          }
                          placeholder="Yeni ödev başlığı"
                          className="min-h-[38px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] md:col-span-2"
                        />
                        <select
                          value={form.unitSlug}
                          onChange={(e) =>
                            setAssignmentForms((prev) => ({
                              ...prev,
                              [cls.id]: { ...form, unitSlug: e.target.value },
                            }))
                          }
                          className="min-h-[38px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                        >
                          <option value="">Ünite seç (opsiyonel)</option>
                          {(curriculum?.units || []).map((u) => (
                            <option key={u.id} value={u.slug || u.id}>
                              U{u.unit_number} · {u.title_tr}
                            </option>
                          ))}
                        </select>
                        <input
                          type="number"
                          min={10}
                          value={form.targetXp}
                          onChange={(e) =>
                            setAssignmentForms((prev) => ({
                              ...prev,
                              [cls.id]: { ...form, targetXp: Number(e.target.value) || 50 },
                            }))
                          }
                          placeholder="Hedef XP"
                          className="min-h-[38px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                        />
                        <button
                          onClick={async () => {
                            if (!form.title.trim()) {
                              flash('err', 'Ödev başlığı girin.');
                              return;
                            }
                            try {
                              await adminApi.createClassroomAssignment(cls.id, {
                                title: form.title,
                                unitSlug: form.unitSlug || undefined,
                                targetXp: form.targetXp,
                                dueDate: form.dueDate || undefined,
                              });
                              flash('ok', 'Ödev sınıfa atandı.');
                              setAssignmentForms((prev) => ({
                                ...prev,
                                [cls.id]: { ...form, title: '' },
                              }));
                              loadModuleData('classrooms');
                            } catch (err) {
                              flash('err', err instanceof Error ? err.message : 'Ödev atanamadı.');
                            }
                          }}
                          className="min-h-[38px] rounded-xl bg-[#0D2B6B] text-white font-semibold cursor-pointer"
                        >
                          Ödev Ata
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* UNITS & CURRICULUM */}
        {activeMod === 'units' && curriculum && (
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-[#287CF5]/30 p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display text-base font-bold text-[#0D2B6B] inline-flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#287CF5]" /> Yapay Zeka Müfredat & Ünite Üreticisi
                  </h2>
                  <p className="text-xs text-[#52678E] mt-0.5">
                    Konu ve CEFR seviyesini seçin; AI doğrudan ünite, kelime listesi, 2 ders ve etkileşimli soruları taslak olarak Supabase’e kaydetsin.
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-3 text-xs">
                <select
                  value={aiUnitForm.cefrLevel}
                  onChange={(e) => setAiUnitForm({ ...aiUnitForm, cefrLevel: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                >
                  {['Pre-A1', 'A1', 'A2', 'B1'].map((lvl) => (
                    <option key={lvl} value={lvl}>
                      CEFR: {lvl}
                    </option>
                  ))}
                </select>
                <input
                  value={aiUnitForm.topic}
                  onChange={(e) => setAiUnitForm({ ...aiUnitForm, topic: e.target.value })}
                  placeholder="Ünite konusu (ör: Havaalanında Pasaport Kontrolü)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] md:col-span-2"
                />
                <button
                  disabled={aiGenerating}
                  onClick={async () => {
                    if (!aiUnitForm.topic.trim()) {
                      flash('err', 'Lütfen bir ünite konusu yazın.');
                      return;
                    }
                    setAiGenerating(true);
                    try {
                      const res = await adminApi.generateAiUnit({
                        cefrLevel: aiUnitForm.cefrLevel,
                        topic: aiUnitForm.topic.trim(),
                        saveAsDraft: true,
                      });
                      setAiUnitPreview(res);
                      flash(
                        'ok',
                        res.savedUnitId
                          ? `"${res.unit.titleTr}" taslak olarak veritabanına eklendi.`
                          : `"${res.unit.titleTr}" önizleme olarak üretildi.`
                      );
                      setAiUnitForm((f) => ({ ...f, topic: '' }));
                      loadModuleData('units');
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'AI ünite üretimi başarısız oldu.');
                    } finally {
                      setAiGenerating(false);
                    }
                  }}
                  className="min-h-[42px] rounded-xl bg-[#0D2B6B] hover:bg-[#173A8C] disabled:opacity-60 text-white font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Sparkles className="w-4 h-4" />
                  {aiGenerating ? 'Üretiliyor…' : 'Taslak Olarak AI Üret'}
                </button>
              </div>

              {aiUnitPreview && (
                <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-bold text-[#0D2B6B]">
                      Önizleme: {aiUnitPreview.unit.titleTr} ({aiUnitPreview.unit.titleEn})
                    </p>
                    <span className="px-2 py-0.5 rounded-lg bg-[#EAF2FD] text-[#287CF5] font-semibold">
                      {aiUnitPreview.unit.vocabulary.length} Kelime · {aiUnitPreview.unit.lessons.length} Ders
                    </span>
                  </div>
                  <p className="text-[#52678E]">{aiUnitPreview.unit.objectiveTr}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {aiUnitPreview.unit.vocabulary.map((v) => (
                      <span
                        key={v.term}
                        className="px-2 py-1 rounded-lg bg-white border border-[#DCE6F5] text-[#0D2B6B]"
                      >
                        <strong>{v.term}</strong> · {v.translationTr}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#0D2B6B] inline-flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#287CF5]" /> Yeni Ünite Ekle
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <select
                  value={newUnit.course_id}
                  onChange={(e) => setNewUnit({ ...newUnit, course_id: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                >
                  {curriculum.courses.map((c) => (
                    <option key={c.id} value={c.id}>{c.title_tr}</option>
                  ))}
                </select>
                <input
                  value={newUnit.title_tr}
                  onChange={(e) => setNewUnit({ ...newUnit, title_tr: e.target.value })}
                  placeholder="Türkçe başlık"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newUnit.title_en}
                  onChange={(e) => setNewUnit({ ...newUnit, title_en: e.target.value })}
                  placeholder="İngilizce başlık"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newUnit.slug}
                  onChange={(e) => setNewUnit({ ...newUnit, slug: e.target.value })}
                  placeholder="slug (ör: u_a1_13)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  type="number"
                  min={1}
                  value={newUnit.unit_number}
                  onChange={(e) => setNewUnit({ ...newUnit, unit_number: Number(e.target.value) })}
                  placeholder="Ünite no"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <button
                  onClick={async () => {
                    try {
                      await adminApi.createUnit(newUnit);
                      flash('ok', 'Ünite oluşturuldu.');
                      setNewUnit((u) => ({ ...u, title_tr: '', title_en: '', slug: '', unit_number: u.unit_number + 1 }));
                      loadModuleData('units');
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'Oluşturulamadı.');
                    }
                  }}
                  className="min-h-[42px] rounded-xl bg-[#287CF5] text-white font-semibold cursor-pointer"
                >
                  Ünite Kaydet
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-2">
              {curriculum.units.map((u) => (
                <div key={u.id} className="py-3 border-b border-[#DCE6F5]/60 flex items-center justify-between gap-3 text-xs">
                  <div>
                    <p className="font-semibold text-[#0D2B6B]">
                      Ünite {u.unit_number}: {u.title_tr} ({u.title_en})
                    </p>
                    <p className="text-[#52678E] font-mono">{u.slug || u.id}</p>
                  </div>
                  <span className={`px-2.5 py-1 rounded-lg font-semibold ${u.is_published ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEF3C7] text-[#78350F]'}`}>
                    {u.is_published ? 'Yayında' : 'Taslak'}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CONTENT / LESSONS */}
        {activeMod === 'content' && curriculum && (
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#0D2B6B] inline-flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#287CF5]" /> Yeni Ders Oluştur
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
                <select
                  value={newLesson.unit_id}
                  onChange={(e) => setNewLesson({ ...newLesson, unit_id: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                >
                  {curriculum.units.map((u) => (
                    <option key={u.id} value={u.id}>U{u.unit_number} · {u.title_tr}</option>
                  ))}
                </select>
                <input
                  value={newLesson.title_tr}
                  onChange={(e) => setNewLesson({ ...newLesson, title_tr: e.target.value })}
                  placeholder="Ders başlığı (TR)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newLesson.title_en}
                  onChange={(e) => setNewLesson({ ...newLesson, title_en: e.target.value })}
                  placeholder="Ders başlığı (EN)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newLesson.slug}
                  onChange={(e) => setNewLesson({ ...newLesson, slug: e.target.value })}
                  placeholder="slug (ör: l_a1_13_1)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <select
                  value={newLesson.lesson_type}
                  onChange={(e) => setNewLesson({ ...newLesson, lesson_type: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                >
                  {['mixed', 'vocabulary', 'grammar', 'listening', 'reading', 'writing', 'speaking'].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <button
                  onClick={async () => {
                    try {
                      await adminApi.createLesson(newLesson);
                      flash('ok', 'Ders kaydedildi.');
                      setNewLesson((l) => ({ ...l, title_tr: '', title_en: '', slug: '', lesson_number: l.lesson_number + 1 }));
                      loadModuleData('content');
                    } catch (err) {
                      flash('err', err instanceof Error ? err.message : 'Ders oluşturulamadı.');
                    }
                  }}
                  className="min-h-[42px] rounded-xl bg-[#287CF5] text-white font-semibold cursor-pointer"
                >
                  Ders Kaydet
                </button>
              </div>
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 divide-y divide-[#DCE6F5]/60">
              {curriculum.lessons.map((l) => (
                <div key={l.id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedLessonId((current) => current === l.id ? null : l.id)}
                    aria-expanded={selectedLessonId === l.id}
                    className="min-w-0 flex-1 text-left rounded-xl p-2 -ml-2 hover:bg-[#F4F8FD] focus-visible:outline-2 focus-visible:outline-[#287CF5]"
                  >
                    <p className="font-semibold text-[#0D2B6B]">
                      {l.lesson_number}. {l.title_tr} · <span className="text-[#52678E]">{l.lesson_type} · {l.xp_reward} XP</span>
                    </p>
                    <p className="text-[#52678E] font-mono">{l.slug || l.id}</p>
                    <span className="mt-1 inline-flex text-[11px] font-semibold text-[#287CF5]">
                      {selectedLessonId === l.id ? 'İçeriği gizle' : 'İçeriği görüntüle'}
                    </span>
                  </button>
                  <button
                    onClick={async () => {
                      try {
                        await adminApi.deleteLesson(l.id);
                        flash('ok', 'Ders silindi.');
                        loadModuleData('content');
                      } catch (err) {
                        flash('err', err instanceof Error ? err.message : 'Silinemedi.');
                      }
                    }}
                    className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                    title="Dersi sil"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {selectedLessonId === l.id && (() => {
                    const lessonExercises = curriculum.exercises.filter((exercise) => exercise.lesson_id === l.id);
                    return (
                      <section className="basis-full bg-[#F8FBFF] rounded-2xl border border-[#BFD5F5] p-4 space-y-3" aria-live="polite">
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wide text-[#287CF5]">Ders içeriği</p>
                          <p className="font-semibold text-[#0D2B6B]">{l.title_en}</p>
                          <p className="text-xs text-[#52678E]">{l.estimated_minutes} dk · {l.xp_reward} XP · {l.is_published ? 'Yayında' : 'Taslak'}</p>
                        </div>
                        <p className="text-xs font-semibold text-[#0D2B6B]">{lessonExercises.length} etkinlik</p>
                        {lessonExercises.length === 0 ? (
                          <p className="rounded-xl bg-[#FFF7ED] p-3 text-xs text-[#9A3412]">Bu derse bağlı etkinlik bulunamadı.</p>
                        ) : (
                          <ol className="space-y-2">
                            {lessonExercises.map((exercise) => (
                              <li key={exercise.id} className="rounded-xl border border-[#DCE6F5] bg-white p-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <span className="font-semibold text-[#0D2B6B]">Etkinlik {exercise.exercise_order}</span>
                                  <span className="rounded-full bg-[#F4F8FD] px-2 py-1 text-[#52678E]">{exercise.exercise_type} · Zorluk {exercise.difficulty}</span>
                                </div>
                                <p className="mt-2 font-medium text-[#0D2B6B]">{exercise.prompt_en || 'İngilizce yönerge girilmemiş.'}</p>
                                {exercise.prompt_tr && <p className="mt-1 text-[#52678E]">{exercise.prompt_tr}</p>}
                                {exercise.answer_key && <p className="mt-2 text-[#15803D]">Cevap anahtarı: {exercise.answer_key}</p>}
                              </li>
                            ))}
                          </ol>
                        )}
                      </section>
                    );
                  })()}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EXERCISES */}
        {activeMod === 'exercises' && curriculum && (
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
              <h2 className="font-display text-base font-bold text-[#0D2B6B] inline-flex items-center gap-2">
                <Plus className="w-4 h-4 text-[#287CF5]" /> Yeni Soru / Etkinlik Ekle
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <select
                  value={newExercise.lesson_id}
                  onChange={(e) => setNewExercise({ ...newExercise, lesson_id: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                >
                  {curriculum.lessons.map((l) => (
                    <option key={l.id} value={l.id}>{l.title_tr}</option>
                  ))}
                </select>
                <select
                  value={newExercise.exercise_type}
                  onChange={(e) => setNewExercise({ ...newExercise, exercise_type: e.target.value })}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                >
                  {[
                    'multiple_choice', 'word_matching', 'sentence_ordering', 'fill_blank',
                    'listening', 'translation', 'spelling', 'reading', 'writing', 'speaking',
                  ].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <input
                  value={newExercise.prompt_en}
                  onChange={(e) => setNewExercise({ ...newExercise, prompt_en: e.target.value })}
                  placeholder="Soru metni (EN)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newExercise.prompt_tr}
                  onChange={(e) => setNewExercise({ ...newExercise, prompt_tr: e.target.value })}
                  placeholder="Yönerge / açıklama (TR)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newExercise.answer_key}
                  onChange={(e) => setNewExercise({ ...newExercise, answer_key: e.target.value })}
                  placeholder="Doğru cevap (sunucuda korunur)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
                <input
                  value={newExercise.optionsText}
                  onChange={(e) => setNewExercise({ ...newExercise, optionsText: e.target.value })}
                  placeholder="Seçenekler (virgülle ayır: apple, banana, orange)"
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD]"
                />
              </div>
              <button
                onClick={async () => {
                  const options = newExercise.optionsText
                    .split(',')
                    .map((s) => s.trim())
                    .filter(Boolean)
                    .map((label) => ({
                      label,
                      is_correct: label.toLowerCase() === newExercise.answer_key.trim().toLowerCase(),
                    }));
                  try {
                    await adminApi.createExercise({
                      lesson_id: newExercise.lesson_id,
                      exercise_order: newExercise.exercise_order,
                      exercise_type: newExercise.exercise_type,
                      prompt_en: newExercise.prompt_en,
                      prompt_tr: newExercise.prompt_tr,
                      answer_key: newExercise.answer_key,
                      difficulty: newExercise.difficulty,
                      options,
                    });
                    flash('ok', 'Etkinlik eklendi.');
                    setNewExercise((e) => ({ ...e, prompt_en: '', prompt_tr: '', answer_key: '', optionsText: '' }));
                    loadModuleData('exercises');
                  } catch (err) {
                    flash('err', err instanceof Error ? err.message : 'Eklenemedi.');
                  }
                }}
                className="min-h-[42px] px-5 rounded-xl bg-[#287CF5] text-white text-xs font-semibold cursor-pointer"
              >
                Etkinlik Kaydet
              </button>
            </div>

            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 divide-y divide-[#DCE6F5]/60">
              {curriculum.exercises.map((ex) => (
                <div key={ex.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#0D2B6B] truncate">[{ex.exercise_type}] {ex.prompt_en}</p>
                    <p className="text-[#52678E]">{ex.prompt_tr || '—'}</p>
                  </div>
                  <button
                    onClick={async () => {
                      try {
                        await adminApi.deleteExercise(ex.id);
                        flash('ok', 'Etkinlik silindi.');
                        loadModuleData('exercises');
                      } catch (err) {
                        flash('err', err instanceof Error ? err.message : 'Silinemedi.');
                      }
                    }}
                    className="p-2 rounded-lg text-[#DC2626] hover:bg-[#FEF2F2] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* PUBLISHING */}
        {activeMod === 'publishing' && curriculum && (
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5">
            <h2 className="font-display text-base font-bold text-[#0D2B6B]">Kurs, Ünite & Ders Yayın Durumları</h2>
            <div className="space-y-4">
              {curriculum.courses.map((c) => (
                <div key={c.id} className="p-4 rounded-2xl border border-[#DCE6F5] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display font-bold text-sm text-[#0D2B6B]">{c.title_tr}</span>
                    <button
                      onClick={async () => {
                        await adminApi.togglePublish('course', c.id, !c.is_published);
                        loadModuleData('publishing');
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold cursor-pointer ${
                        c.is_published ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEF3C7] text-[#78350F]'
                      }`}
                    >
                      {c.is_published ? 'Yayında' : 'Taslak'}
                    </button>
                  </div>
                  <div className="pl-3 space-y-2 border-l-2 border-[#DCE6F5]">
                    {curriculum.units
                      .filter((u) => u.course_id === c.id)
                      .map((u) => (
                        <div key={u.id} className="flex items-center justify-between text-xs">
                          <span className="text-[#0D2B6B] font-medium">Ünite {u.unit_number}: {u.title_tr}</span>
                          <button
                            onClick={async () => {
                              await adminApi.togglePublish('unit', u.id, !u.is_published);
                              loadModuleData('publishing');
                            }}
                            className={`px-2.5 py-1 rounded-lg font-semibold cursor-pointer ${
                              u.is_published ? 'bg-[#DCFCE7] text-[#14532D]' : 'bg-[#FEF3C7] text-[#78350F]'
                            }`}
                          >
                            {u.is_published ? 'Yayında' : 'Taslak'}
                          </button>
                        </div>
                      ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ROLES & RBAC */}
        {activeMod === 'roles' && (
          <div className="space-y-5">
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 overflow-x-auto">
              <h2 className="font-display text-base font-bold text-[#0D2B6B] mb-3">Kullanıcı Rol Atamaları</h2>
              <table className="w-full text-xs text-left">
                <thead className="text-[#52678E] border-b border-[#DCE6F5]">
                  <tr>
                    <th className="py-2 pr-4">E-posta</th>
                    <th className="py-2 pr-4">Mevcut Rol</th>
                    <th className="py-2">Yeni Rol Ata</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#DCE6F5]/60">
                  {users.map((u) => (
                    <tr key={u.id}>
                      <td className="py-3 pr-4 font-medium text-[#0D2B6B]">{u.email}</td>
                      <td className="py-3 pr-4">
                        <span className={`px-2 py-0.5 rounded-lg font-semibold ${ROLE_LABELS[u.role].cls}`}>
                          {ROLE_LABELS[u.role].tr}
                        </span>
                      </td>
                      <td className="py-3">
                        <select
                          disabled={u.id === me.userId}
                          value={u.role}
                          onChange={async (e) => {
                            try {
                              await adminApi.updateUserRole(u.id, e.target.value as UserRole);
                              flash('ok', `${u.email} rolü güncellendi.`);
                              loadModuleData('roles');
                            } catch (err) {
                              flash('err', err instanceof Error ? err.message : 'Rol değiştirilemedi.');
                            }
                          }}
                          className="min-h-[34px] px-2.5 rounded-lg border border-[#DCE6F5] bg-[#F4F8FD] disabled:opacity-60"
                        >
                          <option value="learner">Öğrenci (learner)</option>
                          <option value="parent">Veli (parent)</option>
                          <option value="content_editor">İçerik Editörü (content_editor)</option>
                          <option value="admin">Süper Admin (admin)</option>
                        </select>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* AUDIT LOGS */}
        {activeMod === 'audit' && (
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-3">
            <h2 className="font-display text-base font-bold text-[#0D2B6B]">Değiştirilemez İşlem Kayıtları</h2>
            {auditLogs.length === 0 ? (
              <p className="text-xs text-[#52678E]">Henüz kayıt bulunmuyor.</p>
            ) : (
              <div className="divide-y divide-[#DCE6F5]/60 text-xs">
                {auditLogs.map((log) => (
                  <div key={log.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <span className="font-mono font-bold text-[#0D2B6B]">{log.action}</span>
                      <span className="text-[#52678E] ml-2">
                        {log.actor_email || 'sistem'} → {log.target_type} ({log.target_id || '—'})
                      </span>
                    </div>
                    <span className="text-[#52678E] tabular-nums whitespace-nowrap">
                      {new Date(log.created_at).toLocaleString('tr-TR')}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
