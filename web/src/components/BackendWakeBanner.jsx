import { useEffect, useState } from 'react';
import { Loader2, WifiOff } from 'lucide-react';
import { fetchSystemHealth } from '../api/client';

/**
 * Only displays a wake-up indicator when the backend is genuinely slow (>8s)
 * or fails its first check (e.g., Render Free cold start). Never flashes on normal loads.
 */
export default function BackendWakeBanner() {
  const [state, setState] = useState('checking'); // checking | waking | online | offline

  useEffect(() => {
    let cancelled = false;
    let attempts = 0;
    let timer = null;

    const delayShow = setTimeout(() => {
      if (!cancelled) {
        setState((prev) => (prev === 'checking' ? 'waking' : prev));
      }
    }, 8000);

    const ping = async () => {
      attempts += 1;
      try {
        const res = await fetchSystemHealth();
        if (!cancelled && res?.status === 'UP') {
          clearTimeout(delayShow);
          setState('online');
          return;
        }
      } catch {
        // Backend may genuinely be waking up or unreachable
      }

      if (cancelled) return;
      if (attempts < 12) {
        setState('waking');
        timer = setTimeout(ping, 5000);
      } else {
        setState('offline');
      }
    };

    ping();

    return () => {
      cancelled = true;
      clearTimeout(delayShow);
      if (timer) clearTimeout(timer);
    };
  }, []);

  if (state === 'online' || state === 'checking') return null;

  if (state === 'offline') {
    return (
      <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800">
        <WifiOff className="h-4 w-4 shrink-0" />
        <span>
          Cloud server is temporarily unreachable. Please wait a moment and refresh the page.
        </span>
      </div>
    );
  }

  return (
    <div className="mb-4 flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-[#144519]">
      <Loader2 className="h-4 w-4 shrink-0 animate-spin text-[#1B5E20]" />
      <span>
        Waking up KrishiVision AI cloud server — first load can take ~30–60 seconds. Content will appear automatically...
      </span>
    </div>
  );
}
