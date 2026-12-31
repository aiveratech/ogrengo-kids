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
    titleEn: 'At the Fruit & Ice Cream Stand',
    titleTr: 'Meyve ve Dondurma Standında',
    level: 'Pre-A1',
    teacherId: 'emma',
    goalEn: 'Say hello warmly, pick your favorite fruit or juice, and say please and thank you.',
    goalTr: 'Neşeyle selam ver, sevdiğin meyve veya içeceği seç ve kibarca teşekkür et.',
    openingLineEn: 'Hi little star! Welcome to Sunny Fruit Stand. Would you like an apple or orange juice?',
    openingLineTr: 'Merhaba küçük yıldız! Sunny Meyve Standı’na hoş geldin. Elma mı yoksa portakal suyu mu istersin?',
    suggestedPrompts: ['Apple juice, please!', 'I like red apples.', 'Thank you very much!'],
  },
  {
    id: 'sc_airport',
    titleEn: 'At the Toy Train Station',
    titleTr: 'Oyuncak Tren İstasyonunda',
    level: 'A1',
    teacherId: 'alex',
    goalEn: 'Pick your adventure ticket, name a color, and ask when the blue train leaves.',
    goalTr: 'Macera biletini seç, trenin rengini söyle ve mavi trenin ne zaman kalkacağını sor.',
    openingLineEn: 'All aboard! Welcome to Adventure Station. Which colorful train would you like to ride today?',
    openingLineTr: 'Herkes trene! Macera İstasyonu’na hoş geldin. Bugün hangi renkli trene binmek istersin?',
    suggestedPrompts: ['The blue train, please!', 'Where does the train go?', 'Let us go!'],
  },
  {
    id: 'sc_hotel',
    titleEn: 'At the Animal Park',
    titleTr: 'Hayvan Parkında Keşif',
    level: 'Pre-A1',
    teacherId: 'alex',
    goalEn: 'Spot friendly animals, say their names in English, and count how many you see.',
    goalTr: 'Sevimli hayvanları fark et, İngilizce adlarını söyle ve kaç tane olduklarını say.',
    openingLineEn: 'Look over there, explorer! I see a tall giraffe and two happy monkeys. What animal do you see?',
    openingLineTr: 'Şuraya bak kaşif! Uzun bir zürafa ve iki neşeli maymun görüyorum. Sen hangi hayvanı görüyorsun?',
    suggestedPrompts: ['I see a cute cat!', 'One, two, three birds!', 'The elephant is big!'],
  },
  {
    id: 'sc_shopping',
    titleEn: 'At the Toy Shop',
    titleTr: 'Oyuncak Dükkânında',
    level: 'Pre-A1',
    teacherId: 'emma',
    goalEn: 'Ask about a toy, pick a fun color, and talk politely with Emma.',
    goalTr: 'Bir oyuncak sor, sevdiğin rengi seç ve Emma ile neşeyle konuş.',
    openingLineEn: 'Hello explorer! Look at all these teddy bears, kites, and balls. Which toy is your favorite?',
    openingLineTr: 'Merhaba kaşif! Şu ayıcıklara, uçurtmalara ve toplara bak. En sevdiğin oyuncak hangisi?',
    suggestedPrompts: ['I like the yellow ball.', 'This teddy bear is cute!', 'Can I see the kite, please?'],
  },
  {
    id: 'sc_directions',
    titleEn: 'Treasure Map Hunt',
    titleTr: 'Hazine Haritası Oyunu',
    level: 'A1',
    teacherId: 'ogo',
    goalEn: 'Ask OGO where the playground or garden is using simple friendly questions.',
    goalTr: 'Oyun parkının veya bahçenin nerede olduğunu basit İngilizce sorularla OGO’ya sor.',
    openingLineEn: 'Hoo-ray! We have a treasure map today! Where should we walk first: the park or the library?',
    openingLineTr: 'Huu-huu! Bugün elimizde bir hazine haritası var! İlk nereye yürüyelim: parka mı kütüphaneye mi?',
    suggestedPrompts: ['Let us go to the park!', 'Where is the rainbow slide?', 'Thank you, Ogo!'],
  },
  {
    id: 'sc_interview',
    titleEn: 'Show and Tell with Friends',
    titleTr: 'Arkadaşlarla Tanışma Oyunu',
    level: 'Pre-A1',
    teacherId: 'emma',
    goalEn: 'Say your favorite color, animal, and how you feel today in short sentences.',
    goalTr: 'Kısa cümlelerle en sevdiğin rengi, hayvanı ve bugün nasıl hissettiğini anlat.',
    openingLineEn: 'Yay, it is Show and Tell time! Tell me one thing you love—a color, a toy, or an animal!',
    openingLineTr: 'Yaşasın, şimdi Anlat & Paylaş zamanı! Bana sevdiğin bir şeyi söyle: bir renk, oyuncak ya da hayvan!',
    suggestedPrompts: ['I am happy today!', 'My favorite color is blue.', 'I love playful puppies!'],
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
  { id: 'p1', text: 'Good morning, how are you today?', tr: 'Günaydın, bugün nasılsın?', level: 'Pre-A1' },
  { id: 'p2', text: 'I would like apple juice, please.', tr: 'Elma suyu istiyorum lütfen.', level: 'Pre-A1' },
  { id: 'p3', text: 'Look at the playful yellow duck!', tr: 'Oyuncu sarı ördeğe bak!', level: 'Pre-A1' },
  { id: 'p4', text: 'Hello friend, nice to meet you!', tr: 'Merhaba arkadaşım, tanıştığımıza memnun oldum!', level: 'Pre-A1' },
  { id: 'p5', text: 'My favorite color is bright blue.', tr: 'En sevdiğim renk parlak mavi.', level: 'A1' },
  { id: 'p6', text: 'Let us count one, two, three stars.', tr: 'Haydi bir, iki, üç yıldız sayalım.', level: 'Pre-A1' },
];
