'use client';

import { useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { resetPasswordSchema } from '@shadiwaly/shared/schemas';

import { fieldErrorKey } from '@/lib/auth/field-error';
import { useAuthError } from '@/lib/auth/use-auth-error';
import { Link } from '@/i18n/navigation';

import { AuthInput } from './auth-input';

type ResetPasswordFormProps = {
  token: string;
};

export function ResetPasswordForm({ token }: ResetPasswordFormProps) {
  const t = useTranslations('auth');
  const errorText = useAuthError();

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [field, setField] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setField(null);

    const parsed = resetPasswordSchema.safeParse({ token, password, confirmPassword });

    if (!parsed.success) {
      const path = parsed.error.issues[0]?.path[0];
      const key = typeof path === 'string' ? path : null;
      setField(key);
      setError(fieldErrorKey(key));
      return;
    }

    setBusy(true);

    try {
      const response = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };

      if (!response.ok || !data.ok) {
        setError(data.error ?? 'generic');
        return;
      }

      setDone(true);
    } catch {
      setError('generic');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <div>
        <p role="status" className="alert-success">
          {t('passwordSaved')}
        </p>
        <p className="mt-4 text-sm">
          <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            {t('signIn')}
          </Link>
        </p>
      </div>
    );
  }

  const fieldMessage = field ? errorText(error) : undefined;
  const formMessage = field ? null : error ? errorText(error) : null;

  return (
    <form onSubmit={submit} noValidate className="space-y-4">
      {formMessage ? (
        <div role="alert" className="alert-error">
          {formMessage}
        </div>
      ) : null}

      <AuthInput
        id="password"
        label={t('newPassword')}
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

      <button type="submit" className="btn-primary w-full" disabled={busy}>
        {t('savePassword')}
      </button>
    </form>
  );
}
