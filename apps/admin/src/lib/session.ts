import { randomUUID } from 'node:crypto';

import { prisma } from '@shadiwaly/db';
import { AUTH_LIMITS } from '@shadiwaly/shared';
import {
  generateToken,
  hashToken,
  signAccessToken,
  verifyAccessToken,
} from '@shadiwaly/shared/auth';
import { cookies } from 'next/headers';
import { cache } from 'react';

import { clientIp, deviceFingerprint } from './request';

const ADMIN_COOKIE = 'sdw_admin';
const ENROLL_COOKIE = 'sdw_admin_enroll';

export const STAFF_ROLES = ['MODERATOR', 'ADMIN', 'SUPERADMIN'] as const;

export type AdminUser = {
  id: string;
  email: string | null;
  role: string;
  lastLoginAt: Date | null;
  twoFactorEnabledAt: Date | null;
};

function secureCookies(): boolean {
  return (process.env.ADMIN_URL ?? '').startsWith('https://');
}

/** A staff account with a live session row and 2FA switched on. */
export const getAdminSession = cache(async (): Promise<AdminUser | null> => {
  const token = (await cookies()).get(ADMIN_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const claims = await verifyAccessToken(token, 'admin');

  if (!claims || claims.stage || !claims.sid) {
    return null;
  }

  const session = await prisma.refreshToken.findUnique({
    where: { id: claims.sid },
    select: { revokedAt: true, expiresAt: true },
  });

  if (!session || session.revokedAt || session.expiresAt.getTime() <= Date.now()) {
    return null;
  }

  return prisma.user.findFirst({
    where: {
      id: claims.sub,
      deletedAt: null,
      status: 'ACTIVE',
      role: { in: [...STAFF_ROLES] },
    },
    select: {
      id: true,
      email: true,
      role: true,
      lastLoginAt: true,
      twoFactorEnabledAt: true,
    },
  });
});

export async function startAdminSession(
  user: { id: string; email: string | null; role: string },
  request: Request,
): Promise<void> {
  const session = await prisma.refreshToken.create({
    data: {
      userId: user.id,
      familyId: randomUUID(),
      tokenHash: hashToken(generateToken(32)),
      device: deviceFingerprint(request),
      ip: clientIp(request),
      expiresAt: new Date(Date.now() + AUTH_LIMITS.adminSessionHours * 60 * 60 * 1000),
    },
    select: { id: true },
  });

  const token = await signAccessToken(
    {
      sub: user.id,
      role: user.role,
      email: user.email,
      scope: 'admin',
      sid: session.id,
    },
    AUTH_LIMITS.adminSessionHours * 60 * 60,
  );

  (await cookies()).set(ADMIN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookies(),
    path: '/',
    maxAge: AUTH_LIMITS.adminSessionHours * 60 * 60,
  });
}

/** Short lived token that only allows the 2FA setup screen. */
export async function startEnrollToken(user: {
  id: string;
  email: string | null;
  role: string;
}): Promise<void> {
  const token = await signAccessToken(
    { sub: user.id, role: user.role, email: user.email, scope: 'admin', stage: 'enroll' },
    AUTH_LIMITS.adminEnrollMinutes * 60,
  );

  (await cookies()).set(ENROLL_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: secureCookies(),
    path: '/',
    maxAge: AUTH_LIMITS.adminEnrollMinutes * 60,
  });
}

export async function getEnrollClaims() {
  const token = (await cookies()).get(ENROLL_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const claims = await verifyAccessToken(token, 'admin');

  return claims?.stage === 'enroll' ? claims : null;
}

export async function clearEnrollCookie(): Promise<void> {
  (await cookies()).delete(ENROLL_COOKIE);
}

export async function logoutAdmin(): Promise<void> {
  const jar = await cookies();
  const token = jar.get(ADMIN_COOKIE)?.value;

  if (token) {
    const claims = await verifyAccessToken(token, 'admin');

    if (claims?.sid) {
      await prisma.refreshToken.updateMany({
        where: { id: claims.sid, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }

  jar.delete(ADMIN_COOKIE);
}
