import { useRegisterSW } from 'virtual:pwa-register/react';
import { RefreshCw, X } from 'lucide-react';
import { useState } from 'react';

export function UpdateBanner() {
  const [dismissed, setDismissed] = useState(false);

  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl: string, _r: ServiceWorkerRegistration | undefined) {
      // SW registered successfully
    },
    onRegisterError(_error: Error) {
      console.error('SW registration error');
    },
  });

  if (!needRefresh || dismissed) return null;

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-50 bg-ink-900 text-white px-5 py-3 rounded-[var(--radius-lg)] shadow-xl flex items-center gap-3 animate-slide-up max-w-md w-[calc(100%-2rem)]">
      <RefreshCw size={16} className="text-jade-400 flex-shrink-0" />
      <div className="flex-1">
        <p className="text-[12px] font-medium">New version available</p>
        <p className="text-[10px] text-white/60 mt-0.5">Refresh to get the latest features and fixes.</p>
      </div>
      <button
        onClick={() => updateServiceWorker(true)}
        className="px-3 py-1.5 bg-jade-500 text-white text-[11px] font-medium rounded-[var(--radius-sm)] hover:bg-jade-600 cursor-pointer whitespace-nowrap"
      >
        Refresh
      </button>
      <button
        onClick={() => setDismissed(true)}
        className="text-white/40 hover:text-white cursor-pointer"
      >
        <X size={14} />
      </button>
    </div>
  );
}
