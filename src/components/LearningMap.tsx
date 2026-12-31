import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CheckCircle2,
  Lock,
  Play,
  BookOpen,
  Clock,
  X,
  Flag,
  Music,
  Printer,
} from 'lucide-react';
import type { CEFRLevel, CurriculumUnit, LearnerState } from '../types';
import { BRAND_ASSETS, CEFR_LEVELS } from '../data/assets';
import { CURRICULUM_UNITS, VOCAB_MAP } from '../data/curriculum';
import { findMiniStoriesForUnit, type MiniStory } from '../data/miniStories';
import { ResilientImage } from './Brand';
import { OgoCharacter } from './OgoCharacter';
import { MiniStoryModal } from './MiniStoryModal';
import { UnitActivityPackModal } from './UnitActivityPackModal';
import { EASE_OUT_EXPO, ShimmerProgressBar, SPRING_PLAYFUL } from './motion/MotionPrimitives';

interface LearningMapProps {
  state: LearnerState;
  onStartLesson: (lessonId: string) => void;
  onCompleteStory?: (storyId: string, xpReward: number) => void;
  onMarkUnitOffline?: (unitId: string) => void;
}

export function LearningMap({ state, onStartLesson, onCompleteStory, onMarkUnitOffline }: LearningMapProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [activeStory, setActiveStory] = useState<MiniStory | null>(null);
  const [activityPackUnit, setActivityPackUnit] = useState<CurriculumUnit | null>(null);
  // ÖğrenGo Kids always starts at the Pre-A1 foundation, regardless of a
  // previously saved placement level. Learners can still explore other levels
  // manually after the map has opened.
  const initialLevel: CEFRLevel = 'Pre-A1';
  const [selectedCefr, setSelectedCefr] = useState<CEFRLevel>(initialLevel);
  const [activeUnit, setActiveUnit] = useState<CurriculumUnit | null>(() => {
    const firstIncomplete = CURRICULUM_UNITS.find(
      (u) =>
        u.cefr === initialLevel &&
        u.lessons.some((l) => state.lessonProgress[l.id]?.status !== 'completed')
    );
    return firstIncomplete || CURRICULUM_UNITS.find((u) => u.cefr === initialLevel) || null;
  });

  // The learner profile is hydrated asynchronously after the map can mount.
  // Reconcile the visible level and active unit when the authoritative profile arrives.
  useEffect(() => {
    setSelectedCefr(initialLevel);
    const firstIncomplete = CURRICULUM_UNITS.find(
      (unit) =>
        unit.cefr === initialLevel &&
        unit.lessons.some((lesson) => state.lessonProgress[lesson.id]?.status !== 'completed')
    );
    setActiveUnit(
      firstIncomplete || CURRICULUM_UNITS.find((unit) => unit.cefr === initialLevel) || null
    );
  }, [initialLevel, state.lessonProgress]);

  const unitsForLevel = CURRICULUM_UNITS.filter((u) => u.cefr === selectedCefr);
  const completedLessons = unitsForLevel.flatMap((u) =>
    u.lessons.filter((l) => state.lessonProgress[l.id]?.status === 'completed')
  );
  const totalLessons = unitsForLevel.flatMap((u) => u.lessons).length;
  const pct = totalLessons > 0 ? Math.round((completedLessons.length / totalLessons) * 100) : 0;

  const currentRecommendedUnit =
    unitsForLevel.find((u) =>
      u.lessons.some((l) => state.lessonProgress[l.id]?.status !== 'completed')
    ) || unitsForLevel[0];
  const currentLesson =
    currentRecommendedUnit?.lessons.find(
      (l) => state.lessonProgress[l.id]?.status !== 'completed'
    ) || currentRecommendedUnit?.lessons[0];

  // Curved S-path horizontal positions (percentage offsets) matching reference stepping path.
  const xPattern = [50, 26, 52, 74, 48, 25, 50, 75, 52, 26, 50, 72];

  return (
    <div className="space-y-6">
      {/* Header + CEFR Level Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <OgoCharacter
            variant={pct === 100 ? 'default' : 'explorer'}
            state={pct === 100 ? 'levelUp' : 'greeting'}
            size="sm"
            interactive
            uiLang={state.profile.uiLang}
            alt={isTr ? 'Kaşif Ogo' : 'Explorer Ogo'}
            className="shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B6B]">
              {isTr ? 'Öğrenme Haritası' : 'Learning Map'}
            </h1>
            <p className="text-sm text-[#52678E] mt-1">
              {isTr
                ? '5–7 yaş için Pre-A1 Kids müfredatı ve seviyeye uygun İngilizce öğrenme yolu.'
                : 'Pre-A1 Kids curriculum and an age-appropriate English learning path for ages 5–7.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1 overflow-x-auto pb-1">
          {CEFR_LEVELS.map((lvl) => {
            const active = selectedCefr === lvl.code;
            return (
              <button
                key={lvl.code}
                onClick={() => {
                  setSelectedCefr(lvl.code);
                  const nextFirst = CURRICULUM_UNITS.find(
                    (u) => u.cefr === lvl.code && u.lessons.some((lesson) => state.lessonProgress[lesson.id]?.status !== 'completed')
                  ) || CURRICULUM_UNITS.find((u) => u.cefr === lvl.code) || null;
                  setActiveUnit(nextFirst);
                }}
                className={`min-h-[38px] px-3.5 rounded-xl text-xs font-bold whitespace-nowrap transition-colors cursor-pointer shrink-0 ${
                  active
                    ? 'bg-[#0D2B6B] text-white'
                    : 'bg-white border border-[#DCE6F5] text-[#52678E] hover:text-[#0D2B6B]'
                }`}
              >
                {lvl.code}
              </button>
            );
          })}
        </div>
      </div>

      {unitsForLevel.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#DCE6F5] p-8 text-center space-y-3 max-w-2xl mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-[#EAF2FD] mx-auto flex items-center justify-center text-[#287CF5]">
            <Lock className="w-7 h-7" />
          </div>
          <h3 className="font-display text-xl font-bold text-[#0D2B6B]">
            {selectedCefr} {isTr ? 'Müfredat Mimarisi Planlandı' : 'Curriculum Architecture Ready'}
          </h3>
          <p className="text-sm text-[#52678E] leading-relaxed">
            {isTr
              ? 'ÖğrenGo ürün standardı gereği tamamlanmamış B1–C2 içerikleri hazır gibi gösterilmez. Veritabanı ve ünite şeması hazırdır; ilk yayın odağı Pre-A1, A1 ve A2 İngilizcedir.'
              : 'In line with ÖğrenGo quality standards, unfinished B1–C2 modules are not presented as completed lessons. The database and unit schema are ready while launch content focuses on Pre-A1, A1, and A2 English.'}
          </p>
          <button
            onClick={() => {
              setSelectedCefr('A1');
              setActiveUnit(CURRICULUM_UNITS.find((u) => u.cefr === 'A1') || null);
            }}
            className="min-h-[44px] px-5 rounded-xl bg-[#287CF5] text-white font-semibold text-sm cursor-pointer mt-2"
          >
            {isTr ? 'A1 Ünitelerine Dön' : 'Return to A1 Units'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Scenic Winding Path Map Canvas (faithful to Reference Phone #3) */}
          <div className="lg:col-span-7 relative rounded-3xl overflow-hidden border border-[#DCE6F5] shadow-sm bg-[#EAF2FD]">
            {/* Full backdrop illustration softened behind stepping nodes */}
            <ResilientImage
              src={BRAND_ASSETS.mapBanner}
              alt="Scenic winding learning journey path"
              className="absolute inset-0 w-full h-full object-cover object-top"
              fallbackLabel="Learning Map"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-[#0D2B6B]/45 via-white/25 to-[#0D2B6B]/65 pointer-events-none" />

            {/* Top Map Header inside scenic frame */}
            <div className="relative z-10 px-5 pt-5 pb-3 flex items-center justify-between gap-3 text-white">
              <div>
                <p className="text-xs font-semibold text-white/90">
                  {selectedCefr} · {isTr ? CEFR_LEVELS.find((l) => l.code === selectedCefr)?.titleTr : CEFR_LEVELS.find((l) => l.code === selectedCefr)?.titleEn}
                </p>
                <h2 className="font-display text-xl font-bold leading-snug drop-shadow-sm">
                  {isTr
                    ? CEFR_LEVELS.find((l) => l.code === selectedCefr)?.descTr
                    : CEFR_LEVELS.find((l) => l.code === selectedCefr)?.descEn}
                </h2>
              </div>
              <div className="text-right shrink-0 tabular-nums">
                <span className="font-display text-2xl font-extrabold drop-shadow-sm">{pct}%</span>
                <p className="text-[11px] text-white/85">{completedLessons.length}/{totalLessons}</p>
              </div>
            </div>

            {/* Winding Stepping-Stone Nodes */}
            <div className="relative z-10 px-4 sm:px-6 pt-4 pb-6">
              {/* SVG Dashed Trail Connecting Nodes */}
              <div className="relative" style={{ minHeight: `${Math.max(260, unitsForLevel.length * 108)}px` }}>
                <svg
                  className="absolute inset-0 w-full h-full pointer-events-none"
                  viewBox={`0 0 100 ${Math.max(260, unitsForLevel.length * 108)}`}
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d={unitsForLevel
                      .map((_, i) => {
                        const x = xPattern[i % xPattern.length];
                        const y = i * 108 + 46;
                        if (i === 0) return `M ${x} ${y}`;
                        const px = xPattern[(i - 1) % xPattern.length];
                        const py = (i - 1) * 108 + 46;
                        const cy = (py + y) / 2;
                        return `C ${px} ${cy}, ${x} ${cy}, ${x} ${y}`;
                      })
                      .join(' ')}
                    fill="none"
                    stroke="rgba(255,255,255,0.92)"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeDasharray="4 4"
                    className="map-path-flow"
                  />
                </svg>

                {unitsForLevel.map((unit, i) => {
                  const unitDoneCount = unit.lessons.filter(
                    (l) => state.lessonProgress[l.id]?.status === 'completed'
                  ).length;
                  const isUnitComplete = unit.lessons.length > 0 && unitDoneCount === unit.lessons.length;
                  const isRecommended = currentRecommendedUnit?.id === unit.id && !isUnitComplete;
                  const isSelected = activeUnit?.id === unit.id;
                  const x = xPattern[i % xPattern.length];
                  const topPx = i * 108 + 14;

                  return (
                    <motion.button
                      key={`${selectedCefr}-${unit.id}`}
                      initial={{ opacity: 0, scale: 0.72, y: 12 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      transition={{ duration: 0.34, delay: Math.min(i * 0.04, 0.36), ease: EASE_OUT_EXPO }}
                      whileHover={{ scale: 1.07, y: -3 }}
                      whileTap={{ scale: 0.93 }}
                      onClick={() => setActiveUnit(unit)}
                      style={{ left: `${x}%`, top: `${topPx}px` }}
                      className="absolute -translate-x-1/2 flex flex-col items-center gap-1.5 group cursor-pointer focus-visible:outline-none"
                    >
                      {isRecommended && (
                        <div className="pointer-events-none -mb-3 -mt-7 z-20 drop-shadow-sm">
                          <OgoCharacter
                            variant={state.ogoShop.equippedOutfit === 'default' ? 'explorer' : state.ogoShop.equippedOutfit}
                            accessory={state.ogoShop.equippedAccessory}
                            state="greeting"
                            size="xs"
                            uiLang={state.profile.uiLang}
                            alt={isTr ? 'Kaşif Ogo' : 'Explorer Ogo'}
                          />
                        </div>
                      )}
                      <div className="relative">
                        {isRecommended && (
                          <span
                            aria-hidden="true"
                            className="pointer-events-none absolute -inset-1 rounded-full border-2 border-[#FFAB45] map-beacon-ring"
                          />
                        )}
                        <div
                          className={`relative z-10 w-16 h-16 rounded-full flex items-center justify-center font-display font-extrabold text-lg shadow-md border-4 ${
                            isUnitComplete
                              ? 'bg-[#19C6C5] text-white border-white'
                              : isRecommended
                                ? 'bg-[#287CF5] text-white border-[#FFAB45] ring-4 ring-[#FFAB45]/35'
                                : isSelected
                                  ? 'bg-[#0D2B6B] text-white border-white ring-4 ring-[#287CF5]/40'
                                  : unit.status === 'preview'
                                    ? 'bg-[#FFAB45] text-[#0D2B6B] border-white'
                                    : 'bg-white text-[#0D2B6B] border-[#DCE6F5]'
                          }`}
                        >
                          {isUnitComplete ? (
                            <CheckCircle2 className="w-7 h-7" />
                          ) : isRecommended ? (
                            <Play className="w-6 h-6 fill-current ml-0.5" />
                          ) : i === unitsForLevel.length - 1 ? (
                            <Flag className="w-5 h-5" />
                          ) : (
                            <span className="tabular-nums">{unit.unitNumber}</span>
                          )}
                        </div>
                      </div>

                      <div className="bg-white/95 backdrop-blur-sm border border-[#DCE6F5] px-2.5 py-1 rounded-xl shadow-sm text-center max-w-[148px]">
                        <p className="font-display font-bold text-[11px] text-[#0D2B6B] truncate leading-tight">
                          {unit.unitNumber}. {isTr ? unit.titleTr : unit.titleEn}
                        </p>
                        <p className="text-[10px] font-semibold text-[#52678E] tabular-nums">
                          {unitDoneCount}/{unit.lessons.length}
                          {unit.status === 'preview' ? (isTr ? ' · Önizleme' : ' · Preview') : ''}
                        </p>
                      </div>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            {/* Bottom Floating Progress Bar Card matching Reference Phone #3 */}
            {currentRecommendedUnit && currentLesson && (
              <div className="relative z-10 mx-4 mb-4 p-4 rounded-2xl bg-white/95 backdrop-blur-md border border-[#DCE6F5] shadow-md flex items-center justify-between gap-3">
                <div className="min-w-0 flex-1 space-y-1.5">
                  <p className="font-display font-bold text-sm text-[#0D2B6B] truncate">
                    {isTr
                      ? `Ünite ${currentRecommendedUnit.unitNumber}: ${currentRecommendedUnit.titleTr}`
                      : `Unit ${currentRecommendedUnit.unitNumber}: ${currentRecommendedUnit.titleEn}`}
                  </p>
                  <div className="flex items-center gap-2.5">
                    <div className="flex-1">
                      <ShimmerProgressBar percent={pct} heightClass="h-2.5" />
                    </div>
                    <span className="text-[11px] font-bold text-[#287CF5] tabular-nums shrink-0">
                      {pct}%
                    </span>
                  </div>
                </div>
                <button
                  onClick={() => onStartLesson(currentLesson.id)}
                  className="min-h-[44px] px-4 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {isTr ? 'Devam Et' : 'Resume'}
                </button>
              </div>
            )}
          </div>

          {/* Right Unit Details Panel (Desktop sticky, mobile below map) */}
          <div className="lg:col-span-5 lg:sticky lg:top-6">
            <AnimatePresence mode="wait">
            {activeUnit ? (
              <motion.div
                key={activeUnit.id}
                initial={{ opacity: 0, y: 14, scale: 0.985 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -8, scale: 0.985 }}
                transition={SPRING_PLAYFUL}
              >
              <UnitDetailCard
                unit={activeUnit}
                state={state}
                isTr={isTr}
                onClose={() => setActiveUnit(null)}
                onStartLesson={onStartLesson}
                onOpenStory={(story) => setActiveStory(story)}
                onOpenActivityPack={(unit) => setActivityPackUnit(unit)}
              />
              </motion.div>
            ) : (
              <motion.div
                key="empty-unit"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-3"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#EAF2FD] flex items-center justify-center text-[#287CF5]">
                  <BookOpen className="w-6 h-6" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#0D2B6B]">
                  {isTr ? 'Bir ünite düğümüne dokun' : 'Tap any unit node'}
                </h3>
                <p className="text-sm text-[#52678E] leading-relaxed">
                  {isTr
                    ? 'Dil bilgisi özeti, hedef kelimeler ve etkileşimli dersleri görmek için kıvrımlı yol üzerindeki herhangi bir üniteye tıkla.'
                    : 'Select any stepping-stone unit on the winding path to inspect its grammar topic, core vocabulary, and interactive lessons.'}
                </p>
              </motion.div>
            )}
            </AnimatePresence>
          </div>
        </div>
      )}
      {activeStory && (
        <MiniStoryModal
          story={activeStory}
          uiLang={state.profile.uiLang}
          completed={state.completedStoryIds.includes(activeStory.id)}
          onComplete={(s) => onCompleteStory?.(s.id, s.xpReward)}
          onClose={() => setActiveStory(null)}
        />
      )}
      {activityPackUnit && (
        <UnitActivityPackModal
          unit={activityPackUnit}
          state={state}
          onMarkOffline={(uid) => onMarkUnitOffline?.(uid)}
          onClose={() => setActivityPackUnit(null)}
        />
      )}
    </div>
  );
}

function UnitDetailCard({
  unit,
  state,
  isTr,
  onClose,
  onStartLesson,
  onOpenStory,
  onOpenActivityPack,
}: {
  unit: CurriculumUnit;
  state: LearnerState;
  isTr: boolean;
  onClose: () => void;
  onStartLesson: (lessonId: string) => void;
  onOpenStory: (story: MiniStory) => void;
  onOpenActivityPack: (unit: CurriculumUnit) => void;
}) {
  const words = unit.vocabIds.map((id) => VOCAB_MAP[id]).filter(Boolean);
  const unitStories = findMiniStoriesForUnit(unit.id);
  const isOfflineSaved = state.offlineUnitIds.includes(unit.id);

  return (
    <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5 shadow-sm">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          {(() => {
            const doneCount = unit.lessons.filter(
              (l) => state.lessonProgress[l.id]?.status === 'completed'
            ).length;
            const unitComplete = unit.lessons.length > 0 && doneCount === unit.lessons.length;
            return (
              <OgoCharacter
                variant={unitComplete ? 'default' : 'explorer'}
                state={unitComplete ? 'levelUp' : 'idle'}
                size="xs"
                interactive
                uiLang={state.profile.uiLang}
                alt="Ogo"
                className="shrink-0"
              />
            );
          })()}
          <div className="min-w-0">
            <p className="text-xs font-semibold text-[#287CF5]">
              {unit.cefr} · {isTr ? `Ünite ${unit.unitNumber}` : `Unit ${unit.unitNumber}`}
            </p>
            <h3 className="font-display text-xl font-bold text-[#0D2B6B] mt-0.5 truncate">
              {isTr ? unit.titleTr : unit.titleEn}
            </h3>
          </div>
        </div>
        <button
          onClick={onClose}
          className="min-w-[36px] min-h-[36px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
          aria-label="Close unit details"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-sm text-[#52678E] leading-relaxed">
        {isTr ? unit.objectiveTr : unit.objectiveEn}
      </p>

      {/* Grammar Topic */}
      <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-2">
        <p className="text-xs font-bold text-[#0D2B6B]">
          {isTr ? 'Dil Bilgisi:' : 'Grammar:'} {isTr ? unit.grammar.titleTr : unit.grammar.titleEn}
        </p>
        <p className="text-xs text-[#52678E] leading-relaxed">
          {isTr ? unit.grammar.summaryTr : unit.grammar.summaryEn}
        </p>
        <div className="space-y-1 pt-1">
          {unit.grammar.examples.map((ex) => (
            <div key={ex.en} className="text-xs">
              <span className="font-semibold text-[#0D2B6B]">{ex.en}</span>
              <span className="text-[#52678E]"> — {ex.tr}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Vocabulary preview */}
      {words.length > 0 && (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#0D2B6B]">
            {isTr ? 'Temel Kelimeler' : 'Key Vocabulary'}
          </p>
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-[#52678E]">
            {words.map((w) => (
              <span key={w.id}>
                <strong className="text-[#0D2B6B]">{w.term}</strong> ({w.translationTr})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Lessons list */}
      <div className="space-y-2.5 pt-2 border-t border-[#DCE6F5]">
        {unit.lessons.map((lesson) => {
          const prog = state.lessonProgress[lesson.id];
          const done = prog?.status === 'completed';
          return (
            <div
              key={lesson.id}
              className="p-3.5 rounded-2xl border border-[#DCE6F5] flex items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <div className="flex items-center gap-1.5 text-sm font-display font-semibold text-[#0D2B6B]">
                  {done && <CheckCircle2 className="w-4 h-4 text-[#19C6C5] shrink-0" />}
                  <span className="truncate">{isTr ? lesson.titleTr : lesson.titleEn}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-[#52678E] mt-0.5 tabular-nums">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{lesson.estimatedMinutes} min</span>
                  <span aria-hidden="true">·</span>
                  <span>+{lesson.xpReward} XP</span>
                  <span aria-hidden="true">·</span>
                  <span>{lesson.exercises.length} {isTr ? 'soru' : 'steps'}</span>
                </div>
              </div>
              <button
                onClick={() => onStartLesson(lesson.id)}
                className="min-h-[42px] px-4 rounded-xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-bold text-xs inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {done ? (isTr ? 'Tekrar' : 'Retry') : (isTr ? 'Başla' : 'Start')}
              </button>
            </div>
          );
        })}
      </div>

      {/* Mini Story & Off-Screen Activity Pack Actions */}
      <div className="pt-3 border-t border-[#DCE6F5] flex flex-col gap-2">
        {unitStories.map((story) => {
          const done = state.completedStoryIds.includes(story.id);
          return (
            <button
              key={story.id}
              type="button"
              onClick={() => onOpenStory(story)}
              className="w-full min-h-[44px] px-4 rounded-xl bg-[#E6F9F9] hover:bg-[#CCF2F2] border border-[#19C6C5]/40 text-[#0D2B6B] font-bold text-xs flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 truncate">
                <Music className="w-4 h-4 text-[#0D9488] shrink-0" />
                <span className="truncate">
                  {isTr ? `Mini Hikâye: ${story.titleTr}` : `Story: ${story.titleEn}`}
                </span>
              </span>
              <span className="text-[11px] font-semibold text-[#0D9488] shrink-0">
                {done ? (isTr ? 'Okundu' : 'Done') : `+${story.xpReward} XP`}
              </span>
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => onOpenActivityPack(unit)}
          className="w-full min-h-[42px] px-4 rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] font-semibold text-xs flex items-center justify-between gap-2 cursor-pointer"
        >
          <span className="inline-flex items-center gap-2">
            <Printer className="w-4 h-4 text-[#287CF5] shrink-0" />
            {isTr ? 'Aktivite Kâğıdı & Çevrimdışı Paket' : 'Printable Sheet & Offline Pack'}
          </span>
          {isOfflineSaved && (
            <span className="text-[11px] font-semibold text-[#15803D]">
              {isTr ? 'Çevrimdışı' : 'Offline'}
            </span>
          )}
        </button>
      </div>
    </div>
  );
}
