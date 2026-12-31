import type { CurriculumUnit, ExerciseItem, LessonItem, VocabItem } from '../types';
import {
  getPreA1ExampleSentence,
  getPreA1PhonicsSound,
  getPreA1WordMeta,
} from './preA1Lexicon';
import colorsDraft from '../../docs/curriculum/pre-a1-colors-micro-sessions-v1.json';
import animalsDraft from '../../docs/curriculum/pre-a1-animals-micro-sessions-v1.json';
import numbersDraft from '../../docs/curriculum/pre-a1-numbers-micro-sessions-v1.json';
import shapesDraft from '../../docs/curriculum/pre-a1-shapes-micro-sessions-v1.json';
import bodyDraft from '../../docs/curriculum/pre-a1-body-parts-micro-sessions-v1.json';
import familyDraft from '../../docs/curriculum/pre-a1-family-micro-sessions-v1.json';
import foodDraft from '../../docs/curriculum/pre-a1-food-drinks-micro-sessions-v1.json';
import drinksDraft from '../../docs/curriculum/pre-a1-drinks-micro-sessions-v1.json';
import clothesDraft from '../../docs/curriculum/pre-a1-clothes-micro-sessions-v1.json';
import toysDraft from '../../docs/curriculum/pre-a1-toys-micro-sessions-v1.json';
import schoolDraft from '../../docs/curriculum/pre-a1-school-micro-sessions-v1.json';
import homeDraft from '../../docs/curriculum/pre-a1-home-micro-sessions-v1.json';
import natureDraft from '../../docs/curriculum/pre-a1-nature-micro-sessions-v1.json';
import weatherDraft from '../../docs/curriculum/pre-a1-weather-micro-sessions-v1.json';
import vehiclesDraft from '../../docs/curriculum/pre-a1-vehicles-micro-sessions-v1.json';
import emotionsDraft from '../../docs/curriculum/pre-a1-emotions-micro-sessions-v1.json';
import actionsDraft from '../../docs/curriculum/pre-a1-actions-micro-sessions-v1.json';
import placesDraft from '../../docs/curriculum/pre-a1-places-micro-sessions-v1.json';
import objectsDraft from '../../docs/curriculum/pre-a1-everyday-objects-micro-sessions-v1.json';
import greetingsDraft from '../../docs/curriculum/pre-a1-greetings-micro-sessions-v1.json';
import instructionsDraft from '../../docs/curriculum/pre-a1-basic-instructions-micro-sessions-v1.json';
import oppositesDraft from '../../docs/curriculum/pre-a1-basic-opposites-micro-sessions-v1.json';
import positionsDraft from '../../docs/curriculum/pre-a1-positions-micro-sessions-v1.json';
import daysDraft from '../../docs/curriculum/pre-a1-days-of-week-micro-sessions-v1.json';
import aboutMeDraft from '../../docs/curriculum/pre-a1-about-me-micro-sessions-v1.json';

type Bilingual = string | { en?: string; tr?: string };
type Target = string | { id?: string; en?: string; tr?: string; pronunciation?: string };
type Phase = {
  id?: string;
  type?: string;
  stage?: string;
  target?: Target;
  teacher_en?: string;
  support_tr?: string;
  choices?: string[];
  options?: string[];
  correct?: string;
  feedback?: string;
  feedback_correct_en?: string;
};
type Session = {
  id: string;
  title: Bilingual;
  duration_seconds?: number;
  new_targets?: Target[];
  review_targets?: Target[];
  phases?: Phase[];
  timeline?: Phase[];
};
type Draft = {
  content_id: string;
  title: Bilingual;
  sessions?: Session[];
  modules?: Array<{ sessions?: Session[] }>;
};

const titleTranslations: Record<string, string> = {
  'actions-01': 'Hareket Edelim',
  'actions-02': 'Günlük Eylemler',
  'actions-03': 'Ne Yapıyorlar?',
  'actions-04': 'Eylemleri Tekrar Edelim',
  'body-01': 'Yüz – 1. Bölüm',
  'body-02': 'Yüz – 2. Bölüm',
  'body-03': 'Kollar ve Bacaklar',
  'body-04': 'Vücudumuzu Tekrar Edelim',
  'family-01': 'Ailedeki Kişiler',
  'family-02': 'Kardeşler ve Bebekler',
  'family-03': 'Dedeler ve Arkadaşlar',
  'family-04': 'Aile ve Arkadaşları Tekrar Edelim',
  'numbers-01': '1, 2 ve 3',
  'numbers-02': '4, 5 ve 6',
  'numbers-03': '7, 8, 9 ve 10',
  'numbers-04': '1–10 Tekrar',
  'shapes-01': 'İlk Şekiller',
  'shapes-02': 'Yeni Şekiller',
  'shapes-03': 'Çevremizdeki Şekiller',
  'shapes-04': 'Şekilleri Tekrar Edelim',
  'food-01': 'Meyveler',
  'food-02': 'Günlük Yiyecekler',
  'food-03': 'Kahvaltı ve Atıştırmalıklar',
  'food-04': 'Yiyecekleri Tekrar Edelim',
  'clothes-01': 'Günlük Giysiler',
  'clothes-02': 'Ayakkabılar ve Aksesuarlar',
  'clothes-03': 'Farklı Havalara Uygun Giysiler',
  'clothes-04': 'Giysileri Tekrar Edelim',
  'toys-01': 'Oynayabileceğimiz Şeyler',
  'toys-02': 'Oyuncak Taşıtlar',
  'toys-03': 'Oyun Zamanı Kelimeleri',
  'toys-04': 'Oyuncakları Tekrar Edelim',
};

const unitTitleTr: Record<string, string> = {
  'pre-a1-colors-micro-sessions-v1': 'Renkler',
  'pre-a1-animals-micro-sessions-v1': 'Hayvanlar',
  'pre-a1-numbers-micro-sessions-v1': '1–10 Sayıları',
  'pre-a1-shapes-micro-sessions-v1': 'Şekiller',
  'pre-a1-body-parts-micro-sessions-v1': 'Vücudum',
  'pre-a1-family-micro-sessions-v1': 'Aile ve Arkadaşlar',
  'pre-a1-food-drinks-micro-sessions-v1': 'Yiyecekler',
  'pre-a1-drinks-micro-sessions-v1': 'İçecekler',
  'pre-a1-clothes-micro-sessions-v1': 'Giysiler',
  'pre-a1-toys-micro-sessions-v1': 'Oyuncaklar',
  'pre-a1-school-micro-sessions-v1': 'Okul Eşyaları',
  'pre-a1-home-micro-sessions-v1': 'Evim',
  'pre-a1-nature-micro-sessions-v1': 'Doğa',
  'pre-a1-weather-micro-sessions-v1': 'Hava Durumu',
  'pre-a1-vehicles-micro-sessions-v1': 'Taşıtlar',
  'pre-a1-emotions-micro-sessions-v1': 'Duygular',
  'pre-a1-actions-micro-sessions-v1': 'Eylemler ve Fiiller',
  'pre-a1-places-micro-sessions-v1': 'Yerler',
  'pre-a1-everyday-objects-micro-sessions-v1': 'Günlük Eşyalar',
  'pre-a1-greetings-micro-sessions-v1': 'Selamlaşma ve Nezaket',
  'pre-a1-basic-instructions-micro-sessions-v1': 'Temel Yönergeler',
  'pre-a1-basic-opposites-micro-sessions-v1': 'Temel Zıt Kavramlar',
  'pre-a1-positions-micro-sessions-v1': 'Nerede? (Yer Edatları)',
  'pre-a1-days-of-week-micro-sessions-v1': 'Haftanın Günleri',
  'pre-a1-about-me-micro-sessions-v1': 'Kendimi Tanıtıyorum',
};

function bilingual(value: Bilingual | undefined, fallback = '') {
  if (typeof value === 'string') return { en: value, tr: fallback || value };
  return { en: value?.en || fallback, tr: value?.tr || fallback || value?.en || '' };
}

function targetText(value: Target | undefined): string {
  if (typeof value === 'string') return value;
  return value?.en || value?.id || '';
}

function targetTranslation(value: Target | undefined): string {
  if (typeof value === 'string') {
    return getPreA1WordMeta(value)?.tr || value;
  }
  const en = value?.en || value?.id || '';
  return value?.tr || getPreA1WordMeta(en)?.tr || en;
}

function vocabId(value: string): string {
  return `v_kids_${value.trim().toLocaleLowerCase('en-US').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '')}`;
}

function sessionList(draft: Draft): Session[] {
  if (Array.isArray(draft.sessions)) return draft.sessions;
  return (draft.modules || []).flatMap((module) => module.sessions || []);
}

function phaseList(session: Session): Phase[] {
  return session.phases || session.timeline || [];
}

function makeModelExercise(
  contentId: string,
  sessionId: string,
  phaseId: string,
  target: string,
  promptEn: string,
  promptTr: string,
): ExerciseItem {
  const meta = getPreA1WordMeta(target);
  return {
    id: `ex_kids_${contentId}_${sessionId}_model_${phaseId}`,
    type: 'model_learn',
    promptEn,
    promptTr,
    displayText: target,
    audioText: target,
    answerKey: target,
    explanationEn: meta ? `${target} means "${meta.tr}".` : target,
    explanationTr: meta ? `${target} (${meta.tr})` : target,
    difficulty: 1,
  };
}

function makeListeningExercise(
  contentId: string,
  sessionId: string,
  phaseId: string,
  target: string,
  options: string[],
  answer: string,
  promptEn: string,
  promptTr: string,
  explanationEn: string,
  explanationTr: string,
): ExerciseItem {
  return {
    id: `ex_kids_${contentId}_${sessionId}_${phaseId}`,
    type: 'listening',
    hidePromptDisplay: true,
    promptEn,
    promptTr,
    audioText: answer || target,
    options,
    answerKey: answer,
    explanationEn,
    explanationTr,
    difficulty: 1,
  };
}

function makePhonicsExercise(
  contentId: string,
  sessionId: string,
  targets: string[],
  unitTargets: string[] = [],
): ExerciseItem | null {
  if (targets.length < 2) return null;

  // Pick a target word that has a clear phoneme and at least one phoneme-distinct distractor
  const pool = [...new Set([...targets, ...unitTargets])];
  let chosenTarget: string | null = null;
  let chosenSound = getPreA1PhonicsSound(targets[0]);
  let distinctDistractors: string[] = [];

  for (const candidate of targets) {
    const sound = getPreA1PhonicsSound(candidate);
    if (!sound) continue;
    const sessionDistractors = targets.filter((item) => {
      if (item === candidate) return false;
      const otherSound = getPreA1PhonicsSound(item);
      return Boolean(otherSound && otherSound.key !== sound.key);
    });
    if (sessionDistractors.length > 0) {
      chosenTarget = candidate;
      chosenSound = sound;
      const extraUnitDistractors = pool.filter((item) => {
        if (item === candidate || sessionDistractors.includes(item)) return false;
        const otherSound = getPreA1PhonicsSound(item);
        return Boolean(otherSound && otherSound.key !== sound.key);
      });
      distinctDistractors = [...sessionDistractors, ...extraUnitDistractors];
      break;
    }
  }

  if (!chosenTarget || !chosenSound || distinctDistractors.length === 0) return null;

  const options = [chosenTarget, ...distinctDistractors.slice(0, 2)];

  return {
    id: `ex_kids_${contentId}_${sessionId}_phonics`,
    type: 'sound_phonics',
    hidePromptDisplay: true,
    phonicsHint: {
      letter: chosenSound.label,
      soundLabel: chosenSound.cueTr,
    },
    promptEn: `Listen! Which word starts with the ${chosenSound.cueEn} sound?`,
    promptTr: `Dinle! Hangi kelime ${chosenSound.cueTr} ile başlıyor?`,
    audioText: chosenTarget,
    options,
    answerKey: chosenTarget,
    explanationEn: `"${chosenTarget}" begins with the ${chosenSound.cueEn} sound (${chosenSound.ipa}).`,
    explanationTr: `"${chosenTarget}" kelimesi ${chosenSound.cueTr} ile başlar.`,
    difficulty: 1,
  };
}

function makeSpeakingExercise(
  contentId: string,
  sessionId: string,
  words: string[],
): ExerciseItem | null {
  const uniqueWords = [...new Set(words.map((w) => w.trim()).filter(Boolean))].slice(0, 3);
  if (uniqueWords.length === 0) return null;

  const displayJoin = uniqueWords.join(' · ');
  const spokenJoin = uniqueWords.join(', ');
  const answerJoin = uniqueWords.join(' ');

  return {
    id: `ex_kids_${contentId}_${sessionId}_speak`,
    type: 'pronunciation',
    promptEn: 'Repeat after me! Listen and say these words aloud.',
    promptTr: 'Benden sonra tekrar et! Dinle ve kelimeleri sesli söyle.',
    displayText: displayJoin,
    audioText: spokenJoin,
    answerKey: answerJoin,
    explanationEn: `Great speaking practice! Words: ${spokenJoin}.`,
    explanationTr: `Harika konuşma pratiği! Tekrar edilen kelimeler: ${spokenJoin}.`,
    difficulty: 1,
  };
}

function buildDraftUnit(draft: Draft, unitNumber: number): CurriculumUnit {
  const sessions = sessionList(draft);
  const contentId = draft.content_id;
  const title = bilingual(draft.title);
  const resolvedUnitTitleTr = typeof draft.title === 'string'
    ? (unitTitleTr[contentId] || draft.title)
    : (draft.title.tr || unitTitleTr[contentId] || draft.title.en || '');

  const allTargets = sessions
    .filter((session) => (session.new_targets || []).length > 0)
    .flatMap((session) => (session.new_targets || []).map(targetText))
    .filter(Boolean);
  const uniqueTargets = [...new Set(allTargets)];

  const lessons: LessonItem[] = sessions.map((session, index) => {
    const sessionTitle = bilingual(session.title);
    const sessionTitleTr = typeof session.title === 'string'
      ? (titleTranslations[session.id] || session.title)
      : (session.title.tr || session.title.en || '');
    const phases = phaseList(session);

    // 1. Model / discovery steps teach each new word visually + audibly BEFORE quizzes
    const modelPhases = phases.filter(
      (phase) => (phase.type || phase.stage || '') === 'model' && targetText(phase.target),
    );
    const modelExercises = modelPhases.map((phase, phaseIndex) => {
      const target = targetText(phase.target);
      return makeModelExercise(
        contentId,
        session.id,
        phase.id || String(phaseIndex + 1),
        target,
        phase.teacher_en || `Look and listen: ${target}.`,
        phase.support_tr || `Bak ve dinle: ${getPreA1WordMeta(target)?.tr || target}.`,
      );
    });

    // 2. Guided listening choice checks (never reveal answer in displayText)
    const guided = phases.filter((phase) => ['guided_choice', 'guided-choice'].includes(phase.type || phase.stage || ''));
    const guidedExercises: ExerciseItem[] = guided.map((phase, phaseIndex) => {
      const target = targetText(phase.target);
      const options = phase.choices || phase.options || [];
      const answer = phase.correct || target;
      return makeListeningExercise(
        contentId,
        session.id,
        phase.id || String(phaseIndex + 1),
        target || answer,
        options,
        answer,
        'Listen and choose the matching picture.',
        phase.support_tr || 'Dinle ve doğru görseli seç.',
        phase.feedback || phase.feedback_correct_en || 'Great work! Listen once more.',
        phase.support_tr || 'Harika! Bir kez daha dinleyelim.',
      );
    });

    const newSessionTargets = (session.new_targets || []).map(targetText).filter(Boolean);
    const phonicsExercise = newSessionTargets.length >= 2
      ? makePhonicsExercise(contentId, session.id, newSessionTargets, uniqueTargets)
      : null;
    const speakingExercise = makeSpeakingExercise(contentId, session.id, newSessionTargets);

    let exercises: ExerciseItem[] = [
      ...modelExercises,
      ...guidedExercises,
      ...(phonicsExercise ? [phonicsExercise] : []),
      ...(speakingExercise ? [speakingExercise] : []),
    ];

    // 3. Review session: listening checks + picture-word matching + memory card game + repeat aloud
    if (guided.length === 0) {
      const reviewTargets = session.review_targets?.map(targetText).filter(Boolean) || uniqueTargets;
      const listeningChecks = reviewTargets.slice(0, 4).map((target, reviewIndex) => {
        const targetIndex = uniqueTargets.indexOf(target);
        const distractor1 = uniqueTargets[(Math.max(0, targetIndex) + 1) % uniqueTargets.length] || target;
        const distractor2 = uniqueTargets[(Math.max(0, targetIndex) + 2) % uniqueTargets.length];
        const optionSet = [...new Set([target, distractor1, ...(distractor2 ? [distractor2] : [])])];
        return makeListeningExercise(
          contentId,
          session.id,
          `review-${reviewIndex + 1}`,
          target,
          optionSet,
          target,
          'Listen and choose the matching word.',
          'Dinle ve duyduğun kelimeyi seç.',
          `The word is ${target}. Listen again.`,
          `Doğru kelime: ${target}. Bir kez daha dinle.`,
        );
      });

      const pairSlice = reviewTargets.slice(0, 3);
      const matchingExercise: ExerciseItem | null = pairSlice.length >= 2
        ? {
            id: `ex_kids_${contentId}_${session.id}_match`,
            type: 'word_matching',
            promptEn: 'Match each English word with its Turkish meaning.',
            promptTr: 'Görselli İngilizce kelimeleri Türkçe anlamlarıyla eşleştir.',
            pairs: pairSlice.map((word) => ({
              left: word,
              right: getPreA1WordMeta(word)?.tr || word,
            })),
            answerKey: `${pairSlice.length}/${pairSlice.length}`,
            explanationEn: 'Matching pictures and words helps long-term memory.',
            explanationTr: 'Görselleri kelimelerle eşleştirmek kalıcı öğrenmeyi güçlendirir.',
            difficulty: 1,
          }
        : null;

      const memorySlice = reviewTargets.slice(-3);
      const memoryExercise: ExerciseItem | null = memorySlice.length >= 2
        ? {
            id: `ex_kids_${contentId}_${session.id}_memory`,
            type: 'memory_game',
            promptEn: 'Flip two cards to match the picture and meaning.',
            promptTr: 'Kartları çevir ve aynı kelimenin görseli ile anlamını eşleştir.',
            memoryPairs: memorySlice.map((word) => ({
              left: word,
              right: getPreA1WordMeta(word)?.tr || word,
            })),
            answerKey: memorySlice.join(','),
            explanationEn: 'Awesome memory skills! Every pair matched.',
            explanationTr: 'Harika hafıza! Bütün kartları eşleştirdin.',
            difficulty: 1,
          }
        : null;

      const reviewSpeakingExercise = makeSpeakingExercise(contentId, session.id, reviewTargets.slice(0, 3));

      exercises = [
        ...listeningChecks,
        ...(matchingExercise ? [matchingExercise] : []),
        ...(memoryExercise ? [memoryExercise] : []),
        ...(reviewSpeakingExercise ? [reviewSpeakingExercise] : []),
      ];
    }

    const lessonId = `l_kids_${session.id}`;
    return {
      id: lessonId,
      unitId: `u_kids_${contentId}`,
      lessonNumber: index + 1,
      titleEn: sessionTitle.en,
      titleTr: sessionTitleTr,
      lessonType: guided.length === 0 ? 'mixed' : 'listening',
      objectiveEn: `Recognize, say, and understand key words in ${title.en}.`,
      objectiveTr: `${resolvedUnitTitleTr} konusundaki temel İngilizce kelimeleri görerek, dinleyerek ve söyleyerek öğren.`,
      xpReward: guided.length === 0 ? 20 : 15,
      estimatedMinutes: Math.max(3, Math.round((session.duration_seconds || 240) / 60)),
      introSummaryEn: `Explore, listen, repeat aloud, and practice words in ${sessionTitle.en}.`,
      introSummaryTr: `${sessionTitleTr} konusunu keşfet, dinle, sesli tekrar et ve pekiştir.`,
      exercises,
    };
  });

  return {
    id: `u_kids_${contentId}`,
    cefr: 'Pre-A1',
    unitNumber,
    titleEn: title.en,
    titleTr: resolvedUnitTitleTr,
    objectiveEn: `Recognize and say familiar words about ${title.en.toLowerCase()}.`,
    objectiveTr: `${resolvedUnitTitleTr} konusundaki temel İngilizce kelimeleri tanı ve söyle.`,
    status: 'published',
    grammar: {
      id: `g_kids_${contentId}`,
      titleEn: 'See, listen, and repeat',
      titleTr: 'Gör, dinle ve söyle',
      summaryEn: 'Explore each picture and sound first, then choose, match, and say the words aloud.',
      summaryTr: 'Önce görseli ve sesi tanı, ardından seç, eşleştir ve kelimeleri sesli tekrar et.',
      examples: [{ en: 'Listen. Choose. Repeat.', tr: 'Dinle. Seç. Tekrar Et.' }],
    },
    vocabIds: uniqueTargets.map(vocabId),
    lessons,
  };
}

const drafts = [
  colorsDraft,
  animalsDraft,
  numbersDraft,
  shapesDraft,
  bodyDraft,
  familyDraft,
  foodDraft,
  drinksDraft,
  clothesDraft,
  toysDraft,
  schoolDraft,
  homeDraft,
  natureDraft,
  weatherDraft,
  vehiclesDraft,
  emotionsDraft,
  actionsDraft,
  placesDraft,
  objectsDraft,
  greetingsDraft,
  instructionsDraft,
  oppositesDraft,
  positionsDraft,
  daysDraft,
  aboutMeDraft,
] as unknown as Draft[];

// The legacy Pre-A1 starter unit occupies unit_number 1 in this course.
// Start the 25 Pre-A1 Kids thematic units at unit_number 2 without collisions.
export const PRE_A1_KIDS_UNITS: CurriculumUnit[] = drafts.map((draft, index) =>
  buildDraftUnit(draft, index + 2),
);

// Stable vocabulary records make every editorial Pre-A1 target available in WordsHub and SRS.
const preA1VocabById = new Map<string, VocabItem>();
for (const draft of drafts) {
  const unitId = `u_kids_${draft.content_id}`;
  for (const session of sessionList(draft)) {
    for (const target of session.new_targets || []) {
      const term = targetText(target).trim();
      if (!term) continue;
      const id = vocabId(term);
      if (preA1VocabById.has(id)) continue;
      const meta = getPreA1WordMeta(term);
      const example = getPreA1ExampleSentence(term, unitId);
      preA1VocabById.set(id, {
        id,
        unitId,
        cefr: 'Pre-A1',
        term,
        translationTr: targetTranslation(target),
        phonetic: typeof target === 'string' ? meta?.phonetic || '' : target.pronunciation || meta?.phonetic || '',
        partOfSpeech: 'word',
        exampleEn: example.exampleEn,
        exampleTr: example.exampleTr,
        icon: 'Book',
        difficulty: 1,
      });
    }
  }
}
export const PRE_A1_KIDS_VOCAB = [...preA1VocabById.values()];
