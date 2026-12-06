'use client';

import { useTranslations } from 'next-intl';

const KNOWN = new Set([
  'generic',
  'invalidInput',
  'invalidEmail',
  'weakPassword',
  'passwordMismatch',
  'invalidCredentials',
  'accountLocked',
  'accountSuspended',
  'emailTaken',
  'phoneTaken',
  'tooManyRequests',
  'captchaFailed',
  'codeInvalid',
  'codeExpired',
  'codeLocked',
  'otpNotConfigured',
  'unauthorized',
  'googleFailed',
  'termsRequired',
  'badToken',
]);

/** Server codes use the same names as the message keys. */
export function useAuthError() {
  const t = useTranslations('auth.errors');

  return (code: string | null | undefined): string => {
    if (code && KNOWN.has(code)) {
      return t(code as never);
    }

    return t('generic');
  };
}
