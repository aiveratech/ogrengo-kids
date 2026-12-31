import { useState } from 'react';
import { Printer, X, Download, CheckCircle2 } from 'lucide-react';
import type { CurriculumUnit, LearnerState } from '../types';
import { VOCAB_MAP } from '../data/curriculum';
import { getAnimalIllustrationUrl, getPreA1WordMeta } from '../data/preA1Lexicon';
import { OGO_SPRITE_ASSETS } from '../data/assets';
import { WordIllustration } from './WordIllustration';

interface UnitActivityPackModalProps {
  unit: CurriculumUnit;
  state: LearnerState;
  onMarkOffline: (unitId: string) => void;
  onClose: () => void;
}

export function UnitActivityPackModal({
  unit,
  state,
  onMarkOffline,
  onClose,
}: UnitActivityPackModalProps) {
  const isTr = state.profile.uiLang === 'tr';
  const isOfflineSaved = state.offlineUnitIds.includes(unit.id);
  const [cacheStatus, setCacheStatus] = useState<'idle' | 'saving' | 'done' | 'unsupported'>('idle');
  const [cachedCount, setCachedCount] = useState(0);

  const words = unit.vocabIds.map((id) => VOCAB_MAP[id]).filter(Boolean).slice(0, 6);
  const shuffledTr = [...words].reverse();

  async function handleSaveOfflinePack() {
    if (typeof window === 'undefined' || !('caches' in window)) {
      setCacheStatus('unsupported');
      return;
    }
    setCacheStatus('saving');
    try {
      const cache = await caches.open('ogrengo-unit-packs-v1');
      const urls = new Set<string>([
        OGO_SPRITE_ASSETS.states.idle,
        OGO_SPRITE_ASSETS.states.happy,
      ]);
      for (const w of words) {
        const animalUrl = getAnimalIllustrationUrl(w.term);
        if (animalUrl) urls.add(animalUrl);
      }
      let okCount = 0;
      for (const url of urls) {
        try {
          await cache.add(url);
          okCount += 1;
        } catch {
          // skip individual asset if unavailable
        }
      }
      setCachedCount(okCount);
      onMarkOffline(unit.id);
      setCacheStatus('done');
    } catch {
      setCacheStatus('unsupported');
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 bg-[#0D2B6B]/60 backdrop-blur-sm flex items-center justify-center p-4 print:bg-white print:p-0 print:static"
      role="dialog"
      aria-modal="true"
      aria-label={isTr ? 'Ekran Dışı Aktivite Kartı' : 'Off-Screen Activity Sheet'}
    >
      <div className="bg-white rounded-3xl border border-[#DCE6F5] w-full max-w-3xl max-h-[92vh] overflow-y-auto shadow-xl print:max-h-none print:shadow-none print:border-0 print:rounded-none">
        {/* Action Header (hidden on print) */}
        <div className="p-5 border-b border-[#DCE6F5] flex flex-wrap items-center justify-between gap-3 print:hidden">
          <div>
            <p className="text-xs text-[#52678E]">
              {isTr ? 'Ekran Dışı Aktivite & Çevrimdışı Paket' : 'Off-Screen Activity & Offline Pack'}
            </p>
            <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
              {isTr ? unit.titleTr : unit.titleEn}
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void handleSaveOfflinePack()}
              disabled={cacheStatus === 'saving'}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer ${
                isOfflineSaved || cacheStatus === 'done'
                  ? 'bg-[#DCFCE7] text-[#14532D]'
                  : 'bg-[#F4F8FD] border border-[#DCE6F5] text-[#0D2B6B]'
              }`}
            >
              {isOfflineSaved || cacheStatus === 'done' ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <Download className="w-4 h-4" />
              )}
              {cacheStatus === 'saving'
                ? isTr ? 'Kaydediliyor…' : 'Saving…'
                : isOfflineSaved || cacheStatus === 'done'
                  ? isTr ? 'Çevrimdışı Hazır' : 'Saved Offline'
                  : isTr ? 'Çevrimdışı İndir' : 'Save Offline'}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="min-h-[40px] px-4 rounded-xl bg-[#287CF5] text-white text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              {isTr ? 'Yazdır / PDF' : 'Print / PDF'}
            </button>
            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-[#F4F8FD] flex items-center justify-center text-[#52678E] cursor-pointer"
              aria-label={isTr ? 'Kapat' : 'Close'}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {cacheStatus === 'done' && (
          <p className="px-5 pt-3 text-xs font-medium text-[#15803D] print:hidden">
            {isTr
              ? `${cachedCount} görsel varlığı cihaz önbelleğine kaydedildi.`
              : `${cachedCount} visual assets saved to device cache.`}
          </p>
        )}
        {cacheStatus === 'unsupported' && (
          <p className="px-5 pt-3 text-xs font-medium text-[#B45309] print:hidden">
            {isTr
              ? 'Bu tarayıcı çevrimdışı önbellek API’sini desteklemiyor.'
              : 'This browser does not support offline Cache Storage.'}
          </p>
        )}

        {/* Printable 1-page Worksheet */}
        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4 border-b border-[#DCE6F5] pb-4">
            <div>
              <p className="text-xs font-semibold text-[#287CF5]">ÖğrenGo Kids · {unit.cefr}</p>
              <h1 className="font-display text-2xl font-bold text-[#0D2B6B]">
                {isTr ? `Ünite ${unit.unitNumber}: ${unit.titleTr}` : `Unit ${unit.unitNumber}: ${unit.titleEn}`}
              </h1>
            </div>
            <div className="text-right text-xs text-[#52678E] space-y-1">
              <p>{isTr ? 'Öğrenci:' : 'Learner:'} <strong className="text-[#0D2B6B]">{state.profile.name}</strong></p>
              <p>{new Date().toLocaleDateString(isTr ? 'tr-TR' : 'en-US')}</p>
            </div>
          </div>

          {/* 1. Point & Say / Coloring Cards */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#0D2B6B]">
              {isTr ? '1. Göster, Boya ve Sesli Söyle' : '1. Point, Color & Say Aloud'}
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {words.map((w) => (
                <div
                  key={w.id}
                  className="rounded-2xl border-2 border-dashed border-[#C4D4EB] p-3 flex flex-col items-center text-center gap-1.5"
                >
                  {getPreA1WordMeta(w.term) && (
                    <WordIllustration word={w.term} size="small" className="w-16 h-16" context={unit.id} />
                  )}
                  <p className="font-display font-bold text-sm text-[#0D2B6B]">{w.term}</p>
                  <p className="text-[11px] text-[#52678E]">{w.phonetic}</p>
                </div>
              ))}
            </div>
          </div>

          {/* 2. Draw a Line Matching */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-[#0D2B6B]">
              {isTr ? '2. Çizgi Çizerek Eşleştir' : '2. Match by Drawing a Line'}
            </h3>
            <div className="grid grid-cols-2 gap-8 text-sm">
              <div className="space-y-2.5">
                {words.map((w, i) => (
                  <div key={w.id} className="flex items-center justify-between py-2 border-b border-[#DCE6F5]">
                    <span className="font-semibold text-[#0D2B6B]">{i + 1}. {w.term}</span>
                    <span className="text-[#94A3B8]" aria-hidden="true">○</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2.5">
                {shuffledTr.map((w) => (
                  <div key={w.id} className="flex items-center gap-3 py-2 border-b border-[#DCE6F5]">
                    <span className="text-[#94A3B8]" aria-hidden="true">○</span>
                    <span className="text-[#0D2B6B]">{w.translationTr}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Parent 2-minute Game */}
          <div className="rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] p-4 space-y-1.5 text-xs">
            <h3 className="font-display text-sm font-bold text-[#0D2B6B]">
              {isTr ? '3. Ebeveyn İçin Evde 2 Dakikalık Oyun' : '3. 2-Minute Home Game for Parents'}
            </h3>
            <p className="text-[#52678E] leading-relaxed">
              {isTr
                ? `"${unit.titleTr}" ünitesindeki 3 kartı seçin. Çocuğunuz gözlerini kapatsın, siz bir kelimeyi fısıltıyla İngilizce söyleyin. Doğru resmi işaret edince birlikte alkışlayın ve kartı yer değiştirin!`
                : `Pick 3 cards from "${unit.titleEn}". Whisper one English word while your child points to the matching picture. Celebrate together and swap roles!`}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
