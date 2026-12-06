import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { NextIntlClientProvider } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import {
  Inter,
  Noto_Nastaliq_Urdu,
  Noto_Sans_Bengali,
  Noto_Sans_Devanagari,
} from 'next/font/google';
import type { ReactNode } from 'react';

import { isLocale, localeDirection, localeHtmlLang, messages } from '@shadiwaly/i18n';

import { SessionRefresher } from '@/components/session-refresher';
import { site } from '@/lib/site';

import '../globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter', display: 'swap' });
const nastaliq = Noto_Nastaliq_Urdu({
  subsets: ['arabic'],
  weight: ['400', '700'],
  variable: '--font-nastaliq',
  display: 'swap',
});
const devanagari = Noto_Sans_Devanagari({
  subsets: ['devanagari'],
  variable: '--font-devanagari',
  display: 'swap',
});
const bengali = Noto_Sans_Bengali({
  subsets: ['bengali'],
  variable: '--font-bengali',
  display: 'swap',
});

type LocaleLayoutProps = {
  children: ReactNode;
  params: Promise<{ locale: string }>;
};

export function generateStaticParams() {
  return Object.keys(messages).map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;

  if (!isLocale(locale)) {
    return {};
  }

  const t = await getTranslations({ locale, namespace: 'meta' });

  return {
    metadataBase: new URL(site.url),
    title: `${t('title')} | ${site.name}`,
    description: t('description'),
  };
}

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const fontVariables = [inter, nastaliq, devanagari, bengali]
    .map((font) => font.variable)
    .join(' ');

  return (
    <html
      lang={localeHtmlLang[locale]}
      dir={localeDirection[locale]}
      className={fontVariables}
      data-theme="rose-royal"
    >
      <body className="min-h-dvh bg-background text-text antialiased">
        <NextIntlClientProvider locale={locale} messages={messages[locale]}>
          <SessionRefresher />
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
