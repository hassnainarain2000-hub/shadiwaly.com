import { isLocale } from '@shadiwaly/i18n';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { AuthCard } from '@/components/auth/auth-card';
import { Link } from '@/i18n/navigation';

type VerifyEmailPageProps = {
  params: Promise<{ locale: string }>;
};

export default async function VerifyEmailPage({ params }: VerifyEmailPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations('auth');

  return (
    <AuthCard
      title={t('verifyEmailTitle')}
      subtitle={t('verifyEmailPending')}
      footer={
        <Link href="/account" className="font-medium text-primary underline-offset-4 hover:underline">
          {t('accountTitle')}
        </Link>
      }
    >
      <p role="status" className="alert-success">
        {t('verifyEmailSent')}
      </p>
    </AuthCard>
  );
}
