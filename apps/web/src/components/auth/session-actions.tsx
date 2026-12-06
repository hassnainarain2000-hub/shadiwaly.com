'use client';

import { LogOut, ShieldOff } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { useRouter } from '@/i18n/navigation';

export function SessionActions() {
  const t = useTranslations('auth');
  const router = useRouter();
  const [busy, setBusy] = useState<'one' | 'all' | null>(null);
  const [error, setError] = useState<string | null>(null);

  const run = async (scope: 'one' | 'all') => {
    setBusy(scope);
    setError(null);

    try {
      const response = await fetch(scope === 'one' ? '/api/auth/logout' : '/api/auth/logout-all', {
        method: 'POST',
      });

      if (!response.ok) {
        setError(t('errors.generic'));
        return;
      }

      router.push('/');
      router.refresh();
    } catch {
      setError(t('errors.generic'));
    } finally {
      setBusy(null);
    }
  };

  return (
    <div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className="btn-secondary" onClick={() => run('one')} disabled={busy !== null}>
          <LogOut aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {t('signOut')}
        </button>
        <button type="button" className="btn-secondary" onClick={() => run('all')} disabled={busy !== null}>
          <ShieldOff aria-hidden="true" className="size-4" strokeWidth={1.75} />
          {t('signOutAll')}
        </button>
      </div>
      {error ? (
        <p role="alert" className="field-error mt-2">
          {error}
        </p>
      ) : null}
    </div>
  );
}
