import { isLocale, type Locale } from '@shadiwaly/i18n';
import { prisma } from '@shadiwaly/db';
import { hashToken } from '@shadiwaly/shared/auth';
import { NextResponse } from 'next/server';

import { getRedis } from '@/lib/redis';
import { site } from '@/lib/site';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function localeFrom(value: string | null): Locale {
  return value && isLocale(value) ? value : 'en';
}

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get('token') ?? '';
  const locale = localeFrom(url.searchParams.get('locale'));
  const done = (verified: boolean) =>
    NextResponse.redirect(new URL(`/${locale}/login?verified=${verified ? '1' : '0'}`, site.url), 303);

  if (!token) {
    return done(false);
  }

  const key = `evt:${hashToken(token)}`;
  const redis = getRedis();
  const raw = await redis.get(key);

  if (!raw) {
    return done(false);
  }

  const data = JSON.parse(raw) as { userId: string };
  await redis.del(key);

  const user = await prisma.user.findFirst({
    where: { id: data.userId, deletedAt: null },
    select: { id: true, emailVerifiedAt: true },
  });

  if (!user) {
    return done(false);
  }

  if (!user.emailVerifiedAt) {
    await prisma.user.update({
      where: { id: user.id },
      data: { emailVerifiedAt: new Date() },
    });
    await prisma.verification.create({
      data: {
        userId: user.id,
        type: 'EMAIL',
        status: 'APPROVED',
        reviewedAt: new Date(),
      },
    });
  }

  return done(true);
}
