import { prisma } from '@shadiwaly/db';
import { redirect } from 'next/navigation';

import { SignOutButton } from '@/components/sign-out-button';
import { getAdminSession } from '@/lib/session';

export const dynamic = 'force-dynamic';

function stamp(value: Date | null): string {
  return value ? value.toISOString().replace('T', ' ').slice(0, 19) : 'Never';
}

export default async function AdminHomePage() {
  const admin = await getAdminSession();

  if (!admin) {
    redirect('/login');
  }

  const [sessions, logs] = await Promise.all([
    prisma.refreshToken.count({
      where: { userId: admin.id, revokedAt: null, expiresAt: { gt: new Date() } },
    }),
    prisma.auditLog.findMany({
      where: { actorId: admin.id },
      orderBy: { createdAt: 'desc' },
      take: 12,
      select: { id: true, action: true, entity: true, entityId: true, ip: true, createdAt: true },
    }),
  ]);

  return (
    <div className="min-h-dvh">
      <header className="border-b border-secondary/40 bg-background">
        <div className="mx-auto flex w-full max-w-[1100px] flex-wrap items-center justify-between gap-3 px-6 py-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Shadiwaly</p>
            <p className="text-lg font-bold">Admin panel</p>
          </div>
          <div className="flex items-center gap-3">
            <span dir="ltr" className="text-sm text-text/80">
              {admin.email}
            </span>
            <SignOutButton />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-6 py-8">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="card">
            <p className="text-sm text-text/70">Role</p>
            <p className="mt-1 text-xl font-semibold">{admin.role}</p>
          </div>
          <div className="card">
            <p className="text-sm text-text/70">2FA</p>
            <p className="mt-1 text-xl font-semibold">
              {admin.twoFactorEnabledAt ? 'On' : 'Off'}
            </p>
          </div>
          <div className="card">
            <p className="text-sm text-text/70">Last sign in</p>
            <p className="mt-1 text-sm font-semibold">{stamp(admin.lastLoginAt)}</p>
          </div>
          <div className="card">
            <p className="text-sm text-text/70">Open sessions</p>
            <p className="mt-1 text-xl font-semibold">{sessions}</p>
          </div>
        </div>

        <section className="card mt-6">
          <h2 className="text-lg font-semibold">Audit log</h2>
          <p className="mt-1 text-sm text-text/70">
            Sign in events and security changes for this account. Entries are only added.
          </p>

          {logs.length === 0 ? (
            <p className="mt-4 text-sm text-text/70">No entries yet.</p>
          ) : (
            <div className="mt-4 overflow-x-auto">
              <table className="w-full min-w-[640px] text-start text-sm">
                <thead>
                  <tr className="border-b border-secondary/40 text-start">
                    <th className="py-2 text-start font-semibold">Time</th>
                    <th className="py-2 text-start font-semibold">Action</th>
                    <th className="py-2 text-start font-semibold">Entity</th>
                    <th className="py-2 text-start font-semibold">Address</th>
                  </tr>
                </thead>
                <tbody>
                  {logs.map((entry) => (
                    <tr key={entry.id} className="border-b border-secondary/20">
                      <td className="py-2">{stamp(entry.createdAt)}</td>
                      <td className="py-2 font-medium">{entry.action}</td>
                      <td className="py-2">
                        {entry.entity}
                        {entry.entityId ? <span className="text-text/60"> {entry.entityId.slice(0, 8)}</span> : null}
                      </td>
                      <td className="py-2" dir="ltr">
                        {entry.ip ?? 'unknown'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
