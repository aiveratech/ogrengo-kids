import type { UILanguage } from '../types';

export const UI_COPY: Record<UILanguage, {
  tagline: string;
  start: string;
  continueBtn: string;
  back: string;
  nav: { home: string; learn: string; speak: string; words: string; profile: string };
  greeting: (name: string) => string;
  greetingSub: string;
  streakTitle: (days: number) => string;
  streakSub: string;
  dailyGoal: string;
  continueLearning: string;
  quickSpeak: string;
  quickWords: string;
  quickReview: string;
  dailyMissions: string;
  chooseTeacher: string;
  learningMap: string;
  dueToday: string;
  mastered: string;
  reviewNow: string;
  completed: string;
  startLesson: string;
  checkAnswer: string;
  correct: string;
  tryAgain: string;
  lessonComplete: string;
  speakModeAdventure: string;
  speakModeReal: string;
  pronunciationTab: string;
  typeMessage: string;
  translate: string;
  summary: string;
  settings: string;
  signOutReset: string;
}> = {
  tr: {
    tagline: 'Öğren. Konuş. Dünyayı Keşfet.',
    start: 'Başla',
    continueBtn: 'Devam Et',
    back: 'Geri',
    nav: {
      home: 'Ana Sayfa',
      learn: 'Öğren',
      speak: 'Konuş',
      words: 'Kelimeler',
      profile: 'Profil',
    },
    greeting: (name) => `Merhaba ${name}`,
    greetingSub: 'Bugün ne öğreniyoruz?',
    streakTitle: (days) => `${days} Gün`,
    streakSub: 'Öğrenme serin devam ediyor',
    dailyGoal: 'Günlük Hedef',
    continueLearning: 'Öğrenmeye Devam Et',
    quickSpeak: 'Konuş',
    quickWords: 'Kelimeler',
    quickReview: 'Tekrar',
    dailyMissions: 'Günlük Görevler',
    chooseTeacher: 'AI Öğretmenini Seç',
    learningMap: 'Öğrenme Haritası',
    dueToday: 'Tekrar Zamanı',
    mastered: 'Öğrenildi',
    reviewNow: 'Şimdi Tekrar Et',
    completed: 'Tamamlandı',
    startLesson: 'Dersi Başlat',
    checkAnswer: 'Kontrol Et',
    correct: 'Doğru!',
    tryAgain: 'Tekrar inceleyelim',
    lessonComplete: 'Ders Tamamlandı!',
    speakModeAdventure: 'Macera Konuşma',
    speakModeReal: 'Gerçek Sohbet',
    pronunciationTab: 'Telaffuz',
    typeMessage: 'İngilizce mesaj yaz veya mikrofona konuş...',
    translate: 'Çeviri',
    summary: 'Sohbet Özeti',
    settings: 'Ayarlar',
    signOutReset: 'Tüm yerel verileri sıfırla',
  },
  en: {
    tagline: 'Learn. Speak. Explore.',
    start: 'Get Started',
    continueBtn: 'Continue',
    back: 'Back',
    nav: {
      home: 'Home',
      learn: 'Learn',
      speak: 'Speak',
      words: 'Words',
      profile: 'Profile',
    },
    greeting: (name) => `Hello ${name}`,
    greetingSub: 'What shall we learn today?',
    streakTitle: (days) => `${days} ${days === 1 ? 'Day' : 'Days'}`,
    streakSub: 'Your learning streak is active',
    dailyGoal: 'Daily Goal',
    continueLearning: 'Continue Learning',
    quickSpeak: 'Speak',
    quickWords: 'Words',
    quickReview: 'Review',
    dailyMissions: 'Daily Missions',
    chooseTeacher: 'Choose AI Teacher',
    learningMap: 'Learning Map',
    dueToday: 'Due Today',
    mastered: 'Mastered',
    reviewNow: 'Review Now',
    completed: 'Completed',
    startLesson: 'Start Lesson',
    checkAnswer: 'Check Answer',
    correct: 'Correct!',
    tryAgain: 'Review this answer',
    lessonComplete: 'Lesson Complete!',
    speakModeAdventure: 'Adventure Speaking',
    speakModeReal: 'Real Conversation',
    pronunciationTab: 'Pronunciation',
    typeMessage: 'Type in English or tap the mic to speak...',
    translate: 'Translate',
    summary: 'Session Summary',
    settings: 'Settings',
    signOutReset: 'Reset all local data',
  },
};
