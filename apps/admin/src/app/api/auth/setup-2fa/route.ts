import { prisma } from '@shadiwaly/db';
import { adminSetupSchema, verifyTotpCode } from '@shadiwaly/shared/auth';
import { NextResponse } from 'next/server';

import { writeAuditLog } from '@/lib/audit';
import { clientIp } from '@/lib/request';
import {
  clearEnrollCookie,
  getEnrollClaims,
  startAdminSession,
  STAFF_ROLES,
} from '@/lib/session';

export const runtime = 'nodejs';

function fail(error: string, status = 400) {
  const response = NextResponse.json({ ok: false, error }, { status });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}

export async function POST(request: Request) {
  const claims = await getEnrollClaims();

  if (!claims) {
    return fail('unauthorized', 401);
  }

  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return fail('invalidInput', 400);
  }

  const parsed = adminSetupSchema.safeParse(body);

  if (!parsed.success) {
    return fail('codeInvalid', 400);
  }

  const user = await prisma.user.findFirst({
    where: { id: claims.sub, deletedAt: null, status: 'ACTIVE', role: { in: [...STAFF_ROLES] } },
    select: { id: true, email: true, role: true, twoFactorSecret: true },
  });

  if (!user?.twoFactorSecret) {
    return fail('unauthorized', 401);
  }

  if (!(await verifyTotpCode(user.twoFactorSecret, parsed.data.code))) {
    return fail('codeInvalid', 400);
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorEnabledAt: new Date() },
  });

  await clearEnrollCookie();
  await startAdminSession(user, request);
  await writeAuditLog({
    actorId: user.id,
    action: 'admin.two_factor_enabled',
    entity: 'user',
    entityId: user.id,
    ip: clientIp(request),
  });

  const response = NextResponse.json({ ok: true, next: '/' });
  response.headers.set('Cache-Control', 'no-store');
  return response;
}
