import { useState, useEffect } from 'react';
import { Volume2, X, ChevronLeft, ChevronRight, Music, BookOpen, CheckCircle2, Play } from 'lucide-react';
import type { MiniStory } from '../data/miniStories';
import type { UILanguage } from '../types';
import { prefetchEnglish, speakEnglish, stopAllSpeech } from '../lib/speech';
import { playCelebrationSound, playTapSound } from '../lib/soundFx';
import { TEACHERS } from '../data/assets';
import { WordIllustration } from './WordIllustration';
import { CelebrationBurst } from './CelebrationBurst';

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
  const scene = story.scenes[sceneIdx];
  const narrator = TEACHERS[story.narrator];
  const rate = slowMode ? 0.75 : 1;

  useEffect(() => {
    return () => {
      stopAllSpeech();
    };
  }, []);

  useEffect(() => {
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
    <div
      className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isTr ? story.titleTr : story.titleEn}
    >
      <CelebrationBurst active={showBurst} onDone={() => setShowBurst(false)} />
      <div className="bg-white rounded-3xl border border-[#DCE6F5] w-full max-w-2xl max-h-[92vh] overflow-y-auto shadow-xl">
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
            {/* Illustrated Scene */}
            <div
              className="rounded-3xl p-6 border border-[#DCE6F5] space-y-5 text-center"
              style={{ backgroundColor: scene.bgTone }}
            >
              <div className="flex flex-wrap items-center justify-center gap-4">
                {scene.words.map((word) => (
                  <button
                    key={word}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      void speakEnglish(word, story.narrator, true, rate).catch(() => undefined);
                    }}
                    className="group bg-white/95 hover:bg-white rounded-2xl p-3 border border-[#DCE6F5] flex flex-col items-center gap-1.5 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5"
                  >
                    <WordIllustration word={word} size="small" className="w-20 h-20" context={story.id} />
                    <span className="font-display font-bold text-xs text-[#0D2B6B] inline-flex items-center gap-1">
                      <Volume2 className="w-3 h-3 text-[#287CF5]" />
                      {word}
                    </span>
                  </button>
                ))}
              </div>

              <div className="space-y-1.5 max-w-lg mx-auto">
                <p className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B] leading-snug">
                  {scene.textEn}
                </p>
                {showTr && (
                  <p className="text-sm text-[#52678E]">{scene.textTr}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => readScene(sceneIdx)}
                className="min-h-[44px] px-5 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                {isTr ? 'Sahneyi Dinle' : 'Read Scene'}
              </button>
            </div>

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
                  <button
                    key={line.en}
                    type="button"
                    onClick={() => {
                      setActiveChantLine(i);
                      void speakEnglish(line.en, story.narrator, true, rate)
                        .finally(() => setActiveChantLine(null))
                        .catch(() => undefined);
                    }}
                    className={`w-full text-left p-4 rounded-2xl border transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                      isActive ? 'bg-[#EAF2FD] border-[#287CF5]' : 'bg-[#F4F8FD] border-[#DCE6F5] hover:bg-[#EAF2FD]/60'
                    }`}
                  >
                    <div>
                      <p className="font-display font-bold text-base text-[#0D2B6B]">{line.en}</p>
                      {showTr && <p className="text-xs text-[#52678E] mt-0.5">{line.tr}</p>}
                    </div>
                    <Volume2 className="w-4 h-4 text-[#287CF5] shrink-0" />
                  </button>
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
      </div>
    </div>
  );
}
