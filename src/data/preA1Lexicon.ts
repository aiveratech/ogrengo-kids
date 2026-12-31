export interface PreA1PhonicsSound {
  key: string;
  label: string;
  ipa: string;
  cueEn: string;
  cueTr: string;
}

export interface PreA1WordMeta {
  tr: string;
  phonetic?: string;
  category?: string;
  isBonus?: boolean;
  initialSound: PreA1PhonicsSound;
  exampleEn: string;
  exampleTr: string;
}

function p(
  key: string,
  label: string,
  ipa: string,
  cueEn: string,
  cueTr: string,
): PreA1PhonicsSound {
  return { key, label, ipa, cueEn, cueTr };
}

export const PHONICS_SOUNDS = {
  AE: p('AE', 'A (/æ/)', '/æ/', 'short A (/æ/)', 'A sesi (/æ/)'),
  AA: p('AA', 'A (/ɑː/)', '/ɑː/', 'A (/ɑː/)', 'Uzun A sesi (/ɑː/)'),
  AO: p('AO', 'O (/ɔː/)', '/ɔː/', 'O (/ɔː/)', 'O sesi (/ɔː/)'),
  AY: p('AY', 'E (/aɪ/)', '/aɪ/', 'I (/aɪ/)', 'AY sesi (/aɪ/)'),
  B: p('B', 'B', '/b/', 'B (/b/)', 'B sesi (/b/)'),
  CH: p('CH', 'CH', '/tʃ/', 'CH (/tʃ/)', 'CH — Ç sesi (/tʃ/)'),
  D: p('D', 'D', '/d/', 'D (/d/)', 'D sesi (/d/)'),
  EH: p('EH', 'E (/e/)', '/e/', 'short E (/e/)', 'E sesi (/e/)'),
  EY: p('EY', 'E (/eɪ/)', '/eɪ/', 'EI (/eɪ/)', 'EY sesi (/eɪ/)'),
  F: p('F', 'F', '/f/', 'F (/f/)', 'F sesi (/f/)'),
  PH: p('F', 'PH (/f/)', '/f/', 'PH (/f/)', 'PH — F sesi (/f/)'),
  G: p('G', 'G (/ɡ/)', '/ɡ/', 'hard G (/ɡ/)', 'G sesi (/ɡ/)'),
  H: p('H', 'H', '/h/', 'H (/h/)', 'H sesi (/h/)'),
  IH: p('IH', 'E (/ɪ/)', '/ɪ/', 'short I (/ɪ/)', 'İ sesi (/ɪ/)'),
  IY: p('IY', 'E (/iː/)', '/iː/', 'long E (/iː/)', 'Uzun İ sesi (/iː/)'),
  J: p('J', 'J', '/dʒ/', 'J (/dʒ/)', 'J — C sesi (/dʒ/)'),
  SOFT_G: p('J', 'G (/dʒ/)', '/dʒ/', 'soft G (/dʒ/)', 'Yumuşak G — C sesi (/dʒ/)'),
  K: p('K', 'K (/k/)', '/k/', 'K (/k/)', 'K sesi (/k/)'),
  HARD_C: p('K', 'C (/k/)', '/k/', 'hard C (/k/)', 'Sert C — K sesi (/k/)'),
  L: p('L', 'L', '/l/', 'L (/l/)', 'L sesi (/l/)'),
  M: p('M', 'M', '/m/', 'M (/m/)', 'M sesi (/m/)'),
  N: p('N', 'N', '/n/', 'N (/n/)', 'N sesi (/n/)'),
  OW: p('OW', 'O (/oʊ/)', '/oʊ/', 'long O (/oʊ/)', 'O sesi (/oʊ/)'),
  P: p('P', 'P', '/p/', 'P (/p/)', 'P sesi (/p/)'),
  R: p('R', 'R', '/r/', 'R (/r/)', 'R sesi (/r/)'),
  S: p('S', 'S', '/s/', 'S (/s/)', 'S sesi (/s/)'),
  SOFT_C: p('S', 'C (/s/)', '/s/', 'soft C (/s/)', 'Yumuşak C — S sesi (/s/)'),
  SH: p('SH', 'SH', '/ʃ/', 'SH (/ʃ/)', 'SH — Ş sesi (/ʃ/)'),
  T: p('T', 'T', '/t/', 'T (/t/)', 'T sesi (/t/)'),
  TH: p('TH', 'TH', '/θ/', 'TH (/θ/)', 'TH sesi (/θ/)'),
  UH: p('UH', 'U (/ʌ/)', '/ʌ/', 'short U (/ʌ/)', 'A/U sesi (/ʌ/)'),
  W: p('W', 'W', '/w/', 'W (/w/)', 'W sesi (/w/)'),
  W_ONE: p('W', 'O (/w/)', '/w/', 'W (/w/) as in one', 'W sesi (/w/) — one'),
  Y: p('Y', 'Y', '/j/', 'Y (/j/)', 'Y sesi (/j/)'),
  Z: p('Z', 'Z', '/z/', 'Z (/z/)', 'Z sesi (/z/)'),
} as const;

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
  red: { tr: 'Kırmızı', phonetic: '/red/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'My ball is red.', exampleTr: 'Topum kırmızıdır.' },
  blue: { tr: 'Mavi', phonetic: '/bluː/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'The sky is blue.', exampleTr: 'Gökyüzü mavidir.' },
  yellow: { tr: 'Sarı', phonetic: '/ˈjeloʊ/', initialSound: PHONICS_SOUNDS.Y, exampleEn: 'The sun is yellow.', exampleTr: 'Güneş sarıdır.' },
  green: { tr: 'Yeşil', phonetic: '/ɡriːn/', initialSound: PHONICS_SOUNDS.G, exampleEn: 'The frog is green.', exampleTr: 'Kurbağa yeşildir.' },
  purple: { tr: 'Mor', phonetic: '/ˈpɜːrpəl/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'I have a purple bag.', exampleTr: 'Mor bir çantam var.' },
  pink: { tr: 'Pembe', phonetic: '/pɪŋk/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'This flower is pink.', exampleTr: 'Bu çiçek pembe.' },
  black: { tr: 'Siyah', phonetic: '/blæk/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'I see a black cat.', exampleTr: 'Siyah bir kedi görüyorum.' },
  white: { tr: 'Beyaz', phonetic: '/waɪt/', initialSound: PHONICS_SOUNDS.W, exampleEn: 'The cloud is white.', exampleTr: 'Bulut beyazdır.' },

  // Food & Drinks
  apple: { tr: 'Elma', phonetic: '/ˈæpəl/', initialSound: PHONICS_SOUNDS.AE, exampleEn: 'I eat a red apple.', exampleTr: 'Kırmızı bir elma yerim.' },
  banana: { tr: 'Muz', phonetic: '/bəˈnænə/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'I like yellow bananas.', exampleTr: 'Sarı muzları severim.' },
  orange: { tr: 'Portakal', phonetic: '/ˈɔːrɪndʒ/', initialSound: PHONICS_SOUNDS.AO, exampleEn: 'I eat a sweet orange.', exampleTr: 'Tatlı bir portakal yerim.' },
  egg: { tr: 'Yumurta', phonetic: '/eɡ/', initialSound: PHONICS_SOUNDS.EH, exampleEn: 'I eat a boiled egg.', exampleTr: 'Haşlanmış bir yumurta yerim.' },
  bread: { tr: 'Ekmek', phonetic: '/bred/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'Fresh bread is warm.', exampleTr: 'Taze ekmek sıcaktır.' },
  milk: { tr: 'Süt', phonetic: '/mɪlk/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'I drink warm milk.', exampleTr: 'Ilık süt içerim.' },
  water: { tr: 'Su', phonetic: '/ˈwɔːtər/', initialSound: PHONICS_SOUNDS.W, exampleEn: 'Please drink clean water.', exampleTr: 'Lütfen temiz su iç.' },
  cheese: { tr: 'Peynir', phonetic: '/tʃiːz/', initialSound: PHONICS_SOUNDS.CH, exampleEn: 'Yellow cheese is yummy.', exampleTr: 'Sarı peynir çok lezzetli.' },
  juice: { tr: 'Meyve suyu', phonetic: '/dʒuːs/', initialSound: PHONICS_SOUNDS.J, exampleEn: 'I like apple juice.', exampleTr: 'Elma suyunu severim.' },
  tea: { tr: 'Çay', phonetic: '/tiː/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'Mom drinks warm tea.', exampleTr: 'Annem sıcak çay içer.' },
  lemonade: { tr: 'Limonata', phonetic: '/ˌleməˈneɪd/', initialSound: PHONICS_SOUNDS.L, exampleEn: 'Cold lemonade is nice.', exampleTr: 'Soğuk limonata güzeldir.' },
  smoothie: { tr: 'Meyveli içecek', phonetic: '/ˈsmuːði/', isBonus: true, initialSound: PHONICS_SOUNDS.S, exampleEn: 'This fruit smoothie is sweet.', exampleTr: 'Bu meyveli içecek tatlı.' },

  // Animals
  cat: { tr: 'Kedi', phonetic: '/kæt/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'I see a cute cat.', exampleTr: 'Sevimli bir kedi görüyorum.' },
  dog: { tr: 'Köpek', phonetic: '/dɔːɡ/', initialSound: PHONICS_SOUNDS.D, exampleEn: 'The happy dog runs.', exampleTr: 'Mutlu köpek koşuyor.' },
  bird: { tr: 'Kuş', phonetic: '/bɜːrd/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'A little bird sings.', exampleTr: 'Küçük bir kuş şarkı söyler.' },
  fish: { tr: 'Balık', phonetic: '/fɪʃ/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'The fish can swim.', exampleTr: 'Balık yüzebilir.' },
  rabbit: { tr: 'Tavşan', phonetic: '/ˈræbɪt/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'The white rabbit hops.', exampleTr: 'Beyaz tavşan zıplar.' },
  turtle: { tr: 'Kaplumbağa', phonetic: '/ˈtɜːrtəl/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'The green turtle walks.', exampleTr: 'Yeşil kaplumbağa yürür.' },
  cow: { tr: 'İnek', phonetic: '/kaʊ/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'The cow gives milk.', exampleTr: 'İnek süt verir.' },
  horse: { tr: 'At', phonetic: '/hɔːrs/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'The brown horse runs.', exampleTr: 'Kahverengi at koşar.' },
  sheep: { tr: 'Koyun', phonetic: '/ʃiːp/', initialSound: PHONICS_SOUNDS.SH, exampleEn: 'The white sheep jumps.', exampleTr: 'Beyaz koyun zıplar.' },
  duck: { tr: 'Ördek', phonetic: '/dʌk/', initialSound: PHONICS_SOUNDS.D, exampleEn: 'The yellow duck swims.', exampleTr: 'Sarı ördek yüzer.' },
  lion: { tr: 'Aslan', phonetic: '/ˈlaɪən/', initialSound: PHONICS_SOUNDS.L, exampleEn: 'The lion is strong.', exampleTr: 'Aslan çok güçlüdür.' },
  elephant: { tr: 'Fil', phonetic: '/ˈelɪfənt/', initialSound: PHONICS_SOUNDS.EH, exampleEn: 'The elephant is big.', exampleTr: 'Fil çok büyüktür.' },
  giraffe: { tr: 'Zürafa', phonetic: '/dʒəˈræf/', initialSound: PHONICS_SOUNDS.SOFT_G, exampleEn: 'The giraffe is tall.', exampleTr: 'Zürafa çok uzundur.' },
  monkey: { tr: 'Maymun', phonetic: '/ˈmʌŋki/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'The monkey likes bananas.', exampleTr: 'Maymun muzu sever.' },
  tiger: { tr: 'Kaplan', phonetic: '/ˈtaɪɡər/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'The tiger runs fast.', exampleTr: 'Kaplan hızlı koşar.' },
  wolf: { tr: 'Kurt', phonetic: '/wʊlf/', initialSound: PHONICS_SOUNDS.W, exampleEn: 'The wolf lives outside.', exampleTr: 'Kurt doğada yaşar.' },
  bear: { tr: 'Ayı', phonetic: '/ber/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'The big bear sleeps.', exampleTr: 'Büyük ayı uyuyor.' },
  'polar bear': { tr: 'Kutup ayısı', phonetic: '/ˈpoʊlər ber/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'A polar bear likes snow.', exampleTr: 'Kutup ayısı karı sever.' },
  koala: { tr: 'Koala', phonetic: '/koʊˈɑːlə/', initialSound: PHONICS_SOUNDS.K, exampleEn: 'The koala climbs trees.', exampleTr: 'Koala ağaçlara tırmanır.' },
  panda: { tr: 'Panda', phonetic: '/ˈpændə/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'The panda eats bamboo.', exampleTr: 'Panda bambu yer.' },
  hamster: { tr: 'Hamster', phonetic: '/ˈhæmstər/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'My hamster is small.', exampleTr: 'Hamsterım çok küçük.' },
  mouse: { tr: 'Fare', phonetic: '/maʊs/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'The tiny mouse hides.', exampleTr: 'Minik fare saklanır.' },
  fox: { tr: 'Tilki', phonetic: '/fɑːks/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'The red fox jumps.', exampleTr: 'Kızıl tilki zıplar.' },
  pig: { tr: 'Domuz', phonetic: '/pɪɡ/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'The pink pig smiles.', exampleTr: 'Pembe domuz gülümser.' },

  // Family
  mother: { tr: 'Anne', phonetic: '/ˈmʌðər/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'My mother hugs me.', exampleTr: 'Annem bana sarılır.' },
  father: { tr: 'Baba', phonetic: '/ˈfɑːðər/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'My father reads stories.', exampleTr: 'Babam hikaye okur.' },
  sister: { tr: 'Kız kardeş', phonetic: '/ˈsɪstər/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'My sister likes drawing.', exampleTr: 'Kız kardeşim resim sever.' },
  brother: { tr: 'Erkek kardeş', phonetic: '/ˈbrʌðər/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'My brother plays ball.', exampleTr: 'Erkek kardeşim top oynar.' },
  baby: { tr: 'Bebek', phonetic: '/ˈbeɪbi/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'The little baby smiles.', exampleTr: 'Küçük bebek gülümser.' },
  grandma: { tr: 'Büyükanne', phonetic: '/ˈɡrænmɑː/', initialSound: PHONICS_SOUNDS.G, exampleEn: 'Grandma makes yummy cake.', exampleTr: 'Büyükanne güzel kek yapar.' },
  grandpa: { tr: 'Büyükbaba', phonetic: '/ˈɡrænpɑː/', initialSound: PHONICS_SOUNDS.G, exampleEn: 'Grandpa tells fun stories.', exampleTr: 'Büyükbaba eğlenceli masal anlatır.' },
  grandmother: { tr: 'Büyükanne', phonetic: '/ˈɡrænmʌðər/', initialSound: PHONICS_SOUNDS.G, exampleEn: 'My grandmother is kind.', exampleTr: 'Büyükannem çok naziktir.' },
  grandfather: { tr: 'Büyükbaba', phonetic: '/ˈɡrænfɑːðər/', initialSound: PHONICS_SOUNDS.G, exampleEn: 'My grandfather likes tea.', exampleTr: 'Büyükbabam çay sever.' },
  friend: { tr: 'Arkadaş', phonetic: '/frend/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'You are my friend.', exampleTr: 'Sen benim arkadaşımsın.' },
  family: { tr: 'Aile', phonetic: '/ˈfæməli/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'I love my family.', exampleTr: 'Ailemi çok seviyorum.' },

  // Shapes
  circle: { tr: 'Daire', phonetic: '/ˈsɜːrkəl/', initialSound: PHONICS_SOUNDS.SOFT_C, exampleEn: 'The ball is a circle.', exampleTr: 'Top bir dairedir.' },
  square: { tr: 'Kare', phonetic: '/skwer/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'The box is a square.', exampleTr: 'Kutu bir karedir.' },
  triangle: { tr: 'Üçgen', phonetic: '/ˈtraɪæŋɡəl/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'A triangle has three sides.', exampleTr: 'Üçgenin üç kenarı vardır.' },
  star: { tr: 'Yıldız', phonetic: '/stɑːr/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'I see a yellow star.', exampleTr: 'Sarı bir yıldız görüyorum.' },
  heart: { tr: 'Kalp', phonetic: '/hɑːrt/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'I draw a red heart.', exampleTr: 'Kırmızı bir kalp çizerim.' },
  rectangle: { tr: 'Dikdörtgen', phonetic: '/ˈrektæŋɡəl/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'My book is a rectangle.', exampleTr: 'Kitabım bir dikdörtgendir.' },
  oval: { tr: 'Oval', phonetic: '/ˈoʊvəl/', initialSound: PHONICS_SOUNDS.OW, exampleEn: 'An egg is an oval.', exampleTr: 'Yumurta bir ovaldir.' },
  diamond: { tr: 'Eşkenar dörtgen', phonetic: '/ˈdaɪəmənd/', isBonus: true, initialSound: PHONICS_SOUNDS.D, exampleEn: 'My kite is a diamond.', exampleTr: 'Uçurtmam eşkenar dörtgendir.' },
  hexagon: { tr: 'Altıgen', phonetic: '/ˈheksəɡɑːn/', isBonus: true, initialSound: PHONICS_SOUNDS.H, exampleEn: 'A hexagon has six sides.', exampleTr: 'Altıgenin altı kenarı vardır.' },

  // Numbers
  one: { tr: 'Bir', phonetic: '/wʌn/', initialSound: PHONICS_SOUNDS.W_ONE, exampleEn: 'I see one star.', exampleTr: 'Bir yıldız görüyorum.' },
  two: { tr: 'İki', phonetic: '/tuː/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'I have two hands.', exampleTr: 'İki elim var.' },
  three: { tr: 'Üç', phonetic: '/θriː/', initialSound: PHONICS_SOUNDS.TH, exampleEn: 'I count three apples.', exampleTr: 'Üç elma sayıyorum.' },
  four: { tr: 'Dört', phonetic: '/fɔːr/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'A cat has four legs.', exampleTr: 'Kedinin dört bacağı vardır.' },
  five: { tr: 'Beş', phonetic: '/faɪv/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'I have five fingers.', exampleTr: 'Beş parmağım var.' },
  six: { tr: 'Altı', phonetic: '/sɪks/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'I see six birds.', exampleTr: 'Altı kuş görüyorum.' },
  seven: { tr: 'Yedi', phonetic: '/ˈsevən/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'I count seven stars.', exampleTr: 'Yedi yıldız sayıyorum.' },
  eight: { tr: 'Sekiz', phonetic: '/eɪt/', initialSound: PHONICS_SOUNDS.EY, exampleEn: 'Eight little ducks swim.', exampleTr: 'Sekiz küçük ördek yüzer.' },
  nine: { tr: 'Dokuz', phonetic: '/naɪn/', initialSound: PHONICS_SOUNDS.N, exampleEn: 'I see nine flowers.', exampleTr: 'Dokuz çiçek görüyorum.' },
  ten: { tr: 'On', phonetic: '/ten/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'I have ten toes.', exampleTr: 'On ayak parmağım var.' },

  // Clothes
  shirt: { tr: 'Tişört', phonetic: '/ʃɜːrt/', initialSound: PHONICS_SOUNDS.SH, exampleEn: 'My shirt is blue.', exampleTr: 'Tişörtüm mavidir.' },
  shoes: { tr: 'Ayakkabı', phonetic: '/ʃuːz/', initialSound: PHONICS_SOUNDS.SH, exampleEn: 'I put on my shoes.', exampleTr: 'Ayakkabılarımı giyerim.' },
  hat: { tr: 'Şapka', phonetic: '/hæt/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'I wear a sunny hat.', exampleTr: 'Güneş şapkası takarım.' },
  dress: { tr: 'Elbise', phonetic: '/dres/', initialSound: PHONICS_SOUNDS.D, exampleEn: 'Her dress is pink.', exampleTr: 'Elbisesi pembedir.' },
  socks: { tr: 'Çorap', phonetic: '/sɑːks/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'My socks are warm.', exampleTr: 'Çoraplarım sıcacıktır.' },
  trousers: { tr: 'Pantolon', phonetic: '/ˈtraʊzərz/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'He wears blue trousers.', exampleTr: 'Mavi pantolon giyer.' },
  coat: { tr: 'Kaban', phonetic: '/koʊt/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'Put on your warm coat.', exampleTr: 'Sıcak kabanını giy.' },
  jacket: { tr: 'Ceket', phonetic: '/ˈdʒækɪt/', initialSound: PHONICS_SOUNDS.J, exampleEn: 'My jacket is green.', exampleTr: 'Ceketim yeşildir.' },
  skirt: { tr: 'Etek', phonetic: '/skɜːrt/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'This skirt is yellow.', exampleTr: 'Bu etek sarıdır.' },

  // Toys & Vehicles
  ball: { tr: 'Top', phonetic: '/bɔːl/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'Let us kick the ball.', exampleTr: 'Haydi topa vuralım.' },
  doll: { tr: 'Oyuncak bebek', phonetic: '/dɑːl/', initialSound: PHONICS_SOUNDS.D, exampleEn: 'She hugs her doll.', exampleTr: 'Oyuncak bebeğine sarılır.' },
  car: { tr: 'Araba', phonetic: '/kɑːr/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'The red car goes.', exampleTr: 'Kırmızı araba gidiyor.' },
  train: { tr: 'Tren', phonetic: '/treɪn/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'The long train moves.', exampleTr: 'Uzun tren hareket eder.' },
  teddy: { tr: 'Oyuncak ayı', phonetic: '/ˈtedi/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'My teddy is soft.', exampleTr: 'Oyuncak ayım yumuşacık.' },
  'teddy bear': { tr: 'Oyuncak ayı', phonetic: '/ˈtedi ber/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'I hug my teddy bear.', exampleTr: 'Oyuncak ayıma sarılırım.' },
  blocks: { tr: 'Bloklar', phonetic: '/blɑːks/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'I stack colorful blocks.', exampleTr: 'Renkli blokları dizerim.' },
  kite: { tr: 'Uçurtma', phonetic: '/kaɪt/', initialSound: PHONICS_SOUNDS.K, exampleEn: 'The kite flies high.', exampleTr: 'Uçurtma yükseğe uçar.' },
  puzzle: { tr: 'Yapboz', phonetic: '/ˈpʌzəl/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'Let us finish the puzzle.', exampleTr: 'Haydi yapbozu tamamlayalım.' },
  robot: { tr: 'Robot', phonetic: '/ˈroʊbɑːt/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'My toy robot waves.', exampleTr: 'Oyuncak robotum el sallar.' },
  bus: { tr: 'Otobüs', phonetic: '/bʌs/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'The yellow bus stops.', exampleTr: 'Sarı otobüs duruyor.' },
  bike: { tr: 'Bisiklet', phonetic: '/baɪk/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'I ride my bike.', exampleTr: 'Bisikletimi sürerim.' },
  plane: { tr: 'Uçak', phonetic: '/pleɪn/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'The plane flies high.', exampleTr: 'Uçak yüksekten uçar.' },
  boat: { tr: 'Tekne', phonetic: '/boʊt/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'The boat sails smoothly.', exampleTr: 'Tekne suda süzülür.' },

  // Body parts
  head: { tr: 'Baş', phonetic: '/hed/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'I nod my head.', exampleTr: 'Başımı sallarım.' },
  eyes: { tr: 'Gözler', phonetic: '/aɪz/', initialSound: PHONICS_SOUNDS.AY, exampleEn: 'I see with my eyes.', exampleTr: 'Gözlerimle görürüm.' },
  ears: { tr: 'Kulaklar', phonetic: '/ɪrz/', initialSound: PHONICS_SOUNDS.IH, exampleEn: 'I listen with my ears.', exampleTr: 'Kulaklarımla dinlerim.' },
  nose: { tr: 'Burun', phonetic: '/noʊz/', initialSound: PHONICS_SOUNDS.N, exampleEn: 'I smell with my nose.', exampleTr: 'Burnumla koku alırım.' },
  mouth: { tr: 'Ağız', phonetic: '/maʊθ/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'I smile with my mouth.', exampleTr: 'Ağzımla gülümserim.' },
  hands: { tr: 'Eller', phonetic: '/hændz/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'I wash my hands.', exampleTr: 'Ellerimi yıkarım.' },
  arms: { tr: 'Kollar', phonetic: '/ɑːrmz/', initialSound: PHONICS_SOUNDS.AA, exampleEn: 'I lift my arms.', exampleTr: 'Kollarımı kaldırırım.' },
  legs: { tr: 'Bacaklar', phonetic: '/leɡz/', initialSound: PHONICS_SOUNDS.L, exampleEn: 'I run with my legs.', exampleTr: 'Bacaklarımla koşarım.' },
  feet: { tr: 'Ayaklar', phonetic: '/fiːt/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'I jump with my feet.', exampleTr: 'Ayaklarımla zıplarım.' },

  // Actions
  run: { tr: 'Koşmak', phonetic: '/rʌn/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'I run in the park.', exampleTr: 'Parkta koşarım.' },
  walk: { tr: 'Yürümek', phonetic: '/wɔːk/', initialSound: PHONICS_SOUNDS.W, exampleEn: 'We walk to school.', exampleTr: 'Okula yürürüz.' },
  jump: { tr: 'Zıplamak', phonetic: '/dʒʌmp/', initialSound: PHONICS_SOUNDS.J, exampleEn: 'The frog can jump.', exampleTr: 'Kurbağa zıplayabilir.' },
  sleep: { tr: 'Uyumak', phonetic: '/sliːp/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'I sleep at night.', exampleTr: 'Gece uyurum.' },
  eat: { tr: 'Yemek yemek', phonetic: '/iːt/', initialSound: PHONICS_SOUNDS.IY, exampleEn: 'We eat healthy food.', exampleTr: 'Sağlıklı yemek yeriz.' },
  read: { tr: 'Okumak', phonetic: '/riːd/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'I read my book.', exampleTr: 'Kitabımı okurum.' },
  sit: { tr: 'Oturmak', phonetic: '/sɪt/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'Please sit on the chair.', exampleTr: 'Lütfen sandalyeye otur.' },
  stand: { tr: 'Ayakta durmak', phonetic: '/stænd/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'Stand up and wave!', exampleTr: 'Ayağa kalk ve el salla!' },
  clap: { tr: 'Alkışlamak', phonetic: '/klæp/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'Clap your hands together!', exampleTr: 'Ellerini birlikte çırp!' },

  // School
  book: { tr: 'Kitap', phonetic: '/bʊk/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'Open your picture book.', exampleTr: 'Resimli kitabını aç.' },
  pen: { tr: 'Tükenmez kalem', phonetic: '/pen/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'This blue pen writes.', exampleTr: 'Bu mavi kalem yazar.' },
  pencil: { tr: 'Kurşun kalem', phonetic: '/ˈpensəl/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'I draw with my pencil.', exampleTr: 'Kalemimle resim çizerim.' },
  bag: { tr: 'Çanta', phonetic: '/bæɡ/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'My school bag is ready.', exampleTr: 'Okul çantam hazır.' },
  desk: { tr: 'Sıra', phonetic: '/desk/', initialSound: PHONICS_SOUNDS.D, exampleEn: 'I sit at my desk.', exampleTr: 'Sıramda oturuyorum.' },
  teacher: { tr: 'Öğretmen', phonetic: '/ˈtiːtʃər/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'My teacher helps me.', exampleTr: 'Öğretmenim bana yardım eder.' },

  // Home
  house: { tr: 'Ev', phonetic: '/haʊs/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'Our house is warm.', exampleTr: 'Evimiz çok sıcaktır.' },
  door: { tr: 'Kapı', phonetic: '/dɔːr/', initialSound: PHONICS_SOUNDS.D, exampleEn: 'Close the front door.', exampleTr: 'Ön kapıyı kapat.' },
  window: { tr: 'Pencere', phonetic: '/ˈwɪndoʊ/', initialSound: PHONICS_SOUNDS.W, exampleEn: 'Look out the window.', exampleTr: 'Pencereden dışarı bak.' },
  bed: { tr: 'Yatak', phonetic: '/bed/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'My bed is cozy.', exampleTr: 'Yatağım çok rahat.' },
  table: { tr: 'Masa', phonetic: '/ˈteɪbəl/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'Fruit is on the table.', exampleTr: 'Meyveler masanın üzerinde.' },
  chair: { tr: 'Sandalye', phonetic: '/tʃer/', initialSound: PHONICS_SOUNDS.CH, exampleEn: 'Sit on the little chair.', exampleTr: 'Küçük sandalyeye otur.' },

  // Nature
  sun: { tr: 'Güneş', phonetic: '/sʌn/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'The warm sun shines.', exampleTr: 'Sıcak güneş parlıyor.' },
  moon: { tr: 'Ay', phonetic: '/muːn/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'The moon shines softly.', exampleTr: 'Ay yumuşakça parlar.' },
  tree: { tr: 'Ağaç', phonetic: '/triː/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'Birds sit in the tree.', exampleTr: 'Kuşlar ağaçta oturur.' },
  flower: { tr: 'Çiçek', phonetic: '/ˈflaʊər/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'This flower smells sweet.', exampleTr: 'Bu çiçek güzel kokar.' },
  river: { tr: 'Nehir', phonetic: '/ˈrɪvər/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'The blue river flows.', exampleTr: 'Mavi nehir akıyor.' },
  cloud: { tr: 'Bulut', phonetic: '/klaʊd/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'See the white cloud.', exampleTr: 'Beyaz bulutu gör.' },

  // Weather
  sunny: { tr: 'Güneşli', phonetic: '/ˈsʌni/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'Today is a sunny day.', exampleTr: 'Bugün güneşli bir gün.' },
  rainy: { tr: 'Yağmurlu', phonetic: '/ˈreɪni/', initialSound: PHONICS_SOUNDS.R, exampleEn: 'It is rainy outside.', exampleTr: 'Dışarısı yağmurlu.' },
  cloudy: { tr: 'Bulutlu', phonetic: '/ˈklaʊdi/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'The sky looks cloudy.', exampleTr: 'Gökyüzü bulutlu görünüyor.' },
  windy: { tr: 'Rüzgarlı', phonetic: '/ˈwɪndi/', initialSound: PHONICS_SOUNDS.W, exampleEn: 'It is windy today.', exampleTr: 'Bugün hava rüzgarlı.' },
  snowy: { tr: 'Karlı', phonetic: '/ˈsnoʊi/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'Snowy days are white.', exampleTr: 'Karlı günler bembeyazdır.' },
  hot: { tr: 'Sıcak', phonetic: '/hɑːt/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'The summer sun is hot.', exampleTr: 'Yaz güneşi sıcaktır.' },
  cold: { tr: 'Soğuk', phonetic: '/koʊld/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'Snowy days are cold.', exampleTr: 'Karlı günler soğuktur.' },

  // Emotions
  happy: { tr: 'Mutlu', phonetic: '/ˈhæpi/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'I feel happy today.', exampleTr: 'Bugün mutlu hissediyorum.' },
  sad: { tr: 'Üzgün', phonetic: '/sæd/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'Do not feel sad.', exampleTr: 'Üzgün hissetme.' },
  angry: { tr: 'Kızgın', phonetic: '/ˈæŋɡri/', initialSound: PHONICS_SOUNDS.AE, exampleEn: 'Breathe slowly when angry.', exampleTr: 'Kızınca yavaşça nefes al.' },
  scared: { tr: 'Korkmuş', phonetic: '/skerd/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'I am brave, not scared.', exampleTr: 'Cesurum, korkmuyorum.' },
  sleepy: { tr: 'Uykulu', phonetic: '/ˈsliːpi/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'The little bear is sleepy.', exampleTr: 'Küçük ayı uykulu.' },
  surprised: { tr: 'Şaşırmış', phonetic: '/sərˈpraɪzd/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'She looks happily surprised.', exampleTr: 'Mutlu bir şekilde şaşırmış.' },

  // Places
  park: { tr: 'Park', phonetic: '/pɑːrk/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'We play in the park.', exampleTr: 'Parkta oyun oynarız.' },
  school: { tr: 'Okul', phonetic: '/skuːl/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'I learn at school.', exampleTr: 'Okulda yeni şeyler öğrenirim.' },
  home: { tr: 'Ev', phonetic: '/hoʊm/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'I feel safe at home.', exampleTr: 'Evde güvende hissederim.' },
  zoo: { tr: 'Hayvanat bahçesi', phonetic: '/zuː/', initialSound: PHONICS_SOUNDS.Z, exampleEn: 'We see lions at zoo.', exampleTr: 'Hayvanat bahçesinde aslan görürüz.' },
  shop: { tr: 'Dükkan', phonetic: '/ʃɑːp/', initialSound: PHONICS_SOUNDS.SH, exampleEn: 'We visit the toy shop.', exampleTr: 'Oyuncak dükkanını gezeriz.' },
  beach: { tr: 'Plaj', phonetic: '/biːtʃ/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'We play on the beach.', exampleTr: 'Plajda oyun oynarız.' },

  // Everyday Objects
  cup: { tr: 'Fincan', phonetic: '/kʌp/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'Milk is in the cup.', exampleTr: 'Süt fincanın içinde.' },
  spoon: { tr: 'Kaşık', phonetic: '/spuːn/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'I hold a small spoon.', exampleTr: 'Küçük bir kaşık tutarım.' },
  key: { tr: 'Anahtar', phonetic: '/kiː/', initialSound: PHONICS_SOUNDS.K, exampleEn: 'The key opens the door.', exampleTr: 'Anahtar kapıyı açar.' },
  clock: { tr: 'Saat', phonetic: '/klɑːk/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'Look at the round clock.', exampleTr: 'Yuvarlak saate bak.' },
  phone: { tr: 'Telefon', phonetic: '/foʊn/', initialSound: PHONICS_SOUNDS.PH, exampleEn: 'Mom calls on the phone.', exampleTr: 'Annem telefonla arar.' },
  lamp: { tr: 'Lamba', phonetic: '/læmp/', initialSound: PHONICS_SOUNDS.L, exampleEn: 'Turn on the warm lamp.', exampleTr: 'Sıcak lambayı aç.' },

  // Greetings
  hello: { tr: 'Merhaba', phonetic: '/həˈloʊ/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'Hello! Nice to meet you.', exampleTr: 'Merhaba! Tanıştığımıza sevindim.' },
  hi: { tr: 'Selam', phonetic: '/haɪ/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'Hi! How are you?', exampleTr: 'Selam! Nasılsın?' },
  goodbye: { tr: 'Hoşça kal', phonetic: '/ɡʊdˈbaɪ/', initialSound: PHONICS_SOUNDS.G, exampleEn: 'Goodbye! See you soon.', exampleTr: 'Hoşça kal! Yakında görüşürüz.' },
  bye: { tr: 'Görüşürüz', phonetic: '/baɪ/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'Bye, my good friend!', exampleTr: 'Görüşürüz, iyi arkadaşım!' },
  please: { tr: 'Lütfen', phonetic: '/pliːz/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'Pass the ball, please.', exampleTr: 'Topu uzat, lütfen.' },
  'thank you': { tr: 'Teşekkür ederim', phonetic: '/θæŋk juː/', initialSound: PHONICS_SOUNDS.TH, exampleEn: 'Thank you for helping me!', exampleTr: 'Yardımın için teşekkür ederim!' },

  // Basic Instructions
  look: { tr: 'Bak', phonetic: '/lʊk/', initialSound: PHONICS_SOUNDS.L, exampleEn: 'Look at the rainbow!', exampleTr: 'Gökkuşağına bak!' },
  listen: { tr: 'Dinle', phonetic: '/ˈlɪsən/', initialSound: PHONICS_SOUNDS.L, exampleEn: 'Listen to the happy song.', exampleTr: 'Mutlu şarkıyı dinle.' },
  point: { tr: 'İşaret et', phonetic: '/pɔɪnt/', initialSound: PHONICS_SOUNDS.P, exampleEn: 'Point to the red apple.', exampleTr: 'Kırmızı elmayı işaret et.' },
  open: { tr: 'Aç', phonetic: '/ˈoʊpən/', initialSound: PHONICS_SOUNDS.OW, exampleEn: 'Open your storybook now.', exampleTr: 'Hikaye kitabını şimdi aç.' },
  close: { tr: 'Kapat', phonetic: '/kloʊz/', initialSound: PHONICS_SOUNDS.HARD_C, exampleEn: 'Close the box carefully.', exampleTr: 'Kutuyu dikkatlice kapat.' },
  stop: { tr: 'Dur', phonetic: '/stɑːp/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'Stop at the red light.', exampleTr: 'Kırmızı ışıkta dur.' },

  // Basic Opposites
  big: { tr: 'Büyük', phonetic: '/bɪɡ/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'The elephant is very big.', exampleTr: 'Fil çok büyüktür.' },
  small: { tr: 'Küçük', phonetic: '/smɔːl/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'The mouse is very small.', exampleTr: 'Fare çok küçüktür.' },
  fast: { tr: 'Hızlı', phonetic: '/fæst/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'The train goes fast.', exampleTr: 'Tren hızlı gider.' },
  slow: { tr: 'Yavaş', phonetic: '/sloʊ/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'The turtle walks slowly.', exampleTr: 'Kaplumbağa yavaş yürür.' },
  up: { tr: 'Yukarı', phonetic: '/ʌp/', initialSound: PHONICS_SOUNDS.UH, exampleEn: 'Look up at the stars!', exampleTr: 'Yukarı, yıldızlara bak!' },
  down: { tr: 'Aşağı', phonetic: '/daʊn/', initialSound: PHONICS_SOUNDS.D, exampleEn: 'Sit down and rest.', exampleTr: 'Otur ve dinlen.' },

  // Positions (Bridge Unit)
  in: { tr: 'İçinde', phonetic: '/ɪn/', initialSound: PHONICS_SOUNDS.IH, exampleEn: 'The ball is in the box.', exampleTr: 'Top kutunun içindedir.' },
  on: { tr: 'Üstünde', phonetic: '/ɑːn/', initialSound: PHONICS_SOUNDS.AO, exampleEn: 'The ball is on the box.', exampleTr: 'Top kutunun üstündedir.' },
  under: { tr: 'Altında', phonetic: '/ˈʌndər/', initialSound: PHONICS_SOUNDS.UH, exampleEn: 'The ball is under the table.', exampleTr: 'Top masanın altındadır.' },
  near: { tr: 'Yakınında', phonetic: '/nɪr/', initialSound: PHONICS_SOUNDS.N, exampleEn: 'The cat is near the door.', exampleTr: 'Kedi kapının yakınındadır.' },
  'next to': { tr: 'Bitişiğinde', phonetic: '/nekst tuː/', initialSound: PHONICS_SOUNDS.N, exampleEn: 'Sit next to your friend.', exampleTr: 'Arkadaşının bitişiğine otur.' },
  behind: { tr: 'Arkasında', phonetic: '/bɪˈhaɪnd/', initialSound: PHONICS_SOUNDS.B, exampleEn: 'The teddy is behind the box.', exampleTr: 'Oyuncak ayı kutunun arkasında.' },

  // Days of the Week (Bridge Unit)
  monday: { tr: 'Pazartesi', phonetic: '/ˈmʌndeɪ/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'School starts on Monday.', exampleTr: 'Okul pazartesi günü başlar.' },
  tuesday: { tr: 'Salı', phonetic: '/ˈtuːzdeɪ/', initialSound: PHONICS_SOUNDS.T, exampleEn: 'We draw on Tuesday.', exampleTr: 'Salı günü resim çizeriz.' },
  wednesday: { tr: 'Çarşamba', phonetic: '/ˈwenzdeɪ/', initialSound: PHONICS_SOUNDS.W, exampleEn: 'We sing on Wednesday.', exampleTr: 'Çarşamba günü şarkı söyleriz.' },
  thursday: { tr: 'Perşembe', phonetic: '/ˈθɜːrzdeɪ/', initialSound: PHONICS_SOUNDS.TH, exampleEn: 'We read on Thursday.', exampleTr: 'Perşembe günü kitap okuruz.' },
  friday: { tr: 'Cuma', phonetic: '/ˈfraɪdeɪ/', initialSound: PHONICS_SOUNDS.F, exampleEn: 'Friday is fun day!', exampleTr: 'Cuma çok eğlenceli gündür!' },
  saturday: { tr: 'Cumartesi', phonetic: '/ˈsætərdeɪ/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'We play on Saturday.', exampleTr: 'Cumartesi günü oyun oynarız.' },
  sunday: { tr: 'Pazar', phonetic: '/ˈsʌndeɪ/', initialSound: PHONICS_SOUNDS.S, exampleEn: 'Sunday is family day.', exampleTr: 'Pazar aile günüdür.' },

  // About Me / Self-Introduction (Bridge Unit)
  'i am': { tr: 'Ben ...-im', phonetic: '/aɪ æm/', initialSound: PHONICS_SOUNDS.AY, exampleEn: 'I am happy today.', exampleTr: 'Bugün çok mutluyum.' },
  'my name is': { tr: 'Benim adım ...', phonetic: '/maɪ neɪm ɪz/', initialSound: PHONICS_SOUNDS.M, exampleEn: 'My name is Deniz.', exampleTr: 'Benim adım Deniz.' },
  'i like': { tr: 'Ben ... severim', phonetic: '/aɪ laɪk/', initialSound: PHONICS_SOUNDS.AY, exampleEn: 'I like red apples.', exampleTr: 'Kırmızı elmaları severim.' },
  'i have': { tr: 'Benim ... var', phonetic: '/aɪ hæv/', initialSound: PHONICS_SOUNDS.AY, exampleEn: 'I have a blue ball.', exampleTr: 'Mavi bir topum var.' },
  'i can': { tr: 'Ben ... yapabilirim', phonetic: '/aɪ kæn/', initialSound: PHONICS_SOUNDS.AY, exampleEn: 'I can jump high!', exampleTr: 'Yükseğe zıplayabilirim!' },
  'how old are you': { tr: 'Kaç yaşındasın?', phonetic: '/haʊ oʊld ɑːr juː/', initialSound: PHONICS_SOUNDS.H, exampleEn: 'Hello! How old are you?', exampleTr: 'Merhaba! Kaç yaşındasın?' },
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

export function getPreA1PhonicsSound(word: string): PreA1PhonicsSound | null {
  const meta = getPreA1WordMeta(word);
  if (meta?.initialSound) return meta.initialSound;
  const firstChar = normalizePreA1Word(word).charAt(0).toUpperCase();
  if (!firstChar || !/[A-Z]/.test(firstChar)) return null;
  return p(firstChar, firstChar, `/${firstChar.toLowerCase()}/`, `${firstChar}`, `${firstChar} sesi`);
}

export function getPreA1ExampleSentence(
  word: string,
  unitId?: string,
): { exampleEn: string; exampleTr: string } {
  const normalized = normalizePreA1Word(word);
  if (normalized === 'orange' && unitId?.includes('colors')) {
    return {
      exampleEn: 'The fox is bright orange.',
      exampleTr: 'Tilki parlak turuncu renktedir.',
    };
  }
  const meta = getPreA1WordMeta(normalized);
  if (meta) {
    return {
      exampleEn: meta.exampleEn,
      exampleTr: meta.exampleTr,
    };
  }
  return {
    exampleEn: `I learn the word ${word}.`,
    exampleTr: `${word} kelimesini öğreniyorum.`,
  };
}
