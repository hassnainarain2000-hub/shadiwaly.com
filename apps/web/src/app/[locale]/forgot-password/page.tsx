import { isLocale } from '@shadiwaly/i18n';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { AuthCard } from '@/components/auth/auth-card';
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form';
import { Link } from '@/i18n/navigation';

type ForgotPasswordPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function ForgotPasswordPage({ params }: ForgotPasswordPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations('auth');

  return (
    <AuthCard
      title={t('resetTitle')}
      subtitle={t('resetSubtitle')}
      footer={
        <Link href="/login" className="font-medium text-primary underline-offset-4 hover:underline">
          {t('signIn')}
        </Link>
      }
    >
      <ForgotPasswordForm turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || null} />
    </AuthCard>
  );
}
