import type { TeacherId } from '../types';
import type { MelodyNote } from '../lib/songPlayer';

export interface KidsSongLine {
  en: string;
  tr: string;
  word: string;
}

export interface KidsSong {
  id: string;
  titleTr: string;
  titleEn: string;
  themeTr: string;
  themeEn: string;
  narrator: TeacherId;
  bpm: number;
  bgTone: string;
  accentColor: string;
  bassNotes: string[];
  lines: KidsSongLine[];
  melody: MelodyNote[];
}

function buildLineNotes(
  phrases: Array<Array<[string, number]>>
): MelodyNote[] {
  const out: MelodyNote[] = [];
  phrases.forEach((phrase, lineIdx) => {
    phrase.forEach(([note, beats]) => {
      out.push({ note, beats, line: lineIdx });
    });
  });
  return out;
}

export const KIDS_SONGS: KidsSong[] = [
  {
    id: 'song_hello_morning',
    titleTr: 'Merhaba Güneş!',
    titleEn: 'Hello Sunny Day!',
    themeTr: 'Selamlaşma',
    themeEn: 'Greetings',
    narrator: 'ogo',
    bpm: 118,
    bgTone: '#FFF7E6',
    accentColor: '#F59724',
    bassNotes: ['C3', 'G3', 'F3', 'G3'],
    lines: [
      { en: 'Hello, hello, sunny sun!', tr: 'Merhaba, merhaba, parlak güneş!', word: 'sun' },
      { en: 'Hi my friend, let us run!', tr: 'Selam arkadaşım, haydi koşalım!', word: 'friend' },
      { en: 'Please and thank you every day!', tr: 'Her gün lütfen ve teşekkür ederim!', word: 'please' },
      { en: 'Goodbye now, hooray, hooray!', tr: 'Şimdi hoşça kal, yaşasın!', word: 'goodbye' },
    ],
    melody: buildLineNotes([
      [['C4', 1], ['E4', 1], ['G4', 1], ['E4', 1], ['A4', 1], ['G4', 1], ['E4', 2]],
      [['D4', 1], ['F4', 1], ['A4', 1], ['F4', 1], ['G4', 1], ['F4', 1], ['D4', 2]],
      [['E4', 1], ['G4', 1], ['C5', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['F4', 2]],
      [['G4', 1], ['E4', 1], ['D4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 2]],
    ]),
  },
  {
    id: 'song_rainbow_colors',
    titleTr: 'Gökkuşağı Renkleri',
    titleEn: 'Rainbow Colors Song',
    themeTr: 'Renkler',
    themeEn: 'Colors',
    narrator: 'emma',
    bpm: 120,
    bgTone: '#EAF2FD',
    accentColor: '#287CF5',
    bassNotes: ['C3', 'F3', 'G3', 'C3'],
    lines: [
      { en: 'Red and yellow, bright and sweet!', tr: 'Kırmızı ve sarı, parlak ve tatlı!', word: 'red' },
      { en: 'Blue and green beneath my feet!', tr: 'Mavi ve yeşil ayaklarımın altında!', word: 'blue' },
      { en: 'Pink and purple in the sky!', tr: 'Pembe ve mor gökyüzünde!', word: 'pink' },
      { en: 'Watch the happy colors fly!', tr: 'Mutlu renklerin uçuşunu izle!', word: 'yellow' },
    ],
    melody: buildLineNotes([
      [['C4', 0.5], ['D4', 0.5], ['E4', 1], ['G4', 1], ['E4', 1], ['A4', 1], ['G4', 1], ['C5', 2]],
      [['A4', 0.5], ['G4', 0.5], ['F4', 1], ['E4', 1], ['D4', 1], ['F4', 1], ['E4', 1], ['D4', 2]],
      [['E4', 0.5], ['G4', 0.5], ['A4', 1], ['G4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 2]],
      [['F4', 1], ['E4', 1], ['D4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['C4', 2]],
    ]),
  },
  {
    id: 'song_count_to_ten',
    titleTr: 'Birden Ona Sayalım',
    titleEn: 'Count to Ten Bounce',
    themeTr: 'Sayılar',
    themeEn: 'Numbers',
    narrator: 'alex',
    bpm: 126,
    bgTone: '#E6F9F9',
    accentColor: '#0D9488',
    bassNotes: ['C3', 'C3', 'G3', 'G3', 'F3', 'G3', 'C3'],
    lines: [
      { en: 'One, two, three, jump with me!', tr: 'Bir, iki, üç, benimle zıpla!', word: 'one' },
      { en: 'Four, five, six, clap your hands!', tr: 'Dört, beş, altı, ellerini çırp!', word: 'five' },
      { en: 'Seven, eight, nine, stand up tall!', tr: 'Yedi, sekiz, dokuz, dimdik dur!', word: 'eight' },
      { en: 'Ten big stars for one and all!', tr: 'Herkes için on büyük yıldız!', word: 'ten' },
    ],
    melody: buildLineNotes([
      [['C4', 1], ['D4', 1], ['E4', 1], ['R', 0.5], ['E4', 0.5], ['G4', 1], ['E4', 1], ['C4', 2]],
      [['F4', 1], ['G4', 1], ['A4', 1], ['R', 0.5], ['A4', 0.5], ['G4', 1], ['F4', 1], ['E4', 2]],
      [['D4', 1], ['E4', 1], ['F4', 1], ['R', 0.5], ['F4', 0.5], ['G4', 1], ['A4', 1], ['B4', 2]],
      [['C5', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['F4', 1], ['G4', 1], ['C5', 2]],
    ]),
  },
  {
    id: 'song_animal_parade',
    titleTr: 'Hayvanlar Geçidi',
    titleEn: 'Animal Parade Song',
    themeTr: 'Hayvanlar',
    themeEn: 'Animals',
    narrator: 'alex',
    bpm: 122,
    bgTone: '#F0FDF4',
    accentColor: '#16A34A',
    bassNotes: ['G3', 'D3', 'C3', 'D3'],
    lines: [
      { en: 'Little cat and happy dog!', tr: 'Küçük kedi ve mutlu köpek!', word: 'cat' },
      { en: 'Yellow duck swims in the sun!', tr: 'Sarı ördek güneşte yüzer!', word: 'duck' },
      { en: 'Tall giraffe and lion roar!', tr: 'Uzun zürafa ve aslan kükremesi!', word: 'lion' },
      { en: 'Panda smiles and jumps once more!', tr: 'Panda gülümser ve bir daha zıplar!', word: 'panda' },
    ],
    melody: buildLineNotes([
      [['G4', 1], ['A4', 0.5], ['G4', 0.5], ['E4', 1], ['G4', 1], ['B4', 1], ['A4', 1], ['G4', 2]],
      [['F4', 1], ['E4', 1], ['D4', 1], ['F4', 1], ['A4', 1], ['G4', 1], ['E4', 2]],
      [['G4', 1], ['B4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['F4', 2]],
      [['E4', 1], ['G4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['G4', 2]],
    ]),
  },
  {
    id: 'song_yummy_picnic',
    titleTr: 'Lezzetli Piknik Şarkısı',
    titleEn: 'Yummy Picnic Tune',
    themeTr: 'Yiyecek',
    themeEn: 'Food & Drinks',
    narrator: 'emma',
    bpm: 116,
    bgTone: '#FFF4E5',
    accentColor: '#F59724',
    bassNotes: ['F3', 'C3', 'Bb4', 'C3'],
    lines: [
      { en: 'Sweet red apple, crunch and smile!', tr: 'Tatlı kırmızı elma, kıtır ve gülümse!', word: 'apple' },
      { en: 'Yellow banana, share a while!', tr: 'Sarı muz, biraz paylaşalım!', word: 'banana' },
      { en: 'Warm fresh milk and yummy cheese!', tr: 'Ilık taze süt ve lezzetli peynir!', word: 'milk' },
      { en: 'Cold sweet juice, oh yes please!', tr: 'Soğuk tatlı meyve suyu, lütfen!', word: 'juice' },
    ],
    melody: buildLineNotes([
      [['F4', 1], ['A4', 1], ['C5', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['A4', 2]],
      [['G4', 1], ['E4', 1], ['C4', 1], ['E4', 1], ['G4', 1], ['F4', 1], ['E4', 2]],
      [['F4', 1], ['A4', 1], ['Bb4', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['F4', 2]],
      [['C5', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['F4', 2]],
    ]),
  },
  {
    id: 'song_move_your_body',
    titleTr: 'Vücudunu Hareket Ettir',
    titleEn: 'Move & Clap Song',
    themeTr: 'Eylemler & Vücut',
    themeEn: 'Body & Actions',
    narrator: 'ogo',
    bpm: 128,
    bgTone: '#F5F3FF',
    accentColor: '#8B5CF6',
    bassNotes: ['C3', 'G3', 'A3', 'F3'],
    lines: [
      { en: 'Touch your head and clap your hands!', tr: 'Başına dokun ve ellerini çırp!', word: 'hands' },
      { en: 'Stomp your feet and dance around!', tr: 'Ayaklarını yere vur ve dans et!', word: 'feet' },
      { en: 'Jump up high and walk down slow!', tr: 'Yükseğe zıpla ve yavaş yürü!', word: 'jump' },
      { en: 'Smile with your eyes, ready, go!', tr: 'Gözlerinle gülümse, hazır, başla!', word: 'eyes' },
    ],
    melody: buildLineNotes([
      [['C4', 0.5], ['C4', 0.5], ['E4', 1], ['G4', 1], ['G4', 1], ['A4', 1], ['G4', 1], ['E4', 2]],
      [['D4', 0.5], ['D4', 0.5], ['F4', 1], ['A4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['D4', 2]],
      [['E4', 1], ['G4', 1], ['C5', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 2]],
      [['F4', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['C4', 2]],
    ]),
  },
  {
    id: 'song_weather_watch',
    titleTr: 'Bugün Hava Nasıl?',
    titleEn: 'Look Outside the Window',
    themeTr: 'Hava Durumu',
    themeEn: 'Weather',
    narrator: 'emma',
    bpm: 112,
    bgTone: '#F0F9FF',
    accentColor: '#0EA5E9',
    bassNotes: ['C3', 'F3', 'G3', 'C3'],
    lines: [
      { en: 'Sunny days are warm and bright!', tr: 'Güneşli günler sıcak ve parlak!', word: 'sunny' },
      { en: 'Rainy drops fall soft and light!', tr: 'Yağmur damlaları usulca düşer!', word: 'rainy' },
      { en: 'Windy clouds go sailing by!', tr: 'Rüzgarlı bulutlar süzülüp geçer!', word: 'windy' },
      { en: 'Snowy cold days make me smile!', tr: 'Soğuk karlı günler beni gülümsetir!', word: 'snowy' },
    ],
    melody: buildLineNotes([
      [['E4', 1], ['G4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['G4', 2]],
      [['F4', 1], ['E4', 1], ['D4', 1], ['C4', 1], ['D4', 1], ['E4', 1], ['F4', 2]],
      [['G4', 1], ['A4', 1], ['B4', 1], ['G4', 1], ['C5', 1], ['B4', 1], ['A4', 2]],
      [['G4', 1], ['E4', 1], ['F4', 1], ['D4', 1], ['E4', 1], ['D4', 1], ['C4', 2]],
    ]),
  },
  {
    id: 'song_wheels_go_fast',
    titleTr: 'Haydi Yola Çıkalım!',
    titleEn: 'Zoom, Sail & Fly!',
    themeTr: 'Taşıtlar',
    themeEn: 'Vehicles',
    narrator: 'alex',
    bpm: 130,
    bgTone: '#EAF2FD',
    accentColor: '#287CF5',
    bassNotes: ['G3', 'C3', 'D3', 'G3'],
    lines: [
      { en: 'The red car goes zoom, zoom, zoom!', tr: 'Kırmızı araba vın vın gider!', word: 'car' },
      { en: 'The yellow bus stops in town!', tr: 'Sarı otobüs şehirde durur!', word: 'bus' },
      { en: 'The long train rolls chug and hum!', tr: 'Uzun tren çuf çuf ilerler!', word: 'train' },
      { en: 'The white plane flies up so high!', tr: 'Beyaz uçak çok yükseğe uçar!', word: 'plane' },
    ],
    melody: buildLineNotes([
      [['G4', 1], ['G4', 0.5], ['A4', 0.5], ['B4', 1], ['G4', 1], ['D5', 1], ['B4', 1], ['G4', 2]],
      [['A4', 1], ['G4', 1], ['F4', 1], ['D4', 1], ['G4', 1], ['F4', 1], ['E4', 2]],
      [['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['A4', 1], ['B4', 1], ['C5', 2]],
      [['D5', 1], ['B4', 1], ['G4', 1], ['A4', 1], ['F4', 1], ['E4', 1], ['G4', 2]],
    ]),
  },
  {
    id: 'song_shapes_around',
    titleTr: 'Şekiller Her Yerde',
    titleEn: 'Shapes All Around',
    themeTr: 'Şekiller',
    themeEn: 'Shapes',
    narrator: 'ogo',
    bpm: 118,
    bgTone: '#FDF2F8',
    accentColor: '#EC4899',
    bassNotes: ['C3', 'A3', 'F3', 'G3'],
    lines: [
      { en: 'Circle round just like the sun!', tr: 'Daire yuvarlak, tıpkı güneş gibi!', word: 'circle' },
      { en: 'Square has four sides, everyone!', tr: 'Karenin dört kenarı vardır!', word: 'square' },
      { en: 'Triangle goes one, two, three!', tr: 'Üçgen bir, iki, üç diye sayar!', word: 'triangle' },
      { en: 'Heart and star shine bright for me!', tr: 'Kalp ve yıldız benim için parlar!', word: 'star' },
    ],
    melody: buildLineNotes([
      [['C4', 1], ['E4', 1], ['G4', 1], ['A4', 1], ['G4', 1], ['E4', 1], ['C4', 2]],
      [['A4', 1], ['G4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['G4', 1], ['A4', 2]],
      [['F4', 1], ['A4', 1], ['C5', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 2]],
      [['D4', 1], ['F4', 1], ['E4', 1], ['G4', 1], ['D4', 1], ['E4', 1], ['C4', 2]],
    ]),
  },
  {
    id: 'song_happy_feelings',
    titleTr: 'Duygularım Şarkısı',
    titleEn: 'My Feelings Melody',
    themeTr: 'Duygular',
    themeEn: 'Emotions',
    narrator: 'emma',
    bpm: 110,
    bgTone: '#E6F9F9',
    accentColor: '#19C6C5',
    bassNotes: ['F3', 'G3', 'E3', 'A3'],
    lines: [
      { en: 'When I am happy, I smile bright!', tr: 'Mutlu olunca parlak gülümserim!', word: 'happy' },
      { en: 'When I feel sad, a hug feels right!', tr: 'Üzgün olunca sarılmak iyi gelir!', word: 'sad' },
      { en: 'Surprised! Oh wow, look at that star!', tr: 'Şaşırdım! Vay, şu yıldıza bak!', word: 'surprised' },
      { en: 'Now I am sleepy, goodnight, sleep tight!', tr: 'Şimdi uykuluyum, iyi geceler!', word: 'sleepy' },
    ],
    melody: buildLineNotes([
      [['F4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['G4', 1], ['A4', 2]],
      [['G4', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 2]],
      [['E4', 1], ['G4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 1], ['F4', 2]],
      [['A4', 1], ['G4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['E4', 1], ['C4', 2]],
    ]),
  },
  {
    id: 'song_days_of_week',
    titleTr: 'Haftanın Yedi Günü',
    titleEn: 'Seven Happy Days',
    themeTr: 'Haftanın Günleri',
    themeEn: 'Days of the Week',
    narrator: 'ogo',
    bpm: 122,
    bgTone: '#FFF7E6',
    accentColor: '#F59724',
    bassNotes: ['C3', 'G3', 'F3', 'G3'],
    lines: [
      { en: 'Monday, Tuesday, off to school!', tr: 'Pazartesi, Salı, okula gideriz!', word: 'monday' },
      { en: 'Wednesday, Thursday, learning is cool!', tr: 'Çarşamba, Perşembe, öğrenmek harika!', word: 'wednesday' },
      { en: 'Friday comes with games and cheer!', tr: 'Cuma oyun ve neşeyle gelir!', word: 'friday' },
      { en: 'Saturday and Sunday, family near!', tr: 'Cumartesi ve Pazar, ailemiz yanında!', word: 'sunday' },
    ],
    melody: buildLineNotes([
      [['C4', 1], ['E4', 1], ['G4', 1], ['E4', 1], ['F4', 1], ['A4', 1], ['G4', 2]],
      [['E4', 1], ['D4', 1], ['C4', 1], ['E4', 1], ['G4', 1], ['F4', 1], ['D4', 2]],
      [['G4', 1], ['A4', 1], ['B4', 1], ['C5', 1], ['B4', 1], ['A4', 1], ['G4', 2]],
      [['F4', 1], ['E4', 1], ['D4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['C4', 2]],
    ]),
  },
  {
    id: 'song_goodnight_moon',
    titleTr: 'İyi Geceler Ay Dede',
    titleEn: 'Goodnight Little Moon',
    themeTr: 'Uyku Zamanı',
    themeEn: 'Bedtime',
    narrator: 'emma',
    bpm: 88,
    bgTone: '#F5F3FF',
    accentColor: '#6366F1',
    bassNotes: ['C3', 'F3', 'G3', 'C3'],
    lines: [
      { en: 'Goodnight moon and little star.', tr: 'İyi geceler ay ve küçük yıldız.', word: 'moon' },
      { en: 'Quiet house near and far.', tr: 'Sessiz ev yakında ve uzakta.', word: 'house' },
      { en: 'Hug my teddy in my bed.', tr: 'Yatağımda oyuncak ayıma sarılırım.', word: 'teddy' },
      { en: 'Sweet dreams rest upon my head.', tr: 'Tatlı rüyalar başımda dinlenir.', word: 'bed' },
    ],
    melody: buildLineNotes([
      [['E4', 1], ['G4', 1], ['C5', 2], ['B4', 1], ['A4', 1], ['G4', 2]],
      [['F4', 1], ['A4', 1], ['G4', 2], ['E4', 1], ['F4', 1], ['D4', 2]],
      [['C4', 1], ['E4', 1], ['G4', 2], ['A4', 1], ['G4', 1], ['F4', 2]],
      [['E4', 1], ['D4', 1], ['F4', 1], ['E4', 1], ['D4', 1], ['G4', 1], ['C4', 2]],
    ]),
  },
];
