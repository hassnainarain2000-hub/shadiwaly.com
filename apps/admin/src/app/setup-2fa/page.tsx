import { prisma } from '@shadiwaly/db';
import { createTotpSecret, totpProvisioningUri } from '@shadiwaly/shared/auth';
import { redirect } from 'next/navigation';

import { getAdminSession, getEnrollClaims } from '@/lib/session';

import { SetupForm } from './setup-form';

export const dynamic = 'force-dynamic';

export default async function SetupTwoFactorPage() {
  const claims = await getEnrollClaims();

  if (!claims) {
    const admin = await getAdminSession();
    redirect(admin ? '/' : '/login');
  }

  const user = await prisma.user.findUnique({
    where: { id: claims.sub },
    select: { id: true, email: true, twoFactorSecret: true, twoFactorEnabledAt: true },
  });

  if (!user) {
    redirect('/login');
  }

  if (user.twoFactorEnabledAt) {
    redirect('/');
  }

  let secret = user.twoFactorSecret;

  if (!secret) {
    secret = createTotpSecret();
    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactorSecret: secret },
    });
  }

  const issuer = process.env.SITE_NAME ?? 'Shadiwaly';
  const uri = totpProvisioningUri(secret, user.email ?? 'admin', issuer);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[560px] flex-col justify-center px-6 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Shadiwaly</p>
      <h1 className="mt-2 text-[1.75rem] font-bold">Set up 2FA</h1>
      <p className="mt-2 text-sm text-text/75">
        Admin sign in always needs a code from an authenticator app. Add this key, then type the
        6 digit code the app shows.
      </p>

      <div className="card mt-6 space-y-4">
        <div>
          <p className="field-label">Key</p>
          <code dir="ltr" className="mt-1 block break-all rounded-[10px] bg-background px-3 py-2 text-sm">
            {secret}
          </code>
        </div>

        <div>
          <p className="field-label">Setup link</p>
          <code dir="ltr" className="mt-1 block break-all rounded-[10px] bg-background px-3 py-2 text-xs">
            {uri}
          </code>
        </div>

        <SetupForm />
      </div>
    </main>
  );
}
