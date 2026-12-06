'use client';

import { UserRound } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useEffect, useState } from 'react';

import { Link } from '@/i18n/navigation';

export function AuthNav() {
  const t = useTranslations('nav');
  const [signedIn, setSignedIn] = useState(false);

  useEffect(() => {
    let stopped = false;

    fetch('/api/auth/me')
      .then((response) => response.json())
      .then((data: { user?: unknown }) => {
        if (!stopped) {
          setSignedIn(Boolean(data.user));
        }
      })
      .catch(() => {
        // The sign in link stays visible.
      });

    return () => {
      stopped = true;
    };
  }, []);

  return (
    <Link
      href={signedIn ? '/account' : '/login'}
      className="flex min-h-11 items-center gap-2 rounded-button px-3 text-sm font-medium text-accent transition-colors hover:bg-primary-soft"
    >
      <UserRound aria-hidden="true" className="size-4" strokeWidth={1.75} />
      {signedIn ? t('account') : t('signIn')}
    </Link>
  );
}
