import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_LOCALE,
  I18nContext,
  LOCALES,
  LOCALE_STORAGE_KEY,
  interpolate,
  isLocale,
  readStoredLocale,
  type I18nContextValue,
  type Locale,
  type Translations,
} from '@/i18n/config';
import { en } from '@/i18n/translations/en';
import { fi } from '@/i18n/translations/fi';

const DICTIONARIES: Record<Locale, Translations> = { en, fi };

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => readStoredLocale());

  const applyLocale = useCallback((next: Locale) => {
    const valid = isLocale(next) ? next : DEFAULT_LOCALE;
    setLocaleState(valid);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, valid);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useLayoutEffect(() => {
    const meta = LOCALES.find((item) => item.code === locale);
    const dir = meta?.dir ?? 'ltr';
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale]);

  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const dictionary = DICTIONARIES[locale];
    const template = dictionary[key] ?? DICTIONARIES.en[key] ?? key;
    return params ? interpolate(template, params) : template;
  }, [locale]);

  const formatNumber = useCallback((value: number, options?: Intl.NumberFormatOptions): string => {
    try {
      return new Intl.NumberFormat(locale, options).format(value);
    } catch {
      return String(value);
    }
  }, [locale]);

  const formatDate = useCallback((value: string | number | Date, options?: Intl.DateTimeFormatOptions): string => {
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    try {
      return new Intl.DateTimeFormat(locale, options ?? { dateStyle: 'medium' }).format(date);
    } catch {
      return date.toISOString().slice(0, 10);
    }
  }, [locale]);

  const value = useMemo<I18nContextValue>(() => ({
    locale,
    dir: LOCALES.find((item) => item.code === locale)?.dir ?? 'ltr',
    setLocale: applyLocale,
    t,
    formatNumber,
    formatDate,
  }), [locale, applyLocale, t, formatNumber, formatDate]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
