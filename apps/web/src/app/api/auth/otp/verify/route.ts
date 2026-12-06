import { prisma } from '@shadiwaly/db';
import { otpVerifySchema } from '@shadiwaly/shared/auth';

import { apiFail, apiOk, firstIssueField, readJson } from '@/lib/auth/http';
import { verifyOtp } from '@/lib/auth/otp';
import { consumeRateLimit } from '@/lib/auth/rate-limit';
import { clientIp } from '@/lib/auth/request';
import { getSessionUser, startSession } from '@/lib/auth/session';

export const runtime = 'nodejs';

export async function POST(request: Request) {
  const ip = clientIp(request);
  const limit = await consumeRateLimit(`otp-verify:${ip ?? 'unknown'}`, 20, 60 * 60);

  if (!limit.allowed) {
    return apiFail('tooManyRequests', 429);
  }

  const body = await readJson(request);

  if (!body) {
    return apiFail('invalidInput', 400);
  }

  const parsed = otpVerifySchema.safeParse(body);

  if (!parsed.success) {
    return apiFail('invalidInput', 400, firstIssueField(parsed.error.issues));
  }

  const input = parsed.data;
  const outcome = await verifyOtp(input.email, input.code);

  if (outcome.result === 'locked') {
    return apiFail('codeLocked', 429);
  }

  if (outcome.result === 'expired') {
    return apiFail('codeExpired', 400);
  }

  if (outcome.result === 'invalid') {
    return apiFail('codeInvalid', 400, 'code');
  }

  const session = await getSessionUser();

  if (session) {
    const taken = await prisma.user.findFirst({
      where: { email: input.email, deletedAt: null, id: { not: session.id } },
      select: { id: true },
    });

    if (taken) {
      return apiFail('emailTaken', 409, 'email');
    }

    await prisma.user.update({
      where: { id: session.id },
      data: { email: input.email, emailVerifiedAt: new Date() },
    });
    await prisma.verification.create({
      data: {
        userId: session.id,
        type: 'EMAIL',
        status: 'APPROVED',
        reviewedAt: new Date(),
      },
    });

    return apiOk({ attached: true });
  }

  const existing = await prisma.user.findFirst({
    where: { email: input.email, deletedAt: null },
    select: { id: true, email: true, role: true, status: true },
  });

  if (existing && existing.status !== 'ACTIVE') {
    return apiFail('accountSuspended', 403);
  }

  let user = existing;

  if (!user) {
    user = await prisma.user.create({
      data: {
        email: input.email,
        emailVerifiedAt: new Date(),
        preferredLanguage: input.language,
      },
      select: { id: true, email: true, role: true, status: true },
    });
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { emailVerifiedAt: new Date(), lastLoginAt: new Date() },
  });

  await prisma.verification.create({
    data: {
      userId: user.id,
      type: 'EMAIL',
      status: 'APPROVED',
      reviewedAt: new Date(),
    },
  });

  await startSession(user, request);

  return apiOk({ redirect: '/account' });
}
