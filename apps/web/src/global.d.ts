import type { Locale } from '@shadiwaly/i18n';

declare module 'next-intl' {
  interface AppConfig {
    Locale: Locale;
    Messages: typeof import('@shadiwaly/i18n').messages.en;
  }
}
