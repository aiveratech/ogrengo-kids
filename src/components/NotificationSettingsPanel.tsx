import { useState } from 'react';
import { Bell, BellOff, Clock, Moon, RefreshCw, Send, ShieldCheck } from 'lucide-react';
import type { UILanguage } from '../types';
import {
  getBrowserNotificationPermission,
  requestBrowserNotificationPermission,
  showBrowserNotification,
  type BrowserNotificationPermissionState,
  type NotificationPreferences,
} from '../lib/notifications';
import { playTapSound } from '../lib/soundFx';

interface NotificationSettingsPanelProps {
  lang: UILanguage;
  preferences: NotificationPreferences;
  unreadCount: number;
  authEmail?: string | null;
  onUpdate: (patch: Partial<NotificationPreferences>) => void;
  onOpenCenter: () => void;
  onSendSampleNotification: () => void;
  onSyncCloud?: () => Promise<string>;
}

export function NotificationSettingsPanel({
  lang,
  preferences,
  unreadCount,
  authEmail,
  onUpdate,
  onOpenCenter,
  onSendSampleNotification,
  onSyncCloud,
}: NotificationSettingsPanelProps) {
  const isTr = lang === 'tr';
  const [permState, setPermState] = useState<BrowserNotificationPermissionState>(() =>
    getBrowserNotificationPermission()
  );
  const [feedback, setFeedback] = useState('');
  const [syncing, setSyncing] = useState(false);

  async function handleRequestPermission() {
    playTapSound();
    const res = await requestBrowserNotificationPermission();
    setPermState(res);
    if (res === 'granted') {
      onUpdate({ browserPushEnabled: true });
      setFeedback(
        isTr
          ? 'Tarayıcı bildirim izni verildi. Sessiz saatlere saygı gösterilir.'
          : 'Browser notification permission granted. Quiet hours are respected.'
      );
    } else if (res === 'denied') {
      onUpdate({ browserPushEnabled: false });
      setFeedback(
        isTr
          ? 'Tarayıcı bildirimleri engelli. İzin vermek için tarayıcı ayarlarını güncelleyebilirsiniz.'
          : 'Browser notifications are blocked in your browser settings.'
      );
    } else if (res === 'unsupported') {
      setFeedback(
        isTr
          ? 'Bu cihaz veya tarayıcı web bildirimlerini desteklemiyor; uygulama içi bildirimler çalışmaya devam eder.'
          : 'Web notifications are not supported here; in-app notifications stay active.'
      );
    }
  }

  function handleSendTest() {
    playTapSound();
    onSendSampleNotification();
    const title = isTr ? 'ÖğrenGo Kids · Örnek Bildirim' : 'ÖğrenGo Kids · Sample Alert';
    const body = isTr
      ? 'Ogo hazır! Günlük 3 dakikalık mini dersini tamamlayıp yıldız kazanabilirsin.'
      : 'Ogo is ready! Complete one short mini-lesson to earn stars.';
    if (preferences.browserPushEnabled && permState === 'granted') {
      const sent = showBrowserNotification(title, body, 'ogrengo-test');
      setFeedback(
        sent
          ? isTr
            ? 'Uygulama içi ve tarayıcı örnek bildirimi gönderildi.'
            : 'In-app and browser sample notifications sent.'
          : isTr
            ? 'Uygulama içi örnek bildirim eklendi.'
            : 'In-app sample notification added.'
      );
    } else {
      setFeedback(
        isTr
          ? 'Uygulama içi örnek bildirim gönderildi.'
          : 'In-app sample notification added.'
      );
    }
  }

  async function handleCloudSync() {
    if (!onSyncCloud) return;
    setSyncing(true);
    setFeedback('');
    try {
      const msg = await onSyncCloud();
      setFeedback(msg);
    } finally {
      setSyncing(false);
    }
  }

  const permLabel =
    permState === 'granted'
      ? isTr
        ? 'İzin verildi'
        : 'Allowed'
      : permState === 'denied'
        ? isTr
          ? 'Engelli'
          : 'Blocked'
        : permState === 'unsupported'
          ? isTr
            ? 'Desteklenmiyor'
            : 'Unsupported'
          : isTr
            ? 'Henüz izin istenmedi'
            : 'Not asked yet';

  return (
    <div className="space-y-5 max-w-3xl">
      {/* Header Summary Card */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-2xl bg-[#EAF2FD] text-[#287CF5] flex items-center justify-center shrink-0">
            {preferences.inAppEnabled ? <Bell className="w-5 h-5" /> : <BellOff className="w-5 h-5" />}
          </div>
          <div>
            <h2 className="font-display text-xl font-bold text-[#0D2B6B]">
              {isTr ? 'Bildirim Sistemi & Hatırlatmalar' : 'Notifications & Reminders'}
            </h2>
            <p className="text-xs text-[#52678E] mt-0.5 leading-relaxed">
              {isTr
                ? 'Çocuğun uyku düzenine saygılı, sessiz saat korumalı ve ebeveyn kontrollü hatırlatmalar.'
                : 'Child-friendly, parent-controlled reminders with quiet hours protection.'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 shrink-0 flex-wrap">
          <button
            type="button"
            onClick={onOpenCenter}
            className="min-h-[40px] px-4 rounded-xl bg-[#0D2B6B] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
          >
            {isTr ? `Bildirimler (${unreadCount})` : `Open Inbox (${unreadCount})`}
          </button>
          <button
            type="button"
            onClick={handleSendTest}
            className="min-h-[40px] px-3.5 rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Send className="w-3.5 h-3.5" />
            {isTr ? 'Örnek Gönder' : 'Send Test'}
          </button>
        </div>
      </div>

      {feedback && (
        <p
          role="status"
          className="px-4 py-3 rounded-2xl bg-[#EAF2FD] border border-[#287CF5]/30 text-xs font-semibold text-[#0D2B6B]"
        >
          {feedback}
        </p>
      )}

      {/* Browser / Device Notification Permission */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-base font-bold text-[#0D2B6B]">
              {isTr ? 'Tarayıcı & Cihaz Bildirimleri' : 'Browser & Device Alerts'}
            </h3>
            <p className="text-xs text-[#52678E] mt-0.5">
              {isTr ? 'Durum:' : 'Status:'}{' '}
              <strong className="text-[#0D2B6B]">{permLabel}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2 flex-wrap">
            {permState !== 'granted' && permState !== 'unsupported' && (
              <button
                type="button"
                onClick={() => void handleRequestPermission()}
                className="min-h-[40px] px-4 rounded-xl bg-[#287CF5] hover:bg-[#1D68D8] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                {isTr ? 'Bildirim İzni Ver' : 'Enable Browser Alerts'}
              </button>
            )}
            {authEmail && onSyncCloud && (
              <button
                type="button"
                disabled={syncing}
                onClick={() => void handleCloudSync()}
                className="min-h-[40px] px-3.5 rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] border border-[#DCE6F5] text-[#0D2B6B] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
                {isTr ? 'Buluta Eşitle' : 'Sync Cloud'}
              </button>
            )}
          </div>
        </div>

        <label className="pt-3 border-t border-[#DCE6F5] flex items-center justify-between gap-4 cursor-pointer text-sm">
          <div>
            <p className="font-semibold text-[#0D2B6B]">
              {isTr ? 'Uygulama içi bildirimler' : 'In-app notifications'}
            </p>
            <p className="text-xs text-[#52678E]">
              {isTr
                ? 'Rozetler, günlük hedefler ve kelime tekrar uyarıları bildirim merkezinde gösterilir.'
                : 'Show badges, daily goals, and review reminders inside the app.'}
            </p>
          </div>
          <input
            type="checkbox"
            checked={preferences.inAppEnabled}
            onChange={(e) => onUpdate({ inAppEnabled: e.target.checked })}
            className="w-4 h-4 accent-[#287CF5]"
          />
        </label>
      </div>

      {/* Reminder Schedule & Quiet Hours */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Clock className="w-4 h-4 text-[#287CF5]" />
          <h3 className="font-display text-base font-bold text-[#0D2B6B]">
            {isTr ? 'Günlük Hatırlatma & Sessiz Saatler' : 'Daily Reminder & Quiet Hours'}
          </h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs font-bold text-[#0D2B6B]">
                {isTr ? 'Günlük çalışma hatırlatıcısı' : 'Daily study reminder'}
              </span>
              <input
                type="checkbox"
                checked={preferences.dailyReminderEnabled}
                onChange={(e) => onUpdate({ dailyReminderEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#287CF5]"
              />
            </label>
            <label className="block space-y-1">
              <span className="text-[11px] font-medium text-[#52678E]">
                {isTr ? 'Hatırlatma saati' : 'Reminder time'}
              </span>
              <input
                type="time"
                disabled={!preferences.dailyReminderEnabled}
                value={preferences.dailyReminderTime}
                onChange={(e) => onUpdate({ dailyReminderTime: e.target.value })}
                className="w-full min-h-[40px] px-3 rounded-xl border border-[#DCE6F5] bg-white text-sm font-semibold text-[#0D2B6B] tabular-nums disabled:opacity-50"
              />
            </label>
          </div>

          <div className="p-4 rounded-2xl bg-[#F4F8FD] border border-[#DCE6F5] space-y-3">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <span className="text-xs font-bold text-[#0D2B6B] inline-flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5 text-[#0D2B6B]" />
                {isTr ? 'Sessiz saatler (uyku koruması)' : 'Quiet hours'}
              </span>
              <input
                type="checkbox"
                checked={preferences.quietHoursEnabled}
                onChange={(e) => onUpdate({ quietHoursEnabled: e.target.checked })}
                className="w-4 h-4 accent-[#287CF5]"
              />
            </label>
            <div className="grid grid-cols-2 gap-2">
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[#52678E]">
                  {isTr ? 'Başlangıç' : 'From'}
                </span>
                <input
                  type="time"
                  disabled={!preferences.quietHoursEnabled}
                  value={preferences.quietHoursStart}
                  onChange={(e) => onUpdate({ quietHoursStart: e.target.value })}
                  className="w-full min-h-[40px] px-2.5 rounded-xl border border-[#DCE6F5] bg-white text-sm font-semibold text-[#0D2B6B] tabular-nums disabled:opacity-50"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-[11px] font-medium text-[#52678E]">
                  {isTr ? 'Bitiş' : 'Until'}
                </span>
                <input
                  type="time"
                  disabled={!preferences.quietHoursEnabled}
                  value={preferences.quietHoursEnd}
                  onChange={(e) => onUpdate({ quietHoursEnd: e.target.value })}
                  className="w-full min-h-[40px] px-2.5 rounded-xl border border-[#DCE6F5] bg-white text-sm font-semibold text-[#0D2B6B] tabular-nums disabled:opacity-50"
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      {/* Category Toggles */}
      <div className="bg-white rounded-3xl border border-[#DCE6F5] p-6 space-y-3">
        <div className="flex items-center gap-2 mb-1">
          <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
          <h3 className="font-display text-base font-bold text-[#0D2B6B]">
            {isTr ? 'Bildirim Türleri' : 'Alert Categories'}
          </h3>
        </div>
        <div className="divide-y divide-[#DCE6F5]/70 text-sm">
          {[
            {
              key: 'streakReminders' as const,
              tr: 'Seri koruma hatırlatmaları',
              trDesc: 'Aktif seri varsa ve bugün henüz ders yapılmadıysa nazikçe hatırlatır.',
              en: 'Streak keeper reminders',
              enDesc: 'Gentle nudge when you have an active streak and no XP today yet.',
            },
            {
              key: 'reviewReminders' as const,
              tr: 'Kelime tekrar zamanı',
              trDesc: 'Aralıklı tekrar (SRS) zamanı gelen kelimeler olduğunda haber verir.',
              en: 'Vocabulary review reminders',
              enDesc: 'Lets you know when spaced-repetition cards are due.',
            },
            {
              key: 'achievementAlerts' as const,
              tr: 'Rozet & ders kutlamaları',
              trDesc: 'Yeni rozet kazanıldığında ve ders tamamlandığında bildirim gösterir.',
              en: 'Badge & lesson celebrations',
              enDesc: 'Celebrates unlocked badges and completed lessons.',
            },
            {
              key: 'parentWeeklySummary' as const,
              tr: 'Haftalık veli özeti bildirimi',
              trDesc: 'Pazar günleri ve düzenli ilerlemede veli raporunun hazır olduğunu bildirir.',
              en: 'Weekly parent summary alerts',
              enDesc: 'Notifies parents when the weekly summary is ready.',
            },
            {
              key: 'billingReminders' as const,
              tr: 'Deneme & abonelik hatırlatmaları',
              trDesc: 'Ücretsiz deneme bitişi ve plan değişikliklerini şeffafça bildirir.',
              en: 'Trial & subscription reminders',
              enDesc: 'Transparent notices for trial endings and billing changes.',
            },
          ].map((item) => (
            <label key={item.key} className="py-3 flex items-center justify-between gap-4 cursor-pointer">
              <div className="min-w-0">
                <p className="font-semibold text-[#0D2B6B]">{isTr ? item.tr : item.en}</p>
                <p className="text-xs text-[#52678E] mt-0.5">{isTr ? item.trDesc : item.enDesc}</p>
              </div>
              <input
                type="checkbox"
                checked={preferences[item.key]}
                onChange={(e) => onUpdate({ [item.key]: e.target.checked })}
                className="w-4 h-4 accent-[#287CF5] shrink-0"
              />
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}
