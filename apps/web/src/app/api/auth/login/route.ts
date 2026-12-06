import { prisma } from '@shadiwaly/db';
import { loginSchema, verifyPassword } from '@shadiwaly/shared/auth';

import { apiFail, apiOk, firstIssueField, readJson } from '@/lib/auth/http';
import { clearLoginFailures, isLoginLocked, recordLoginFailure } from '@/lib/auth/guards';
import { consumeRateLimit } from '@/lib/auth/rate-limit';
import { clientIp } from '@/lib/auth/request';
import { startSession } from '@/lib/auth/session';
import { verifyTurnstile } from '@/lib/auth/turnstile';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = await consumeRateLimit(`login:${ip ?? 'unknown'}`, 10, 15 * 60);

  if (!limit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const body = await readJson(request);

  if (!body) {
    return apiFail('invalidInput', 400);
  }

  const parsed = loginSchema.safeParse(body);

  if (!parsed.success) {
    return apiFail('invalidInput', 400, firstIssueField(parsed.error.issues));
  }

  const input = parsed.data;

  if (!(await verifyTurnstile(input.turnstileToken, ip))) {
    return apiFail('captchaFailed', 400);
  }

  if (await isLoginLocked(input.email)) {
    return apiFail('accountLocked', 429);
  }

  const user = await prisma.user.findFirst({
    where: { email: input.email, deletedAt: null },
    select: { id: true, email: true, role: true, status: true, passwordHash: true },
  });

  if (!user?.passwordHash) {
    await recordLoginFailure(input.email);
    return apiFail('invalidCredentials', 401);
  }

  if (!(await verifyPassword(user.passwordHash, input.password))) {
    await recordLoginFailure(input.email);
    return apiFail('invalidCredentials', 401);
  }

  if (user.status !== 'ACTIVE') {
    return apiFail('accountSuspended', 403);
  }

  await clearLoginFailures(input.email);
  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await startSession(user, request);

  return apiOk({ redirect: '/account' });
}
