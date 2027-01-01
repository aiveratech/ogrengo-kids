import { useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Award,
  Bell,
  BookOpen,
  Check,
  CheckCheck,
  CreditCard,
  Flame,
  Info,
  ShieldCheck,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import type { NavTab, ProfileSubView, UILanguage } from '../types';
import type { AppNotification, NotificationCategory } from '../lib/notifications';
import { playTapSound } from '../lib/soundFx';
import { SPRING_PLAYFUL } from './motion/MotionPrimitives';

type FilterTab = 'all' | 'unread' | 'learning' | 'parent_billing';

function getCategoryMeta(category: NotificationCategory) {
  switch (category) {
    case 'streak':
      return { Icon: Flame, bg: 'bg-[#FFF4E5]', text: 'text-[#F59724]' };
    case 'achievement':
      return { Icon: Award, bg: 'bg-[#FEF3C7]', text: 'text-[#D97706]' };
    case 'review':
      return { Icon: Sparkles, bg: 'bg-[#E6F9F9]', text: 'text-[#0F766E]' };
    case 'lesson':
      return { Icon: BookOpen, bg: 'bg-[#EAF2FD]', text: 'text-[#287CF5]' };
    case 'parent':
      return { Icon: ShieldCheck, bg: 'bg-[#DCFCE7]', text: 'text-[#15803D]' };
    case 'billing':
      return { Icon: CreditCard, bg: 'bg-[#EDE9FE]', text: 'text-[#6D28D9]' };
    default:
      return { Icon: Info, bg: 'bg-[#F1F5F9]', text: 'text-[#475569]' };
  }
}

function formatRelativeTime(iso: string, isTr: boolean): string {
  const diffMs = Math.max(0, Date.now() - new Date(iso).getTime());
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 1) return isTr ? 'Az önce' : 'Just now';
  if (mins < 60) return isTr ? `${mins} dk önce` : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return isTr ? `${hours} sa önce` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return isTr ? `${days} gün önce` : `${days}d ago`;
}

export function NotificationBellButton({
  unreadCount,
  lang,
  onClick,
  compact = false,
}: {
  unreadCount: number;
  lang: UILanguage;
  onClick: () => void;
  compact?: boolean;
}) {
  const label =
    lang === 'tr'
      ? unreadCount > 0
        ? `Bildirimler (${unreadCount} okunmamış)`
        : 'Bildirimler'
      : unreadCount > 0
        ? `Notifications (${unreadCount} unread)`
        : 'Notifications';

  return (
    <button
      type="button"
      onClick={() => {
        playTapSound();
        onClick();
      }}
      aria-label={label}
      className={`relative inline-flex items-center justify-center rounded-xl border border-[#DCE6F5] bg-white hover:bg-[#EAF2FD] text-[#0D2B6B] cursor-pointer transition-colors ${
        compact ? 'min-w-[34px] min-h-[32px] px-1.5' : 'w-full min-h-[40px] px-3 gap-2 text-xs font-semibold'
      }`}
    >
      <Bell className={compact ? 'w-4 h-4 shrink-0' : 'w-4 h-4 shrink-0'} />
      {!compact && <span className="truncate">{lang === 'tr' ? 'Bildirimler' : 'Alerts'}</span>}
      {unreadCount > 0 && (
        <span
          className={`tabular-nums rounded-full bg-[#DC2626] text-white font-bold text-[10px] leading-none flex items-center justify-center ${
            compact
              ? 'absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1'
              : 'ml-auto min-w-[20px] h-[20px] px-1.5'
          }`}
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </span>
      )}
    </button>
  );
}

export function NotificationCenterModal({
  open,
  notifications,
  lang,
  onClose,
  onMarkRead,
  onMarkAllRead,
  onDelete,
  onOpenSettings,
  onNavigate,
}: {
  open: boolean;
  notifications: AppNotification[];
  lang: UILanguage;
  onClose: () => void;
  onMarkRead: (id: string) => void;
  onMarkAllRead: () => void;
  onDelete: (id: string) => void;
  onOpenSettings: () => void;
  onNavigate: (tab: NavTab, sub?: ProfileSubView, lessonId?: string) => void;
}) {
  const isTr = lang === 'tr';
  const [filter, setFilter] = useState<FilterTab>('all');

  const unreadCount = useMemo(
    () => notifications.filter((n) => !n.isRead).length,
    [notifications]
  );

  const filtered = useMemo(() => {
    switch (filter) {
      case 'unread':
        return notifications.filter((n) => !n.isRead);
      case 'learning':
        return notifications.filter((n) =>
          ['lesson', 'streak', 'achievement', 'review'].includes(n.category)
        );
      case 'parent_billing':
        return notifications.filter((n) =>
          ['parent', 'billing', 'system'].includes(n.category)
        );
      default:
        return notifications;
    }
  }, [notifications, filter]);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#0D2B6B]/45 backdrop-blur-[2px] flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label={isTr ? 'Bildirim Merkezi' : 'Notification Center'}
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={SPRING_PLAYFUL}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white shadow-2xl border-l border-[#DCE6F5] flex flex-col"
          >
            {/* Header */}
            <div className="px-5 py-4 border-b border-[#DCE6F5] flex items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0D2B6B]">
                  {isTr ? 'Bildirim Merkezi' : 'Notifications'}
                </h2>
                <p className="text-xs text-[#52678E] tabular-nums">
                  {unreadCount > 0
                    ? isTr
                      ? `${unreadCount} okunmamış bildirim`
                      : `${unreadCount} unread`
                    : isTr
                      ? 'Tüm bildirimler okundu'
                      : 'All caught up'}
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label={isTr ? 'Kapat' : 'Close'}
                className="min-w-[38px] min-h-[38px] rounded-xl bg-[#F4F8FD] hover:bg-[#EAF2FD] text-[#52678E] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Filter Strip + Bulk Actions */}
            <div className="px-5 py-3 border-b border-[#DCE6F5] space-y-2.5 bg-[#F8FAFC]">
              <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5">
                {[
                  { id: 'all' as const, tr: 'Tümü', en: 'All' },
                  { id: 'unread' as const, tr: 'Okunmamış', en: 'Unread' },
                  { id: 'learning' as const, tr: 'Ders & Seri', en: 'Learning' },
                  { id: 'parent_billing' as const, tr: 'Veli & Üyelik', en: 'Parent' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      playTapSound();
                      setFilter(tab.id);
                    }}
                    className={`min-h-[34px] px-3 rounded-xl text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                      filter === tab.id
                        ? 'bg-[#0D2B6B] text-white'
                        : 'bg-white border border-[#DCE6F5] text-[#52678E] hover:text-[#0D2B6B]'
                    }`}
                  >
                    {isTr ? tab.tr : tab.en}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-2 text-xs">
                <button
                  type="button"
                  disabled={unreadCount === 0}
                  onClick={() => {
                    playTapSound();
                    onMarkAllRead();
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#287CF5] disabled:text-[#94A3B8] cursor-pointer disabled:cursor-default"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  {isTr ? 'Tümünü okundu yap' : 'Mark all read'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    playTapSound();
                    onClose();
                    onOpenSettings();
                  }}
                  className="font-semibold text-[#52678E] hover:text-[#0D2B6B] cursor-pointer"
                >
                  {isTr ? 'Bildirim Ayarları' : 'Preferences'}
                </button>
              </div>
            </div>

            {/* Notification Feed */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2.5">
              {filtered.length === 0 ? (
                <div className="py-16 text-center space-y-3 px-6">
                  <div className="w-12 h-12 rounded-2xl bg-[#EAF2FD] text-[#287CF5] flex items-center justify-center mx-auto">
                    <Bell className="w-6 h-6" />
                  </div>
                  <p className="font-display font-bold text-base text-[#0D2B6B]">
                    {isTr ? 'Henüz bildirim yok' : 'No notifications yet'}
                  </p>
                  <p className="text-xs text-[#52678E] leading-relaxed">
                    {isTr
                      ? 'Ders tamamlandığında, rozet kazanıldığında veya kelime tekrarı zamanı geldiğinde burada görünecek.'
                      : 'Completed lessons, new badges, and review reminders will show up here.'}
                  </p>
                </div>
              ) : (
                filtered.map((item) => {
                  const meta = getCategoryMeta(item.category);
                  const Icon = meta.Icon;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-2xl border p-3.5 transition-colors ${
                        item.isRead
                          ? 'bg-white border-[#DCE6F5]'
                          : 'bg-[#F4F8FD] border-[#287CF5]/35'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div
                          className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.bg} ${meta.text}`}
                        >
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-display font-bold text-sm text-[#0D2B6B] leading-snug">
                              {isTr ? item.titleTr : item.titleEn}
                            </p>
                            {!item.isRead && (
                              <span
                                className="w-2 h-2 rounded-full bg-[#287CF5] shrink-0 mt-1.5"
                                aria-label={isTr ? 'Okunmamış' : 'Unread'}
                              />
                            )}
                          </div>
                          <p className="text-xs text-[#52678E] leading-relaxed">
                            {isTr ? item.bodyTr : item.bodyEn}
                          </p>
                          <div className="flex items-center justify-between gap-2 pt-1.5">
                            <span className="text-[10px] text-[#94A3B8] tabular-nums">
                              {formatRelativeTime(item.createdAt, isTr)}
                            </span>
                            <div className="flex items-center gap-2">
                              {item.actionTab && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    playTapSound();
                                    if (!item.isRead) onMarkRead(item.id);
                                    onClose();
                                    onNavigate(item.actionTab!, item.actionSub, item.actionLessonId);
                                  }}
                                  className="text-[11px] font-bold text-[#287CF5] hover:underline cursor-pointer"
                                >
                                  {isTr ? 'Aç' : 'Open'}
                                </button>
                              )}
                              {!item.isRead && (
                                <button
                                  type="button"
                                  onClick={() => onMarkRead(item.id)}
                                  aria-label={isTr ? 'Okundu işaretle' : 'Mark read'}
                                  className="text-[#52678E] hover:text-[#16A34A] cursor-pointer"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => onDelete(item.id)}
                                aria-label={isTr ? 'Bildirimi sil' : 'Delete notification'}
                                className="text-[#94A3B8] hover:text-[#DC2626] cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

export function NotificationToast({
  notification,
  lang,
  onDismiss,
  onOpen,
}: {
  notification: AppNotification | null;
  lang: UILanguage;
  onDismiss: () => void;
  onOpen: (n: AppNotification) => void;
}) {
  const isTr = lang === 'tr';
  return (
    <AnimatePresence>
      {notification && (
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.96 }}
          transition={SPRING_PLAYFUL}
          role="status"
          className="fixed bottom-20 lg:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 bg-white border border-[#287CF5]/35 shadow-xl rounded-2xl p-3.5 flex items-start gap-3"
        >
          {(() => {
            const meta = getCategoryMeta(notification.category);
            const Icon = meta.Icon;
            return (
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${meta.bg} ${meta.text}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            );
          })()}
          <div className="flex-1 min-w-0">
            <p className="font-display font-bold text-xs text-[#0D2B6B] truncate">
              {isTr ? notification.titleTr : notification.titleEn}
            </p>
            <p className="text-[11px] text-[#52678E] leading-snug mt-0.5 line-clamp-2">
              {isTr ? notification.bodyTr : notification.bodyEn}
            </p>
            {notification.actionTab && (
              <button
                type="button"
                onClick={() => onOpen(notification)}
                className="text-[11px] font-bold text-[#287CF5] mt-1 hover:underline cursor-pointer"
              >
                {isTr ? 'Görüntüle' : 'View'}
              </button>
            )}
          </div>
          <button
            type="button"
            onClick={onDismiss}
            aria-label={isTr ? 'Kapat' : 'Close'}
            className="text-[#94A3B8] hover:text-[#0D2B6B] cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
