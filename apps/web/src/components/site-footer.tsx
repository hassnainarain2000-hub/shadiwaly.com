import { getTranslations } from 'next-intl/server';

import { localeNames, locales } from '@shadiwaly/i18n';

import { Link } from '@/i18n/navigation';

type SiteFooterProps = {
  siteName: string;
  domain: string;
};

export async function SiteFooter({ siteName, domain }: SiteFooterProps) {
  const t = await getTranslations('footer');
  const tNav = await getTranslations('nav');
  const year = new Date().getFullYear();

  return (
    <footer className="bg-accent text-background">
      <div className="mx-auto w-full max-w-[1200px] px-4 py-12 sm:px-6">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <p className="text-xl font-bold">{siteName}</p>
            <p className="mt-1 text-sm text-background/80">{t('tagline')}</p>
            <p className="mt-4 text-sm text-background/70">{domain}</p>
          </div>
          <nav aria-label={tNav('language')}>
            <ul className="flex flex-wrap gap-x-4 gap-y-2 text-sm">
              {locales.map((locale) => (
                <li key={locale}>
                  <Link href="/" locale={locale} className="underline-offset-4 hover:underline">
                    {localeNames[locale]}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="mt-10 border-t border-background/20 pt-6 text-sm text-background/70">
          © {year} {siteName}. {t('rights')}
        </p>
      </div>
    </footer>
  );
}
