'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

const INTERVAL_MS = 10 * 60 * 1000;

/**
 * Access tokens live 15 minutes. This keeps the session alive while the tab
 * is open and rotates the refresh token in the same call.
 */
export function SessionRefresher() {
  const router = useRouter();

  useEffect(() => {
    let stopped = false;

    const refresh = async () => {
      if (stopped || document.visibilityState !== 'visible') {
        return;
      }

      try {
        const response = await fetch('/api/auth/refresh', { method: 'POST' });

        if (response.status === 401) {
          router.refresh();
        }
      } catch {
        // The next tick tries again.
      }
    };

    const timer = window.setInterval(refresh, INTERVAL_MS);
    document.addEventListener('visibilitychange', refresh);

    return () => {
      stopped = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [router]);

  return null;
}
