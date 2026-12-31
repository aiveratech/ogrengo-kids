import type { OgoShopState } from '../types';

export type OgoOutfitId = 'default' | 'explorer' | 'scientist' | 'athlete';
export type OgoRoomId = 'sky' | 'meadow' | 'space' | 'beach' | 'library';
export type OgoAccessoryId = 'none' | 'crown' | 'star_glasses' | 'party_hat' | 'scarf' | 'music_notes';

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
  bgClass: string;
  ringColor: string;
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
    costXp: 80,
  },
  {
    id: 'athlete',
    nameTr: 'Sporcu Ogo',
    nameEn: 'Athlete Ogo',
    descTr: 'Günlük seri ve enerji için şampiyon takımı.',
    descEn: 'Champion gear for daily streaks.',
    costXp: 120,
  },
];

export const OGO_ROOMS: OgoRoomItem[] = [
  {
    id: 'sky',
    nameTr: 'Mavi Gökyüzü',
    nameEn: 'Sunny Sky',
    bgClass: 'bg-gradient-to-b from-[#E0F2FE] via-[#F4F8FD] to-white',
    ringColor: '#287CF5',
    costXp: 0,
  },
  {
    id: 'meadow',
    nameTr: 'Yeşil Çayır',
    nameEn: 'Green Meadow',
    bgClass: 'bg-gradient-to-b from-[#DCFCE7] via-[#F0FDF4] to-white',
    ringColor: '#16A34A',
    costXp: 35,
  },
  {
    id: 'beach',
    nameTr: 'Sarı Sahil',
    nameEn: 'Warm Beach',
    bgClass: 'bg-gradient-to-b from-[#FEF3C7] via-[#FFFBEB] to-white',
    ringColor: '#F59724',
    costXp: 65,
  },
  {
    id: 'library',
    nameTr: 'Masal Kütüphanesi',
    nameEn: 'Story Library',
    bgClass: 'bg-gradient-to-b from-[#FFE4E6] via-[#FFF1F2] to-white',
    ringColor: '#E11D48',
    costXp: 95,
  },
  {
    id: 'space',
    nameTr: 'Yıldızlı Gece',
    nameEn: 'Starry Night',
    bgClass: 'bg-gradient-to-b from-[#1E3A8A] via-[#172554] to-[#0F172A]',
    ringColor: '#38BDF8',
    costXp: 140,
  },
];

export const OGO_ACCESSORIES: OgoAccessoryItem[] = [
  { id: 'none', nameTr: 'Yok', nameEn: 'None', costXp: 0 },
  { id: 'star_glasses', nameTr: 'Yıldız Gözlük', nameEn: 'Star Glasses', costXp: 25 },
  { id: 'party_hat', nameTr: 'Parti Şapkası', nameEn: 'Party Hat', costXp: 45 },
  { id: 'scarf', nameTr: 'Kırmızı Atkı', nameEn: 'Cozy Scarf', costXp: 60 },
  { id: 'music_notes', nameTr: 'Müzik Notaları', nameEn: 'Music Notes', costXp: 75 },
  { id: 'crown', nameTr: 'Altın Taç', nameEn: 'Golden Crown', costXp: 110 },
];

export function getAvailableOgoStars(totalXp: number, shop: OgoShopState | undefined): number {
  const spent = shop?.spentXp || 0;
  return Math.max(0, totalXp - spent);
}

export function getOgoRoomById(id: string | undefined): OgoRoomItem {
  return OGO_ROOMS.find((r) => r.id === id) || OGO_ROOMS[0];
}
