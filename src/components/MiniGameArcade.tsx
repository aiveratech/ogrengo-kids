import { useEffect, useMemo, useState } from 'react';
import { Volume2, RotateCcw, CheckCircle2, Gamepad2, Headphones } from 'lucide-react';
import type { TeacherId, UILanguage } from '../types';
import { PRE_A1_WORD_LEXICON } from '../data/preA1Lexicon';
import { prefetchEnglish, speakEnglish } from '../lib/speech';
import { playCelebrationSound, playCorrectSound, playRetrySound, playTapSound } from '../lib/soundFx';
import { WordIllustration } from './WordIllustration';
import { CelebrationBurst } from './CelebrationBurst';

interface MiniGameArcadeProps {
  uiLang: UILanguage;
  teacherId: TeacherId;
}

interface GameWord {
  term: string;
  tr: string;
}

interface MemoryCard {
  id: string;
  term: string;
  tr: string;
  kind: 'word' | 'picture';
}

const BEST_MEMORY_KEY = 'ogrengo_best_memory_moves_v1';
const BEST_LISTEN_KEY = 'ogrengo_best_listen_score_v1';

const GAME_WORD_POOL: GameWord[] = [
  'cat', 'dog', 'duck', 'rabbit', 'apple', 'banana', 'ball', 'car', 'bus', 'train', 'sun', 'tree', 'hat', 'shoes', 'book', 'house',
]
  .filter((w) => w in PRE_A1_WORD_LEXICON)
  .map((term) => ({ term, tr: PRE_A1_WORD_LEXICON[term].tr }));

function readBest(key: string): number | null {
  if (typeof window === 'undefined') return null;
  const raw = window.localStorage.getItem(key);
  if (!raw) return null;
  const num = Number(raw);
  return Number.isFinite(num) && num > 0 ? num : null;
}

function saveBest(key: string, value: number) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(key, String(value));
  } catch {
    // ignore storage errors
  }
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function MiniGameArcade({ uiLang, teacherId }: MiniGameArcadeProps) {
  const isTr = uiLang === 'tr';
  const [game, setGame] = useState<'memory' | 'listen'>('memory');
  const [seed, setSeed] = useState(1);
  const [showBurst, setShowBurst] = useState(false);

  // Memory Match State
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedTerms, setMatchedTerms] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [bestMoves, setBestMoves] = useState<number | null>(() => readBest(BEST_MEMORY_KEY));

  // Listen & Catch State
  const [listenIdx, setListenIdx] = useState(0);
  const [listenScore, setListenScore] = useState(0);
  const [listenPicked, setListenPicked] = useState<string | null>(null);
  const [listenDone, setListenDone] = useState(false);
  const [slowMode, setSlowMode] = useState(false);
  const [bestListen, setBestListen] = useState<number | null>(() => readBest(BEST_LISTEN_KEY));

  const memoryCards = useMemo<MemoryCard[]>(() => {
    const chosen = shuffle(GAME_WORD_POOL).slice(0, 6);
    const pairs: MemoryCard[] = chosen.flatMap((w) => [
      { id: `pic-${w.term}-${seed}`, term: w.term, tr: w.tr, kind: 'picture' },
      { id: `wrd-${w.term}-${seed}`, term: w.term, tr: w.tr, kind: 'word' },
    ]);
    return shuffle(pairs);
  }, [seed]);

  const listenRounds = useMemo(() => {
    const targets = shuffle(GAME_WORD_POOL).slice(0, 5);
    return targets.map((target) => {
      const distractors = shuffle(GAME_WORD_POOL.filter((w) => w.term !== target.term)).slice(0, 3);
      return { target, options: shuffle([target, ...distractors]) };
    });
  }, [seed]);

  const memoryComplete = matchedTerms.length === 6;
  const activeListenRound = listenRounds[listenIdx];

  useEffect(() => {
    if (game !== 'listen') return;
    const targets = listenRounds.slice(listenIdx, listenIdx + 2).map((r) => r.target.term);
    if (targets.length > 0) prefetchEnglish(targets, teacherId);
  }, [game, listenIdx, listenRounds, teacherId]);

  function resetMemory() {
    playTapSound();
    setFlippedIds([]);
    setMatchedTerms([]);
    setMoves(0);
    setSeed((s) => s + 1);
  }

  function handleFlip(card: MemoryCard) {
    if (matchedTerms.includes(card.term) || flippedIds.includes(card.id) || flippedIds.length === 2) {
      return;
    }
    playTapSound();
    void speakEnglish(card.term, teacherId, true, 1).catch(() => undefined);
    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = memoryCards.find((c) => c.id === nextFlipped[0]);
      const second = memoryCards.find((c) => c.id === nextFlipped[1]);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (first && second && first.term === second.term) {
        window.setTimeout(() => {
          const nextMatched = [...matchedTerms, first.term];
          setMatchedTerms(nextMatched);
          setFlippedIds([]);
          if (nextMatched.length === 6) {
            playCelebrationSound();
            setShowBurst(true);
            if (bestMoves === null || nextMoves < bestMoves) {
              setBestMoves(nextMoves);
              saveBest(BEST_MEMORY_KEY, nextMoves);
            }
          } else {
            playCorrectSound();
          }
        }, 420);
      } else {
        window.setTimeout(() => {
          playRetrySound();
          setFlippedIds([]);
        }, 850);
      }
    }
  }

  function startListenGame() {
    playTapSound();
    setSeed((s) => s + 1);
    setListenIdx(0);
    setListenScore(0);
    setListenPicked(null);
    setListenDone(false);
  }

  function handleListenPick(term: string) {
    if (!activeListenRound || listenPicked) return;
    setListenPicked(term);
    const isCorrect = term === activeListenRound.target.term;
    const nextScore = isCorrect ? listenScore + 1 : listenScore;
    if (isCorrect) {
      playCorrectSound();
      setListenScore(nextScore);
    } else {
      playRetrySound();
    }

    window.setTimeout(() => {
      if (listenIdx + 1 >= listenRounds.length) {
        setListenDone(true);
        playCelebrationSound();
        setShowBurst(true);
        if (bestListen === null || nextScore > bestListen) {
          setBestListen(nextScore);
          saveBest(BEST_LISTEN_KEY, nextScore);
        }
      } else {
        const nextIdx = listenIdx + 1;
        setListenIdx(nextIdx);
        setListenPicked(null);
      }
    }, 850);
  }

  return (
    <div className="space-y-6">
      <CelebrationBurst active={showBurst} onDone={() => setShowBurst(false)} />

      {/* Game Switcher */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="inline-flex p-1 bg-[#F4F8FD] rounded-2xl gap-1 self-start">
          <button
            type="button"
            onClick={() => {
              playTapSound();
              setGame('memory');
            }}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              game === 'memory' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
            }`}
          >
            <Gamepad2 className="w-4 h-4 text-[#287CF5]" />
            {isTr ? 'Hafıza Eşleştirme' : 'Memory Match'}
          </button>
          <button
            type="button"
            onClick={() => {
              playTapSound();
              setGame('listen');
              setListenIdx(0);
              setListenScore(0);
              setListenPicked(null);
              setListenDone(false);
            }}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors ${
              game === 'listen' ? 'bg-white text-[#0D2B6B] shadow-sm' : 'text-[#52678E]'
            }`}
          >
            <Headphones className="w-4 h-4 text-[#19C6C5]" />
            {isTr ? 'Dinle ve Yakala' : 'Listen & Catch'}
          </button>
        </div>

        <div className="text-xs font-medium text-[#52678E] tabular-nums">
          {game === 'memory' ? (
            <>
              {isTr ? `Eşleşen: ${matchedTerms.length}/6 · Hamle: ${moves}` : `Matched: ${matchedTerms.length}/6 · Moves: ${moves}`}
              {bestMoves !== null && (
                <span>{isTr ? ` · Rekor: ${bestMoves} hamle` : ` · Best: ${bestMoves} moves`}</span>
              )}
            </>
          ) : (
            <>
              {isTr ? `Skor: ${listenScore}/${listenRounds.length}` : `Score: ${listenScore}/${listenRounds.length}`}
              {bestListen !== null && (
                <span>{isTr ? ` · Rekor: ${bestListen}/5` : ` · Best: ${bestListen}/5`}</span>
              )}
            </>
          )}
        </div>
      </div>

      {game === 'memory' ? (
        <div className="space-y-4">
          {memoryComplete ? (
            <div className="bg-white rounded-3xl border border-[#DCE6F5] p-8 text-center space-y-3 max-w-md mx-auto">
              <div className="w-14 h-14 rounded-2xl bg-[#E6F9F9] mx-auto flex items-center justify-center text-[#19C6C5]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0D2B6B]">
                {isTr ? 'Hepsini Eşleştirdin!' : 'All Pairs Matched!'}
              </h3>
              <p className="text-sm text-[#52678E] tabular-nums">
                {isTr
                  ? `${moves} hamlede tüm kartları buldun.`
                  : `You matched all 6 pairs in ${moves} moves.`}
              </p>
              <button
                type="button"
                onClick={resetMemory}
                className="min-h-[44px] px-5 rounded-xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {isTr ? 'Yeni Oyun' : 'New Game'}
              </button>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[#52678E]">
                  {isTr ? 'Her kelimenin resmini ve İngilizce yazılışını eşleştir.' : 'Match each word with its picture.'}
                </p>
                <button
                  type="button"
                  onClick={resetMemory}
                  className="text-xs font-semibold text-[#287CF5] hover:underline inline-flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  {isTr ? 'Karıştır' : 'Shuffle'}
                </button>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                {memoryCards.map((card) => {
                  const isFlipped = flippedIds.includes(card.id) || matchedTerms.includes(card.term);
                  const isMatched = matchedTerms.includes(card.term);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleFlip(card)}
                      className={`min-h-[112px] sm:min-h-[126px] rounded-2xl border p-3 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-all duration-150 ${
                        isMatched
                          ? 'bg-[#E6F9F9] border-[#19C6C5]'
                          : isFlipped
                            ? 'bg-white border-[#287CF5] shadow-sm'
                            : 'bg-[#0D2B6B] hover:bg-[#173E8C] border-[#0D2B6B] text-white'
                      }`}
                    >
                      {isFlipped ? (
                        card.kind === 'picture' ? (
                          <WordIllustration word={card.term} size="small" className="w-16 h-16 sm:w-20 sm:h-20" context={card.tr} />
                        ) : (
                          <>
                            <span className="font-display font-bold text-base sm:text-lg text-[#0D2B6B]">{card.term}</span>
                            <span className="text-[11px] text-[#52678E]">{card.tr}</span>
                          </>
                        )
                      ) : (
                        <span className="font-display font-bold text-xl text-white/90">?</span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5 max-w-2xl mx-auto text-center">
          {listenDone ? (
            <div className="py-4 space-y-3">
              <div className="w-14 h-14 rounded-2xl bg-[#E6F9F9] mx-auto flex items-center justify-center text-[#19C6C5]">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h3 className="font-display text-2xl font-bold text-[#0D2B6B]">
                {isTr ? 'Harika Dinledin!' : 'Great Listening!'}
              </h3>
              <p className="text-sm text-[#52678E] tabular-nums">
                {isTr
                  ? `${listenRounds.length} soruda ${listenScore} doğru yaptın.`
                  : `You got ${listenScore} out of ${listenRounds.length} correct.`}
              </p>
              <button
                type="button"
                onClick={startListenGame}
                className="min-h-[44px] px-5 rounded-xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-bold text-sm inline-flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                {isTr ? 'Tekrar Oyna' : 'Play Again'}
              </button>
            </div>
          ) : activeListenRound ? (
            <>
              <div className="space-y-2">
                <p className="text-xs font-medium text-[#52678E] tabular-nums">
                  {isTr ? `Tur ${listenIdx + 1} / ${listenRounds.length}` : `Round ${listenIdx + 1} / ${listenRounds.length}`}
                </p>
                <h3 className="font-display text-xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Sesi dinle, doğru resmi yakala!' : 'Listen and catch the right picture!'}
                </h3>
                <div className="flex items-center justify-center gap-2 pt-1 flex-wrap">
                  <button
                    type="button"
                    onClick={() =>
                      void speakEnglish(activeListenRound.target.term, teacherId, true, slowMode ? 0.75 : 1).catch(() => undefined)
                    }
                    className="min-h-[48px] px-6 rounded-2xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                  >
                    <Volume2 className="w-5 h-5" />
                    {isTr ? 'Dinle' : 'Play Word'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !slowMode;
                      setSlowMode(next);
                      void speakEnglish(activeListenRound.target.term, teacherId, true, next ? 0.75 : 1).catch(() => undefined);
                    }}
                    className={`min-h-[48px] px-4 rounded-2xl border text-xs font-semibold cursor-pointer ${
                      slowMode
                        ? 'bg-[#E6F9F9] border-[#19C6C5] text-[#0D2B6B]'
                        : 'bg-[#F4F8FD] border-[#DCE6F5] text-[#52678E]'
                    }`}
                  >
                    {slowMode ? (isTr ? '0.75× Yavaş Açık' : '0.75× Slow On') : (isTr ? '0.75× Yavaş' : '0.75× Slow')}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3.5 pt-2">
                {activeListenRound.options.map((opt) => {
                  const show = Boolean(listenPicked);
                  const isTarget = opt.term === activeListenRound.target.term;
                  const isPicked = opt.term === listenPicked;
                  return (
                    <button
                      key={opt.term}
                      type="button"
                      disabled={show}
                      onClick={() => handleListenPick(opt.term)}
                      className={`min-h-[132px] rounded-2xl border p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.98] ${
                        show && isTarget
                          ? 'bg-[#DCFCE7] border-[#16A34A]'
                          : show && isPicked && !isTarget
                            ? 'bg-[#FEE2E2] border-[#DC2626]'
                            : 'bg-[#F4F8FD] hover:bg-[#EAF2FD] border-[#DCE6F5]'
                      }`}
                    >
                      <WordIllustration word={opt.term} size="small" className="w-20 h-20" context={opt.tr} />
                      {show && (
                        <span className="font-display font-bold text-xs text-[#0D2B6B]">
                          {opt.term} · {opt.tr}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </>
          ) : null}
        </div>
      )}
    </div>
  );
}
