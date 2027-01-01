import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Lock, Star } from 'lucide-react';
import type { LearnerState, OgoShopState } from '../types';
import {
  OGO_ACCESSORIES,
  OGO_OUTFITS,
  OGO_ROOMS,
  getAvailableOgoStars,
  getOgoRoomById,
  type OgoOutfitId,
  type OgoRoomId,
} from '../data/ogoShop';
import { playCelebrationSound, playTapSound } from '../lib/soundFx';
import { OgoCharacter } from './OgoCharacter';
import { AmbientParticles, AnimatedCounter, EASE_OUT_EXPO, SPRING_PLAYFUL } from './motion/MotionPrimitives';
import roomSky from '../assets/images/ogo_room_sky_1798754588425.webp';
import roomMeadow from '../assets/images/ogo_room_meadow_1798754587218.webp';
import roomBeach from '../assets/images/ogo_room_beach_1798754587943.webp';
import roomLibrary from '../assets/images/ogo_room_library_1798754587844.webp';
import roomSpace from '../assets/images/ogo_room_space_1798754588678.webp';
import roomCastle from '../assets/images/ogo_room_castle_1798754589680.webp';
import roomBedroom from '../assets/images/story_bg_bedroom_1798754069526.webp';
import roomClassroom from '../assets/images/story_bg_classroom_1798754069688.webp';

const ROOM_IMAGES: Record<OgoRoomId, string> = {
  sky: roomSky,
  meadow: roomMeadow,
  beach: roomBeach,
  library: roomLibrary,
  space: roomSpace,
  castle: roomCastle,
  bedroom: roomBedroom,
  classroom: roomClassroom,
};

interface OgoShopPanelProps {
  state: LearnerState;
  onUpdateShop: (nextShop: OgoShopState) => void;
}

export function OgoShopPanel({ state, onUpdateShop }: OgoShopPanelProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [tab, setTab] = useState<'outfits' | 'rooms' | 'accessories'>('outfits');
  const [brokenRooms, setBrokenRooms] = useState<Record<string, boolean>>({});
  const shop = state.ogoShop;
  const availableStars = getAvailableOgoStars(state.totalXp, shop);
  const activeRoom = getOgoRoomById(shop.equippedRoom);
  const activeRoomSrc = ROOM_IMAGES[activeRoom.id] || roomSky;
  const activeOutfit = OGO_OUTFITS.find((o) => o.id === shop.equippedOutfit) || OGO_OUTFITS[0];
  const activeAcc = OGO_ACCESSORIES.find((a) => a.id === shop.equippedAccessory) || OGO_ACCESSORIES[0];

  function handleUnlockOrEquipOutfit(id: OgoOutfitId, costXp: number) {
    if (shop.unlockedOutfits.includes(id)) {
      playTapSound();
      onUpdateShop({ ...shop, equippedOutfit: id });
      return;
    }
    if (availableStars < costXp) return;
    playCelebrationSound();
    onUpdateShop({
      ...shop,
      unlockedOutfits: [...shop.unlockedOutfits, id],
      equippedOutfit: id,
      spentXp: shop.spentXp + costXp,
    });
  }

  function handleUnlockOrEquipRoom(id: string, costXp: number) {
    if (shop.unlockedRooms.includes(id)) {
      playTapSound();
      onUpdateShop({ ...shop, equippedRoom: id });
      return;
    }
    if (availableStars < costXp) return;
    playCelebrationSound();
    onUpdateShop({
      ...shop,
      unlockedRooms: [...shop.unlockedRooms, id],
      equippedRoom: id,
      spentXp: shop.spentXp + costXp,
    });
  }

  function handleUnlockOrEquipAccessory(id: string, costXp: number) {
    if (shop.unlockedAccessories.includes(id)) {
      playTapSound();
      onUpdateShop({ ...shop, equippedAccessory: id });
      return;
    }
    if (availableStars < costXp) return;
    playCelebrationSound();
    onUpdateShop({
      ...shop,
      unlockedAccessories: [...shop.unlockedAccessories, id],
      equippedAccessory: id,
      spentXp: shop.spentXp + costXp,
    });
  }

  return (
    <div className="space-y-5">
      {/* Live Illustrated Dressing Room Stage */}
      <div className={`relative overflow-hidden rounded-3xl border border-[#DCE6F5] min-h-[260px] sm:min-h-[300px] shadow-md flex flex-col justify-between p-5 sm:p-7 ${activeRoom.bgClass}`}>
        <AnimatePresence mode="wait">
          {!brokenRooms[activeRoom.id] && (
            <motion.img
              key={activeRoom.id}
              src={activeRoomSrc}
              alt={isTr ? activeRoom.nameTr : activeRoom.nameEn}
              referrerPolicy="no-referrer"
              onError={() => setBrokenRooms((prev) => ({ ...prev, [activeRoom.id]: true }))}
              initial={{ opacity: 0, scale: 1.06 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: EASE_OUT_EXPO }}
              className="story-ken-burns absolute inset-0 w-full h-full object-cover pointer-events-none select-none"
            />
          )}
        </AnimatePresence>

        {/* Measured readability scrims */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#0B1120]/70 via-[#0B1120]/20 to-[#0B1120]/65 pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#0B1120]/45 via-transparent to-transparent pointer-events-none"
        />

        <AmbientParticles theme={activeRoom.ambient} />

        <div className="relative z-10 flex flex-col sm:flex-row items-center justify-between gap-6 my-auto">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            {/* Grounded Ogo standing on soft floor contact shadow */}
            <div className="relative flex flex-col items-center shrink-0">
              <div className="relative z-10">
                <OgoCharacter
                  variant={shop.equippedOutfit}
                  accessory={shop.equippedAccessory}
                  state="happy"
                  size="xl"
                  interactive
                  uiLang={state.profile.uiLang}
                  alt="Ogo"
                />
              </div>
              <span
                aria-hidden="true"
                className="w-24 h-4 -mt-3 rounded-full bg-black/35 blur-[5px]"
              />
            </div>

            <div className="space-y-1 max-w-sm">
              <p className="text-xs font-medium text-white/85">
                {isTr ? activeRoom.nameTr : activeRoom.nameEn}
                {activeAcc.id !== 'none' ? ` · ${isTr ? activeAcc.nameTr : activeAcc.nameEn}` : ''}
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-white drop-shadow-sm">
                {isTr ? activeOutfit.nameTr : activeOutfit.nameEn}
              </h2>
              <p className="text-sm text-white/85 leading-snug">
                {isTr ? activeOutfit.descTr : activeOutfit.descEn}
              </p>
            </div>
          </div>

          <div className="text-center sm:text-right shrink-0 bg-[#0B1120]/45 backdrop-blur-md border border-white/20 rounded-2xl px-4 py-3">
            <p className="text-[11px] font-medium text-white/80">
              {isTr ? 'Harcanabilir Yıldız' : 'Available Stars'}
            </p>
            <p className="font-display text-3xl font-bold tabular-nums inline-flex items-center gap-1.5 text-[#FACC15]">
              <Star className="w-6 h-6 text-[#FFAB45] fill-[#FFAB45]" />
              <AnimatedCounter value={availableStars} />
            </p>
            <p className="text-[11px] tabular-nums text-white/75">
              {isTr ? `Toplam ${state.totalXp} XP` : `${state.totalXp} total XP`}
            </p>
          </div>
        </div>
      </div>

      {/* Gliding Segmented Category Switcher */}
      <div className="inline-flex p-1 bg-white border border-[#DCE6F5] rounded-2xl gap-1 flex-wrap">
        {[
          { id: 'outfits' as const, label: isTr ? `Kostümler (${OGO_OUTFITS.length})` : `Outfits (${OGO_OUTFITS.length})` },
          { id: 'rooms' as const, label: isTr ? `Odalar (${OGO_ROOMS.length})` : `Rooms (${OGO_ROOMS.length})` },
          { id: 'accessories' as const, label: isTr ? `Aksesuarlar (${OGO_ACCESSORIES.length})` : `Accessories (${OGO_ACCESSORIES.length})` },
        ].map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => {
                playTapSound();
                setTab(t.id);
              }}
              className={`relative min-h-[40px] px-4 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-colors ${
                active ? 'text-white' : 'text-[#52678E] hover:text-[#0D2B6B]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="wardrobe-tab-pill"
                  transition={SPRING_PLAYFUL}
                  className="absolute inset-0 rounded-xl bg-[#0D2B6B]"
                />
              )}
              <span className="relative z-10">{t.label}</span>
            </button>
          );
        })}
      </div>

      <AnimatePresence mode="wait">
        {tab === 'outfits' && (
          <motion.div
            key="outfits"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4"
          >
            {OGO_OUTFITS.map((item) => {
              const unlocked = shop.unlockedOutfits.includes(item.id);
              const equipped = shop.equippedOutfit === item.id;
              const canAfford = availableStars >= item.costXp;
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -4 }}
                  transition={SPRING_PLAYFUL}
                  className={`bg-white rounded-3xl border p-4 flex flex-col justify-between gap-4 ${
                    equipped ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20 shadow-sm' : 'border-[#DCE6F5]'
                  }`}
                >
                  <div className="flex flex-col items-center text-center gap-2.5 pt-2">
                    <div className="w-24 h-24 rounded-2xl bg-[#F4F8FD] flex items-center justify-center">
                      <OgoCharacter variant={item.id} size="md" uiLang={state.profile.uiLang} alt={item.nameEn} />
                    </div>
                    <h3 className="font-display font-bold text-sm text-[#0D2B6B]">
                      {isTr ? item.nameTr : item.nameEn}
                    </h3>
                    <p className="text-xs text-[#52678E] leading-snug">{isTr ? item.descTr : item.descEn}</p>
                  </div>
                  <button
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => handleUnlockOrEquipOutfit(item.id, item.costXp)}
                    className={`w-full min-h-[40px] rounded-xl text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 tabular-nums transition-transform active:scale-[0.97] ${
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
                        {item.costXp} ★
                      </>
                    )}
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {tab === 'rooms' && (
          <motion.div
            key="rooms"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {OGO_ROOMS.map((room) => {
              const unlocked = shop.unlockedRooms.includes(room.id);
              const equipped = shop.equippedRoom === room.id;
              const canAfford = availableStars >= room.costXp;
              return (
                <motion.div
                  key={room.id}
                  whileHover={{ y: -4 }}
                  transition={SPRING_PLAYFUL}
                  className={`bg-white rounded-3xl border overflow-hidden flex flex-col justify-between ${
                    equipped ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20 shadow-sm' : 'border-[#DCE6F5]'
                  }`}
                >
                  <div className={`relative h-32 overflow-hidden flex items-end justify-center pb-1.5 ${room.bgClass}`}>
                    {!brokenRooms[room.id] && (
                      <img
                        src={ROOM_IMAGES[room.id]}
                        alt={isTr ? room.nameTr : room.nameEn}
                        referrerPolicy="no-referrer"
                        onError={() => setBrokenRooms((prev) => ({ ...prev, [room.id]: true }))}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                      />
                    )}
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none"
                    />
                    <div className="relative z-10 flex flex-col items-center">
                      <OgoCharacter variant={shop.equippedOutfit} accessory={shop.equippedAccessory} size="sm" uiLang={state.profile.uiLang} alt={room.nameEn} />
                      <span aria-hidden="true" className="w-10 h-2 -mt-2 rounded-full bg-black/35 blur-[3px]" />
                    </div>
                  </div>
                  <div className="p-3.5 space-y-2.5 flex-1 flex flex-col justify-between">
                    <div>
                      <h3 className="font-display font-bold text-sm text-[#0D2B6B]">
                        {isTr ? room.nameTr : room.nameEn}
                      </h3>
                      <p className="text-[11px] text-[#52678E] mt-0.5 leading-snug">
                        {isTr ? room.descTr : room.descEn}
                      </p>
                    </div>
                    <button
                      type="button"
                      disabled={!unlocked && !canAfford}
                      onClick={() => handleUnlockOrEquipRoom(room.id, room.costXp)}
                      className={`w-full min-h-[38px] px-4 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 whitespace-nowrap tabular-nums transition-transform active:scale-[0.97] ${
                        equipped
                          ? 'bg-[#EAF2FD] text-[#287CF5]'
                          : unlocked
                            ? 'bg-[#0D2B6B] text-white'
                            : 'bg-[#FFAB45] text-[#0D2B6B]'
                      }`}
                    >
                      {equipped ? (isTr ? 'Seçili' : 'Active') : unlocked ? (isTr ? 'Odaya Geç' : 'Enter') : `${room.costXp} ★`}
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}

        {tab === 'accessories' && (
          <motion.div
            key="accessories"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.24, ease: EASE_OUT_EXPO }}
            className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 xl:grid-cols-7 gap-3"
          >
            {OGO_ACCESSORIES.map((acc) => {
              const unlocked = shop.unlockedAccessories.includes(acc.id);
              const equipped = shop.equippedAccessory === acc.id;
              const canAfford = availableStars >= acc.costXp;
              return (
                <motion.div
                  key={acc.id}
                  whileHover={{ y: -4 }}
                  transition={SPRING_PLAYFUL}
                  className={`bg-white rounded-3xl border p-3.5 flex flex-col justify-between gap-3 text-center ${
                    equipped ? 'border-[#287CF5] ring-2 ring-[#287CF5]/20 shadow-sm' : 'border-[#DCE6F5]'
                  }`}
                >
                  <div className="h-24 rounded-2xl bg-[#F4F8FD] flex items-center justify-center pt-2">
                    <OgoCharacter
                      variant={shop.equippedOutfit}
                      accessory={acc.id}
                      size="sm"
                      uiLang={state.profile.uiLang}
                      alt={acc.nameEn}
                    />
                  </div>
                  <p className="font-display font-bold text-xs text-[#0D2B6B] leading-tight">
                    {isTr ? acc.nameTr : acc.nameEn}
                  </p>
                  <button
                    type="button"
                    disabled={!unlocked && !canAfford}
                    onClick={() => handleUnlockOrEquipAccessory(acc.id, acc.costXp)}
                    className={`w-full min-h-[36px] rounded-xl text-[11px] font-bold cursor-pointer disabled:opacity-50 tabular-nums transition-transform active:scale-[0.97] ${
                      equipped
                        ? 'bg-[#EAF2FD] text-[#287CF5]'
                        : unlocked
                          ? 'bg-[#0D2B6B] text-white'
                          : 'bg-[#FFAB45] text-[#0D2B6B]'
                    }`}
                  >
                    {equipped ? (isTr ? 'Takılı' : 'On') : unlocked ? (isTr ? 'Tak' : 'Wear') : `${acc.costXp} ★`}
                  </button>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
