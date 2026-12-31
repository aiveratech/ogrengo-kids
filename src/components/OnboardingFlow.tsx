import { useState, useEffect } from 'react';
import {
  ArrowRight,
  BarChart3,
  CheckCircle2,
  ChevronLeft,
  Clock,
  Compass,
  Cpu,
  Crown,
  Gamepad2,
  GraduationCap,
  MessageCircle,
  Play,
  ShieldCheck,
  Target,
  Trophy,
  User,
  Volume2,
  X,
} from 'lucide-react';
import type { AgeGroup, CEFRLevel, LearningGoal, TeacherId, UILanguage, UserProfile } from '../types';
import { BRAND_ASSETS, TEACHERS } from '../data/assets';
import { PLACEMENT_QUESTIONS } from '../data/curriculum';
import { speakEnglish } from '../lib/speech';
import { OgrengoLogo, ResilientImage } from './Brand';
import { OgoCharacter, type OgoState } from './OgoCharacter';
import {
  ensureSupabaseConfigLoaded,
  isSupabaseClientConfigured,
  requestPasswordReset,
  resendVerificationEmail,
  signInWithEmail,
  signUpWithEmail,
} from '../lib/supabaseClient';

type Step =
  | 'splash'
  | 'welcome'
  | 'auth'
  | 'recovery'
  | 'profile'
  | 'age'
  | 'goal'
  | 'daily'
  | 'placement'
  | 'plan';

interface OnboardingFlowProps {
  initialLang: UILanguage;
  initialStep?: Step;
  initialAuthMode?: 'register' | 'login';
  onComplete: (profile: Partial<UserProfile>, placementScore: number | null) => void;
}

export function OnboardingFlow({
  initialLang,
  initialStep = 'splash',
  initialAuthMode = 'register',
  onComplete,
}: OnboardingFlowProps) {
  const [step, setStep] = useState<Step>(initialStep);
  const [lang, setLang] = useState<UILanguage>(initialLang);
  const [authMode, setAuthMode] = useState<'register' | 'login'>(initialAuthMode);
  const [name, setName] = useState('Ali');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const ageGroup: AgeGroup = 'child';
  const [goal, setGoal] = useState<LearningGoal>('everyday');
  const [dailyGoalXp, setDailyGoalXp] = useState(30);
  const [teacher, setTeacher] = useState<TeacherId>('ogo');
  const [heroOgoState, setHeroOgoState] = useState<OgoState>('encouraging');
  const [activeFeatureIdx, setActiveFeatureIdx] = useState(0);
  const [worldSlide, setWorldSlide] = useState(0);
  const [activeCity, setActiveCity] = useState('Londra');
  const [plansOpen, setPlansOpen] = useState(false);
  const [recoverySent, setRecoverySent] = useState(false);
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authNotice, setAuthNotice] = useState('');
  const [needsVerify, setNeedsVerify] = useState(false);
  const [supabaseReady, setSupabaseReady] = useState<boolean>(() => isSupabaseClientConfigured());

  useEffect(() => {
    ensureSupabaseConfigLoaded().then((ready) => setSupabaseReady(ready));
  }, []);

  // Placement assessment state
  const [pqIndex, setPqIndex] = useState(0);
  const [pqCorrect, setPqCorrect] = useState(0);
  const [pqSelected, setPqSelected] = useState<string | null>(null);
  const [computedLevel, setComputedLevel] = useState<CEFRLevel>('A1');
  const [placementScore, setPlacementScore] = useState<number | null>(null);

  const isTr = lang === 'tr';

  // Brief splash auto-advance (still skippable immediately)
  useEffect(() => {
    if (step !== 'splash') return;
    const t = setTimeout(() => setStep('welcome'), 900);
    return () => clearTimeout(t);
  }, [step]);

  function finishPlacement(finalCorrect: number) {
    const score = Math.round((finalCorrect / PLACEMENT_QUESTIONS.length) * 100);
    setPlacementScore(score);
    const lvl: CEFRLevel = score <= 25 ? 'Pre-A1' : score <= 75 ? 'A1' : 'A2';
    setComputedLevel(lvl);
    setStep('plan');
  }

  function handleNextPlacement() {
    if (!pqSelected) return;
    const isCorrect = pqSelected === PLACEMENT_QUESTIONS[pqIndex].answer;
    const nextCorrect = pqCorrect + (isCorrect ? 1 : 0);
    setPqCorrect(nextCorrect);
    setPqSelected(null);
    if (pqIndex + 1 >= PLACEMENT_QUESTIONS.length) {
      finishPlacement(nextCorrect);
    } else {
      setPqIndex(pqIndex + 1);
    }
  }

  function completeOnboarding() {
    onComplete(
      {
        name: name.trim() || 'Explorer',
        email: email.trim(),
        ageGroup,
        uiLang: lang,
        goal,
        dailyGoalXp,
        currentLevel: computedLevel,
        preferredTeacher: teacher,
        supportTurkish: lang === 'tr',
        onboardingCompleted: true,
      },
      placementScore
    );
  }

  if (step === 'splash') {
    return (
      <div
        onClick={() => setStep('welcome')}
        className="min-h-screen w-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0D2B6B] via-[#287CF5] to-[#19C6C5] px-6 cursor-pointer"
      >
        <div className="bg-white/95 px-8 py-6 rounded-3xl shadow-2xl flex flex-col items-center gap-3">
          <OgoCharacter state="greeting" size="lg" uiLang={lang} alt="Ogo" />
          <OgrengoLogo showTagline taglineText={isTr ? 'Öğren. Geliş. Başar.' : 'Learn. Grow. Succeed.'} />
        </div>
        <p className="mt-6 text-white/85 text-sm font-medium">
          {isTr ? 'Devam etmek için dokun' : 'Tap to continue'}
        </p>
      </div>
    );
  }

  if (step === 'welcome') {
    const heroStates: OgoState[] = ['encouraging', 'greeting', 'happy', 'celebrating'];
    const cycleHeroOgoState = () => {
      setHeroOgoState((prev) => heroStates[(heroStates.indexOf(prev) + 1) % heroStates.length]);
    };

    const features = [
      {
        icon: Gamepad2,
        accent: 'bg-[#EEF2FF] text-[#4F46E5]',
        titleTr: 'Oyunlaştırılmış Öğrenme',
        titleEn: 'Gamified Learning',
        detailTr: 'Kısa dersler, XP hedefleri ve günlük seri takibiyle İngilizce çalışmayı keyifli bir alışkanlığa dönüştür.',
        detailEn: 'Short lessons, XP targets, and daily streaks turn English study into a rewarding daily habit.',
      },
      {
        icon: Cpu,
        accent: 'bg-[#EAF2FD] text-[#287CF5]',
        titleTr: 'Yapay Zekâ Desteği',
        titleEn: 'AI-Powered Support',
        detailTr: 'Hatalarını yargılamadan açıklayan, seviyene anında uyum sağlayan akıllı ders rehberliği al.',
        detailEn: 'Receive adaptive guidance that explains mistakes clearly and matches your CEFR level.',
      },
      {
        icon: MessageCircle,
        accent: 'bg-[#E0F2FE] text-[#0284C7]',
        titleTr: 'Canlı Konuşma Pratiği',
        titleEn: 'Live Speaking Practice',
        detailTr: 'Ogo, Emma ve Alex ile sesli senaryolarda konuşma ve telaffuz pratiği yap.',
        detailEn: 'Practice real spoken dialogues and pronunciation with Ogo, Emma, and Alex.',
      },
      {
        icon: BarChart3,
        accent: 'bg-[#E6F9F9] text-[#0D9488]',
        titleTr: 'Kişiselleştirilmiş Öğrenme',
        titleEn: 'Personalized Learning',
        detailTr: 'Akıllı Hafıza (SRS) algoritmasıyla tam unutmak üzere olduğun kelimeleri doğru anda tekrar et.',
        detailEn: 'Smart Memory spaced repetition brings back words right when you need to reinforce them.',
      },
      {
        icon: Trophy,
        accent: 'bg-[#FEF3C7] text-[#D97706]',
        titleTr: 'Rozet ve Seviye Sistemi',
        titleEn: 'Badges & Level System',
        detailTr: 'Pre-A1’den C2’ye yapılandırılmış CEFR haritasında rozetler kazanarak ilerlemeni takip et.',
        detailEn: 'Track measurable growth across the structured Pre-A1 to C2 CEFR roadmap and unlock badges.',
      },
    ];

    const worldSlides = [
      {
        titleTr: 'Dünyayı Keşfet!',
        titleEn: 'Explore the World!',
        descTr: 'Gerçek hayat senaryolarıyla dilini geliştir, farklı kültürleri tanı, ufkunu genişlet.',
        descEn: 'Improve your English with real-life scenarios, explore new cultures, and broaden your horizon.',
      },
      {
        titleTr: `${activeCity} Senaryolarına Hazır Ol`,
        titleEn: `Get Ready for ${activeCity} Scenarios`,
        descTr: 'Kafe siparişi, havaalanı kontrolü, otel girişi ve yol tarifi diyaloglarını güvenle konuş.',
        descEn: 'Speak confidently through cafe orders, airport check-ins, hotel stays, and city directions.',
      },
      {
        titleTr: 'Adım Adım CEFR Başarısı',
        titleEn: 'Step-by-Step CEFR Mastery',
        descTr: 'Her gün sadece 5–10 dakikalık odaklanmış pratikle kelimeleri ve kalıpları kalıcı hale getir.',
        descEn: 'Lock in new words and natural phrasing with just 5–10 minutes of focused practice daily.',
      },
    ];

    const cities = [
      { name: 'Londra', en: 'London' },
      { name: 'Paris', en: 'Paris' },
      { name: 'Roma', en: 'Rome' },
      { name: 'Barcelona', en: 'Barcelona' },
      { name: 've daha fazlası...', en: 'and more...' },
    ];

    const teacherSubtitles: Record<TeacherId, { tr: string; en: string }> = {
      ogo: { tr: 'Oyun Arkadaşı · Neşeli', en: 'Playful Buddy · Encouraging' },
      emma: { tr: 'Hikâye Dostu · Sıcak & Tatlı', en: 'Storyteller · Warm & Gentle' },
      alex: { tr: 'Macera Kaşifi · Enerjik', en: 'Adventure Guide · Lively' },
    };

    return (
      <div className="min-h-screen w-full bg-[#EAF3FF] text-[#0D2B6B] overflow-x-hidden">
        {/* Top Navy-to-Sky Hero Wrapper */}
        <div className="relative bg-gradient-to-b from-[#071B4E] via-[#1245A8] to-[#5BB3FB] text-white overflow-hidden">
          {/* Subtle atmospheric glow & horizon scenery */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 right-[-10%] w-[520px] h-[520px] rounded-full bg-[radial-gradient(circle,rgba(255,210,63,0.28)_0%,rgba(25,198,197,0.12)_45%,transparent_72%)]"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 220"
            preserveAspectRatio="none"
            className="pointer-events-none absolute inset-x-0 bottom-0 w-full h-24 sm:h-36 opacity-55"
          >
            <path
              d="M0,190 L220,145 L440,175 L720,115 L980,165 L1210,95 L1440,140 L1440,220 L0,220 Z"
              fill="#DCEEFF"
              fillOpacity="0.45"
            />
            <path
              d="M0,205 C280,170 520,215 820,185 C1090,158 1280,195 1440,178 L1440,220 L0,220 Z"
              fill="#EAF3FF"
            />
          </svg>

          {/* Header Bar */}
          <header className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-[calc(1rem+env(safe-area-inset-top,0px))] pb-2 flex items-center justify-between gap-3">
            <OgrengoLogo
              light
              compact
              showTagline
              taglineText={isTr ? 'Öğren. Geliş. Başar.' : 'Learn. Grow. Succeed.'}
            />

            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <div
                role="group"
                aria-label={isTr ? 'Dil seçimi' : 'Language selector'}
                className="inline-flex items-center p-1 rounded-full bg-[#091E54]/85 border border-white/25 shrink-0"
              >
                <button
                  type="button"
                  onClick={() => setLang('tr')}
                  className={`min-h-[30px] px-3 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    lang === 'tr' ? 'bg-[#287CF5] text-white shadow-sm' : 'text-white/80 hover:text-white'
                  }`}
                >
                  TR
                </button>
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`min-h-[30px] px-3 rounded-full text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    lang === 'en' ? 'bg-[#287CF5] text-white shadow-sm' : 'text-white/80 hover:text-white'
                  }`}
                >
                  EN
                </button>
              </div>
            </div>
          </header>

          {/* Hero Split */}
          <div className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-16 sm:pb-20 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#0D2B6B]/70 border border-white/25 text-xs font-semibold text-white/95">
                <Cpu className="w-4 h-4 text-[#19C6C5] shrink-0" />
                <span>
                  {isTr ? 'Çocuklar İçin İngilizce Macerası' : 'An English Adventure for Kids'}
                </span>
              </div>

              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.35rem] font-extrabold text-white leading-[1.1] tracking-tight">
                {isTr ? (
                  <>
                    Öğren. Geliş.
                    <br />
                    Başar{' '}
                    <span className="relative inline-block text-[#FFD23F]">
                      !
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 180 14"
                        className="absolute -bottom-1.5 left-0 w-full h-3"
                        fill="none"
                      >
                        <path
                          d="M4 10C46 3 132 3 176 9"
                          stroke="#FFD23F"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </>
                ) : (
                  <>
                    Learn. Grow.
                    <br />
                    Succeed{' '}
                    <span className="relative inline-block text-[#FFD23F]">
                      !
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 210 14"
                        className="absolute -bottom-1.5 left-0 w-full h-3"
                        fill="none"
                      >
                        <path
                          d="M4 10C54 3 156 3 206 9"
                          stroke="#FFD23F"
                          strokeWidth="4.5"
                          strokeLinecap="round"
                        />
                      </svg>
                    </span>
                  </>
                )}
              </h1>

              <p className="text-sm sm:text-base text-white/90 leading-relaxed max-w-xl">
                {isTr
                  ? 'OGO ile oyunlar, hikâyeler ve eğlenceli etkinliklerle İngilizce öğrenmeye hazır mısın?'
                  : 'Learn English with OGO through playful lessons, stories, and fun activities made for kids.'}
              </p>

              <div className="flex flex-col sm:flex-row gap-3 pt-1 max-w-md">
                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('register');
                    setStep('auth');
                  }}
                  className="min-h-[52px] px-7 rounded-full bg-gradient-to-b from-[#FFE270] via-[#FFD23F] to-[#F59724] hover:brightness-105 text-[#0D2B6B] font-display font-extrabold text-base inline-flex items-center justify-center gap-2.5 shadow-[0_10px_24px_rgba(255,171,69,0.38)] cursor-pointer transition-transform active:scale-95 whitespace-nowrap"
                >
                  <Play className="w-4 h-4 fill-[#0D2B6B]" />
                  <span>{isTr ? 'Başla' : 'Get Started'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAuthMode('login');
                    setStep('auth');
                  }}
                  className="min-h-[50px] px-6 rounded-full bg-[#0A225E]/70 hover:bg-[#0D2B6B] text-white border border-white/45 font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
                >
                  <User className="w-4 h-4" />
                  <span>{isTr ? 'Zaten hesabım var' : 'I already have an account'}</span>
                </button>
              </div>
            </div>

            {/* Right Interactive OGO Showcase + Welcome Speech Bubble */}
            <div className="lg:col-span-6 relative flex flex-col sm:flex-row lg:flex-row items-center justify-center gap-3 sm:gap-2">
              <div className="relative order-2 sm:order-1 flex flex-col items-center">
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-4 rounded-full bg-[radial-gradient(circle,rgba(255,220,100,0.45)_0%,rgba(255,255,255,0.1)_60%,transparent_75%)] blur-sm"
                />
                <OgoCharacter
                  state={heroOgoState}
                  size="2xl"
                  interactive
                  uiLang={lang}
                  alt="Ogo"
                  onTap={cycleHeroOgoState}
                />
                {/* Stylized grassy rock pedestal beneath OGO */}
                <svg
                  aria-hidden="true"
                  viewBox="0 0 260 44"
                  className="w-52 sm:w-60 h-10 -mt-3 relative z-0 drop-shadow-md"
                >
                  <ellipse cx="130" cy="30" rx="112" ry="12" fill="#0D2B6B" fillOpacity="0.22" />
                  <path
                    d="M36 28 C44 12 88 8 130 9 C174 10 216 14 224 28 C196 36 66 36 36 28 Z"
                    fill="#5C6F8C"
                  />
                  <path
                    d="M46 21 C76 11 184 11 214 21 C182 26 78 26 46 21 Z"
                    fill="#48B849"
                  />
                </svg>
              </div>

              <div className="order-1 sm:order-2 sm:-ml-6 sm:-mt-20 max-w-[260px] bg-white text-[#0D2B6B] rounded-3xl px-4 py-3.5 shadow-xl border border-[#DCE6F5] relative">
                <p className="font-display font-extrabold text-sm leading-snug">
                  {isTr ? 'Merhaba Kaşif! ÖğrenGo Kids’e hoş geldin!' : 'Hello, Explorer! Welcome to ÖğrenGo Kids!'}
                </p>
                <p className="text-xs text-[#52678E] mt-1 leading-relaxed">
                  {isTr
                    ? 'OGO ile eğlenceli bir İngilizce macerasına hazır mısın?'
                    : 'Are you ready for a fun English adventure with OGO?'}
                </p>
                <span
                  aria-hidden="true"
                  className="hidden sm:block absolute -left-2 bottom-7 w-4 h-4 rotate-45 bg-white border-l border-b border-[#DCE6F5]"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Lower Bright Sky Canvas */}
        <main className="w-full max-w-6xl mx-auto px-4 sm:px-6 -mt-8 pb-12 relative z-20 space-y-10">
          {/* 5 Interactive Platform Feature Tiles */}
          <section aria-label={isTr ? 'ÖğrenGo Kids özellikleri' : 'ÖğrenGo Kids features'} className="space-y-3">
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                const active = activeFeatureIdx === idx;
                return (
                  <button
                    key={feat.titleTr}
                    type="button"
                    onClick={() => setActiveFeatureIdx(idx)}
                    className={`rounded-2xl p-3.5 text-center flex flex-col items-center justify-center gap-2 transition-all cursor-pointer border shadow-sm ${
                      active
                        ? 'bg-white border-[#287CF5] ring-2 ring-[#287CF5]/20 -translate-y-0.5'
                        : 'bg-white/90 hover:bg-white border-[#DCE6F5]'
                    } ${idx === 4 ? 'col-span-2 sm:col-span-1' : ''}`}
                  >
                    <div className={`w-11 h-11 rounded-2xl flex items-center justify-center ${feat.accent}`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className="font-display font-bold text-xs sm:text-[13px] text-[#0D2B6B] leading-snug">
                      {isTr ? feat.titleTr : feat.titleEn}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="bg-white/90 border border-[#DCE6F5] rounded-2xl px-4 py-3 text-center text-xs sm:text-sm text-[#52678E] shadow-xs">
              <strong className="text-[#0D2B6B] font-semibold">
                {isTr ? features[activeFeatureIdx].titleTr : features[activeFeatureIdx].titleEn}:{' '}
              </strong>
              {isTr ? features[activeFeatureIdx].detailTr : features[activeFeatureIdx].detailEn}
            </div>
          </section>

          {/* Meet Your AI Teachers */}
          <section className="space-y-5">
            <div className="text-center">
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0D2B6B]">
                {isTr ? 'AI Öğretmenlerinle Tanış' : 'Meet Your AI Teachers'}
              </h2>
              <p className="text-xs sm:text-sm text-[#52678E] mt-1">
                {isTr
                  ? 'Başlamadan önce tercih ettiğin öğretmeni seçebilir ve sesini dinleyebilirsin.'
                  : 'Choose your preferred guide and preview their voice before starting.'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {(['ogo', 'emma', 'alex'] as TeacherId[]).map((id) => {
                const t = TEACHERS[id];
                const selected = teacher === id;
                const sub = teacherSubtitles[id];
                return (
                  <div
                    key={id}
                    onClick={() => setTeacher(id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setTeacher(id);
                      }
                    }}
                    className={`rounded-3xl bg-white p-5 flex flex-col items-center text-center transition-all cursor-pointer border-2 shadow-sm ${
                      selected
                        ? 'border-[#FFAB45] ring-4 ring-[#FFAB45]/20'
                        : 'border-[#DCE6F5] hover:border-[#287CF5]/50'
                    }`}
                  >
                    <div className="relative w-full h-32 rounded-2xl bg-gradient-to-b from-[#EAF3FF] to-[#F6FAFF] border border-[#DCE6F5]/70 flex items-center justify-center overflow-hidden mb-3">
                      {id === 'ogo' ? (
                        <OgoCharacter
                          state={selected ? 'encouraging' : 'greeting'}
                          size="lg"
                          uiLang={lang}
                          alt={t.name}
                        />
                      ) : (
                        <>
                          <ResilientImage
                            src={t.avatar}
                            alt={t.name}
                            className="w-24 h-24 rounded-2xl object-cover object-top shadow-sm bg-[#FFFDF7]"
                            fallbackLabel={t.name}
                          />
                          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-lg bg-[#0D2B6B] text-white text-[10px] font-bold tracking-wide">
                            EN
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-xl font-extrabold text-[#0D2B6B]">{t.name}</h3>
                    <p className="text-xs font-semibold text-[#287CF5] mt-0.5">
                      {isTr ? t.roleTr : t.roleEn}
                    </p>
                    <p className="text-xs text-[#52678E] mt-1">
                      ({isTr ? sub.tr : sub.en})
                    </p>

                    <div className="mt-3 pt-3 border-t border-[#DCE6F5]/80 w-full flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold text-[#52678E]">
                        {selected ? (isTr ? 'Seçili Öğretmen' : 'Selected') : (isTr ? 'Seçmek için dokun' : 'Tap to select')}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setTeacher(id);
                          void speakEnglish(t.greetingEn, id, false);
                        }}
                        className="min-h-[34px] px-3 rounded-xl bg-[#EAF2FD] hover:bg-[#D5E6FB] text-[#0D2B6B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                      >
                        <Volume2 className="w-3.5 h-3.5 text-[#287CF5]" />
                        <span>{isTr ? 'Dinle' : 'Listen'}</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Bottom World Landmarks & Interactive Exploration Banner */}
          <section className="relative rounded-3xl overflow-hidden border border-[#DCE6F5] shadow-md bg-[#0D2B6B]">
            <ResilientImage
              src={BRAND_ASSETS.globeHero}
              alt="Children exploring the world while learning English with ÖğrenGo Kids"
              className="w-full h-72 sm:h-80 object-cover"
              fallbackLabel="ÖğrenGo Kids Dünya Keşfi"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#081D54]/90 via-[#0D2B6B]/45 to-[#0D2B6B]/15" />

            <div className="absolute inset-0 p-4 sm:p-7 flex flex-col justify-between">
              {/* City destination signpost pills */}
              <div className="flex flex-wrap items-center gap-2">
                {cities.map((c, idx) => {
                  const label = isTr ? c.name : c.en;
                  const isLast = idx === cities.length - 1;
                  const isActiveCity = !isLast && activeCity === c.name;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      onClick={() => {
                        if (!isLast) {
                          setActiveCity(c.name);
                          setWorldSlide(1);
                        } else {
                          setWorldSlide((s) => (s + 1) % worldSlides.length);
                        }
                      }}
                      className={`min-h-[34px] px-3.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap border ${
                        isActiveCity
                          ? 'bg-[#FFAB45] text-[#0D2B6B] border-[#FFD23F]'
                          : 'bg-[#7C4A22]/90 hover:bg-[#925829] text-white border-[#C0824E]'
                      }`}
                    >
                      {label}
                    </button>
                  );
                })}
              </div>

              {/* Explore the World card + interactive 3-dot slider */}
              <div className="max-w-xl mx-auto w-full text-center space-y-3">
                <div className="rounded-2xl bg-white/95 backdrop-blur-sm border border-white px-5 py-4 shadow-lg">
                  <div className="inline-flex items-center justify-center gap-2">
                    <Compass className="w-5 h-5 text-[#287CF5]" />
                    <h3 className="font-display text-lg sm:text-xl font-extrabold text-[#0D2B6B]">
                      {isTr ? worldSlides[worldSlide].titleTr : worldSlides[worldSlide].titleEn}
                    </h3>
                  </div>
                  <p className="text-xs sm:text-sm text-[#52678E] mt-1 leading-relaxed">
                    {isTr ? worldSlides[worldSlide].descTr : worldSlides[worldSlide].descEn}
                  </p>
                </div>

                <div className="flex items-center justify-center gap-2">
                  {worldSlides.map((slide, idx) => (
                    <button
                      key={slide.titleEn}
                      type="button"
                      onClick={() => setWorldSlide(idx)}
                      aria-label={`${isTr ? 'Slayt' : 'Slide'} ${idx + 1}`}
                      className={`h-2.5 rounded-full transition-all cursor-pointer ${
                        worldSlide === idx ? 'w-6 bg-white' : 'w-2.5 bg-white/50 hover:bg-white/80'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>
        </main>

        {/* Plans Overview Modal (from top bar Premium button) */}
        {plansOpen && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={isTr ? 'Üyelik Planları' : 'Membership Plans'}
            className="fixed inset-0 z-50 bg-[#071B4E]/60 backdrop-blur-xs flex items-center justify-center p-4"
            onClick={() => setPlansOpen(false)}
          >
            <div
              className="w-full max-w-2xl bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-7 shadow-2xl space-y-5"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-extrabold text-[#0D2B6B]">
                    {isTr ? 'ÖğrenGo Kids planları' : 'ÖğrenGo Kids plans'}
                  </h2>
                  <p className="text-xs sm:text-sm text-[#52678E] mt-1">
                    {isTr
                      ? 'Ücretsiz başla; ödeme sistemi aktif edilene kadar tüm plan önizlemeleri fiyatsız sunulur.'
                      : 'Start free; live billing is inactive until configured, so no placeholder pricing is charged.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPlansOpen(false)}
                  aria-label={isTr ? 'Kapat' : 'Close'}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] text-[#0D2B6B] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {[
                  {
                    name: 'Free',
                    itemsTr: ['Pre-A1 & A1 temel dersler', 'Günlük kelime tekrarları', 'Temel ilerleme özeti'],
                    itemsEn: ['Pre-A1 & A1 core lessons', 'Daily vocabulary review', 'Basic progress report'],
                  },
                  {
                    name: 'Plus',
                    itemsTr: ['Genişletilmiş AI konuşma', 'Akıllı Hafıza tekrar planı', 'Detaylı gelişim analizi'],
                    itemsEn: ['Expanded AI speaking', 'Smart Memory review plan', 'Detailed progress analytics'],
                  },
                  {
                    name: 'Pro',
                    itemsTr: ['Öncelikli AI öğretmenler', 'Uzun konuşma oturumları', 'Kişisel CEFR yol haritası'],
                    itemsEn: ['Priority AI teachers', 'Extended speaking sessions', 'Personal CEFR roadmap'],
                  },
                ].map((tier) => (
                  <div key={tier.name} className="rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] p-4 space-y-2.5">
                    <h3 className="font-display font-bold text-base text-[#0D2B6B]">{tier.name}</h3>
                    <ul className="space-y-1.5 text-xs text-[#52678E]">
                      {(isTr ? tier.itemsTr : tier.itemsEn).map((item) => (
                        <li key={item} className="flex items-start gap-1.5">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#19C6C5] shrink-0 mt-0.5" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>

              <div className="flex justify-end gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setPlansOpen(false)}
                  className="min-h-[44px] px-4 rounded-xl text-xs font-semibold text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
                >
                  {isTr ? 'Kapat' : 'Close'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPlansOpen(false);
                    setAuthMode('register');
                    setStep('auth');
                  }}
                  className="min-h-[44px] px-6 rounded-xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <span>{isTr ? 'Ücretsiz Başla' : 'Start Free'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Multi-step clean centered onboarding card
  const stepOrder: Step[] = ['auth', 'profile', 'age', 'goal', 'daily', 'placement', 'plan'];
  const progressIdx = Math.max(0, stepOrder.indexOf(step === 'recovery' ? 'auth' : step));
  const progressPct = Math.round(((progressIdx + 1) / stepOrder.length) * 100);

  return (
    <div className="min-h-screen w-full bg-[#F4F8FD] flex flex-col">
      <header className="w-full max-w-2xl mx-auto px-5 py-4 flex items-center gap-4">
        <button
          onClick={() => {
            if (step === 'auth') setStep('welcome');
            else if (step === 'recovery') setStep('auth');
            else if (step === 'profile') setStep('auth');
            else if (step === 'age') setStep('profile');
            else if (step === 'goal') setStep('age');
            else if (step === 'daily') setStep('goal');
            else if (step === 'placement') setStep('daily');
            else setStep('placement');
          }}
          className="min-w-[44px] min-h-[44px] rounded-xl bg-white border border-[#DCE6F5] flex items-center justify-center text-[#0D2B6B] hover:bg-[#EAF2FD] cursor-pointer"
          aria-label="Back"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="flex-1 h-2.5 bg-[#DCE6F5] rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#287CF5] to-[#19C6C5] rounded-full transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <span className="text-xs font-semibold text-[#52678E] tabular-nums whitespace-nowrap">
          {progressIdx + 1}/{stepOrder.length}
        </span>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto px-5 pb-10 pt-2">
        <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 shadow-sm">
          {step === 'auth' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                  {authMode === 'register'
                    ? isTr
                      ? 'Hesabını Oluştur'
                      : 'Create Your Account'
                    : isTr
                      ? 'Tekrar Hoş Geldin'
                      : 'Welcome Back'}
                </h2>
                <p className="text-sm text-[#52678E] mt-1">
                  {supabaseReady
                    ? isTr
                      ? 'Supabase Auth ile güvenli e-posta kaydı, doğrulama ve bulut senkronizasyonu aktif.'
                      : 'Secure Supabase Auth sign-up, email verification, and cloud sync are active.'
                    : isTr
                      ? 'Supabase anahtarları bu ortamda henüz tanımlanmadı. Yerel geliştirme modunda ilerlemen bu cihazda saklanır.'
                      : 'Supabase keys are not yet configured here. In local dev mode, progress stays on this device.'}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-1 p-1 bg-[#F4F8FD] rounded-xl">
                <button
                  onClick={() => {
                    setAuthMode('register');
                    setAuthError('');
                    setAuthNotice('');
                  }}
                  className={`py-2 text-sm font-semibold rounded-lg cursor-pointer ${
                    authMode === 'register' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
                  }`}
                >
                  {isTr ? 'Kayıt Ol' : 'Register'}
                </button>
                <button
                  onClick={() => {
                    setAuthMode('login');
                    setAuthError('');
                    setAuthNotice('');
                  }}
                  className={`py-2 text-sm font-semibold rounded-lg cursor-pointer ${
                    authMode === 'login' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
                  }`}
                >
                  {isTr ? 'Giriş Yap' : 'Sign In'}
                </button>
              </div>

              <div className="space-y-3.5">
                {authMode === 'register' && (
                  <label className="block">
                    <span className="text-xs font-semibold text-[#0D2B6B] mb-1.5 block">
                      {isTr ? 'Adın' : 'Your Name'}
                    </span>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Ali"
                      className="w-full min-h-[46px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-[#0D2B6B] text-sm focus:bg-white focus:border-[#287CF5] outline-none"
                    />
                  </label>
                )}
                <label className="block">
                  <span className="text-xs font-semibold text-[#0D2B6B] mb-1.5 block">
                    {supabaseReady
                      ? isTr ? 'E-posta' : 'Email'
                      : isTr ? 'E-posta (yerel geliştirme)' : 'Email (local dev)'}
                  </span>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-[#0D2B6B] text-sm focus:bg-white focus:border-[#287CF5] outline-none"
                  />
                </label>
                <label className="block">
                  <span className="text-xs font-semibold text-[#0D2B6B] mb-1.5 block">
                    {supabaseReady
                      ? isTr ? 'Parola (en az 8 karakter)' : 'Password (min 8 characters)'
                      : isTr ? 'Parola (yerel önizlemede saklanmaz)' : 'Password (not stored in local mode)'}
                  </span>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full min-h-[46px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-[#0D2B6B] text-sm focus:bg-white focus:border-[#287CF5] outline-none"
                  />
                </label>
              </div>

              {authError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
                  {authError}
                </div>
              )}

              {authNotice && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-[#E6F9F9] border border-[#19C6C5]/40 text-xs font-medium text-[#0D2B6B]">
                  <CheckCircle2 className="w-4 h-4 text-[#19C6C5] shrink-0 mt-0.5" />
                  <span>{authNotice}</span>
                </div>
              )}

              {needsVerify && supabaseReady && (
                <button
                  type="button"
                  onClick={async () => {
                    const res = await resendVerificationEmail(email);
                    if (res.ok) {
                      setAuthNotice(isTr ? 'Doğrulama e-postası yeniden gönderildi.' : 'Verification email resent.');
                      setAuthError('');
                    } else {
                      setAuthError(isTr ? (res.errorTr || 'Gönderilemedi.') : (res.errorEn || 'Could not resend.'));
                    }
                  }}
                  className="text-xs font-semibold text-[#287CF5] hover:underline cursor-pointer"
                >
                  {isTr ? 'Doğrulama e-postasını yeniden gönder' : 'Resend verification email'}
                </button>
              )}

              {authMode === 'login' && (
                <button
                  onClick={() => {
                    setRecoverySent(false);
                    setAuthError('');
                    setStep('recovery');
                  }}
                  className="text-xs font-semibold text-[#287CF5] hover:underline cursor-pointer block"
                >
                  {isTr ? 'Şifremi unuttum' : 'Forgot password?'}
                </button>
              )}

              <button
                disabled={authBusy}
                onClick={async () => {
                  setAuthError('');
                  setAuthNotice('');
                  setNeedsVerify(false);

                  if (!supabaseReady) {
                    setStep(authMode === 'login' ? 'plan' : 'profile');
                    return;
                  }

                  if (!email.trim() || !password) {
                    setAuthError(isTr ? 'E-posta ve parola alanlarını doldurun.' : 'Enter email and password.');
                    return;
                  }
                  if (password.length < 8) {
                    setAuthError(isTr ? 'Parola en az 8 karakter olmalıdır.' : 'Password must be at least 8 characters.');
                    return;
                  }

                  setAuthBusy(true);
                  try {
                    if (authMode === 'register') {
                      const res = await signUpWithEmail({
                        email,
                        password,
                        displayName: name,
                      });
                      if (!res.ok) {
                        setAuthError(isTr ? (res.errorTr || 'Kayıt başarısız.') : (res.errorEn || 'Registration failed.'));
                        return;
                      }
                      if (res.needsEmailVerification) {
                        setNeedsVerify(true);
                        setAuthNotice(
                          isTr
                            ? 'Doğrulama bağlantısı e-postanıza gönderildi. Lütfen e-postanızı onaylayıp giriş yapın.'
                            : 'Verification link sent to your email. Please confirm your email then sign in.'
                        );
                        setAuthMode('login');
                        return;
                      }
                      setStep('profile');
                    } else {
                      const res = await signInWithEmail(email, password);
                      if (!res.ok) {
                        if (res.errorCode === 'EMAIL_NOT_CONFIRMED') setNeedsVerify(true);
                        setAuthError(isTr ? (res.errorTr || 'Giriş başarısız.') : (res.errorEn || 'Sign in failed.'));
                        return;
                      }
                      setStep('plan');
                    }
                  } finally {
                    setAuthBusy(false);
                  }
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#287CF5] hover:bg-[#1D68D8] disabled:bg-[#93C5FD] text-white font-display font-semibold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {authBusy
                  ? isTr ? 'Doğrulanıyor…' : 'Please wait…'
                  : isTr ? 'Devam Et' : 'Continue'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}

          {step === 'recovery' && (
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                {isTr ? 'Şifre Kurtarma' : 'Password Recovery'}
              </h2>
              <p className="text-sm text-[#52678E]">
                {supabaseReady
                  ? isTr
                    ? 'E-posta adresinize Supabase Auth üzerinden parola sıfırlama bağlantısı gönderilir.'
                    : 'A password recovery link will be emailed to you via Supabase Auth.'
                  : isTr
                    ? 'Supabase Auth yapılandırılmadığında gerçek e-posta gönderilmez.'
                    : 'No recovery email is sent until Supabase Auth is configured.'}
              </p>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
              />
              {authError && (
                <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-medium text-[#991B1B]">
                  {authError}
                </div>
              )}
              {recoverySent && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-[#E6F9F9] text-[#0D2B6B] text-xs font-medium">
                  <CheckCircle2 className="w-4 h-4 text-[#19C6C5] shrink-0 mt-0.5" />
                  <span>
                    {supabaseReady
                      ? isTr
                        ? 'Parola sıfırlama bağlantısı e-postanıza gönderildi.'
                        : 'Password reset link sent to your email.'
                      : isTr
                        ? 'Supabase henüz bağlı olmadığı için gerçek e-posta gönderilmedi.'
                        : 'No email was sent because Supabase is not yet connected.'}
                  </span>
                </div>
              )}
              <button
                disabled={authBusy}
                onClick={async () => {
                  setAuthError('');
                  if (!supabaseReady) {
                    setRecoverySent(true);
                    return;
                  }
                  if (!email.trim()) {
                    setAuthError(isTr ? 'Lütfen e-posta adresinizi girin.' : 'Enter your email.');
                    return;
                  }
                  setAuthBusy(true);
                  try {
                    const res = await requestPasswordReset(email);
                    if (!res.ok) {
                      setAuthError(isTr ? (res.errorTr || 'Gönderilemedi.') : (res.errorEn || 'Could not send reset email.'));
                    } else {
                      setRecoverySent(true);
                    }
                  } finally {
                    setAuthBusy(false);
                  }
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#0D2B6B] disabled:bg-[#52678E] text-white font-semibold cursor-pointer"
              >
                {authBusy
                  ? isTr ? 'Gönderiliyor…' : 'Sending…'
                  : isTr ? 'Kurtarma Bağlantısı Gönder' : 'Send Recovery Link'}
              </button>
            </div>
          )}

          {step === 'profile' && (
            <div className="space-y-5">
              <div className="flex items-center gap-3">
                {teacher === 'ogo' ? (
                  <OgoCharacter
                    state="greeting"
                    size="md"
                    interactive
                    uiLang={lang}
                    alt="Ogo"
                    className="shrink-0"
                  />
                ) : (
                  <ResilientImage
                    src={TEACHERS[teacher].avatar}
                    alt={TEACHERS[teacher].name}
                    className="w-16 h-16 rounded-2xl object-cover object-top bg-[#FFFDF7] shrink-0"
                  />
                )}
                <div>
                  <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                    {isTr ? 'Öğretmenini Seç' : 'Choose Your Preferred AI Teacher'}
                  </h2>
                  <p className="text-sm text-[#52678E]">
                    {isTr ? 'İstediğin zaman Ayarlar veya Konuş sekmesinden değiştirebilirsin.' : 'You can switch anytime inside Speak or Settings.'}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                {(['ogo', 'emma', 'alex'] as TeacherId[]).map((id) => {
                  const t = TEACHERS[id];
                  const active = teacher === id;
                  return (
                    <button
                      key={id}
                      onClick={() => setTeacher(id)}
                      className={`w-full p-4 rounded-2xl border-2 text-left flex items-center gap-4 transition-colors cursor-pointer ${
                        active ? 'border-[#287CF5] bg-[#EAF2FD]/60' : 'border-[#DCE6F5] bg-white hover:bg-[#F4F8FD]'
                      }`}
                    >
                      {id === 'ogo' ? (
                        <OgoCharacter
                          state={active ? 'greeting' : 'idle'}
                          size="sm"
                          uiLang={lang}
                          alt={t.name}
                          className="shrink-0"
                        />
                      ) : (
                        <ResilientImage
                          src={t.avatar}
                          alt={t.name}
                          className="w-14 h-14 rounded-xl object-cover object-top shrink-0 bg-[#FFFDF7]"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-display font-bold text-[#0D2B6B]">{t.name}</span>
                          <span className="text-xs text-[#52678E]">· {isTr ? t.roleTr : t.roleEn}</span>
                        </div>
                        <p className="text-xs text-[#52678E] mt-1 leading-relaxed">
                          {isTr ? t.specialtyTr : t.specialtyEn}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <button
                onClick={() => setStep('age')}
                className="w-full min-h-[48px] rounded-2xl bg-[#287CF5] text-white font-display font-semibold cursor-pointer"
              >
                {isTr ? 'Devam Et' : 'Continue'}
              </button>
            </div>
          )}

          {step === 'age' && (
            <div className="space-y-5">
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Yaş Grubunu Seç' : 'Select Your Age Group'}
                </h2>
                <p className="text-sm text-[#52678E] mt-1">
                  {isTr ? 'İçerik tonu ve güvenlik ayarları yaşına göre uyarlanır.' : 'Tone, examples, and privacy defaults adapt safely to your age group.'}
                </p>
              </div>

              <div className="p-4 rounded-2xl border-2 border-[#287CF5] bg-[#EAF2FD]/60">
                <div className="font-display font-bold text-[#0D2B6B]">
                  {isTr ? 'Çocuk Öğrenme Modu' : 'Child Learning Mode'}
                </div>
                <p className="text-xs text-[#52678E] mt-1">
                  {isTr
                    ? 'ÖğrenGo çocuklar için tasarlanır. Dersler, dil ve güvenlik ayarları çocuk deneyimine göre hazırlanır.'
                    : 'ÖğrenGo is designed for children. Lessons, language, and safety settings follow a child-first experience.'}
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40 space-y-2">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#0D2B6B]">
                  <ShieldCheck className="w-4 h-4 text-[#0D2B6B]" />
                  <span>{isTr ? 'Veli Onayı ve Çocuk Güvenliği' : 'Parent Consent & Child Safety'}</span>
                </div>
                <p className="text-xs text-[#52678E]">
                  {isTr
                    ? 'Yapay zekâ destekli konuşma özellikleri veli onayı doğrulanana kadar kullanıma açılmaz. Veli doğrulaması profilindeki Ebeveyn bölümünden tamamlanmalıdır.'
                    : 'AI speaking features remain unavailable until parent consent is verified. A parent must complete verification in the Family section of the profile.'}
                </p>
              </div>

              <button
                onClick={() => setStep('goal')}
                className="w-full min-h-[48px] rounded-2xl bg-[#287CF5] text-white font-display font-semibold cursor-pointer"
              >
                {isTr ? 'Devam Et' : 'Continue'}
              </button>
            </div>
          )}

          {step === 'goal' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[#287CF5]">
                <Target className="w-5 h-5" />
                <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Öğrenme Hedefin Nedir?' : 'What Is Your Learning Goal?'}
                </h2>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {[
                  { id: 'everyday' as LearningGoal, tr: 'Günlük Konuşma', en: 'Everyday Speaking' },
                  { id: 'travel' as LearningGoal, tr: 'Dünyayı Keşfetme', en: 'Explore the World' },
                  { id: 'school' as LearningGoal, tr: 'Okul ve Öğrenme', en: 'School & Learning' },
                  { id: 'hobby' as LearningGoal, tr: 'Oyun ve Hobiler', en: 'Games & Hobbies' },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setGoal(opt.id)}
                    className={`min-h-[52px] px-4 rounded-2xl border-2 text-left font-semibold text-sm cursor-pointer transition-colors ${
                      goal === opt.id ? 'border-[#287CF5] bg-[#EAF2FD]/60 text-[#0D2B6B]' : 'border-[#DCE6F5] text-[#52678E] hover:bg-[#F4F8FD]'
                    }`}
                  >
                    {isTr ? opt.tr : opt.en}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep('daily')}
                className="w-full min-h-[48px] rounded-2xl bg-[#287CF5] text-white font-display font-semibold cursor-pointer"
              >
                {isTr ? 'Devam Et' : 'Continue'}
              </button>
            </div>
          )}

          {step === 'daily' && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-[#FFAB45]">
                <Clock className="w-5 h-5" />
                <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Günlük Öğrenme Hedefi' : 'Set Your Daily Target'}
                </h2>
              </div>

              <div className="space-y-3">
                {[
                  { xp: 15, labelTr: 'Rahat · Günde 5 dk', labelEn: 'Relaxed · 5 min/day' },
                  { xp: 30, labelTr: 'Düzenli · Günde 10 dk', labelEn: 'Steady · 10 min/day' },
                  { xp: 50, labelTr: 'Ciddi · Günde 15 dk', labelEn: 'Focused · 15 min/day' },
                  { xp: 80, labelTr: 'Yoğun · Günde 25 dk', labelEn: 'Intensive · 25 min/day' },
                ].map((opt) => (
                  <button
                    key={opt.xp}
                    onClick={() => setDailyGoalXp(opt.xp)}
                    className={`w-full min-h-[56px] px-5 rounded-2xl border-2 flex items-center justify-between cursor-pointer ${
                      dailyGoalXp === opt.xp ? 'border-[#FFAB45] bg-[#FFAB45]/10' : 'border-[#DCE6F5] hover:bg-[#F4F8FD]'
                    }`}
                  >
                    <span className="font-display font-semibold text-[#0D2B6B]">
                      {isTr ? opt.labelTr : opt.labelEn}
                    </span>
                    <span className="text-sm font-bold text-[#287CF5] tabular-nums">{opt.xp} XP</span>
                  </button>
                ))}
              </div>

              <button
                onClick={() => setStep('placement')}
                className="w-full min-h-[48px] rounded-2xl bg-[#287CF5] text-white font-display font-semibold cursor-pointer"
              >
                {isTr ? 'Seviye Testine Geç' : 'Start Placement Check'}
              </button>
            </div>
          )}

          {step === 'placement' && (
            <div className="space-y-5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[#19C6C5]">
                  <GraduationCap className="w-5 h-5" />
                  <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
                    {isTr ? 'Kısa Seviye Belirleme' : 'Quick Placement Check'}
                  </h2>
                </div>
                <span className="text-xs font-semibold text-[#52678E] tabular-nums">
                  {pqIndex + 1} / {PLACEMENT_QUESTIONS.length}
                </span>
              </div>

              <p className="font-display text-lg font-semibold text-[#0D2B6B]">
                {PLACEMENT_QUESTIONS[pqIndex].questionEn}
              </p>

              <div className="space-y-2.5">
                {PLACEMENT_QUESTIONS[pqIndex].options.map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setPqSelected(opt)}
                    className={`w-full min-h-[52px] px-4 rounded-2xl border-2 text-left text-sm font-medium cursor-pointer transition-colors ${
                      pqSelected === opt
                        ? 'border-[#287CF5] bg-[#EAF2FD] text-[#0D2B6B]'
                        : 'border-[#DCE6F5] text-[#0D2B6B] hover:bg-[#F4F8FD]'
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  onClick={() => {
                    setComputedLevel('Pre-A1');
                    setPlacementScore(null);
                    setStep('plan');
                  }}
                  className="text-sm font-medium text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
                >
                  {isTr ? 'Sıfırdan başla (Pre-A1)' : 'Start from scratch (Pre-A1)'}
                </button>
                <button
                  disabled={!pqSelected}
                  onClick={handleNextPlacement}
                  className="min-h-[46px] px-6 rounded-2xl bg-[#287CF5] disabled:bg-[#C4D4EB] text-white font-semibold cursor-pointer"
                >
                  {pqIndex + 1 === PLACEMENT_QUESTIONS.length
                    ? isTr
                      ? 'Planımı Oluştur'
                      : 'Build My Plan'
                    : isTr
                      ? 'Sonraki'
                      : 'Next'}
                </button>
              </div>
            </div>
          )}

          {step === 'plan' && (
            <div className="space-y-6 text-center">
              <div className="flex justify-center">
                <OgoCharacter
                  state="levelUp"
                  size="lg"
                  interactive
                  uiLang={lang}
                  alt="Ogo"
                />
              </div>
              <div>
                <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Kişisel Öğrenme Planın Hazır' : 'Your Learning Plan Is Ready'}
                </h2>
                <p className="text-sm text-[#52678E] mt-1">
                  {isTr
                    ? 'İlerledikçe ders zorluğu ve kelime tekrar aralıkları otomatik ayarlanır.'
                    : 'Lesson pacing and review intervals adapt as you practice.'}
                </p>
              </div>

              <div className="grid grid-cols-3 gap-3 text-left">
                <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
                  <div className="text-xs text-[#52678E]">{isTr ? 'Başlangıç Seviyesi' : 'Starting Level'}</div>
                  <div className="font-display font-bold text-lg text-[#0D2B6B] mt-1">{computedLevel}</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
                  <div className="text-xs text-[#52678E]">{isTr ? 'Günlük Hedef' : 'Daily Target'}</div>
                  <div className="font-display font-bold text-lg text-[#287CF5] mt-1 tabular-nums">{dailyGoalXp} XP</div>
                </div>
                <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
                  <div className="text-xs text-[#52678E]">{isTr ? 'AI Öğretmen' : 'AI Teacher'}</div>
                  <div className="font-display font-bold text-lg text-[#0D2B6B] mt-1">{TEACHERS[teacher].name}</div>
                </div>
              </div>

              <button
                onClick={completeOnboarding}
                className="w-full min-h-[52px] rounded-2xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                {isTr ? 'ÖğrenGo Kids’e Gir' : 'Enter ÖğrenGo Kids'}
                <ArrowRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
