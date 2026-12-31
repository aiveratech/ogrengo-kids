import type { CurriculumUnit, ExerciseItem, LessonItem, VocabItem } from '../types';

export const A1_KIDS_VOCAB: VocabItem[] = [
  // Unit 13: Daily Routine
  { id: 'v_a1k_brush', unitId: 'u_a1k_13', cefr: 'A1', term: 'Brush teeth', translationTr: 'Diş fırçalamak', phonetic: '/brʌʃ tiːθ/', partOfSpeech: 'phrase', exampleEn: 'I brush my teeth every morning.', exampleTr: 'Her sabah dişlerimi fırçalarım.', icon: 'Sparkles', difficulty: 2 },
  { id: 'v_a1k_wash', unitId: 'u_a1k_13', cefr: 'A1', term: 'Wash face', translationTr: 'Yüz yıkamak', phonetic: '/wɑːʃ feɪs/', partOfSpeech: 'phrase', exampleEn: 'I wash my face with water.', exampleTr: 'Yüzümü suyla yıkarım.', icon: 'Droplets', difficulty: 2 },
  { id: 'v_a1k_lunch', unitId: 'u_a1k_13', cefr: 'A1', term: 'Lunch', translationTr: 'Öğle yemeği', phonetic: '/lʌntʃ/', partOfSpeech: 'noun', exampleEn: 'We eat lunch at school.', exampleTr: 'Okulda öğle yemeği yeriz.', icon: 'Utensils', difficulty: 2 },
  { id: 'v_a1k_dinner', unitId: 'u_a1k_13', cefr: 'A1', term: 'Dinner', translationTr: 'Akşam yemeği', phonetic: '/ˈdɪnər/', partOfSpeech: 'noun', exampleEn: 'Family dinner is warm and fun.', exampleTr: 'Aile akşam yemeği sıcaktır.', icon: 'Utensils', difficulty: 2 },
  { id: 'v_a1k_homework', unitId: 'u_a1k_13', cefr: 'A1', term: 'Homework', translationTr: 'Ödev', phonetic: '/ˈhoʊmwɜːrk/', partOfSpeech: 'noun', exampleEn: 'I finish my homework early.', exampleTr: 'Ödevimi erken bitiririm.', icon: 'BookOpen', difficulty: 2 },
  { id: 'v_a1k_bedtime', unitId: 'u_a1k_13', cefr: 'A1', term: 'Bedtime', translationTr: 'Uyku saati', phonetic: '/ˈbedtaɪm/', partOfSpeech: 'noun', exampleEn: 'Bedtime is at nine o’clock.', exampleTr: 'Uyku saati dokuzdadır.', icon: 'Moon', difficulty: 2 },

  // Unit 14: Seasons & Sky
  { id: 'v_a1k_spring', unitId: 'u_a1k_14', cefr: 'A1', term: 'Spring', translationTr: 'İlkbahar', phonetic: '/sprɪŋ/', partOfSpeech: 'noun', exampleEn: 'Flowers bloom in spring.', exampleTr: 'Çiçekler ilkbaharda açar.', icon: 'Flower', difficulty: 2 },
  { id: 'v_a1k_summer', unitId: 'u_a1k_14', cefr: 'A1', term: 'Summer', translationTr: 'Yaz', phonetic: '/ˈsʌmər/', partOfSpeech: 'noun', exampleEn: 'Summer days are sunny and warm.', exampleTr: 'Yaz günleri güneşli ve sıcaktır.', icon: 'Sun', difficulty: 2 },
  { id: 'v_a1k_autumn', unitId: 'u_a1k_14', cefr: 'A1', term: 'Autumn', translationTr: 'Sonbahar', phonetic: '/ˈɔːtəm/', partOfSpeech: 'noun', exampleEn: 'Leaves fall in autumn.', exampleTr: 'Yapraklar sonbaharda dökülür.', icon: 'Leaf', difficulty: 2 },
  { id: 'v_a1k_winter', unitId: 'u_a1k_14', cefr: 'A1', term: 'Winter', translationTr: 'Kış', phonetic: '/ˈwɪntər/', partOfSpeech: 'noun', exampleEn: 'We wear coats in winter.', exampleTr: 'Kışın kaban giyeriz.', icon: 'Snowflake', difficulty: 2 },
  { id: 'v_a1k_rainbow', unitId: 'u_a1k_14', cefr: 'A1', term: 'Rainbow', translationTr: 'Gökkuşağı', phonetic: '/ˈreɪnboʊ/', partOfSpeech: 'noun', exampleEn: 'Look at the bright rainbow!', exampleTr: 'Parlak gökkuşağına bak!', icon: 'Sun', difficulty: 2 },
  { id: 'v_a1k_umbrella', unitId: 'u_a1k_14', cefr: 'A1', term: 'Umbrella', translationTr: 'Şemsiye', phonetic: '/ʌmˈbrelə/', partOfSpeech: 'noun', exampleEn: 'Take your umbrella in the rain.', exampleTr: 'Yağmurda şemsiyeni al.', icon: 'CloudRain', difficulty: 2 },

  // Unit 15: Rooms in My House
  { id: 'v_a1k_bedroom', unitId: 'u_a1k_15', cefr: 'A1', term: 'Bedroom', translationTr: 'Yatak odası', phonetic: '/ˈbedruːm/', partOfSpeech: 'noun', exampleEn: 'My teddy is in the bedroom.', exampleTr: 'Oyuncak ayım yatak odasında.', icon: 'Bed', difficulty: 2 },
  { id: 'v_a1k_bathroom', unitId: 'u_a1k_15', cefr: 'A1', term: 'Bathroom', translationTr: 'Banyo', phonetic: '/ˈbæθruːm/', partOfSpeech: 'noun', exampleEn: 'Soap is in the bathroom.', exampleTr: 'Sabun banyodadır.', icon: 'Droplets', difficulty: 2 },
  { id: 'v_a1k_livingroom', unitId: 'u_a1k_15', cefr: 'A1', term: 'Living room', translationTr: 'Oturma odası', phonetic: '/ˈlɪvɪŋ ruːm/', partOfSpeech: 'noun', exampleEn: 'We read in the living room.', exampleTr: 'Oturma odasında kitap okuruz.', icon: 'Sofa', difficulty: 2 },
  { id: 'v_a1k_garden', unitId: 'u_a1k_15', cefr: 'A1', term: 'Garden', translationTr: 'Bahçe', phonetic: '/ˈɡɑːrdən/', partOfSpeech: 'noun', exampleEn: 'Birds visit our green garden.', exampleTr: 'Kuşlar yeşil bahçemize gelir.', icon: 'TreePine', difficulty: 2 },
  { id: 'v_a1k_sofa', unitId: 'u_a1k_15', cefr: 'A1', term: 'Sofa', translationTr: 'Koltuk / Kanepe', phonetic: '/ˈsoʊfə/', partOfSpeech: 'noun', exampleEn: 'The cat sleeps on the sofa.', exampleTr: 'Kedi kanepede uyur.', icon: 'Sofa', difficulty: 2 },
  { id: 'v_a1k_mirror', unitId: 'u_a1k_15', cefr: 'A1', term: 'Mirror', translationTr: 'Ayna', phonetic: '/ˈmɪrər/', partOfSpeech: 'noun', exampleEn: 'I smile in the mirror.', exampleTr: 'Aynaya bakıp gülümserim.', icon: 'Square', difficulty: 2 },

  // Unit 16: Hobbies & Free Time
  { id: 'v_a1k_draw', unitId: 'u_a1k_16', cefr: 'A1', term: 'Draw', translationTr: 'Çizmek', phonetic: '/drɔː/', partOfSpeech: 'verb', exampleEn: 'I love to draw bright stars.', exampleTr: 'Parlak yıldızlar çizmeyi severim.', icon: 'Pencil', difficulty: 2 },
  { id: 'v_a1k_paint', unitId: 'u_a1k_16', cefr: 'A1', term: 'Paint', translationTr: 'Boyamak', phonetic: '/peɪnt/', partOfSpeech: 'verb', exampleEn: 'We paint with blue and gold.', exampleTr: 'Mavi ve sarıyla boyarız.', icon: 'Palette', difficulty: 2 },
  { id: 'v_a1k_sing', unitId: 'u_a1k_16', cefr: 'A1', term: 'Sing', translationTr: 'Şarkı söylemek', phonetic: '/sɪŋ/', partOfSpeech: 'verb', exampleEn: 'Let us sing a happy song!', exampleTr: 'Haydi mutlu bir şarkı söyleyelim!', icon: 'Music', difficulty: 2 },
  { id: 'v_a1k_dance', unitId: 'u_a1k_16', cefr: 'A1', term: 'Dance', translationTr: 'Dans etmek', phonetic: '/dæns/', partOfSpeech: 'verb', exampleEn: 'We dance to the fun beat.', exampleTr: 'Eğlenceli ritimde dans ederiz.', icon: 'Music', difficulty: 2 },
  { id: 'v_a1k_swim', unitId: 'u_a1k_16', cefr: 'A1', term: 'Swim', translationTr: 'Yüzmek', phonetic: '/swɪm/', partOfSpeech: 'verb', exampleEn: 'Ducks swim fast in the lake.', exampleTr: 'Ördekler gölde hızlı yüzer.', icon: 'Waves', difficulty: 2 },
  { id: 'v_a1k_ride', unitId: 'u_a1k_16', cefr: 'A1', term: 'Ride', translationTr: 'Sürmek / Binmek', phonetic: '/raɪd/', partOfSpeech: 'verb', exampleEn: 'I ride my bike on Sunday.', exampleTr: 'Pazar günü bisikletimi sürerim.', icon: 'Bike', difficulty: 2 },

  // Unit 17: Parts of the Day
  { id: 'v_a1k_morning', unitId: 'u_a1k_17', cefr: 'A1', term: 'Morning', translationTr: 'Sabah', phonetic: '/ˈmɔːrnɪŋ/', partOfSpeech: 'noun', exampleEn: 'The sun rises in the morning.', exampleTr: 'Güneş sabah doğar.', icon: 'Sunrise', difficulty: 2 },
  { id: 'v_a1k_afternoon', unitId: 'u_a1k_17', cefr: 'A1', term: 'Afternoon', translationTr: 'Öğleden sonra', phonetic: '/ˌæftərˈnuːn/', partOfSpeech: 'noun', exampleEn: 'We play games in the afternoon.', exampleTr: 'Öğleden sonra oyun oynarız.', icon: 'Sun', difficulty: 2 },
  { id: 'v_a1k_evening', unitId: 'u_a1k_17', cefr: 'A1', term: 'Evening', translationTr: 'Akşam', phonetic: '/ˈiːvnɪŋ/', partOfSpeech: 'noun', exampleEn: 'We read stories in the evening.', exampleTr: 'Akşam hikâye okuruz.', icon: 'Sunset', difficulty: 2 },
  { id: 'v_a1k_night', unitId: 'u_a1k_17', cefr: 'A1', term: 'Night', translationTr: 'Gece', phonetic: '/naɪt/', partOfSpeech: 'noun', exampleEn: 'Stars twinkle at night.', exampleTr: 'Yıldızlar gece parıldar.', icon: 'Moon', difficulty: 2 },
  { id: 'v_a1k_tomorrow', unitId: 'u_a1k_17', cefr: 'A1', term: 'Tomorrow', translationTr: 'Yarın', phonetic: '/təˈmɔːroʊ/', partOfSpeech: 'noun', exampleEn: 'See you tomorrow at school!', exampleTr: 'Yarın okulda görüşürüz!', icon: 'Calendar', difficulty: 2 },
  { id: 'v_a1k_early', unitId: 'u_a1k_17', cefr: 'A1', term: 'Early', translationTr: 'Erken', phonetic: '/ˈɜːrli/', partOfSpeech: 'adverb', exampleEn: 'I wake up early every day.', exampleTr: 'Her gün erken uyanırım.', icon: 'Clock', difficulty: 2 },

  // Unit 18: My Town & Community Helpers
  { id: 'v_a1k_doctor', unitId: 'u_a1k_18', cefr: 'A1', term: 'Doctor', translationTr: 'Doktor', phonetic: '/ˈdɑːktər/', partOfSpeech: 'noun', exampleEn: 'The kind doctor helps kids.', exampleTr: 'Nazik doktor çocuklara yardım eder.', icon: 'Stethoscope', difficulty: 2 },
  { id: 'v_a1k_pilot', unitId: 'u_a1k_18', cefr: 'A1', term: 'Pilot', translationTr: 'Pilot', phonetic: '/ˈpaɪlət/', partOfSpeech: 'noun', exampleEn: 'The pilot flies a big plane.', exampleTr: 'Pilot büyük bir uçak uçurur.', icon: 'Plane', difficulty: 2 },
  { id: 'v_a1k_chef', unitId: 'u_a1k_18', cefr: 'A1', term: 'Chef', translationTr: 'Aşçı / Şef', phonetic: '/ʃef/', partOfSpeech: 'noun', exampleEn: 'The chef cooks yummy soup.', exampleTr: 'Aşçı nefis çorba pişirir.', icon: 'Utensils', difficulty: 2 },
  { id: 'v_a1k_bakery', unitId: 'u_a1k_18', cefr: 'A1', term: 'Bakery', translationTr: 'Fırın', phonetic: '/ˈbeɪkəri/', partOfSpeech: 'noun', exampleEn: 'Warm bread is at the bakery.', exampleTr: 'Sıcak ekmek fırındadır.', icon: 'Store', difficulty: 2 },
  { id: 'v_a1k_playground', unitId: 'u_a1k_18', cefr: 'A1', term: 'Playground', translationTr: 'Oyun parkı', phonetic: '/ˈpleɪɡraʊnd/', partOfSpeech: 'noun', exampleEn: 'Friends meet at the playground.', exampleTr: 'Arkadaşlar oyun parkında buluşur.', icon: 'Trees', difficulty: 2 },
  { id: 'v_a1k_hospital', unitId: 'u_a1k_18', cefr: 'A1', term: 'Hospital', translationTr: 'Hastane', phonetic: '/ˈhɑːspɪtəl/', partOfSpeech: 'noun', exampleEn: 'Doctors work at the hospital.', exampleTr: 'Doktorlar hastanede çalışır.', icon: 'Building2', difficulty: 2 },
];

function buildKidsLesson(params: {
  id: string;
  unitId: string;
  lessonNumber: number;
  titleEn: string;
  titleTr: string;
  lessonType: LessonItem['lessonType'];
  objectiveEn: string;
  objectiveTr: string;
  words: VocabItem[];
}): LessonItem {
  const [w1, w2, w3] = params.words;
  const exercises: ExerciseItem[] = [
    // 1. Discovery model card (introduce first word clearly)
    {
      id: `${params.id}_model`,
      type: 'multiple_choice',
      promptEn: `Meet the new word: ${w1.term} (${w1.translationTr}). Pick the right meaning!`,
      promptTr: `Yeni kelimeyi tanı: "${w1.term}" — "${w1.exampleTr}". Anlamı hangisi?`,
      displayText: `${w1.term} · ${w1.phonetic}`,
      audioText: `${w1.term}. ${w1.exampleEn}`,
      options: [w1.translationTr, w2.translationTr, w3.translationTr],
      answerKey: w1.translationTr,
      explanationEn: `${w1.term} means "${w1.translationTr}". Example: ${w1.exampleEn}`,
      explanationTr: `"${w1.term}" kelimesi "${w1.translationTr}" demektir. Örnek: ${w1.exampleEn}`,
      difficulty: 2,
    },
    // 2. Listening (zero answer leak in displayText!)
    {
      id: `${params.id}_listen`,
      type: 'listening',
      promptEn: 'Listen carefully and choose the word you heard.',
      promptTr: 'Dikkatlice dinle ve duyduğun kelimeyi seç.',
      audioText: w2.term,
      options: [w1.term, w2.term, w3.term],
      answerKey: w2.term,
      explanationEn: `You heard "${w2.term}" (${w2.translationTr}).`,
      explanationTr: `Duyduğun kelime "${w2.term}" (${w2.translationTr}).`,
      difficulty: 2,
    },
    // 3. Word Matching
    {
      id: `${params.id}_match`,
      type: 'word_matching',
      promptEn: 'Match each English word with its Turkish meaning.',
      promptTr: 'İngilizce kelimeleri Türkçe anlamlarıyla eşleştir.',
      pairs: params.words.map((w) => ({ left: w.term, right: w.translationTr })),
      answerKey: `${params.words.length}/${params.words.length}`,
      explanationEn: 'Matching builds fast reading and listening recall.',
      explanationTr: 'Eşleştirme hızlı okuma ve dinleme hafızasını güçlendirir.',
      difficulty: 2,
    },
    // 4. Context completion
    {
      id: `${params.id}_ctx`,
      type: 'multiple_choice',
      promptEn: `Complete the sentence: "${w3.exampleEn.replace(new RegExp(w3.term, 'i'), '_____')}"`,
      promptTr: `Cümleyi tamamla: (${w3.exampleTr})`,
      audioText: w3.exampleEn,
      options: [w3.term, w1.term, w2.term],
      answerKey: w3.term,
      explanationEn: w3.exampleEn,
      explanationTr: w3.exampleTr,
      difficulty: 2,
    },
    // 5. Active Repeat After Me speaking exercise
    {
      id: `${params.id}_speak`,
      type: 'pronunciation',
      promptEn: `Repeat aloud: "${w1.exampleEn}"`,
      promptTr: `Sesli tekrar et: "${w1.exampleEn}" (${w1.exampleTr})`,
      audioText: w1.exampleEn,
      answerKey: w1.exampleEn,
      explanationEn: 'Great speaking practice! Saying full sentences builds A1 fluency.',
      explanationTr: 'Harika konuşma pratiği! Tam cümle söylemek A1 akıcılığını güçlendirir.',
      difficulty: 2,
    },
  ];

  return {
    id: params.id,
    unitId: params.unitId,
    lessonNumber: params.lessonNumber,
    titleEn: params.titleEn,
    titleTr: params.titleTr,
    lessonType: params.lessonType,
    objectiveEn: params.objectiveEn,
    objectiveTr: params.objectiveTr,
    xpReward: 25,
    estimatedMinutes: 5,
    introSummaryEn: params.objectiveEn,
    introSummaryTr: params.objectiveTr,
    exercises,
  };
}

function buildA1KidsUnit(config: {
  id: string;
  unitNumber: number;
  titleEn: string;
  titleTr: string;
  objectiveEn: string;
  objectiveTr: string;
  grammar: CurriculumUnit['grammar'];
  lessonTitles: Array<{ en: string; tr: string; type: LessonItem['lessonType'] }>;
}): CurriculumUnit {
  const words = A1_KIDS_VOCAB.filter((v) => v.unitId === config.id);
  const firstSet = words.slice(0, 3);
  const secondSet = words.slice(3, 6);
  const mixSet = [words[0], words[2], words[4]];
  const reviewSet = [words[1], words[3], words[5]];
  const sets = [firstSet, secondSet, mixSet, reviewSet];

  return {
    id: config.id,
    cefr: 'A1',
    unitNumber: config.unitNumber,
    titleEn: config.titleEn,
    titleTr: config.titleTr,
    objectiveEn: config.objectiveEn,
    objectiveTr: config.objectiveTr,
    status: 'published',
    grammar: config.grammar,
    vocabIds: words.map((w) => w.id),
    lessons: config.lessonTitles.map((lt, idx) =>
      buildKidsLesson({
        id: `l_${config.id}_${idx + 1}`,
        unitId: config.id,
        lessonNumber: idx + 1,
        titleEn: lt.en,
        titleTr: lt.tr,
        lessonType: lt.type,
        objectiveEn: config.objectiveEn,
        objectiveTr: config.objectiveTr,
        words: sets[idx],
      })
    ),
  };
}

export const A1_KIDS_UNITS: CurriculumUnit[] = [
  buildA1KidsUnit({
    id: 'u_a1k_13',
    unitNumber: 13,
    titleEn: 'A1 Kids · My Daily Routine',
    titleTr: 'A1 Kids · Günlük Rutinim',
    objectiveEn: 'Talk about morning hygiene, meals, homework, and bedtime in full sentences.',
    objectiveTr: 'Sabah hazırlığı, öğünler, ödev ve uyku saatini tam cümlelerle anlat.',
    grammar: {
      id: 'g_a1k_13',
      titleEn: 'I + Action Every Day',
      titleTr: 'I + Eylem (Her Gün Yaptıklarım)',
      summaryEn: 'Use simple present sentences to describe your daily routine.',
      summaryTr: 'Günlük alışkanlıklarını anlatmak için "I brush / I eat / I finish" kalıplarını kullan.',
      examples: [
        { en: 'I brush my teeth every morning.', tr: 'Her sabah dişlerimi fırçalarım.' },
        { en: 'We eat lunch at school.', tr: 'Okulda öğle yemeği yeriz.' },
      ],
    },
    lessonTitles: [
      { en: 'Morning Habits', tr: 'Sabah Alışkanlıkları', type: 'vocabulary' },
      { en: 'Dinner & Evening', tr: 'Akşam ve Uyku Saati', type: 'listening' },
      { en: 'My Whole Day', tr: 'Tüm Günüm', type: 'speaking' },
      { en: 'Daily Routine Review', tr: 'Günlük Rutin Tekrarı', type: 'mixed' },
    ],
  }),
  buildA1KidsUnit({
    id: 'u_a1k_14',
    unitNumber: 14,
    titleEn: 'A1 Kids · Seasons & Sky',
    titleTr: 'A1 Kids · Mevsimler ve Gökyüzü',
    objectiveEn: 'Describe all four seasons, rainbows, and rainy-day essentials.',
    objectiveTr: 'Dört mevsimi, gökkuşağını ve yağmurlu gün eşyalarını İngilizce anlat.',
    grammar: {
      id: 'g_a1k_14',
      titleEn: 'In + Season',
      titleTr: 'In + Mevsim (... mevsiminde)',
      summaryEn: 'Always use "in" before spring, summer, autumn, and winter.',
      summaryTr: 'Mevsimlerden önce her zaman "in" kullanılır: in spring, in winter.',
      examples: [
        { en: 'Flowers bloom in spring.', tr: 'Çiçekler ilkbaharda açar.' },
        { en: 'We wear coats in winter.', tr: 'Kışın kaban giyeriz.' },
      ],
    },
    lessonTitles: [
      { en: 'Spring & Summer', tr: 'İlkbahar ve Yaz', type: 'vocabulary' },
      { en: 'Rainy Sky & Winter', tr: 'Yağmur ve Kış', type: 'listening' },
      { en: 'Talk About Seasons', tr: 'Mevsimleri Konuş', type: 'speaking' },
      { en: 'Seasons Spiral Review', tr: 'Mevsimler Tekrarı', type: 'mixed' },
    ],
  }),
  buildA1KidsUnit({
    id: 'u_a1k_15',
    unitNumber: 15,
    titleEn: 'A1 Kids · Rooms in My House',
    titleTr: 'A1 Kids · Evimdeki Odalar',
    objectiveEn: 'Name every room at home and describe where things belong.',
    objectiveTr: 'Evdeki odaları ve eşyaların yerini İngilizce tarif et.',
    grammar: {
      id: 'g_a1k_15',
      titleEn: '... is in the [Room]',
      titleTr: '... [Oda] içinde',
      summaryEn: 'Combine toys/objects with room names using "in the".',
      summaryTr: 'Bir eşyanın hangi odada olduğunu söylemek için "in the" kalıbını kullan.',
      examples: [
        { en: 'My teddy is in the bedroom.', tr: 'Oyuncak ayım yatak odasında.' },
        { en: 'We read in the living room.', tr: 'Oturma odasında okuruz.' },
      ],
    },
    lessonTitles: [
      { en: 'Rooms Inside', tr: 'Evin Odaları', type: 'vocabulary' },
      { en: 'Garden & Furniture', tr: 'Bahçe ve Eşyalar', type: 'listening' },
      { en: 'Home Tour Talk', tr: 'Ev Turu Konuşması', type: 'speaking' },
      { en: 'Home Rooms Review', tr: 'Odalar Tekrarı', type: 'mixed' },
    ],
  }),
  buildA1KidsUnit({
    id: 'u_a1k_16',
    unitNumber: 16,
    titleEn: 'A1 Kids · Hobbies & Free Time',
    titleTr: 'A1 Kids · Hobiler ve Oyunlar',
    objectiveEn: 'Share what you love to draw, paint, sing, dance, swim, and ride.',
    objectiveTr: 'Çizmek, boyamak, şarkı söylemek, dans etmek ve yüzmek gibi hobilerini anlat.',
    grammar: {
      id: 'g_a1k_16',
      titleEn: 'I love to / I can + Verb',
      titleTr: 'I love to / I can (... yapmayı severim)',
      summaryEn: 'Use "I love to" for favorite hobbies and "I can" for skills.',
      summaryTr: 'Sevdiğin hobiler için "I love to", yapabildiklerin için "I can" kullan.',
      examples: [
        { en: 'I love to draw bright stars.', tr: 'Parlak yıldızlar çizmeyi severim.' },
        { en: 'Let us sing a happy song!', tr: 'Haydi mutlu bir şarkı söyleyelim!' },
      ],
    },
    lessonTitles: [
      { en: 'Art & Music Fun', tr: 'Resim ve Müzik', type: 'vocabulary' },
      { en: 'Dance, Swim & Ride', tr: 'Dans, Yüzme ve Bisiklet', type: 'listening' },
      { en: 'Share Your Hobby', tr: 'Hobini Anlat', type: 'speaking' },
      { en: 'Hobbies Review', tr: 'Hobiler Tekrarı', type: 'mixed' },
    ],
  }),
  buildA1KidsUnit({
    id: 'u_a1k_17',
    unitNumber: 17,
    titleEn: 'A1 Kids · Parts of the Day',
    titleTr: 'A1 Kids · Günün Bölümleri',
    objectiveEn: 'Distinguish morning, afternoon, evening, night, tomorrow, and early.',
    objectiveTr: 'Sabah, öğleden sonra, akşam, gece ve yarın kavramlarını cümlede kullan.',
    grammar: {
      id: 'g_a1k_17',
      titleEn: 'in the morning / at night',
      titleTr: 'in the morning · at night',
      summaryEn: 'Say "in the morning / afternoon / evening" but "at night".',
      summaryTr: 'Sabah/öğleden sonra/akşam için "in the", gece için "at night" kullanılır.',
      examples: [
        { en: 'The sun rises in the morning.', tr: 'Güneş sabah doğar.' },
        { en: 'Stars twinkle at night.', tr: 'Yıldızlar gece parıldar.' },
      ],
    },
    lessonTitles: [
      { en: 'Morning to Evening', tr: 'Sabahtan Akşama', type: 'vocabulary' },
      { en: 'Night & Tomorrow', tr: 'Gece ve Yarın', type: 'listening' },
      { en: 'When Do You Play?', tr: 'Ne Zaman Oynarsın?', type: 'speaking' },
      { en: 'Time of Day Review', tr: 'Günün Bölümleri Tekrarı', type: 'mixed' },
    ],
  }),
  buildA1KidsUnit({
    id: 'u_a1k_18',
    unitNumber: 18,
    titleEn: 'A1 Kids · My Town & Helpers',
    titleTr: 'A1 Kids · Şehrim ve Meslekler',
    objectiveEn: 'Recognize community helpers and favorite places around town.',
    objectiveTr: 'Şehirdeki meslekleri (doktor, pilot, aşçı) ve mekanları (fırın, park, hastane) tanı.',
    grammar: {
      id: 'g_a1k_18',
      titleEn: 'The [Helper] works at ...',
      titleTr: '[Meslek] ... yerinde çalışır',
      summaryEn: 'Match people who help our town with the places they work.',
      summaryTr: 'Meslekler ve çalıştıkları yerleri birleştirerek tam cümle kur.',
      examples: [
        { en: 'The pilot flies a big plane.', tr: 'Pilot büyük bir uçak uçurur.' },
        { en: 'Doctors work at the hospital.', tr: 'Doktorlar hastanede çalışır.' },
      ],
    },
    lessonTitles: [
      { en: 'Friendly Helpers', tr: 'Yardımcı Meslekler', type: 'vocabulary' },
      { en: 'Places in Town', tr: 'Şehirdeki Mekanlar', type: 'listening' },
      { en: 'My Neighborhood', tr: 'Mahallemi Anlat', type: 'speaking' },
      { en: 'Town & Helpers Review', tr: 'Şehir ve Meslekler Tekrarı', type: 'mixed' },
    ],
  }),
];
