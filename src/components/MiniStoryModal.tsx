import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Volume2, X, ChevronLeft, ChevronRight, Music, BookOpen, CheckCircle2, Play } from 'lucide-react';
import type { MiniStory } from '../data/miniStories';
import type { UILanguage } from '../types';
import { prefetchEnglish, speakEnglish, stopAllSpeech } from '../lib/speech';
import { playCelebrationSound, playTapSound } from '../lib/soundFx';
import { TEACHERS } from '../data/assets';
import { WordIllustration } from './WordIllustration';
import { CelebrationBurst } from './CelebrationBurst';
import { AmbientParticles, type AmbientTheme, EASE_OUT_EXPO, SPRING_PLAYFUL } from './motion/MotionPrimitives';
import bgMeadow from '../assets/images/story_bg_meadow_1798754069968.webp';
import bgPark from '../assets/images/story_bg_park_1798754069510.webp';
import bgBedroom from '../assets/images/story_bg_bedroom_1798754069526.webp';
import bgMarket from '../assets/images/story_bg_market_1798754069934.webp';
import bgClassroom from '../assets/images/story_bg_classroom_1798754069688.webp';
import bgBeach from '../assets/images/story_bg_beach_1798754070144.webp';

function resolveSceneBackdrop(storyId: string, sceneText: string, words: string[]): string {
  const hay = `${storyId} ${sceneText} ${words.join(' ')}`.toLocaleLowerCase('en-US');
  if (/(moon|star|night|sleep|bed|lamp|teddy|home|house|room|door|cozy)/.test(hay)) {
    return bgBedroom;
  }
  if (/(school|book|pen|pencil|bag|desk|teacher|classroom|letter|count|number)/.test(hay)) {
    return bgClassroom;
  }
  if (/(beach|boat|river|swim|water|fish|ocean|rain|duck|summer|holiday)/.test(hay)) {
    return bgBeach;
  }
  if (/(shop|market|apple|banana|orange|bread|cheese|milk|juice|food|eat|picnic|drink|tea|lemonade|cup|spoon)/.test(hay)) {
    return bgMarket;
  }
  if (/(park|zoo|animal|lion|elephant|giraffe|monkey|bear|tiger|panda|horse|cat|dog|run|jump|clap|bike|bus|train|car)/.test(hay)) {
    return bgPark;
  }
  return bgMeadow;
}

function resolveSceneAmbient(backdrop: string): AmbientTheme {
  if (backdrop === bgBedroom) return 'stars';
  if (backdrop === bgBeach) return 'bubbles';
  if (backdrop === bgMeadow || backdrop === bgPark) return 'petals';
  return 'sparkles';
}

interface MiniStoryModalProps {
  story: MiniStory;
  uiLang: UILanguage;
  completed: boolean;
  onComplete: (story: MiniStory) => void;
  onClose: () => void;
}

export function MiniStoryModal({
  story,
  uiLang,
  completed,
  onComplete,
  onClose,
}: MiniStoryModalProps) {
  const isTr = uiLang === 'tr';
  const [view, setView] = useState<'story' | 'chant'>('story');
  const [sceneIdx, setSceneIdx] = useState(0);
  const [activeChantLine, setActiveChantLine] = useState<number | null>(null);
  const [showTr, setShowTr] = useState(true);
  const [slowMode, setSlowMode] = useState(false);
  const [showBurst, setShowBurst] = useState(false);
  const [bgFailed, setBgFailed] = useState(false);
  const scene = story.scenes[sceneIdx];
  const narrator = TEACHERS[story.narrator];
  const rate = slowMode ? 0.75 : 1;
  const backdropSrc = scene ? resolveSceneBackdrop(story.id, scene.textEn, scene.words) : bgMeadow;

  useEffect(() => {
    return () => {
      stopAllSpeech();
    };
  }, []);

  useEffect(() => {
    setBgFailed(false);
    if (!scene) return;
    prefetchEnglish([scene.textEn, ...scene.words], story.narrator);
  }, [scene, story.narrator]);

  function readScene(index: number) {
    const s = story.scenes[index];
    if (!s) return;
    void speakEnglish(s.textEn, story.narrator, true, rate).catch(() => undefined);
  }

  async function playFullChant() {
    for (let i = 0; i < story.chantLines.length; i += 1) {
      setActiveChantLine(i);
      try {
        await speakEnglish(story.chantLines[i].en, story.narrator, true, rate);
      } catch {
        // continue gracefully
      }
    }
    setActiveChantLine(null);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isTr ? story.titleTr : story.titleEn}
    >
      <CelebrationBurst active={showBurst} onDone={() => setShowBurst(false)} />
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={SPRING_PLAYFUL}
        className="bg-white rounded-3xl border border-[#DCE6F5] w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-xl"
      >
        {/* Top Bar */}
        <div className="p-5 border-b border-[#DCE6F5] flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs text-[#52678E]">
              {narrator.name} · {isTr ? 'Mini Hikâye ve Şarkı' : 'Mini Story & Chant'} · +{story.xpReward} XP
            </p>
            <h2 className="font-display text-xl font-bold text-[#0D2B6B] truncate">
              {isTr ? story.titleTr : story.titleEn}
            </h2>
          </div>
          <button
            type="button"
            onClick={() => {
              stopAllSpeech();
              onClose();
            }}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#52678E] hover:text-[#0D2B6B] cursor-pointer shrink-0"
            aria-label={isTr ? 'Kapat' : 'Close'}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Story / Chant Toggle */}
        <div className="px-5 pt-4 flex items-center justify-between gap-3 flex-wrap">
          <div className="inline-flex p-1 bg-[#F4F8FD] rounded-xl gap-1">
            <button
              type="button"
              onClick={() => setView('story')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                view === 'story' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              {isTr ? 'Hikâye' : 'Story'} ({sceneIdx + 1}/{story.scenes.length})
            </button>
            <button
              type="button"
              onClick={() => setView('chant')}
              className={`min-h-[38px] px-3.5 rounded-lg text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer ${
                view === 'chant' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
              }`}
            >
              <Music className="w-4 h-4" />
              {isTr ? 'Ritmik Şarkı' : 'Chant'}
            </button>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <button
              type="button"
              onClick={() => {
                playTapSound();
                setSlowMode((s) => !s);
              }}
              className={`min-h-[34px] px-3 rounded-lg border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                slowMode
                  ? 'bg-[#E6F9F9] border-[#19C6C5] text-[#0D2B6B]'
                  : 'bg-[#F4F8FD] border-[#DCE6F5] text-[#52678E]'
              }`}
            >
              {slowMode ? (isTr ? '0.75× Yavaş Açık' : '0.75× Slow On') : (isTr ? '0.75× Yavaş' : '0.75× Slow')}
            </button>
            <label className="text-xs font-medium text-[#52678E] inline-flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={showTr}
                onChange={(e) => setShowTr(e.target.checked)}
                className="accent-[#287CF5] w-4 h-4"
              />
              {isTr ? 'Türkçe alt yazı' : 'Turkish subtitle'}
            </label>
          </div>
        </div>

        {view === 'story' ? (
          <div className="p-5 space-y-5">
            {/* Illustrated Storybook Scene with Living Ken Burns Watercolor Backdrop */}
            <AnimatePresence mode="wait">
            <motion.div
              key={`${story.id}-scene-${sceneIdx}`}
              initial={{ opacity: 0, x: 24, scale: 0.985 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, x: -24, scale: 0.985 }}
              transition={{ duration: 0.34, ease: EASE_OUT_EXPO }}
              className="relative overflow-hidden rounded-3xl p-6 sm:p-8 border border-[#DCE6F5] space-y-5 text-center min-h-[300px] flex flex-col items-center justify-center"
              style={{ backgroundColor: scene.bgTone }}
            >
              {!bgFailed && (
                <>
                  <img
                    src={backdropSrc}
                    alt=""
                    aria-hidden="true"
                    referrerPolicy="no-referrer"
                    onError={() => setBgFailed(true)}
                    className="story-ken-burns absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
                  />
                  {/* Measured soft veil for crystal-clear foreground card & text contrast */}
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-b from-white/30 via-white/52 to-white/80 pointer-events-none"
                  />
                </>
              )}

              <AmbientParticles theme={resolveSceneAmbient(backdropSrc)} />

              {bgFailed && (
                <svg
                  viewBox="0 0 640 220"
                  preserveAspectRatio="xMidYMax slice"
                  className="absolute inset-0 w-full h-full pointer-events-none opacity-65"
                  aria-hidden="true"
                >
                  <g fill="#FFFFFF" fillOpacity="0.7">
                    <ellipse cx="96" cy="48" rx="34" ry="16" />
                    <ellipse cx="122" cy="42" rx="26" ry="15" />
                    <ellipse cx="520" cy="54" rx="40" ry="16" />
                  </g>
                  <path
                    d="M0 176 Q160 128 320 166 T640 156 L640 220 L0 220 Z"
                    fill="#19C6C5"
                    fillOpacity="0.14"
                  />
                </svg>
              )}

              <div className="relative z-10 flex flex-wrap items-center justify-center gap-4">
                {scene.words.map((word, wIdx) => (
                  <motion.button
                    key={word}
                    type="button"
                    initial={{ opacity: 0, y: 18, scale: 0.8 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ ...SPRING_PLAYFUL, delay: 0.08 + wIdx * 0.07 }}
                    whileHover={{ y: -6, scale: 1.07, rotate: wIdx % 2 === 0 ? -2 : 2 }}
                    whileTap={{ scale: 0.9, rotate: 0 }}
                    onClick={() => {
                      playTapSound();
                      void speakEnglish(word, story.narrator, true, rate).catch(() => undefined);
                    }}
                    className="group bg-white/95 hover:bg-white rounded-2xl p-3 border border-[#DCE6F5] shadow-sm flex flex-col items-center gap-1.5 cursor-pointer"
                  >
                    <WordIllustration word={word} size="small" className="w-20 h-20" context={story.id} />
                    <span className="font-display font-bold text-xs text-[#0D2B6B] inline-flex items-center gap-1">
                      <Volume2 className="w-3 h-3 text-[#287CF5]" />
                      {word}
                    </span>
                  </motion.button>
                ))}
              </div>

              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.32, delay: 0.16, ease: EASE_OUT_EXPO }}
                className="relative z-10 space-y-1.5 max-w-lg mx-auto"
              >
                <p className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B] leading-snug">
                  {scene.textEn}
                </p>
                {showTr && (
                  <p className="text-sm text-[#52678E]">{scene.textTr}</p>
                )}
              </motion.div>

              <motion.button
                type="button"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.94 }}
                transition={SPRING_PLAYFUL}
                onClick={() => readScene(sceneIdx)}
                className="relative overflow-hidden z-10 min-h-[44px] px-5 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <span aria-hidden="true" className="cta-sheen-sweep absolute inset-0 pointer-events-none" />
                <Volume2 className="relative z-10 w-4 h-4" />
                <span className="relative z-10">{isTr ? 'Sahneyi Dinle' : 'Read Scene'}</span>
              </motion.button>
            </motion.div>
            </AnimatePresence>

            {/* Scene Navigation */}
            <div className="flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={sceneIdx === 0}
                onClick={() => setSceneIdx((i) => Math.max(0, i - 1))}
                className="min-h-[44px] px-4 rounded-xl border border-[#DCE6F5] text-sm font-semibold text-[#0D2B6B] disabled:opacity-40 inline-flex items-center gap-1 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                {isTr ? 'Önceki' : 'Back'}
              </button>

              {sceneIdx < story.scenes.length - 1 ? (
                <button
                  type="button"
                  onClick={() => setSceneIdx((i) => i + 1)}
                  className="min-h-[44px] px-5 rounded-xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-bold text-sm inline-flex items-center gap-1 cursor-pointer"
                >
                  {isTr ? 'Sonraki Sahne' : 'Next Scene'}
                  <ChevronRight className="w-4 h-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setView('chant')}
                  className="min-h-[44px] px-5 rounded-xl bg-[#19C6C5] text-[#0D2B6B] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Music className="w-4 h-4" />
                  {isTr ? 'Şarkıya Geç' : 'Go to Chant'}
                </button>
              )}
            </div>
          </div>
        ) : (
          <div className="p-5 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-bold text-[#0D2B6B]">
                  {isTr ? story.chantTitleTr : story.chantTitleEn}
                </h3>
                <p className="text-xs text-[#52678E]">
                  {isTr ? 'Satırlara dokunup ritimle birlikte tekrar et!' : 'Tap any line and chant along!'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => void playFullChant()}
                className="min-h-[42px] px-4 rounded-xl bg-[#287CF5] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                {isTr ? 'Hepsini Dinle' : 'Play All'}
              </button>
            </div>

            <div className="space-y-2.5">
              {story.chantLines.map((line, i) => {
                const isActive = activeChantLine === i;
                return (
                  <motion.button
                    key={line.en}
                    type="button"
                    animate={isActive ? { scale: 1.02, x: 4 } : { scale: 1, x: 0 }}
                    whileTap={{ scale: 0.98 }}
                    transition={SPRING_PLAYFUL}
                    onClick={() => {
                      setActiveChantLine(i);
                      void speakEnglish(line.en, story.narrator, true, rate)
                        .finally(() => setActiveChantLine(null))
                        .catch(() => undefined);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      isActive ? 'bg-[#EAF2FD] border-[#287CF5] shadow-sm' : 'bg-[#F4F8FD] border-[#DCE6F5] hover:bg-[#EAF2FD]/60'
                    }`}
                  >
                    <div>
                      <p className="font-display font-bold text-base text-[#0D2B6B]">{line.en}</p>
                      {showTr && <p className="text-xs text-[#52678E] mt-0.5">{line.tr}</p>}
                    </div>
                    {isActive ? (
                      <div className="flex items-end gap-0.5 h-5 shrink-0" aria-hidden="true">
                        {[0, 1, 2].map((bar) => (
                          <span
                            key={bar}
                            className="w-1 h-4 rounded-full bg-[#287CF5] animate-wave-bar"
                            style={{ animationDelay: `${bar * 0.14}s` }}
                          />
                        ))}
                      </div>
                    ) : (
                      <Volume2 className="w-4 h-4 text-[#287CF5] shrink-0" />
                    )}
                  </motion.button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                playCelebrationSound();
                setShowBurst(true);
                onComplete(story);
                window.setTimeout(() => onClose(), 850);
              }}
              className="w-full min-h-[48px] rounded-2xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <CheckCircle2 className="w-5 h-5" />
              {completed
                ? isTr
                  ? 'Harika, Tekrar Tamamlandı!'
                  : 'Awesome, Finished Again!'
                : isTr
                  ? `Hikâye ve Şarkıyı Tamamla (+${story.xpReward} XP)`
                  : `Complete Story & Chant (+${story.xpReward} XP)`}
            </button>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
