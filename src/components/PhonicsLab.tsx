import { useEffect, useMemo, useState } from 'react';
import { Volume2, Headphones, CheckCircle2, RotateCcw } from 'lucide-react';
import type { TeacherId, UILanguage } from '../types';
import { PRE_A1_WORD_LEXICON, type PreA1PhonicsSound } from '../data/preA1Lexicon';
import { prefetchEnglish, speakEnglish } from '../lib/speech';
import { playCelebrationSound, playCorrectSound, playRetrySound, playTapSound } from '../lib/soundFx';
import { WordIllustration } from './WordIllustration';
import { CelebrationBurst } from './CelebrationBurst';

interface PhonicsLabProps {
  uiLang: UILanguage;
  teacherId: TeacherId;
}

interface SoundBucket {
  key: string;
  label: string;
  ipa: string;
  cueEn: string;
  cueTr: string;
  trickyForTr: boolean;
  words: Array<{ term: string; tr: string; phonetic?: string; exampleEn: string; soundLabel: string }>;
}

const PRIORITY_SOUND_ORDER = ['SH', 'TH', 'CH', 'W', 'F', 'K', 'J', 'S', 'B', 'P', 'T', 'D', 'G', 'H', 'M', 'R'];
const TRICKY_FOR_TR_KEYS = new Set(['SH', 'TH', 'CH', 'W']);

function highlightInitialSound(word: string, soundKey: string) {
  const lower = word.toLowerCase();
  if (soundKey === 'SH' && lower.startsWith('sh')) {
    return { lead: word.slice(0, 2), rest: word.slice(2) };
  }
  if (soundKey === 'TH' && lower.startsWith('th')) {
    return { lead: word.slice(0, 2), rest: word.slice(2) };
  }
  if (soundKey === 'CH' && lower.startsWith('ch')) {
    return { lead: word.slice(0, 2), rest: word.slice(2) };
  }
  if (soundKey === 'F' && lower.startsWith('ph')) {
    return { lead: word.slice(0, 2), rest: word.slice(2) };
  }
  return { lead: word.slice(0, 1), rest: word.slice(1) };
}

export function PhonicsLab({ uiLang, teacherId }: PhonicsLabProps) {
  const isTr = uiLang === 'tr';
  const [slowMode, setSlowMode] = useState(false);
  const [quizActive, setQuizActive] = useState(false);
  const [quizIdx, setQuizIdx] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [selectedChoice, setSelectedChoice] = useState<string | null>(null);
  const [showBurst, setShowBurst] = useState(false);
  const [quizDone, setQuizDone] = useState(false);

  const buckets = useMemo<SoundBucket[]>(() => {
    const map = new Map<string, SoundBucket>();
    for (const [term, meta] of Object.entries(PRE_A1_WORD_LEXICON)) {
      if (term.includes(' ') || meta.isBonus) continue;
      const snd: PreA1PhonicsSound = meta.initialSound;
      if (!PRIORITY_SOUND_ORDER.includes(snd.key)) continue;
      const existing = map.get(snd.key);
      if (existing) {
        existing.words.push({
          term,
          tr: meta.tr,
          phonetic: meta.phonetic,
          exampleEn: meta.exampleEn,
          soundLabel: snd.label,
        });
      } else {
        map.set(snd.key, {
          key: snd.key,
          label: snd.key === 'K' ? 'C / K' : snd.key === 'J' ? 'J / G' : snd.key,
          ipa: snd.ipa,
          cueEn: snd.cueEn,
          cueTr: snd.cueTr,
          trickyForTr: TRICKY_FOR_TR_KEYS.has(snd.key),
          words: [
            {
              term,
              tr: meta.tr,
              phonetic: meta.phonetic,
              exampleEn: meta.exampleEn,
              soundLabel: snd.label,
            },
          ],
        });
      }
    }
    return PRIORITY_SOUND_ORDER
      .map((k) => map.get(k))
      .filter((b): b is SoundBucket => Boolean(b && b.words.length >= 2));
  }, []);

  const [selectedKey, setSelectedKey] = useState<string>(buckets[0]?.key ?? 'SH');
  const activeBucket = buckets.find((b) => b.key === selectedKey) ?? buckets[0];

  useEffect(() => {
    if (!activeBucket) return;
    prefetchEnglish(activeBucket.words.slice(0, 4).map((w) => w.term), teacherId);
  }, [activeBucket, teacherId]);

  const quizRounds = useMemo(() => {
    const pool = buckets.filter((b) => b.words.length > 0);
    const chosenBuckets = pool.slice(0, Math.min(5, pool.length));
    return chosenBuckets.map((target, idx) => {
      const targetWord = target.words[idx % target.words.length];
      const distractors = pool
        .filter((b) => b.key !== target.key)
        .sort((a, b) => ((a.key.charCodeAt(0) + idx) % 7) - ((b.key.charCodeAt(0) + idx) % 7))
        .slice(0, 2);
      const options = [target, ...distractors].sort((a, b) => a.label.localeCompare(b.label));
      return { target, targetWord, options };
    });
  }, [buckets]);

  const currentRound = quizRounds[quizIdx];

  function startQuiz() {
    playTapSound();
    setQuizActive(true);
    setQuizDone(false);
    setQuizIdx(0);
    setQuizScore(0);
    setSelectedChoice(null);
    const first = quizRounds[0];
    if (first) {
      void speakEnglish(first.targetWord.term, teacherId, true, slowMode ? 0.75 : 1).catch(() => undefined);
    }
  }

  function handleAnswer(choiceKey: string) {
    if (!currentRound || selectedChoice) return;
    setSelectedChoice(choiceKey);
    const isRight = choiceKey === currentRound.target.key;
    if (isRight) {
      playCorrectSound();
      setQuizScore((s) => s + 1);
    } else {
      playRetrySound();
    }
    window.setTimeout(() => {
      if (quizIdx + 1 >= quizRounds.length) {
        setQuizDone(true);
        setShowBurst(true);
        playCelebrationSound();
      } else {
        const nextIdx = quizIdx + 1;
        setQuizIdx(nextIdx);
        setSelectedChoice(null);
        const nextRound = quizRounds[nextIdx];
        if (nextRound) {
          void speakEnglish(nextRound.targetWord.term, teacherId, true, slowMode ? 0.75 : 1).catch(() => undefined);
        }
      }
    }, 900);
  }

  if (!activeBucket) return null;

  return (
    <div className="space-y-6">
      <CelebrationBurst active={showBurst} onDone={() => setShowBurst(false)} />

      {/* Header & Controls */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium text-[#52678E]">
            {isTr ? 'Erken Okuma · Ses ve Harf Atölyesi' : 'Early Reading · Phonics Soundboard'}
          </p>
          <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
            {isTr ? 'Harfe Değil, Gerçek Sese Dokun' : 'Tap Real Sounds, Not Just Letters'}
          </h2>
          <p className="text-xs text-[#52678E]">
            {isTr
              ? 'Türkçe konuşan çocuklar için önemli sesler (SH, TH, CH, W) özellikle öne çıkarıldı.'
              : 'Key digraphs and sounds for early readers (SH, TH, CH, W) are featured first.'}
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              setSlowMode((s) => !s);
            }}
            className={`min-h-[40px] px-3.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              slowMode
                ? 'bg-[#E6F9F9] border-[#19C6C5] text-[#0D2B6B]'
                : 'bg-[#F4F8FD] border-[#DCE6F5] text-[#52678E]'
            }`}
          >
            {slowMode ? (isTr ? '0.75× Yavaş Açık' : '0.75× Slow On') : (isTr ? '1× Normal Hız' : '1× Normal Speed')}
          </button>

          <button
            type="button"
            onClick={startQuiz}
            className="min-h-[40px] px-4 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Headphones className="w-4 h-4" />
            {isTr ? 'Ses Testi (5 Soru)' : 'Sound Quiz (5)'}
          </button>
        </div>
      </div>

      {/* Audio-First Phonics Listening Quiz */}
      {quizActive && currentRound && (
        <div className="bg-white rounded-3xl border border-[#287CF5] p-6 space-y-5 max-w-xl mx-auto">
          <div className="flex items-center justify-between text-xs text-[#52678E] font-medium">
            <span className="tabular-nums">
              {isTr ? `Soru ${quizIdx + 1} / ${quizRounds.length}` : `Question ${quizIdx + 1} / ${quizRounds.length}`}
              {' · '}
              {isTr ? `Doğru: ${quizScore}` : `Score: ${quizScore}`}
            </span>
            <button
              type="button"
              onClick={() => setQuizActive(false)}
              className="text-[#287CF5] font-semibold hover:underline cursor-pointer"
            >
              {isTr ? 'Kapat' : 'Close'}
            </button>
          </div>

          {quizDone ? (
            <div className="text-center py-4 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#E6F9F9] mx-auto flex items-center justify-center text-[#19C6C5]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0D2B6B]">
                {isTr ? 'Süper Kulak!' : 'Super Listener!'}
              </h3>
              <p className="text-sm text-[#52678E] tabular-nums">
                {isTr
                  ? `${quizRounds.length} soruda ${quizScore} doğru ses yakaladın.`
                  : `You caught ${quizScore} out of ${quizRounds.length} sounds correctly.`}
              </p>
              <button
                type="button"
                onClick={startQuiz}
                className="min-h-[44px] px-5 rounded-xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {isTr ? 'Tekrar Oyna' : 'Play Again'}
              </button>
            </div>
          ) : (
            <div className="space-y-5 text-center">
              <p className="font-display text-lg font-bold text-[#0D2B6B]">
                {isTr ? 'Dinlediğin kelime hangi sesle başlıyor?' : 'Which sound does this word start with?'}
              </p>
              <button
                type="button"
                onClick={() =>
                  void speakEnglish(currentRound.targetWord.term, teacherId, true, slowMode ? 0.75 : 1).catch(() => undefined)
                }
                className="min-h-[52px] px-6 rounded-2xl bg-[#EAF2FD] hover:bg-[#DCEAFE] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-[#287CF5]" />
                {isTr ? 'Kelimeyi Dinle' : 'Listen to Word'}
              </button>

              <div className="grid grid-cols-3 gap-3">
                {currentRound.options.map((opt) => {
                  const isChosen = selectedChoice === opt.key;
                  const isTarget = opt.key === currentRound.target.key;
                  const showState = Boolean(selectedChoice);
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={showState}
                      onClick={() => handleAnswer(opt.key)}
                      className={`min-h-[76px] rounded-2xl border p-3 flex flex-col items-center justify-center gap-1 cursor-pointer transition-transform active:scale-[0.97] ${
                        showState && isTarget
                          ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]'
                          : showState && isChosen && !isTarget
                            ? 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                            : 'bg-[#F4F8FD] hover:bg-[#EAF2FD] border-[#DCE6F5] text-[#0D2B6B]'
                      }`}
                    >
                      <span className="font-display text-2xl font-extrabold">{opt.label}</span>
                      <span className="text-xs text-[#52678E]">{opt.ipa}</span>
                    </button>
                  );
                })}
              </div>
              {selectedChoice && (
                <p className="text-xs font-medium text-[#52678E]">
                  {currentRound.targetWord.term} — {currentRound.targetWord.tr} ({currentRound.target.ipa})
                </p>
              )}
            </div>
          )}
        </div>
      )}

      {/* Soundboard Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2.5">
        {buckets.map((bucket) => {
          const active = bucket.key === activeBucket.key;
          return (
            <button
              key={bucket.key}
              type="button"
              onClick={() => {
                playTapSound();
                setSelectedKey(bucket.key);
                const sample = bucket.words[0];
                if (sample) {
                  void speakEnglish(sample.term, teacherId, true, slowMode ? 0.75 : 1).catch(() => undefined);
                }
              }}
              className={`min-h-[68px] rounded-2xl border p-2.5 flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-all duration-150 ${
                active
                  ? 'bg-[#0D2B6B] border-[#0D2B6B] text-white shadow-sm'
                  : 'bg-white hover:bg-[#F4F8FD] border-[#DCE6F5] text-[#0D2B6B]'
              }`}
            >
              <span className="font-display font-extrabold text-lg leading-none">{bucket.label}</span>
              <span className={`text-[11px] leading-tight mt-1 ${active ? 'text-[#19C6C5]' : 'text-[#52678E]'}`}>
                {bucket.ipa}
              </span>
            </button>
          );
        })}
      </div>

      {/* Selected Sound Example Words */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#DCE6F5]">
          <div>
            <p className="text-xs font-medium text-[#52678E]">
              {activeBucket.ipa}
              {activeBucket.trickyForTr
                ? isTr
                  ? ' · Türkçe konuşanlar için özel dikkat sesi'
                  : ' · Key sound to practice carefully'
                : ''}
            </p>
            <h3 className="font-display text-2xl font-bold text-[#0D2B6B]">
              {isTr ? activeBucket.cueTr : activeBucket.cueEn}
            </h3>
          </div>
          <span className="text-xs font-medium text-[#52678E] tabular-nums">
            {activeBucket.words.length} {isTr ? 'örnek kelime' : 'example words'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3.5">
          {activeBucket.words.slice(0, 8).map((w) => {
            const parts = highlightInitialSound(w.term, activeBucket.key);
            return (
              <button
                key={w.term}
                type="button"
                onClick={() => {
                  playTapSound();
                  void speakEnglish(w.term, teacherId, true, slowMode ? 0.75 : 1).catch(() => undefined);
                }}
                className="group bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] rounded-2xl p-4 flex flex-col items-center text-center gap-2 cursor-pointer transition-transform duration-150 hover:-translate-y-0.5 active:scale-[0.98]"
              >
                <WordIllustration word={w.term} size="small" className="w-20 h-20" context={w.tr} />
                <p className="font-display text-lg font-bold text-[#0D2B6B] leading-tight">
                  <span className="text-[#287CF5] underline decoration-2 underline-offset-4">{parts.lead}</span>
                  <span>{parts.rest}</span>
                </p>
                <p className="text-xs text-[#52678E]">{w.tr}</p>
                <span className="text-[11px] font-semibold text-[#287CF5] inline-flex items-center gap-1 mt-0.5">
                  <Volume2 className="w-3.5 h-3.5" />
                  {slowMode ? (isTr ? 'Yavaş dinle' : 'Slow') : (isTr ? 'Dinle' : 'Listen')}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
