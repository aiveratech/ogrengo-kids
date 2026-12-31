import { useState } from 'react';
import { Check, Lock, Star } from 'lucide-react';
import type { LearnerState, OgoShopState } from '../types';
import {
  OGO_ACCESSORIES,
  OGO_OUTFITS,
  OGO_ROOMS,
  getAvailableOgoStars,
  getOgoRoomById,
  type OgoOutfitId,
} from '../data/ogoShop';
import { OgoCharacter } from './OgoCharacter';

interface OgoShopPanelProps {
  state: LearnerState;
  onUpdateShop: (nextShop: OgoShopState) => void;
}

export function OgoShopPanel({ state, onUpdateShop }: OgoShopPanelProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [tab, setTab] = useState<'outfits' | 'rooms' | 'accessories'>('outfits');
  const shop = state.ogoShop;
  const availableStars = getAvailableOgoStars(state.totalXp, shop);
  const activeRoom = getOgoRoomById(shop.equippedRoom);
  const isDarkRoom = activeRoom.id === 'space';

  function handleUnlockOrEquipOutfit(id: OgoOutfitId, costXp: number) {
    if (shop.unlockedOutfits.includes(id)) {
      onUpdateShop({ ...shop, equippedOutfit: id });
      return;
    }
    if (availableStars < costXp) return;
    onUpdateShop({
      ...shop,
      unlockedOutfits: [...shop.unlockedOutfits, id],
      equippedOutfit: id,
      spentXp: shop.spentXp + costXp,
    });
  }

  function handleUnlockOrEquipRoom(id: string, costXp: number) {
    if (shop.unlockedRooms.includes(id)) {
      onUpdateShop({ ...shop, equippedRoom: id });
      return;
    }
    if (availableStars < costXp) return;
    onUpdateShop({
      ...shop,
      unlockedRooms: [...shop.unlockedRooms, id],
      equippedRoom: id,
      spentXp: shop.spentXp + costXp,
    });
  }

  function handleUnlockOrEquipAccessory(id: string, costXp: number) {
    if (shop.unlockedAccessories.includes(id)) {
      onUpdateShop({ ...shop, equippedAccessory: id });
      return;
    }
    if (availableStars < costXp) return;
    onUpdateShop({
      ...shop,
      unlockedAccessories: [...shop.unlockedAccessories, id],
      equippedAccessory: id,
      spentXp: shop.spentXp + costXp,
    });
  }

  return (
    <div className="space-y-5">
      {/* Live Preview Stage */}
      <div className={`rounded-3xl border border-[#DCE6F5] p-6 flex flex-col sm:flex-row items-center justify-between gap-6 ${activeRoom.bgClass}`}>
        <div className="flex items-center gap-5">
          <OgoCharacter
            variant={shop.equippedOutfit}
            accessory={shop.equippedAccessory}
            state="happy"
            size="xl"
            interactive
            uiLang={state.profile.uiLang}
            alt="Ogo"
          />
          <div className="space-y-1">
            <p className={`text-xs font-semibold ${isDarkRoom ? 'text-sky-200' : 'text-[#52678E]'}`}>
              {isTr ? 'Ogo’nun Dolabı ve Odası' : 'Ogo Wardrobe & Room'}
            </p>
            <h2 className={`font-display text-2xl font-bold ${isDarkRoom ? 'text-white' : 'text-[#0D2B6B]'}`}>
              {isTr
                ? OGO_OUTFITS.find((o) => o.id === shop.equippedOutfit)?.nameTr
                : OGO_OUTFITS.find((o) => o.id === shop.equippedOutfit)?.nameEn}
            </h2>
            <p className={`text-sm ${isDarkRoom ? 'text-sky-100/85' : 'text-[#52678E]'}`}>
              {isTr
                ? 'Derslerden kazandığın yıldızlarla yeni kostüm, oda ve aksesuar aç!'
                : 'Spend earned XP stars to unlock outfits, rooms, and accessories!'}
            </p>
          </div>
        </div>

        <div className="text-center sm:text-right shrink-0">
          <p className={`text-xs font-medium ${isDarkRoom ? 'text-sky-200' : 'text-[#52678E]'}`}>
            {isTr ? 'Harcanabilir Yıldız' : 'Available Stars'}
          </p>
          <p className={`font-display text-3xl font-bold tabular-nums inline-flex items-center gap-1.5 ${isDarkRoom ? 'text-[#FACC15]' : 'text-[#0D2B6B]'}`}>
            <Star className="w-6 h-6 text-[#FFAB45] fill-[#FFAB45]" />
            {availableStars}
          </p>
          <p className={`text-[11px] tabular-nums ${isDarkRoom ? 'text-sky-200/80' : 'text-[#52678E]'}`}>
            {isTr ? `Toplam ${state.totalXp} XP kazanıldı` : `${state.totalXp} total XP earned`}
          </p>
        </div>
      </div>

      {/* Category Switcher */}
      <div className="inline-flex p-1 bg-white border border-[#DCE6F5] rounded-2xl gap-1">
        {[
          { id: 'outfits' as const, label: isTr ? 'Kostümler' : 'Outfits' },
          { id: 'rooms' as const, label: isTr ? 'Odalar' : 'Rooms' },
          { id: 'accessories' as const, label: isTr ? 'Aksesuarlar' : 'Accessories' },
        ].map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setTab(t.id)}
            className={`min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
              tab === t.id ? 'bg-[#0D2B6B] text-white' : 'text-[#52678E] hover:text-[#0D2B6B]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'outfits' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {OGO_OUTFITS.map((item) => {
            const unlocked = shop.unlockedOutfits.includes(item.id);
            const equipped = shop.equippedOutfit === item.id;
            const canAfford = availableStars >= item.costXp;
            return (
              <div
                key={item.id}
                className={`bg-white rounded-3xl border p-5 flex flex-col justify-between gap-4 ${
                  equipped ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20' : 'border-[#DCE6F5]'
                }`}
              >
                <div className="flex flex-col items-center text-center gap-2">
                  <div className="w-24 h-24 rounded-2xl bg-[#F4F8FD] flex items-center justify-center">
                    <OgoCharacter variant={item.id} size="md" uiLang={state.profile.uiLang} alt={item.nameEn} />
                  </div>
                  <h3 className="font-display font-bold text-base text-[#0D2B6B]">
                    {isTr ? item.nameTr : item.nameEn}
                  </h3>
                  <p className="text-xs text-[#52678E]">{isTr ? item.descTr : item.descEn}</p>
                </div>
                <button
                  type="button"
                  disabled={!unlocked && !canAfford}
                  onClick={() => handleUnlockOrEquipOutfit(item.id, item.costXp)}
                  className={`w-full min-h-[42px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                    equipped
                      ? 'bg-[#EAF2FD] text-[#287CF5]'
                      : unlocked
                        ? 'bg-[#0D2B6B] text-white'
                        : 'bg-[#FFAB45] text-[#0D2B6B]'
                  }`}
                >
                  {equipped ? (
                    <>
                      <Check className="w-4 h-4" />
                      {isTr ? 'Seçili' : 'Equipped'}
                    </>
                  ) : unlocked ? (
                    isTr ? 'Kullan' : 'Equip'
                  ) : (
                    <>
                      <Lock className="w-3.5 h-3.5" />
                      {item.costXp} {isTr ? 'Yıldız' : 'Stars'}
                    </>
                  )}
                </button>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'rooms' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {OGO_ROOMS.map((room) => {
            const unlocked = shop.unlockedRooms.includes(room.id);
            const equipped = shop.equippedRoom === room.id;
            const canAfford = availableStars >= room.costXp;
            return (
              <div
                key={room.id}
                className={`bg-white rounded-3xl border p-4 flex flex-col justify-between gap-4 ${
                  equipped ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20' : 'border-[#DCE6F5]'
                }`}
              >
                <div className={`h-28 rounded-2xl border border-[#DCE6F5] flex items-center justify-center ${room.bgClass}`}>
                  <OgoCharacter variant={shop.equippedOutfit} size="sm" uiLang={state.profile.uiLang} alt={room.nameEn} />
                </div>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display font-bold text-sm text-[#0D2B6B]">
                    {isTr ? room.nameTr : room.nameEn}
                  </span>
                  <button
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => handleUnlockOrEquipRoom(room.id, room.costXp)}
                    className={`min-h-[38px] px-4 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap ${
                      equipped
                        ? 'bg-[#EAF2FD] text-[#287CF5]'
                        : unlocked
                          ? 'bg-[#0D2B6B] text-white'
                          : 'bg-[#FFAB45] text-[#0D2B6B]'
                    }`}
                  >
                    {equipped ? (isTr ? 'Seçili' : 'Active') : unlocked ? (isTr ? 'Seç' : 'Use') : `${room.costXp} ★`}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {tab === 'accessories' && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {OGO_ACCESSORIES.map((acc) => {
            const unlocked = shop.unlockedAccessories.includes(acc.id);
            const equipped = shop.equippedAccessory === acc.id;
            const canAfford = availableStars >= acc.costXp;
            return (
              <div
                key={acc.id}
                className={`bg-white rounded-3xl border p-4 flex flex-col justify-between gap-3 text-center ${
                  equipped ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20' : 'border-[#DCE6F5]'
                }`}
              >
                <div className="h-20 rounded-2xl bg-[#F4F8FD] flex items-center justify-center">
                  <OgoCharacter
                    variant={shop.equippedOutfit}
                    accessory={acc.id}
                    size="sm"
                    uiLang={state.profile.uiLang}
                    alt={acc.nameEn}
                  />
                </div>
                <p className="font-display font-bold text-xs text-[#0D2B6B]">
                  {isTr ? acc.nameTr : acc.nameEn}
                </p>
                <button
                  type="button"
                  disabled={!unlocked && !canAfford}
                  onClick={() => handleUnlockOrEquipAccessory(acc.id, acc.costXp)}
                  className={`w-full min-h-[36px] rounded-xl text-[11px] font-bold cursor-pointer disabled:opacity-50 ${
                    equipped
                      ? 'bg-[#EAF2FD] text-[#287CF5]'
                      : unlocked
                        ? 'bg-[#0D2B6B] text-white'
                        : 'bg-[#FFAB45] text-[#0D2B6B]'
                  }`}
                >
                  {equipped ? (isTr ? 'Takılı' : 'On') : unlocked ? (isTr ? 'Tak' : 'Wear') : `${acc.costXp} ★`}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
