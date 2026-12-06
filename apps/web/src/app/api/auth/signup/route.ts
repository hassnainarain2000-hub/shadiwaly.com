import { prisma } from '@shadiwaly/db';
import { AUTH_LIMITS } from '@shadiwaly/shared';
import { generateToken, hashPassword, hashToken, signupSchema } from '@shadiwaly/shared/auth';

import { apiFail, apiOk, firstIssueField, readJson } from '@/lib/auth/http';
import { buildMail, sendMail } from '@/lib/auth/mail';
import { consumeRateLimit } from '@/lib/auth/rate-limit';
import { clientIp } from '@/lib/auth/request';
import { startSession } from '@/lib/auth/session';
import { verifyTurnstile } from '@/lib/auth/turnstile';
import { getRedis } from '@/lib/redis';
import { site } from '@/lib/site';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = await consumeRateLimit(`signup:${ip ?? 'unknown'}`, 5, 60 * 60);

  if (!limit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const body = await readJson(request);

  if (!body) {
    return apiFail('invalidInput', 400);
  }

  const parsed = signupSchema.safeParse(body);

  if (!parsed.success) {
    return apiFail('invalidInput', 400, firstIssueField(parsed.error.issues));
  }

  const input = parsed.data;

  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return apiFail('captchaFailed', 400);
  }

  const existing = await prisma.user.findFirst({
    where: { email: input.email, deletedAt: null },
    select: { id: true },
  });

  if (existing) {
    return apiFail('emailTaken', 409, 'email');
  }

  const passwordHash = await hashPassword(input.password);

  let user: { id: string; email: string | null; role: string };

  try {
    user = await prisma.user.create({
      data: {
        email: input.email,
        passwordHash,
        preferredLanguage: input.language,
      },
      select: { id: true, email: true, role: true },
    });
  } catch (error) {
    if ((error as { code?: string }).code === 'P2002') {
      return apiFail('emailTaken', 409, 'email');
    }

    throw error;
  }

  const token = generateToken(32);
  await getRedis().set(
    `evt:${hashToken(token)}`,
    JSON.stringify({ userId: user.id, locale: input.language }),
    'EX',
    AUTH_LIMITS.emailVerificationHours * 3600,
  );

  const link = `${site.url}/api/auth/verify-email?token=${encodeURIComponent(token)}&locale=${input.language}`;

  try {
    await sendMail({ to: input.email, ...buildMail('verify', input.language, link) });
  } catch (error) {
    console.error('[signup] the verification email did not go out', error);
  }

  await startSession(user, request);

  return apiOk({ redirect: '/account' }, 201);
}
