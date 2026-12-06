import { randomInt } from 'node:crypto';

import type { Locale } from '@shadiwaly/i18n';
import { messages } from '@shadiwaly/i18n';
import { AUTH_LIMITS } from '@shadiwaly/shared';
import { hmac, safeEqual } from '@shadiwaly/shared/auth';

import { sendMail } from '@/lib/auth/mail';
import { getRedis } from '@/lib/redis';
import { site } from '@/lib/site';

type OtpRecord = { hash: string; attempts: number; userId: string | null };

export type OtpVerifyResult = 'ok' | 'invalid' | 'expired' | 'locked';

const otpKey = (email: string) => `otp:${email}`;
const lockKey = (email: string) => `otp:lock:${email}`;

function otpSecret(): string {
  const value = process.env.ID_HASH_SECRET ?? process.env.JWT_REFRESH_SECRET;

  if (!value) {
    throw new Error('ID_HASH_SECRET is not set');
  }

  return value;
}

function otpMessage(code: string, locale: Locale): string {
  return messages[locale].auth.otpMessage
    .replaceAll('{site}', site.name)
    .replaceAll('{code}', code);
}

function otpSubject(locale: Locale): string {
  return messages[locale].emails.otpSubject.replaceAll('{site}', site.name);
}

export async function isOtpLocked(email: string): Promise<boolean> {
  return (await getRedis().exists(lockKey(email))) === 1;
}

/**
 * Creates the code, stores only its hash, and sends it to the email address.
 * Returns "none" when the mail provider refused the message.
 */
export async function createOtp(
  email: string,
  userId: string | null,
  locale: Locale,
): Promise<'email' | 'none'> {
  const code = String(randomInt(0, 1_000_000)).padStart(AUTH_LIMITS.otpLength, '0');
  const record: OtpRecord = { hash: hmac(code, otpSecret()), attempts: 0, userId };
  await getRedis().set(otpKey(email), JSON.stringify(record), 'EX', AUTH_LIMITS.otpMinutes * 60);

  try {
    await sendMail({ to: email, subject: otpSubject(locale), text: otpMessage(code, locale) });
  } catch (error) {
    console.error('[otp] the code email did not go out', error);
    await getRedis().del(otpKey(email));
    return 'none';
  }

  return 'email';
}

export async function verifyOtp(
  email: string,
  code: string,
): Promise<{ result: OtpVerifyResult; userId: string | null }> {
  const redis = getRedis();

  if ((await redis.exists(lockKey(email))) === 1) {
    return { result: 'locked', userId: null };
  }

  const raw = await redis.get(otpKey(email));

  if (!raw) {
    return { result: 'expired', userId: null };
  }

  const record = JSON.parse(raw) as OtpRecord;

  if (safeEqual(record.hash, hmac(code, otpSecret()))) {
    await redis.del(otpKey(email));
    return { result: 'ok', userId: record.userId };
  }

  const attempts = record.attempts + 1;

  if (attempts >= AUTH_LIMITS.otpMaxAttempts) {
    await redis.del(otpKey(email));
    await redis.set(lockKey(email), '1', 'EX', AUTH_LIMITS.otpLockMinutes * 60);
    return { result: 'locked', userId: null };
  }

  record.attempts = attempts;
  await redis.set(otpKey(email), JSON.stringify(record), 'KEEPTTL');

  return { result: 'invalid', userId: null };
}
