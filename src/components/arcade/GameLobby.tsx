import { Play, Star, Trophy, Flame, CheckCircle2, Lock } from 'lucide-react';
import type { UILanguage } from '../../types';
import {
  ARCADE_DIFFICULTIES,
  ARCADE_GAMES,
  ARCADE_THEMES,
  computeArcadeTrophies,
  getTotalArcadeStars,
  type ArcadeDifficulty,
  type ArcadeGameId,
  type ArcadeProgress,
  type ArcadeThemeId,
} from '../../data/arcadeContent';
import { playTapSound } from '../../lib/soundFx';

interface GameLobbyProps {
  uiLang: UILanguage;
  difficulty: ArcadeDifficulty;
  theme: ArcadeThemeId;
  progress: ArcadeProgress;
  onChangeDifficulty: (d: ArcadeDifficulty) => void;
  onChangeTheme: (t: ArcadeThemeId) => void;
  onStartGame: (gameId: ArcadeGameId) => void;
}

function GameCoverArtwork({ gameId }: { gameId: ArcadeGameId }) {
  if (gameId === 'memory') {
    return (
      <svg viewBox="0 0 180 96" className="w-full h-full" aria-hidden="true">
        <rect x="0" y="0" width="180" height="96" rx="14" fill="#EAF2FD" />
        <g transform="rotate(-8 62 50)">
          <rect x="34" y="18" width="52" height="64" rx="10" fill="#0D2B6B" />
          <circle cx="60" cy="50" r="13" fill="#287CF5" fillOpacity="0.35" />
          <text x="60" y="56" textAnchor="middle" fill="#FFFFFF" fontSize="20" fontWeight="700">?</text>
        </g>
        <g transform="rotate(6 118 48)">
          <rect x="92" y="14" width="54" height="66" rx="10" fill="#FFFFFF" stroke="#287CF5" strokeWidth="2.5" />
          <circle cx="119" cy="40" r="14" fill="#FFAB45" fillOpacity="0.22" />
          <path d="M119 29 L123 37 L131 38 L125 44 L126 52 L119 48 L112 52 L113 44 L107 38 L115 37 Z" fill="#F59724" />
          <rect x="104" y="62" width="30" height="6" rx="3" fill="#287CF5" />
        </g>
      </svg>
    );
  }
  if (gameId === 'listen') {
    return (
      <svg viewBox="0 0 180 96" className="w-full h-full" aria-hidden="true">
        <rect x="0" y="0" width="180" height="96" rx="14" fill="#E6F9F9" />
        <circle cx="90" cy="48" r="34" fill="#19C6C5" fillOpacity="0.18" />
        <circle cx="90" cy="48" r="24" fill="#19C6C5" fillOpacity="0.28" />
        <path d="M62 52 C62 34 74 24 90 24 C106 24 118 34 118 52" fill="none" stroke="#0D2B6B" strokeWidth="6" strokeLinecap="round" />
        <rect x="55" y="48" width="14" height="24" rx="6" fill="#287CF5" />
        <rect x="111" y="48" width="14" height="24" rx="6" fill="#287CF5" />
        <path d="M84 44 L92 44 L98 38 L98 58 L92 52 L84 52 Z" fill="#0D2B6B" />
        <path d="M103 43 C106 46 106 50 103 53" fill="none" stroke="#0D2B6B" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    );
  }
  if (gameId === 'bubble_pop') {
    return (
      <svg viewBox="0 0 180 96" className="w-full h-full" aria-hidden="true">
        <rect x="0" y="0" width="180" height="96" rx="14" fill="#F0F9FF" />
        <circle cx="52" cy="52" r="21" fill="#38BDF8" fillOpacity="0.32" stroke="#0EA5E9" strokeWidth="2.5" />
        <ellipse cx="45" cy="44" rx="5" ry="3" fill="#FFFFFF" transform="rotate(-25 45 44)" />
        <circle cx="102" cy="40" r="25" fill="#FFAB45" fillOpacity="0.28" stroke="#F59724" strokeWidth="2.5" />
        <ellipse cx="93" cy="31" rx="6" ry="3.5" fill="#FFFFFF" transform="rotate(-25 93 31)" />
        <circle cx="142" cy="60" r="16" fill="#19C6C5" fillOpacity="0.32" stroke="#0D9488" strokeWidth="2.5" />
        <ellipse cx="137" cy="54" rx="4" ry="2.5" fill="#FFFFFF" transform="rotate(-25 137 54)" />
        <circle cx="78" cy="70" r="5" fill="#0EA5E9" fillOpacity="0.4" />
        <circle cx="128" cy="22" r="4" fill="#F59724" fillOpacity="0.5" />
      </svg>
    );
  }
  if (gameId === 'color_shape') {
    return (
      <svg viewBox="0 0 180 96" className="w-full h-full" aria-hidden="true">
        <rect x="0" y="0" width="180" height="96" rx="14" fill="#FFF4E5" />
        <circle cx="52" cy="50" r="22" fill="#EF4444" stroke="#B91C1C" strokeWidth="2.5" />
        <polygon points="94,24 118,70 70,70" fill="#FACC15" stroke="#CA8A04" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="118" y="28" width="38" height="38" rx="9" fill="#2563EB" stroke="#1D4ED8" strokeWidth="2.5" transform="rotate(8 137 47)" />
      </svg>
    );
  }
  if (gameId === 'missing_letter') {
    return (
      <svg viewBox="0 0 180 96" className="w-full h-full" aria-hidden="true">
        <rect x="0" y="0" width="180" height="96" rx="14" fill="#F5F3FF" />
        <rect x="26" y="28" width="38" height="42" rx="10" fill="#FFFFFF" stroke="#8B5CF6" strokeWidth="2.5" strokeDasharray="5 3" />
        <text x="45" y="55" textAnchor="middle" fill="#8B5CF6" fontSize="20" fontWeight="800">SH</text>
        <rect x="71" y="28" width="38" height="42" rx="10" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="2.5" />
        <text x="90" y="56" textAnchor="middle" fill="#0D2B6B" fontSize="22" fontWeight="800">E</text>
        <rect x="116" y="28" width="38" height="42" rx="10" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="2.5" />
        <text x="135" y="56" textAnchor="middle" fill="#0D2B6B" fontSize="22" fontWeight="800">P</text>
      </svg>
    );
  }
  if (gameId === 'sentence_builder') {
    return (
      <svg viewBox="0 0 180 96" className="w-full h-full" aria-hidden="true">
        <rect x="0" y="0" width="180" height="96" rx="14" fill="#F0FDF4" />
        <rect x="22" y="24" width="36" height="24" rx="8" fill="#16A34A" />
        <text x="40" y="40" textAnchor="middle" fill="#FFFFFF" fontSize="12" fontWeight="700">I</text>
        <rect x="64" y="24" width="50" height="24" rx="8" fill="#FFFFFF" stroke="#16A34A" strokeWidth="2" />
        <text x="89" y="40" textAnchor="middle" fill="#0D2B6B" fontSize="12" fontWeight="700">like</text>
        <rect x="120" y="24" width="40" height="24" rx="8" fill="#FFFFFF" stroke="#BBF7D0" strokeWidth="2" />
        <text x="140" y="40" textAnchor="middle" fill="#16A34A" fontSize="12" fontWeight="700">red</text>
        <rect x="44" y="56" width="92" height="16" rx="8" fill="#DCFCE7" stroke="#86EFAC" strokeWidth="1.5" strokeDasharray="4 3" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 180 96" className="w-full h-full" aria-hidden="true">
      <rect x="0" y="0" width="180" height="96" rx="14" fill="#FDF2F8" />
      <rect x="26" y="48" width="58" height="32" rx="10" fill="#EAF2FD" stroke="#287CF5" strokeWidth="2.5" />
      <rect x="96" y="48" width="58" height="32" rx="10" fill="#FFF4E5" stroke="#F59724" strokeWidth="2.5" />
      <circle cx="55" cy="30" r="11" fill="#287CF5" />
      <path d="M55 41 L55 48" stroke="#287CF5" strokeWidth="2.5" strokeDasharray="3 2" />
      <rect x="114" y="19" width="22" height="22" rx="6" fill="#F59724" />
      <path d="M125 41 L125 48" stroke="#F59724" strokeWidth="2.5" strokeDasharray="3 2" />
      <text x="55" y="68" textAnchor="middle" fill="#0D2B6B" fontSize="11" fontWeight="700">A</text>
      <text x="125" y="68" textAnchor="middle" fill="#0D2B6B" fontSize="11" fontWeight="700">B</text>
    </svg>
  );
}

export function GameLobby({
  uiLang,
  difficulty,
  theme,
  progress,
  onChangeDifficulty,
  onChangeTheme,
  onStartGame,
}: GameLobbyProps) {
  const isTr = uiLang === 'tr';
  const totalStars = getTotalArcadeStars(progress);
  const maxStars = ARCADE_GAMES.length * 3;
  const trophies = computeArcadeTrophies(progress);
  const unlockedTrophies = trophies.filter((t) => t.unlocked).length;

  return (
    <div className="space-y-6">
      {/* Arcade Summary Strip + Settings */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl bg-[#FFF7E6] border border-[#FDE68A] p-3.5 sm:p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#F59724] shrink-0">
              <Star className="w-5 h-5 fill-[#FACC15]" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold text-[#0D2B6B] tabular-nums leading-tight">
                {totalStars} <span className="text-xs font-medium text-[#52678E]">/ {maxStars}</span>
              </p>
              <p className="text-xs text-[#52678E] truncate">{isTr ? 'Toplam Yıldız' : 'Total Stars'}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#EAF2FD] border border-[#BFDBFE] p-3.5 sm:p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#287CF5] shrink-0">
              <Trophy className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold text-[#0D2B6B] tabular-nums leading-tight">
                {unlockedTrophies} <span className="text-xs font-medium text-[#52678E]">/ {trophies.length}</span>
              </p>
              <p className="text-xs text-[#52678E] truncate">{isTr ? 'Kupa Rozeti' : 'Trophies'}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#FEF2F2] border border-[#FECACA] p-3.5 sm:p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#EF4444] shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold text-[#0D2B6B] tabular-nums leading-tight">
                {progress.bestCombo}×
              </p>
              <p className="text-xs text-[#52678E] truncate">{isTr ? 'En İyi Seri' : 'Best Streak'}</p>
            </div>
          </div>

          <div className="rounded-2xl bg-[#E6F9F9] border border-[#99F6E4] p-3.5 sm:p-4 flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-[#0D9488] shrink-0">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="font-display text-xl font-bold text-[#0D2B6B] tabular-nums leading-tight">
                {progress.dailySessions}
              </p>
              <p className="text-xs text-[#52678E] truncate">{isTr ? 'Bugünkü Oyun' : 'Played Today'}</p>
            </div>
          </div>
        </div>

        {/* Difficulty & Theme Pack Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-1 border-t border-[#DCE6F5]/80">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-semibold text-[#52678E] mr-1">
              {isTr ? 'Seviye:' : 'Level:'}
            </span>
            <div className="inline-flex p-1 bg-[#F4F8FD] rounded-xl gap-1">
              {ARCADE_DIFFICULTIES.map((d) => {
                const active = difficulty === d.id;
                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      onChangeDifficulty(d.id);
                    }}
                    className={`min-h-[36px] px-3.5 rounded-lg text-xs font-bold cursor-pointer whitespace-nowrap transition-colors ${
                      active
                        ? 'bg-[#0D2B6B] text-white'
                        : 'text-[#52678E] hover:text-[#0D2B6B]'
                    }`}
                  >
                    {isTr ? d.labelTr : d.labelEn}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs font-semibold text-[#52678E] mr-1">
              {isTr ? 'Tema:' : 'Theme:'}
            </span>
            {ARCADE_THEMES.map((t) => {
              const active = theme === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onChangeTheme(t.id);
                  }}
                  className={`min-h-[34px] px-3 rounded-lg text-xs font-semibold cursor-pointer whitespace-nowrap border transition-colors ${
                    active
                      ? 'bg-[#EAF2FD] border-[#287CF5] text-[#0D2B6B]'
                      : 'bg-white border-[#DCE6F5] text-[#52678E] hover:text-[#0D2B6B] hover:bg-[#F4F8FD]'
                  }`}
                >
                  {isTr ? t.labelTr : t.labelEn}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 7-Game Tactile Card Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {ARCADE_GAMES.map((meta) => {
          const rec = progress.records[meta.id];
          const stars = rec?.bestStars || 0;
          const recordLabel = rec
            ? `${isTr ? meta.defaultTargetTr : meta.defaultTargetEn}: ${rec.bestScore}`
            : isTr
              ? 'Henüz oynanmadı'
              : 'Not played yet';

          return (
            <button
              key={meta.id}
              type="button"
              onClick={() => {
                playTapSound();
                onStartGame(meta.id);
              }}
              className="group text-left bg-white rounded-3xl border border-[#DCE6F5] hover:border-[#287CF5] p-4 flex flex-col gap-3.5 cursor-pointer transition-all duration-150 hover:-translate-y-0.5 hover:shadow-sm focus-visible:outline-2 focus-visible:outline-[#287CF5]"
            >
              <div className="w-full h-24 rounded-2xl overflow-hidden">
                <GameCoverArtwork gameId={meta.id} />
              </div>

              <div className="space-y-1 flex-1">
                <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#52678E]">
                  <span className="truncate">{isTr ? meta.skillTr : meta.skillEn}</span>
                  <span className="inline-flex items-center gap-0.5 shrink-0" aria-label={`${stars} / 3`}>
                    {[0, 1, 2].map((idx) => (
                      <Star
                        key={idx}
                        className={`w-3.5 h-3.5 ${
                          idx < stars ? 'text-[#F59724] fill-[#FACC15]' : 'text-[#DCE6F5]'
                        }`}
                      />
                    ))}
                  </span>
                </div>

                <h3 className="font-display text-lg font-bold text-[#0D2B6B] group-hover:text-[#287CF5] transition-colors">
                  {isTr ? meta.titleTr : meta.titleEn}
                </h3>
                <p className="text-xs text-[#52678E] leading-relaxed">
                  {isTr ? meta.taglineTr : meta.taglineEn}
                </p>
              </div>

              <div className="pt-2 border-t border-[#DCE6F5]/70 flex items-center justify-between gap-2">
                <span className="text-xs font-medium text-[#52678E] tabular-nums truncate">
                  {recordLabel}
                </span>
                <span
                  className="min-h-[36px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 text-white shrink-0 transition-transform group-hover:scale-[1.03]"
                  style={{ backgroundColor: meta.accent }}
                >
                  <Play className="w-3.5 h-3.5 fill-white" />
                  {isTr ? 'Oyna' : 'Play'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Real Achievement Trophy Shelf */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
              {isTr ? 'Oyun Kupaları' : 'Arcade Trophies'}
            </h2>
            <p className="text-xs text-[#52678E] mt-0.5">
              {isTr
                ? `${unlockedTrophies} / ${trophies.length} kupa kazanıldı · Oynadıkça otomatik açılır`
                : `${unlockedTrophies} / ${trophies.length} unlocked · Earned as you play`}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {trophies.map((trophy) => (
            <div
              key={trophy.id}
              className={`rounded-2xl border p-3.5 flex items-center gap-3 ${
                trophy.unlocked
                  ? 'bg-[#F4F8FD] border-[#DCE6F5]'
                  : 'bg-white border-dashed border-[#DCE6F5] opacity-75'
              }`}
            >
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: trophy.unlocked ? `${trophy.color}20` : '#F1F5F9',
                  color: trophy.unlocked ? trophy.color : '#94A3B8',
                }}
              >
                {trophy.unlocked ? <Trophy className="w-5 h-5" /> : <Lock className="w-4 h-4" />}
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <p className="font-display text-sm font-bold text-[#0D2B6B] truncate">
                    {isTr ? trophy.titleTr : trophy.titleEn}
                  </p>
                  <span className="text-[11px] font-semibold text-[#52678E] tabular-nums shrink-0">
                    {trophy.progressText}
                  </span>
                </div>
                <p className="text-[11px] text-[#52678E] truncate">
                  {isTr ? trophy.descTr : trophy.descEn}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
