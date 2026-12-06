import { isLocale } from '@shadiwaly/i18n';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { AuthCard } from '@/components/auth/auth-card';
import { SignupForm } from '@/components/auth/signup-form';
import { Link } from '@/i18n/navigation';

type SignupPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function SignupPage({ params }: SignupPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations('auth');

  return (
    <AuthCard
      title={t('signUpTitle')}
      subtitle={t('signUpSubtitle')}
      footer={
        <>
          {t('haveAccount')}{' '}
          <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
            {t('signIn')}
          </Link>
        </>
      }
    >
      <SignupForm
        googleClientId={process.env.GOOGLE_CLIENT_ID || null}
        turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || null}
      />
    </AuthCard>
  );
}
