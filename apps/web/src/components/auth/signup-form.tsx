'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { signupSchema } from '@shadiwaly/shared/schemas';

import { fieldErrorKey } from '@/lib/auth/field-error';
import { useAuthError } from '@/lib/auth/use-auth-error';
import { useRouter } from '@/i18n/navigation';

import { AuthInput } from './auth-input';
import { GoogleButton } from './google-button';
import { Turnstile } from './turnstile';

type SignupFormProps = {
  googleClientId: string | null;
  turnstileSiteKey: string | null;
};

type AuthResponse = { ok?: boolean; error?: string; field?: string };

export function SignupForm({ googleClientId, turnstileSiteKey }: SignupFormProps) {
  const t = useTranslations('auth');
  const errorText = useAuthError();
  const router = useRouter();
  const locale = useLocale();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [terms, setTerms] = useState(false);
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [field, setField] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const send = async (body: Record<string, unknown>) => {
    setBusy(true);
    setError(null);
    setField(null);

    try {
      const response = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = (await response.json()) as AuthResponse;

      if (!response.ok || !data.ok) {
        setError(data.error ?? 'generic');
        setField(data.field ?? null);
        return;
      }

      router.push('/account');
      router.refresh();
    } catch {
      setError('generic');
    } finally {
      setBusy(false);
    }
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsed = signupSchema.safeParse({
      email,
      password,
      confirmPassword,
      language: locale,
      terms,
      turnstileToken: captcha ?? undefined,
    });

    if (!parsed.success) {
      const path = parsed.error.issues[0]?.path[0];
      const key = typeof path === 'string' ? path : null;
      setField(key);
      setError(fieldErrorKey(key));
      return;
    }

    await send(parsed.data);
  };

  const google = async (credential: string) => {
    setBusy(true);
    setError(null);
    setField(null);

    try {
      const response = await fetch('/api/auth/google', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ credential, turnstileToken: captcha ?? undefined }),
      });
      const data = (await response.json()) as AuthResponse;

      if (!response.ok || !data.ok) {
        setError(data.error ?? 'generic');
        return;
      }

      router.push('/account');
      router.refresh();
    } catch {
      setError('generic');
    } finally {
      setBusy(false);
    }
  };

  const fieldMessage = field ? errorText(error) : undefined;
  const formMessage = field ? null : error ? errorText(error) : null;

  return (
    <div>
      <form onSubmit={submit} noValidate className="space-y-4">
        {formMessage ? (
          <div role="alert" className="alert-error">
            {formMessage}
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
          error={field === 'email' ? fieldMessage : undefined}
        />

        <AuthInput
          id="password"
          label={t('password')}
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={setPassword}
          hint={t('passwordHint')}
          error={field === 'password' ? fieldMessage : undefined}
        />

        <AuthInput
          id="confirmPassword"
          label={t('confirmPassword')}
          type="password"
          autoComplete="new-password"
          value={confirmPassword}
          onChange={setConfirmPassword}
          error={field === 'confirmPassword' ? fieldMessage : undefined}
        />

        <div>
          <label className="flex items-start gap-2 text-sm">
            <input
              type="checkbox"
              checked={terms}
              onChange={(event) => setTerms(event.target.checked)}
              className="mt-1 size-4 shrink-0 accent-[var(--color-primary)]"
            />
            <span>{t('terms')}</span>
          </label>
          {field === 'terms' ? (
            <p role="alert" className="field-error mt-1.5">
              {fieldMessage}
            </p>
          ) : null}
        </div>

        {turnstileSiteKey ? <Turnstile siteKey={turnstileSiteKey} onToken={setCaptcha} /> : null}

        <button type="submit" className="btn-primary w-full" disabled={busy}>
          {t('signUp')}
        </button>
      </form>

      {googleClientId ? (
        <>
          <div className="auth-divider my-5">{t('or')}</div>
          <GoogleButton clientId={googleClientId} locale={locale} onCredential={google} />
        </>
      ) : null}
    </div>
  );
}
