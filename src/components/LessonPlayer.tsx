import { useEffect, useRef, useState } from 'react';
import {
  X,
  Heart,
  Volume2,
  Mic,
  MicOff,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  RotateCcw,
  Award,
  Loader2,
  Apple,
  Sparkles,
} from 'lucide-react';
import type { ExerciseItem, LearnerState, PronunciationRecord } from '../types';
import { findLessonById } from '../data/curriculum';
import {
  getPreA1WordMeta,
  normalizePreA1Word,
  PRE_A1_COLOR_SWATCHES,
} from '../data/preA1Lexicon';
import { ApiClientError, evaluateWritingWithAi, type WritingEvaluationResponse } from '../lib/api';
import {
  computeWordMatchClarity,
  isSpeechRecognitionSupported,
  prefetchEnglish,
  speakEnglish,
  startListeningEnglish,
  stopAllSpeech,
  subscribeSpeakingState,
  type SpeechRecognitionHandle,
} from '../lib/speech';
import { playCelebrationSound, playCorrectSound, playRetrySound } from '../lib/soundFx';
import { OgoCharacter, type OgoState } from './OgoCharacter';
import { WordIllustration } from './WordIllustration';
import { CelebrationBurst } from './CelebrationBurst';
import { AmbientParticles } from './motion/MotionPrimitives';

interface MemoryCardItem {
  cardId: string;
  pairKey: string;
  kind: 'en' | 'tr';
  label: string;
  wordForVisual?: string;
}

function buildMemoryDeck(exercise: ExerciseItem): MemoryCardItem[] {
  const pairs = exercise.memoryPairs || [];
  const raw: MemoryCardItem[] = [];
  pairs.forEach((p, idx) => {
    raw.push({
      cardId: `${exercise.id}-en-${idx}`,
      pairKey: p.left,
      kind: 'en',
      label: p.left,
      wordForVisual: p.left,
    });
    raw.push({
      cardId: `${exercise.id}-tr-${idx}`,
      pairKey: p.left,
      kind: 'tr',
      label: p.right,
    });
  });
  // Deterministic non-trivial shuffle keyed on exercise id
  const seed = exercise.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  return raw
    .map((card, i) => ({ card, sortKey: ((i + 1) * (seed + 7)) % (raw.length * 3 + 5) }))
    .sort((a, b) => a.sortKey - b.sortKey)
    .map((entry) => entry.card);
}

interface LessonPlayerProps {
  lessonId: string;
  state: LearnerState;
  onExit: () => void;
  onLessonStart?: (lessonId: string) => void;
  onAnswerSubmitted?: (payload: {
    lessonId: string;
    exerciseId: string;
    exerciseOrder: number;
    submittedAnswer: string;
    isCorrect: boolean;
    responseTimeMs: number;
  }) => void;
  onComplete: (result: {
    lessonId: string;
    score: number;
    xpEarned: number;
    vocabIds: string[];
    pronunciation?: Omit<PronunciationRecord, 'id' | 'createdAt'>;
  }) => void;
}

export function LessonPlayer({
  lessonId,
  state,
  onExit,
  onLessonStart,
  onAnswerSubmitted,
  onComplete,
}: LessonPlayerProps) {
  const found = findLessonById(lessonId);
  const isTr = state.profile.uiLang === 'tr';

  const [phase, setPhase] = useState<'intro' | 'exercise' | 'results'>('intro');
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(Math.max(1, state.hearts));
  const [correctCount, setCorrectCount] = useState(0);

  // Generic answer states
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [typedAnswer, setTypedAnswer] = useState('');
  const [orderedWords, setOrderedWords] = useState<string[]>([]);
  const [matchedLeft, setMatchedLeft] = useState<string | null>(null);
  const [matchedPairs, setMatchedPairs] = useState<Record<string, string>>({});
  const [flippedMemoryIds, setFlippedMemoryIds] = useState<string[]>([]);
  const [matchedMemoryKeys, setMatchedMemoryKeys] = useState<string[]>([]);
  const memoryResetTimerRef = useRef<number | null>(null);

  // Check feedback
  const [checked, setChecked] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);

  // AI Writing evaluation state
  const [evalLoading, setEvalLoading] = useState(false);
  const [evalError, setEvalError] = useState<string | null>(null);
  const [writingEval, setWritingEval] = useState<WritingEvaluationResponse | null>(null);

  // Speaking / Pronunciation state
  const [listening, setListening] = useState(false);
  const [recHandle, setRecHandle] = useState<SpeechRecognitionHandle | null>(null);
  const [spokenText, setSpokenText] = useState('');
  const [clarityScore, setClarityScore] = useState<number | null>(null);
  const [lastPronunciation, setLastPronunciation] = useState<Omit<PronunciationRecord, 'id' | 'createdAt'> | undefined>(undefined);
  const [submittingComplete, setSubmittingComplete] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [wrongFeedbackStage, setWrongFeedbackStage] = useState<'thinking' | 'encouraging'>('thinking');
  const questionStartedAtRef = useRef<number>(Date.now());
  const completeGuardRef = useRef(false);

  useEffect(() => {
    return subscribeSpeakingState(setIsSpeaking);
  }, []);

  useEffect(() => {
    if (!checked || isCorrect) {
      setWrongFeedbackStage('thinking');
      return;
    }
    setWrongFeedbackStage('thinking');
    const timer = window.setTimeout(() => {
      setWrongFeedbackStage('encouraging');
    }, 900);
    return () => window.clearTimeout(timer);
  }, [checked, isCorrect, index]);

  useEffect(() => {
    if (!found) return;
    const { lesson: activeLesson } = found;
    const upcoming = activeLesson.exercises.slice(index, index + 2);
    const clips: string[] = [];
    for (const ex of upcoming) {
      if (ex.audioText) clips.push(ex.audioText);
    }
    if (phase === 'intro') {
      for (const ex of activeLesson.exercises.slice(0, 2)) {
        if (ex.audioText) clips.push(ex.audioText);
      }
    }
    if (clips.length > 0) {
      prefetchEnglish(clips, state.profile.preferredTeacher);
    }
  }, [found, index, phase, state.profile.preferredTeacher]);

  if (!found) {
    return (
      <div className="bg-white rounded-3xl p-8 border border-[#DCE6F5] text-center space-y-4">
        <p className="text-[#0D2B6B] font-semibold">Lesson not found.</p>
        <button onClick={onExit} className="px-5 py-2.5 rounded-xl bg-[#287CF5] text-white font-semibold cursor-pointer">
          Back
        </button>
      </div>
    );
  }

  const { lesson, unit } = found;
  const exercise: ExerciseItem = lesson.exercises[index];
  const progressPct = Math.round(((index + (checked ? 1 : 0)) / Math.max(1, lesson.exercises.length)) * 100);

  useEffect(() => {
    return () => {
      if (memoryResetTimerRef.current !== null) {
        window.clearTimeout(memoryResetTimerRef.current);
      }
    };
  }, []);

  function resetInputs() {
    if (memoryResetTimerRef.current !== null) {
      window.clearTimeout(memoryResetTimerRef.current);
      memoryResetTimerRef.current = null;
    }
    setSelectedOption(null);
    setTypedAnswer('');
    setOrderedWords([]);
    setMatchedLeft(null);
    setMatchedPairs({});
    setFlippedMemoryIds([]);
    setMatchedMemoryKeys([]);
    setChecked(false);
    setIsCorrect(false);
    setEvalLoading(false);
    setEvalError(null);
    setWritingEval(null);
    setSpokenText('');
    setClarityScore(null);
    if (recHandle) {
      recHandle.stop();
      setRecHandle(null);
    }
    setListening(false);
    questionStartedAtRef.current = Date.now();
    stopAllSpeech();
  }

  function completeModelStep() {
    setCorrectCount((c) => c + 1);
    onAnswerSubmitted?.({
      lessonId: lesson.id,
      exerciseId: exercise.id,
      exerciseOrder: index + 1,
      submittedAnswer: exercise.answerKey || exercise.displayText || 'model_viewed',
      isCorrect: true,
      responseTimeMs: Math.max(0, Date.now() - questionStartedAtRef.current),
    });
    handleNext();
  }

  async function handleCheck() {
    if (exercise.type === 'writing') {
      if (!typedAnswer.trim()) return;
      setEvalLoading(true);
      setEvalError(null);
      try {
        const result = await evaluateWritingWithAi({
          cefrLevel: unit.cefr,
          prompt: exercise.promptEn,
          submission: typedAnswer.trim(),
          ageGroup: state.profile.ageGroup,
          supportTurkish: state.profile.supportTurkish,
        });
        setWritingEval(result);
        const pass = result.score >= 55;
        setIsCorrect(pass);
        if (pass) setCorrectCount((c) => c + 1);
        setChecked(true);
        onAnswerSubmitted?.({
          lessonId: lesson.id,
          exerciseId: exercise.id,
          exerciseOrder: index + 1,
          submittedAnswer: typedAnswer.trim().slice(0, 500),
          isCorrect: pass,
          responseTimeMs: Math.max(0, Date.now() - questionStartedAtRef.current),
        });
      } catch (err) {
        if (err instanceof ApiClientError) {
          setEvalError(isTr ? err.errorTr : err.message);
        } else {
          setEvalError(isTr ? 'Yanıt şu anda değerlendirilemedi.' : 'Unable to evaluate response.');
        }
      } finally {
        setEvalLoading(false);
      }
      return;
    }

    let ok = false;
    if (
      exercise.type === 'multiple_choice' ||
      exercise.type === 'image_vocab' ||
      exercise.type === 'fill_blank' ||
      exercise.type === 'listening' ||
      exercise.type === 'sound_phonics' ||
      exercise.type === 'reading' ||
      exercise.type === 'translation'
    ) {
      ok = selectedOption === exercise.answerKey;
    } else if (exercise.type === 'spelling') {
      ok = typedAnswer.trim().toLowerCase() === exercise.answerKey.trim().toLowerCase();
    } else if (exercise.type === 'sentence_ordering') {
      const built = orderedWords.join(' ').replace(/\s+([?.!,])/g, '$1').trim();
      ok = built.toLowerCase() === exercise.answerKey.trim().toLowerCase();
    } else if (exercise.type === 'word_matching') {
      const total = exercise.pairs?.length || 0;
      ok = Object.keys(matchedPairs).length === total;
    } else if (exercise.type === 'memory_game') {
      const total = exercise.memoryPairs?.length || 0;
      ok = matchedMemoryKeys.length === total;
    } else if (exercise.type === 'pronunciation' || exercise.type === 'speaking') {
      const target = exercise.answerKey || exercise.displayText || '';
      const attempt = spokenText.trim() || typedAnswer.trim();
      if (!attempt) return;
      const clarity = computeWordMatchClarity(target, attempt);
      const isMultiTargetPreA1 = unit.cefr === 'Pre-A1' && target.trim().split(/\s+/).length > 1;
      const passThreshold = isMultiTargetPreA1 ? 34 : 60;
      setClarityScore(clarity.score);
      setLastPronunciation({
        targetText: target,
        recognizedText: attempt,
        clarityScore: clarity.score,
        method: spokenText.trim() ? 'word_match_transcript' : 'ai_text_rubric',
        acousticAvailable: false,
        feedbackEn:
          clarity.score >= 80
            ? 'Clear word recognition! (Transcript word match — acoustic phoneme scoring is not connected.)'
            : clarity.missedWords.length > 0
              ? `Try emphasizing: ${clarity.missedWords.join(', ')}. (Transcript word match only.)`
              : 'Read slowly and clearly once more.',
        feedbackTr:
          clarity.score >= 80
            ? 'Kelimeler net algılandı! (Metin eşleştirmesi — akustik fonem analizi bağlı değildir.)'
            : clarity.missedWords.length > 0
              ? `Şu kelimelere odaklan: ${clarity.missedWords.join(', ')}. (Yalnızca metin eşleştirmesi.)`
              : 'Yavaş ve net biçimde bir kez daha dene.',
      });
      ok = clarity.score >= passThreshold;
    }

    setIsCorrect(ok);
    if (ok) {
      playCorrectSound();
      setCorrectCount((c) => c + 1);
    } else {
      playRetrySound();
    }
    // Incorrect answers are formative practice, not a penalty.
    // Keep the learner's global hearts/lives unchanged during a lesson.
    setChecked(true);

    const submittedAnswer =
      exercise.type === 'sentence_ordering'
        ? orderedWords.join(' ').replace(/\s+([?.!,])/g, '$1').trim()
        : exercise.type === 'word_matching'
          ? JSON.stringify(matchedPairs)
          : exercise.type === 'pronunciation' || exercise.type === 'speaking'
            ? spokenText.trim() || typedAnswer.trim()
            : exercise.type === 'spelling'
              ? typedAnswer.trim()
              : selectedOption || '';

    onAnswerSubmitted?.({
      lessonId: lesson.id,
      exerciseId: exercise.id,
      exerciseOrder: index + 1,
      submittedAnswer: submittedAnswer.slice(0, 500),
      isCorrect: ok,
      responseTimeMs: Math.max(0, Date.now() - questionStartedAtRef.current),
    });
  }

  function handleNext() {
    if (index + 1 >= lesson.exercises.length) {
      playCelebrationSound();
      setPhase('results');
      return;
    }
    resetInputs();
    setIndex((i) => i + 1);
  }

  function toggleMic() {
    if (listening && recHandle) {
      recHandle.stop();
      setListening(false);
      return;
    }
    setListening(true);
    const handle = startListeningEnglish({
      onTranscript: (text) => setSpokenText(text),
      onError: (msg) => {
        setEvalError(msg);
        setListening(false);
      },
      onEnd: () => setListening(false),
    });
    if (handle) {
      setRecHandle(handle);
    } else {
      setListening(false);
    }
  }

  if (phase === 'intro') {
    return (
      <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-[#287CF5]">
            {unit.cefr} · {isTr ? `Ünite ${unit.unitNumber}` : `Unit ${unit.unitNumber}`}
          </span>
          <button
            onClick={onExit}
            className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
            aria-label="Close lesson"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-center gap-4">
          <OgoCharacter
            state="startLesson"
            size="md"
            interactive
            uiLang={state.profile.uiLang}
            alt="Ogo"
            className="shrink-0"
          />
          <div>
            <h2 className="font-display text-2xl font-bold text-[#0D2B6B]">
              {isTr ? lesson.titleTr : lesson.titleEn}
            </h2>
            <p className="text-sm text-[#52678E] mt-1 leading-relaxed">
              {isTr ? lesson.objectiveTr : lesson.objectiveEn}
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-2">
          <p className="text-xs font-bold text-[#0D2B6B]">
            {isTr ? unit.grammar.titleTr : unit.grammar.titleEn}
          </p>
          <p className="text-sm text-[#52678E]">{isTr ? unit.grammar.summaryTr : unit.grammar.summaryEn}</p>
          {unit.grammar.examples[0] && (
            <p className="text-xs font-semibold text-[#0D2B6B] pt-1">
              {unit.grammar.examples[0].en} <span className="font-normal text-[#52678E]">— {unit.grammar.examples[0].tr}</span>
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-xs text-[#52678E] pt-1">
          <span>{lesson.exercises.length} {isTr ? 'etkileşimli adım' : 'interactive exercises'}</span>
          <span className="font-bold text-[#E08A1E] tabular-nums">+{lesson.xpReward} XP</span>
        </div>

        <button
          onClick={() => {
            questionStartedAtRef.current = Date.now();
            onLessonStart?.(lesson.id);
            setPhase('exercise');
          }}
          className="w-full min-h-[52px] rounded-2xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          {isTr ? 'Derse Başla' : 'Begin Lesson'}
          <ArrowRight className="w-5 h-5" />
        </button>
      </div>
    );
  }

  if (phase === 'results') {
    const score = Math.round((correctCount / Math.max(1, lesson.exercises.length)) * 100);
    const xpEarned = Math.max(10, Math.round(lesson.xpReward * (score / 100)));
    return (
      <div className="relative overflow-hidden max-w-xl mx-auto bg-white rounded-3xl border border-[#DCE6F5] p-8 text-center space-y-6 shadow-sm lesson-results-reveal">
        <AmbientParticles theme="sparkles" />
        <CelebrationBurst active />
        <div className="flex justify-center pt-2">
          <OgoCharacter
            state={score >= 90 ? 'celebrating' : 'lessonComplete'}
            size="lg"
            interactive
            uiLang={state.profile.uiLang}
            alt="Ogo"
            message={score >= 90 ? (isTr ? 'Harika başarı!' : 'Awesome work!') : (isTr ? 'Ders tamamlandı!' : 'Lesson complete!')}
          />
        </div>
        <div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B6B]">
            {isTr ? 'Harika Çalışma!' : 'Lesson Complete!'}
          </h2>
          <p className="text-sm text-[#52678E] mt-1">
            {isTr ? lesson.titleTr : lesson.titleEn}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-3">
          <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
            <div className="text-xs text-[#52678E]">{isTr ? 'Başarı' : 'Score'}</div>
            <div className="font-display text-2xl font-bold text-[#19C6C5] tabular-nums mt-1">{score}%</div>
          </div>
          <div className="p-4 rounded-2xl bg-[#FFF7EB] border border-[#FFAB45]/45">
            <div className="text-xs text-[#52678E]">XP</div>
            <div className="font-display text-2xl font-bold text-[#E08A1E] tabular-nums mt-1">
              +<AnimatedXpValue targetXp={xpEarned} />
            </div>
          </div>
          <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5]">
            <div className="text-xs text-[#52678E]">{isTr ? 'Doğru' : 'Correct'}</div>
            <div className="font-display text-2xl font-bold text-[#0D2B6B] tabular-nums mt-1">
              {correctCount}/{lesson.exercises.length}
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => {
              resetInputs();
              setIndex(0);
              setCorrectCount(0);
              setPhase('exercise');
            }}
            className="min-h-[48px] px-5 rounded-2xl border border-[#DCE6F5] text-[#0D2B6B] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            {isTr ? 'Tekrar Çöz' : 'Practice Again'}
          </button>
          <button
            disabled={submittingComplete}
            onClick={() => {
              if (completeGuardRef.current) return;
              completeGuardRef.current = true;
              setSubmittingComplete(true);
              onComplete({
                lessonId: lesson.id,
                score,
                xpEarned,
                vocabIds: unit.vocabIds,
                pronunciation: lastPronunciation,
              });
            }}
            className="flex-1 min-h-[48px] px-6 rounded-2xl bg-[#287CF5] hover:bg-[#1D68D8] disabled:bg-[#93C5FD] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <Award className="w-5 h-5" />
            {submittingComplete
              ? isTr
                ? 'Kaydediliyor…'
                : 'Saving…'
              : isTr
                ? 'İlerlemeyi Kaydet'
                : 'Save & Continue'}
          </button>
        </div>
      </div>
    );
  }

  const canCheck =
    (exercise.type === 'multiple_choice' ||
      exercise.type === 'image_vocab' ||
      exercise.type === 'fill_blank' ||
      exercise.type === 'listening' ||
      exercise.type === 'sound_phonics' ||
      exercise.type === 'reading' ||
      exercise.type === 'translation')
      ? Boolean(selectedOption)
      : exercise.type === 'spelling' || exercise.type === 'writing'
        ? typedAnswer.trim().length > 0
        : exercise.type === 'sentence_ordering'
          ? orderedWords.length > 0
          : exercise.type === 'word_matching'
            ? Object.keys(matchedPairs).length === (exercise.pairs?.length || 0)
            : exercise.type === 'memory_game'
              ? matchedMemoryKeys.length === (exercise.memoryPairs?.length || 0)
              : Boolean(spokenText.trim() || typedAnswer.trim());

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* Top Progress Bar + Hearts matching Reference Phone #4 */}
      <div className="flex items-center gap-3.5">
        <button
          onClick={() => {
            stopAllSpeech();
            onExit();
          }}
          className="min-w-[42px] min-h-[42px] rounded-xl bg-white border border-[#DCE6F5] flex items-center justify-center text-[#0D2B6B] cursor-pointer"
          aria-label="Exit lesson"
        >
          <X className="w-5 h-5" />
        </button>
        <div className="flex-1 h-3 bg-[#DCE6F5] rounded-full overflow-hidden">
          <div
            className="h-full bg-[#19C6C5] rounded-full transition-[width] duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
        <div className="flex items-center gap-1.5 text-sm font-bold text-[#DC2626] tabular-nums">
          <Heart className="w-5 h-5 fill-[#EF4444] text-[#EF4444]" />
          <span>{hearts}</span>
        </div>
      </div>

      {/* Ogo Live Companion Bar */}
      {(() => {
        const ogoState: OgoState = isSpeaking
          ? 'speaking'
          : evalLoading || listening
            ? 'thinking'
            : checked
              ? isCorrect
                ? 'happy'
                : wrongFeedbackStage
              : 'idle';
        const ogoMessage = checked
          ? isCorrect
            ? isTr
              ? 'Harika cevap!'
              : 'Spot on!'
            : wrongFeedbackStage === 'thinking'
              ? isTr
                ? 'Birlikte bakalım…'
                : 'Let us review…'
              : isTr
                ? 'Devam edebilirsin!'
                : 'Keep going!'
          : isSpeaking
            ? isTr
              ? 'Dinleyelim…'
              : 'Listen closely…'
            : evalLoading
              ? isTr
                ? 'İnceliyorum…'
                : 'Checking…'
              : null;

        return (
          <div className="flex items-center justify-between gap-3 px-1 pt-2">
            <div className="flex items-center gap-3 min-w-0">
              <OgoCharacter
                state={ogoState}
                size="sm"
                interactive
                uiLang={state.profile.uiLang}
                alt="Ogo"
                message={ogoMessage}
                className="shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#287CF5]">
                  {isTr ? `Soru ${index + 1} / ${lesson.exercises.length}` : `Exercise ${index + 1} of ${lesson.exercises.length}`}
                </p>
                <p className="text-xs text-[#52678E] truncate">
                  {checked
                    ? isCorrect
                      ? isTr
                        ? 'Ogo seninle seviniyor!'
                        : 'Ogo is celebrating with you!'
                      : isTr
                        ? 'Ogo doğru cevabı görmen için yanında'
                        : 'Ogo is helping you review'
                    : isTr
                      ? 'Ogo seninle birlikte ilerliyor'
                      : 'Ogo is learning with you'}
                </p>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Main Exercise Surface */}
      <div
        key={exercise.id}
        className="bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 space-y-6 shadow-sm lesson-card-enter"
      >
        <div>
          <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B]">
            {isTr ? exercise.promptTr : exercise.promptEn}
          </h2>
          {exercise.promptTr && !isTr && (
            <p className="text-xs text-[#52678E] mt-1">{exercise.promptTr}</p>
          )}
        </div>

        {/* Visual Vocab Card (matching Apple card on Reference Phone #4) */}
        {exercise.type === 'image_vocab' && exercise.emojiHint === 'APPLE' && (
          <div className="w-32 h-32 mx-auto rounded-3xl bg-gradient-to-br from-[#FEF2F2] to-[#FEE2E2] border border-[#FECACA] flex flex-col items-center justify-center gap-1">
            <Apple className="w-16 h-16 text-[#DC2626] fill-[#EF4444]" />
          </div>
        )}

        {/* Interactive Model / Discovery Card (teaches the word BEFORE asking) */}
        {exercise.type === 'model_learn' && (() => {
          const targetWord = normalizePreA1Word(exercise.displayText || exercise.answerKey);
          const meta = getPreA1WordMeta(targetWord);
          const colorSwatch = PRE_A1_COLOR_SWATCHES[targetWord];
          return (
            <div className="mx-auto w-full max-w-sm rounded-3xl bg-gradient-to-br from-[#F4F8FD] to-[#EAF2FD] border-2 border-[#DCE6F5] px-6 py-6 text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 text-xs font-bold text-[#287CF5] bg-white px-3 py-1 rounded-xl border border-[#DCE6F5]">
                <Sparkles className="w-3.5 h-3.5" />
                {isTr ? 'Yeni Kelimeyi Tanı' : 'Meet This Word'}
              </div>
              <div className="flex justify-center pt-1">
                {colorSwatch && lesson.id.includes('colors-') ? (
                  <span
                    role="img"
                    aria-label={targetWord}
                    className="w-28 h-28 rounded-3xl border-4 shadow-inner block"
                    style={{ backgroundColor: colorSwatch.fill, borderColor: colorSwatch.border }}
                  />
                ) : (
                  <WordIllustration word={targetWord} size="large" context={lesson.id} />
                )}
              </div>
              <p className="font-display text-2xl sm:text-3xl font-extrabold tracking-wide text-[#0D2B6B]">
                {(exercise.displayText || exercise.answerKey).toUpperCase()}
              </p>
              {meta?.phonetic && (
                <p className="text-xs font-medium text-[#52678E]">{meta.phonetic}</p>
              )}
              {(meta?.tr || colorSwatch?.labelTr) && (
                <p className="text-base font-bold text-[#287CF5]">
                  {colorSwatch && lesson.id.includes('colors-') ? colorSwatch.labelTr : meta?.tr}
                </p>
              )}
            </div>
          );
        })()}

        {/* Phonics Focus Badge */}
        {exercise.type === 'sound_phonics' && exercise.phonicsHint && (
          <div className="mx-auto max-w-sm rounded-2xl bg-[#FFF7EB] border border-[#FFAB45]/50 px-5 py-3.5 text-center">
            <p className="text-xs font-bold uppercase tracking-wide text-[#B45309]">
              {isTr ? 'Ses Farkındalığı' : 'Sound Focus'}
            </p>
            <p className="font-display text-lg font-extrabold text-[#0D2B6B] mt-0.5">
              {typeof exercise.phonicsHint === 'string'
                ? exercise.phonicsHint
                : `${exercise.phonicsHint.letter} · ${exercise.phonicsHint.soundLabel}`}
            </p>
          </div>
        )}

        {/* Never reveal the target word above options during listening / sound_phonics checks */}
        {exercise.displayText &&
          !exercise.hidePromptDisplay &&
          exercise.type !== 'model_learn' &&
          exercise.type !== 'listening' &&
          exercise.type !== 'sound_phonics' &&
          !(lesson.id.includes('colors-') && exercise.type !== 'pronunciation') && (() => {
            const chunks = exercise.displayText
              .split('·')
              .map((part) => part.trim())
              .filter(Boolean);
            if (chunks.length > 1 && (exercise.type === 'pronunciation' || exercise.type === 'speaking')) {
              return (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {chunks.map((chunk) => {
                    const normalizedChunk = normalizePreA1Word(chunk);
                    const chunkMeta = getPreA1WordMeta(normalizedChunk);
                    const colorSwatch = PRE_A1_COLOR_SWATCHES[normalizedChunk];
                    return (
                      <button
                        type="button"
                        key={chunk}
                        onClick={() => void speakEnglish(chunk, state.profile.preferredTeacher, true).catch(() => undefined)}
                        className="rounded-3xl bg-gradient-to-br from-[#F4F8FD] to-[#EAF2FD] border-2 border-[#DCE6F5] hover:border-[#287CF5] p-4 flex flex-col items-center justify-center gap-2 text-center cursor-pointer transition-colors"
                      >
                        {colorSwatch && lesson.id.includes('colors-') ? (
                          <span
                            role="img"
                            aria-label={chunk}
                            className="w-14 h-14 rounded-2xl border-2 shadow-inner block"
                            style={{ backgroundColor: colorSwatch.fill, borderColor: colorSwatch.border }}
                          />
                        ) : (
                          <WordIllustration word={normalizedChunk} size="small" className="w-16 h-16" context={lesson.id} />
                        )}
                        <span className="font-display text-base font-extrabold tracking-wide text-[#0D2B6B]">
                          {chunk.toUpperCase()}
                        </span>
                        {(colorSwatch && lesson.id.includes('colors-') ? colorSwatch.labelTr : chunkMeta?.tr) && (
                          <span className="text-xs font-medium text-[#52678E]">
                            {colorSwatch && lesson.id.includes('colors-') ? colorSwatch.labelTr : chunkMeta?.tr}
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#287CF5]">
                          <Volume2 className="w-3.5 h-3.5" />
                          {isTr ? 'Dinle' : 'Hear'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              );
            }

            const normalizedDisplay = normalizePreA1Word(exercise.displayText);
            const displayMeta = getPreA1WordMeta(normalizedDisplay);
            const colorSwatch = PRE_A1_COLOR_SWATCHES[normalizedDisplay];
            return colorSwatch && lesson.id.includes('colors-') ? (
              <div className="mx-auto w-full max-w-xs rounded-3xl bg-gradient-to-br from-[#F4F8FD] to-[#EAF2FD] border border-[#DCE6F5] px-5 py-5 text-center space-y-2">
                <span
                  role="img"
                  aria-label={exercise.displayText}
                  className="w-20 h-20 mx-auto rounded-3xl border-4 shadow-inner block"
                  style={{ backgroundColor: colorSwatch.fill, borderColor: colorSwatch.border }}
                />
                <p className="font-display text-xl font-extrabold tracking-wide text-[#0D2B6B]">
                  {exercise.displayText.toUpperCase()}
                </p>
                <p className="text-sm font-medium text-[#7183A2]">{colorSwatch.labelTr}</p>
              </div>
            ) : displayMeta ? (
              <div className="mx-auto w-full max-w-xs rounded-3xl bg-gradient-to-br from-[#F4F8FD] to-[#EAF2FD] border border-[#DCE6F5] px-5 py-5 text-center space-y-2">
                <WordIllustration word={normalizedDisplay} size="large" context={lesson.id} />
                <p className="font-display text-xl font-extrabold tracking-wide text-[#0D2B6B]">
                  {exercise.displayText.toUpperCase()}
                </p>
                <p className="text-sm font-medium text-[#7183A2]">{displayMeta.tr}</p>
              </div>
            ) : (
              <p className="font-display text-lg font-semibold text-[#0D2B6B] text-center bg-[#F4F8FD] py-4 px-5 rounded-2xl border border-[#DCE6F5]">
                {exercise.displayText}
              </p>
            );
          })()}

        {exercise.audioText && (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => void speakEnglish(exercise.audioText!, state.profile.preferredTeacher, true).catch(() => undefined)}
              className="min-h-[46px] px-5 rounded-2xl bg-[#EAF2FD] hover:bg-[#D5E6FB] text-[#0D2B6B] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
            >
              <Volume2 className="w-5 h-5 text-[#287CF5]" />
              {isTr ? 'Sesli Dinle' : 'Listen'}
            </button>
          </div>
        )}

        {/* Multiple-choice style options */}
        {exercise.options && (
          <div className="space-y-2.5">
            {exercise.options.map((opt) => {
              const selected = selectedOption === opt;
              const normalizedOpt = normalizePreA1Word(opt);
              const optMeta = getPreA1WordMeta(opt);
              const colorSwatch = PRE_A1_COLOR_SWATCHES[normalizedOpt];
              let classes = 'border-[#DCE6F5] bg-white text-[#0D2B6B] hover:bg-[#F4F8FD]';
              if (checked) {
                if (opt === exercise.answerKey) {
                  classes = 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D] lesson-answer-success';
                } else if (selected && !isCorrect) {
                  classes = 'border-[#DC2626] bg-[#FEE2E2] text-[#7F1D1D] lesson-answer-shake';
                }
              } else if (selected) {
                classes = 'border-[#287CF5] bg-[#EAF2FD] text-[#0D2B6B]';
              }
              return (
                <button
                  type="button"
                  key={opt}
                  disabled={checked}
                  onClick={() => setSelectedOption(opt)}
                  className={`w-full ${lesson.id.includes('colors-') ? 'min-h-[88px] px-5' : 'min-h-[54px] px-5'} rounded-2xl border-2 text-left font-semibold text-sm flex items-center justify-between transition-colors cursor-pointer ${classes}`}
                >
                  {lesson.id.includes('colors-') && colorSwatch ? (
                    <span className="flex items-center gap-3">
                      <span
                        aria-hidden="true"
                        className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl border-2 shadow-inner shrink-0"
                        style={{
                          backgroundColor: colorSwatch.fill,
                          borderColor: colorSwatch.border,
                        }}
                      />
                      <span className="text-sm sm:text-base font-display font-bold tracking-wide text-[#0D2B6B]">{colorSwatch.labelEn}</span>
                    </span>
                  ) : optMeta ? (
                    <span className="flex items-center gap-3 py-1">
                      <span className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] flex items-center justify-center shrink-0 overflow-hidden">
                        <WordIllustration word={normalizedOpt} size="small" context={lesson.id} />
                      </span>
                      <span className="flex flex-col gap-0.5">
                        <span className="text-sm sm:text-base font-display font-bold tracking-wide text-[#0D2B6B]">{opt.toUpperCase()}</span>
                        <span className="text-xs font-medium text-[#7183A2]">{optMeta.tr}</span>
                      </span>
                    </span>
                  ) : <span>{opt}</span>}
                  {checked && opt === exercise.answerKey && <CheckCircle2 className="w-5 h-5 text-[#16A34A]" />}
                </button>
              );
            })}
          </div>
        )}

        {/* Word Matching */}
        {exercise.type === 'word_matching' && exercise.pairs && (
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              {exercise.pairs.map((p) => {
                const done = Boolean(matchedPairs[p.left]);
                const active = matchedLeft === p.left;
                const hasVisual = Boolean(getPreA1WordMeta(p.left));
                return (
                  <button
                    type="button"
                    key={p.left}
                    disabled={done || checked}
                    onClick={() => setMatchedLeft(p.left)}
                    className={`w-full min-h-[54px] px-3 py-2 rounded-2xl border-2 font-semibold text-sm cursor-pointer transition-colors flex items-center justify-center gap-2 ${
                      done
                        ? 'border-[#19C6C5] bg-[#E6F9F9] text-[#0D2B6B]'
                        : active
                          ? 'border-[#287CF5] bg-[#EAF2FD] text-[#0D2B6B]'
                          : 'border-[#DCE6F5] bg-white text-[#0D2B6B]'
                    }`}
                  >
                    {hasVisual && <WordIllustration word={p.left} size="small" className="w-9 h-9" context={lesson.id} />}
                    <span>{p.left}</span>
                  </button>
                );
              })}
            </div>
            <div className="space-y-2">
              {[...exercise.pairs]
                .sort((a, b) => a.right.localeCompare(b.right))
                .map((p) => {
                  const used = Object.values(matchedPairs).includes(p.right);
                  return (
                    <button
                      type="button"
                      key={p.right}
                      disabled={used || checked || !matchedLeft}
                      onClick={() => {
                        if (!matchedLeft) return;
                        const targetPair = exercise.pairs?.find((x) => x.left === matchedLeft);
                        if (targetPair && targetPair.right === p.right) {
                          setMatchedPairs((prev) => ({ ...prev, [matchedLeft]: p.right }));
                          setMatchedLeft(null);
                        } else {
                          setMatchedLeft(null);
                        }
                      }}
                      className={`w-full min-h-[54px] px-4 rounded-2xl border-2 font-medium text-sm cursor-pointer transition-colors ${
                        used
                          ? 'border-[#19C6C5] bg-[#E6F9F9] text-[#0D2B6B]'
                          : 'border-[#DCE6F5] bg-white text-[#0D2B6B] hover:bg-[#F4F8FD]'
                      }`}
                    >
                      {p.right}
                    </button>
                  );
                })}
            </div>
          </div>
        )}

        {/* Memory Card Matching Game */}
        {exercise.type === 'memory_game' && exercise.memoryPairs && (() => {
          const deck = buildMemoryDeck(exercise);
          const totalPairs = exercise.memoryPairs.length;
          return (
            <div className="space-y-3">
              <div className="flex items-center justify-between text-xs font-semibold text-[#52678E]">
                <span>{isTr ? 'Eşleşen çiftler' : 'Matched pairs'}</span>
                <span className="tabular-nums text-[#287CF5]">{matchedMemoryKeys.length} / {totalPairs}</span>
              </div>
              <div className={`grid ${deck.length <= 4 ? 'grid-cols-2' : 'grid-cols-2 sm:grid-cols-3'} gap-3`}>
                {deck.map((card) => {
                  const isMatched = matchedMemoryKeys.includes(card.pairKey);
                  const isFlipped = isMatched || flippedMemoryIds.includes(card.cardId);
                  return (
                    <button
                      type="button"
                      key={card.cardId}
                      disabled={isMatched || checked || flippedMemoryIds.length >= 2}
                      onClick={() => {
                        if (flippedMemoryIds.includes(card.cardId)) return;
                        if (card.kind === 'en') {
                          void speakEnglish(card.label, state.profile.preferredTeacher, true).catch(() => undefined);
                        }
                        const nextFlipped = [...flippedMemoryIds, card.cardId];
                        setFlippedMemoryIds(nextFlipped);
                        if (nextFlipped.length === 2) {
                          const firstCard = deck.find((c) => c.cardId === nextFlipped[0]);
                          const secondCard = deck.find((c) => c.cardId === nextFlipped[1]);
                          if (firstCard && secondCard && firstCard.pairKey === secondCard.pairKey) {
                            const updatedMatches = [...matchedMemoryKeys, firstCard.pairKey];
                            setMatchedMemoryKeys(updatedMatches);
                            setFlippedMemoryIds([]);
                            if (updatedMatches.length === totalPairs) {
                              setIsCorrect(true);
                              setCorrectCount((c) => c + 1);
                              setChecked(true);
                              onAnswerSubmitted?.({
                                lessonId: lesson.id,
                                exerciseId: exercise.id,
                                exerciseOrder: index + 1,
                                submittedAnswer: updatedMatches.join(','),
                                isCorrect: true,
                                responseTimeMs: Math.max(0, Date.now() - questionStartedAtRef.current),
                              });
                            }
                          } else {
                            memoryResetTimerRef.current = window.setTimeout(() => {
                              setFlippedMemoryIds([]);
                              memoryResetTimerRef.current = null;
                            }, 750);
                          }
                        }
                      }}
                      className={`min-h-[104px] rounded-2xl border-2 p-3 flex flex-col items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        isMatched
                          ? 'border-[#16A34A] bg-[#DCFCE7] text-[#14532D]'
                          : isFlipped
                            ? 'border-[#287CF5] bg-[#EAF2FD] text-[#0D2B6B]'
                            : 'border-[#DCE6F5] bg-[#F4F8FD] hover:border-[#287CF5] text-[#287CF5]'
                      }`}
                    >
                      {isFlipped ? (
                        <>
                          {card.wordForVisual && getPreA1WordMeta(card.wordForVisual) && (
                            <WordIllustration word={card.wordForVisual} size="small" className="w-12 h-12" context={lesson.id} />
                          )}
                          <span className="font-display font-bold text-sm text-[#0D2B6B] text-center">
                            {card.label}
                          </span>
                        </>
                      ) : (
                        <span className="font-display text-2xl font-extrabold text-[#287CF5]" aria-label={isTr ? 'Kapalı kart' : 'Hidden card'}>
                          ?
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })()}

        {/* Sentence Ordering */}
        {exercise.type === 'sentence_ordering' && exercise.wordsToOrder && (
          <div className="space-y-4">
            <div className="min-h-[60px] p-3 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] flex flex-wrap gap-2">
              {orderedWords.length === 0 ? (
                <span className="text-xs text-[#52678E] self-center px-1">
                  {isTr ? 'Kelimelere dokunarak cümleyi oluştur...' : 'Tap words below to build the sentence...'}
                </span>
              ) : (
                orderedWords.map((w, idx) => (
                  <button
                    key={`${w}-${idx}`}
                    disabled={checked}
                    onClick={() => setOrderedWords((prev) => prev.filter((_, i) => i !== idx))}
                    className="px-3.5 py-2 rounded-xl bg-[#287CF5] text-white text-sm font-semibold cursor-pointer"
                  >
                    {w}
                  </button>
                ))
              )}
            </div>
            <div className="flex flex-wrap gap-2">
              {exercise.wordsToOrder
                .filter((w) => !orderedWords.includes(w))
                .map((w) => (
                  <button
                    key={w}
                    disabled={checked}
                    onClick={() => setOrderedWords((prev) => [...prev, w])}
                    className="px-3.5 py-2 rounded-xl bg-white border border-[#DCE6F5] hover:border-[#287CF5] text-[#0D2B6B] text-sm font-semibold cursor-pointer"
                  >
                    {w}
                  </button>
                ))}
            </div>
          </div>
        )}

        {/* Spelling */}
        {exercise.type === 'spelling' && (
          <input
            type="text"
            disabled={checked}
            value={typedAnswer}
            onChange={(e) => setTypedAnswer(e.target.value)}
            placeholder={isTr ? 'Kelimeyi İngilizce yaz...' : 'Type the English spelling...'}
            className={`w-full min-h-[50px] px-4 rounded-2xl border-2 bg-[#F4F8FD] text-[#0D2B6B] text-base font-semibold outline-none transition-colors ${
              checked
                ? isCorrect
                  ? 'border-[#16A34A] bg-[#DCFCE7]/50 lesson-answer-success'
                  : 'border-[#F59E0B] bg-[#FEF3C7]/40 lesson-answer-shake'
                : 'border-[#DCE6F5] focus:border-[#287CF5]'
            }`}
          />
        )}

        {/* Writing with Real Gemini Evaluation */}
        {exercise.type === 'writing' && (
          <div className="space-y-3">
            <textarea
              rows={4}
              disabled={checked}
              value={typedAnswer}
              onChange={(e) => setTypedAnswer(e.target.value)}
              placeholder={isTr ? 'Cümleni buraya yaz...' : 'Write your English answer here...'}
              className="w-full p-4 rounded-2xl border-2 border-[#DCE6F5] focus:border-[#287CF5] bg-[#F4F8FD] text-[#0D2B6B] text-sm outline-none resize-none"
            />
            {evalError && <p className="text-xs text-[#DC2626] font-medium">{evalError}</p>}
            {writingEval && (
              <div className="p-4 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40 space-y-2 text-sm">
                <div className="flex items-center justify-between font-bold text-[#0D2B6B]">
                  <span>{isTr ? 'AI Değerlendirme' : 'AI Evaluation'}</span>
                  <span className="tabular-nums text-[#287CF5]">{writingEval.score}/100</span>
                </div>
                <p className="text-[#0D2B6B]">
                  <strong>{isTr ? 'Doğal öneri:' : 'Suggested phrasing:'}</strong> {writingEval.correctedText}
                </p>
                <p className="text-xs text-[#52678E]">{isTr ? writingEval.feedbackTurkish : writingEval.feedback}</p>
              </div>
            )}
          </div>
        )}

        {/* Speaking / Pronunciation */}
        {(exercise.type === 'pronunciation' || exercise.type === 'speaking') && (
          <div className="space-y-4">
            <div className="flex flex-col items-center gap-3">
              {isSpeechRecognitionSupported() && (
                <button
                  type="button"
                  onClick={toggleMic}
                  disabled={checked}
                  className={`w-16 h-16 rounded-full flex items-center justify-center text-white shadow-md cursor-pointer transition-transform active:scale-95 ${
                    listening ? 'bg-[#DC2626]' : 'bg-[#287CF5] hover:bg-[#1D68D8]'
                  }`}
                  aria-label={listening ? 'Stop recording' : 'Start speaking'}
                >
                  {listening ? <MicOff className="w-7 h-7" /> : <Mic className="w-7 h-7" />}
                </button>
              )}
              <span className="text-xs text-[#52678E] text-center">
                {isSpeechRecognitionSupported()
                  ? listening
                    ? isTr
                      ? 'Dinleniyor... şimdi söyle'
                      : 'Listening... speak now'
                    : isTr
                      ? 'Mikrofona dokunup kelimeleri söyle (veya sesli tekrar edip aşağıdaki butona bas)'
                      : 'Tap the mic to speak (or practice aloud and tap the button below)'
                  : unit.cefr === 'Pre-A1'
                    ? isTr
                      ? 'Yukarıdan dinle, kelimeleri yüksek sesle tekrar et!'
                      : 'Listen above and repeat the words out loud!'
                    : isTr
                      ? 'Tarayıcı ses tanımayı desteklemiyor — aşağıya yazabilirsin'
                      : 'Browser speech recognition unavailable — type below instead'}
              </span>
            </div>

            {unit.cefr !== 'Pre-A1' && (
              <input
                type="text"
                disabled={checked}
                value={spokenText || typedAnswer}
                onChange={(e) => {
                  setSpokenText('');
                  setTypedAnswer(e.target.value);
                }}
                placeholder={isTr ? 'Algılanan metin veya kendi cümlen...' : 'Recognized speech or typed sentence...'}
                className="w-full min-h-[46px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm text-[#0D2B6B]"
              />
            )}

            {unit.cefr === 'Pre-A1' && spokenText && (
              <div className="p-3 rounded-xl bg-[#F4F8FD] border border-[#DCE6F5] text-center text-sm font-semibold text-[#0D2B6B]">
                {isTr ? 'Duyulan:' : 'Heard:'} “{spokenText}”
              </div>
            )}

            {unit.cefr === 'Pre-A1' && !checked && (
              <button
                type="button"
                onClick={() => {
                  if (recHandle) {
                    recHandle.stop();
                    setRecHandle(null);
                  }
                  setListening(false);
                  setIsCorrect(true);
                  setCorrectCount((c) => c + 1);
                  setChecked(true);
                  onAnswerSubmitted?.({
                    lessonId: lesson.id,
                    exerciseId: exercise.id,
                    exerciseOrder: index + 1,
                    submittedAnswer: 'oral_repeat_completed',
                    isCorrect: true,
                    responseTimeMs: Math.max(0, Date.now() - questionStartedAtRef.current),
                  });
                }}
                className="w-full min-h-[48px] rounded-2xl bg-[#19C6C5] hover:bg-[#13B0AF] text-white font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <CheckCircle2 className="w-5 h-5" />
                {isTr ? 'Sesli Tekrar Ettim!' : 'I Repeated It Aloud!'}
              </button>
            )}

            {clarityScore !== null && (
              <p className="text-xs font-semibold text-[#0D2B6B] text-center tabular-nums">
                {isTr ? 'Kelime netlik eşleşmesi:' : 'Word-match clarity:'} {clarityScore}%
              </p>
            )}
          </div>
        )}

        {/* Feedback Banner */}
        {checked && (
          <div
            className={`p-4 rounded-2xl flex items-start gap-3 ${
              isCorrect
                ? 'bg-[#DCFCE7] text-[#14532D] lesson-answer-success'
                : 'bg-[#FEF3C7] text-[#78350F] lesson-answer-shake'
            }`}
          >
            {isCorrect ? (
              <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-[#16A34A]" />
            ) : (
              <AlertCircle className="w-5 h-5 shrink-0 mt-0.5 text-[#D97706]" />
            )}
            <div className="space-y-1 text-sm">
              <p className="font-display font-bold">
                {isCorrect
                  ? isTr
                    ? 'Harika! Doğru cevap.'
                    : 'Great job! Correct!'
                  : isTr
                    ? 'Birlikte İnceleyelim'
                    : 'Let’s Review Together'}
              </p>
              <p className="text-xs leading-relaxed">
                {isTr ? exercise.explanationTr : exercise.explanationEn}
              </p>
              {!isCorrect && typeof exercise.answerKey === 'string' && exercise.answerKey.trim() && (() => {
                const answerMeta = getPreA1WordMeta(exercise.answerKey);
                const normalizedAnswer = normalizePreA1Word(exercise.answerKey);
                return (
                  <div className="mt-3 pt-3 border-t border-[#FDE68A] flex flex-wrap items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="text-[11px] font-semibold uppercase tracking-wide opacity-75">
                        {isTr ? 'Birlikte öğrenelim' : 'Let’s learn together'}
                      </p>
                      {answerMeta ? (
                        <div className="flex items-center gap-2 mt-1">
                          <div className="w-12 h-12 rounded-xl bg-white/70 border border-[#FCD34D] flex items-center justify-center overflow-hidden">
                            <WordIllustration word={normalizedAnswer} size="small" context={lesson.id} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-display text-base font-extrabold">{exercise.answerKey}</p>
                            <p className="text-xs opacity-80">{answerMeta.tr}</p>
                          </div>
                        </div>
                      ) : (
                        <p className="font-display text-base font-extrabold mt-1">{exercise.answerKey}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => void speakEnglish(exercise.answerKey!, state.profile.preferredTeacher, true).catch(() => undefined)}
                      className="min-h-[42px] px-3 rounded-xl bg-white/80 border border-[#FCD34D] inline-flex items-center gap-2 text-xs font-bold hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0D2B6B]"
                      aria-label={isTr ? 'Doğru cevabı dinle' : 'Listen to the correct answer'}
                    >
                      <Volume2 className="w-4 h-4" />
                      {isTr ? 'Dinle' : 'Listen'}
                    </button>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Action Button */}
        {exercise.type === 'model_learn' ? (
          <button
            type="button"
            onClick={completeModelStep}
            className="w-full min-h-[52px] rounded-2xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {index + 1 === lesson.exercises.length
              ? isTr
                ? 'Öğrendim, Tamamla'
                : 'Got It, Finish'
              : isTr
                ? 'Öğrendim, Devam Et'
                : 'Got It, Continue'}
            <ArrowRight className="w-5 h-5" />
          </button>
        ) : !checked ? (
          <button
            type="button"
            disabled={!canCheck || evalLoading}
            onClick={handleCheck}
            className="w-full min-h-[52px] rounded-2xl bg-[#287CF5] disabled:bg-[#C4D4EB] hover:bg-[#1D68D8] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
          >
            {evalLoading && <Loader2 className="w-5 h-5 animate-spin" />}
            {isTr ? 'Kontrol Et' : 'Check Answer'}
          </button>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {!isCorrect && (
              <button
                type="button"
                onClick={resetInputs}
                className="w-full min-h-[52px] rounded-2xl border-2 border-[#DCE6F5] bg-white hover:bg-[#F4F8FD] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                {isTr ? 'Bir Kez Daha Dene' : 'Try Once More'}
              </button>
            )}
            <button
              onClick={handleNext}
              className="w-full min-h-[52px] rounded-2xl bg-[#0D2B6B] hover:bg-[#173E8C] text-white font-display font-bold text-base inline-flex items-center justify-center gap-2 cursor-pointer transition-colors"
            >
              {index + 1 === lesson.exercises.length
                ? isTr
                  ? 'Sonuçları Gör'
                  : 'View Results'
                : isTr
                  ? 'Devam Et'
                  : 'Continue'}
              <ArrowRight className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function AnimatedXpValue({ targetXp }: { targetXp: number }) {
  const [displayXp, setDisplayXp] = useState(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || targetXp <= 0) {
      setDisplayXp(targetXp);
      return;
    }

    let rafId = 0;
    const duration = 700;
    const start = performance.now();

    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplayXp(Math.round(targetXp * eased));
      if (progress < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };

    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [targetXp]);

  return <>{displayXp}</>;
}
