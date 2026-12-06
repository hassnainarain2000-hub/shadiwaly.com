import { randomUUID } from 'node:crypto';

import { prisma } from '@shadiwaly/db';
import { AUTH_LIMITS } from '@shadiwaly/shared';
import {
  createRefreshToken,
  hashToken,
  signAccessToken,
  verifyAccessToken,
} from '@shadiwaly/shared/auth';
import { cookies } from 'next/headers';
import { cache } from 'react';

import { clientIp, deviceFingerprint } from './request';

const ACCESS_COOKIE = 'sdw_at';
const REFRESH_COOKIE = 'sdw_rt';

export type SessionUser = {
  id: string;
  email: string | null;
  phone: string | null;
  role: string;
  preferredLanguage: string;
  emailVerifiedAt: Date | null;
  phoneVerifiedAt: Date | null;
};

const REFRESH_TTL_MS = AUTH_LIMITS.refreshTokenDays * 24 * 60 * 60 * 1000;

function secureCookies(): boolean {
  return (process.env.APP_URL ?? '').startsWith('https://');
}

/**
 * The access token is checked here, the row is read too, so a suspended or
 * deleted account loses access before its token runs out.
 */
export const getSessionUser = cache(async (): Promise<SessionUser | null> => {
  const token = (await cookies()).get(ACCESS_COOKIE)?.value;

  if (!token) {
    return null;
  }

  const claims = await verifyAccessToken(token, 'web');

  if (!claims) {
    return null;
  }

  return prisma.user.findFirst({
    where: { id: claims.sub, deletedAt: null, status: 'ACTIVE' },
    select: {
      id: true,
      email: true,
      phone: true,
      role: true,
      preferredLanguage: true,
      emailVerifiedAt: true,
      phoneVerifiedAt: true,
    },
  });
});

export async function setSessionCookies(input: {
  accessToken: string;
  refreshToken: string;
}): Promise<void> {
  const jar = await cookies();
  const secure = secureCookies();

  jar.set(ACCESS_COOKIE, input.accessToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: AUTH_LIMITS.accessTokenMinutes * 60,
  });

  jar.set(REFRESH_COOKIE, input.refreshToken, {
    httpOnly: true,
    sameSite: 'lax',
    secure,
    path: '/',
    maxAge: Math.floor(REFRESH_TTL_MS / 1000),
  });
}

export async function clearSessionCookies(): Promise<void> {
  const jar = await cookies();
  jar.delete(ACCESS_COOKIE);
  jar.delete(REFRESH_COOKIE);
}

/** Starts a new token family for this device. */
export async function startSession(
  user: { id: string; email: string | null; role: string },
  request: Request,
): Promise<void> {
  const familyId = randomUUID();
  const { token, hash } = createRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: user.id,
      familyId,
      tokenHash: hash,
      device: deviceFingerprint(request),
      ip: clientIp(request),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  const accessToken = await signAccessToken(
    { sub: user.id, role: user.role, email: user.email, scope: 'web' },
    AUTH_LIMITS.accessTokenMinutes * 60,
  );

  await setSessionCookies({ accessToken, refreshToken: token });
}

export type RotationResult =
  | { ok: true; userId: string }
  | { ok: false; reason: 'missing' | 'expired' | 'reused' };

/**
 * Single use refresh token. A token that was already rotated means the cookie
 * was replayed, so the whole family is revoked.
 */
export async function rotateSession(request: Request): Promise<RotationResult> {
  const raw = (await cookies()).get(REFRESH_COOKIE)?.value;

  if (!raw) {
    return { ok: false, reason: 'missing' };
  }

  const row = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(raw) },
    include: {
      user: {
        select: { id: true, email: true, role: true, status: true, deletedAt: true },
      },
    },
  });

  if (!row) {
    await clearSessionCookies();
    return { ok: false, reason: 'missing' };
  }

  if (row.revokedAt) {
    await prisma.refreshToken.updateMany({
      where: { familyId: row.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await clearSessionCookies();
    return { ok: false, reason: 'reused' };
  }

  if (row.expiresAt.getTime() <= Date.now() || row.user.deletedAt || row.user.status !== 'ACTIVE') {
    await prisma.refreshToken.update({
      where: { id: row.id },
      data: { revokedAt: new Date() },
    });
    await clearSessionCookies();
    return { ok: false, reason: 'expired' };
  }

  const claimed = await prisma.refreshToken.updateMany({
    where: { id: row.id, revokedAt: null },
    data: { revokedAt: new Date() },
  });

  if (claimed.count !== 1) {
    await prisma.refreshToken.updateMany({
      where: { familyId: row.familyId, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    await clearSessionCookies();
    return { ok: false, reason: 'reused' };
  }

  const { token, hash } = createRefreshToken();

  await prisma.refreshToken.create({
    data: {
      userId: row.userId,
      familyId: row.familyId,
      tokenHash: hash,
      device: deviceFingerprint(request),
      ip: clientIp(request),
      expiresAt: new Date(Date.now() + REFRESH_TTL_MS),
    },
  });

  const accessToken = await signAccessToken(
    { sub: row.userId, role: row.user.role, email: row.user.email, scope: 'web' },
    AUTH_LIMITS.accessTokenMinutes * 60,
  );

  await setSessionCookies({ accessToken, refreshToken: token });

  return { ok: true, userId: row.userId };
}

/** Sign out on this device: the whole token family goes. */
export async function revokeCurrentFamily(): Promise<void> {
  const raw = (await cookies()).get(REFRESH_COOKIE)?.value;

  if (raw) {
    const row = await prisma.refreshToken.findUnique({
      where: { tokenHash: hashToken(raw) },
      select: { familyId: true },
    });

    if (row) {
      await prisma.refreshToken.updateMany({
        where: { familyId: row.familyId, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
  }

  await clearSessionCookies();
}

export async function revokeAllSessions(userId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: { userId, revokedAt: null },
    data: { revokedAt: new Date() },
  });
  await clearSessionCookies();
}

export async function countActiveSessions(userId: string): Promise<number> {
  return prisma.refreshToken.count({
    where: { userId, revokedAt: null, expiresAt: { gt: new Date() } },
  });
}
