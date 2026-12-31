import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Volume2,
  VolumeX,
  RotateCcw,
  ArrowLeft,
  Flame,
  Lightbulb,
  Check,
  X,
  Eye,
  Star,
} from 'lucide-react';
import type { TeacherId, UILanguage } from '../types';
import { PRE_A1_COLOR_SWATCHES } from '../data/preA1Lexicon';
import {
  ARCADE_DIFFICULTIES,
  ARCADE_GAMES,
  ARCADE_THEMES,
  COLOR_SHAPE_COLORS,
  COLOR_SHAPE_FORMS,
  MISSING_LETTER_POOL,
  SENTENCE_POOL,
  SORT_PAIRS,
  calculateStars,
  getWordsForTheme,
  loadArcadeProgress,
  recordArcadeSession,
  type ArcadeDifficulty,
  type ArcadeGameId,
  type ArcadeProgress,
  type ArcadeThemeId,
  type GameWord,
  type SortRoundConfig,
} from '../data/arcadeContent';
import { prefetchEnglish, speakEnglish } from '../lib/speech';
import {
  isSoundFxEnabled,
  playCelebrationSound,
  playComboSound,
  playCorrectSound,
  playDropSound,
  playFlipSound,
  playMatchSound,
  playPopSound,
  playRetrySound,
  playTapSound,
  playUndoSound,
  setSoundFxEnabled,
  subscribeSoundFx,
} from '../lib/soundFx';
import { WordIllustration } from './WordIllustration';
import { CelebrationBurst } from './CelebrationBurst';
import { OgoCharacter, type OgoState, type OgoVariant } from './OgoCharacter';
import { GameLobby } from './arcade/GameLobby';
import { GameVictoryScreen } from './arcade/GameVictoryScreen';

interface MiniGameArcadeProps {
  uiLang: UILanguage;
  teacherId: TeacherId;
  ogoVariant?: OgoVariant;
  ogoAccessory?: string;
}

type ScreenState = 'LOBBY' | 'PLAYING' | 'VICTORY';

interface MemoryCard {
  id: string;
  term: string;
  tr: string;
  kind: 'word' | 'picture';
}

interface SortCardItem {
  term: string;
  tr: string;
  bucketId: string;
}

interface VictorySummary {
  gameId: ArcadeGameId;
  stars: number;
  primaryStatLabel: string;
  primaryStatValue: string;
  scorePoints: number;
  bestCombo: number;
  elapsedSeconds: number;
  isNewRecord: boolean;
}

const BUBBLE_STYLES = [
  { bg: 'bg-[#E0F2FE]/90', border: 'border-[#38BDF8]', glow: 'shadow-[inset_0_2px_10px_rgba(255,255,255,0.9)]' },
  { bg: 'bg-[#FEF3C7]/90', border: 'border-[#FBBF24]', glow: 'shadow-[inset_0_2px_10px_rgba(255,255,255,0.9)]' },
  { bg: 'bg-[#CCFBF1]/90', border: 'border-[#2DD4BF]', glow: 'shadow-[inset_0_2px_10px_rgba(255,255,255,0.9)]' },
  { bg: 'bg-[#F3E8FF]/90', border: 'border-[#C084FC]', glow: 'shadow-[inset_0_2px_10px_rgba(255,255,255,0.9)]' },
  { bg: 'bg-[#FCE7F3]/90', border: 'border-[#F472B6]', glow: 'shadow-[inset_0_2px_10px_rgba(255,255,255,0.9)]' },
  { bg: 'bg-[#DCFCE7]/90', border: 'border-[#4ADE80]', glow: 'shadow-[inset_0_2px_10px_rgba(255,255,255,0.9)]' },
];

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function ShapeSvg({ shape, fill }: { shape: string; fill: string }) {
  const stroke = fill === '#FACC15' ? '#CA8A04' : 'rgba(13,43,107,0.18)';
  const highlight = 'rgba(255,255,255,0.35)';
  if (shape === 'circle') {
    return (
      <svg viewBox="0 0 88 88" className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden="true">
        <circle cx="44" cy="44" r="32" fill={fill} stroke={stroke} strokeWidth="3" />
        <ellipse cx="33" cy="31" rx="9" ry="5" fill={highlight} transform="rotate(-28 33 31)" />
      </svg>
    );
  }
  if (shape === 'square') {
    return (
      <svg viewBox="0 0 88 88" className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden="true">
        <rect x="15" y="15" width="58" height="58" rx="12" fill={fill} stroke={stroke} strokeWidth="3" />
        <rect x="22" y="21" width="24" height="7" rx="3.5" fill={highlight} />
      </svg>
    );
  }
  if (shape === 'triangle') {
    return (
      <svg viewBox="0 0 88 88" className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden="true">
        <polygon points="44,12 74,72 14,72" fill={fill} stroke={stroke} strokeWidth="3" strokeLinejoin="round" />
        <polygon points="44,24 55,46 33,46" fill={highlight} />
      </svg>
    );
  }
  if (shape === 'star') {
    return (
      <svg viewBox="0 0 88 88" className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden="true">
        <polygon
          points="44,8 54,32 79,34 59,51 66,76 44,62 22,76 29,51 9,34 34,32"
          fill={fill}
          stroke={stroke}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <circle cx="38" cy="36" r="5" fill={highlight} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 88 88" className="w-16 h-16 sm:w-20 sm:h-20" aria-hidden="true">
      <path
        d="M44 73 C22 57, 10 42, 10 28 C10 17, 19 10, 29 10 C36 10, 41 15, 44 21 C47 15, 52 10, 59 10 C69 10, 78 17, 78 28 C78 42, 66 57, 44 73 Z"
        fill={fill}
        stroke={stroke}
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <ellipse cx="29" cy="24" rx="7" ry="4" fill={highlight} transform="rotate(-24 29 24)" />
    </svg>
  );
}

export function MiniGameArcade({
  uiLang,
  teacherId,
  ogoVariant = 'default',
  ogoAccessory = 'none',
}: MiniGameArcadeProps) {
  const isTr = uiLang === 'tr';
  const [screen, setScreen] = useState<ScreenState>('LOBBY');
  const [game, setGame] = useState<ArcadeGameId>('memory');
  const [difficulty, setDifficulty] = useState<ArcadeDifficulty>('medium');
  const [theme, setTheme] = useState<ArcadeThemeId>('all');
  const [seed, setSeed] = useState(1);
  const [slowMode, setSlowMode] = useState(false);
  const [sfxOn, setSfxOn] = useState<boolean>(() => isSoundFxEnabled());
  const [progress, setProgress] = useState<ArcadeProgress>(() => loadArcadeProgress());
  const [victory, setVictory] = useState<VictorySummary | null>(null);
  const [showBurst, setShowBurst] = useState(false);

  // Live juice: combo, points, floating XP, Ogo coach feedback
  const [combo, setCombo] = useState(0);
  const [bestComboRun, setBestComboRun] = useState(0);
  const [points, setPoints] = useState(0);
  const [floatingXp, setFloatingXp] = useState<{ key: number; label: string } | null>(null);
  const [ogoState, setOgoState] = useState<OgoState>('idle');
  const [ogoMsg, setOgoMsg] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [comboBumpKey, setComboBumpKey] = useState(0);

  // Timers & session clock
  const timersRef = useRef<number[]>([]);
  const startedAtRef = useRef<number>(Date.now());
  const xpCounterRef = useRef(1);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearAllTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    const unsub = subscribeSoundFx(setSfxOn);
    return () => {
      unsub();
      clearAllTimers();
    };
  }, [clearAllTimers]);

  // Memory Match
  const [flippedIds, setFlippedIds] = useState<string[]>([]);
  const [matchedTerms, setMatchedTerms] = useState<string[]>([]);
  const [moves, setMoves] = useState(0);
  const [peekActive, setPeekActive] = useState(false);

  // Listen & Catch
  const [listenIdx, setListenIdx] = useState(0);
  const [listenScore, setListenScore] = useState(0);
  const [listenPicked, setListenPicked] = useState<string | null>(null);

  // Bubble Pop
  const [bubbleIdx, setBubbleIdx] = useState(0);
  const [bubbleScore, setBubbleScore] = useState(0);
  const [bubblePicked, setBubblePicked] = useState<string | null>(null);
  const [bubblePopping, setBubblePopping] = useState<string | null>(null);

  // Color & Shape
  const [csIdx, setCsIdx] = useState(0);
  const [csScore, setCsScore] = useState(0);
  const [csPicked, setCsPicked] = useState<string | null>(null);

  // Missing Letter
  const [mlIdx, setMlIdx] = useState(0);
  const [mlScore, setMlScore] = useState(0);
  const [mlPicked, setMlPicked] = useState<string | null>(null);

  // Sentence Builder
  const [sbIdx, setSbIdx] = useState(0);
  const [sbScore, setSbScore] = useState(0);
  const [sbChosenIndices, setSbChosenIndices] = useState<number[]>([]);
  const [sbStatus, setSbStatus] = useState<'playing' | 'right' | 'wrong'>('playing');

  // Category Sort
  const [sortIdx, setSortIdx] = useState(0);
  const [sortScore, setSortScore] = useState(0);
  const [sortFeedback, setSortFeedback] = useState<{ bucketId: string; ok: boolean } | null>(null);

  const wordPool = useMemo<GameWord[]>(() => {
    const themed = getWordsForTheme(theme);
    return themed.length >= 8 ? themed : getWordsForTheme('all');
  }, [theme]);

  const memoryPairCount = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 6 : 8;
  const standardRoundCount = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 6 : 8;
  const bubbleOptionCount = difficulty === 'easy' ? 4 : 6;
  const rate = slowMode ? 0.75 : 1;

  // Derived rounds per game
  const memoryCards = useMemo<MemoryCard[]>(() => {
    const chosen = shuffle(wordPool).slice(0, memoryPairCount);
    return shuffle(
      chosen.flatMap((w) => [
        { id: `pic-${w.term}-${seed}`, term: w.term, tr: w.tr, kind: 'picture' as const },
        { id: `wrd-${w.term}-${seed}`, term: w.term, tr: w.tr, kind: 'word' as const },
      ])
    );
  }, [wordPool, memoryPairCount, seed]);

  const listenRounds = useMemo(() => {
    const targets = shuffle(wordPool).slice(0, standardRoundCount);
    const optCount = difficulty === 'easy' ? 3 : 4;
    return targets.map((target) => ({
      target,
      options: shuffle([
        target,
        ...shuffle(wordPool.filter((w) => w.term !== target.term)).slice(0, optCount - 1),
      ]),
    }));
  }, [wordPool, standardRoundCount, difficulty, seed]);

  const bubbleRounds = useMemo(() => {
    const targets = shuffle(wordPool).slice(0, standardRoundCount);
    return targets.map((target) => ({
      target,
      bubbles: shuffle([
        target,
        ...shuffle(wordPool.filter((w) => w.term !== target.term)).slice(0, bubbleOptionCount - 1),
      ]),
    }));
  }, [wordPool, standardRoundCount, bubbleOptionCount, seed]);

  const colorShapeRounds = useMemo(() => {
    const allCombos = COLOR_SHAPE_COLORS.flatMap((color) =>
      COLOR_SHAPE_FORMS.map((shape) => ({
        key: `${color}-${shape.id}`,
        color,
        shape: shape.id,
        labelEn: `${color} ${shape.labelEn}`,
        labelTr: `${PRE_A1_COLOR_SWATCHES[color].labelTr} ${shape.labelTr}`,
        fill: PRE_A1_COLOR_SWATCHES[color].fill,
      }))
    );
    const optCount = difficulty === 'easy' ? 3 : 4;
    const targets = shuffle(allCombos).slice(0, standardRoundCount);
    return targets.map((target) => ({
      target,
      options: shuffle([
        target,
        ...shuffle(allCombos.filter((c) => c.key !== target.key)).slice(0, optCount - 1),
      ]),
    }));
  }, [standardRoundCount, difficulty, seed]);

  const missingLetterRounds = useMemo(() => {
    const filtered = MISSING_LETTER_POOL.filter((item) => {
      if (difficulty === 'easy') return item.level === 'easy';
      if (difficulty === 'medium') return item.level === 'easy' || item.level === 'medium';
      return true;
    });
    const source = filtered.length >= standardRoundCount ? filtered : MISSING_LETTER_POOL;
    return shuffle(source).slice(0, standardRoundCount).map((item) => ({
      ...item,
      options: shuffle(item.options),
    }));
  }, [difficulty, standardRoundCount, seed]);

  const sentenceRounds = useMemo(() => {
    const filtered = SENTENCE_POOL.filter((item) => {
      if (difficulty === 'easy') return item.level === 'easy';
      if (difficulty === 'medium') return item.level === 'easy' || item.level === 'medium';
      return true;
    });
    const count = difficulty === 'easy' ? 4 : difficulty === 'medium' ? 5 : 6;
    const source = filtered.length >= count ? filtered : SENTENCE_POOL;
    return shuffle(source).slice(0, count).map((item) => ({
      ...item,
      shuffled: shuffle(item.tokens.map((text, idx) => ({ text, originalIdx: idx }))),
    }));
  }, [difficulty, seed]);

  const sortConfig = useMemo<SortRoundConfig>(() => {
    return SORT_PAIRS[(seed - 1) % SORT_PAIRS.length];
  }, [seed]);

  const sortDeck = useMemo<SortCardItem[]>(() => {
    const [b1, b2] = sortConfig.buckets;
    const combined: SortCardItem[] = [
      ...b1.words.map((term) => ({ term, tr: getWordsForTheme('all').find((w) => w.term === term)?.tr || term, bucketId: b1.id })),
      ...b2.words.map((term) => ({ term, tr: getWordsForTheme('all').find((w) => w.term === term)?.tr || term, bucketId: b2.id })),
    ];
    const count = difficulty === 'easy' ? 6 : difficulty === 'medium' ? 8 : 10;
    return shuffle(combined).slice(0, Math.min(count, combined.length));
  }, [sortConfig, difficulty, seed]);

  const activeListenRound = listenRounds[listenIdx];
  const activeBubbleRound = bubbleRounds[bubbleIdx];
  const activeCsRound = colorShapeRounds[csIdx];
  const activeMlRound = missingLetterRounds[mlIdx];
  const activeSbRound = sentenceRounds[sbIdx];
  const activeSortCard = sortDeck[sortIdx];

  const gameMeta = ARCADE_GAMES.find((g) => g.id === game) || ARCADE_GAMES[0];
  const themeMeta = ARCADE_THEMES.find((t) => t.id === theme) || ARCADE_THEMES[0];
  const diffMeta = ARCADE_DIFFICULTIES.find((d) => d.id === difficulty) || ARCADE_DIFFICULTIES[1];

  const triggerPositive = useCallback((basePoints: number, prevCombo: number, customMsgTr?: string, customMsgEn?: string) => {
    const nextCombo = prevCombo + 1;
    const bonus = Math.min(nextCombo - 1, 5) * 5;
    const gained = basePoints + bonus;
    setCombo(nextCombo);
    setBestComboRun((b) => Math.max(b, nextCombo));
    setPoints((p) => p + gained);
    setComboBumpKey((k) => k + 1);
    const xpKey = xpCounterRef.current++;
    setFloatingXp({ key: xpKey, label: nextCombo >= 2 ? `+${gained} · ${nextCombo}×` : `+${gained}` });
    setOgoState('happy');
    setOgoMsg(
      customMsgTr && customMsgEn
        ? isTr ? customMsgTr : customMsgEn
        : nextCombo >= 3
          ? isTr ? `Süper seri! ${nextCombo}×` : `Hot streak! ${nextCombo}×`
          : isTr ? 'Harika bildin!' : 'Awesome!'
    );
    if (nextCombo >= 2) {
      playComboSound(nextCombo);
    } else {
      playCorrectSound();
    }
    schedule(() => {
      setOgoState('idle');
    }, 850);
  }, [isTr, schedule]);

  const triggerRetry = useCallback((msgTr?: string, msgEn?: string) => {
    setCombo(0);
    setOgoState('encouraging');
    setOgoMsg(msgTr && msgEn ? (isTr ? msgTr : msgEn) : isTr ? 'Tekrar deneyelim!' : 'Try again!');
    playRetrySound();
    schedule(() => {
      setOgoState('idle');
    }, 900);
  }, [isTr, schedule]);

  const finishGame = useCallback(
    (params: {
      gameId: ArcadeGameId;
      scoreValue: number;
      totalTarget: number;
      correctCount: number;
      primaryStatLabel: string;
      primaryStatValue: string;
      lowerIsBetter?: boolean;
      overridePoints?: number;
      overrideBestCombo?: number;
    }) => {
      const elapsedSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      const accuracy = params.lowerIsBetter
        ? params.totalTarget / Math.max(params.scoreValue, params.totalTarget)
        : params.correctCount / Math.max(params.totalTarget, 1);
      const stars = calculateStars(accuracy);
      const finalPoints = params.overridePoints ?? points;
      const finalBestCombo = params.overrideBestCombo ?? bestComboRun;

      const { progress: nextProgress, isNewRecord } = recordArcadeSession({
        gameId: params.gameId,
        score: params.scoreValue,
        stars,
        correctCount: params.correctCount,
        bestComboInRun: finalBestCombo,
        lowerIsBetter: params.lowerIsBetter,
      });
      setProgress(nextProgress);
      setVictory({
        gameId: params.gameId,
        stars,
        primaryStatLabel: params.primaryStatLabel,
        primaryStatValue: params.primaryStatValue,
        scorePoints: finalPoints,
        bestCombo: finalBestCombo,
        elapsedSeconds,
        isNewRecord,
      });
      setScreen('VICTORY');
      setShowBurst(true);
      playCelebrationSound();
    },
    [points, bestComboRun]
  );

  const startGame = useCallback(
    (gameId: ArcadeGameId, nextSeed?: number) => {
      clearAllTimers();
      setGame(gameId);
      setSeed((s) => (typeof nextSeed === 'number' ? nextSeed : s + 1));
      setScreen('PLAYING');
      setVictory(null);
      setCombo(0);
      setBestComboRun(0);
      setPoints(0);
      setFloatingXp(null);
      setShowHint(false);
      setOgoState('greeting');
      setOgoMsg(isTr ? 'Hazır mısın? Başla!' : 'Ready? Let us play!');
      startedAtRef.current = Date.now();

      // Reset all game states
      setFlippedIds([]);
      setMatchedTerms([]);
      setMoves(0);
      setListenIdx(0);
      setListenScore(0);
      setListenPicked(null);
      setBubbleIdx(0);
      setBubbleScore(0);
      setBubblePicked(null);
      setBubblePopping(null);
      setCsIdx(0);
      setCsScore(0);
      setCsPicked(null);
      setMlIdx(0);
      setMlScore(0);
      setMlPicked(null);
      setSbIdx(0);
      setSbScore(0);
      setSbChosenIndices([]);
      setSbStatus('playing');
      setSortIdx(0);
      setSortScore(0);
      setSortFeedback(null);

      // Brief friendly opening peek for Memory Match
      if (gameId === 'memory') {
        setPeekActive(true);
        schedule(() => {
          setPeekActive(false);
          setOgoState('idle');
          setOgoMsg(isTr ? 'Çiftleri hatırla ve eşleştir!' : 'Remember and match pairs!');
        }, difficulty === 'easy' ? 2400 : 1800);
      } else {
        setPeekActive(false);
        schedule(() => setOgoState('idle'), 900);
      }
    },
    [clearAllTimers, difficulty, isTr, schedule]
  );

  const backToLobby = useCallback(() => {
    clearAllTimers();
    playTapSound();
    setScreen('LOBBY');
    setVictory(null);
    setPeekActive(false);
  }, [clearAllTimers]);

  // Prefetch next round audio & gently auto-speak current audio target
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    if (game === 'listen' && activeListenRound) {
      prefetchEnglish(listenRounds.slice(listenIdx, listenIdx + 2).map((r) => r.target.term), teacherId);
      const t = window.setTimeout(() => {
        void speakEnglish(activeListenRound.target.term, teacherId, true, rate).catch(() => undefined);
      }, 220);
      return () => window.clearTimeout(t);
    }
    if (game === 'bubble_pop' && activeBubbleRound) {
      prefetchEnglish(bubbleRounds.slice(bubbleIdx, bubbleIdx + 2).map((r) => r.target.term), teacherId);
      const t = window.setTimeout(() => {
        void speakEnglish(activeBubbleRound.target.term, teacherId, true, rate).catch(() => undefined);
      }, 220);
      return () => window.clearTimeout(t);
    }
    if (game === 'color_shape' && activeCsRound) {
      prefetchEnglish(colorShapeRounds.slice(csIdx, csIdx + 2).map((r) => r.target.labelEn), teacherId);
      const t = window.setTimeout(() => {
        void speakEnglish(activeCsRound.target.labelEn, teacherId, true, rate).catch(() => undefined);
      }, 220);
      return () => window.clearTimeout(t);
    }
    if (game === 'missing_letter' && activeMlRound) {
      prefetchEnglish(missingLetterRounds.slice(mlIdx, mlIdx + 2).map((r) => r.word), teacherId);
      const t = window.setTimeout(() => {
        void speakEnglish(activeMlRound.word, teacherId, true, rate).catch(() => undefined);
      }, 220);
      return () => window.clearTimeout(t);
    }
    if (game === 'sentence_builder' && activeSbRound) {
      prefetchEnglish(sentenceRounds.slice(sbIdx, sbIdx + 2).map((r) => r.en), teacherId);
    }
    if (game === 'category_sort' && activeSortCard) {
      prefetchEnglish(sortDeck.slice(sortIdx, sortIdx + 3).map((r) => r.term), teacherId);
      const t = window.setTimeout(() => {
        void speakEnglish(activeSortCard.term, teacherId, true, rate).catch(() => undefined);
      }, 200);
      return () => window.clearTimeout(t);
    }
    return undefined;
  }, [
    screen,
    game,
    listenIdx,
    listenRounds,
    activeListenRound,
    bubbleIdx,
    bubbleRounds,
    activeBubbleRound,
    csIdx,
    colorShapeRounds,
    activeCsRound,
    mlIdx,
    missingLetterRounds,
    activeMlRound,
    sbIdx,
    sentenceRounds,
    activeSbRound,
    sortIdx,
    sortDeck,
    activeSortCard,
    teacherId,
    rate,
  ]);

  // Game Handlers
  function handleFlip(card: MemoryCard) {
    if (peekActive || matchedTerms.includes(card.term) || flippedIds.includes(card.id) || flippedIds.length === 2) {
      return;
    }
    playFlipSound();
    void speakEnglish(card.term, teacherId, true, rate).catch(() => undefined);
    const nextFlipped = [...flippedIds, card.id];
    setFlippedIds(nextFlipped);

    if (nextFlipped.length === 2) {
      const first = memoryCards.find((c) => c.id === nextFlipped[0]);
      const second = memoryCards.find((c) => c.id === nextFlipped[1]);
      const nextMoves = moves + 1;
      setMoves(nextMoves);

      if (first && second && first.term === second.term) {
        const nextCombo = combo + 1;
        const gained = 20 + Math.min(nextCombo - 1, 5) * 5;
        const nextPoints = points + gained;
        const nextBestCombo = Math.max(bestComboRun, nextCombo);

        schedule(() => {
          const nextMatched = [...matchedTerms, first.term];
          setMatchedTerms(nextMatched);
          setFlippedIds([]);
          setCombo(nextCombo);
          setBestComboRun(nextBestCombo);
          setPoints(nextPoints);
          setComboBumpKey((k) => k + 1);
          setFloatingXp({ key: xpCounterRef.current++, label: nextCombo >= 2 ? `+${gained} · ${nextCombo}×` : `+${gained}` });
          playMatchSound();
          setOgoState('happy');
          setOgoMsg(isTr ? `Eşleşti: ${first.term}!` : `Matched: ${first.term}!`);

          if (nextMatched.length === memoryPairCount) {
            schedule(() => {
              finishGame({
                gameId: 'memory',
                scoreValue: nextMoves,
                totalTarget: memoryPairCount,
                correctCount: memoryPairCount,
                primaryStatLabel: isTr ? 'Toplam Hamle' : 'Moves',
                primaryStatValue: `${nextMoves}`,
                lowerIsBetter: true,
                overridePoints: nextPoints,
                overrideBestCombo: nextBestCombo,
              });
            }, 350);
          } else {
            schedule(() => setOgoState('idle'), 700);
          }
        }, 420);
      } else {
        schedule(() => {
          triggerRetry('Az kaldı, yerini hatırla!', 'Almost! Remember its spot!');
          setFlippedIds([]);
        }, 820);
      }
    }
  }

  function handleListenPick(term: string) {
    if (!activeListenRound || listenPicked) return;
    setListenPicked(term);
    const ok = term === activeListenRound.target.term;
    const nextScore = ok ? listenScore + 1 : listenScore;
    const nextCombo = ok ? combo + 1 : 0;
    const gained = ok ? 10 + Math.min(nextCombo - 1, 5) * 5 : 0;
    const nextPoints = points + gained;
    const nextBestCombo = Math.max(bestComboRun, nextCombo);

    if (ok) {
      setListenScore(nextScore);
      triggerPositive(10, combo);
    } else {
      triggerRetry(`Doğrusu: ${activeListenRound.target.term}`, `It was: ${activeListenRound.target.term}`);
    }

    schedule(() => {
      if (listenIdx + 1 >= listenRounds.length) {
        finishGame({
          gameId: 'listen',
          scoreValue: nextScore,
          totalTarget: listenRounds.length,
          correctCount: nextScore,
          primaryStatLabel: isTr ? 'Doğru' : 'Correct',
          primaryStatValue: `${nextScore}/${listenRounds.length}`,
          overridePoints: nextPoints,
          overrideBestCombo: nextBestCombo,
        });
      } else {
        setListenIdx((i) => i + 1);
        setListenPicked(null);
        setShowHint(false);
      }
    }, 900);
  }

  function handleBubblePop(term: string) {
    if (!activeBubbleRound || bubblePicked) return;
    playPopSound();
    setBubblePopping(term);
    setBubblePicked(term);
    const ok = term === activeBubbleRound.target.term;
    const nextScore = ok ? bubbleScore + 1 : bubbleScore;
    const nextCombo = ok ? combo + 1 : 0;
    const gained = ok ? 15 + Math.min(nextCombo - 1, 5) * 5 : 0;
    const nextPoints = points + gained;
    const nextBestCombo = Math.max(bestComboRun, nextCombo);

    if (ok) {
      setBubbleScore(nextScore);
      triggerPositive(15, combo, 'Tam isabet!', 'Pop! Spot on!');
    } else {
      triggerRetry(`Aranan: ${activeBubbleRound.target.term}`, `Target was: ${activeBubbleRound.target.term}`);
    }

    schedule(() => {
      if (bubbleIdx + 1 >= bubbleRounds.length) {
        finishGame({
          gameId: 'bubble_pop',
          scoreValue: nextScore,
          totalTarget: bubbleRounds.length,
          correctCount: nextScore,
          primaryStatLabel: isTr ? 'Doğru' : 'Popped',
          primaryStatValue: `${nextScore}/${bubbleRounds.length}`,
          overridePoints: nextPoints,
          overrideBestCombo: nextBestCombo,
        });
      } else {
        setBubbleIdx((i) => i + 1);
        setBubblePicked(null);
        setBubblePopping(null);
        setShowHint(false);
      }
    }, 900);
  }

  function handleCsPick(key: string) {
    if (!activeCsRound || csPicked) return;
    setCsPicked(key);
    const ok = key === activeCsRound.target.key;
    const nextScore = ok ? csScore + 1 : csScore;
    const nextCombo = ok ? combo + 1 : 0;
    const gained = ok ? 10 + Math.min(nextCombo - 1, 5) * 5 : 0;
    const nextPoints = points + gained;
    const nextBestCombo = Math.max(bestComboRun, nextCombo);

    if (ok) {
      setCsScore(nextScore);
      triggerPositive(10, combo);
    } else {
      triggerRetry(`Doğrusu: ${activeCsRound.target.labelTr}`, `It was: ${activeCsRound.target.labelEn}`);
    }

    schedule(() => {
      if (csIdx + 1 >= colorShapeRounds.length) {
        finishGame({
          gameId: 'color_shape',
          scoreValue: nextScore,
          totalTarget: colorShapeRounds.length,
          correctCount: nextScore,
          primaryStatLabel: isTr ? 'Doğru' : 'Correct',
          primaryStatValue: `${nextScore}/${colorShapeRounds.length}`,
          overridePoints: nextPoints,
          overrideBestCombo: nextBestCombo,
        });
      } else {
        setCsIdx((i) => i + 1);
        setCsPicked(null);
        setShowHint(false);
      }
    }, 900);
  }

  function handleMlPick(choice: string) {
    if (!activeMlRound || mlPicked) return;
    setMlPicked(choice);
    const ok = choice === activeMlRound.missing;
    const nextScore = ok ? mlScore + 1 : mlScore;
    const nextCombo = ok ? combo + 1 : 0;
    const gained = ok ? 15 + Math.min(nextCombo - 1, 5) * 5 : 0;
    const nextPoints = points + gained;
    const nextBestCombo = Math.max(bestComboRun, nextCombo);

    if (ok) {
      setMlScore(nextScore);
      triggerPositive(15, combo, 'Doğru ses!', 'Right sound!');
      void speakEnglish(activeMlRound.word, teacherId, true, rate).catch(() => undefined);
    } else {
      triggerRetry(`Doğru harf: "${activeMlRound.missing}"`, `Correct: "${activeMlRound.missing}"`);
    }

    schedule(() => {
      if (mlIdx + 1 >= missingLetterRounds.length) {
        finishGame({
          gameId: 'missing_letter',
          scoreValue: nextScore,
          totalTarget: missingLetterRounds.length,
          correctCount: nextScore,
          primaryStatLabel: isTr ? 'Doğru' : 'Correct',
          primaryStatValue: `${nextScore}/${missingLetterRounds.length}`,
          overridePoints: nextPoints,
          overrideBestCombo: nextBestCombo,
        });
      } else {
        setMlIdx((i) => i + 1);
        setMlPicked(null);
        setShowHint(false);
      }
    }, 950);
  }

  function handleSbTap(shuffledIdx: number) {
    if (!activeSbRound || sbStatus !== 'playing' || sbChosenIndices.includes(shuffledIdx)) return;
    playTapSound();
    const tokenText = activeSbRound.shuffled[shuffledIdx].text;
    void speakEnglish(tokenText.replace(/[.,!?]/g, ''), teacherId, true, rate).catch(() => undefined);
    const next = [...sbChosenIndices, shuffledIdx];
    setSbChosenIndices(next);

    if (next.length === activeSbRound.tokens.length) {
      const built = next.map((i) => activeSbRound.shuffled[i].text).join(' ');
      const ok = built === activeSbRound.tokens.join(' ');
      if (ok) {
        const nextScore = sbScore + 1;
        const nextCombo = combo + 1;
        const gained = 20 + Math.min(nextCombo - 1, 5) * 5;
        const nextPoints = points + gained;
        const nextBestCombo = Math.max(bestComboRun, nextCombo);

        setSbScore(nextScore);
        setSbStatus('right');
        triggerPositive(20, combo, 'Harika cümle!', 'Great sentence!');
        void speakEnglish(activeSbRound.en, teacherId, true, rate).catch(() => undefined);

        schedule(() => {
          if (sbIdx + 1 >= sentenceRounds.length) {
            finishGame({
              gameId: 'sentence_builder',
              scoreValue: nextScore,
              totalTarget: sentenceRounds.length,
              correctCount: nextScore,
              primaryStatLabel: isTr ? 'Doğru Cümle' : 'Sentences',
              primaryStatValue: `${nextScore}/${sentenceRounds.length}`,
              overridePoints: nextPoints,
              overrideBestCombo: nextBestCombo,
            });
          } else {
            setSbIdx((i) => i + 1);
            setSbChosenIndices([]);
            setSbStatus('playing');
            setShowHint(false);
          }
        }, 1250);
      } else {
        setSbStatus('wrong');
        triggerRetry('Sırayı tekrar kontrol et!', 'Check the word order!');
        schedule(() => {
          setSbChosenIndices([]);
          setSbStatus('playing');
        }, 900);
      }
    }
  }

  function handleSortPick(bucketId: string) {
    if (!activeSortCard || sortFeedback) return;
    playDropSound();
    const ok = bucketId === activeSortCard.bucketId;
    setSortFeedback({ bucketId, ok });
    const nextScore = ok ? sortScore + 1 : sortScore;
    const nextCombo = ok ? combo + 1 : 0;
    const gained = ok ? 10 + Math.min(nextCombo - 1, 5) * 5 : 0;
    const nextPoints = points + gained;
    const nextBestCombo = Math.max(bestComboRun, nextCombo);

    if (ok) {
      setSortScore(nextScore);
      triggerPositive(10, combo, 'Doğru sepet!', 'Right basket!');
    } else {
      const targetBucket = sortConfig.buckets.find((b) => b.id === activeSortCard.bucketId);
      triggerRetry(
        `Doğru sepet: ${targetBucket?.labelTr || ''}`,
        `It belongs in: ${targetBucket?.labelEn || ''}`
      );
    }

    schedule(() => {
      if (sortIdx + 1 >= sortDeck.length) {
        finishGame({
          gameId: 'category_sort',
          scoreValue: nextScore,
          totalTarget: sortDeck.length,
          correctCount: nextScore,
          primaryStatLabel: isTr ? 'Doğru' : 'Sorted',
          primaryStatValue: `${nextScore}/${sortDeck.length}`,
          overridePoints: nextPoints,
          overrideBestCombo: nextBestCombo,
        });
      } else {
        setSortIdx((i) => i + 1);
        setSortFeedback(null);
        setShowHint(false);
      }
    }, 820);
  }

  // Keyboard shortcuts (Escape = lobby, Space = replay audio, 1-4/arrows)
  useEffect(() => {
    if (screen !== 'PLAYING') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        backToLobby();
        return;
      }
      if (e.key === ' ') {
        e.preventDefault();
        if (game === 'listen' && activeListenRound) {
          void speakEnglish(activeListenRound.target.term, teacherId, true, rate).catch(() => undefined);
        } else if (game === 'bubble_pop' && activeBubbleRound) {
          void speakEnglish(activeBubbleRound.target.term, teacherId, true, rate).catch(() => undefined);
        } else if (game === 'color_shape' && activeCsRound) {
          void speakEnglish(activeCsRound.target.labelEn, teacherId, true, rate).catch(() => undefined);
        } else if (game === 'missing_letter' && activeMlRound) {
          void speakEnglish(activeMlRound.word, teacherId, true, rate).catch(() => undefined);
        } else if (game === 'sentence_builder' && activeSbRound) {
          void speakEnglish(activeSbRound.en, teacherId, true, rate).catch(() => undefined);
        } else if (game === 'category_sort' && activeSortCard) {
          void speakEnglish(activeSortCard.term, teacherId, true, rate).catch(() => undefined);
        }
        return;
      }
      if (game === 'category_sort' && activeSortCard && !sortFeedback) {
        if (e.key === 'ArrowLeft') handleSortPick(sortConfig.buckets[0].id);
        if (e.key === 'ArrowRight') handleSortPick(sortConfig.buckets[1].id);
        return;
      }
      const num = Number(e.key);
      if (num >= 1 && num <= 6) {
        if (game === 'listen' && activeListenRound && !listenPicked && activeListenRound.options[num - 1]) {
          handleListenPick(activeListenRound.options[num - 1].term);
        } else if (game === 'bubble_pop' && activeBubbleRound && !bubblePicked && activeBubbleRound.bubbles[num - 1]) {
          handleBubblePop(activeBubbleRound.bubbles[num - 1].term);
        } else if (game === 'color_shape' && activeCsRound && !csPicked && activeCsRound.options[num - 1]) {
          handleCsPick(activeCsRound.options[num - 1].key);
        } else if (game === 'missing_letter' && activeMlRound && !mlPicked && activeMlRound.options[num - 1]) {
          handleMlPick(activeMlRound.options[num - 1]);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  // Compute progress segments for the active game HUD
  const progressInfo = (() => {
    if (game === 'memory') return { current: matchedTerms.length, total: memoryPairCount };
    if (game === 'listen') return { current: listenIdx + (listenPicked ? 1 : 0), total: listenRounds.length };
    if (game === 'bubble_pop') return { current: bubbleIdx + (bubblePicked ? 1 : 0), total: bubbleRounds.length };
    if (game === 'color_shape') return { current: csIdx + (csPicked ? 1 : 0), total: colorShapeRounds.length };
    if (game === 'missing_letter') return { current: mlIdx + (mlPicked ? 1 : 0), total: missingLetterRounds.length };
    if (game === 'sentence_builder') return { current: sbIdx + (sbStatus === 'right' ? 1 : 0), total: sentenceRounds.length };
    return { current: sortIdx + (sortFeedback ? 1 : 0), total: sortDeck.length };
  })();

  // Hint target index for sentence builder
  const nextExpectedSentenceToken = activeSbRound
    ? activeSbRound.tokens[sbChosenIndices.length]
    : null;

  return (
    <div className="space-y-5">
      <CelebrationBurst active={showBurst} onDone={() => setShowBurst(false)} />

      {/* ===== LOBBY ===== */}
      {screen === 'LOBBY' && (
        <GameLobby
          uiLang={uiLang}
          difficulty={difficulty}
          theme={theme}
          progress={progress}
          onChangeDifficulty={setDifficulty}
          onChangeTheme={setTheme}
          onStartGame={(id) => startGame(id)}
        />
      )}

      {/* ===== VICTORY ===== */}
      {screen === 'VICTORY' && victory && (
        <GameVictoryScreen
          uiLang={uiLang}
          gameTitle={isTr ? gameMeta.titleTr : gameMeta.titleEn}
          stars={victory.stars}
          primaryStatLabel={victory.primaryStatLabel}
          primaryStatValue={victory.primaryStatValue}
          scorePoints={victory.scorePoints}
          bestCombo={victory.bestCombo}
          elapsedSeconds={victory.elapsedSeconds}
          isNewRecord={victory.isNewRecord}
          ogoVariant={ogoVariant}
          ogoAccessory={ogoAccessory}
          onPlayAgain={() => startGame(victory.gameId)}
          onBackToLobby={backToLobby}
        />
      )}

      {/* ===== ACTIVE PLAY ===== */}
      {screen === 'PLAYING' && (
        <div className="space-y-4">
          {/* Unified Game HUD */}
          <div className="bg-white rounded-3xl border border-[#DCE6F5] p-3.5 sm:p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <div className="flex items-center gap-2.5 min-w-0">
                <button
                  type="button"
                  onClick={backToLobby}
                  className="min-h-[40px] px-3 rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {isTr ? 'Oyunlar' : 'Games'}
                </button>
                <div className="min-w-0">
                  <p className="font-display text-sm sm:text-base font-bold text-[#0D2B6B] truncate leading-tight">
                    {isTr ? gameMeta.titleTr : gameMeta.titleEn}
                  </p>
                  <p className="text-[11px] text-[#52678E] truncate">
                    {isTr ? diffMeta.labelTr : diffMeta.labelEn}
                    {(game === 'memory' || game === 'listen' || game === 'bubble_pop') && (
                      <>
                        {' · '}
                        {isTr ? themeMeta.labelTr : themeMeta.labelEn}
                      </>
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0 flex-wrap">
                {/* Live Points + Floating XP pop */}
                <div className="relative flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#FFF7E6] border border-[#FDE68A] text-xs font-bold text-[#0D2B6B] tabular-nums">
                  <Star className="w-3.5 h-3.5 text-[#F59724] fill-[#FACC15]" />
                  <span>{points}</span>
                  {floatingXp && (
                    <span
                      key={floatingXp.key}
                      aria-hidden="true"
                      className="game-floating-xp absolute -top-2 right-0 text-xs font-extrabold text-[#16A34A] whitespace-nowrap pointer-events-none"
                    >
                      {floatingXp.label}
                    </span>
                  )}
                </div>

                {/* Live Combo Streak */}
                {combo >= 2 && (
                  <div
                    key={comboBumpKey}
                    className="game-combo-bump flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-xs font-bold text-[#DC2626] tabular-nums"
                  >
                    <Flame className="w-3.5 h-3.5 fill-[#EF4444]" />
                    {combo}×
                  </div>
                )}

                {game !== 'memory' && (
                  <button
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setSlowMode((s) => !s);
                    }}
                    className={`min-h-[36px] px-2.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      slowMode
                        ? 'bg-[#E6F9F9] border-[#19C6C5] text-[#0D2B6B]'
                        : 'bg-[#F4F8FD] border-[#DCE6F5] text-[#52678E]'
                    }`}
                  >
                    {slowMode ? '0.75× ✓' : '0.75×'}
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    const next = !sfxOn;
                    setSoundFxEnabled(next);
                    if (next) playTapSound();
                  }}
                  aria-label={isTr ? 'Ses efektlerini aç veya kapat' : 'Toggle sound effects'}
                  className="min-w-[36px] min-h-[36px] rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] inline-flex items-center justify-center cursor-pointer"
                >
                  {sfxOn ? <Volume2 className="w-4 h-4 text-[#287CF5]" /> : <VolumeX className="w-4 h-4 text-[#94A3B8]" />}
                </button>
              </div>
            </div>

            {/* Segmented Round Progress Bar */}
            <div className="flex items-center gap-1.5">
              <div className="flex-1 flex items-center gap-1">
                {Array.from({ length: progressInfo.total }).map((_, idx) => {
                  const done = idx < progressInfo.current;
                  return (
                    <span
                      key={idx}
                      className={`h-2 flex-1 rounded-full transition-colors duration-200 ${
                        done ? 'bg-[#19C6C5]' : 'bg-[#EAF2FD]'
                      }`}
                    />
                  );
                })}
              </div>
              <span className="text-[11px] font-semibold text-[#52678E] tabular-nums shrink-0 pl-1">
                {progressInfo.current}/{progressInfo.total}
              </span>
            </div>
          </div>

          {/* Live Ogo Coach Strip */}
          <div className="flex items-center justify-between gap-3 px-1">
            <div className="flex items-center gap-2.5 min-w-0">
              <OgoCharacter
                variant={ogoVariant}
                accessory={ogoAccessory}
                state={ogoState}
                size="xs"
                uiLang={uiLang}
                alt="Ogo"
                className="shrink-0"
              />
              <p className="text-xs sm:text-sm font-semibold text-[#0D2B6B] truncate">
                {ogoMsg || (isTr ? 'Harika gidiyorsun!' : 'You are doing great!')}
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              {game !== 'memory' && (
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    setShowHint((h) => !h);
                  }}
                  className={`min-h-[36px] px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap ${
                    showHint
                      ? 'bg-[#FFF7E6] border-[#FFAB45] text-[#B45309]'
                      : 'bg-white border-[#DCE6F5] text-[#52678E] hover:text-[#0D2B6B]'
                  }`}
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {isTr ? 'İpucu' : 'Hint'}
                </button>
              )}
              <button
                type="button"
                onClick={() => startGame(game)}
                className="min-h-[36px] px-3 rounded-xl bg-white hover:bg-[#EAF2FD] border border-[#DCE6F5] text-xs font-semibold text-[#287CF5] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                {isTr ? 'Yeni' : 'New'}
              </button>
            </div>
          </div>

          {/* ===== 1. MEMORY FLIP (3D) ===== */}
          {game === 'memory' && (
            <div className="space-y-3">
              {peekActive && (
                <div className="rounded-2xl bg-[#EAF2FD] border border-[#BFDBFE] px-4 py-2.5 flex items-center justify-center gap-2 text-xs font-bold text-[#0D2B6B]">
                  <Eye className="w-4 h-4 text-[#287CF5]" />
                  {isTr ? 'Kartların yerlerini aklında tut!' : 'Memorize where each card hides!'}
                </div>
              )}

              <div
                className={`grid gap-3 ${
                  difficulty === 'hard'
                    ? 'grid-cols-4'
                    : difficulty === 'easy'
                      ? 'grid-cols-2 sm:grid-cols-4'
                      : 'grid-cols-3 sm:grid-cols-4'
                }`}
              >
                {memoryCards.map((card) => {
                  const isMatched = matchedTerms.includes(card.term);
                  const isFaceUp = peekActive || isMatched || flippedIds.includes(card.id);
                  return (
                    <button
                      key={card.id}
                      type="button"
                      onClick={() => handleFlip(card)}
                      aria-label={isFaceUp ? card.term : isTr ? 'Kapalı kart' : 'Hidden card'}
                      className="memory-card-perspective h-[112px] sm:h-[128px] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#287CF5] rounded-2xl"
                    >
                      <div className={`memory-card-inner ${isFaceUp ? 'memory-card-flipped' : ''}`}>
                        {/* Back */}
                        <div className="memory-card-face rounded-2xl bg-[#0D2B6B] hover:bg-[#173E8C] border-2 border-[#0D2B6B] flex flex-col items-center justify-center gap-1 text-white shadow-sm">
                          <span className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center font-display font-bold text-lg">
                            ?
                          </span>
                          <span className="text-[10px] font-medium text-white/70">ÖğrenGo</span>
                        </div>
                        {/* Front */}
                        <div
                          className={`memory-card-face memory-card-front rounded-2xl border-2 p-2.5 flex flex-col items-center justify-center gap-1 ${
                            isMatched
                              ? 'bg-[#E6F9F9] border-[#19C6C5]'
                              : 'bg-white border-[#287CF5] shadow-sm'
                          }`}
                        >
                          {card.kind === 'picture' ? (
                            <WordIllustration
                              word={card.term}
                              size="small"
                              className="w-16 h-16 sm:w-20 sm:h-20"
                              context={card.tr}
                            />
                          ) : (
                            <>
                              <span className="font-display font-bold text-base sm:text-lg text-[#0D2B6B] leading-tight">
                                {card.term}
                              </span>
                              <span className="text-[11px] text-[#52678E] leading-tight">{card.tr}</span>
                            </>
                          )}
                          {isMatched && (
                            <span className="absolute top-1.5 right-1.5 w-5 h-5 rounded-full bg-[#19C6C5] text-white flex items-center justify-center">
                              <Check className="w-3 h-3 stroke-[3]" />
                            </span>
                          )}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
              <p className="text-center text-xs text-[#52678E] tabular-nums">
                {isTr ? `Hamle: ${moves} · Eşleşen: ${matchedTerms.length}/${memoryPairCount}` : `Moves: ${moves} · Matched: ${matchedTerms.length}/${memoryPairCount}`}
              </p>
            </div>
          )}

          {/* ===== 2. LISTEN & CATCH ===== */}
          {game === 'listen' && activeListenRound && (
            <div key={listenIdx} className="game-pop-in bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-7 max-w-2xl mx-auto text-center space-y-5">
              <div className="space-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Sesi dinle, doğru resmi seç!' : 'Listen and tap the right picture!'}
                </h3>
                {showHint && (
                  <p className="text-xs font-semibold text-[#B45309]">
                    {isTr ? `İpucu (Türkçe): ${activeListenRound.target.tr}` : `Hint (Turkish): ${activeListenRound.target.tr}`}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => void speakEnglish(activeListenRound.target.term, teacherId, true, rate).catch(() => undefined)}
                className="min-h-[52px] px-7 rounded-2xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-sm transition-transform active:scale-[0.97]"
              >
                <Volume2 className="w-5 h-5" />
                {isTr ? 'Tekrar Dinle' : 'Play Word'}
              </button>

              <div className={`grid gap-3.5 pt-1 ${activeListenRound.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {activeListenRound.options.map((opt, idx) => {
                  const show = Boolean(listenPicked);
                  const isTarget = opt.term === activeListenRound.target.term;
                  const isPicked = opt.term === listenPicked;
                  return (
                    <button
                      key={opt.term}
                      type="button"
                      disabled={show}
                      onClick={() => handleListenPick(opt.term)}
                      className={`relative min-h-[138px] rounded-2xl border-2 p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.97] ${
                        show && isTarget
                          ? 'bg-[#DCFCE7] border-[#16A34A] lesson-answer-success'
                          : show && isPicked && !isTarget
                            ? 'bg-[#FEE2E2] border-[#DC2626] lesson-answer-shake'
                            : 'bg-[#F4F8FD] hover:bg-[#EAF2FD] border-[#DCE6F5] hover:border-[#287CF5]'
                      }`}
                    >
                      <span className="absolute top-2 left-2.5 text-[10px] font-bold text-[#94A3B8] tabular-nums">
                        {idx + 1}
                      </span>
                      <WordIllustration word={opt.term} size="small" className="w-20 h-20" context={opt.tr} />
                      {show && (
                        <span className="font-display font-bold text-xs text-[#0D2B6B] inline-flex items-center gap-1">
                          {isTarget ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : isPicked ? <X className="w-3.5 h-3.5 text-[#DC2626]" /> : null}
                          {opt.term}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===== 3. BUBBLE POP (NEW!) ===== */}
          {game === 'bubble_pop' && activeBubbleRound && (
            <div
              key={bubbleIdx}
              className="game-pop-in rounded-3xl border border-[#BAE6FD] bg-gradient-to-b from-[#F0F9FF] via-[#E0F2FE]/55 to-white p-5 sm:p-7 max-w-3xl mx-auto text-center space-y-5"
            >
              <div className="space-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Söylenen balon hangisi? Dokun ve patlat!' : 'Pop the bubble you hear!'}
                </h3>
                {showHint && (
                  <p className="text-xs font-semibold text-[#B45309]">
                    {isTr ? `İpucu: ${activeBubbleRound.target.tr}` : `Hint: ${activeBubbleRound.target.tr}`}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => void speakEnglish(activeBubbleRound.target.term, teacherId, true, rate).catch(() => undefined)}
                className="min-h-[50px] px-7 rounded-2xl bg-[#0EA5E9] hover:bg-[#0284C7] text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-sm transition-transform active:scale-[0.97]"
              >
                <Volume2 className="w-5 h-5" />
                {isTr ? 'Balonu Dinle' : 'Hear Bubble'}
              </button>

              <div
                className={`grid gap-4 sm:gap-5 pt-2 justify-items-center ${
                  activeBubbleRound.bubbles.length === 4
                    ? 'grid-cols-2 max-w-lg mx-auto'
                    : 'grid-cols-2 sm:grid-cols-3'
                }`}
              >
                {activeBubbleRound.bubbles.map((bubble, idx) => {
                  const style = BUBBLE_STYLES[idx % BUBBLE_STYLES.length];
                  const show = Boolean(bubblePicked);
                  const isTarget = bubble.term === activeBubbleRound.target.term;
                  const isPicked = bubble.term === bubblePicked;
                  const isPopping = bubblePopping === bubble.term;
                  return (
                    <button
                      key={bubble.term}
                      type="button"
                      disabled={show}
                      onClick={() => handleBubblePop(bubble.term)}
                      style={{ animationDelay: `${idx * 0.25}s` }}
                      className={`relative w-32 h-32 sm:w-36 sm:h-36 rounded-full border-2 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors ${
                        isPopping
                          ? 'game-bubble-pop'
                          : 'game-bubble-float hover:scale-105'
                      } ${
                        show && isTarget
                          ? 'bg-[#DCFCE7] border-[#16A34A]'
                          : show && isPicked && !isTarget
                            ? 'bg-[#FEE2E2] border-[#DC2626]'
                            : `${style.bg} ${style.border} ${style.glow}`
                      }`}
                    >
                      {/* Glossy bubble highlight */}
                      <span
                        aria-hidden="true"
                        className="absolute top-3 left-6 w-6 h-3 rounded-full bg-white/80 -rotate-25 pointer-events-none"
                      />
                      <WordIllustration word={bubble.term} size="small" className="w-16 h-16 sm:w-20 sm:h-20 bg-transparent border-0" context={bubble.tr} />
                      {show && (
                        <span className="font-display font-bold text-[11px] text-[#0D2B6B] leading-none">
                          {bubble.term}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===== 4. COLOR & SHAPE HUNT ===== */}
          {game === 'color_shape' && activeCsRound && (
            <div key={csIdx} className="game-pop-in bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-7 max-w-2xl mx-auto text-center space-y-5">
              <div className="space-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? 'Dinle ve doğru renkli şekli bul!' : 'Listen and spot the color & shape!'}
                </h3>
                {showHint && (
                  <p className="text-xs font-semibold text-[#B45309]">
                    {isTr ? `İpucu: ${activeCsRound.target.labelTr}` : `Hint: ${activeCsRound.target.labelTr}`}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => void speakEnglish(activeCsRound.target.labelEn, teacherId, true, rate).catch(() => undefined)}
                className="min-h-[52px] px-7 rounded-2xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer transition-transform active:scale-[0.97]"
              >
                <Volume2 className="w-5 h-5" />
                {isTr ? 'Şekli Dinle' : 'Play Clue'}
              </button>

              <div className={`grid gap-3.5 pt-1 ${activeCsRound.options.length === 3 ? 'grid-cols-3' : 'grid-cols-2'}`}>
                {activeCsRound.options.map((opt, idx) => {
                  const show = Boolean(csPicked);
                  const isTarget = opt.key === activeCsRound.target.key;
                  const isPicked = opt.key === csPicked;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      disabled={show}
                      onClick={() => handleCsPick(opt.key)}
                      className={`relative min-h-[138px] rounded-2xl border-2 p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.97] ${
                        show && isTarget
                          ? 'bg-[#DCFCE7] border-[#16A34A] lesson-answer-success'
                          : show && isPicked && !isTarget
                            ? 'bg-[#FEE2E2] border-[#DC2626] lesson-answer-shake'
                            : 'bg-[#F4F8FD] hover:bg-[#EAF2FD] border-[#DCE6F5] hover:border-[#FFAB45]'
                      }`}
                    >
                      <span className="absolute top-2 left-2.5 text-[10px] font-bold text-[#94A3B8] tabular-nums">
                        {idx + 1}
                      </span>
                      <ShapeSvg shape={opt.shape} fill={opt.fill} />
                      {show && (
                        <span className="font-display font-bold text-xs text-[#0D2B6B] inline-flex items-center gap-1">
                          {isTarget ? <Check className="w-3.5 h-3.5 text-[#16A34A]" /> : isPicked ? <X className="w-3.5 h-3.5 text-[#DC2626]" /> : null}
                          {opt.labelEn}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===== 5. MISSING SOUND ===== */}
          {game === 'missing_letter' && activeMlRound && (
            <div key={mlIdx} className="game-pop-in bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-7 max-w-xl mx-auto text-center space-y-5">
              <div className="flex flex-col items-center gap-3">
                <WordIllustration word={activeMlRound.word} size="large" context={activeMlRound.tr} />
                <div className="flex items-center justify-center gap-1.5 flex-wrap">
                  <span
                    className={`min-w-[56px] px-3 py-1.5 rounded-2xl border-2 border-dashed font-display text-3xl sm:text-4xl font-extrabold uppercase ${
                      mlPicked
                        ? mlPicked === activeMlRound.missing
                          ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D]'
                          : 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B]'
                        : 'bg-[#F5F3FF] border-[#8B5CF6] text-[#8B5CF6]'
                    }`}
                  >
                    {mlPicked ? activeMlRound.missing : '?'}
                  </span>
                  <span className="font-display text-3xl sm:text-4xl font-extrabold tracking-wide text-[#0D2B6B] uppercase">
                    {activeMlRound.word.slice(activeMlRound.missing.length)}
                  </span>
                </div>
                <p className="text-xs font-medium text-[#52678E]">{activeMlRound.tr}</p>
                {showHint && (
                  <p className="text-xs font-semibold text-[#B45309]">
                    {isTr ? activeMlRound.cueTr : activeMlRound.cueEn}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void speakEnglish(activeMlRound.word, teacherId, true, rate).catch(() => undefined)}
                  className="min-h-[44px] px-6 rounded-xl bg-[#EAF2FD] hover:bg-[#DCEAFE] text-[#0D2B6B] font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4 text-[#287CF5]" />
                  {isTr ? 'Kelimeyi Dinle' : 'Hear Word'}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 pt-1">
                {activeMlRound.options.map((opt, idx) => {
                  const show = Boolean(mlPicked);
                  const isTarget = opt === activeMlRound.missing;
                  const isPicked = opt === mlPicked;
                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={show}
                      onClick={() => handleMlPick(opt)}
                      className={`relative min-h-[72px] rounded-2xl border-2 font-display text-2xl font-extrabold uppercase cursor-pointer transition-all active:scale-[0.96] ${
                        show && isTarget
                          ? 'bg-[#DCFCE7] border-[#16A34A] text-[#14532D] lesson-answer-success'
                          : show && isPicked && !isTarget
                            ? 'bg-[#FEE2E2] border-[#DC2626] text-[#991B1B] lesson-answer-shake'
                            : 'bg-[#F4F8FD] hover:bg-[#F5F3FF] border-[#DCE6F5] hover:border-[#8B5CF6] text-[#0D2B6B]'
                      }`}
                    >
                      <span className="absolute top-1.5 left-2.5 text-[10px] font-bold text-[#94A3B8] tabular-nums">
                        {idx + 1}
                      </span>
                      {opt}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===== 6. SENTENCE STUDIO ===== */}
          {game === 'sentence_builder' && activeSbRound && (
            <div key={sbIdx} className="game-pop-in bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-7 max-w-2xl mx-auto text-center space-y-5">
              <div className="flex flex-col items-center gap-2.5">
                <WordIllustration word={activeSbRound.wordForVisual} size="small" className="w-20 h-20" context={activeSbRound.tr} />
                <h3 className="font-display text-lg sm:text-xl font-bold text-[#0D2B6B]">{activeSbRound.tr}</h3>
                {showHint && nextExpectedSentenceToken && (
                  <p className="text-xs font-semibold text-[#B45309]">
                    {isTr
                      ? `Sıradaki kelime: "${nextExpectedSentenceToken}"`
                      : `Next word: "${nextExpectedSentenceToken}"`}
                  </p>
                )}
                <button
                  type="button"
                  onClick={() => void speakEnglish(activeSbRound.en, teacherId, true, rate).catch(() => undefined)}
                  className="min-h-[44px] px-6 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white font-semibold text-xs inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  {isTr ? 'Cümleyi Dinle' : 'Listen to Sentence'}
                </button>
              </div>

              {/* Assembly Slot Tray */}
              <div
                className={`min-h-[72px] rounded-2xl border-2 p-3 flex flex-wrap items-center justify-center gap-2 transition-colors ${
                  sbStatus === 'right'
                    ? 'bg-[#DCFCE7] border-[#16A34A] lesson-answer-success'
                    : sbStatus === 'wrong'
                      ? 'bg-[#FEE2E2] border-[#DC2626] lesson-answer-shake'
                      : 'bg-[#F4F8FD] border-dashed border-[#CBD5E1]'
                }`}
              >
                {sbChosenIndices.length === 0 ? (
                  <span className="text-xs text-[#52678E]">
                    {isTr ? 'Kelimelere doğru sırayla dokun.' : 'Tap the word tiles in order.'}
                  </span>
                ) : (
                  sbChosenIndices.map((idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (sbStatus !== 'playing') return;
                        playUndoSound();
                        setSbChosenIndices((prev) => prev.filter((x) => x !== idx));
                      }}
                      className="game-pop-in min-h-[42px] px-4 rounded-xl bg-white border-2 border-[#287CF5] text-[#0D2B6B] font-display font-bold text-sm cursor-pointer shadow-sm"
                    >
                      {activeSbRound.shuffled[idx].text}
                    </button>
                  ))
                )}
              </div>

              {/* Word Bank Tiles */}
              <div className="flex flex-wrap items-center justify-center gap-2.5">
                {activeSbRound.shuffled.map((tok, i) => {
                  const used = sbChosenIndices.includes(i);
                  const isHintMatch = showHint && !used && tok.text === nextExpectedSentenceToken;
                  return (
                    <button
                      key={`${tok.text}-${i}`}
                      type="button"
                      disabled={used || sbStatus !== 'playing'}
                      onClick={() => handleSbTap(i)}
                      className={`min-h-[48px] px-5 rounded-2xl border-2 font-display font-bold text-sm cursor-pointer transition-all active:scale-[0.96] ${
                        used
                          ? 'bg-[#F4F8FD] border-[#DCE6F5] text-[#52678E]/30 cursor-default'
                          : isHintMatch
                            ? 'bg-[#FFF7E6] border-[#FFAB45] text-[#0D2B6B]'
                            : 'bg-white hover:bg-[#EAF2FD] border-[#DCE6F5] hover:border-[#287CF5] text-[#0D2B6B] shadow-sm'
                      }`}
                    >
                      {tok.text}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* ===== 7. SMART CATEGORY SORT (NEW!) ===== */}
          {game === 'category_sort' && activeSortCard && (
            <div key={sortIdx} className="game-pop-in bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-7 max-w-2xl mx-auto text-center space-y-6">
              <div className="space-y-1">
                <h3 className="font-display text-xl sm:text-2xl font-bold text-[#0D2B6B]">
                  {isTr ? sortConfig.titleTr : sortConfig.titleEn}
                </h3>
                <p className="text-xs text-[#52678E]">
                  {isTr ? 'Bu kelime hangi sepete ait?' : 'Which basket does this word belong in?'}
                </p>
              </div>

              {/* Center Item Card */}
              <div className="inline-flex flex-col items-center gap-2.5 rounded-3xl bg-[#F4F8FD] border-2 border-[#DCE6F5] px-8 py-5 mx-auto">
                <WordIllustration word={activeSortCard.term} size="large" context={activeSortCard.tr} />
                <div className="space-y-0.5">
                  <p className="font-display text-2xl font-bold text-[#0D2B6B]">{activeSortCard.term}</p>
                  {showHint && (
                    <p className="text-xs font-semibold text-[#B45309]">{activeSortCard.tr}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => void speakEnglish(activeSortCard.term, teacherId, true, rate).catch(() => undefined)}
                  className="min-h-[38px] px-4 rounded-xl bg-white border border-[#DCE6F5] text-xs font-semibold text-[#287CF5] inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" />
                  {isTr ? 'Dinle' : 'Hear Word'}
                </button>
              </div>

              {/* Two Tactile Sorting Baskets */}
              <div className="grid grid-cols-2 gap-4">
                {sortConfig.buckets.map((bucket, idx) => {
                  const isPicked = sortFeedback?.bucketId === bucket.id;
                  const isOk = Boolean(isPicked && sortFeedback?.ok);
                  const isBad = Boolean(isPicked && !sortFeedback?.ok);
                  const isTargetReveal = Boolean(sortFeedback && !sortFeedback.ok && activeSortCard.bucketId === bucket.id);
                  return (
                    <button
                      key={bucket.id}
                      type="button"
                      disabled={Boolean(sortFeedback)}
                      onClick={() => handleSortPick(bucket.id)}
                      style={{
                        backgroundColor: isOk || isTargetReveal ? '#DCFCE7' : isBad ? '#FEE2E2' : bucket.softBg,
                        borderColor: isOk || isTargetReveal ? '#16A34A' : isBad ? '#DC2626' : bucket.borderColor,
                      }}
                      className={`min-h-[120px] rounded-3xl border-2 p-4 flex flex-col items-center justify-center gap-2 cursor-pointer transition-transform active:scale-[0.96] hover:-translate-y-0.5 ${
                        isOk ? 'lesson-answer-success' : isBad ? 'lesson-answer-shake' : ''
                      }`}
                    >
                      <WordIllustration word={bucket.sampleWord} size="small" className="w-12 h-12 bg-white" />
                      <span className="font-display text-base sm:text-lg font-bold text-[#0D2B6B] inline-flex items-center gap-1.5">
                        {isOk || isTargetReveal ? <Check className="w-4 h-4 text-[#16A34A]" /> : isBad ? <X className="w-4 h-4 text-[#DC2626]" /> : null}
                        {isTr ? bucket.labelTr : bucket.labelEn}
                      </span>
                      <span className="text-[10px] font-medium text-[#52678E]">
                        {idx === 0 ? '←' : '→'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
