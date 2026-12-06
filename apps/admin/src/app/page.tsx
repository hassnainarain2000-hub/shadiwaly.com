export default function AdminHomePage() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[720px] flex-col justify-center px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-[0.16em] text-secondary">
        Shadiwaly
      </p>
      <h1 className="mt-3 text-[2rem] font-bold">Admin panel</h1>
      <div className="mt-8 rounded-card border border-secondary/40 bg-surface p-6">
        <p className="text-base">
          The project setup module is in place. This app is separate from the public site and
          stays out of search results.
        </p>
        <dl className="mt-6 grid gap-3 text-sm">
          <div className="flex justify-between gap-4 border-b border-secondary/30 pb-3">
            <dt className="text-text/70">Sign in with email and 2FA</dt>
            <dd className="font-medium">Auth module</dd>
          </div>
          <div className="flex justify-between gap-4 border-b border-secondary/30 pb-3">
            <dt className="text-text/70">Profiles and approval</dt>
            <dd className="font-medium">Admin modules</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-text/70">Database schema</dt>
            <dd className="font-medium">Step 3</dd>
          </div>
        </dl>
      </div>
    </main>
  );
}
