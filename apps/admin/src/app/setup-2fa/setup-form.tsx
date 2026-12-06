'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

const FALLBACK = 'Something went wrong. Please try again.';

const MESSAGES: Record<string, string> = {
  codeInvalid: 'That code is not correct. Check the app and try again.',
  unauthorized: 'The setup window closed. Sign in again.',
};

function message(code: string | undefined): string {
  return (code ? MESSAGES[code] : undefined) ?? FALLBACK;
}

export function SetupForm() {
  const router = useRouter();
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/setup-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string; next?: string };

      if (!response.ok || !data.ok) {
        setError(message(data.error));
        return;
      }

      router.push(data.next ?? '/');
      router.refresh();
    } catch {
      setError(FALLBACK);
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      {error ? (
        <p role="alert" className="alert-error">
          {error}
        </p>
      ) : null}

      <div>
        <label htmlFor="totp-code" className="field-label">
          6 digit code
        </label>
        <input
          id="totp-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          dir="ltr"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="field-input mt-1.5"
          required
        />
      </div>

      <button type="submit" className="btn-primary w-full" disabled={busy}>
        Turn on 2FA and continue
      </button>
    </form>
  );
}
