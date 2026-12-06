'use client';

import { useLocale } from 'next-intl';

import { localeNames, locales, type Locale } from '@shadiwaly/i18n';

import { Link, usePathname } from '@/i18n/navigation';

type LanguageSwitcherProps = {
  label: string;
};

export function LanguageSwitcher({ label }: LanguageSwitcherProps) {
  const activeLocale = useLocale();
  const pathname = usePathname();

  return (
    <nav aria-label={label}>
      <ul className="flex flex-wrap items-center gap-1">
        {locales.map((locale: Locale) => {
          const isActive = locale === activeLocale;

          return (
            <li key={locale}>
              <Link
                href={pathname}
                locale={locale}
                hrefLang={locale}
                aria-current={isActive ? 'true' : undefined}
                className={
                  isActive
                    ? 'flex min-h-11 items-center rounded-button bg-primary px-3 text-sm font-semibold text-white'
                    : 'flex min-h-11 items-center rounded-button px-3 text-sm font-medium text-accent transition-colors hover:bg-primary-soft'
                }
              >
                {localeNames[locale]}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
