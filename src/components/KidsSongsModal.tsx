import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Music, Play, Square, X, Volume2, VolumeX } from 'lucide-react';
import type { UILanguage } from '../types';
import { KIDS_SONGS, type KidsSong } from '../data/kidsSongs';
import { playKidsSong, stopKidsSong } from '../lib/songPlayer';
import { speakEnglish, stopAllSpeech } from '../lib/speech';
import { isSoundFxEnabled, playTapSound, setSoundFxEnabled, subscribeSoundFx } from '../lib/soundFx';
import { WordIllustration } from './WordIllustration';
import { AmbientParticles, SPRING_PLAYFUL } from './motion/MotionPrimitives';

interface KidsSongsModalProps {
  uiLang: UILanguage;
  initialSongId?: string;
  onClose: () => void;
}

export function KidsSongsModal({ uiLang, initialSongId, onClose }: KidsSongsModalProps) {
  const isTr = uiLang === 'tr';
  const [selectedSong, setSelectedSong] = useState<KidsSong>(() => {
    return KIDS_SONGS.find((s) => s.id === initialSongId) || KIDS_SONGS[0];
  });
  const [playing, setPlaying] = useState(false);
  const [activeLine, setActiveLine] = useState<number | null>(null);
  const [progressRatio, setProgressRatio] = useState(0);
  const [beatIdx, setBeatIdx] = useState(0);
  const [slowMode, setSlowMode] = useState(false);
  const [showTr, setShowTr] = useState(true);
  const [sfxOn, setSfxOn] = useState<boolean>(() => isSoundFxEnabled());

  useEffect(() => {
    const unsub = subscribeSoundFx(setSfxOn);
    return () => {
      unsub();
      stopKidsSong();
      stopAllSpeech();
    };
  }, []);

  function handleStop() {
    stopKidsSong();
    setPlaying(false);
    setActiveLine(null);
    setProgressRatio(0);
  }

  function handlePlay(song: KidsSong = selectedSong) {
    stopAllSpeech();
    setPlaying(true);
    setActiveLine(0);
    setProgressRatio(0);
    playKidsSong(
      {
        bpm: song.bpm,
        melody: song.melody,
        bassNotes: song.bassNotes,
        tempoScale: slowMode ? 0.8 : 1,
      },
      {
        onLineChange: (idx) => setActiveLine(idx),
        onBeat: (b) => setBeatIdx(b),
        onProgress: (ratio) => setProgressRatio(ratio),
        onComplete: () => {
          setPlaying(false);
          setActiveLine(null);
          setProgressRatio(1);
        },
      }
    );
  }

  function handleSelectSong(song: KidsSong) {
    playTapSound();
    handleStop();
    setSelectedSong(song);
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={isTr ? 'Melodili Çocuk Şarkıları' : 'Kids Sing-Along Songs'}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={SPRING_PLAYFUL}
        className="bg-white rounded-3xl border border-[#DCE6F5] w-full max-w-4xl max-h-[92vh] overflow-hidden flex flex-col shadow-xl"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-[#DCE6F5] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-2xl bg-[#FFF4E5] flex items-center justify-center text-[#F59724] shrink-0">
              <Music className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold text-[#0D2B6B] truncate">
                {isTr ? 'Melodili Çocuk Şarkıları' : 'Sing-Along Songs'}
              </h2>
              <p className="text-xs text-[#52678E] truncate">
                {isTr
                  ? `${KIDS_SONGS.length} özgün melodi · Marimba ve ritim eşliğinde söyle`
                  : `${KIDS_SONGS.length} original melodies · Sing with marimba rhythm`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                const next = !sfxOn;
                setSoundFxEnabled(next);
                if (!next && playing) handleStop();
              }}
              aria-label={isTr ? 'Müzik sesini aç veya kapat' : 'Toggle audio'}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#0D2B6B] cursor-pointer"
            >
              {sfxOn ? <Volume2 className="w-4 h-4 text-[#287CF5]" /> : <VolumeX className="w-4 h-4 text-[#94A3B8]" />}
            </button>
            <button
              type="button"
              onClick={() => {
                handleStop();
                stopAllSpeech();
                onClose();
              }}
              aria-label={isTr ? 'Kapat' : 'Close'}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body: Responsive Split (Song Shelf + Active Player) */}
        <div className="grid grid-cols-1 md:grid-cols-12 flex-1 min-h-0 overflow-y-auto">
          {/* Song Shelf */}
          <div className="md:col-span-5 border-b md:border-b-0 md:border-r border-[#DCE6F5] p-3.5 sm:p-4 space-y-2 md:overflow-y-auto">
            {KIDS_SONGS.map((song, idx) => {
              const active = selectedSong.id === song.id;
              return (
                <button
                  key={song.id}
                  type="button"
                  onClick={() => handleSelectSong(song)}
                  className={`w-full text-left p-3 rounded-2xl border flex items-center gap-3 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#EAF2FD] border-[#287CF5]'
                      : 'bg-white border-[#DCE6F5] hover:bg-[#F4F8FD]'
                  }`}
                >
                  <span
                    className="w-9 h-9 rounded-xl flex items-center justify-center font-display font-bold text-xs text-white shrink-0 tabular-nums"
                    style={{ backgroundColor: song.accentColor }}
                  >
                    {idx + 1}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="font-display font-bold text-sm text-[#0D2B6B] truncate">
                      {isTr ? song.titleTr : song.titleEn}
                    </p>
                    <p className="text-[11px] text-[#52678E] truncate">
                      {isTr ? song.themeTr : song.themeEn} · {song.bpm} BPM
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Active Karaoke Sing-Along Stage */}
          <div className="md:col-span-7 p-4 sm:p-6 space-y-5 flex flex-col justify-between">
            <div className="space-y-4">
              {/* Stage Banner */}
              <div
                className="relative overflow-hidden rounded-3xl border border-[#DCE6F5] p-5 space-y-4"
                style={{ backgroundColor: selectedSong.bgTone }}
              >
                <AmbientParticles theme="notes" active={playing} />
                <div className="relative z-10 flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-medium text-[#52678E]">
                      {isTr ? selectedSong.themeTr : selectedSong.themeEn} · {selectedSong.bpm} BPM
                    </p>
                    <h3 className="font-display text-2xl font-bold text-[#0D2B6B] leading-tight">
                      {isTr ? selectedSong.titleTr : selectedSong.titleEn}
                    </h3>
                  </div>

                  {/* Visual beat bars while playing */}
                  <div className="flex items-end gap-1.5 h-8 shrink-0" aria-hidden="true">
                    {[0, 1, 2, 3].map((b) => {
                      const lit = playing && beatIdx % 4 === b;
                      return (
                        <motion.span
                          key={b}
                          animate={{
                            scaleY: lit ? 1 : playing ? 0.52 : 0.36,
                            opacity: lit ? 1 : 0.65,
                          }}
                          transition={SPRING_PLAYFUL}
                          className="w-2.5 h-8 rounded-full origin-bottom"
                          style={{
                            backgroundColor: lit ? selectedSong.accentColor : '#CBD5E1',
                          }}
                        />
                      );
                    })}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-white/80 rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-[width] duration-200"
                    style={{
                      width: `${Math.round(progressRatio * 100)}%`,
                      backgroundColor: selectedSong.accentColor,
                    }}
                  />
                </div>

                {/* Transport Controls */}
                <div className="flex flex-wrap items-center gap-2.5">
                  {playing ? (
                    <button
                      type="button"
                      onClick={handleStop}
                      className="min-h-[46px] px-6 rounded-2xl bg-[#0D2B6B] text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer"
                    >
                      <Square className="w-4 h-4 fill-white" />
                      {isTr ? 'Durdur' : 'Stop'}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handlePlay(selectedSong)}
                      className="min-h-[46px] px-6 rounded-2xl text-white font-display font-bold text-sm inline-flex items-center gap-2 cursor-pointer shadow-sm transition-transform active:scale-[0.97]"
                      style={{ backgroundColor: selectedSong.accentColor }}
                    >
                      <Play className="w-4 h-4 fill-white" />
                      {isTr ? 'Melodiyi Çal' : 'Play Melody'}
                    </button>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      playTapSound();
                      const next = !slowMode;
                      setSlowMode(next);
                      if (playing) handleStop();
                    }}
                    className={`min-h-[42px] px-3.5 rounded-xl border text-xs font-semibold cursor-pointer whitespace-nowrap ${
                      slowMode
                        ? 'bg-[#E6F9F9] border-[#19C6C5] text-[#0D2B6B]'
                        : 'bg-white border-[#DCE6F5] text-[#52678E]'
                    }`}
                  >
                    {slowMode ? (isTr ? '0.8× Yavaş Açık' : '0.8× Slow On') : (isTr ? '0.8× Yavaş' : '0.8× Slow')}
                  </button>

                  <label className="text-xs font-medium text-[#52678E] inline-flex items-center gap-1.5 cursor-pointer ml-auto">
                    <input
                      type="checkbox"
                      checked={showTr}
                      onChange={(e) => setShowTr(e.target.checked)}
                      className="accent-[#287CF5] w-4 h-4"
                    />
                    {isTr ? 'Türkçe' : 'Turkish'}
                  </label>
                </div>
              </div>

              {/* Synced Karaoke Lyric Lines */}
              <div className="space-y-2.5">
                {selectedSong.lines.map((line, i) => {
                  const isActive = activeLine === i;
                  return (
                    <motion.div
                      key={line.en}
                      animate={isActive ? { scale: 1.022, x: 5 } : { scale: 1, x: 0 }}
                      transition={SPRING_PLAYFUL}
                      className={`p-3.5 rounded-2xl border flex items-center gap-3.5 transition-colors ${
                        isActive
                          ? 'bg-[#EAF2FD] border-[#287CF5] shadow-sm'
                          : 'bg-[#F4F8FD] border-[#DCE6F5]'
                      }`}
                    >
                      <motion.div
                        animate={isActive ? { rotate: [0, -6, 6, 0], scale: [1, 1.08, 1] } : { rotate: 0, scale: 1 }}
                        transition={{ duration: 0.6 }}
                        className="shrink-0"
                      >
                        <WordIllustration
                          word={line.word}
                          size="small"
                          className="w-12 h-12 bg-white shrink-0"
                          context={selectedSong.id}
                        />
                      </motion.div>
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-bold text-base text-[#0D2B6B] leading-snug">
                          {line.en}
                        </p>
                        {showTr && <p className="text-xs text-[#52678E] mt-0.5">{line.tr}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          playTapSound();
                          void speakEnglish(line.en, selectedSong.narrator, true, slowMode ? 0.78 : 1).catch(
                            () => undefined
                          );
                        }}
                        aria-label={isTr ? 'Satırı sesli oku' : 'Read line aloud'}
                        className="min-w-[38px] min-h-[38px] rounded-xl bg-white border border-[#DCE6F5] text-[#287CF5] flex items-center justify-center cursor-pointer shrink-0 hover:bg-[#EAF2FD]"
                      >
                        <Volume2 className="w-4 h-4" />
                      </button>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {!sfxOn && (
              <p className="text-xs text-[#B45309] text-center">
                {isTr
                  ? 'Ses kapalı görünüyor. Melodiyi duymak için sağ üstteki hoparlör simgesine dokun.'
                  : 'Audio is muted. Tap the speaker icon above to hear the melody.'}
              </p>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
