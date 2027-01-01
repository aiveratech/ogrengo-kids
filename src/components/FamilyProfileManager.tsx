import { useState } from 'react';
import { Plus, Check, Trash2, Users, RefreshCw } from 'lucide-react';
import type { AgeGroup, FamilyProfileMeta, LearnerState, TeacherId } from '../types';
import { MAX_FAMILY_PROFILES, getProfileQuickStats } from '../lib/familyProfiles';
import { saveCloudFamilyProfiles } from '../lib/api';
import { TEACHERS } from '../data/assets';

interface FamilyProfileManagerProps {
  activeState: LearnerState;
  profiles: FamilyProfileMeta[];
  activeProfileId: string;
  onSwitch: (profileId: string) => void;
  onAdd: (input: { name: string; ageGroup: AgeGroup; preferredTeacher: TeacherId }) => void;
  onRemove: (profileId: string) => void;
}

export function FamilyProfileManager({
  activeState,
  profiles,
  activeProfileId,
  onSwitch,
  onAdd,
  onRemove,
}: FamilyProfileManagerProps) {
  const isTr = activeState.profile.uiLang === 'tr';
  const allowedProfiles = activeState.subscriptionTier === 'pro' ? MAX_FAMILY_PROFILES : 1;
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState('');
  const [ageGroup, setAgeGroup] = useState<AgeGroup>('child');
  const [teacher, setTeacher] = useState<TeacherId>('ogo');
  const [confirmRemoveId, setConfirmRemoveId] = useState<string | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncMsg, setSyncMsg] = useState('');

  async function handleCloudSync() {
    setSyncing(true);
    setSyncMsg('');
    try {
      const payload = profiles.map((p) => {
        const stats = getProfileQuickStats(p.id, activeState);
        return {
          clientProfileId: p.id,
          name: p.name,
          ageGroup: p.ageGroup,
          preferredTeacher: p.preferredTeacher,
          accentColor: p.accentColor,
          totalXp: stats.totalXp,
          streak: stats.streak,
          completedLessons: stats.completedLessons,
        };
      });
      const res = await saveCloudFamilyProfiles(payload);
      if (res.configured && res.ok) {
        setSyncMsg(isTr ? `${res.savedCount} profil buluta eşitlendi.` : `${res.savedCount} profiles synced to cloud.`);
      } else if (res.migrationPending) {
        setSyncMsg(
          isTr
            ? 'Bulut tablosu hazır değil (012 migrasyonu uygulanmadı). Profiller cihazda güvende.'
            : 'Cloud table pending migration (012). Profiles remain safely stored on this device.'
        );
      } else {
        setSyncMsg(
          isTr
            ? 'Bulut bağlantısı şu an kapalı; profiller bu cihazda güvenle saklanıyor.'
            : 'Cloud sync is not configured right now; profiles are safely stored on this device.'
        );
      }
    } catch {
      setSyncMsg(
        isTr
          ? 'Şu an buluta ulaşılamadı; profiller cihazda saklanmaya devam ediyor.'
          : 'Could not reach cloud right now; profiles remain stored on this device.'
      );
    } finally {
      setSyncing(false);
    }
  }

  function handleCreate() {
    if (!name.trim()) return;
    onAdd({ name: name.trim(), ageGroup, preferredTeacher: teacher });
    setName('');
    setAdding(false);
  }

  return (
    <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#EAF2FD] text-[#287CF5] flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
              {isTr ? 'Aile Profilleri' : 'Family Profiles'}
            </h2>
            <p className="text-xs text-[#52678E] tabular-nums">
              {profiles.length} / {allowedProfiles}{' '}
              {isTr
                ? `çocuk profili · ${
                    activeState.subscriptionTier === 'pro'
                      ? 'Her kardeşin kendi ilerlemesi ve Ogo dolabı ayrı saklanır.'
                      : '4 çocuk profili Aile (Pro) planıyla açılır.'
                  }`
                : `profiles · ${
                    activeState.subscriptionTier === 'pro'
                      ? 'Each sibling keeps independent progress and Ogo wardrobe.'
                      : 'Upgrade to Family (Pro) to unlock up to 4 child profiles.'
                  }`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
          <button
            type="button"
            disabled={syncing}
            onClick={() => void handleCloudSync()}
            className="min-h-[42px] px-3.5 rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            {isTr ? 'Buluta Eşitle' : 'Sync Cloud'}
          </button>
          {profiles.length < allowedProfiles && !adding && (
            <button
              type="button"
              onClick={() => setAdding(true)}
              className="min-h-[42px] px-4 rounded-xl bg-[#287CF5] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              {isTr ? 'Yeni Profil Ekle' : 'Add Child Profile'}
            </button>
          )}
        </div>
      </div>

      {syncMsg && (
        <p className="text-xs font-medium text-[#52678E] bg-[#F4F8FD] border border-[#DCE6F5] rounded-xl px-3.5 py-2.5">
          {syncMsg}
        </p>
      )}

      {adding && (
        <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-3">
          <p className="font-display font-bold text-sm text-[#0D2B6B]">
            {isTr ? 'Yeni Çocuk Profili Oluştur' : 'Create New Child Profile'}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isTr ? 'Çocuğun adı (örn: Ela)' : 'Child name'}
              className="min-h-[42px] px-3.5 rounded-xl border border-[#DCE6F5] bg-white text-sm"
            />
            <select
              value={ageGroup}
              onChange={(e) => setAgeGroup(e.target.value as AgeGroup)}
              className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-white text-sm"
            >
              <option value="child">{isTr ? 'Çocuk (5–7 yaş)' : 'Child (5–7)'}</option>
              <option value="teen">{isTr ? 'Genç (8–14)' : 'Teen (8–14)'}</option>
              <option value="adult">{isTr ? 'Yetişkin' : 'Adult'}</option>
            </select>
            <select
              value={teacher}
              onChange={(e) => setTeacher(e.target.value as TeacherId)}
              className="min-h-[42px] px-3 rounded-xl border border-[#DCE6F5] bg-white text-sm"
            >
              {(['ogo', 'emma', 'alex'] as TeacherId[]).map((tid) => (
                <option key={tid} value={tid}>{TEACHERS[tid].name}</option>
              ))}
            </select>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={!name.trim()}
              onClick={handleCreate}
              className="min-h-[40px] px-4 rounded-xl bg-[#0D2B6B] text-white text-xs font-bold cursor-pointer disabled:opacity-50"
            >
              {isTr ? 'Oluştur ve Geç' : 'Create & Switch'}
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="min-h-[40px] px-3 rounded-xl text-xs font-semibold text-[#52678E] cursor-pointer"
            >
              {isTr ? 'Vazgeç' : 'Cancel'}
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {profiles.map((p) => {
          const isActive = p.id === activeProfileId;
          const stats = getProfileQuickStats(p.id, activeState);
          return (
            <div
              key={p.id}
              className={`rounded-2xl border p-4 flex flex-col justify-between gap-4 ${
                isActive ? 'bg-[#EAF2FD]/50 border-[#287CF5]' : 'bg-white border-[#DCE6F5]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className="w-11 h-11 rounded-2xl text-white font-display font-bold text-base flex items-center justify-center shrink-0"
                    style={{ backgroundColor: p.accentColor }}
                  >
                    {p.name.slice(0, 1).toUpperCase()}
                  </div>
                  <div className="min-w-0">
                    <p className="font-display font-bold text-base text-[#0D2B6B] truncate">{p.name}</p>
                    <p className="text-xs text-[#52678E] tabular-nums">
                      {stats.totalXp} XP · {stats.streak} {isTr ? 'gün seri' : 'd streak'} · {stats.completedLessons} {isTr ? 'ders' : 'lessons'}
                    </p>
                  </div>
                </div>
                {isActive && (
                  <span className="text-xs font-bold text-[#287CF5] inline-flex items-center gap-1 shrink-0">
                    <Check className="w-3.5 h-3.5" />
                    {isTr ? 'Aktif' : 'Active'}
                  </span>
                )}
              </div>

              <div className="flex items-center justify-between gap-2">
                {!isActive ? (
                  <button
                    type="button"
                    onClick={() => onSwitch(p.id)}
                    className="min-h-[38px] px-4 rounded-xl bg-[#0D2B6B] text-white text-xs font-bold cursor-pointer"
                  >
                    {isTr ? 'Bu Profile Geç' : 'Switch Profile'}
                  </button>
                ) : (
                  <span className="text-xs text-[#52678E]">
                    {isTr ? 'Şu an açık' : 'Currently active'}
                  </span>
                )}

                {profiles.length > 1 && (
                  confirmRemoveId === p.id ? (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onRemove(p.id);
                          setConfirmRemoveId(null);
                        }}
                        className="min-h-[34px] px-2.5 rounded-lg bg-[#DC2626] text-white text-[11px] font-bold cursor-pointer"
                      >
                        {isTr ? 'Sil' : 'Delete'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmRemoveId(null)}
                        className="min-h-[34px] px-2 rounded-lg text-[11px] text-[#52678E] cursor-pointer"
                      >
                        {isTr ? 'İptal' : 'Cancel'}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmRemoveId(p.id)}
                      className="min-w-[36px] min-h-[36px] rounded-xl text-[#52678E] hover:text-[#DC2626] flex items-center justify-center cursor-pointer"
                      aria-label={isTr ? 'Profili sil' : 'Remove profile'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
