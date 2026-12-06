'use client';

import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export function SignOutButton() {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const signOut = async () => {
    setBusy(true);

    try {
      await fetch('/api/auth/logout', { method: 'POST' });
    } finally {
      router.push('/login');
      router.refresh();
    }
  };

  return (
    <button type="button" className="btn-ghost" onClick={signOut} disabled={busy}>
      <LogOut aria-hidden="true" className="size-4" strokeWidth={1.75} />
      Sign out
    </button>
  );
}
