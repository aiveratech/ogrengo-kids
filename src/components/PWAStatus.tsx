import React, { useEffect, useState } from 'react';
import { Download, WifiOff, RefreshCw } from 'lucide-react';
import { useRegisterSW } from 'virtual:pwa-register/react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function usePWAInstall(onInstalled?: () => void) {
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState(() => {
    if (typeof window === 'undefined') return false;
    return (
      window.matchMedia('(display-mode: standalone)').matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true
    );
  });

  useEffect(() => {
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setInstallPrompt(null);
      onInstalled?.();
    };
    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, [onInstalled]);

  const triggerInstall = async () => {
    if (!installPrompt) return false;
    await installPrompt.prompt();
    const { outcome } = await installPrompt.userChoice;
    if (outcome === 'accepted') setInstallPrompt(null);
    return outcome === 'accepted';
  };

  return { canInstall: Boolean(installPrompt) && !isInstalled, isInstalled, triggerInstall };
}

export const PWAInstallButton: React.FC<{
  lang?: 'tr' | 'en';
  onInstalled?: () => void;
}> = ({ lang = 'tr', onInstalled }) => {
  const { canInstall, isInstalled, triggerInstall } = usePWAInstall(onInstalled);
  if (isInstalled || !canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => {
        void triggerInstall();
      }}
      className="inline-flex items-center gap-1.5 rounded-xl border border-[#287CF5]/30 bg-[#EEF5FF] px-3 py-1.5 text-xs font-semibold text-[#1758D4] transition-colors hover:bg-[#DFECFF] active:scale-[0.98]"
      title={lang === 'tr' ? 'ÖğrenGo Kids’i ana ekrana yükle' : 'Install ÖğrenGo Kids app'}
    >
      <Download className="h-3.5 w-3.5" />
      <span>{lang === 'tr' ? 'Uygulamayı Yükle' : 'Install App'}</span>
    </button>
  );
};

export const PWAOfflineAndUpdateBanner: React.FC<{ lang?: 'tr' | 'en' }> = ({ lang = 'tr' }) => {
  const [isOnline, setIsOnline] = useState(() => (typeof navigator !== 'undefined' ? navigator.onLine : true));
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();

  useEffect(() => {
    const up = () => setIsOnline(true);
    const down = () => setIsOnline(false);
    window.addEventListener('online', up);
    window.addEventListener('offline', down);
    return () => {
      window.removeEventListener('online', up);
      window.removeEventListener('offline', down);
    };
  }, []);

  if (isOnline && !needRefresh) return null;

  return (
    <div className="fixed bottom-20 left-1/2 z-50 flex w-[92%] max-w-md -translate-x-1/2 flex-col gap-2 sm:bottom-6">
      {!isOnline && (
        <div
          role="status"
          className="flex items-center gap-2.5 rounded-2xl border border-[#F59E0B]/30 bg-[#FFFBEB] px-4 py-2.5 text-xs font-semibold text-[#92400E] shadow-lg"
        >
          <WifiOff className="h-4 w-4 shrink-0 text-[#D97706]" />
          <span>
            {lang === 'tr'
              ? 'Çevrimdışı moddasın. Derslerin kuyruğa alındı, bağlantı dönünce senkronize edilecek.'
              : 'You are offline. Completed progress will sync once reconnected.'}
          </span>
        </div>
      )}
      {needRefresh && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 rounded-2xl border border-[#287CF5]/30 bg-[#0D2B6B] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
        >
          <span>{lang === 'tr' ? 'ÖğrenGo Kids için yeni bir güncelleme hazır.' : 'A fresh update for ÖğrenGo Kids is ready.'}</span>
          <button
            type="button"
            onClick={() => updateServiceWorker(true)}
            className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-[#287CF5] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#1D6CE0]"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{lang === 'tr' ? 'Yenile' : 'Update'}</span>
          </button>
        </div>
      )}
    </div>
  );
};
