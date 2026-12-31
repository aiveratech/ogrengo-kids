export interface PreA1WordMeta {
  tr: string;
  phonetic?: string;
  category?: string;
}

export const ANIMAL_ASSET_MAP: Record<string, string> = {
  cat: '/assets/animals/cat.webp',
  dog: '/assets/animals/dog.webp',
  bird: '/assets/animals/bird.webp',
  fish: '/assets/animals/fish.webp',
  rabbit: '/assets/animals/rabbit.webp',
  turtle: '/assets/animals/turtle.webp',
  lion: '/assets/animals/lion.webp',
  elephant: '/assets/animals/elephant.webp',
  giraffe: '/assets/animals/giraffe.webp',
  monkey: '/assets/animals/monkey.webp',
  tiger: '/assets/animals/tiger.webp',
  wolf: '/assets/animals/wolf.webp',
  bear: '/assets/animals/bear.webp',
  panda: '/assets/animals/panda.webp',
  fox: '/assets/animals/fox.webp',
  cow: '/assets/animals/cow.webp',
  'polar bear': '/assets/animals/polar-bear.webp',
  koala: '/assets/animals/koala.webp',
  hamster: '/assets/animals/hamster.webp',
  mouse: '/assets/animals/mouse.webp',
  pig: '/assets/animals/pig.webp',
  horse: '/assets/animals/horse.webp',
  sheep: '/assets/animals/sheep.webp',
  duck: '/assets/animals/duck.webp',
};

export const PRE_A1_COLOR_SWATCHES: Record<
  string,
  { labelEn: string; fill: string; border: string; labelTr: string }
> = {
  red: { labelEn: 'RED', fill: '#EF4444', border: '#B91C1C', labelTr: 'Kırmızı' },
  blue: { labelEn: 'BLUE', fill: '#2563EB', border: '#1D4ED8', labelTr: 'Mavi' },
  yellow: { labelEn: 'YELLOW', fill: '#FACC15', border: '#CA8A04', labelTr: 'Sarı' },
  green: { labelEn: 'GREEN', fill: '#22C55E', border: '#15803D', labelTr: 'Yeşil' },
  orange: { labelEn: 'ORANGE', fill: '#F97316', border: '#C2410C', labelTr: 'Turuncu' },
  purple: { labelEn: 'PURPLE', fill: '#A855F7', border: '#7E22CE', labelTr: 'Mor' },
  pink: { labelEn: 'PINK', fill: '#EC4899', border: '#BE185D', labelTr: 'Pembe' },
  black: { labelEn: 'BLACK', fill: '#171717', border: '#000000', labelTr: 'Siyah' },
  white: { labelEn: 'WHITE', fill: '#FFFFFF', border: '#94A3B8', labelTr: 'Beyaz' },
};

export const PRE_A1_WORD_LEXICON: Record<string, PreA1WordMeta> = {
  // Colors
  red: { tr: 'Kırmızı', phonetic: '/red/' },
  blue: { tr: 'Mavi', phonetic: '/bluː/' },
  yellow: { tr: 'Sarı', phonetic: '/ˈjeloʊ/' },
  green: { tr: 'Yeşil', phonetic: '/ɡriːn/' },
  purple: { tr: 'Mor', phonetic: '/ˈpɜːrpəl/' },
  pink: { tr: 'Pembe', phonetic: '/pɪŋk/' },
  black: { tr: 'Siyah', phonetic: '/blæk/' },
  white: { tr: 'Beyaz', phonetic: '/waɪt/' },

  // Food & Drinks
  apple: { tr: 'Elma', phonetic: '/ˈæpəl/' },
  banana: { tr: 'Muz', phonetic: '/bəˈnænə/' },
  orange: { tr: 'Portakal', phonetic: '/ˈɔːrɪndʒ/' },
  egg: { tr: 'Yumurta', phonetic: '/eɡ/' },
  bread: { tr: 'Ekmek', phonetic: '/bred/' },
  milk: { tr: 'Süt', phonetic: '/mɪlk/' },
  water: { tr: 'Su', phonetic: '/ˈwɔːtər/' },
  cheese: { tr: 'Peynir', phonetic: '/tʃiːz/' },
  juice: { tr: 'Meyve suyu', phonetic: '/dʒuːs/' },
  tea: { tr: 'Çay', phonetic: '/tiː/' },
  lemonade: { tr: 'Limonata', phonetic: '/ˌleməˈneɪd/' },
  smoothie: { tr: 'Meyveli içecek', phonetic: '/ˈsmuːði/' },

  // Animals
  cat: { tr: 'Kedi', phonetic: '/kæt/' },
  dog: { tr: 'Köpek', phonetic: '/dɔːɡ/' },
  bird: { tr: 'Kuş', phonetic: '/bɜːrd/' },
  fish: { tr: 'Balık', phonetic: '/fɪʃ/' },
  rabbit: { tr: 'Tavşan', phonetic: '/ˈræbɪt/' },
  turtle: { tr: 'Kaplumbağa', phonetic: '/ˈtɜːrtəl/' },
  cow: { tr: 'İnek', phonetic: '/kaʊ/' },
  horse: { tr: 'At', phonetic: '/hɔːrs/' },
  sheep: { tr: 'Koyun', phonetic: '/ʃiːp/' },
  duck: { tr: 'Ördek', phonetic: '/dʌk/' },
  lion: { tr: 'Aslan', phonetic: '/ˈlaɪən/' },
  elephant: { tr: 'Fil', phonetic: '/ˈelɪfənt/' },
  giraffe: { tr: 'Zürafa', phonetic: '/dʒəˈræf/' },
  monkey: { tr: 'Maymun', phonetic: '/ˈmʌŋki/' },
  tiger: { tr: 'Kaplan', phonetic: '/ˈtaɪɡər/' },
  wolf: { tr: 'Kurt', phonetic: '/wʊlf/' },
  bear: { tr: 'Ayı', phonetic: '/ber/' },
  'polar bear': { tr: 'Kutup ayısı', phonetic: '/ˈpoʊlər ber/' },
  koala: { tr: 'Koala', phonetic: '/koʊˈɑːlə/' },
  panda: { tr: 'Panda', phonetic: '/ˈpændə/' },
  hamster: { tr: 'Hamster', phonetic: '/ˈhæmstər/' },
  mouse: { tr: 'Fare', phonetic: '/maʊs/' },
  fox: { tr: 'Tilki', phonetic: '/fɑːks/' },
  pig: { tr: 'Domuz', phonetic: '/pɪɡ/' },

  // Family
  mother: { tr: 'Anne', phonetic: '/ˈmʌðər/' },
  father: { tr: 'Baba', phonetic: '/ˈfɑːðər/' },
  sister: { tr: 'Kız kardeş', phonetic: '/ˈsɪstər/' },
  brother: { tr: 'Erkek kardeş', phonetic: '/ˈbrʌðər/' },
  baby: { tr: 'Bebek', phonetic: '/ˈbeɪbi/' },
  grandma: { tr: 'Büyükanne', phonetic: '/ˈɡrænmɑː/' },
  grandpa: { tr: 'Büyükbaba', phonetic: '/ˈɡrænpɑː/' },
  grandmother: { tr: 'Büyükanne', phonetic: '/ˈɡrænmʌðər/' },
  grandfather: { tr: 'Büyükbaba', phonetic: '/ˈɡrænfɑːðər/' },
  friend: { tr: 'Arkadaş', phonetic: '/frend/' },
  family: { tr: 'Aile', phonetic: '/ˈfæməli/' },

  // Shapes
  circle: { tr: 'Daire', phonetic: '/ˈsɜːrkəl/' },
  square: { tr: 'Kare', phonetic: '/skwer/' },
  triangle: { tr: 'Üçgen', phonetic: '/ˈtraɪæŋɡəl/' },
  star: { tr: 'Yıldız', phonetic: '/stɑːr/' },
  heart: { tr: 'Kalp', phonetic: '/hɑːrt/' },
  rectangle: { tr: 'Dikdörtgen', phonetic: '/ˈrektæŋɡəl/' },
  oval: { tr: 'Oval', phonetic: '/ˈoʊvəl/' },
  diamond: { tr: 'Eşkenar dörtgen', phonetic: '/ˈdaɪəmənd/' },
  hexagon: { tr: 'Altıgen', phonetic: '/ˈheksəɡɑːn/' },

  // Numbers
  one: { tr: 'Bir', phonetic: '/wʌn/' },
  two: { tr: 'İki', phonetic: '/tuː/' },
  three: { tr: 'Üç', phonetic: '/θriː/' },
  four: { tr: 'Dört', phonetic: '/fɔːr/' },
  five: { tr: 'Beş', phonetic: '/faɪv/' },
  six: { tr: 'Altı', phonetic: '/sɪks/' },
  seven: { tr: 'Yedi', phonetic: '/ˈsevən/' },
  eight: { tr: 'Sekiz', phonetic: '/eɪt/' },
  nine: { tr: 'Dokuz', phonetic: '/naɪn/' },
  ten: { tr: 'On', phonetic: '/ten/' },

  // Clothes
  shirt: { tr: 'Tişört', phonetic: '/ʃɜːrt/' },
  shoes: { tr: 'Ayakkabı', phonetic: '/ʃuːz/' },
  hat: { tr: 'Şapka', phonetic: '/hæt/' },
  dress: { tr: 'Elbise', phonetic: '/dres/' },
  socks: { tr: 'Çorap', phonetic: '/sɑːks/' },
  trousers: { tr: 'Pantolon', phonetic: '/ˈtraʊzərz/' },
  coat: { tr: 'Kaban', phonetic: '/koʊt/' },
  jacket: { tr: 'Ceket', phonetic: '/ˈdʒækɪt/' },
  skirt: { tr: 'Etek', phonetic: '/skɜːrt/' },

  // Toys & Vehicles
  ball: { tr: 'Top', phonetic: '/bɔːl/' },
  doll: { tr: 'Oyuncak bebek', phonetic: '/dɑːl/' },
  car: { tr: 'Araba', phonetic: '/kɑːr/' },
  train: { tr: 'Tren', phonetic: '/treɪn/' },
  teddy: { tr: 'Oyuncak ayı', phonetic: '/ˈtedi/' },
  'teddy bear': { tr: 'Oyuncak ayı', phonetic: '/ˈtedi ber/' },
  blocks: { tr: 'Bloklar', phonetic: '/blɑːks/' },
  kite: { tr: 'Uçurtma', phonetic: '/kaɪt/' },
  puzzle: { tr: 'Yapboz', phonetic: '/ˈpʌzəl/' },
  robot: { tr: 'Robot', phonetic: '/ˈroʊbɑːt/' },
  bus: { tr: 'Otobüs', phonetic: '/bʌs/' },
  bike: { tr: 'Bisiklet', phonetic: '/baɪk/' },
  plane: { tr: 'Uçak', phonetic: '/pleɪn/' },
  boat: { tr: 'Tekne', phonetic: '/boʊt/' },

  // Body parts
  head: { tr: 'Baş', phonetic: '/hed/' },
  eyes: { tr: 'Gözler', phonetic: '/aɪz/' },
  ears: { tr: 'Kulaklar', phonetic: '/ɪrz/' },
  nose: { tr: 'Burun', phonetic: '/noʊz/' },
  mouth: { tr: 'Ağız', phonetic: '/maʊθ/' },
  hands: { tr: 'Eller', phonetic: '/hændz/' },
  arms: { tr: 'Kollar', phonetic: '/ɑːrmz/' },
  legs: { tr: 'Bacaklar', phonetic: '/leɡz/' },
  feet: { tr: 'Ayaklar', phonetic: '/fiːt/' },

  // Actions
  run: { tr: 'Koşmak', phonetic: '/rʌn/' },
  walk: { tr: 'Yürümek', phonetic: '/wɔːk/' },
  jump: { tr: 'Zıplamak', phonetic: '/dʒʌmp/' },
  sleep: { tr: 'Uyumak', phonetic: '/sliːp/' },
  eat: { tr: 'Yemek yemek', phonetic: '/iːt/' },
  read: { tr: 'Okumak', phonetic: '/riːd/' },
  sit: { tr: 'Oturmak', phonetic: '/sɪt/' },
  stand: { tr: 'Ayakta durmak', phonetic: '/stænd/' },
  clap: { tr: 'Alkışlamak', phonetic: '/klæp/' },

  // School
  book: { tr: 'Kitap', phonetic: '/bʊk/' },
  pen: { tr: 'Tükenmez kalem', phonetic: '/pen/' },
  pencil: { tr: 'Kurşun kalem', phonetic: '/ˈpensəl/' },
  bag: { tr: 'Çanta', phonetic: '/bæɡ/' },
  desk: { tr: 'Sıra', phonetic: '/desk/' },
  teacher: { tr: 'Öğretmen', phonetic: '/ˈtiːtʃər/' },

  // Home
  house: { tr: 'Ev', phonetic: '/haʊs/' },
  door: { tr: 'Kapı', phonetic: '/dɔːr/' },
  window: { tr: 'Pencere', phonetic: '/ˈwɪndoʊ/' },
  bed: { tr: 'Yatak', phonetic: '/bed/' },
  table: { tr: 'Masa', phonetic: '/ˈteɪbəl/' },
  chair: { tr: 'Sandalye', phonetic: '/tʃer/' },

  // Nature
  sun: { tr: 'Güneş', phonetic: '/sʌn/' },
  moon: { tr: 'Ay', phonetic: '/muːn/' },
  tree: { tr: 'Ağaç', phonetic: '/triː/' },
  flower: { tr: 'Çiçek', phonetic: '/ˈflaʊər/' },
  river: { tr: 'Nehir', phonetic: '/ˈrɪvər/' },
  cloud: { tr: 'Bulut', phonetic: '/klaʊd/' },

  // Weather
  sunny: { tr: 'Güneşli', phonetic: '/ˈsʌni/' },
  rainy: { tr: 'Yağmurlu', phonetic: '/ˈreɪni/' },
  cloudy: { tr: 'Bulutlu', phonetic: '/ˈklaʊdi/' },
  windy: { tr: 'Rüzgarlı', phonetic: '/ˈwɪndi/' },
  snowy: { tr: 'Karlı', phonetic: '/ˈsnoʊi/' },
  hot: { tr: 'Sıcak', phonetic: '/hɑːt/' },

  // Emotions
  happy: { tr: 'Mutlu', phonetic: '/ˈhæpi/' },
  sad: { tr: 'Üzgün', phonetic: '/sæd/' },
  angry: { tr: 'Kızgın', phonetic: '/ˈæŋɡri/' },
  scared: { tr: 'Korkmuş', phonetic: '/skerd/' },
  sleepy: { tr: 'Uykulu', phonetic: '/ˈsliːpi/' },
  surprised: { tr: 'Şaşırmış', phonetic: '/sərˈpraɪzd/' },

  // Places
  park: { tr: 'Park', phonetic: '/pɑːrk/' },
  school: { tr: 'Okul', phonetic: '/skuːl/' },
  home: { tr: 'Ev', phonetic: '/hoʊm/' },
  zoo: { tr: 'Hayvanat bahçesi', phonetic: '/zuː/' },
  shop: { tr: 'Dükkan', phonetic: '/ʃɑːp/' },
  beach: { tr: 'Plaj', phonetic: '/biːtʃ/' },

  // Everyday Objects
  cup: { tr: 'Fincan', phonetic: '/kʌp/' },
  spoon: { tr: 'Kaşık', phonetic: '/spuːn/' },
  key: { tr: 'Anahtar', phonetic: '/kiː/' },
  clock: { tr: 'Saat', phonetic: '/klɑːk/' },
  phone: { tr: 'Telefon', phonetic: '/foʊn/' },
  lamp: { tr: 'Lamba', phonetic: '/læmp/' },

  // Greetings
  hello: { tr: 'Merhaba', phonetic: '/həˈloʊ/' },
  hi: { tr: 'Selam', phonetic: '/haɪ/' },
  goodbye: { tr: 'Hoşça kal', phonetic: '/ɡʊdˈbaɪ/' },
  bye: { tr: 'Görüşürüz', phonetic: '/baɪ/' },
  please: { tr: 'Lütfen', phonetic: '/pliːz/' },
  'thank you': { tr: 'Teşekkür ederim', phonetic: '/θæŋk juː/' },

  // Basic Instructions
  look: { tr: 'Bak', phonetic: '/lʊk/' },
  listen: { tr: 'Dinle', phonetic: '/ˈlɪsən/' },
  point: { tr: 'İşaret et', phonetic: '/pɔɪnt/' },
  open: { tr: 'Aç', phonetic: '/ˈoʊpən/' },
  close: { tr: 'Kapat', phonetic: '/kloʊz/' },
  stop: { tr: 'Dur', phonetic: '/stɑːp/' },

  // Basic Opposites
  big: { tr: 'Büyük', phonetic: '/bɪɡ/' },
  small: { tr: 'Küçük', phonetic: '/smɔːl/' },
  fast: { tr: 'Hızlı', phonetic: '/fæst/' },
  slow: { tr: 'Yavaş', phonetic: '/sloʊ/' },
  up: { tr: 'Yukarı', phonetic: '/ʌp/' },
  down: { tr: 'Aşağı', phonetic: '/daʊn/' },
};

export function normalizePreA1Word(value: string): string {
  return value.trim().toLocaleLowerCase('en-US').replace(/\s+/g, ' ');
}

export function getAnimalIllustrationUrl(word: string): string | null {
  const normalized = normalizePreA1Word(word);
  return ANIMAL_ASSET_MAP[normalized] || null;
}

export function getPreA1WordMeta(word: string): PreA1WordMeta | null {
  const normalized = normalizePreA1Word(word);
  return PRE_A1_WORD_LEXICON[normalized] || null;
}
