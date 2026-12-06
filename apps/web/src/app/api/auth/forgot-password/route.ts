import { prisma } from '@shadiwaly/db';
import { isLocale } from '@shadiwaly/i18n';
import { AUTH_LIMITS } from '@shadiwaly/shared';
import { forgotPasswordSchema, generateToken, hashToken } from '@shadiwaly/shared/auth';

import { apiFail, apiOk, firstIssueField, readJson } from '@/lib/auth/http';
import { buildMail, sendMail } from '@/lib/auth/mail';
import { consumeRateLimit } from '@/lib/auth/rate-limit';
import { clientIp } from '@/lib/auth/request';
import { verifyTurnstile } from '@/lib/auth/turnstile';
import { getRedis } from '@/lib/redis';
import { site } from '@/lib/site';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const ip = clientIp(request);
  const ipLimit = await consumeRateLimit(`forgot-ip:${ip ?? 'unknown'}`, 5, 60 * 60);

  if (!ipLimit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const body = await readJson(request);

  if (!body) {
    return apiFail('invalidInput', 400);
  }

  const parsed = forgotPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return apiFail('invalidInput', 400, firstIssueField(parsed.error.issues));
  }

  const input = parsed.data;

  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return apiFail('captchaFailed', 400);
  }

  const emailLimit = await consumeRateLimit(`forgot:${input.email}`, 3, 60 * 60);

  if (!emailLimit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const user = await prisma.user.findFirst({
    where: { email: input.email, deletedAt: null, passwordHash: { not: null } },
    select: { id: true, preferredLanguage: true },
  });

  if (user) {
    const locale = isLocale(user.preferredLanguage) ? user.preferredLanguage : input.language;
    const token = generateToken(32);

    await getRedis().set(
      `prt:${hashToken(token)}`,
      JSON.stringify({ userId: user.id }),
      'EX',
      AUTH_LIMITS.passwordResetMinutes * 60,
    );

    const link = `${site.url}/${locale}/reset-password?token=${encodeURIComponent(token)}`;

    try {
      await sendMail({ to: input.email, ...buildMail('reset', locale, link) });
    } catch (error) {
      console.error('[forgot] the reset email did not go out', error);
    }
  }

  return apiOk();
}
