import { useState, useRef, useEffect } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  Languages,
  FileText,
  Compass,
  MessageSquare,
  AudioWaveform,
  Loader2,
  AlertCircle,
  CheckCircle2,
  RotateCcw,
} from 'lucide-react';
import type {
  AdventureScenario,
  GuidedAdventureMission,
  LearnerState,
  PronunciationRecord,
  SpeakingMessage,
  SpeakingSessionRecord,
  TeacherId,
} from '../types';
import { TEACHERS } from '../data/assets';
import { ADVENTURE_SCENARIOS, PRONUNCIATION_DRILLS } from '../data/gamification';
import { GUIDED_ADVENTURE_MISSIONS } from '../data/guidedMissions';
import { WordIllustration } from './WordIllustration';
import { CelebrationBurst } from './CelebrationBurst';
import { playCelebrationSound, playCorrectSound, playRetrySound } from '../lib/soundFx';
import {
  ApiClientError,
  evaluatePronunciationAudio,
  transcribeSpeechAudio,
  fetchAiUsage,
  sendTeacherChat,
  summarizeConversationWithAi,
  type AiUsageStatus,
} from '../lib/api';
import {
  computeWordMatchClarity,
  isAudioRecordingSupported,
  speakEnglish,
  startAudioRecording,
  stopAllSpeech,
  subscribeSpeakingState,
  type AudioRecordingHandle,
} from '../lib/speech';
import { ResilientImage } from './Brand';
import { OgoCharacter, type OgoState } from './OgoCharacter';

interface SpeakStudioProps {
  state: LearnerState;
  initialTeacher?: TeacherId;
  onSelectTeacher: (teacherId: TeacherId) => void;
  onSaveSession: (session: SpeakingSessionRecord) => void;
  onSavePronunciation: (rec: Omit<PronunciationRecord, 'id' | 'createdAt'>) => void;
  onSpeakingTurn: (xp: number) => void;
  onCompleteGuidedMission?: (missionId: string, xpReward: number) => void;
}

export function SpeakStudio({
  state,
  initialTeacher,
  onSelectTeacher,
  onSaveSession,
  onSavePronunciation,
  onSpeakingTurn,
  onCompleteGuidedMission,
}: SpeakStudioProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [mode, setMode] = useState<'conversation' | 'adventure' | 'pronunciation'>('conversation');
  const [teacherId, setTeacherId] = useState<TeacherId>(initialTeacher || state.profile.preferredTeacher);
  const [activeScenario, setActiveScenario] = useState<AdventureScenario | null>(null);
  const [activeMission, setActiveMission] = useState<GuidedAdventureMission | null>(null);
  const [missionStepIdx, setMissionStepIdx] = useState(0);
  const [missionDone, setMissionDone] = useState(false);
  const [missionFeedback, setMissionFeedback] = useState<string | null>(null);

  const [messages, setMessages] = useState<SpeakingMessage[]>(() => {
    const t = TEACHERS[initialTeacher || state.profile.preferredTeacher];
    return [
      {
        id: 'welcome-1',
        role: 'teacher',
        text: t.greetingEn,
        turkishTranslation: t.greetingTr,
        timestamp: new Date().toISOString(),
      },
    ];
  });
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [showTranslations, setShowTranslations] = useState(state.profile.supportTurkish);
  const [preferAiVoice, setPreferAiVoice] = useState(true);
  const [listening, setListening] = useState(false);
  const [recHandle, setRecHandle] = useState<AudioRecordingHandle | null>(null);
  const [summaryData, setSummaryData] = useState<SpeakingSessionRecord['summary'] | null>(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [usage, setUsage] = useState<AiUsageStatus | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [greetingPulse, setGreetingPulse] = useState(true);

  // Pronunciation drill state
  const [drillIdx, setDrillIdx] = useState(0);
  const [drillInput, setDrillInput] = useState('');
  const [drillResult, setDrillResult] = useState<{
    score: number;
    matched: string[];
    missed: string[];
    phonemeScore?: number;
    fluencyScore?: number;
    stressScore?: number;
    wpm?: number;
    feedback?: string;
    isAcoustic?: boolean;
  } | null>(null);
  const [acousticRecording, setAcousticRecording] = useState(false);
  const [acousticEvaluating, setAcousticEvaluating] = useState(false);
  const [acousticHandle, setAcousticHandle] = useState<AudioRecordingHandle | null>(null);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const activeTeacher = TEACHERS[teacherId];

  useEffect(() => {
    return subscribeSpeakingState(setIsSpeaking);
  }, []);

  useEffect(() => {
    if (!greetingPulse) return;
    const t = window.setTimeout(() => setGreetingPulse(false), 2600);
    return () => window.clearTimeout(t);
  }, [greetingPulse]);

  useEffect(() => {
    if (initialTeacher && initialTeacher !== teacherId) {
      switchTeacher(initialTeacher);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTeacher]);

  useEffect(() => {
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  useEffect(() => {
    fetchAiUsage().then(setUsage).catch(() => {});
  }, []);

  function switchTeacher(
    nextId: TeacherId,
    scenario: AdventureScenario | null = null,
    previewVoice = false
  ) {
    stopAllSpeech();
    setTeacherId(nextId);
    onSelectTeacher(nextId);
    setGreetingPulse(true);
    setActiveScenario(scenario);
    setSummaryData(null);
    setErrorMsg(null);
    const t = TEACHERS[nextId];
    const lineEn = scenario ? scenario.openingLineEn : t.greetingEn;
    setMessages([
      {
        id: 'msg-' + Date.now(),
        role: 'teacher',
        text: lineEn,
        turkishTranslation: scenario ? scenario.openingLineTr : t.greetingTr,
        timestamp: new Date().toISOString(),
      },
    ]);
    if (previewVoice) {
      void speakEnglish(lineEn, nextId, preferAiVoice);
    }
  }

  async function handleSendMessage(overrideText?: string) {
    const text = (overrideText ?? input).trim();
    if (!text || loading) return;

    setErrorMsg(null);
    const userMsg: SpeakingMessage = {
      id: 'u-' + Date.now(),
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const response = await sendTeacherChat({
        teacherId,
        cefrLevel: state.profile.currentLevel,
        ageGroup: state.profile.ageGroup,
        goal: state.profile.goal,
        uiLang: state.profile.uiLang,
        supportTurkish: state.profile.supportTurkish,
        scenarioTitle: activeScenario?.titleEn,
        scenarioGoal: activeScenario?.goalEn,
        weakAreas: state.weakAreas,
        history: messages.map((m) => ({ role: m.role, text: m.text })),
        userMessage: text,
      });

      const teacherMsg: SpeakingMessage = {
        id: 't-' + Date.now(),
        role: 'teacher',
        text: response.reply,
        turkishTranslation: response.turkishTranslation,
        grammarCorrection: response.grammarCorrection,
        betterExpression: response.betterExpression,
        vocabularySuggestions: response.vocabularySuggestions,
        encouragement: response.encouragement,
        timestamp: new Date().toISOString(),
      };

      const updated = [...nextHistory, teacherMsg];
      setMessages(updated);
      onSpeakingTurn(10);
      fetchAiUsage().then(setUsage).catch(() => {});
      speakEnglish(response.reply, teacherId, preferAiVoice);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMsg(isTr ? err.errorTr : err.message);
      } else {
        setErrorMsg(
          isTr
            ? 'AI öğretmen servisine ulaşılamadı. Lütfen tekrar deneyin.'
            : 'Could not reach the AI teacher service. Please try again.'
        );
      }
    } finally {
      setLoading(false);
    }
  }

  function handleMissionStepInput(rawText: string) {
    if (!activeMission || missionDone) return;
    const step = activeMission.steps[missionStepIdx];
    if (!step) return;
    const normalized = rawText.trim().toLowerCase();
    const matched = step.acceptedKeywords.some((kw) => normalized.includes(kw.toLowerCase()));
    if (!matched) {
      playRetrySound();
      setMissionFeedback(
        isTr
          ? `Harika deneme! Şu kelimelerden birini söylemeyi dene: ${step.hintWords.join(', ')}`
          : `Nice try! Try using one of these words: ${step.hintWords.join(', ')}`
      );
      return;
    }
    setMissionFeedback(isTr ? step.teacherSuccessTr : step.teacherSuccessEn);
    void speakEnglish(step.teacherSuccessEn, activeMission.teacherId, preferAiVoice).catch(() => undefined);
    onSpeakingTurn(8);

    if (missionStepIdx + 1 >= activeMission.steps.length) {
      playCelebrationSound();
      setMissionDone(true);
      onCompleteGuidedMission?.(activeMission.id, activeMission.xpReward);
    } else {
      playCorrectSound();
      window.setTimeout(() => {
        setMissionStepIdx((i) => i + 1);
      }, 900);
    }
  }

  async function handleGenerateSummary() {
    if (messages.length < 2 || summaryLoading) return;
    setSummaryLoading(true);
    setErrorMsg(null);
    try {
      const result = await summarizeConversationWithAi({
        teacherId,
        cefrLevel: state.profile.currentLevel,
        scenarioTitle: activeScenario?.titleEn,
        messages: messages.map((m) => ({ role: m.role, text: m.text })),
      });
      setSummaryData(result);
      onSaveSession({
        id: 'sess-' + Date.now(),
        teacherId,
        mode: activeScenario ? 'adventure' : 'conversation',
        scenarioId: activeScenario?.id,
        scenarioTitle: activeScenario?.titleEn,
        messages,
        summary: result,
        createdAt: new Date().toISOString(),
      });
    } catch (err) {
      if (err instanceof ApiClientError) {
        setErrorMsg(isTr ? err.errorTr : err.message);
      } else {
        setErrorMsg(isTr ? 'Sohbet özeti oluşturulamadı.' : 'Unable to generate summary.');
      }
    } finally {
      setSummaryLoading(false);
    }
  }

  async function toggleVoiceInput(forDrill = false) {
    if (listening && recHandle) {
      recHandle.stop();
      setListening(false);
      setRecHandle(null);
      return;
    }
    if (!isAudioRecordingSupported()) {
      setErrorMsg(isTr
        ? 'Bu cihazda mikrofon kaydı kullanılamıyor. Mikrofon iznini ve cihaz ayarlarını kontrol edin.'
        : 'Microphone recording is unavailable on this device. Check microphone permission and device settings.');
      return;
    }

    setErrorMsg(null);
    setListening(true);
    const handle = await startAudioRecording({
      maxDurationMs: 15_000,
      onError: (msg) => {
        setErrorMsg(msg);
        setListening(false);
        setRecHandle(null);
      },
      onRecorded: async (audioBase64, mimeType) => {
        setListening(false);
        setRecHandle(null);
        try {
          const result = await transcribeSpeechAudio({ audioBase64, mimeType });
          if (forDrill) {
            setDrillInput(result.transcript);
            checkDrill(result.transcript);
          } else {
            setInput((current) => current ? `${current} ${result.transcript}`.trim() : result.transcript);
          }
          fetchAiUsage().then(setUsage).catch(() => {});
        } catch (err) {
          if (err instanceof ApiClientError) {
            setErrorMsg(isTr ? err.errorTr : err.message);
          } else {
            setErrorMsg(isTr
              ? 'Konuşma metne dönüştürülemedi. Lütfen tekrar deneyin.'
              : 'Speech could not be transcribed. Please try again.');
          }
        }
      },
    });
    if (handle) setRecHandle(handle);
    else setListening(false);
  }

  function checkDrill(overrideText?: string) {
    const drill = PRONUNCIATION_DRILLS[drillIdx];
    const spoken = (overrideText ?? drillInput).trim();
    if (!spoken) return;
    const result = computeWordMatchClarity(drill.text, spoken);
    setDrillResult({ score: result.score, matched: result.matchedWords, missed: result.missedWords });
    onSavePronunciation({
      targetText: drill.text,
      recognizedText: spoken,
      clarityScore: result.score,
      method: result.method,
      acousticAvailable: result.acousticAvailable,
      feedbackEn:
        result.score >= 80
          ? 'Strong transcript word match!'
          : result.missedWords.length > 0
            ? `Practice speaking clearly on: ${result.missedWords.join(', ')}.`
            : 'Read steadily and try again.',
      feedbackTr:
        result.score >= 80
          ? 'Çok iyi kelime eşleşmesi!'
          : result.missedWords.length > 0
            ? `Şu kelimeleri daha net telaffuz etmeyi dene: ${result.missedWords.join(', ')}.`
            : 'Daha sakin okuyarak tekrar dene.',
    });
  }

  async function toggleAcousticRecording() {
    if (acousticRecording && acousticHandle) {
      acousticHandle.stop();
      setAcousticRecording(false);
      return;
    }
    if (acousticEvaluating) return;

    setErrorMsg(null);
    setAcousticRecording(true);
    const drill = PRONUNCIATION_DRILLS[drillIdx];
    const handle = await startAudioRecording({
      maxDurationMs: 10_000,
      onError: (msg) => {
        setErrorMsg(msg);
        setAcousticRecording(false);
      },
      onRecorded: async (audioBase64, mimeType) => {
        setAcousticRecording(false);
        setAcousticEvaluating(true);
        try {
          const res = await evaluatePronunciationAudio({
            audioBase64,
            mimeType,
            targetText: drill.text,
            cefrLevel: state.profile.currentLevel,
          });
          setDrillInput(res.recognizedText);
          setDrillResult({
            score: res.clarityScore,
            matched: [],
            missed: res.missedWords,
            phonemeScore: res.phonemeScore,
            fluencyScore: res.fluencyScore,
            stressScore: res.stressScore,
            wpm: res.wpm,
            feedback: isTr ? res.feedbackTurkish : res.feedbackEn,
            isAcoustic: true,
          });
          onSavePronunciation({
            targetText: drill.text,
            recognizedText: res.recognizedText,
            clarityScore: res.clarityScore,
            phonemeScore: res.phonemeScore,
            fluencyScore: res.fluencyScore,
            stressScore: res.stressScore,
            wpm: res.wpm,
            method: 'acoustic_provider',
            acousticAvailable: true,
            feedbackEn: res.feedbackEn,
            feedbackTr: res.feedbackTurkish,
          });
          onSpeakingTurn(10);
        } catch (err) {
          if (err instanceof ApiClientError) {
            setErrorMsg(isTr ? err.errorTr : err.message);
          } else {
            setErrorMsg(isTr ? 'Akustik ses analizi tamamlanamadı.' : 'Acoustic audio evaluation failed.');
          }
        } finally {
          setAcousticEvaluating(false);
        }
      },
    });
    if (handle) setAcousticHandle(handle);
    else setAcousticRecording(false);
  }

  const currentDrill = PRONUNCIATION_DRILLS[drillIdx];

  return (
    <div className="space-y-6">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B6B]">
            {isTr ? 'AI Konuşma Stüdyosu' : 'AI Speaking Studio'}
          </h1>
          <p className="text-sm text-[#52678E] mt-1">
            {isTr
              ? 'Gerçek sohbet, macera senaryoları ve telaffuz netlik kontrolü.'
              : 'Text & speech-to-text conversation powered by server-side Gemini AI with browser voice fallback.'}
          </p>
        </div>

        <div className="inline-flex p-1 bg-white border border-[#DCE6F5] rounded-2xl gap-1 self-start sm:self-auto">
          {[
            { id: 'conversation' as const, label: isTr ? 'Sohbet' : 'Conversation', icon: MessageSquare },
            { id: 'adventure' as const, label: isTr ? 'Macera' : 'Adventure', icon: Compass },
            { id: 'pronunciation' as const, label: isTr ? 'Telaffuz' : 'Pronunciation', icon: AudioWaveform },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = mode === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setMode(tab.id)}
                className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  active ? 'bg-[#0D2B6B] text-white' : 'text-[#52678E] hover:text-[#0D2B6B]'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {mode === 'adventure' && (
        <div className="space-y-6">
          {/* Guided Structured Voice Missions */}
          {activeMission ? (() => {
            const step = activeMission.steps[missionStepIdx];
            return (
              <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5 max-w-2xl mx-auto">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold text-[#287CF5]">
                      {isTr ? 'Görevli Macera' : 'Guided Mission'} · {Math.min(missionStepIdx + 1, activeMission.steps.length)}/{activeMission.steps.length}
                    </p>
                    <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
                      {isTr ? activeMission.titleTr : activeMission.titleEn}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveMission(null);
                      setMissionStepIdx(0);
                      setMissionDone(false);
                      setMissionFeedback(null);
                    }}
                    className="text-xs font-semibold text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
                  >
                    {isTr ? 'Listeye Dön' : 'Back'}
                  </button>
                </div>

                {missionDone ? (
                  <div className="rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40 p-6 text-center space-y-3">
                    <CelebrationBurst active />
                    <CheckCircle2 className="w-10 h-10 text-[#16A34A] mx-auto" />
                    <h3 className="font-display text-xl font-bold text-[#0D2B6B]">
                      {isTr ? 'Görevi Tamamladın!' : 'Mission Complete!'}
                    </h3>
                    <p className="text-sm text-[#52678E]">
                      {isTr
                        ? `+${activeMission.xpReward} XP kazandın. Tüm adımları cesurca söyledin!`
                        : `You earned +${activeMission.xpReward} XP and completed every step!`}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        setActiveMission(null);
                        setMissionStepIdx(0);
                        setMissionDone(false);
                        setMissionFeedback(null);
                      }}
                      className="min-h-[44px] px-5 rounded-xl bg-[#FFAB45] text-[#0D2B6B] font-bold text-sm cursor-pointer"
                    >
                      {isTr ? 'Yeni Görev Seç' : 'Choose Another Mission'}
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] p-5 space-y-2 text-center">
                      <p className="font-display text-lg font-bold text-[#0D2B6B]">
                        {isTr ? step.promptTr : step.promptEn}
                      </p>
                      <button
                        type="button"
                        onClick={() => void speakEnglish(step.promptEn, activeMission.teacherId, preferAiVoice).catch(() => undefined)}
                        className="min-h-[38px] px-4 rounded-xl bg-white border border-[#DCE6F5] text-xs font-semibold text-[#287CF5] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <Volume2 className="w-4 h-4" />
                        {isTr ? 'Görevi Dinle' : 'Hear Prompt'}
                      </button>
                    </div>

                    <div className="flex flex-wrap justify-center gap-3">
                      {step.hintWords.map((word) => (
                        <button
                          key={word}
                          type="button"
                          onClick={() => {
                            void speakEnglish(word, activeMission.teacherId, preferAiVoice).catch(() => undefined);
                            handleMissionStepInput(word);
                          }}
                          className="bg-white hover:bg-[#EAF2FD] rounded-2xl border border-[#DCE6F5] p-3 flex flex-col items-center gap-1.5 cursor-pointer min-w-[96px]"
                        >
                          <WordIllustration word={word} size="small" className="w-16 h-16" context={activeMission.id} />
                          <span className="font-display font-bold text-xs text-[#0D2B6B]">{word}</span>
                        </button>
                      ))}
                    </div>

                    <div className="flex justify-center">
                      <button
                        type="button"
                        onClick={() => handleMissionStepInput(step.sampleReplyEn)}
                        className="min-h-[42px] px-4 rounded-xl bg-[#EAF2FD] hover:bg-[#D5E6FB] text-[#0D2B6B] text-xs font-bold cursor-pointer"
                      >
                        {isTr ? `Örnek Cümleyle Söyle: "${step.sampleReplyEn}"` : `Say: "${step.sampleReplyEn}"`}
                      </button>
                    </div>

                    {missionFeedback && (
                      <div className="p-3.5 rounded-xl bg-[#E6F9F9] border border-[#19C6C5]/40 text-xs font-semibold text-[#0D2B6B] text-center">
                        {missionFeedback}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })() : (
            <div className="space-y-3">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
                    {isTr
                      ? `Görevli Maceralar (${GUIDED_ADVENTURE_MISSIONS.length})`
                      : `Guided Voice Missions (${GUIDED_ADVENTURE_MISSIONS.length})`}
                  </h2>
                  <p className="text-xs text-[#52678E]">
                    {isTr
                      ? 'Görsel ipuçlu 3 adımlı kısa görevlerle cesurca konuşma pratiği yap.'
                      : 'Build speaking confidence with visual 3-step mini quests.'}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#52678E] tabular-nums">
                  {state.completedGuidedMissionIds.length} / {GUIDED_ADVENTURE_MISSIONS.length}{' '}
                  {isTr ? 'tamamlandı' : 'done'}
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {GUIDED_ADVENTURE_MISSIONS.map((gm) => {
                  const completed = state.completedGuidedMissionIds.includes(gm.id);
                  const gmTeacher = TEACHERS[gm.teacherId];
                  return (
                    <div
                      key={gm.id}
                      className={`bg-white rounded-3xl border p-5 flex flex-col justify-between gap-4 ${
                        completed ? 'border-[#19C6C5]' : 'border-[#DCE6F5]'
                      }`}
                    >
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-xs text-[#52678E]">
                          <span>{gmTeacher.name} · {gm.steps.length} {isTr ? 'adım' : 'steps'}</span>
                          <span className="font-semibold text-[#0D2B6B]">{completed ? (isTr ? 'Tamamlandı' : 'Done') : `+${gm.xpReward} XP`}</span>
                        </div>
                        <h3 className="font-display font-bold text-base text-[#0D2B6B]">
                          {isTr ? gm.titleTr : gm.titleEn}
                        </h3>
                        <p className="text-xs text-[#52678E] leading-relaxed">
                          {isTr ? gm.goalTr : gm.goalEn}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setActiveMission(gm);
                          setMissionStepIdx(0);
                          setMissionDone(false);
                          setMissionFeedback(null);
                          void speakEnglish(gm.introEn, gm.teacherId, preferAiVoice).catch(() => undefined);
                        }}
                        className="w-full min-h-[44px] rounded-xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-bold text-xs cursor-pointer"
                      >
                        {completed ? (isTr ? 'Tekrar Oyna' : 'Play Again') : (isTr ? 'Görevi Başlat' : 'Start Mission')}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Open Roleplay Scenarios */}
          <div className="space-y-3 pt-2">
            <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
              {isTr ? 'Serbest Sohbet Senaryoları' : 'Open Chat Scenarios'}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {ADVENTURE_SCENARIOS.map((sc) => {
                const scTeacher = TEACHERS[sc.teacherId];
                return (
                  <div
                    key={sc.id}
                    className="bg-white rounded-3xl border border-[#DCE6F5] p-5 flex flex-col justify-between gap-4 hover:border-[#287CF5]/60 transition-colors"
                  >
                    <div className="space-y-3">
                      <div className="flex items-center gap-3">
                        {sc.teacherId === 'ogo' ? (
                          <OgoCharacter
                            state="greeting"
                            size="xs"
                            uiLang={state.profile.uiLang}
                            alt={scTeacher.name}
                            className="shrink-0"
                          />
                        ) : (
                          <ResilientImage
                            src={scTeacher.avatar}
                            alt={scTeacher.name}
                            className="w-12 h-12 rounded-xl object-cover object-top bg-[#FFFDF7] shrink-0"
                          />
                        )}
                        <div>
                          <p className="text-xs text-[#287CF5] font-semibold">
                            {sc.level} · {scTeacher.name}
                          </p>
                          <h3 className="font-display font-bold text-base text-[#0D2B6B]">
                            {isTr ? sc.titleTr : sc.titleEn}
                          </h3>
                        </div>
                      </div>
                      <p className="text-xs text-[#52678E] leading-relaxed">
                        {isTr ? sc.goalTr : sc.goalEn}
                      </p>
                    </div>
                    <button
                      onClick={() => {
                        switchTeacher(sc.teacherId, sc);
                        setMode('conversation');
                      }}
                      className="w-full min-h-[44px] rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-semibold text-sm cursor-pointer"
                    >
                      {isTr ? 'Senaryoyu Başlat' : 'Start Scenario'}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {mode === 'pronunciation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 space-y-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#287CF5]">
                {currentDrill.level} · {drillIdx + 1} / {PRONUNCIATION_DRILLS.length}
              </span>
              <span className="text-xs text-[#52678E]">
                {isAudioRecordingSupported()
                  ? isTr
                    ? 'AI Akustik Fonem & Akıcılık Analizi'
                    : 'AI Acoustic Phoneme & Fluency Check'
                  : isTr
                    ? 'Kelime eşleşme netlik kontrolü'
                    : 'Word-match clarity check'}
              </span>
            </div>

            <div className="p-5 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              {teacherId === 'ogo' ? (
                <OgoCharacter
                  state={
                    isSpeaking
                      ? 'speaking'
                      : listening || acousticRecording || acousticEvaluating
                        ? 'thinking'
                        : drillResult
                          ? drillResult.score >= 80
                            ? 'happy'
                            : 'encouraging'
                          : 'idle'
                  }
                  size="md"
                  interactive
                  uiLang={state.profile.uiLang}
                  alt="Ogo"
                  className="shrink-0"
                />
              ) : (
                <ResilientImage
                  src={activeTeacher.avatar}
                  alt={activeTeacher.name}
                  className={`w-16 h-16 rounded-2xl object-cover bg-white shrink-0 border-2 transition-transform duration-200 ${
                    isSpeaking ? 'border-[#19C6C5] scale-[1.03]' : 'border-[#DCE6F5]'
                  }`}
                />
              )}
              <div className="space-y-1.5 min-w-0 flex-1">
                <p className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B]">
                  {currentDrill.text}
                </p>
                <p className="text-sm text-[#52678E]">{currentDrill.tr}</p>
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3">
              <button
                onClick={() => speakEnglish(currentDrill.text, teacherId, preferAiVoice)}
                className="min-h-[48px] px-5 rounded-2xl bg-[#EAF2FD] hover:bg-[#D5E6FB] text-[#0D2B6B] font-semibold text-sm inline-flex items-center gap-2 cursor-pointer"
              >
                <Volume2 className="w-5 h-5 text-[#287CF5]" />
                {isTr ? 'Örneği Dinle' : 'Hear Example'}
              </button>
              {isAudioRecordingSupported() && (
                <button
                  onClick={() => void toggleAcousticRecording()}
                  disabled={acousticEvaluating}
                  className={`min-h-[48px] px-6 rounded-2xl text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer disabled:opacity-60 ${
                    acousticRecording ? 'bg-[#DC2626]' : 'bg-[#0D2B6B] hover:bg-[#173D8F]'
                  }`}
                >
                  {acousticEvaluating ? (
                    <Loader2 className="w-5 h-5 animate-spin" />
                  ) : acousticRecording ? (
                    <MicOff className="w-5 h-5" />
                  ) : (
                    <AudioWaveform className="w-5 h-5" />
                  )}
                  {acousticEvaluating
                    ? isTr
                      ? 'Analiz Ediliyor…'
                      : 'Analyzing…'
                    : acousticRecording
                      ? isTr
                        ? 'Kaydı Bitir ve Analiz Et'
                        : 'Stop & Analyze Audio'
                      : isTr
                        ? 'Sesli Analiz Başlat'
                        : 'AI Acoustic Check'}
                </button>
              )}
              <button
                onClick={() => toggleVoiceInput(true)}
                className={`min-h-[48px] px-5 rounded-2xl text-white font-semibold text-sm inline-flex items-center gap-2 cursor-pointer ${
                  listening ? 'bg-[#DC2626]' : 'bg-[#287CF5] hover:bg-[#1D68D8]'
                }`}
              >
                {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
                {listening ? (isTr ? 'Durdur' : 'Stop') : isTr ? 'Hızlı Dikte' : 'Quick Dictate'}
              </button>
            </div>

            {errorMsg && (
              <div className="p-3 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs text-[#991B1B] flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex gap-2">
              <input
                type="text"
                value={drillInput}
                onChange={(e) => setDrillInput(e.target.value)}
                placeholder={isTr ? 'Algılanan metin veya kendi denemen...' : 'Recognized speech or typed practice...'}
                className="flex-1 min-h-[46px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] text-sm"
              />
              <button
                onClick={() => checkDrill()}
                className="min-h-[46px] px-5 rounded-xl bg-[#0D2B6B] text-white font-semibold text-sm cursor-pointer"
              >
                {isTr ? 'Kontrol Et' : 'Check'}
              </button>
            </div>

            {drillResult && (
              <div className="p-4 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40 space-y-3 text-sm">
                <div className="flex items-center justify-between font-bold text-[#0D2B6B]">
                  <span>
                    {drillResult.isAcoustic
                      ? isTr
                        ? 'AI Akustik Telaffuz Skoru'
                        : 'AI Acoustic Score'
                      : isTr
                        ? 'Kelime Eşleşme Skoru'
                        : 'Word-Match Clarity'}
                  </span>
                  <span className="tabular-nums text-[#287CF5]">{drillResult.score}%</span>
                </div>
                {drillResult.isAcoustic && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                    <div className="rounded-xl bg-white p-2.5 border border-[#DCE6F5]">
                      <p className="text-[#52678E]">{isTr ? 'Fonem' : 'Phoneme'}</p>
                      <p className="font-bold text-[#0D2B6B] tabular-nums">{drillResult.phonemeScore ?? 0}%</p>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 border border-[#DCE6F5]">
                      <p className="text-[#52678E]">{isTr ? 'Akıcılık' : 'Fluency'}</p>
                      <p className="font-bold text-[#0D2B6B] tabular-nums">{drillResult.fluencyScore ?? 0}%</p>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 border border-[#DCE6F5]">
                      <p className="text-[#52678E]">{isTr ? 'Vurgu' : 'Stress'}</p>
                      <p className="font-bold text-[#0D2B6B] tabular-nums">{drillResult.stressScore ?? 0}%</p>
                    </div>
                    <div className="rounded-xl bg-white p-2.5 border border-[#DCE6F5]">
                      <p className="text-[#52678E]">{isTr ? 'Hız' : 'Speed'}</p>
                      <p className="font-bold text-[#0D2B6B] tabular-nums">{drillResult.wpm ?? 100} WPM</p>
                    </div>
                  </div>
                )}
                {drillResult.feedback && (
                  <p className="text-xs text-[#0D2B6B] leading-relaxed">{drillResult.feedback}</p>
                )}
                {drillResult.missed.length > 0 && (
                  <p className="text-xs text-[#52678E]">
                    {isTr ? 'Tekrar dene:' : 'Focus words:'} <strong>{drillResult.missed.join(', ')}</strong>
                  </p>
                )}
              </div>
            )}

            <div className="p-3 rounded-xl bg-[#F4F8FD] text-xs text-[#52678E]">
              {isTr
                ? 'Sesli Analiz mikrofon kaydını sunucu tarafında Gemini akustik modeline göndererek fonem, vurgu ve akıcılık ölçer.'
                : 'AI Acoustic Check sends recorded microphone audio to server-side Gemini audio scoring for phoneme, stress, and fluency feedback.'}
            </div>

            <div className="flex justify-between pt-1">
              <button
                onClick={() => {
                  setDrillIdx((i) => (i === 0 ? PRONUNCIATION_DRILLS.length - 1 : i - 1));
                  setDrillInput('');
                  setDrillResult(null);
                }}
                className="text-sm font-semibold text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
              >
                {isTr ? 'Önceki Cümle' : 'Previous'}
              </button>
              <button
                onClick={() => {
                  setDrillIdx((i) => (i + 1) % PRONUNCIATION_DRILLS.length);
                  setDrillInput('');
                  setDrillResult(null);
                }}
                className="text-sm font-semibold text-[#287CF5] hover:underline cursor-pointer"
              >
                {isTr ? 'Sonraki Cümle' : 'Next Phrase'}
              </button>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
            <h3 className="font-display text-lg font-bold text-[#0D2B6B]">
              {isTr ? 'Telaffuz Geçmişi' : 'Assessment History'}
            </h3>
            {state.pronunciationHistory.length === 0 ? (
              <p className="text-sm text-[#52678E]">
                {isTr ? 'Henüz kayıt yok. İlk cümleyi oku!' : 'No attempts recorded yet. Try your first phrase!'}
              </p>
            ) : (
              <div className="divide-y divide-[#DCE6F5]/70">
                {state.pronunciationHistory.slice(0, 8).map((rec) => (
                  <div key={rec.id} className="py-3 first:pt-0 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-sm font-semibold text-[#0D2B6B] truncate">{rec.targetText}</p>
                      <span className="text-xs font-bold text-[#287CF5] tabular-nums shrink-0">{rec.clarityScore}%</span>
                    </div>
                    <p className="text-xs text-[#52678E] truncate">"{rec.recognizedText}"</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {mode === 'conversation' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Large Portrait Teacher Stage & Controls (faithful to Reference Phone #5) */}
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-white rounded-3xl border border-[#DCE6F5] overflow-hidden shadow-sm">
              {/* Live Teacher Stage */}
              {teacherId === 'ogo' ? (() => {
                const ogoState: OgoState = isSpeaking
                  ? 'speaking'
                  : loading || listening
                    ? 'thinking'
                    : greetingPulse
                      ? 'greeting'
                      : 'idle';
                const moodBubble = isSpeaking
                  ? isTr
                    ? 'Dinle…'
                    : 'Speaking…'
                  : loading
                    ? isTr
                      ? 'Düşünüyor…'
                      : 'Thinking…'
                    : listening
                      ? isTr
                        ? 'Dinliyorum!'
                        : 'Listening!'
                      : null;

                return (
                  <div className="relative pt-7 pb-5 px-4 bg-gradient-to-b from-[#EAF2FD] via-[#F4F8FD] to-white flex flex-col items-center text-center border-b border-[#DCE6F5]/70">
                    <OgoCharacter
                      state={ogoState}
                      size="xl"
                      interactive
                      uiLang={state.profile.uiLang}
                      alt={activeTeacher.name}
                      message={moodBubble}
                    />
                    <div className="mt-3">
                      <h2 className="font-display text-lg font-bold leading-tight text-[#0D2B6B]">
                        {isTr ? `${activeTeacher.name} ile Konuşma` : `Chat with ${activeTeacher.name}`}
                      </h2>
                      <p className="text-xs text-[#52678E] mt-0.5">
                        {state.profile.currentLevel} · {activeScenario ? (isTr ? activeScenario.titleTr : activeScenario.titleEn) : isTr ? activeTeacher.badgeLabelTr : activeTeacher.badgeLabelEn}
                      </p>
                    </div>
                  </div>
                );
              })() : (
                <div className="relative aspect-[4/3.6] bg-gradient-to-b from-[#EAF2FD] to-[#D5E6FB]">
                  <ResilientImage
                    src={activeTeacher.avatar}
                    alt={activeTeacher.name}
                    className={`w-full h-full object-cover object-top transition-transform duration-300 ${
                      isSpeaking ? 'scale-[1.03]' : ''
                    }`}
                    fallbackLabel={activeTeacher.name}
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#0D2B6B]/85 via-[#0D2B6B]/40 to-transparent p-4 text-white">
                    <h2 className="font-display text-lg font-bold leading-tight">
                      {isTr ? `${activeTeacher.name} ile Konuşma` : `Chat with ${activeTeacher.name}`}
                    </h2>
                    <p className="text-xs text-white/85 mt-0.5">
                      {state.profile.currentLevel} · {activeScenario ? (isTr ? activeScenario.titleTr : activeScenario.titleEn) : isTr ? activeTeacher.badgeLabelTr : activeTeacher.badgeLabelEn}
                    </p>
                  </div>
                </div>
              )}

              <div className="p-4 space-y-4">
                {/* Audio Waveform Bar */}
                <div className="h-14 rounded-2xl bg-[#287CF5] px-4 flex items-center justify-center gap-1.5 shadow-inner">
                  {[0.4, 0.7, 1, 0.6, 0.9, 0.5, 1, 0.8, 0.45, 0.85, 0.6, 0.95, 0.5].map((h, i) => (
                    <span
                      key={i}
                      className={`w-1.5 rounded-full bg-white ${loading || listening || isSpeaking ? 'animate-wave-bar' : 'opacity-70'}`}
                      style={{ height: `${h * 34}px`, animationDelay: `${i * 0.08}s` }}
                    />
                  ))}
                </div>

                {/* Compact Teacher Switcher */}
                <div className="grid grid-cols-3 gap-2">
                  {(['ogo', 'emma', 'alex'] as TeacherId[]).map((id) => {
                    const t = TEACHERS[id];
                    const active = teacherId === id;
                    return (
                      <button
                        key={id}
                        onClick={() => switchTeacher(id, null, true)}
                        className={`p-2 rounded-2xl border-2 flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                          active ? 'border-[#287CF5] bg-[#EAF2FD]/70' : 'border-[#DCE6F5] hover:bg-[#F4F8FD]'
                        }`}
                      >
                        {id === 'ogo' ? (
                          <OgoCharacter
                            state={active ? (isSpeaking ? 'speaking' : 'greeting') : 'idle'}
                            size="xs"
                            uiLang={state.profile.uiLang}
                            alt={t.name}
                          />
                        ) : (
                          <ResilientImage src={t.avatar} alt={t.name} className="w-10 h-10 rounded-xl object-cover object-top bg-[#FFFDF7]" />
                        )}
                        <span className="font-display font-bold text-[11px] text-[#0D2B6B]">{t.name}</span>
                        <span className="text-[9px] font-medium text-[#52678E] text-center leading-tight">
                          {isTr ? t.voiceLabelTr : t.voiceLabelEn}
                        </span>
                      </button>
                    );
                  })}
                </div>

              <div className="space-y-2 text-xs">
                <label className="flex items-center justify-between py-2 border-b border-[#DCE6F5]/70 cursor-pointer">
                  <span className="text-[#0D2B6B] font-medium">
                    {isTr ? 'Türkçe çevirileri göster' : 'Show Turkish translations'}
                  </span>
                  <input
                    type="checkbox"
                    checked={showTranslations}
                    onChange={(e) => setShowTranslations(e.target.checked)}
                    className="accent-[#287CF5] w-4 h-4"
                  />
                </label>
                <label className="flex items-center justify-between py-2 cursor-pointer">
                  <span className="text-[#0D2B6B] font-medium">
                    {isTr ? 'Gemini Doğal Ses (yedekli)' : 'Prefer AI Voice (with fallback)'}
                  </span>
                  <input
                    type="checkbox"
                    checked={preferAiVoice}
                    onChange={(e) => setPreferAiVoice(e.target.checked)}
                    className="accent-[#287CF5] w-4 h-4"
                  />
                </label>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleGenerateSummary}
                  disabled={messages.length < 2 || summaryLoading}
                  className="flex-1 min-h-[42px] px-3 rounded-xl bg-[#0D2B6B] disabled:bg-[#C4D4EB] text-white font-semibold text-xs inline-flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {summaryLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FileText className="w-4 h-4" />}
                  {isTr ? 'Sohbet Özeti' : 'Summary'}
                </button>
                <button
                  onClick={() => switchTeacher(teacherId, activeScenario)}
                  className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
                  aria-label="Reset conversation"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>

              <p className="text-[11px] text-[#52678E] leading-relaxed">
                {isTr
                  ? 'Mod: Kimlik doğrulamalı metin + STT/TTS AI sohbet (canlı video değildir).'
                  : 'Mode: Authenticated text + STT/TTS AI conversation (turn-based fallback, not live video).'}
              </p>
              {usage && (
                <p className="text-[11px] text-[#52678E] tabular-nums pt-1 border-t border-[#DCE6F5]/70">
                  {isTr ? 'Günlük AI limiti:' : 'Daily AI quota:'} {usage.text.used}/{usage.text.limit} · TTS {usage.tts.used}/{usage.tts.limit}
                </p>
              )}
              </div>
            </div>

            {activeScenario && (
              <div className="bg-[#E6F9F9] rounded-3xl border border-[#19C6C5]/40 p-4 space-y-2">
                <p className="text-xs font-bold text-[#0D2B6B]">
                  {isTr ? 'Önerilen Başlangıçlar' : 'Suggested Replies'}
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {activeScenario.suggestedPrompts.map((p) => (
                    <button
                      key={p}
                      onClick={() => handleSendMessage(p)}
                      className="px-3 py-1.5 rounded-xl bg-white border border-[#DCE6F5] text-xs font-medium text-[#0D2B6B] hover:border-[#287CF5] cursor-pointer text-left"
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Chat Thread */}
          <div className="lg:col-span-8 bg-white rounded-3xl border border-[#DCE6F5] flex flex-col min-h-[500px] max-h-[680px]">
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {messages.map((m) => (
                <div
                  key={m.id}
                  className={`flex flex-col gap-1.5 ${m.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                      m.role === 'user'
                        ? 'bg-[#287CF5] text-white'
                        : 'bg-[#F4F8FD] text-[#0D2B6B] border border-[#DCE6F5]'
                    }`}
                  >
                    <p>{m.text}</p>
                    {m.role === 'teacher' && showTranslations && m.turkishTranslation && (
                      <p className="text-xs text-[#52678E] mt-2 pt-2 border-t border-[#DCE6F5]">
                        {m.turkishTranslation}
                      </p>
                    )}
                    {m.role === 'teacher' && (
                      <button
                        onClick={() => speakEnglish(m.text, teacherId, preferAiVoice)}
                        className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#287CF5] hover:underline cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" />
                        {isTr ? 'Dinle' : 'Play'}
                      </button>
                    )}
                  </div>

                  {/* Inline grammar correction & better expression coaching */}
                  {m.role === 'teacher' && (m.grammarCorrection || m.betterExpression) && (
                    <div className="max-w-[85%] px-3.5 py-2.5 rounded-xl bg-[#FFAB45]/10 border border-[#FFAB45]/40 text-xs space-y-1 text-[#0D2B6B]">
                      {m.grammarCorrection && (
                        <p>
                          <strong>{isTr ? 'Düzeltme:' : 'Grammar tip:'}</strong> {m.grammarCorrection}
                        </p>
                      )}
                      {m.betterExpression && (
                        <p>
                          <strong>{isTr ? 'Daha doğal:' : 'Natural option:'}</strong> {m.betterExpression}
                        </p>
                      )}
                    </div>
                  )}

                  {m.role === 'teacher' && m.vocabularySuggestions && m.vocabularySuggestions.length > 0 && (
                    <p className="max-w-[85%] text-[11px] text-[#52678E] px-1">
                      {isTr ? 'Önerilen kelimeler:' : 'Vocab:'} {m.vocabularySuggestions.join(' · ')}
                    </p>
                  )}
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-[#52678E] px-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#287CF5]" />
                  <span>{activeTeacher.name} {isTr ? 'yanıtlıyor...' : 'is replying...'}</span>
                </div>
              )}

              {errorMsg && (
                <div className="flex items-start gap-2 p-3 rounded-xl bg-[#FEE2E2] text-[#7F1D1D] text-xs font-medium">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {summaryData && (
                <div className="p-4 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/50 space-y-2 text-xs text-[#0D2B6B]">
                  <div className="flex items-center gap-2 font-display font-bold text-sm">
                    <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                    {isTr ? 'Oturum Özeti Kaydedildi' : 'Session Summary Saved'}
                  </div>
                  <p>{isTr ? summaryData.summaryTurkish : summaryData.summary}</p>
                  {summaryData.grammarPoints.length > 0 && (
                    <p>
                      <strong>{isTr ? 'Dil bilgisi:' : 'Grammar focus:'}</strong> {summaryData.grammarPoints.join(' · ')}
                    </p>
                  )}
                  <p>
                    <strong>{isTr ? 'Sonraki adım:' : 'Next step:'}</strong> {summaryData.recommendedNextStep}
                  </p>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Bottom Input Composer */}
            <div className="p-3 sm:p-4 border-t border-[#DCE6F5] flex items-center gap-2">
              <button
                onClick={() => setShowTranslations((s) => !s)}
                className={`min-w-[44px] min-h-[44px] rounded-xl flex items-center justify-center border cursor-pointer shrink-0 ${
                  showTranslations
                    ? 'bg-[#EAF2FD] border-[#287CF5] text-[#287CF5]'
                    : 'bg-white border-[#DCE6F5] text-[#52678E]'
                }`}
                aria-label="Toggle Turkish translations"
                title={isTr ? 'Türkçe çeviri' : 'Toggle Turkish translation'}
              >
                <Languages className="w-5 h-5" />
              </button>

              <button
                onClick={() => toggleVoiceInput(false)}
                disabled={!isAudioRecordingSupported()}
                className={`min-w-[44px] min-h-[44px] rounded-full flex items-center justify-center text-white cursor-pointer shrink-0 ${
                  listening
                    ? 'bg-[#DC2626]'
                    : isAudioRecordingSupported()
                      ? 'bg-[#287CF5] hover:bg-[#1D68D8]'
                      : 'bg-[#C4D4EB]'
                }`}
                aria-label={listening ? 'Stop voice input' : 'Start voice input'}
              >
                {listening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </button>

              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder={isTr ? 'İngilizce yaz veya mikrofona konuş...' : 'Type in English or tap mic...'}
                className="flex-1 min-h-[44px] px-4 rounded-xl border border-[#DCE6F5] bg-[#F4F8FD] focus:bg-white focus:border-[#287CF5] text-sm outline-none"
              />

              <button
                onClick={() => handleSendMessage()}
                disabled={!input.trim() || loading}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-[#FFAB45] hover:bg-[#F59724] disabled:bg-[#DCE6F5] text-[#0D2B6B] flex items-center justify-center cursor-pointer shrink-0"
                aria-label="Send message"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
