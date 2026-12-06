'use client';

import { useRouter } from 'next/navigation';
import { useState, type FormEvent } from 'react';

const FALLBACK = 'Something went wrong. Please try again.';

const MESSAGES: Record<string, string> = {
  invalidCredentials: 'Email or password is not correct.',
  accountLocked: 'Too many wrong tries. Try again after 15 minutes.',
  accountSuspended: 'This account is on hold.',
  codeRequired: 'Type the 6 digit code from your authenticator app.',
  codeInvalid: 'That authenticator code is not correct.',
  tooManyRequests: 'Too many tries. Wait a few minutes.',
  invalidInput: 'Check the fields and try again.',
};

function message(code: string | undefined): string {
  return (code ? MESSAGES[code] : undefined) ?? FALLBACK;
}

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError(null);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, code: code.trim() || undefined }),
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
        <label htmlFor="admin-email" className="field-label">
          Email
        </label>
        <input
          id="admin-email"
          type="email"
          autoComplete="username"
          dir="ltr"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="field-input mt-1.5"
          required
        />
      </div>

      <div>
        <label htmlFor="admin-password" className="field-label">
          Password
        </label>
        <input
          id="admin-password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="field-input mt-1.5"
          required
        />
      </div>

      <div>
        <label htmlFor="admin-code" className="field-label">
          Authenticator code
        </label>
        <input
          id="admin-code"
          type="text"
          inputMode="numeric"
          autoComplete="one-time-code"
          dir="ltr"
          maxLength={6}
          value={code}
          onChange={(event) => setCode(event.target.value)}
          className="field-input mt-1.5"
        />
        <p className="mt-1 text-sm text-text/70">
          Leave this empty on the first sign in. The panel asks you to set up 2FA.
        </p>
      </div>

      <button type="submit" className="btn-primary w-full" disabled={busy}>
        Sign in
      </button>
    </form>
  );
}
