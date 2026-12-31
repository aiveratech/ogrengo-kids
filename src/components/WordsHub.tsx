import { useEffect, useState, useRef } from 'react';
import { Volume2, Search, RotateCcw, CheckCircle2, ArrowRight, BookOpen, Ear, Gamepad2 } from 'lucide-react';
import type { LearnerState } from '../types';
import { VOCABULARY_BANK } from '../data/curriculum';
import { isCardDue, type RecallRating } from '../lib/srs';
import { speakEnglish, subscribeSpeakingState } from '../lib/speech';
import { playCorrectSound, playRetrySound, playTapSound } from '../lib/soundFx';
import { getPreA1WordMeta } from '../data/preA1Lexicon';
import { ProgressRing } from './Brand';
import { OgoCharacter } from './OgoCharacter';
import { WordIllustration } from './WordIllustration';
import { PhonicsLab } from './PhonicsLab';
import { MiniGameArcade } from './MiniGameArcade';

interface WordsHubProps {
  state: LearnerState;
  onReviewCard: (vocabId: string, rating: RecallRating, responseMs: number) => void;
}

export function WordsHub({ state, onReviewCard }: WordsHubProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [mode, setMode] = useState<'words' | 'phonics' | 'games'>('words');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'due' | 'mastered'>('all');
  const [reviewOpen, setReviewOpen] = useState(false);
  const [flipped, setFlipped] = useState(false);
  const [reviewIdx, setReviewIdx] = useState(0);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const shownAtRef = useRef<number>(Date.now());

  useEffect(() => subscribeSpeakingState(setIsSpeaking), []);

  const allCards = VOCABULARY_BANK.map((v) => {
    const sched = state.reviewSchedule[v.id];
    const due = isCardDue(sched);
    const mastered = Boolean(sched && sched.intervalDays >= 7);
    return { vocab: v, sched, due, mastered };
  });

  const dueCards = allCards.filter((c) => c.due);
  const masteredCount = allCards.filter((c) => c.mastered).length;
  const avgRetention =
    Object.values(state.reviewSchedule).length > 0
      ? Math.round(
          Object.values(state.reviewSchedule).reduce((acc, s) => acc + s.retentionScore, 0) /
            Object.values(state.reviewSchedule).length
        )
      : 0;

  const filtered = allCards.filter((item) => {
    if (filter === 'due' && !item.due) return false;
    if (filter === 'mastered' && !item.mastered) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        item.vocab.term.toLowerCase().includes(q) ||
        item.vocab.translationTr.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const activeSessionList = dueCards.length > 0 ? dueCards : allCards.slice(0, 6);
  const activeCard = activeSessionList[reviewIdx % activeSessionList.length];

  function handleRate(rating: RecallRating) {
    if (!activeCard) return;
    const elapsed = Math.max(400, Date.now() - shownAtRef.current);
    if (rating === 'again') {
      playRetrySound();
    } else {
      playCorrectSound();
    }
    onReviewCard(activeCard.vocab.id, rating, elapsed);
    setFlipped(false);
    shownAtRef.current = Date.now();
    if (reviewIdx + 1 >= activeSessionList.length) {
      setReviewOpen(false);
      setReviewIdx(0);
    } else {
      setReviewIdx((i) => i + 1);
    }
  }

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div className="flex items-center gap-3.5">
          <OgoCharacter
            variant="scientist"
            state={reviewOpen ? (isSpeaking ? 'speaking' : flipped ? 'happy' : 'thinking') : 'idle'}
            size="sm"
            interactive
            uiLang={state.profile.uiLang}
            alt="Bilim OGO"
            className="shrink-0"
          />
          <div>
            <h1 className="font-display text-xl sm:text-3xl font-bold text-[#0D2B6B] leading-tight">
              {isTr ? 'Akıllı Hafıza & Kelimeler' : 'Smart Memory & Words'}
            </h1>
            <p className="text-xs sm:text-sm text-[#52678E] mt-1 leading-relaxed">
              {isTr
                ? 'Aralıklı tekrar aralıkları: hemen · 1g · 3g · 7g · 14g · 30g'
                : 'Adaptive spaced repetition: immediate · 1d · 3d · 7d · 14d · 30d'}
            </p>
          </div>
        </div>

        <button
          onClick={() => {
            setReviewIdx(0);
            setFlipped(false);
            shownAtRef.current = Date.now();
            setReviewOpen(true);
          }}
          className="min-h-[44px] px-5 rounded-2xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap self-start sm:self-auto"
        >
          <RotateCcw className="w-4 h-4" />
          {isTr ? `Tekrar Başlat (${dueCards.length})` : `Start Review (${dueCards.length})`}
        </button>
      </div>

      {/* Mode Switcher: Words / Phonics Lab / Mini-Games */}
      <div className="inline-flex p-1 bg-white border border-[#DCE6F5] rounded-2xl gap-1 flex-wrap">
        {[
          { id: 'words' as const, icon: BookOpen, labelTr: 'Kelimeler', labelEn: 'Words' },
          { id: 'phonics' as const, icon: Ear, labelTr: 'Fonik Atölyesi', labelEn: 'Phonics Lab' },
          { id: 'games' as const, icon: Gamepad2, labelTr: 'Hızlı Oyunlar', labelEn: 'Mini Games' },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                playTapSound();
                setMode(tab.id);
              }}
              className={`min-h-[42px] px-4 rounded-xl text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap transition-colors ${
                active ? 'bg-[#0D2B6B] text-white' : 'text-[#52678E] hover:text-[#0D2B6B] hover:bg-[#F4F8FD]'
              }`}
            >
              <Icon className={`w-4 h-4 ${active ? 'text-[#19C6C5]' : ''}`} />
              {isTr ? tab.labelTr : tab.labelEn}
            </button>
          );
        })}
      </div>

      {mode === 'phonics' && (
        <PhonicsLab uiLang={state.profile.uiLang} teacherId={state.profile.preferredTeacher} />
      )}

      {mode === 'games' && (
        <MiniGameArcade
          uiLang={state.profile.uiLang}
          teacherId={state.profile.preferredTeacher}
          ogoVariant={state.ogoShop.equippedOutfit}
          ogoAccessory={state.ogoShop.equippedAccessory}
        />
      )}

      {mode === 'words' && (
        <>
      {/* Metrics Row */}
      <div className="grid grid-cols-3 gap-2 sm:gap-4">
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#DCE6F5] p-3 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 min-w-0">
          <div>
            <p className="text-xs font-medium text-[#52678E]">{isTr ? 'Bugün Bekleyen' : 'Due for Review'}</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B6B] tabular-nums mt-1">{dueCards.length}</p>
          </div>
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#FFAB45]/15 flex items-center justify-center text-[#E08A1E]">
            <RotateCcw className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#DCE6F5] p-3 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 min-w-0">
          <div>
            <p className="text-xs font-medium text-[#52678E]">{isTr ? 'Öğrenildi (7g+)' : 'Mastered (7d+)'}</p>
            <p className="font-display text-3xl font-bold text-[#0D2B6B] tabular-nums mt-1">
              {masteredCount} <span className="text-sm font-medium text-[#52678E]">/ {allCards.length}</span>
            </p>
          </div>
          <div className="w-9 h-9 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl bg-[#E6F9F9] flex items-center justify-center text-[#19C6C5]">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#DCE6F5] p-3 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 min-w-0">
          <div>
            <p className="text-xs font-medium text-[#52678E]">{isTr ? 'Kalıcılık Skoru' : 'Retention Score'}</p>
            <p className="font-display text-2xl sm:text-3xl font-bold text-[#287CF5] tabular-nums mt-1">{avgRetention}%</p>
          </div>
          <div className="hidden sm:block"><ProgressRing value={avgRetention} max={100} size={52} stroke={5} color="#287CF5" label={`${avgRetention}%`} /></div>
        </div>
      </div>

      {/* Interactive Flashcard Review Session */}
      {reviewOpen && activeCard && (
        <div className="bg-white rounded-3xl border-2 border-[#287CF5] p-6 sm:p-8 shadow-sm max-w-xl mx-auto space-y-6">
          <div className="flex items-center justify-between text-xs font-semibold text-[#52678E]">
            <span>
              {activeCard.vocab.cefr} · {isTr ? `Kart ${reviewIdx + 1}/${activeSessionList.length}` : `Card ${reviewIdx + 1} of ${activeSessionList.length}`}
            </span>
            <button
              onClick={() => setReviewOpen(false)}
              className="text-[#287CF5] hover:underline cursor-pointer"
            >
              {isTr ? 'Kapat' : 'Close'}
            </button>
          </div>

          <div
            onClick={() => setFlipped(true)}
            className="min-h-[190px] rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] p-6 flex flex-col items-center justify-center text-center gap-3 cursor-pointer"
          >
            {getPreA1WordMeta(activeCard.vocab.term) && (
              <WordIllustration word={activeCard.vocab.term} size="large" context={activeCard.vocab.translationTr} />
            )}
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <p className="font-display text-3xl font-bold text-[#0D2B6B]">{activeCard.vocab.term}</p>
              {getPreA1WordMeta(activeCard.vocab.term)?.isBonus && (
                <span className="text-xs font-medium text-[#B45309]">· Bonus</span>
              )}
            </div>
            <p className="text-sm text-[#52678E]">{activeCard.vocab.phonetic} · {activeCard.vocab.partOfSpeech}</p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  void speakEnglish(activeCard.vocab.term, state.profile.preferredTeacher, true, slowMode ? 0.75 : 1).catch(() => undefined);
                }}
                className="min-h-[38px] px-4 rounded-xl bg-white border border-[#DCE6F5] text-xs font-semibold text-[#287CF5] inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                {isTr ? 'Dinle' : 'Listen'}
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  const next = !slowMode;
                  setSlowMode(next);
                  void speakEnglish(activeCard.vocab.term, state.profile.preferredTeacher, true, next ? 0.75 : 1).catch(() => undefined);
                }}
                className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                  slowMode
                    ? 'bg-[#E6F9F9] border-[#19C6C5] text-[#0D2B6B]'
                    : 'bg-white border-[#DCE6F5] text-[#52678E]'
                }`}
              >
                {slowMode ? (isTr ? '0.75× Yavaş Açık' : '0.75× Slow On') : (isTr ? '0.75× Yavaş' : '0.75× Slow')}
              </button>
            </div>

            {flipped ? (
              <div className="pt-3 mt-2 border-t border-[#DCE6F5] w-full space-y-1.5">
                <p className="font-display text-xl font-bold text-[#287CF5]">{activeCard.vocab.translationTr}</p>
                <p className="text-xs text-[#0D2B6B]">{activeCard.vocab.exampleEn}</p>
                <p className="text-xs text-[#52678E]">{activeCard.vocab.exampleTr}</p>
              </div>
            ) : (
              <p className="text-xs text-[#52678E] mt-2">
                {isTr ? 'Anlamını görmek için dokun' : 'Tap card to reveal meaning'}
              </p>
            )}
          </div>

          {!flipped ? (
            <button
              onClick={() => setFlipped(true)}
              className="w-full min-h-[48px] rounded-2xl bg-[#287CF5] text-white font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              {isTr ? 'Cevabı Göster' : 'Show Answer'}
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <div className="grid grid-cols-4 gap-2">
              {[
                { r: 'again' as RecallRating, labelTr: 'Tekrar', labelEn: 'Again', sub: isTr ? 'Hemen' : 'Now', cls: 'bg-[#FEE2E2] text-[#7F1D1D]' },
                { r: 'hard' as RecallRating, labelTr: 'Zor', labelEn: 'Hard', sub: '1g', cls: 'bg-[#FEF3C7] text-[#78350F]' },
                { r: 'good' as RecallRating, labelTr: 'İyi', labelEn: 'Good', sub: isTr ? 'Artan aralık' : 'Growing interval', cls: 'bg-[#EAF2FD] text-[#0D2B6B]' },
                { r: 'easy' as RecallRating, labelTr: 'Kolay', labelEn: 'Easy', sub: isTr ? 'Daha uzun aralık' : 'Longer interval', cls: 'bg-[#DCFCE7] text-[#14532D]' },
              ].map((btn) => (
                <button
                  key={btn.r}
                  onClick={() => handleRate(btn.r)}
                  className={`min-h-[54px] rounded-xl font-semibold text-xs flex flex-col items-center justify-center cursor-pointer ${btn.cls}`}
                >
                  <span>{isTr ? btn.labelTr : btn.labelEn}</span>
                  <span className="text-[10px] opacity-80">{btn.sub}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Search & Filter Bank */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="w-4 h-4 text-[#52678E] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={isTr ? 'Kelime ara...' : 'Search vocabulary...'}
              className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-[#F4F8FD] border border-[#DCE6F5] text-sm outline-none focus:border-[#287CF5]"
            />
          </div>

          <div className="inline-flex p-1 bg-[#F4F8FD] rounded-xl gap-1 self-start sm:self-auto">
            {[
              { id: 'all' as const, label: isTr ? 'Tümü' : 'All' },
              { id: 'due' as const, label: isTr ? 'Bekleyen' : 'Due' },
              { id: 'mastered' as const, label: isTr ? 'Öğrenildi' : 'Mastered' },
            ].map((f) => (
              <button
                key={f.id}
                onClick={() => setFilter(f.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer ${
                  filter === f.id ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="divide-y divide-[#DCE6F5]/70">
          {filtered.map(({ vocab, sched, due }) => (
            <div key={vocab.id} className="py-3.5 flex items-center justify-between gap-4">
              <div className="min-w-0 flex items-center gap-3">
                {getPreA1WordMeta(vocab.term) && (
                  <WordIllustration word={vocab.term} size="small" className="w-11 h-11" context={vocab.translationTr} />
                )}
                <button
                  onClick={() => {
                    void speakEnglish(vocab.term, state.profile.preferredTeacher, true).catch(() => undefined);
                  }}
                  className="min-w-[40px] min-h-[40px] rounded-xl bg-[#EAF2FD] flex items-center justify-center text-[#287CF5] hover:bg-[#D5E6FB] cursor-pointer shrink-0"
                  aria-label={`Listen to ${vocab.term}`}
                >
                  <Volume2 className="w-4 h-4" />
                </button>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-display font-bold text-sm text-[#0D2B6B]">{vocab.term}</span>
                    {getPreA1WordMeta(vocab.term)?.isBonus && (
                      <span className="text-xs font-medium text-[#B45309]">· Bonus</span>
                    )}
                    <span className="text-xs text-[#52678E]">{vocab.phonetic}</span>
                  </div>
                  <p className="text-xs text-[#52678E] truncate">
                    {vocab.translationTr} · {vocab.exampleEn}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <p className={`text-xs font-semibold ${due ? 'text-[#E08A1E]' : 'text-[#19C6C5]'}`}>
                  {due ? (isTr ? 'Tekrar' : 'Due') : `${sched?.intervalDays || 0}d`}
                </p>
                <p className="text-[11px] text-[#52678E] tabular-nums">
                  {sched?.retentionScore || 0}%
                </p>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <p className="py-8 text-center text-sm text-[#52678E]">
              {isTr ? 'Eşleşen kelime bulunamadı.' : 'No matching words found.'}
            </p>
          )}
        </div>
      </div>
        </>
      )}
    </div>
  );
}
