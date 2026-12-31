import type { AdventureScenario } from '../types';

export interface MissionDef {
  id: string;
  titleEn: string;
  titleTr: string;
  target: number;
  xpReward: number;
  metric: 'lessons' | 'words' | 'speaking' | 'xp';
}

export const DAILY_MISSIONS: MissionDef[] = [
  {
    id: 'm_lesson_1',
    titleEn: 'Complete 1 lesson',
    titleTr: '1 dersi tamamla',
    target: 1,
    xpReward: 20,
    metric: 'lessons',
  },
  {
    id: 'm_words_5',
    titleEn: 'Review 5 vocabulary cards',
    titleTr: '5 kelime kartı tekrar et',
    target: 5,
    xpReward: 15,
    metric: 'words',
  },
  {
    id: 'm_speak_2',
    titleEn: 'Practice 2 speaking turns',
    titleTr: 'AI öğretmenle 2 konuşma yap',
    target: 2,
    xpReward: 25,
    metric: 'speaking',
  },
];

export interface AchievementDef {
  id: string;
  titleEn: string;
  titleTr: string;
  descEn: string;
  descTr: string;
  xpBonus: number;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'ach_first_lesson',
    titleEn: 'First Step',
    titleTr: 'İlk Adım',
    descEn: 'Complete your first English lesson',
    descTr: 'İlk İngilizce dersini tamamla',
    xpBonus: 25,
  },
  {
    id: 'ach_word_collector',
    titleEn: 'Word Collector',
    titleTr: 'Kelime Kaşifi',
    descEn: 'Review 10 vocabulary cards in Smart Memory',
    descTr: 'Akıllı Hafıza ile 10 kelime tekrar et',
    xpBonus: 30,
  },
  {
    id: 'ach_first_speak',
    titleEn: 'Confident Voice',
    titleTr: 'Cesur Konuşmacı',
    descEn: 'Start a conversation with Ogo, Emma, or Alex',
    descTr: 'Ogo, Emma veya Alex ile konuşmaya başla',
    xpBonus: 30,
  },
  {
    id: 'ach_streak_3',
    titleEn: 'Steady Rhythm',
    titleTr: 'Kararlı Tempo',
    descEn: 'Reach a 3-day learning streak',
    descTr: '3 günlük öğrenme serisine ulaş',
    xpBonus: 50,
  },
  {
    id: 'ach_xp_250',
    titleEn: 'Rising Scholar',
    titleTr: 'Yükselen Öğrenci',
    descEn: 'Earn 250 total XP across lessons and speaking',
    descTr: 'Dersler ve konuşmada toplam 250 XP kazan',
    xpBonus: 60,
  },
  {
    id: 'ach_unit_master',
    titleEn: 'Unit Explorer',
    titleTr: 'Ünite Ustası',
    descEn: 'Complete 3 lessons on the learning map',
    descTr: 'Öğrenme haritasında 3 dersi tamamla',
    xpBonus: 75,
  },
];

export const ADVENTURE_SCENARIOS: AdventureScenario[] = [
  {
    id: 'sc_restaurant',
    titleEn: 'At the Restaurant',
    titleTr: 'Restoranda Sipariş',
    level: 'A1',
    teacherId: 'emma',
    goalEn: 'Greet the waiter, ask for a table, and order a meal and drink politely.',
    goalTr: 'Garsonu selamla, masa iste ve kibarca yemek ile içecek sipariş et.',
    openingLineEn: 'Good evening! Welcome to Green Leaf Cafe. Would you like a table for one or two?',
    openingLineTr: 'İyi akşamlar! Green Leaf Cafe’ye hoş geldiniz. Bir kişilik mi iki kişilik mi masa istersiniz?',
    suggestedPrompts: ['A table for one, please.', 'Can I see the menu?', 'I would like water and soup.'],
  },
  {
    id: 'sc_airport',
    titleEn: 'At the Airport',
    titleTr: 'Havalimanında Check-in',
    level: 'A1',
    teacherId: 'alex',
    goalEn: 'Present your passport, confirm your destination, and ask about your gate.',
    goalTr: 'Pasaportunu göster, varış noktanı doğrula ve kapı numaranı sor.',
    openingLineEn: 'Hello! May I see your passport and ticket, please? Where are you flying today?',
    openingLineTr: 'Merhaba! Pasaportunuzu ve biletinizi görebilir miyim? Bugün nereye uçuyorsunuz?',
    suggestedPrompts: ['I am flying to London.', 'Here is my passport.', 'Which gate is my flight?'],
  },
  {
    id: 'sc_hotel',
    titleEn: 'Hotel Check-In',
    titleTr: 'Otelde Giriş İşlemi',
    level: 'A2',
    teacherId: 'alex',
    goalEn: 'Confirm your reservation, ask about breakfast hours, and get the Wi-Fi password.',
    goalTr: 'Rezervasyonunu doğrula, kahvaltı saatlerini sor ve Wi-Fi bilgisini iste.',
    openingLineEn: 'Welcome to Harbor View Hotel! Do you have a reservation under your name?',
    openingLineTr: 'Harbor View Hotel’e hoş geldiniz! Adınıza bir rezervasyonunuz var mı?',
    suggestedPrompts: ['Yes, I booked a single room.', 'What time is breakfast?', 'Could I have the Wi-Fi password?'],
  },
  {
    id: 'sc_shopping',
    titleEn: 'Shopping for Clothes',
    titleTr: 'Alışverişte',
    level: 'A1',
    teacherId: 'emma',
    goalEn: 'Ask for the price, request a different size, and pay politely.',
    goalTr: 'Fiyat sor, farklı beden iste ve kibarca ödeme yap.',
    openingLineEn: 'Hi there! Let me know if you need help finding a size or color today.',
    openingLineTr: 'Merhaba! Bugün beden veya renk bulmakta yardıma ihtiyacınız olursa söyleyin.',
    suggestedPrompts: ['How much is this jacket?', 'Do you have it in medium?', 'Can I pay by card?'],
  },
  {
    id: 'sc_directions',
    titleEn: 'Asking for Directions',
    titleTr: 'Yol Tarifi Sorma',
    level: 'A1',
    teacherId: 'ogo',
    goalEn: 'Ask where the nearest train station is and check how far it is.',
    goalTr: 'En yakın tren istasyonunun nerede olduğunu ve ne kadar uzak olduğunu sor.',
    openingLineEn: 'Hi friend! You look like you are exploring the city. Where would you like to go?',
    openingLineTr: 'Merhaba arkadaşım! Şehri keşfediyor gibisin. Nereye gitmek istersin?',
    suggestedPrompts: ['Excuse me, where is the station?', 'Is it far from here?', 'Thank you for your help!'],
  },
  {
    id: 'sc_interview',
    titleEn: 'First Job Interview',
    titleTr: 'İş Görüşmesi',
    level: 'A2',
    teacherId: 'alex',
    goalEn: 'Introduce your background clearly and share one strength.',
    goalTr: 'Kendini net şekilde tanıt ve bir güçlü yönünü paylaş.',
    openingLineEn: 'Thanks for coming in today. Could you tell me a little bit about yourself?',
    openingLineTr: 'Bugün geldiğiniz için teşekkürler. Bana biraz kendinizden bahseder misiniz?',
    suggestedPrompts: ['I work well in a team.', 'I am learning English every day.', 'I enjoy solving problems.'],
  },
];

export const WEEKLY_LEAGUE_SAMPLE = [
  { id: 'l1', name: 'Zeynep K.', xp: 460, level: 'A2', isUser: false },
  { id: 'l2', name: 'Mehmet A.', xp: 390, level: 'A1', isUser: false },
  { id: 'l3', name: 'Sofia R.', xp: 315, level: 'A1', isUser: false },
  { id: 'l4', name: 'Daniel T.', xp: 240, level: 'A1', isUser: false },
  { id: 'l5', name: 'Elif Y.', xp: 185, level: 'Pre-A1', isUser: false },
];

export const PRONUNCIATION_DRILLS = [
  { id: 'p1', text: 'Good morning, how are you today?', tr: 'Günaydın, bugün nasılsın?', level: 'A1' },
  { id: 'p2', text: 'I would like a cup of coffee, please.', tr: 'Bir fincan kahve istiyorum lütfen.', level: 'A1' },
  { id: 'p3', text: 'Where is the nearest train station?', tr: 'En yakın tren istasyonu nerede?', level: 'A1' },
  { id: 'p4', text: 'My name is nice to meet you.', tr: 'Benim adım ... tanıştığımıza memnun oldum.', level: 'Pre-A1' },
  { id: 'p5', text: 'Excuse me, how much does this cost?', tr: 'Affedersiniz, bunun fiyatı ne kadar?', level: 'A1' },
  { id: 'p6', text: 'I wake up at seven o’clock every day.', tr: 'Her gün saat yedide uyanırım.', level: 'A1' },
];
