import { isLocale, localeNames, type Locale } from '@shadiwaly/i18n';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { notFound, redirect } from 'next/navigation';

import { AuthCard } from '@/components/auth/auth-card';
import { PhoneForm } from '@/components/auth/phone-form';
import { SessionActions } from '@/components/auth/session-actions';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { LanguageSwitcher } from '@/components/language-switcher';
import { getSessionUser, countActiveSessions } from '@/lib/auth/session';
import { site } from '@/lib/site';

export const dynamic = 'force-dynamic';

type AccountPageProps = {
  params: Promise<{ locale: string }>;
};

function Status({ done, doneText, pendingText }: { done: boolean; doneText: string; pendingText: string }) {
  return (
    <span
      className={
        done
          ? 'inline-flex items-center rounded-full border border-secondary px-3 py-0.5 text-sm font-medium text-accent'
          : 'inline-flex items-center rounded-full border border-secondary/50 px-3 py-0.5 text-sm font-medium text-text/70'
      }
    >
      {done ? doneText : pendingText}
    </span>
  );
}

export default async function AccountPage({ params }: AccountPageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const user = await getSessionUser();

  if (!user) {
    redirect(`/${locale}/login`);
  }

  const t = await getTranslations('auth');
  const tNav = await getTranslations('nav');
  const sessions = await countActiveSessions(user.id);

  return (
    <div className="flex min-h-dvh flex-col">
      <SiteHeader languageSwitcher={<LanguageSwitcher label={tNav('language')} />} />

      <AuthCard title={t('accountTitle')} subtitle={t('accountSubtitle')}>
        <dl className="space-y-4">
          <div>
            <dt className="field-label">{t('email')}</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              {user.email ? <span dir="ltr">{user.email}</span> : null}
              <Status
                done={Boolean(user.emailVerifiedAt)}
                doneText={t('verified')}
                pendingText={t('notVerified')}
              />
            </dd>
          </div>

          <div>
            <dt className="field-label">{t('phone')}</dt>
            <dd className="mt-1 flex flex-wrap items-center gap-2">
              {user.phone ? <span dir="ltr">{user.phone}</span> : null}
              <Status
                done={Boolean(user.phoneVerifiedAt)}
                doneText={t('verified')}
                pendingText={t('notVerified')}
              />
            </dd>
          </div>

          <div>
            <dt className="field-label">{t('languageLabel')}</dt>
            <dd className="mt-1">{localeNames[locale as Locale]}</dd>
          </div>
        </dl>

        <section className="mt-8 border-t border-secondary/40 pt-6">
          <h2 className="text-lg font-semibold">{t('phoneTitle')}</h2>
          <p className="mt-1 text-sm text-text/80">{t('phoneSubtitle')}</p>
          <div className="mt-4">
            <PhoneForm turnstileSiteKey={process.env.TURNSTILE_SITE_KEY || null} />
          </div>
        </section>

        <section className="mt-8 border-t border-secondary/40 pt-6">
          <h2 className="text-lg font-semibold">{t('sessionsTitle')}</h2>
          <p className="mt-1 text-sm text-text/80">{t('sessionsBody', { count: sessions })}</p>
          <div className="mt-4">
            <SessionActions />
          </div>
        </section>
      </AuthCard>

      <SiteFooter siteName={site.name} domain={site.domain} />
    </div>
  );
}
