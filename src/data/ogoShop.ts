import type { OgoOutfitType, OgoShopState } from '../types';

export type OgoOutfitId = OgoOutfitType;
export type OgoRoomId =
  | 'sky'
  | 'meadow'
  | 'beach'
  | 'library'
  | 'space'
  | 'castle'
  | 'bedroom'
  | 'classroom';

export type OgoAccessoryId =
  | 'none'
  | 'star_glasses'
  | 'party_hat'
  | 'scarf'
  | 'music_notes'
  | 'crown'
  | 'heart_glasses'
  | 'wizard_hat'
  | 'halo'
  | 'headphones'
  | 'bowtie'
  | 'flower_crown'
  | 'graduation_cap'
  | 'wings';

export interface OgoOutfitItem {
  id: OgoOutfitId;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  costXp: number;
}

export interface OgoRoomItem {
  id: OgoRoomId;
  nameTr: string;
  nameEn: string;
  descTr: string;
  descEn: string;
  bgClass: string;
  ringColor: string;
  isDark?: boolean;
  ambient: 'sparkles' | 'petals' | 'stars' | 'bubbles';
  costXp: number;
}

export interface OgoAccessoryItem {
  id: OgoAccessoryId;
  nameTr: string;
  nameEn: string;
  costXp: number;
}

export const OGO_OUTFITS: OgoOutfitItem[] = [
  {
    id: 'default',
    nameTr: 'Klasik Ogo',
    nameEn: 'Classic Ogo',
    descTr: 'İlk günden beri yanında olan sevimli arkadaşın.',
    descEn: 'Your cheerful buddy from day one.',
    costXp: 0,
  },
  {
    id: 'explorer',
    nameTr: 'Kaşif Ogo',
    nameEn: 'Explorer Ogo',
    descTr: 'Şapkalı ve dürbünlü macera kostümü.',
    descEn: 'Ready for treasure hunts and map quests.',
    costXp: 40,
  },
  {
    id: 'scientist',
    nameTr: 'Bilim Ogo',
    nameEn: 'Scientist Ogo',
    descTr: 'Meraklı kelimeler için laboratuvar önlüğü.',
    descEn: 'Smart coat for curious word discovery.',
    costXp: 70,
  },
  {
    id: 'athlete',
    nameTr: 'Sporcu Ogo',
    nameEn: 'Athlete Ogo',
    descTr: 'Günlük seri ve enerji için şampiyon takımı.',
    descEn: 'Champion gear for daily streaks.',
    costXp: 95,
  },
  {
    id: 'chef',
    nameTr: 'Şef Ogo',
    nameEn: 'Chef Ogo',
    descTr: 'Kabarık şef şapkası ve önlüğüyle mutfak kahramanı.',
    descEn: 'Fluffy chef hat and apron for kitchen fun.',
    costXp: 115,
  },
  {
    id: 'artist',
    nameTr: 'Ressam Ogo',
    nameEn: 'Artist Ogo',
    descTr: 'Kırmızı beresi ve renk paletiyle hayal gücü ustası.',
    descEn: 'Red beret and bright palette for creative minds.',
    costXp: 135,
  },
  {
    id: 'pirate',
    nameTr: 'Korsan Ogo',
    nameEn: 'Pirate Ogo',
    descTr: 'Altın tüylü şapkasıyla neşeli kelime denizcisi.',
    descEn: 'Friendly captain hunting treasure words.',
    costXp: 160,
  },
  {
    id: 'astronaut',
    nameTr: 'Astronot Ogo',
    nameEn: 'Astronaut Ogo',
    descTr: 'Uzay kaskı ve yıldız armasıyla galaksi kaşifi.',
    descEn: 'Ready to blast off to the starry galaxy.',
    costXp: 190,
  },
  {
    id: 'wizard',
    nameTr: 'Sihirbaz Ogo',
    nameEn: 'Wizard Ogo',
    descTr: 'Yıldızlı şapkası ve peleriniyle hikâye büyücüsü.',
    descEn: 'Starry hat and cloak for story magic.',
    costXp: 220,
  },
  {
    id: 'superhero',
    nameTr: 'Süper Ogo',
    nameEn: 'Superhero Ogo',
    descTr: 'Uçuşan kırmızı peleriniyle İngilizce kahramanı.',
    descEn: 'Brave red cape for unstoppable learning.',
    costXp: 260,
  },
];

export const OGO_ROOMS: OgoRoomItem[] = [
  {
    id: 'sky',
    nameTr: 'Ağaç Ev',
    nameEn: 'Sky Treehouse',
    descTr: 'Güneşli gökyüzü manzaralı sıcacık oyun odası.',
    descEn: 'Sunny treehouse overlooking fluffy clouds.',
    bgClass: 'bg-gradient-to-b from-[#DBEAFE] via-[#EFF6FF] to-[#F8FAFC]',
    ringColor: '#287CF5',
    ambient: 'sparkles',
    costXp: 0,
  },
  {
    id: 'meadow',
    nameTr: 'Çiçekli Veranda',
    nameEn: 'Garden Veranda',
    descTr: 'Papatyalar ve yeşil çayıra açılan güneşli bahçe.',
    descEn: 'Sunlit veranda opening to blooming meadows.',
    bgClass: 'bg-gradient-to-b from-[#DCFCE7] via-[#F0FDF4] to-[#FEFCE8]',
    ringColor: '#16A34A',
    ambient: 'petals',
    costXp: 35,
  },
  {
    id: 'beach',
    nameTr: 'Sahil Evi',
    nameEn: 'Beach Bungalow',
    descTr: 'Turkuaz dalgalara bakan ferah yaz odası.',
    descEn: 'Breezy coastal room facing turquoise waves.',
    bgClass: 'bg-gradient-to-b from-[#CFFAFE] via-[#FEF9C3] to-[#FFFBEB]',
    ringColor: '#0EA5E9',
    ambient: 'bubbles',
    costXp: 65,
  },
  {
    id: 'bedroom',
    nameTr: 'Masal Odası',
    nameEn: 'Cozy Bedroom',
    descTr: 'Yumuşak ışıklı ve huzurlu çocuk yatak odası.',
    descEn: 'Warm bedtime room for quiet reading.',
    bgClass: 'bg-gradient-to-b from-[#E0E7FF] via-[#EEF2FF] to-[#FFF7ED]',
    ringColor: '#6366F1',
    ambient: 'stars',
    costXp: 85,
  },
  {
    id: 'classroom',
    nameTr: 'Renkli Sınıf',
    nameEn: 'Sunny Classroom',
    descTr: 'Harfler ve boyalarla dolu neşeli okul köşesi.',
    descEn: 'Bright classroom full of books and colors.',
    bgClass: 'bg-gradient-to-b from-[#FEF3C7] via-[#FFFBEB] to-[#F0F9FF]',
    ringColor: '#F59E0B',
    ambient: 'sparkles',
    costXp: 105,
  },
  {
    id: 'library',
    nameTr: 'Masal Kütüphanesi',
    nameEn: 'Story Library',
    descTr: 'Vitray pencereli, ahşap raflı büyülü okuma salonu.',
    descEn: 'Wooden bookshelves and stained glass sunbeams.',
    bgClass: 'bg-gradient-to-b from-[#7C2D12] via-[#92400E] to-[#451A03]',
    ringColor: '#F59E0B',
    isDark: true,
    ambient: 'sparkles',
    costXp: 130,
  },
  {
    id: 'castle',
    nameTr: 'Altın Şato',
    nameEn: 'Golden Castle',
    descTr: 'Güneş ışıklarıyla parlayan masalsı taht salonu.',
    descEn: 'Sunlit fairytale hall with royal banners.',
    bgClass: 'bg-gradient-to-b from-[#78350F] via-[#B45309] to-[#451A03]',
    ringColor: '#FACC15',
    isDark: true,
    ambient: 'sparkles',
    costXp: 170,
  },
  {
    id: 'space',
    nameTr: 'Uzay Gözlemevi',
    nameEn: 'Space Observatory',
    descTr: 'Satürn ve yıldızları izleyen cam kubbeli oda.',
    descEn: 'Panoramic glass dome facing Saturn and stars.',
    bgClass: 'bg-gradient-to-b from-[#0F172A] via-[#1E3A8A] to-[#0B1120]',
    ringColor: '#38BDF8',
    isDark: true,
    ambient: 'stars',
    costXp: 210,
  },
];

export const OGO_ACCESSORIES: OgoAccessoryItem[] = [
  { id: 'none', nameTr: 'Yok', nameEn: 'None', costXp: 0 },
  { id: 'star_glasses', nameTr: 'Yıldız Gözlük', nameEn: 'Star Glasses', costXp: 25 },
  { id: 'heart_glasses', nameTr: 'Kalp Gözlük', nameEn: 'Heart Glasses', costXp: 30 },
  { id: 'bowtie', nameTr: 'Papyon', nameEn: 'Bow Tie', costXp: 35 },
  { id: 'party_hat', nameTr: 'Parti Şapkası', nameEn: 'Party Hat', costXp: 45 },
  { id: 'flower_crown', nameTr: 'Çiçek Tacı', nameEn: 'Flower Crown', costXp: 55 },
  { id: 'scarf', nameTr: 'Kırmızı Atkı', nameEn: 'Cozy Scarf', costXp: 60 },
  { id: 'headphones', nameTr: 'Kulaklık', nameEn: 'Headphones', costXp: 70 },
  { id: 'music_notes', nameTr: 'Müzik Notaları', nameEn: 'Music Notes', costXp: 75 },
  { id: 'graduation_cap', nameTr: 'Mezuniyet Kepi', nameEn: 'Grad Cap', costXp: 90 },
  { id: 'wizard_hat', nameTr: 'Yıldızlı Şapka', nameEn: 'Starry Hat', costXp: 100 },
  { id: 'crown', nameTr: 'Altın Taç', nameEn: 'Golden Crown', costXp: 115 },
  { id: 'halo', nameTr: 'Altın Hale', nameEn: 'Golden Halo', costXp: 135 },
  { id: 'wings', nameTr: 'Peri Kanatları', nameEn: 'Fairy Wings', costXp: 165 },
];

export function getAvailableOgoStars(totalXp: number, shop: OgoShopState | undefined): number {
  const spent = shop?.spentXp || 0;
  return Math.max(0, totalXp - spent);
}

export function getOgoRoomById(id: string | undefined): OgoRoomItem {
  return OGO_ROOMS.find((r) => r.id === id) || OGO_ROOMS[0];
}
