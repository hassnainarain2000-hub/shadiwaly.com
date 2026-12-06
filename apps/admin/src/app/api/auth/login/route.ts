import { prisma } from '@shadiwaly/db';
import { adminLoginSchema, verifyPassword, verifyTotpCode } from '@shadiwaly/shared/auth';
import { NextResponse } from 'next/server';

import { writeAuditLog } from '@/lib/audit';
import { clearLoginFailures, isLoginLocked, recordLoginFailure } from '@/lib/guards';
import { sendAdminMail } from '@/lib/mail';
import { consumeRateLimit } from '@/lib/rate-limit';
import { clientIp, deviceFingerprint } from '@/lib/request';
import { startAdminSession, startEnrollToken, STAFF_ROLES } from '@/lib/session';

export const runtime = 'nodejs';

function ok(data: Record<string, unknown>, status = 200) {
  const response = NextResponse.json({ ok: true, ...data }, { status });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

function fail(error: string, status = 400) {
  const response = NextResponse.json({ ok: false, error }, { status });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

async function alertOnce(
  email: string | null,
  subject: string,
  text: string,
): Promise<void> {
  if (!email) {
    return;
  }

  const allowed = await consumeRateLimit(`admin-alert:${email}`, 1, 60 * 60);

  if (!allowed) {
    return;
  }

  try {
    await sendAdminMail(email, subject, text);
  } catch (error) {
    console.error('[admin] the alert email did not go out', error);
  }
}

export async function POST(request: Request) {
  const ip = clientIp(request);

  if (!(await consumeRateLimit(`admin-login:${ip ?? 'unknown'}`, 5, 15 * 60))) {
    return fail('tooManyRequests', 429);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return fail('invalidInput', 400);
  }

  const parsed = adminLoginSchema.safeParse(body);

  if (!parsed.success) {
    return fail('invalidInput', 400);
  }

  const input = parsed.data;

  if (await isLoginLocked(input.email)) {
    return fail('accountLocked', 429);
  }

  const user = await prisma.user.findFirst({
    where: { email: input.email, deletedAt: null, role: { in: [...STAFF_ROLES] } },
    select: {
      id: true,
      email: true,
      role: true,
      status: true,
      passwordHash: true,
      twoFactorSecret: true,
      twoFactorEnabledAt: true,
    },
  });

  if (!user?.passwordHash) {
    await recordLoginFailure(input.email);
    await writeAuditLog({
      actorId: null,
      action: 'admin.login_failed',
      entity: 'user',
      entityId: null,
      after: { email: input.email, reason: 'no_account' },
      ip,
    });
    return fail('invalidCredentials', 401);
  }

  if (!(await verifyPassword(user.passwordHash, input.password))) {
    await recordLoginFailure(input.email);
    await writeAuditLog({
      actorId: user.id,
      action: 'admin.login_failed',
      entity: 'user',
      entityId: user.id,
      after: { reason: 'wrong_password' },
      ip,
    });
    await alertOnce(
      user.email,
      'Failed admin sign in',
      `Somebody tried to sign in to the admin panel as ${user.email} with a wrong password at ${new Date().toISOString()} from ${ip ?? 'unknown address'}.`,
    );
    return fail('invalidCredentials', 401);
  }

  if (user.status !== 'ACTIVE') {
    return fail('accountSuspended', 403);
  }

  if (!user.twoFactorEnabledAt) {
    await clearLoginFailures(input.email);
    await startEnrollToken(user);
    await writeAuditLog({
      actorId: user.id,
      action: 'admin.two_factor_setup_started',
      entity: 'user',
      entityId: user.id,
      ip,
    });
    return ok({ next: '/setup-2fa' });
  }

  if (!input.code) {
    return fail('codeRequired', 400);
  }

  if (!user.twoFactorSecret || !(await verifyTotpCode(user.twoFactorSecret, input.code))) {
    await recordLoginFailure(input.email);
    await writeAuditLog({
      actorId: user.id,
      action: 'admin.login_failed',
      entity: 'user',
      entityId: user.id,
      after: { reason: 'wrong_code' },
      ip,
    });
    await alertOnce(
      user.email,
      'Failed admin sign in',
      `Somebody tried to sign in to the admin panel as ${user.email} with a wrong authenticator code at ${new Date().toISOString()} from ${ip ?? 'unknown address'}.`,
    );
    return fail('codeInvalid', 401);
  }

  await clearLoginFailures(input.email);

  const device = deviceFingerprint(request);
  const seenBefore = await prisma.refreshToken.count({ where: { userId: user.id, device } });

  await prisma.user.update({ where: { id: user.id }, data: { lastLoginAt: new Date() } });
  await startAdminSession(user, request);
  await writeAuditLog({
    actorId: user.id,
    action: 'admin.login',
    entity: 'user',
    entityId: user.id,
    ip,
  });

  if (seenBefore === 0) {
    await alertOnce(
      user.email,
      'New device signed in to the admin panel',
      `The admin account ${user.email} signed in from a new device at ${new Date().toISOString()} from ${ip ?? 'unknown address'}.`,
    );
  }

  return ok({ next: '/' });
}
