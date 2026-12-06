import bn from '../messages/bn.json';
import en from '../messages/en.json';
import hi from '../messages/hi.json';
import ur from '../messages/ur.json';

export const locales = ['ur', 'en', 'hi', 'bn'] as const;

export type Locale = (typeof locales)[number];

export const defaultLocale: Locale = 'en';

export const localeDirection: Record<Locale, 'ltr' | 'rtl'> = {
  ur: 'rtl',
  en: 'ltr',
  hi: 'ltr',
  bn: 'ltr',
};

/** Native name shown in the language switcher. */
export const localeNames: Record<Locale, string> = {
  ur: 'اردو',
  en: 'English',
  hi: 'हिन्दी',
  bn: 'বাংলা',
};

export const localeHtmlLang: Record<Locale, string> = {
  ur: 'ur',
  en: 'en',
  hi: 'hi',
  bn: 'bn',
};

export const messages: Record<Locale, typeof en> = { ur, en, hi, bn };

export function isLocale(value: string): value is Locale {
  return (locales as readonly string[]).includes(value);
}
