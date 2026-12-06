import { redirect } from 'next/navigation';

import { getAdminSession } from '@/lib/session';

import { LoginForm } from './login-form';

export const dynamic = 'force-dynamic';

export default async function AdminLoginPage() {
  const admin = await getAdminSession();

  if (admin) {
    redirect('/');
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col justify-center px-6 py-12">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-secondary">Shadiwaly</p>
      <h1 className="mt-2 text-[1.75rem] font-bold">Admin panel</h1>
      <p className="mt-2 text-sm text-text/75">
        Staff only. Email, password and the code from your authenticator app.
      </p>

      <div className="card mt-6">
        <LoginForm />
      </div>

      <p className="mt-4 text-xs text-text/60">
        The first superadmin is created from the command line, not from this screen.
      </p>
    </main>
  );
}
