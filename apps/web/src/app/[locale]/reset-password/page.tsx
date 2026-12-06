import { isLocale } from '@shadiwaly/i18n';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound } from 'next/navigation';

import { AuthCard } from '@/components/auth/auth-card';
import { ResetPasswordForm } from '@/components/auth/reset-password-form';
import { Link } from '@/i18n/navigation';

type ResetPasswordPageProps = {
  params: Promise<{ locale: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export default async function ResetPasswordPage({ params, searchParams }: ResetPasswordPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const query = await searchParams;
  const token = typeof query.token === 'string' ? query.token : '';
  const t = await getTranslations('auth');

  return (
    <AuthCard
      title={t('resetTitle')}
      subtitle={t('resetSubtitle')}
      footer={
        <Link href="/forgot-password" className="font-medium text-primary underline-offset-4 hover:underline">
          {t('sendResetLink')}
        </Link>
      }
    >
      {token.length >= 20 ? (
        <ResetPasswordForm token={token} />
      ) : (
        <p role="alert" className="alert-error">
          {t('badLink')}
        </p>
      )}
    </AuthCard>
  );
}
