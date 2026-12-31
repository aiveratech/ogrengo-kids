import type { TeacherId } from '../types';

export interface MiniStoryScene {
  id: string;
  words: string[];
  textEn: string;
  textTr: string;
  bgTone: string;
}

export interface MiniStory {
  id: string;
  titleEn: string;
  titleTr: string;
  unitIds: string[];
  afterUnitNumber: number;
  narrator: TeacherId;
  xpReward: number;
  scenes: MiniStoryScene[];
  chantTitleEn: string;
  chantTitleTr: string;
  chantLines: Array<{ en: string; tr: string }>;
}

export const MINI_STORIES: MiniStory[] = [
  {
    id: 'story_rainbow_garden',
    titleEn: 'The Rainbow Garden',
    titleTr: 'Gökkuşağı Bahçesi',
    unitIds: [
      'u_kids_pre-a1-colors-micro-sessions-v1',
      'u_kids_pre-a1-numbers-micro-sessions-v1',
      'u_kids_pre-a1-nature-micro-sessions-v1',
      'u_kids_pre-a1-shapes-micro-sessions-v1',
    ],
    afterUnitNumber: 4,
    narrator: 'emma',
    xpReward: 25,
    scenes: [
      {
        id: 'rg-1',
        words: ['sun', 'flower', 'red'],
        textEn: 'The sun wakes up. Ogo sees a red flower.',
        textTr: 'Güneş uyanır. Ogo kırmızı bir çiçek görür.',
        bgTone: '#FEF9C3',
      },
      {
        id: 'rg-2',
        words: ['one', 'two', 'blue'],
        textEn: 'Count the leaves: one, two! Look at the blue sky.',
        textTr: 'Yaprakları say: bir, iki! Mavi gökyüzüne bak.',
        bgTone: '#DBEAFE',
      },
      {
        id: 'rg-3',
        words: ['tree', 'green', 'yellow'],
        textEn: 'A green tree stands tall with yellow light.',
        textTr: 'Sarı ışığın altında yeşil bir ağaç yükselir.',
        bgTone: '#DCFCE7',
      },
      {
        id: 'rg-4',
        words: ['star', 'moon', 'happy'],
        textEn: 'At night, a bright star smiles in the sky!',
        textTr: 'Gece olunca parlak bir yıldız gökyüzünde gülümser!',
        bgTone: '#E0E7FF',
      },
    ],
    chantTitleEn: 'Color & Count Chant',
    chantTitleTr: 'Renk ve Sayı Şarkısı',
    chantLines: [
      { en: 'Red, red, red — flower by my bed!', tr: 'Kırmızı, kırmızı, kırmızı — yatağımın yanında çiçek!' },
      { en: 'Blue, blue, blue — sky is bright for you!', tr: 'Mavi, mavi, mavi — gökyüzü senin için parlak!' },
      { en: 'One, two, three — look at the green tree!', tr: 'Bir, iki, üç — yeşil ağaca bak!' },
      { en: 'Clap, clap, clap — happy little bee!', tr: 'Alkış, alkış, alkış — mutlu küçük arı!' },
    ],
  },
  {
    id: 'story_animal_park',
    titleEn: 'Sunny Day at the Animal Park',
    titleTr: 'Hayvan Parkında Güneşli Gün',
    unitIds: [
      'u_kids_pre-a1-animals-micro-sessions-v1',
      'u_kids_pre-a1-emotions-micro-sessions-v1',
      'u_kids_pre-a1-actions-micro-sessions-v1',
    ],
    afterUnitNumber: 6,
    narrator: 'alex',
    xpReward: 25,
    scenes: [
      {
        id: 'ap-1',
        words: ['cat', 'dog', 'happy'],
        textEn: 'Alex visits the park. A cat and a dog are happy.',
        textTr: 'Alex parkı gezer. Kedi ve köpek çok mutludur.',
        bgTone: '#E0F2FE',
      },
      {
        id: 'ap-2',
        words: ['duck', 'bird', 'run'],
        textEn: 'The little duck walks, and the bird flies while kids run.',
        textTr: 'Küçük ördek yürür, kuş uçar ve çocuklar koşar.',
        bgTone: '#ECFDF5',
      },
      {
        id: 'ap-3',
        words: ['horse', 'jump', 'rabbit'],
        textEn: 'Look! The playful horse and the rabbit can jump high!',
        textTr: 'Bak! Oyuncu at ve tavşan yükseğe zıplayabilir!',
        bgTone: '#DCFCE7',
      },
      {
        id: 'ap-4',
        words: ['elephant', 'monkey', 'clap'],
        textEn: 'The big elephant waves. We clap for the playful monkey!',
        textTr: 'Büyük fil el sallar. Oyuncu maymunu alkışlarız!',
        bgTone: '#FEF3C7',
      },
    ],
    chantTitleEn: 'Jump & Clap Animal Song',
    chantTitleTr: 'Zıpla ve Alkışla Hayvan Şarkısı',
    chantLines: [
      { en: 'Run like a dog, run, run, run!', tr: 'Köpek gibi koş, koş, koş, koş!' },
      { en: 'Jump like a rabbit in the warm sun!', tr: 'Sıcak güneşte tavşan gibi zıpla!' },
      { en: 'Swim like a duck, splash, splash, splash!', tr: 'Ördek gibi yüz, şıp, şıp, şıp!' },
      { en: 'Clap for the monkey — fast, fast, fast!', tr: 'Maymun için alkışla — hızlı, hızlı, hızlı!' },
    ],
  },
  {
    id: 'story_breakfast_picnic',
    titleEn: 'Breakfast Picnic',
    titleTr: 'Kahvaltı Pikniği',
    unitIds: [
      'u_kids_pre-a1-food-drinks-micro-sessions-v1',
      'u_kids_pre-a1-drinks-micro-sessions-v1',
      'u_kids_pre-a1-greetings-micro-sessions-v1',
    ],
    afterUnitNumber: 9,
    narrator: 'emma',
    xpReward: 25,
    scenes: [
      {
        id: 'bp-1',
        words: ['hello', 'apple', 'banana'],
        textEn: 'Hello! Today we have a sweet apple and a yellow banana.',
        textTr: 'Merhaba! Bugün tatlı bir elma ve sarı bir muzumuz var.',
        bgTone: '#FFF7ED',
      },
      {
        id: 'bp-2',
        words: ['bread', 'cheese', 'milk'],
        textEn: 'Emma shares warm bread, cheese, and fresh milk.',
        textTr: 'Emma taze ekmek, peynir ve süt paylaşır.',
        bgTone: '#FEF3C7',
      },
      {
        id: 'bp-3',
        words: ['water', 'juice', 'please'],
        textEn: 'Water or orange juice? Yes, please!',
        textTr: 'Su mu portakal suyu mu? Evet, lütfen!',
        bgTone: '#E0F2FE',
      },
      {
        id: 'bp-4',
        words: ['thank you', 'goodbye'],
        textEn: 'Thank you for the yummy picnic! Goodbye, sunny park!',
        textTr: 'Lezzetli piknik için teşekkürler! Hoşça kal güneşli park!',
        bgTone: '#DCFCE7',
      },
    ],
    chantTitleEn: 'Please & Thank You Chant',
    chantTitleTr: 'Lütfen ve Teşekkürler Şarkısı',
    chantLines: [
      { en: 'Apple, banana — yum, yum, yum!', tr: 'Elma, muz — nefis, nefis, nefis!' },
      { en: 'Milk and water — come, come, come!', tr: 'Süt ve su — gel, gel, gel!' },
      { en: 'Say "Please!" when you want a bite.', tr: 'Bir lokma istediğinde "Please!" de.' },
      { en: 'Say "Thank you!" to be polite!', tr: 'Kibar olmak için "Thank you!" de!' },
    ],
  },
  {
    id: 'story_dress_for_weather',
    titleEn: 'Hot or Cold? Let’s Get Dressed!',
    titleTr: 'Sıcak mı Soğuk mu? Giyinelim!',
    unitIds: [
      'u_kids_pre-a1-clothes-micro-sessions-v1',
      'u_kids_pre-a1-weather-micro-sessions-v1',
      'u_kids_pre-a1-body-parts-micro-sessions-v1',
    ],
    afterUnitNumber: 15,
    narrator: 'ogo',
    xpReward: 25,
    scenes: [
      {
        id: 'dw-1',
        words: ['sunny', 'hot', 'hat'],
        textEn: 'It is sunny and hot! Ogo wears a cool hat.',
        textTr: 'Hava güneşli ve sıcak! Ogo serin bir şapka takar.',
        bgTone: '#FEF9C3',
      },
      {
        id: 'dw-2',
        words: ['shirt', 'shoes'],
        textEn: 'Put on your clean shirt and favorite shoes.',
        textTr: 'Temiz tişörtünü ve en sevdiğin ayakkabılarını giy.',
        bgTone: '#DBEAFE',
      },
      {
        id: 'dw-3',
        words: ['rainy', 'cloudy', 'jacket'],
        textEn: 'Uh-oh! It is cloudy and rainy. Grab a jacket!',
        textTr: 'Aaa! Hava bulutlu ve yağmurlu. Hemen bir ceket al!',
        bgTone: '#E0F2FE',
      },
      {
        id: 'dw-4',
        words: ['snowy', 'cold', 'hands'],
        textEn: 'When it is snowy and cold, warm up both little hands!',
        textTr: 'Karlı ve soğuk olduğunda küçük ellerini ısıt!',
        bgTone: '#F1F5F9',
      },
    ],
    chantTitleEn: 'Weather Dress-Up Song',
    chantTitleTr: 'Hava Durumu Giyinme Şarkısı',
    chantLines: [
      { en: 'Sunny and hot — wear your hat!', tr: 'Güneşli ve sıcak — şapkanı tak!' },
      { en: 'Rainy and wet — stop and chat!', tr: 'Yağmurlu ve ıslak — dur ve konuş!' },
      { en: 'Snowy and cold — button your coat!', tr: 'Karlı ve soğuk — montunu ilikle!' },
      { en: 'Warm little toes, ready to go!', tr: 'Sıcacık ayaklar, gitmeye hazırız!' },
    ],
  },
  {
    id: 'story_around_town',
    titleEn: 'Trip Around Town',
    titleTr: 'Şehirde Küçük Gezi',
    unitIds: [
      'u_kids_pre-a1-vehicles-micro-sessions-v1',
      'u_kids_pre-a1-places-micro-sessions-v1',
      'u_kids_pre-a1-basic-opposites-micro-sessions-v1',
      'u_kids_pre-a1-school-micro-sessions-v1',
    ],
    afterUnitNumber: 19,
    narrator: 'alex',
    xpReward: 25,
    scenes: [
      {
        id: 'at-1',
        words: ['car', 'bus', 'fast'],
        textEn: 'We see a red car and a big yellow bus. So fast!',
        textTr: 'Kırmızı bir araba ve büyük sarı bir otobüs görüyoruz. Çok hızlı!',
        bgTone: '#DBEAFE',
      },
      {
        id: 'at-2',
        words: ['train', 'shop', 'big'],
        textEn: 'The long train stops right near the big toy shop.',
        textTr: 'Uzun tren büyük oyuncak dükkânının yanında durur.',
        bgTone: '#FEF3C7',
      },
      {
        id: 'at-3',
        words: ['park', 'school', 'small'],
        textEn: 'Next to the park is our school and a small library.',
        textTr: 'Parkın yanında okulumuz ve küçük bir kütüphane var.',
        bgTone: '#DCFCE7',
      },
      {
        id: 'at-4',
        words: ['house', 'slow', 'sleep'],
        textEn: 'Home sweet house! Time to slow down and sleep.',
        textTr: 'Evim güzel evim! Yavaşlama ve uyuma zamanı.',
        bgTone: '#E0E7FF',
      },
    ],
    chantTitleEn: 'Wheels & Places Chant',
    chantTitleTr: 'Taşıtlar ve Yerler Şarkısı',
    chantLines: [
      { en: 'Beep beep car, zoom zoom train!', tr: 'Bip bip araba, çuf çuf tren!' },
      { en: 'Fast to the park, slow in the rain!', tr: 'Parka hızlı, yağmurda yavaş!' },
      { en: 'Big toy shop, small blue bike!', tr: 'Büyük oyuncakçı, küçük mavi bisiklet!' },
      { en: 'Back to my house — that is what I like!', tr: 'Evime dönüş — işte en sevdiğim!' },
    ],
  },
  {
    id: 'story_cozy_room_positions',
    titleEn: 'Where Is My Teddy?',
    titleTr: 'Ayıcığım Nerede?',
    unitIds: [
      'u_kids_pre-a1-toys-micro-sessions-v1',
      'u_kids_pre-a1-home-micro-sessions-v1',
      'u_kids_pre-a1-positions-micro-sessions-v1',
      'u_kids_pre-a1-everyday-objects-micro-sessions-v1',
    ],
    afterUnitNumber: 24,
    narrator: 'ogo',
    xpReward: 25,
    scenes: [
      {
        id: 'cr-1',
        words: ['ball', 'in', 'bag'],
        textEn: 'Ogo looks for Teddy. No, the red ball is in the bag!',
        textTr: 'Ogo ayıcığı arar. Hayır, kırmızı top çantanın içinde!',
        bgTone: '#FEF9C3',
      },
      {
        id: 'cr-2',
        words: ['book', 'on', 'table'],
        textEn: 'My storybook is on the table, not under it.',
        textTr: 'Hikâye kitabım masanın üstünde, altında değil.',
        bgTone: '#DBEAFE',
      },
      {
        id: 'cr-3',
        words: ['under', 'bed', 'chair'],
        textEn: 'Let us look under the bed and near the chair!',
        textTr: 'Yatağın altına ve sandalyenin yakınına bakalım!',
        bgTone: '#ECFDF5',
      },
      {
        id: 'cr-4',
        words: ['teddy bear', 'behind', 'next to'],
        textEn: 'Hoo-ray! Teddy is behind the pillow, right next to the kite!',
        textTr: 'Huu-huu! Ayıcık yastığın arkasında, uçurtmanın tam yanında!',
        bgTone: '#FFE4E6',
      },
    ],
    chantTitleEn: 'In, On, Under Chant',
    chantTitleTr: 'İçinde, Üstünde, Altında Şarkısı',
    chantLines: [
      { en: 'In the bag — peek-a-boo!', tr: 'Çantanın içinde — cee!' },
      { en: 'On the bed — shiny blue!', tr: 'Yatağın üstünde — parlak mavi!' },
      { en: 'Under the table, near the door!', tr: 'Masanın altında, kapının yakınında!' },
      { en: 'Next to the chair, behind the floor mat!', tr: 'Sandalyenin yanında, paspasın arkasında!' },
    ],
  },
  {
    id: 'story_about_me_party',
    titleEn: 'My Happy Week & All About Me',
    titleTr: 'Mutlu Haftam ve Kendimi Tanıtıyorum',
    unitIds: [
      'u_kids_pre-a1-days-of-week-micro-sessions-v1',
      'u_kids_pre-a1-about-me-micro-sessions-v1',
      'u_kids_pre-a1-family-micro-sessions-v1',
      'u_kids_pre-a1-basic-instructions-micro-sessions-v1',
    ],
    afterUnitNumber: 26,
    narrator: 'emma',
    xpReward: 30,
    scenes: [
      {
        id: 'am-1',
        words: ['monday', 'school', 'i am'],
        textEn: 'On Monday I go to school. I am ready to smile!',
        textTr: 'Pazartesi okula giderim. Gülümsemeye hazırım!',
        bgTone: '#DBEAFE',
      },
      {
        id: 'am-2',
        words: ['my name is', 'i like', 'apple'],
        textEn: 'Hello! My name is Ogo. I like crisp red apples.',
        textTr: 'Merhaba! Benim adım Ogo. Kıtır kırmızı elmaları severim.',
        bgTone: '#FFF7ED',
      },
      {
        id: 'am-3',
        words: ['friday', 'i have', 'i can'],
        textEn: 'On Friday I have a big ball. I can jump and sing!',
        textTr: 'Cuma günü büyük bir topum var. Zıplayabilir ve şarkı söyleyebilirim!',
        bgTone: '#DCFCE7',
      },
      {
        id: 'am-4',
        words: ['saturday', 'sunday', 'how old are you'],
        textEn: 'On Saturday and Sunday I play with family. How old are you?',
        textTr: 'Cumartesi ve Pazar ailemle oynarım. Sen kaç yaşındasın?',
        bgTone: '#FFE4E6',
      },
    ],
    chantTitleEn: 'Days of the Week Cheer',
    chantTitleTr: 'Haftanın Günleri Şarkısı',
    chantLines: [
      { en: 'Monday, Tuesday, Wednesday — hooray!', tr: 'Pazartesi, Salı, Çarşamba — yaşasın!' },
      { en: 'Thursday, Friday — let us play!', tr: 'Perşembe, Cuma — haydi oynayalım!' },
      { en: 'Saturday, Sunday — rest and cheer!', tr: 'Cumartesi, Pazar — dinlen ve neşelen!' },
      { en: 'I am happy every day of the year!', tr: 'Yılın her günü çok mutluyum!' },
    ],
  },
];

export function findMiniStoriesForUnit(unitId: string): MiniStory[] {
  return MINI_STORIES.filter((s) => s.unitIds.includes(unitId));
}
