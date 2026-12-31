import type { CEFRLevel, TeacherId } from '../types';

export const BRAND_ASSETS = {
  ogo: '/src/assets/images/ogo_mascot_1798405137822.jpg',
  emma: '/src/assets/images/teacher_emma_1798405138602.jpg',
  alex: '/src/assets/images/teacher_alex_1798405139607.jpg',
  globeHero: '/src/assets/images/welcome_globe_hero_1798405140136.jpg',
  mapBanner: '/src/assets/images/learning_map_banner_1798405140295.jpg',
} as const;

export const OGO_SPRITE_ASSETS = {
  states: {
    idle: '/assets/ogo/ogo-idle.webp',
    greeting: '/assets/ogo/ogo-greeting.webp',
    happy: '/assets/ogo/ogo-happy.webp',
    thinking: '/assets/ogo/ogo-thinking.webp',
    encouraging: '/assets/ogo/ogo-encouraging.webp',
    celebrating: '/assets/ogo/ogo-celebrating.webp',
    speaking: '/assets/ogo/ogo-speaking.webp',
    startLesson: '/assets/ogo/ogo-start-lesson.webp',
    lessonComplete: '/assets/ogo/ogo-lesson-complete.webp',
    levelUp: '/assets/ogo/ogo-level-up.webp',
  },
  variants: {
    explorer: '/assets/ogo/ogo-explorer.webp',
    scientist: '/assets/ogo/ogo-scientist.webp',
    athlete: '/assets/ogo/ogo-athlete.webp',
  },
} as const;

export const TEACHERS: Record<
  TeacherId,
  {
    id: TeacherId;
    name: string;
    roleEn: string;
    roleTr: string;
    specialtyEn: string;
    specialtyTr: string;
    accentColor: string;
    avatar: string;
    greetingEn: string;
    greetingTr: string;
    badgeLabelEn: string;
    badgeLabelTr: string;
    voiceLabelEn: string;
    voiceLabelTr: string;
  }
> = {
  ogo: {
    id: 'ogo',
    name: 'OGO',
    roleEn: 'AI Mascot Teacher',
    roleTr: 'AI Maskot Öğretmen',
    specialtyEn: 'Lesson intros, basics, gentle mistake guidance & child-friendly practice',
    specialtyTr: 'Ders girişleri, temel kelimeler, hata açıklamaları ve çocuk dostu rehberlik',
    accentColor: '#287CF5',
    avatar: BRAND_ASSETS.ogo,
    greetingEn: 'Hoo-ray, explorer! I am Ogo. Let us say one fun English word together today!',
    greetingTr: 'Huu-huu kaşif! Ben Ogo. Bugün birlikte eğlenceli bir İngilizce kelime söyleyelim!',
    badgeLabelEn: 'Friendly Guide',
    badgeLabelTr: 'Maskot Öğretmen',
    voiceLabelEn: 'Playful · Slow US',
    voiceLabelTr: 'Enerjik · Yavaş US',
  },
  emma: {
    id: 'emma',
    name: 'Emma',
    roleEn: 'AI English Teacher',
    roleTr: 'AI Öğretmen',
    specialtyEn: 'Friendly everyday conversations, simple sentences, and pronunciation practice for children',
    specialtyTr: 'Çocuklar için günlük konuşmalar, basit cümleler ve eğlenceli telaffuz çalışmaları',
    accentColor: '#19C6C5',
    avatar: BRAND_ASSETS.emma,
    greetingEn: 'Hi there! How are you today? Let us talk about your favorite things in English!',
    greetingTr: 'Merhaba! Bugün nasılsın? Haydi sevdiğin şeyler hakkında İngilizce konuşalım!',
    badgeLabelEn: 'Daily Conversation',
    badgeLabelTr: 'Günlük İletişim',
    voiceLabelEn: 'Warm · Clear US',
    voiceLabelTr: 'Sıcak · Net US',
  },
  alex: {
    id: 'alex',
    name: 'Alex',
    roleEn: 'AI English Teacher',
    roleTr: 'AI Öğretmen',
    specialtyEn: 'Fun stories, listening games, simple role-play, and speaking confidence for children',
    specialtyTr: 'Çocuklar için eğlenceli hikâyeler, dinleme oyunları, canlandırmalar ve konuşma pratiği',
    accentColor: '#0D2B6B',
    avatar: BRAND_ASSETS.alex,
    greetingEn: 'Hello, explorer! Ready for a fun challenge? Let us learn English through a little adventure!',
    greetingTr: 'Merhaba kaşif! Eğlenceli bir göreve hazır mısın? Haydi küçük bir macerayla İngilizce öğrenelim!',
    badgeLabelEn: 'Stories & Games',
    badgeLabelTr: 'Hikâyeler & Oyunlar',
    voiceLabelEn: 'Crisp · British UK',
    voiceLabelTr: 'Tok · İngiliz UK',
  },
};

export const LANGUAGE_ROADMAP = [
  { code: 'en', nameEn: 'English', nameTr: 'İngilizce', status: 'live' as const, flag: 'EN', noteEn: 'Launch Language · Pre-A1 to A2 active', noteTr: 'İlk Yayın · Pre-A1 ve A2 aktif' },
  { code: 'de', nameEn: 'German', nameTr: 'Almanca', status: 'planned' as const, flag: 'DE', noteEn: 'Architecture ready', noteTr: 'Mimari hazır' },
  { code: 'fr', nameEn: 'French', nameTr: 'Fransızca', status: 'planned' as const, flag: 'FR', noteEn: 'Architecture ready', noteTr: 'Mimari hazır' },
  { code: 'es', nameEn: 'Spanish', nameTr: 'İspanyolca', status: 'planned' as const, flag: 'ES', noteEn: 'Architecture ready', noteTr: 'Mimari hazır' },
  { code: 'it', nameEn: 'Italian', nameTr: 'İtalyanca', status: 'planned' as const, flag: 'IT', noteEn: 'Architecture ready', noteTr: 'Mimari hazır' },
  { code: 'ru', nameEn: 'Russian', nameTr: 'Rusça', status: 'planned' as const, flag: 'RU', noteEn: 'Architecture ready', noteTr: 'Mimari hazır' },
  { code: 'ar', nameEn: 'Arabic', nameTr: 'Arapça', status: 'planned' as const, flag: 'AR', noteEn: 'Architecture ready', noteTr: 'Mimari hazır' },
  { code: 'tr', nameEn: 'Turkish (for foreigners)', nameTr: 'Türkçe (Yabancılar için)', status: 'planned' as const, flag: 'TR', noteEn: 'Architecture ready', noteTr: 'Mimari hazır' },
];

export const CEFR_LEVELS: Array<{
  code: CEFRLevel;
  titleEn: string;
  titleTr: string;
  descEn: string;
  descTr: string;
  color: string;
  status: 'published' | 'preview' | 'planned';
}> = [
  { code: 'Pre-A1', titleEn: 'Starter', titleTr: 'Başlangıç', descEn: 'Alphabet, core sounds, first words', descTr: 'Alfabe, sesler, ilk kelimeler', color: '#19C6C5', status: 'published' },
  { code: 'A1', titleEn: 'Elementary', titleTr: 'Temel', descEn: 'Introductions, simple daily communication', descTr: 'Kendini tanıtma, basit iletişim', color: '#FFAB45', status: 'published' },
  { code: 'A2', titleEn: 'Pre-Intermediate', titleTr: 'Günlük İletişim', descEn: 'Routines, needs, shopping & travel', descTr: 'Rutinler, ihtiyaçlar, alışveriş', color: '#16A34A', status: 'preview' },
  { code: 'B1', titleEn: 'Intermediate', titleTr: 'Bağımsız', descEn: 'Experiences, plans, travel stories', descTr: 'Deneyimler, planlar, seyahat', color: '#287CF5', status: 'planned' },
  { code: 'B2', titleEn: 'Upper-Intermediate', titleTr: 'İleri', descEn: 'Fluent discussion, detailed expression', descTr: 'Akıcı iletişim, detaylı anlatım', color: '#0D2B6B', status: 'planned' },
  { code: 'C1', titleEn: 'Advanced', titleTr: 'Yetkin', descEn: 'Academic & professional fluency', descTr: 'Akademik ve profesyonel dil', color: '#4F46E5', status: 'planned' },
  { code: 'C2', titleEn: 'Mastery', titleTr: 'Ustalık', descEn: 'Natural, nuanced expression', descTr: 'Doğal ve ileri düzey ifade', color: '#7C3AED', status: 'planned' },
];
