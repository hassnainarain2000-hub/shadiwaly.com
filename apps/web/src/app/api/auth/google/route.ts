import { prisma } from '@shadiwaly/db';
import { googleSchema } from '@shadiwaly/shared/auth';

import { apiFail, apiOk, firstIssueField, readJson } from '@/lib/auth/http';
import { verifyGoogleCredential } from '@/lib/auth/google';
import { consumeRateLimit } from '@/lib/auth/rate-limit';
import { clientIp } from '@/lib/auth/request';
import { startSession } from '@/lib/auth/session';
import { verifyTurnstile } from '@/lib/auth/turnstile';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = await consumeRateLimit(`google:${ip ?? 'unknown'}`, 10, 15 * 60);

  if (!limit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const body = await readJson(request);

  if (!body) {
    return apiFail('invalidInput', 400);
  }

  const parsed = googleSchema.safeParse(body);

  if (!parsed.success) {
    return apiFail('invalidInput', 400, firstIssueField(parsed.error.issues));
  }

  const input = parsed.data;

  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return apiFail('captchaFailed', 400);
  }

  const profile = await verifyGoogleCredential(input.credential);

  if (!profile) {
    return apiFail('googleFailed', 401);
  }

  let user = await prisma.user.findFirst({
    where: { googleSub: profile.sub, deletedAt: null },
    select: { id: true, email: true, role: true, status: true },
  });

  if (!user) {
    const byEmail = await prisma.user.findFirst({
      where: { email: profile.email, deletedAt: null },
      select: { id: true, email: true, role: true, status: true, emailVerifiedAt: true },
    });

    if (byEmail) {
      user = await prisma.user.update({
        where: { id: byEmail.id },
        data: {
          googleSub: profile.sub,
          emailVerifiedAt: byEmail.emailVerifiedAt ?? new Date(),
        },
        select: { id: true, email: true, role: true, status: true },
      });
    } else {
      user = await prisma.user.create({
        data: {
          email: profile.email,
          googleSub: profile.sub,
          emailVerifiedAt: profile.emailVerified ? new Date() : null,
          preferredLanguage: 'en',
        },
        select: { id: true, email: true, role: true, status: true },
      });
    }
  }

  if (user.status !== 'ACTIVE') {
    return apiFail('accountSuspended', 403);
  }

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await startSession(user, request);

  return apiOk({ redirect: '/account' });
}
