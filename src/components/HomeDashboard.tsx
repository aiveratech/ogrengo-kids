import {
  Flame,
  Play,
  Mic,
  BookOpen,
  RotateCcw,
  CheckCircle2,
  Circle,
  ChevronRight,
  Award,
  Shirt,
  Volume2,
  VolumeX,
  Library,
  Music,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { LearnerState, NavTab, TeacherId } from '../types';
import { TEACHERS } from '../data/assets';
import { UI_COPY } from '../data/i18n';
import { CURRICULUM_UNITS, getAllLessons } from '../data/curriculum';
import { DAILY_MISSIONS } from '../data/gamification';
import { VOCABULARY_BANK } from '../data/curriculum';
import { MINI_STORIES, type MiniStory } from '../data/miniStories';
import { KIDS_SONGS } from '../data/kidsSongs';
import { GUIDED_ADVENTURE_MISSIONS } from '../data/guidedMissions';
import { getAvailableOgoStars } from '../data/ogoShop';
import { isCardDue } from '../lib/srs';
import { isSoundFxEnabled, playTapSound, setSoundFxEnabled, subscribeSoundFx } from '../lib/soundFx';
import { getTodayKey } from '../lib/storage';
import { ResilientImage, ProgressRing } from './Brand';
import { OgoCharacter } from './OgoCharacter';
import { MiniStoryModal } from './MiniStoryModal';
import { StoryLibraryModal } from './StoryLibraryModal';
import { KidsSongsModal } from './KidsSongsModal';
import {
  AmbientParticles,
  AnimatedCounter,
  ShimmerProgressBar,
  SPRING_PLAYFUL,
  StaggerGroup,
  StaggerItem,
} from './motion/MotionPrimitives';

interface HomeDashboardProps {
  state: LearnerState;
  onNavigate: (tab: NavTab) => void;
  onStartLesson: (lessonId: string) => void;
  onOpenTeacher: (teacherId: TeacherId) => void;
  onOpenProfileView: (sub: 'missions' | 'analytics' | 'achievements' | 'league' | 'wardrobe' | 'family' | 'parental') => void;
  onCompleteStory?: (storyId: string, xpReward: number) => void;
}

export function HomeDashboard({
  state,
  onNavigate,
  onStartLesson,
  onOpenTeacher,
  onOpenProfileView,
  onCompleteStory,
}: HomeDashboardProps) {
  const isTr = state.profile.uiLang === 'tr';
  const t = UI_COPY[state.profile.uiLang];
  const [activeStory, setActiveStory] = useState<MiniStory | null>(null);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [songsOpen, setSongsOpen] = useState(false);
  const [soundOn, setSoundOn] = useState<boolean>(() => isSoundFxEnabled());
  useEffect(() => subscribeSoundFx(setSoundOn), []);
  const availableStars = getAvailableOgoStars(state.totalXp, state.ogoShop);
  const nextStory = MINI_STORIES.find((s) => !state.completedStoryIds.includes(s.id)) || MINI_STORIES[0];

  const allLessons = getAllLessons();
  const preferredLessons = state.profile.ageGroup === 'child'
    ? allLessons.filter((lesson) => CURRICULUM_UNITS.find((unit) => unit.id === lesson.unitId)?.cefr === 'Pre-A1')
    : allLessons.filter((lesson) => CURRICULUM_UNITS.find((unit) => unit.id === lesson.unitId)?.cefr === state.profile.currentLevel);
  const lessonPool = preferredLessons.length > 0 ? preferredLessons : allLessons;
  const nextLesson =
    lessonPool.find((lesson) => state.lessonProgress[lesson.id]?.status !== 'completed') || lessonPool[0];
  const nextUnit = CURRICULUM_UNITS.find((unit) => unit.id === nextLesson.unitId) || CURRICULUM_UNITS[0];

  const completedCount = allLessons.filter(
    (l) => state.lessonProgress[l.id]?.status === 'completed'
  ).length;

  const dueWordsCount = VOCABULARY_BANK.filter((word) => {
    const card = state.reviewSchedule[word.id];
    return Boolean(card) && isCardDue(card);
  }).length;

  const todayKey = getTodayKey();
  const todayStats = state.dailyHistory.find((d) => d.date === todayKey) || {
    xp: state.todayXp,
    lessonsCompleted: 0,
    wordsReviewed: 0,
    speakingTurns: 0,
  };

  const dailyPct = Math.min(100, Math.round((todayStats.xp / Math.max(1, state.profile.dailyGoalXp)) * 100));
  const activeTeacher = TEACHERS[state.profile.preferredTeacher];

  return (
    <StaggerGroup className="space-y-6" stagger={0.055}>
      {/* Greeting Header matching Reference Phone #2 */}
      <StaggerItem>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-3">
          <OgoCharacter
            variant={state.ogoShop.equippedOutfit}
            accessory={state.ogoShop.equippedAccessory}
            state="greeting"
            size="sm"
            interactive
            uiLang={state.profile.uiLang}
            alt="Ogo"
            className="shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B6B] leading-tight">
              {t.greeting(state.profile.name)}
            </h1>
            <p className="text-sm text-[#52678E]">{t.greetingSub}</p>
          </div>
        </div>

        <div className="flex items-center gap-4 text-sm font-semibold text-[#0D2B6B] tabular-nums">
          <button
            type="button"
            onClick={() => {
              const next = !soundOn;
              setSoundFxEnabled(next);
              setSoundOn(next);
              if (next) playTapSound();
            }}
            className="flex items-center gap-1.5 hover:text-[#287CF5] transition-colors cursor-pointer whitespace-nowrap"
            aria-label={soundOn ? (isTr ? 'Ses efektlerini kapat' : 'Mute sound effects') : (isTr ? 'Ses efektlerini aç' : 'Enable sound effects')}
          >
            {soundOn ? (
              <Volume2 className="w-4 h-4 text-[#19C6C5]" />
            ) : (
              <VolumeX className="w-4 h-4 text-[#52678E]" />
            )}
            <span className="hidden sm:inline">{soundOn ? (isTr ? 'Ses Açık' : 'Sound On') : (isTr ? 'Sessiz' : 'Muted')}</span>
          </button>
          <span className="text-[#DCE6F5]" aria-hidden="true">|</span>
          <button
            onClick={() => onOpenProfileView('wardrobe')}
            className="flex items-center gap-1.5 hover:text-[#287CF5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Shirt className="w-4 h-4 text-[#287CF5]" />
            <span>{isTr ? 'Ogo Dolabı' : 'Ogo Wardrobe'}</span>
          </button>
          <span className="text-[#DCE6F5]" aria-hidden="true">|</span>
          <button
            onClick={() => onOpenProfileView('analytics')}
            className="flex items-center gap-1.5 hover:text-[#287CF5] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Award className="w-4 h-4 text-[#FFAB45]" />
            <span>
              <AnimatedCounter value={availableStars} /> ★
            </span>
          </button>
        </div>
      </div>
      </StaggerItem>

      {/* Guided 3-Step Daily Routine Strip */}
      <StaggerItem>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {[
          {
            step: '1',
            title: isTr ? 'Mikro Ders' : 'Micro Lesson',
            meta: isTr ? `${todayStats.lessonsCompleted} tamamlandı bugün` : `${todayStats.lessonsCompleted} done today`,
            done: todayStats.lessonsCompleted > 0,
            onClick: () => onStartLesson(nextLesson.id),
          },
          {
            step: '2',
            title: isTr ? 'Mini Hikâye ve Şarkı' : 'Mini Story & Chant',
            meta: isTr
              ? `${state.completedStoryIds.length} / ${MINI_STORIES.length} hikâye`
              : `${state.completedStoryIds.length} / ${MINI_STORIES.length} stories`,
            done: state.completedStoryIds.length > 0,
            onClick: () => setLibraryOpen(true),
          },
          {
            step: '3',
            title: isTr ? 'Sesli Görev' : 'Voice Mission',
            meta: isTr
              ? `${state.completedGuidedMissionIds.length} / ${GUIDED_ADVENTURE_MISSIONS.length} macera`
              : `${state.completedGuidedMissionIds.length} / ${GUIDED_ADVENTURE_MISSIONS.length} missions`,
            done: todayStats.speakingTurns > 0 || state.completedGuidedMissionIds.length > 0,
            onClick: () => onNavigate('speak'),
          },
        ].map((item) => (
          <motion.button
            key={item.step}
            type="button"
            whileHover={{ y: -3, scale: 1.015 }}
            whileTap={{ scale: 0.97 }}
            transition={SPRING_PLAYFUL}
            onClick={() => {
              playTapSound();
              item.onClick();
            }}
            className="bg-white hover:bg-[#EAF2FD]/60 border border-[#DCE6F5] rounded-2xl px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors hover:shadow-sm"
          >
            <div className="flex items-center gap-3 min-w-0">
              {item.done ? (
                <motion.span
                  initial={{ scale: 0.4, rotate: -25 }}
                  animate={{ scale: 1, rotate: 0 }}
                  transition={SPRING_PLAYFUL}
                  className="shrink-0"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#19C6C5]" />
                </motion.span>
              ) : (
                <span className="w-6 h-6 rounded-full bg-[#EAF2FD] text-[#287CF5] font-display font-bold text-xs flex items-center justify-center shrink-0 tabular-nums">
                  {item.step}
                </span>
              )}
              <div className="min-w-0">
                <p className="font-display font-bold text-sm text-[#0D2B6B] truncate">{item.title}</p>
                <p className="text-xs text-[#52678E] tabular-nums truncate">{item.meta}</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-[#52678E] shrink-0" />
          </motion.button>
        ))}
      </div>
      </StaggerItem>

      {/* Main Responsive Grid */}
      <StaggerItem>
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Dominant Column */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Continue Learning Hero Card (Electric Blue + Animated Ogo + Orange Play Button) */}
          <motion.div
            whileHover={{ y: -3 }}
            transition={SPRING_PLAYFUL}
            className="rounded-3xl bg-gradient-to-br from-[#287CF5] to-[#1D68D8] text-white p-4 sm:p-6 shadow-md relative overflow-hidden"
          >
            <AmbientParticles theme="sparkles" />
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative z-10">
              <div className="flex items-center gap-4 min-w-0">
                <div className="flex shrink-0">
                  <OgoCharacter
                    variant={state.ogoShop.equippedOutfit}
                    accessory={state.ogoShop.equippedAccessory}
                    state="startLesson"
                    size="md"
                    interactive
                    uiLang={state.profile.uiLang}
                    alt="Ogo"
                  />
                </div>
                <div className="space-y-1.5 max-w-md min-w-0">
                  <p className="text-xs font-semibold text-white/85">
                    {nextUnit.cefr} · {isTr ? `Ünite ${nextUnit.unitNumber}` : `Unit ${nextUnit.unitNumber}`} ·{' '}
                    {isTr ? `Ders ${nextLesson.lessonNumber}` : `Lesson ${nextLesson.lessonNumber}`}
                  </p>
                  <h2 className="font-display text-2xl font-bold leading-snug">
                    {t.continueLearning}
                  </h2>
                  <p className="text-sm text-white/90">
                    {isTr ? nextLesson.titleTr : nextLesson.titleEn}
                  </p>
                  <p className="text-xs text-white/75">
                    {nextLesson.estimatedMinutes} min · +{nextLesson.xpReward} XP
                  </p>
                </div>
              </div>
              <motion.button
                whileHover={{ scale: 1.045, y: -1 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_PLAYFUL}
                onClick={() => onStartLesson(nextLesson.id)}
                className="relative overflow-hidden min-h-[56px] px-6 rounded-2xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-base inline-flex items-center justify-center gap-2.5 shadow-sm cursor-pointer shrink-0 whitespace-nowrap"
              >
                <span aria-hidden="true" className="cta-sheen-sweep absolute inset-0 pointer-events-none" />
                <Play className="relative z-10 w-5 h-5 fill-current" />
                <span className="relative z-10">{t.startLesson}</span>
              </motion.button>
            </div>
          </motion.div>

          {/* 3 Quick Action Buttons matching Reference Phone #2 (Speak / Words / Review) */}
          <div className="grid grid-cols-3 gap-3">
            <motion.button
              whileHover={{ y: -4, scale: 1.025 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_PLAYFUL}
              onClick={() => onNavigate('speak')}
              className="group bg-white hover:bg-[#EAF2FD]/70 border border-[#DCE6F5] rounded-2xl p-4 flex flex-col items-center gap-2.5 hover:shadow-sm cursor-pointer min-h-[104px] justify-center"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#E6F9F9] flex items-center justify-center text-[#0D2B6B] transition-transform duration-200 group-hover:scale-110 group-hover:-rotate-6">
                <Mic className="w-5 h-5 text-[#19C6C5]" />
              </div>
              <span className="font-display font-semibold text-sm text-[#0D2B6B]">{t.quickSpeak}</span>
            </motion.button>

            <motion.button
              whileHover={{ y: -4, scale: 1.025 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_PLAYFUL}
              onClick={() => onNavigate('words')}
              className="group bg-white hover:bg-[#EAF2FD]/70 border border-[#DCE6F5] rounded-2xl p-4 flex flex-col items-center gap-2.5 hover:shadow-sm cursor-pointer min-h-[104px] justify-center"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#EAF2FD] flex items-center justify-center transition-transform duration-200 group-hover:scale-110 group-hover:rotate-6">
                <BookOpen className="w-5 h-5 text-[#287CF5]" />
              </div>
              <span className="font-display font-semibold text-sm text-[#0D2B6B]">{t.quickWords}</span>
            </motion.button>

            <motion.button
              whileHover={{ y: -4, scale: 1.025 }}
              whileTap={{ scale: 0.94 }}
              transition={SPRING_PLAYFUL}
              onClick={() => onNavigate('words')}
              className="group bg-white hover:bg-[#EAF2FD]/70 border border-[#DCE6F5] rounded-2xl p-4 flex flex-col items-center gap-2.5 hover:shadow-sm cursor-pointer min-h-[104px] justify-center"
            >
              <div className="w-11 h-11 rounded-2xl bg-[#FFAB45]/15 flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-12">
                <RotateCcw className="w-5 h-5 text-[#E08A1E]" />
              </div>
              <span className="font-display font-semibold text-sm text-[#0D2B6B]">
                {t.quickReview}
                <span className="block text-[11px] font-medium text-[#52678E] tabular-nums">
                  {dueWordsCount} {isTr ? 'bekleyen' : 'due'}
                </span>
              </span>
            </motion.button>
          </div>

          {/* Daily Missions matching Reference Phone #2 */}
          <section className="bg-white rounded-3xl border border-[#DCE6F5] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D2B6B]">{t.dailyMissions}</h3>
              <button
                onClick={() => onOpenProfileView('missions')}
                className="text-xs font-semibold text-[#287CF5] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
              >
                {isTr ? 'Tümü' : 'View all'}
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
            <div className="divide-y divide-[#DCE6F5]/70">
              {DAILY_MISSIONS.map((m) => {
                const current =
                  m.metric === 'lessons'
                    ? todayStats.lessonsCompleted
                    : m.metric === 'words'
                      ? todayStats.wordsReviewed
                      : m.metric === 'speaking'
                        ? todayStats.speakingTurns
                        : todayStats.xp;
                const done = current >= m.target;
                return (
                  <div key={m.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {done ? (
                        <CheckCircle2 className="w-5 h-5 text-[#19C6C5] shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-[#C4D4EB] shrink-0" />
                      )}
                      <div className="min-w-0">
                        <p className={`text-sm font-medium truncate ${done ? 'text-[#52678E] line-through' : 'text-[#0D2B6B]'}`}>
                          {isTr ? m.titleTr : m.titleEn}
                        </p>
                        <p className="text-xs text-[#52678E] tabular-nums">
                          {Math.min(current, m.target)} / {m.target}
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#E08A1E] tabular-nums whitespace-nowrap">
                      +{m.xpReward} XP
                    </span>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Mini Story & Chant Spotlight */}
          {nextStory && (
            <section className="bg-white rounded-3xl border border-[#DCE6F5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1 min-w-0">
                <p className="text-xs font-medium text-[#52678E]">
                  {isTr ? 'Mini Hikâye ve Ritmik Şarkı' : 'Mini Story & Chant'} · +{nextStory.xpReward} XP
                </p>
                <h3 className="font-display text-lg font-bold text-[#0D2B6B] truncate">
                  {isTr ? nextStory.titleTr : nextStory.titleEn}
                </h3>
                <p className="text-xs text-[#52678E]">
                  {isTr
                    ? `${nextStory.scenes.length} resimli sahne · tıklayıp dinle`
                    : `${nextStory.scenes.length} illustrated scenes · tap to listen`}
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setSongsOpen(true);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#FFF4E5] hover:bg-[#FFE6C2] border border-[#FDBA74] text-[#0D2B6B] font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Music className="w-4 h-4 text-[#F59724]" />
                  {isTr ? `Şarkılar (${KIDS_SONGS.length})` : `Songs (${KIDS_SONGS.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setLibraryOpen(true);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Library className="w-4 h-4 text-[#287CF5]" />
                  {isTr ? `Tümü (${MINI_STORIES.length})` : `Library (${MINI_STORIES.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setActiveStory(nextStory);
                  }}
                  className="min-h-[44px] px-5 rounded-xl bg-[#19C6C5] hover:bg-[#14AEAD] text-[#0D2B6B] font-bold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <BookOpen className="w-4 h-4" />
                  {isTr ? 'Hikâyeyi Aç' : 'Read Story'}
                </button>
              </div>
            </section>
          )}
        </div>

        {/* Right Companion Column: Streak, Daily Goal, AI Teachers */}
        <div className="lg:col-span-5 flex flex-col gap-5">
          {/* Streak & Daily Goal Combined Card */}
          <section className="bg-white rounded-3xl border border-[#DCE6F5] p-5 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-12 h-12 rounded-2xl bg-[#FFAB45]/15 flex items-center justify-center shrink-0">
                  <Flame className="w-6 h-6 text-[#F59724]" />
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xl font-bold text-[#0D2B6B] tabular-nums">
                    {t.streakTitle(state.currentStreak)}
                  </p>
                  <p className="text-xs text-[#52678E]">{t.streakSub}</p>
                </div>
              </div>
              <OgoCharacter
                variant="athlete"
                state={state.currentStreak > 0 ? 'happy' : 'encouraging'}
                size="sm"
                interactive
                uiLang={state.profile.uiLang}
                alt={isTr ? 'Sporcu Ogo' : 'Athlete Ogo'}
                className="shrink-0"
              />
            </div>

            <div className="pt-4 border-t border-[#DCE6F5] flex items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span className="text-[#0D2B6B]">{t.dailyGoal}</span>
                  <span className="text-[#287CF5] tabular-nums">
                    {todayStats.xp} / {state.profile.dailyGoalXp} XP
                  </span>
                </div>
                <ShimmerProgressBar percent={dailyPct} />
                <p className="text-xs text-[#52678E] tabular-nums">
                  <AnimatedCounter value={completedCount} /> / {allLessons.length} {isTr ? 'ders tamamlandı' : 'lessons completed'}
                </p>
              </div>
              <ProgressRing value={dailyPct} max={100} size={58} stroke={6} color="#19C6C5" label={`${dailyPct}%`} />
            </div>
          </section>

          {/* AI Teachers Showcase (Ogo, Emma, Alex) */}
          <section className="bg-white rounded-3xl border border-[#DCE6F5] p-5 space-y-4 flex-1">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0D2B6B]">{t.chooseTeacher}</h3>
              <button
                onClick={() => onNavigate('speak')}
                className="text-xs font-semibold text-[#287CF5] hover:underline cursor-pointer whitespace-nowrap"
              >
                {isTr ? 'Konuşma Stüdyosu' : 'Open Studio'}
              </button>
            </div>
            <div className="space-y-3">
              {(['ogo', 'emma', 'alex'] as TeacherId[]).map((id) => {
                const teacher = TEACHERS[id];
                const isPreferred = state.profile.preferredTeacher === id;
                return (
                  <button
                    key={id}
                    onClick={() => onOpenTeacher(id)}
                    className={`group w-full p-3 rounded-2xl border text-left flex items-center gap-3.5 transition-all duration-200 hover:-translate-y-0.5 active:scale-[0.98] cursor-pointer ${
                      isPreferred
                        ? 'border-[#287CF5]/60 bg-[#EAF2FD]/50'
                        : 'border-[#DCE6F5] hover:bg-[#F4F8FD]'
                    }`}
                  >
                    {id === 'ogo' ? (
                      <OgoCharacter
                        state={isPreferred ? 'greeting' : 'idle'}
                        size="xs"
                        uiLang={state.profile.uiLang}
                        alt={teacher.name}
                        className="shrink-0"
                      />
                    ) : (
                      <ResilientImage
                        src={teacher.avatar}
                        alt={teacher.name}
                        className="w-12 h-12 rounded-xl object-cover object-top bg-[#FFFDF7] shrink-0 transition-transform duration-200 group-hover:scale-105"
                        fallbackLabel={teacher.name}
                      />
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <span className="font-display font-bold text-sm text-[#0D2B6B]">{teacher.name}</span>
                        <span className="text-xs text-[#52678E]">· {isTr ? teacher.badgeLabelTr : teacher.badgeLabelEn}</span>
                      </div>
                      <p className="text-xs text-[#52678E] truncate mt-0.5">
                        {isTr ? teacher.roleTr : teacher.roleEn}
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-[#52678E] shrink-0" />
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
      </StaggerItem>
      {activeStory && (
        <MiniStoryModal
          story={activeStory}
          uiLang={state.profile.uiLang}
          completed={state.completedStoryIds.includes(activeStory.id)}
          onComplete={(s) => onCompleteStory?.(s.id, s.xpReward)}
          onClose={() => setActiveStory(null)}
        />
      )}
      {libraryOpen && (
        <StoryLibraryModal
          uiLang={state.profile.uiLang}
          completedStoryIds={state.completedStoryIds}
          onSelectStory={(story) => {
            setLibraryOpen(false);
            setActiveStory(story);
          }}
          onClose={() => setLibraryOpen(false)}
        />
      )}
      {songsOpen && (
        <KidsSongsModal
          uiLang={state.profile.uiLang}
          onClose={() => setSongsOpen(false)}
        />
      )}
    </StaggerGroup>
  );
}
