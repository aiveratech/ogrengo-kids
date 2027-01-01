import type { CEFRLevel, TeacherId } from '../types';

export const BRAND_ASSETS = {
  ogo: '/src/assets/images/ogo_mascot_1798405137822.webp',
  emma: '/src/assets/images/teacher_emma_kids_1798746713810.webp',
  alex: '/src/assets/images/teacher_alex_kids_1798746713494.webp',
  globeHero: '/src/assets/images/welcome_globe_hero_1798405140136.webp',
  mapBanner: '/src/assets/images/learning_map_banner_1798405140295.webp',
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
    roleEn: 'Storybook Owl Buddy',
    roleTr: 'Oyun Arkadaşı & Rehber',
    specialtyEn: 'Lesson intros, first words, gentle mistake hugs & playful practice',
    specialtyTr: 'Ders girişleri, ilk kelimeler, neşeli telaffuz ve çocuk dostu rehberlik',
    accentColor: '#287CF5',
    avatar: BRAND_ASSETS.ogo,
    greetingEn: 'Hoo-ray, explorer! I am Ogo. Let us say one fun English word together today!',
    greetingTr: 'Huu-huu kaşif! Ben Ogo. Bugün birlikte eğlenceli bir İngilizce kelime söyleyelim!',
    badgeLabelEn: 'Playful Owl Buddy',
    badgeLabelTr: 'Maskot Arkadaş',
    voiceLabelEn: 'Playful · Clear US',
    voiceLabelTr: 'Neşeli · Yavaş US',
  },
  emma: {
    id: 'emma',
    name: 'Emma',
    roleEn: 'Storyteller Friend',
    roleTr: 'Hikâye Arkadaşı',
    specialtyEn: 'Warm bedtime-style mini stories, songs, colors, animals & friendly chatter',
    specialtyTr: 'Sıcak mini hikâyeler, renkler, hayvanlar ve neşeli günlük konuşma oyunları',
    accentColor: '#19C6C5',
    avatar: BRAND_ASSETS.emma,
    greetingEn: 'Hi little star! I am Emma. Ready for a cozy story and a fun new word?',
    greetingTr: 'Merhaba küçük yıldız! Ben Emma. Güzel bir hikâye ve yeni bir kelimeye hazır mısın?',
    badgeLabelEn: 'Story & Song Buddy',
    badgeLabelTr: 'Hikâye & Şarkı Dostu',
    voiceLabelEn: 'Sweet · Clear US',
    voiceLabelTr: 'Tatlı · Net US',
  },
  alex: {
    id: 'alex',
    name: 'Alex',
    roleEn: 'Adventure Explorer',
    roleTr: 'Macera Kaşifi',
    specialtyEn: 'Treasure hunts, animal park quests, toy games & brave speaking confidence',
    specialtyTr: 'Hazine avları, hayvan parkı görevleri, oyunlar ve cesur konuşma pratiği',
    accentColor: '#0D2B6B',
    avatar: BRAND_ASSETS.alex,
    greetingEn: 'Hello, explorer! Put on your adventure hat—let us discover fun English words together!',
    greetingTr: 'Merhaba kaşif! Macera şapkanı tak, birlikte eğlenceli İngilizce kelimeler keşfedelim!',
    badgeLabelEn: 'Adventure Guide',
    badgeLabelTr: 'Macera Rehberi',
    voiceLabelEn: 'Lively · Clear UK',
    voiceLabelTr: 'Enerjik · Net İngiliz UK',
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
