import { isLocale } from '@shadiwaly/i18n';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { AuthCard } from '@/components/auth/auth-card';
import { LoginForm } from '@/components/auth/login-form';
import { Link } from '@/i18n/navigation';

type LoginPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function LoginPage({ params, searchParams }: LoginPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const query = await searchParams;
  const t = await getTranslations('auth');

  const verified = query.verified;
  const notice =
    verified === '1'
      ? { tone: 'success' as const, text: t('emailVerifiedNow') }
      : verified === '0'
        ? { tone: 'error' as const, text: t('badLink') }
        : null;

  return (
    <AuthCard
      title={t('signInTitle')}
      subtitle={t('signInSubtitle')}
      footer={
        <>
          {t('noAccount')}{' '}
          <Link href="/signup" className="font-medium text-primary underline-offset-4 hover:underline">
            {t('signUp')}
          </Link>
        </>
      }
    >
      {notice ? (
        <p role="status" className={`mb-4 ${notice.tone === 'success' ? 'alert-success' : 'alert-error'}`}>
          {notice.text}
        </p>
      ) : null}

      <LoginForm
        googleClientId={process.env.GOOGLE_CLIENT_ID || null}
        turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || null}
      />
    </AuthCard>
  );
}
