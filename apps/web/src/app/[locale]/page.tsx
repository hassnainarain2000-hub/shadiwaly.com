import { Search, Send, UserRoundPlus } from 'lucide-react';
import { notFound } from 'next/navigation';
import { getTranslations, setRequestLocale } from 'next-intl/server';

import { isLocale } from '@shadiwaly/i18n';

import { LanguageSwitcher } from '@/components/language-switcher';
import { SiteFooter } from '@/components/site-footer';
import { SiteHeader } from '@/components/site-header';
import { site } from '@/lib/site';

type HomePageProps = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: HomePageProps) {
  const { locale } = await params;

  if (!isLocale(locale)) {
    notFound();
  }

  setRequestLocale(locale);

  const t = await getTranslations('hero');
  const tHow = await getTranslations('how');
  const tNav = await getTranslations('nav');

  const steps = [
    { icon: UserRoundPlus, title: tHow('step1Title'), body: tHow('step1Body') },
    { icon: Search, title: tHow('step2Title'), body: tHow('step2Body') },
    { icon: Send, title: tHow('step3Title'), body: tHow('step3Body') },
  ];

  return (
    <div className="flex min-h-dvh flex-col">
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-4 focus:z-50 focus:rounded-button focus:bg-surface focus:px-4 focus:py-3 focus:text-primary"
      >
        {tNav('skipToContent')}
      </a>

      <SiteHeader languageSwitcher={<LanguageSwitcher label={tNav('language')} />} />

      <main id="main" className="flex-1">
        <section className="mx-auto w-full max-w-[1200px] px-4 pb-12 pt-14 sm:px-6 md:pb-16 md:pt-24">
          <div className="max-w-[720px]">
            <p className="inline-flex items-center gap-2 rounded-full border border-secondary px-4 py-1.5 text-sm font-medium text-accent">
              <span aria-hidden="true" className="size-1.5 rounded-full bg-secondary" />
              {t('eyebrow')}
            </p>
            <h1 className="mt-6 text-[2rem] font-bold tracking-tight text-accent sm:text-[2.5rem] md:text-[3.5rem] md:leading-[1.2]">
              {t('title')}
            </h1>
            <p className="mt-4 max-w-[38rem] text-base text-text/85 sm:text-lg">{t('subtitle')}</p>
            <div className="mt-8">
              <a className="btn-primary" href="#how-it-works">
                {t('cta')}
              </a>
            </div>
          </div>
        </section>

        <section
          id="how-it-works"
          aria-labelledby="how-it-works-title"
          className="border-t border-secondary/40 bg-accent-soft"
        >
          <div className="mx-auto w-full max-w-[1200px] px-4 py-14 sm:px-6 md:py-16">
            <h2 id="how-it-works-title" className="text-[1.5rem] font-bold sm:text-[2rem]">
              {tHow('title')}
            </h2>
            <p className="mt-2 max-w-[40rem] text-base text-text/80">{tHow('subtitle')}</p>

            <ul className="mt-10 grid gap-4 sm:grid-cols-2 md:grid-cols-3 md:gap-6">
              {steps.map((step, index) => (
                <li
                  key={step.title}
                  className="rounded-card border border-secondary/40 bg-surface p-6"
                >
                  <span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-primary">
                    <step.icon aria-hidden="true" className="size-5" strokeWidth={1.75} />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold">
                    <span className="text-secondary" aria-hidden="true">
                      {index + 1}.
                    </span>{' '}
                    {step.title}
                  </h3>
                  <p className="mt-2 text-base text-text/80">{step.body}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      <SiteFooter siteName={site.name} domain={site.domain} />
    </div>
  );
}
