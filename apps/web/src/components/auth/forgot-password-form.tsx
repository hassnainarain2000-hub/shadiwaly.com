'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { forgotPasswordSchema } from '@shadiwaly/shared/schemas';

import { useAuthError } from '@/lib/auth/use-auth-error';

import { AuthInput } from './auth-input';
import { Turnstile } from './turnstile';

type ForgotPasswordFormProps = {
  turnstileSiteKey: string | null;
};

export function ForgotPasswordForm({ turnstileSiteKey }: ForgotPasswordFormProps) {
  const t = useTranslations('auth');
  const errorText = useAuthError();
  const locale = useLocale();

  const [email, setEmail] = useState('');
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = forgotPasswordSchema.safeParse({
      email,
      language: locale,
      turnstileToken: captcha ?? undefined,
    });

    if (!parsed.success) {
      setError('invalidEmail');
      return;
    }

    setBusy(true);

    try {
      const response = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error ?? 'generic');
        return;
      }

      setSent(true);
    } catch {
      setError('generic');
    } finally {
      setBusy(false);
    }
  };

  if (sent) {
    return (
      <p role="status" className="alert-success">
        {t('resetSent')}
      </p>
    );
  }

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {error ? (
        <div role="alert" className="alert-error">
          {errorText(error)}
        </div>
      ) : null}

      <AuthInput
        id="email"
        label={t('email')}
        type="email"
        inputMode="email"
        autoComplete="email"
        value={email}
        onChange={setEmail}
      />

      {turnstileSiteKey ? <Turnstile siteKey={turnstileSiteKey} onToken={setCaptcha} /> : null}

      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {t('sendResetLink')}
      </button>
    </form>
  );
}
