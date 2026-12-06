import { defineRouting } from 'next-intl/routing';

import { defaultLocale, locales } from '@shadiwaly/i18n';

export const routing = defineRouting({
  locales,
  defaultLocale,
  // Every page lives under its language folder: /ur/, /en/, /hi/, /bn/.
  localePrefix: 'always',
  // No automatic redirect by browser language. The visitor picks the language.
  localeDetection: false,
});
