import { AUTH_LIMITS } from '@shadiwaly/shared';
import { otpRequestSchema } from '@shadiwaly/shared/auth';

import { apiFail, apiOk, firstIssueField, readJson } from '@/lib/auth/http';
import { createOtp, isOtpLocked } from '@/lib/auth/otp';
import { consumeRateLimit } from '@/lib/auth/rate-limit';
import { clientIp } from '@/lib/auth/request';
import { getSessionUser } from '@/lib/auth/session';
import { verifyTurnstile } from '@/lib/auth/turnstile';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const ip = clientIp(request);
  const ipLimit = await consumeRateLimit(`otp-ip:${ip ?? 'unknown'}`, 10, 60 * 60);

  if (!ipLimit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const body = await readJson(request);

  if (!body) {
    return apiFail('invalidInput', 400);
  }

  const parsed = otpRequestSchema.safeParse(body);

  if (!parsed.success) {
    return apiFail('invalidInput', 400, firstIssueField(parsed.error.issues));
  }

  const input = parsed.data;

  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return apiFail('captchaFailed', 400);
  }

  if (await isOtpLocked(input.phone)) {
    return apiFail('codeLocked', 429);
  }

  const phoneLimit = await consumeRateLimit(
    `otp-phone:${input.phone}`,
    AUTH_LIMITS.otpResendsPerHour,
    60 * 60,
  );

  if (!phoneLimit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const user = await getSessionUser();
  const channel = await createOtp(input.phone, user?.id ?? null, input.language);

  if (channel === 'none') {
    return apiFail('otpNotConfigured', 503);
  }

  return apiOk({ channel });
}
