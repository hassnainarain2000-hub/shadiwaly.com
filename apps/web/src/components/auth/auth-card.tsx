import type { ReactNode } from 'react';

type AuthCardProps = {
  title: string;
  subtitle: string;
  children: ReactNode;
  footer?: ReactNode;
};

export function AuthCard({ title, subtitle, children, footer }: AuthCardProps) {
  return (
    <main className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-4 py-10 sm:px-6 md:py-16">
      <div className="mx-auto w-full max-w-[460px]">
        <div className="rounded-card border border-secondary/40 bg-surface p-6 md:p-8">
          <h1 className="text-[1.75rem] font-bold sm:text-[2rem]">{title}</h1>
          <p className="mt-2 text-base text-text/80">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        {footer ? <div className="mt-4 text-center text-sm text-text/80">{footer}</div> : null}
      </div>
    </main>
  );
}
