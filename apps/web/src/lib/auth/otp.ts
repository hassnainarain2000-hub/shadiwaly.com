import { randomInt } from 'node:crypto';
import { appendFile, mkdir } from 'node:fs/promises';
import path from 'node:path';

import type { Locale } from '@shadiwaly/i18n';
import { messages } from '@shadiwaly/i18n';
import { AUTH_LIMITS } from '@shadiwaly/shared';
import { hmac, safeEqual } from '@shadiwaly/shared/auth';

import { getRedis } from '@/lib/redis';
import { site } from '@/lib/site';

type OtpRecord = { hash: string; attempts: number; userId: string | null };

export type OtpVerifyResult = 'ok' | 'invalid' | 'expired' | 'locked';

const otpKey = (phone: string) => `otp:${phone}`;
const lockKey = (phone: string) => `otp:lock:${phone}`;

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

async function sendWhatsApp(phone: string, text: string): Promise<boolean> {
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const token = process.env.WHATSAPP_ACCESS_TOKEN;

  if (!phoneNumberId || !token) {
    return false;
  }

  try {
    const response = await fetch(`https://graph.facebook.com/v21.0/${phoneNumberId}/messages`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        messaging_product: 'whatsapp',
        to: phone.replace('+', ''),
        type: 'text',
        text: { body: text },
      }),
      cache: 'no-store',
    });

    return response.ok;
  } catch {
    return false;
  }
}

async function sendSms(phone: string, text: string): Promise<boolean> {
  const sid = process.env.TWILIO_ACCOUNT_SID;
  const token = process.env.TWILIO_AUTH_TOKEN;
  const from = process.env.TWILIO_FROM_NUMBER;

  if (!sid || !token || !from) {
    return false;
  }

  try {
    const body = new URLSearchParams({ To: phone, From: from, Body: text });
    const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
      cache: 'no-store',
    });

    return response.ok;
  } catch {
    return false;
  }
}

async function writeDevOutbox(phone: string, text: string): Promise<void> {
  const directory = path.resolve(process.cwd(), '../../.dev-outbox');
  await mkdir(directory, { recursive: true });
  const file = path.join(directory, `${Date.now()}-${phone.replace(/[^0-9+]/g, '')}.txt`);
  await appendFile(file, `To: ${phone}\n\n${text}\n`, 'utf8');
  console.log(`[otp] written to ${file}`);
}

export async function isOtpLocked(phone: string): Promise<boolean> {
  return (await getRedis().exists(lockKey(phone))) === 1;
}

/**
 * Creates the code, stores only its hash, and sends it over WhatsApp first.
 * Returns the channel used or "none" when nothing is configured.
 */
export async function createOtp(
  phone: string,
  userId: string | null,
  locale: Locale,
): Promise<'whatsapp' | 'sms' | 'dev' | 'none'> {
  const code = String(randomInt(0, 1_000_000)).padStart(AUTH_LIMITS.otpLength, '0');
  const record: OtpRecord = { hash: hmac(code, otpSecret()), attempts: 0, userId };
  await getRedis().set(otpKey(phone), JSON.stringify(record), 'EX', AUTH_LIMITS.otpMinutes * 60);

  const text = otpMessage(code, locale);

  if (await sendWhatsApp(phone, text)) {
    return 'whatsapp';
  }

  if (await sendSms(phone, text)) {
    return 'sms';
  }

  if (process.env.NODE_ENV === 'production') {
    await getRedis().del(otpKey(phone));
    return 'none';
  }

  await writeDevOutbox(phone, text);
  return 'dev';
}

export async function verifyOtp(
  phone: string,
  code: string,
): Promise<{ result: OtpVerifyResult; userId: string | null }> {
  const redis = getRedis();

  if ((await redis.exists(lockKey(phone))) === 1) {
    return { result: 'locked', userId: null };
  }

  const raw = await redis.get(otpKey(phone));

  if (!raw) {
    return { result: 'expired', userId: null };
  }

  const record = JSON.parse(raw) as OtpRecord;

  if (safeEqual(record.hash, hmac(code, otpSecret()))) {
    await redis.del(otpKey(phone));
    return { result: 'ok', userId: record.userId };
  }

  const attempts = record.attempts + 1;

  if (attempts >= AUTH_LIMITS.otpMaxAttempts) {
    await redis.del(otpKey(phone));
    await redis.set(lockKey(phone), '1', 'EX', AUTH_LIMITS.otpLockMinutes * 60);
    return { result: 'locked', userId: null };
  }

  record.attempts = attempts;
  await redis.set(otpKey(phone), JSON.stringify(record), 'KEEPTTL');

  return { result: 'invalid', userId: null };
}
