import { useState } from 'react';
import { Copy, Check, Mail, MessageCircle, Printer } from 'lucide-react';
import type { LearnerState } from '../types';
import { buildWeeklyParentReport } from '../lib/parentReport';

interface ParentWeeklySummaryCardProps {
  state: LearnerState;
}

export function ParentWeeklySummaryCard({ state }: ParentWeeklySummaryCardProps) {
  const isTr = state.profile.uiLang === 'tr';
  const [copied, setCopied] = useState(false);
  const report = buildWeeklyParentReport(state);

  const whatsappHref = `https://wa.me/?text=${encodeURIComponent(report.whatsappTextTr)}`;
  const emailHref = `mailto:${encodeURIComponent(state.parentalControls.parentEmail || '')}?subject=${encodeURIComponent(report.emailSubjectTr)}&body=${encodeURIComponent(report.emailBodyTr)}`;

  function handleCopy() {
    navigator.clipboard?.writeText(report.whatsappTextTr).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2000);
  }

  return (
    <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-lg font-bold text-[#0D2B6B]">
            {isTr ? 'Haftalık Veli Gelişim Özeti' : 'Weekly Parent Summary'}
          </h3>
          <p className="text-xs text-[#52678E] mt-0.5">
            {isTr
              ? `${report.childName} için gerçek öğrenme kayıtlarından oluşturuldu.`
              : `Generated from ${report.childName}'s real activity over the last 7 days.`}
          </p>
        </div>
        <span className="text-xs font-semibold text-[#287CF5] tabular-nums">
          {report.activeDays} / 7 {isTr ? 'aktif gün' : 'active days'}
        </span>
      </div>

      {/* Real KPI Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: isTr ? 'Haftalık XP' : 'Weekly XP', value: report.weekXp },
          { label: isTr ? 'Seri' : 'Streak', value: `${report.currentStreak} ${isTr ? 'gün' : 'd'}` },
          { label: isTr ? 'Kelime Tekrarı' : 'Word Reviews', value: report.wordsReviewedThisWeek },
          { label: isTr ? 'Konuşma Turu' : 'Speaking Turns', value: report.speakingTurnsThisWeek },
        ].map((stat) => (
          <div key={stat.label} className="rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] p-3.5">
            <p className="text-[11px] font-medium text-[#52678E]">{stat.label}</p>
            <p className="font-display text-xl font-bold text-[#0D2B6B] tabular-nums mt-0.5">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Recently Learned Words */}
      {report.newlyLearnedWords.length > 0 && (
        <div className="space-y-1.5 text-xs">
          <p className="font-bold text-[#0D2B6B]">
            {isTr ? 'Bu hafta çalışılan kelimeler:' : 'Words practiced this week:'}
          </p>
          <p className="text-[#52678E] leading-relaxed">
            {report.newlyLearnedWords.map((w) => `${w.term} (${w.tr})`).join(' · ')}
          </p>
        </div>
      )}

      {/* Tricky Word / Sound Insight */}
      <div className="p-4 rounded-2xl bg-[#FFF7ED] border border-[#FFAB45]/40 space-y-1.5 text-xs">
        <p className="font-bold text-[#0D2B6B]">
          {isTr ? 'Tekrar Faydalı Kelime / Ses' : 'Suggested Review Focus'}
        </p>
        {report.trickyWord ? (
          <p className="text-[#78350F] leading-relaxed">
            <strong>{report.trickyWord.term}</strong> ({report.trickyWord.tr})
            {report.trickyWord.phonemeCue ? ` · ${report.trickyWord.phonemeCue}` : ''} — {report.trickyWord.reasonTr}.
          </p>
        ) : (
          <p className="text-[#78350F] leading-relaxed">
            {isTr
              ? 'Bu hafta zorlanılan bir kelime veya ses kaydı henüz oluşmadı. Yeni ders ve konuşma pratikleriyle bu alan otomatik güncellenir.'
              : 'No tricky words or sounds recorded yet this week. This updates automatically as your child practices.'}
          </p>
        )}
      </div>

      {/* Home Game Suggestion */}
      <div className="p-4 rounded-2xl bg-[#E6F9F9] border border-[#19C6C5]/40 space-y-1 text-xs">
        <p className="font-bold text-[#0D2B6B]">
          {isTr ? 'Bugün Evde 2 Dakikalık Oyun' : '2-Minute Home Game Idea'}
        </p>
        <p className="text-[#0D2B6B]/85 leading-relaxed">{report.homeGameSuggestionTr}</p>
      </div>

      {/* Share / Export Actions */}
      <div className="flex flex-wrap gap-2.5 pt-1">
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="min-h-[42px] px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <MessageCircle className="w-4 h-4" />
          {isTr ? 'WhatsApp’ta Paylaş' : 'Share via WhatsApp'}
        </a>
        <a
          href={emailHref}
          className="min-h-[42px] px-4 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white text-xs font-bold inline-flex items-center gap-1.5"
        >
          <Mail className="w-4 h-4" />
          {isTr ? 'E-posta Taslağı' : 'Email Draft'}
        </a>
        <button
          type="button"
          onClick={handleCopy}
          className="min-h-[42px] px-4 rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          {copied ? <Check className="w-4 h-4 text-[#16A34A]" /> : <Copy className="w-4 h-4" />}
          {copied ? (isTr ? 'Kopyalandı' : 'Copied') : isTr ? 'Özeti Kopyala' : 'Copy Summary'}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className="min-h-[42px] px-4 rounded-xl bg-white hover:bg-[#F4F8FD] border border-[#DCE6F5] text-[#0D2B6B] text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          {isTr ? 'Yazdır' : 'Print'}
        </button>
      </div>
    </div>
  );
}
