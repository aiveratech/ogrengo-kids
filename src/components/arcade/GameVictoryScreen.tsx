import { useEffect, useState } from 'react';
import { RotateCcw, ArrowLeft, Star, Trophy, Flame, Clock, Target } from 'lucide-react';
import type { UILanguage } from '../../types';
import { OgoCharacter, type OgoVariant } from '../OgoCharacter';
import { playStarSound } from '../../lib/soundFx';

interface GameVictoryScreenProps {
  uiLang: UILanguage;
  gameTitle: string;
  stars: number; // 1..3
  primaryStatLabel: string;
  primaryStatValue: string;
  scorePoints: number;
  bestCombo: number;
  elapsedSeconds: number;
  isNewRecord: boolean;
  ogoVariant?: OgoVariant;
  ogoAccessory?: string;
  onPlayAgain: () => void;
  onBackToLobby: () => void;
}

export function GameVictoryScreen({
  uiLang,
  gameTitle,
  stars,
  primaryStatLabel,
  primaryStatValue,
  scorePoints,
  bestCombo,
  elapsedSeconds,
  isNewRecord,
  ogoVariant = 'default',
  ogoAccessory = 'none',
  onPlayAgain,
  onBackToLobby,
}: GameVictoryScreenProps) {
  const isTr = uiLang === 'tr';
  const [revealedStars, setRevealedStars] = useState(0);

  useEffect(() => {
    setRevealedStars(0);
    const timers: number[] = [];
    for (let i = 0; i < stars; i += 1) {
      const t = window.setTimeout(() => {
        setRevealedStars(i + 1);
        playStarSound(i);
      }, 220 + i * 240);
      timers.push(t);
    }
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, [stars]);

  const headline =
    stars === 3
      ? isTr
        ? 'Muhteşem Performans!'
        : 'Outstanding Round!'
      : stars === 2
        ? isTr
          ? 'Harika İlerleme!'
          : 'Awesome Progress!'
        : isTr
          ? 'Güzel Başlangıç!'
          : 'Great Try!';

  const formattedTime =
    elapsedSeconds >= 60
      ? `${Math.floor(elapsedSeconds / 60)}dk ${elapsedSeconds % 60}sn`
      : `${elapsedSeconds}${isTr ? 'sn' : 's'}`;

  return (
    <div className="game-pop-in bg-white rounded-3xl border border-[#DCE6F5] p-6 sm:p-8 max-w-xl mx-auto text-center space-y-6">
      {/* Mascot + Title */}
      <div className="flex flex-col items-center gap-3">
        <OgoCharacter
          variant={ogoVariant}
          accessory={ogoAccessory}
          state={stars >= 2 ? 'celebrating' : 'encouraging'}
          size="lg"
          uiLang={uiLang}
          alt="Ogo"
        />

        <div className="space-y-1">
          <p className="text-xs font-medium text-[#52678E]">
            {gameTitle}
            {isNewRecord ? (isTr ? ' · Yeni Rekor' : ' · New Record') : ''}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#0D2B6B]">
            {headline}
          </h2>
        </div>
      </div>

      {/* 3-Star Mastery Reveal */}
      <div className="flex items-center justify-center gap-3 py-1" aria-label={`${stars} / 3`}>
        {[0, 1, 2].map((idx) => {
          const earned = idx < stars;
          const visible = idx < revealedStars;
          const isCenter = idx === 1;
          return (
            <div
              key={idx}
              className={`flex items-center justify-center rounded-2xl border transition-colors duration-200 ${
                isCenter ? 'w-16 h-16 -translate-y-1.5' : 'w-14 h-14'
              } ${
                earned && visible
                  ? 'bg-[#FFF7E6] border-[#FFAB45] game-star-reveal'
                  : 'bg-[#F4F8FD] border-[#DCE6F5]'
              }`}
            >
              <Star
                className={`${isCenter ? 'w-9 h-9' : 'w-7 h-7'} ${
                  earned && visible ? 'text-[#F59724] fill-[#FACC15]' : 'text-[#CBD5E1]'
                }`}
              />
            </div>
          );
        })}
      </div>

      {/* New Record Highlight (clean inline row, no pill spam) */}
      {isNewRecord && (
        <div className="inline-flex items-center gap-2 text-sm font-semibold text-[#B45309]">
          <Trophy className="w-4 h-4 text-[#F59724]" />
          <span>{isTr ? 'Bu oyundaki en iyi skorunu kırdın' : 'You beat your personal best score'}</span>
        </div>
      )}

      {/* Clean Tabular Stats Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
        <div className="rounded-2xl bg-[#F4F8FD] p-3.5 text-center space-y-0.5">
          <Target className="w-4 h-4 mx-auto text-[#287CF5]" />
          <p className="font-display text-lg font-bold text-[#0D2B6B] tabular-nums">{primaryStatValue}</p>
          <p className="text-[11px] font-medium text-[#52678E]">{primaryStatLabel}</p>
        </div>

        <div className="rounded-2xl bg-[#F4F8FD] p-3.5 text-center space-y-0.5">
          <Star className="w-4 h-4 mx-auto text-[#F59724]" />
          <p className="font-display text-lg font-bold text-[#0D2B6B] tabular-nums">+{scorePoints}</p>
          <p className="text-[11px] font-medium text-[#52678E]">{isTr ? 'Oyun Puanı' : 'Points'}</p>
        </div>

        <div className="rounded-2xl bg-[#F4F8FD] p-3.5 text-center space-y-0.5">
          <Flame className="w-4 h-4 mx-auto text-[#EF4444]" />
          <p className="font-display text-lg font-bold text-[#0D2B6B] tabular-nums">{bestCombo}×</p>
          <p className="text-[11px] font-medium text-[#52678E]">{isTr ? 'En İyi Seri' : 'Best Streak'}</p>
        </div>

        <div className="rounded-2xl bg-[#F4F8FD] p-3.5 text-center space-y-0.5">
          <Clock className="w-4 h-4 mx-auto text-[#19C6C5]" />
          <p className="font-display text-lg font-bold text-[#0D2B6B] tabular-nums">{formattedTime}</p>
          <p className="text-[11px] font-medium text-[#52678E]">{isTr ? 'Süre' : 'Time'}</p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 pt-1">
        <button
          type="button"
          onClick={onPlayAgain}
          className="min-h-[48px] px-6 rounded-2xl bg-[#FFAB45] hover:bg-[#F59724] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
        >
          <RotateCcw className="w-4 h-4" />
          {isTr ? 'Tekrar Oyna' : 'Play Again'}
        </button>
        <button
          type="button"
          onClick={onBackToLobby}
          className="min-h-[48px] px-6 rounded-2xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] font-display font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer transition-colors whitespace-nowrap"
        >
          <ArrowLeft className="w-4 h-4" />
          {isTr ? 'Oyun Salonuna Dön' : 'Back to Arcade'}
        </button>
      </div>
    </div>
  );
}
