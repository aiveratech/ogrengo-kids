import { PRE_A1_WORD_LEXICON } from './preA1Lexicon';

export type ArcadeGameId =
  | 'memory'
  | 'listen'
  | 'bubble_pop'
  | 'color_shape'
  | 'missing_letter'
  | 'sentence_builder'
  | 'category_sort';

export type ArcadeDifficulty = 'easy' | 'medium' | 'hard';

export type ArcadeThemeId =
  | 'all'
  | 'animals'
  | 'food'
  | 'toys_vehicles'
  | 'school_home'
  | 'nature_weather';

export interface GameWord {
  term: string;
  tr: string;
}

export interface MissingLetterItem {
  word: string;
  tr: string;
  missing: string;
  options: string[];
  level: ArcadeDifficulty;
  cueTr: string;
  cueEn: string;
}

export interface SentenceItem {
  en: string;
  tr: string;
  wordForVisual: string;
  tokens: string[];
  level: ArcadeDifficulty;
}

export interface SortBucket {
  id: string;
  labelTr: string;
  labelEn: string;
  color: string;
  softBg: string;
  borderColor: string;
  sampleWord: string;
  words: string[];
}

export interface SortRoundConfig {
  id: string;
  titleTr: string;
  titleEn: string;
  buckets: [SortBucket, SortBucket];
}

export interface ArcadeGameMeta {
  id: ArcadeGameId;
  titleTr: string;
  titleEn: string;
  taglineTr: string;
  taglineEn: string;
  skillTr: string;
  skillEn: string;
  accent: string;
  softBg: string;
  borderTint: string;
  bestIsLower?: boolean;
  defaultTargetTr: string;
  defaultTargetEn: string;
}

export interface GameRecord {
  bestScore: number;
  bestStars: number; // 0..3
  plays: number;
}

export interface ArcadeProgress {
  records: Partial<Record<ArcadeGameId, GameRecord>>;
  totalCorrect: number;
  totalSessions: number;
  bestCombo: number;
  dailyDate: string;
  dailySessions: number;
}

export interface ArcadeTrophy {
  id: string;
  titleTr: string;
  titleEn: string;
  descTr: string;
  descEn: string;
  color: string;
  unlocked: boolean;
  progressText: string;
}

export const ARCADE_PROGRESS_KEY = 'ogrengo_arcade_progress_v2';

export const ARCADE_THEMES: Array<{ id: ArcadeThemeId; labelTr: string; labelEn: string }> = [
  { id: 'all', labelTr: 'Karışık', labelEn: 'Mixed' },
  { id: 'animals', labelTr: 'Hayvanlar', labelEn: 'Animals' },
  { id: 'food', labelTr: 'Yiyecek', labelEn: 'Food' },
  { id: 'toys_vehicles', labelTr: 'Oyuncak & Araç', labelEn: 'Toys & Vehicles' },
  { id: 'school_home', labelTr: 'Okul & Ev', labelEn: 'School & Home' },
  { id: 'nature_weather', labelTr: 'Doğa & Hava', labelEn: 'Nature & Weather' },
];

export const ARCADE_DIFFICULTIES: Array<{ id: ArcadeDifficulty; labelTr: string; labelEn: string }> = [
  { id: 'easy', labelTr: 'Kolay', labelEn: 'Easy' },
  { id: 'medium', labelTr: 'Orta', labelEn: 'Medium' },
  { id: 'hard', labelTr: 'Usta', labelEn: 'Master' },
];

const THEME_WORD_SLUGS: Record<Exclude<ArcadeThemeId, 'all'>, string[]> = {
  animals: [
    'cat', 'dog', 'bird', 'fish', 'rabbit', 'turtle', 'lion', 'elephant',
    'giraffe', 'monkey', 'tiger', 'bear', 'panda', 'fox', 'cow', 'horse', 'sheep', 'duck',
  ],
  food: [
    'apple', 'banana', 'orange', 'egg', 'bread', 'milk', 'water', 'cheese', 'juice', 'tea', 'lemonade',
  ],
  toys_vehicles: [
    'ball', 'doll', 'car', 'train', 'teddy', 'blocks', 'kite', 'puzzle', 'robot', 'bus', 'bike', 'plane', 'boat',
  ],
  school_home: [
    'book', 'pen', 'pencil', 'bag', 'desk', 'house', 'door', 'window', 'bed', 'table', 'chair', 'cup', 'spoon', 'key', 'clock', 'phone', 'lamp',
  ],
  nature_weather: [
    'sun', 'moon', 'tree', 'flower', 'river', 'cloud', 'sunny', 'rainy', 'cloudy', 'windy', 'snowy', 'hot', 'cold',
  ],
};

function toGameWords(slugs: string[]): GameWord[] {
  return slugs
    .filter((w) => w in PRE_A1_WORD_LEXICON)
    .map((term) => ({ term, tr: PRE_A1_WORD_LEXICON[term].tr }));
}

export function getWordsForTheme(theme: ArcadeThemeId): GameWord[] {
  if (theme === 'all') {
    const unique = Array.from(new Set(Object.values(THEME_WORD_SLUGS).flat()));
    return toGameWords(unique);
  }
  return toGameWords(THEME_WORD_SLUGS[theme]);
}

export const COLOR_SHAPE_COLORS = ['red', 'blue', 'yellow', 'green', 'orange', 'purple', 'pink'] as const;
export const COLOR_SHAPE_FORMS = [
  { id: 'circle', labelEn: 'circle', labelTr: 'daire' },
  { id: 'square', labelEn: 'square', labelTr: 'kare' },
  { id: 'triangle', labelEn: 'triangle', labelTr: 'üçgen' },
  { id: 'star', labelEn: 'star', labelTr: 'yıldız' },
  { id: 'heart', labelEn: 'heart', labelTr: 'kalp' },
] as const;

const RAW_MISSING_LETTER_POOL: MissingLetterItem[] = [
  // Single letters (easy)
  { word: 'cat', tr: 'Kedi', missing: 'c', options: ['c', 'b', 'd'], level: 'easy', cueTr: 'Sert /k/ sesiyle başlar', cueEn: 'Starts with hard /k/' },
  { word: 'dog', tr: 'Köpek', missing: 'd', options: ['d', 'p', 't'], level: 'easy', cueTr: '/d/ sesiyle başlar', cueEn: 'Starts with /d/' },
  { word: 'duck', tr: 'Ördek', missing: 'd', options: ['d', 'b', 'g'], level: 'easy', cueTr: '/d/ sesiyle başlar', cueEn: 'Starts with /d/' },
  { word: 'sun', tr: 'Güneş', missing: 's', options: ['s', 'r', 'm'], level: 'easy', cueTr: '/s/ sesiyle başlar', cueEn: 'Starts with /s/' },
  { word: 'ball', tr: 'Top', missing: 'b', options: ['b', 'p', 'd'], level: 'easy', cueTr: '/b/ sesiyle başlar', cueEn: 'Starts with /b/' },
  { word: 'book', tr: 'Kitap', missing: 'b', options: ['b', 'd', 'm'], level: 'easy', cueTr: '/b/ sesiyle başlar', cueEn: 'Starts with /b/' },
  { word: 'fish', tr: 'Balık', missing: 'f', options: ['f', 'v', 's'], level: 'easy', cueTr: '/f/ sesiyle başlar', cueEn: 'Starts with /f/' },
  { word: 'hat', tr: 'Şapka', missing: 'h', options: ['h', 'n', 'm'], level: 'easy', cueTr: '/h/ sesiyle başlar', cueEn: 'Starts with /h/' },
  { word: 'milk', tr: 'Süt', missing: 'm', options: ['m', 'n', 'w'], level: 'easy', cueTr: '/m/ sesiyle başlar', cueEn: 'Starts with /m/' },
  { word: 'lion', tr: 'Aslan', missing: 'l', options: ['l', 'r', 't'], level: 'easy', cueTr: '/l/ sesiyle başlar', cueEn: 'Starts with /l/' },
  // Digraphs & tricky sounds (medium)
  { word: 'sheep', tr: 'Koyun', missing: 'sh', options: ['sh', 'ch', 's'], level: 'medium', cueTr: 'Ş (/ʃ/) sesi', cueEn: 'SH (/ʃ/) sound' },
  { word: 'shoes', tr: 'Ayakkabı', missing: 'sh', options: ['sh', 'th', 's'], level: 'medium', cueTr: 'Ş (/ʃ/) sesi', cueEn: 'SH (/ʃ/) sound' },
  { word: 'shirt', tr: 'Tişört', missing: 'sh', options: ['sh', 'ch', 't'], level: 'medium', cueTr: 'Ş (/ʃ/) sesi', cueEn: 'SH (/ʃ/) sound' },
  { word: 'shop', tr: 'Dükkan', missing: 'sh', options: ['sh', 'ch', 's'], level: 'medium', cueTr: 'Ş (/ʃ/) sesi', cueEn: 'SH (/ʃ/) sound' },
  { word: 'chair', tr: 'Sandalye', missing: 'ch', options: ['ch', 'sh', 'c'], level: 'medium', cueTr: 'Ç (/tʃ/) sesi', cueEn: 'CH (/tʃ/) sound' },
  { word: 'cheese', tr: 'Peynir', missing: 'ch', options: ['ch', 'sh', 'k'], level: 'medium', cueTr: 'Ç (/tʃ/) sesi', cueEn: 'CH (/tʃ/) sound' },
  { word: 'water', tr: 'Su', missing: 'w', options: ['w', 'v', 'm'], level: 'medium', cueTr: 'Yuvarlak dudakla /w/', cueEn: 'Rounded lips /w/' },
  { word: 'window', tr: 'Pencere', missing: 'w', options: ['w', 'v', 'n'], level: 'medium', cueTr: 'Yuvarlak dudakla /w/', cueEn: 'Rounded lips /w/' },
  // Hard digraphs & blends (hard)
  { word: 'phone', tr: 'Telefon', missing: 'ph', options: ['ph', 'f', 'p'], level: 'hard', cueTr: 'İki harf ama /f/ sesi', cueEn: 'Two letters make /f/' },
  { word: 'three', tr: 'Üç', missing: 'th', options: ['th', 't', 'f'], level: 'hard', cueTr: 'Dil ucu /θ/ sesi', cueEn: 'Soft /θ/ sound' },
  { word: 'star', tr: 'Yıldız', missing: 'st', options: ['st', 'tr', 'sk'], level: 'hard', cueTr: 'S ve T birlikte', cueEn: 'Blend S + T' },
  { word: 'tree', tr: 'Ağaç', missing: 'tr', options: ['tr', 'dr', 'st'], level: 'hard', cueTr: 'T ve R birlikte', cueEn: 'Blend T + R' },
  { word: 'flower', tr: 'Çiçek', missing: 'fl', options: ['fl', 'fr', 'pl'], level: 'hard', cueTr: 'F ve L birlikte', cueEn: 'Blend F + L' },
  { word: 'cloud', tr: 'Bulut', missing: 'cl', options: ['cl', 'cr', 'gl'], level: 'hard', cueTr: 'C ve L birlikte', cueEn: 'Blend C + L' },
];

export const MISSING_LETTER_POOL: MissingLetterItem[] = RAW_MISSING_LETTER_POOL.filter(
  (item) => item.word in PRE_A1_WORD_LEXICON
);

const RAW_SENTENCE_POOL: SentenceItem[] = [
  // Easy (3 tokens)
  { en: 'I like apples.', tr: 'Elmaları severim.', wordForVisual: 'apple', tokens: ['I', 'like', 'apples.'], level: 'easy' },
  { en: 'It is sunny.', tr: 'Hava güneşli.', wordForVisual: 'sunny', tokens: ['It', 'is', 'sunny.'], level: 'easy' },
  { en: 'Cats can jump.', tr: 'Kediler zıplayabilir.', wordForVisual: 'cat', tokens: ['Cats', 'can', 'jump.'], level: 'easy' },
  { en: 'Birds can fly.', tr: 'Kuşlar uçabilir.', wordForVisual: 'bird', tokens: ['Birds', 'can', 'fly.'], level: 'easy' },
  { en: 'We drink water.', tr: 'Biz su içeriz.', wordForVisual: 'water', tokens: ['We', 'drink', 'water.'], level: 'easy' },
  { en: 'I see stars.', tr: 'Yıldızları görüyorum.', wordForVisual: 'star', tokens: ['I', 'see', 'stars.'], level: 'easy' },
  // Medium (4 tokens)
  { en: 'I like red apples.', tr: 'Kırmızı elmaları severim.', wordForVisual: 'apple', tokens: ['I', 'like', 'red', 'apples.'], level: 'medium' },
  { en: 'The cat can jump.', tr: 'Kedi zıplayabilir.', wordForVisual: 'cat', tokens: ['The', 'cat', 'can', 'jump.'], level: 'medium' },
  { en: 'My ball is blue.', tr: 'Topum mavidir.', wordForVisual: 'ball', tokens: ['My', 'ball', 'is', 'blue.'], level: 'medium' },
  { en: 'Look at the sun.', tr: 'Güneşe bak.', wordForVisual: 'sun', tokens: ['Look', 'at', 'the', 'sun.'], level: 'medium' },
  { en: 'The dog runs fast.', tr: 'Köpek hızlı koşar.', wordForVisual: 'dog', tokens: ['The', 'dog', 'runs', 'fast.'], level: 'medium' },
  { en: 'I have a book.', tr: 'Bir kitabım var.', wordForVisual: 'book', tokens: ['I', 'have', 'a', 'book.'], level: 'medium' },
  { en: 'It is very cold.', tr: 'Hava çok soğuk.', wordForVisual: 'snowy', tokens: ['It', 'is', 'very', 'cold.'], level: 'medium' },
  { en: 'The bus is big.', tr: 'Otobüs büyüktür.', wordForVisual: 'bus', tokens: ['The', 'bus', 'is', 'big.'], level: 'medium' },
  // Hard (5 tokens)
  { en: 'The yellow duck swims fast.', tr: 'Sarı ördek hızlı yüzer.', wordForVisual: 'duck', tokens: ['The', 'yellow', 'duck', 'swims', 'fast.'], level: 'hard' },
  { en: 'My school bag is ready.', tr: 'Okul çantam hazır.', wordForVisual: 'bag', tokens: ['My', 'school', 'bag', 'is', 'ready.'], level: 'hard' },
  { en: 'I drink warm milk now.', tr: 'Şimdi ılık süt içerim.', wordForVisual: 'milk', tokens: ['I', 'drink', 'warm', 'milk', 'now.'], level: 'hard' },
  { en: 'I wear a sunny hat.', tr: 'Güneş şapkası takıyorum.', wordForVisual: 'hat', tokens: ['I', 'wear', 'a', 'sunny', 'hat.'], level: 'hard' },
];

export const SENTENCE_POOL: SentenceItem[] = RAW_SENTENCE_POOL.filter(
  (item) => item.wordForVisual in PRE_A1_WORD_LEXICON
);

export const SORT_PAIRS: SortRoundConfig[] = [
  {
    id: 'animals_food',
    titleTr: 'Hayvan mı, Yiyecek mi?',
    titleEn: 'Animal or Food?',
    buckets: [
      {
        id: 'animals',
        labelTr: 'Hayvan',
        labelEn: 'Animals',
        color: '#287CF5',
        softBg: '#EAF2FD',
        borderColor: '#93C5FD',
        sampleWord: 'cat',
        words: ['cat', 'dog', 'bird', 'fish', 'rabbit', 'duck', 'lion', 'panda'],
      },
      {
        id: 'food',
        labelTr: 'Yiyecek',
        labelEn: 'Food',
        color: '#F59724',
        softBg: '#FFF4E5',
        borderColor: '#FDBA74',
        sampleWord: 'apple',
        words: ['apple', 'banana', 'orange', 'egg', 'bread', 'cheese', 'milk', 'juice'],
      },
    ],
  },
  {
    id: 'vehicles_clothes',
    titleTr: 'Araç mı, Giysi mi?',
    titleEn: 'Vehicle or Clothes?',
    buckets: [
      {
        id: 'vehicles',
        labelTr: 'Araç',
        labelEn: 'Vehicles',
        color: '#19C6C5',
        softBg: '#E6F9F9',
        borderColor: '#5EEAD4',
        sampleWord: 'car',
        words: ['car', 'bus', 'train', 'bike', 'plane', 'boat'],
      },
      {
        id: 'clothes',
        labelTr: 'Giysi',
        labelEn: 'Clothes',
        color: '#EC4899',
        softBg: '#FDF2F8',
        borderColor: '#F9A8D4',
        sampleWord: 'hat',
        words: ['shirt', 'shoes', 'hat', 'dress', 'socks', 'coat', 'jacket', 'skirt'],
      },
    ],
  },
  {
    id: 'school_nature',
    titleTr: 'Okul mu, Doğa mı?',
    titleEn: 'School or Nature?',
    buckets: [
      {
        id: 'school',
        labelTr: 'Okul',
        labelEn: 'School',
        color: '#8B5CF6',
        softBg: '#F5F3FF',
        borderColor: '#C4B5FD',
        sampleWord: 'book',
        words: ['book', 'pen', 'pencil', 'bag', 'desk', 'chair'],
      },
      {
        id: 'nature',
        labelTr: 'Doğa',
        labelEn: 'Nature',
        color: '#16A34A',
        softBg: '#F0FDF4',
        borderColor: '#86EFAC',
        sampleWord: 'sun',
        words: ['sun', 'moon', 'tree', 'flower', 'river', 'cloud'],
      },
    ],
  },
  {
    id: 'toys_body',
    titleTr: 'Oyuncak mı, Vücut mu?',
    titleEn: 'Toy or Body Part?',
    buckets: [
      {
        id: 'toys',
        labelTr: 'Oyuncak',
        labelEn: 'Toys',
        color: '#F59724',
        softBg: '#FFF4E5',
        borderColor: '#FDBA74',
        sampleWord: 'ball',
        words: ['ball', 'doll', 'teddy', 'blocks', 'kite', 'puzzle', 'robot'],
      },
      {
        id: 'body',
        labelTr: 'Vücut',
        labelEn: 'Body',
        color: '#287CF5',
        softBg: '#EAF2FD',
        borderColor: '#93C5FD',
        sampleWord: 'hands',
        words: ['head', 'eyes', 'ears', 'nose', 'mouth', 'hands', 'arms', 'feet'],
      },
    ],
  },
];

export const ARCADE_GAMES: ArcadeGameMeta[] = [
  {
    id: 'memory',
    titleTr: 'Hafıza Kartları',
    titleEn: 'Memory Flip',
    taglineTr: 'Resim ve kelime çiftlerini 3D kartlarda bul',
    taglineEn: 'Flip 3D cards to match pictures with words',
    skillTr: 'Görsel Hafıza',
    skillEn: 'Visual Memory',
    accent: '#287CF5',
    softBg: '#EAF2FD',
    borderTint: '#BFDBFE',
    bestIsLower: true,
    defaultTargetTr: 'Hamle',
    defaultTargetEn: 'Moves',
  },
  {
    id: 'listen',
    titleTr: 'Dinle & Yakala',
    titleEn: 'Listen & Catch',
    taglineTr: 'Sesi dinle, doğru resmi seri bozmadan yakala',
    taglineEn: 'Hear the word and tap the matching picture',
    skillTr: 'Dinleme',
    skillEn: 'Listening',
    accent: '#19C6C5',
    softBg: '#E6F9F9',
    borderTint: '#99F6E4',
    defaultTargetTr: 'Puan',
    defaultTargetEn: 'Score',
  },
  {
    id: 'bubble_pop',
    titleTr: 'Balon Patlat',
    titleEn: 'Bubble Pop',
    taglineTr: 'Süzülen balonlardan söylenen kelimeyi patlat',
    taglineEn: 'Pop the floating bubble you hear spoken',
    skillTr: 'Hızlı Dinleme',
    skillEn: 'Speed Audio',
    accent: '#0EA5E9',
    softBg: '#F0F9FF',
    borderTint: '#BAE6FD',
    defaultTargetTr: 'Puan',
    defaultTargetEn: 'Score',
  },
  {
    id: 'color_shape',
    titleTr: 'Renk & Şekil',
    titleEn: 'Color & Shape',
    taglineTr: 'Söylenen renk ve şekil ikilisini anında seç',
    taglineEn: 'Spot the spoken color and shape combo',
    skillTr: 'Görsel Algı',
    skillEn: 'Recognition',
    accent: '#F59724',
    softBg: '#FFF4E5',
    borderTint: '#FED7AA',
    defaultTargetTr: 'Puan',
    defaultTargetEn: 'Score',
  },
  {
    id: 'missing_letter',
    titleTr: 'Eksik Ses',
    titleEn: 'Missing Sound',
    taglineTr: 'Eksik harf ve SH/CH/TH seslerini tamamla',
    taglineEn: 'Fill in missing letters and SH/CH/TH sounds',
    skillTr: 'Erken Okuma',
    skillEn: 'Phonics',
    accent: '#8B5CF6',
    softBg: '#F5F3FF',
    borderTint: '#DDD6FE',
    defaultTargetTr: 'Puan',
    defaultTargetEn: 'Score',
  },
  {
    id: 'sentence_builder',
    titleTr: 'Cümle Atölyesi',
    titleEn: 'Sentence Studio',
    taglineTr: 'Karışık kelimelere dokunarak doğru cümle kur',
    taglineEn: 'Tap word tiles in order to build sentences',
    skillTr: 'Cümle Kurma',
    skillEn: 'Sentences',
    accent: '#16A34A',
    softBg: '#F0FDF4',
    borderTint: '#BBF7D0',
    defaultTargetTr: 'Puan',
    defaultTargetEn: 'Score',
  },
  {
    id: 'category_sort',
    titleTr: 'Akıllı Sepet',
    titleEn: 'Smart Sort',
    taglineTr: 'Kelimeleri doğru kategori sepetine gönder',
    taglineEn: 'Sort every word into the right basket',
    skillTr: 'Sınıflandırma',
    skillEn: 'Sorting',
    accent: '#EC4899',
    softBg: '#FDF2F8',
    borderTint: '#FBCFE8',
    defaultTargetTr: 'Puan',
    defaultTargetEn: 'Score',
  },
];

function todayKey(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
}

export function loadArcadeProgress(): ArcadeProgress {
  const empty: ArcadeProgress = {
    records: {},
    totalCorrect: 0,
    totalSessions: 0,
    bestCombo: 0,
    dailyDate: todayKey(),
    dailySessions: 0,
  };
  if (typeof window === 'undefined') return empty;
  try {
    const raw = window.localStorage.getItem(ARCADE_PROGRESS_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw) as Partial<ArcadeProgress>;
    const today = todayKey();
    return {
      records: parsed.records && typeof parsed.records === 'object' ? parsed.records : {},
      totalCorrect: typeof parsed.totalCorrect === 'number' ? parsed.totalCorrect : 0,
      totalSessions: typeof parsed.totalSessions === 'number' ? parsed.totalSessions : 0,
      bestCombo: typeof parsed.bestCombo === 'number' ? parsed.bestCombo : 0,
      dailyDate: today,
      dailySessions: parsed.dailyDate === today && typeof parsed.dailySessions === 'number' ? parsed.dailySessions : 0,
    };
  } catch {
    return empty;
  }
}

export function recordArcadeSession(params: {
  gameId: ArcadeGameId;
  score: number;
  stars: number;
  correctCount: number;
  bestComboInRun: number;
  lowerIsBetter?: boolean;
}): { progress: ArcadeProgress; isNewRecord: boolean } {
  const prev = loadArcadeProgress();
  const existing = prev.records[params.gameId];
  const isNewRecord = !existing
    ? true
    : params.lowerIsBetter
      ? params.score < existing.bestScore
      : params.score > existing.bestScore;

  const nextRecord: GameRecord = {
    bestScore: isNewRecord ? params.score : existing!.bestScore,
    bestStars: Math.max(existing?.bestStars || 0, params.stars),
    plays: (existing?.plays || 0) + 1,
  };

  const today = todayKey();
  const next: ArcadeProgress = {
    records: { ...prev.records, [params.gameId]: nextRecord },
    totalCorrect: prev.totalCorrect + params.correctCount,
    totalSessions: prev.totalSessions + 1,
    bestCombo: Math.max(prev.bestCombo, params.bestComboInRun),
    dailyDate: today,
    dailySessions: (prev.dailyDate === today ? prev.dailySessions : 0) + 1,
  };

  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(ARCADE_PROGRESS_KEY, JSON.stringify(next));
    } catch {
      // ignore storage quota errors
    }
  }
  return { progress: next, isNewRecord };
}

export function getTotalArcadeStars(progress: ArcadeProgress): number {
  return Object.values(progress.records).reduce((sum, r) => sum + (r?.bestStars || 0), 0);
}

export function computeArcadeTrophies(progress: ArcadeProgress): ArcadeTrophy[] {
  const playedGames = ARCADE_GAMES.filter((g) => (progress.records[g.id]?.plays || 0) > 0).length;
  const threeStarCount = Object.values(progress.records).filter((r) => (r?.bestStars || 0) >= 3).length;
  const totalStars = getTotalArcadeStars(progress);

  return [
    {
      id: 'first_win',
      titleTr: 'İlk Zafer',
      titleEn: 'First Win',
      descTr: 'İlk oyununu tamamla',
      descEn: 'Complete your first game',
      color: '#287CF5',
      unlocked: progress.totalSessions >= 1,
      progressText: `${Math.min(progress.totalSessions, 1)}/1`,
    },
    {
      id: 'explorer',
      titleTr: 'Oyun Kaşifi',
      titleEn: 'Arcade Explorer',
      descTr: '7 oyunun tamamını dene',
      descEn: 'Try all 7 arcade games',
      color: '#19C6C5',
      unlocked: playedGames >= ARCADE_GAMES.length,
      progressText: `${playedGames}/${ARCADE_GAMES.length}`,
    },
    {
      id: 'combo_king',
      titleTr: 'Kombo Ustası',
      titleEn: 'Combo Star',
      descTr: 'Arka arkaya 5 doğru yap',
      descEn: 'Hit a 5× answer streak',
      color: '#FFAB45',
      unlocked: progress.bestCombo >= 5,
      progressText: `${Math.min(progress.bestCombo, 5)}/5`,
    },
    {
      id: 'star_collector',
      titleTr: 'Yıldız Avcısı',
      titleEn: 'Star Collector',
      descTr: 'Toplam 12 yıldız topla',
      descEn: 'Collect 12 total stars',
      color: '#FACC15',
      unlocked: totalStars >= 12,
      progressText: `${Math.min(totalStars, 12)}/12`,
    },
    {
      id: 'perfect_three',
      titleTr: 'Üçlü Usta',
      titleEn: 'Triple Master',
      descTr: '3 farklı oyunda 3 yıldız al',
      descEn: 'Earn 3 stars in 3 games',
      color: '#8B5CF6',
      unlocked: threeStarCount >= 3,
      progressText: `${Math.min(threeStarCount, 3)}/3`,
    },
    {
      id: 'word_hunter',
      titleTr: 'Kelime Şampiyonu',
      titleEn: 'Word Champion',
      descTr: 'Toplam 50 doğru cevap ver',
      descEn: 'Answer 50 items correctly',
      color: '#16A34A',
      unlocked: progress.totalCorrect >= 50,
      progressText: `${Math.min(progress.totalCorrect, 50)}/50`,
    },
  ];
}

export function calculateStars(accuracy: number): number {
  if (accuracy >= 0.85) return 3;
  if (accuracy >= 0.6) return 2;
  return 1;
}
