import type { LearnerState } from '../types';
import { CURRICULUM_UNITS, VOCAB_MAP } from '../data/curriculum';
import { getPreA1PhonicsSound } from '../data/preA1Lexicon';

export interface WeeklyParentReport {
  childName: string;
  weekXp: number;
  activeDays: number;
  currentStreak: number;
  lessonsCompletedThisWeek: number;
  totalCompletedLessons: number;
  wordsReviewedThisWeek: number;
  speakingTurnsThisWeek: number;
  storiesCompleted: number;
  newlyLearnedWords: Array<{ term: string; tr: string }>;
  trickyWord: {
    term: string;
    tr: string;
    phonemeCue?: string;
    reasonTr: string;
  } | null;
  homeGameSuggestionTr: string;
  whatsappTextTr: string;
  emailSubjectTr: string;
  emailBodyTr: string;
}

const HOME_GAMES_BY_UNIT: Record<string, string> = {
  'u_kids_pre-a1-colors-micro-sessions-v1': 'Evde "Find something BLUE!" oyunu oynayın: 30 saniyede mavi bir eşya bulup adını İngilizce söyleyin.',
  'u_kids_pre-a1-animals-micro-sessions-v1': 'Sesini taklit et oyunu: Bir hayvan sesi çıkarın, çocuğunuz İngilizce adını söylesin (cat, duck, frog).',
  'u_kids_pre-a1-clothes-micro-sessions-v1': 'Sabah giyinirken 2 kıyafetin İngilizcesini birlikte söyleyin (shirt, shoes, hat).',
  'u_kids_pre-a1-positions-micro-sessions-v1': 'Bir oyuncağı masanın üstüne/altına koyup "Where is it? In, on, under!" diye sorun.',
  'u_kids_pre-a1-weather-micro-sessions-v1': 'Pencereden bakıp her sabah tek cümle kurun: "It is sunny!" veya "It is cold!"',
  'u_kids_pre-a1-days-of-week-micro-sessions-v1': 'Mutfakta bugün haftanın hangi günü olduğunu İngilizce fısıldayın: "Today is Monday!"',
  'u_kids_pre-a1-about-me-micro-sessions-v1': 'Aynanın önünde gülümseyip "I am happy! I like..." cümlesiyle 2 dakikalık sohbet yapın.',
  'u_kids_pre-a1-food-drinks-micro-sessions-v1': 'Akşam yemeğinde 2 meyve veya içeceği "Please" ve "Thank you" ile İngilizce isteyin.',
  'u_kids_pre-a1-drinks-micro-sessions-v1': 'Bardak seçerken "Water, milk or juice?" diye sorup çocuğunuzun İngilizce yanıtlamasını bekleyin.',
};

export function buildWeeklyParentReport(state: LearnerState): WeeklyParentReport {
  const cutoffMs = Date.now() - 7 * 86_400_000;
  const cutoffKey = new Date(cutoffMs).toISOString().slice(0, 10);

  const last7 = state.dailyHistory.filter((d) => d.date >= cutoffKey);
  const weekXp = last7.reduce((sum, d) => sum + d.xp, 0);
  const activeDays = last7.filter((d) => d.xp > 0 || d.lessonsCompleted > 0 || d.wordsReviewed > 0 || d.speakingTurns > 0).length;
  const lessonsCompletedThisWeek = last7.reduce((sum, d) => sum + d.lessonsCompleted, 0);
  const wordsReviewedThisWeek = last7.reduce((sum, d) => sum + d.wordsReviewed, 0);
  const speakingTurnsThisWeek = last7.reduce((sum, d) => sum + d.speakingTurns, 0);
  const totalCompletedLessons = Object.values(state.lessonProgress).filter((p) => p.status === 'completed').length;

  const recentCards = Object.values(state.reviewSchedule)
    .filter((c) => c.exposures > 0 && (!c.lastReviewedAt || c.lastReviewedAt >= new Date(cutoffMs).toISOString()))
    .sort((a, b) => (b.lastReviewedAt || '').localeCompare(a.lastReviewedAt || ''));

  const newlyLearnedWords = recentCards
    .slice(0, 6)
    .map((c) => VOCAB_MAP[c.vocabId])
    .filter(Boolean)
    .map((v) => ({ term: v.term, tr: v.translationTr }));

  // Detect real tricky word from lowest retention / incorrect attempts
  const struggledCard = Object.values(state.reviewSchedule)
    .filter((c) => c.incorrectCount > 0 || (c.exposures >= 1 && c.retentionScore < 65))
    .sort((a, b) => b.incorrectCount - a.incorrectCount || a.retentionScore - b.retentionScore)[0];

  let trickyWord: WeeklyParentReport['trickyWord'] = null;
  if (struggledCard && VOCAB_MAP[struggledCard.vocabId]) {
    const vocab = VOCAB_MAP[struggledCard.vocabId];
    const sound = getPreA1PhonicsSound(vocab.term);
    trickyWord = {
      term: vocab.term,
      tr: vocab.translationTr,
      phonemeCue: sound ? `${sound.ipa} (${sound.cueTr})` : undefined,
      reasonTr:
        struggledCard.incorrectCount > 0
          ? `${struggledCard.incorrectCount} tekrar denemesinde karıştırıldı`
          : `kalıcılık puanı %${struggledCard.retentionScore}`,
    };
  } else {
    const lowPron = state.pronunciationHistory
      .filter((p) => p.clarityScore < 70)
      .sort((a, b) => a.clarityScore - b.clarityScore)[0];
    if (lowPron) {
      trickyWord = {
        term: lowPron.targetText,
        tr: lowPron.feedbackTr || 'Telaffuz pratiği önerilir',
        reasonTr: `telaffuz netliği %${lowPron.clarityScore}`,
      };
    }
  }

  // Pick contextual home game tied to recent completed/active unit
  const recentUnit =
    CURRICULUM_UNITS.find((u) => u.id in HOME_GAMES_BY_UNIT && u.lessons.some((l) => state.lessonProgress[l.id]?.status === 'completed')) ||
    CURRICULUM_UNITS.find((u) => u.id === 'u_kids_pre-a1-colors-micro-sessions-v1');

  const homeGameSuggestionTr = trickyWord
    ? `Bugün evde "${trickyWord.term}" (${trickyWord.tr}) kelimesini 2 kez fısıltıyla, 1 kez neşeyle sesli tekrar edip evde göstererek oyun oynayın.`
    : (recentUnit && HOME_GAMES_BY_UNIT[recentUnit.id]) ||
      'Bugün çocuğunuzla evde gördüğünüz 3 nesneyi işaret edip İngilizce adını birlikte söyleyin.';

  const childName = state.profile.name || 'Çocuğunuz';
  const trickyLine = trickyWord
    ? `Tekrar faydalı kelime/ses: ${trickyWord.term} (${trickyWord.tr})${trickyWord.phonemeCue ? ` — ${trickyWord.phonemeCue}` : ''}.`
    : 'Bu hafta henüz zorlanılan bir kelime veya ses kaydı oluşmadı.';

  const whatsappTextTr = [
    `ÖğrenGo Kids Haftalık Özet — ${childName}`,
    `• Bu hafta: ${weekXp} XP, ${activeDays} aktif gün, ${state.currentStreak} gün seri`,
    `• Ders: ${lessonsCompletedThisWeek} · Kelime tekrarı: ${wordsReviewedThisWeek} · Konuşma turu: ${speakingTurnsThisWeek}`,
    `• ${trickyLine}`,
    `• Evde 2 dk oyun: ${homeGameSuggestionTr}`,
  ].join('\n');

  const emailSubjectTr = `ÖğrenGo Kids Haftalık Gelişim Özeti (${childName})`;
  const emailBodyTr = [
    `Merhaba,`,
    '',
    `${childName} bu hafta ÖğrenGo Kids ile düzenli İngilizce pratiği yaptı.`,
    '',
    `Haftalık Özet:`,
    `- Kazanılan XP: ${weekXp}`,
    `- Aktif gün: ${activeDays} / 7 (Mevcut seri: ${state.currentStreak} gün)`,
    `- Tamamlanan ders: ${lessonsCompletedThisWeek} (Toplam: ${totalCompletedLessons})`,
    `- Tekrar edilen kelime: ${wordsReviewedThisWeek}`,
    `- Sesli konuşma turu: ${speakingTurnsThisWeek}`,
    `- ${trickyLine}`,
    '',
    `Evde 2 Dakikalık Oyun Önerisi:`,
    homeGameSuggestionTr,
    '',
    `Sevgiler, ÖğrenGo Kids`,
  ].join('\n');

  return {
    childName,
    weekXp,
    activeDays,
    currentStreak: state.currentStreak,
    lessonsCompletedThisWeek,
    totalCompletedLessons,
    wordsReviewedThisWeek,
    speakingTurnsThisWeek,
    storiesCompleted: state.completedStoryIds.length,
    newlyLearnedWords,
    trickyWord,
    homeGameSuggestionTr,
    whatsappTextTr,
    emailSubjectTr,
    emailBodyTr,
  };
}
