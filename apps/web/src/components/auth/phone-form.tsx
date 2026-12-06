'use client';

import { useLocale, useTranslations } from 'next-intl';
import { useState, type FormEvent } from 'react';

import { otpRequestSchema } from '@shadiwaly/shared/schemas';

import { useAuthError } from '@/lib/auth/use-auth-error';
import { useRouter } from '@/i18n/navigation';

import { AuthInput } from './auth-input';
import { DialPhone } from './dial-phone';
import { Turnstile } from './turnstile';

type PhoneFormProps = {
  turnstileSiteKey: string | null;
};

type ApiResponse = { ok?: boolean; error?: string; field?: string; attached?: boolean };

export function PhoneForm({ turnstileSiteKey }: PhoneFormProps) {
  const t = useTranslations('auth');
  const errorText = useAuthError();
  const router = useRouter();
  const locale = useLocale();

  const [dial, setDial] = useState('+92');
  const [number, setNumber] = useState('');
  const [code, setCode] = useState('');
  const [captcha, setCaptcha] = useState<string | null>(null);
  const [stage, setStage] = useState<'idle' | 'sent'>('idle');
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const phone = `${dial}${number.replace(/\D/g, '')}`;

  const request = async () => {
    setError(null);

    const parsed = otpRequestSchema.safeParse({
      phone,
      language: locale,
      turnstileToken: captcha ?? undefined,
    });

    if (!parsed.success) {
      setError('invalidInput');
      return;
    }

    setBusy(true);

    try {
      const response = await fetch('/api/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      });
      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.ok) {
        setError(data.error ?? 'generic');
        return;
      }

      setStage('sent');
    } catch {
      setError('generic');
    } finally {
      setBusy(false);
    }
  };

  const sendCode = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await request();
  };

  const verify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setBusy(true);

    try {
      const response = await fetch('/api/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, code, language: locale }),
      });
      const data = (await response.json()) as ApiResponse;

      if (!response.ok || !data.ok) {
        setError(data.error ?? 'generic');
        return;
      }

      setDone(true);
      setStage('idle');
      setCode('');
      router.refresh();
    } catch {
      setError('generic');
    } finally {
      setBusy(false);
    }
  };

  if (done) {
    return (
      <p role="status" className="alert-success">
        {t('phoneVerified')}
      </p>
    );
  }

  return (
    <div className="space-y-4">
      {error ? (
        <div role="alert" className="alert-error">
          {errorText(error)}
        </div>
      ) : null}

      <form onSubmit={sendCode} noValidate className="space-y-4">
        <DialPhone
          id="phone"
          label={t('phone')}
          dial={dial}
          number={number}
          onDial={setDial}
          onNumber={setNumber}
          hint={t('phoneSubtitle')}
        />

        {turnstileSiteKey ? <Turnstile siteKey={turnstileSiteKey} onToken={setCaptcha} /> : null}

        <button type="submit" className="btn-secondary w-full" disabled={busy}>
          {stage === 'sent' ? t('resendCode') : t('sendCode')}
        </button>
      </form>

      {stage === 'sent' ? (
        <form onSubmit={verify} noValidate className="space-y-4">
          <p role="status" className="alert-success">
            {t('codeSent')}
          </p>

          <AuthInput
            id="code"
            label={t('code')}
            value={code}
            onChange={setCode}
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            hint={t('codeHint')}
          />

          <button type="submit" className="btn-primary w-full" disabled={busy}>
            {t('verifyCode')}
          </button>
        </form>
      ) : null}
    </div>
  );
}
