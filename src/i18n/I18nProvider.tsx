import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  DEFAULT_LOCALE,
  I18nContext,
  LOCALES,
  LOCALE_STORAGE_KEY,
  type I18nContextValue,
  type Locale,
  type Translations,
} from '@/i18n/config';
import { en } from '@/i18n/translations/en';
import { fi } from '@/i18n/translations/fi';
import { ar } from '@/i18n/translations/ar';
import { de } from '@/i18n/translations/de';
import { fr } from '@/i18n/translations/fr';
import { es } from '@/i18n/translations/es';
import { zh } from '@/i18n/translations/zh';

const DICTIONARIES: Record<Locale, Translations> = { en, fi, ar, de, fr, es, zh };

const LOCALE_CODES = new Set<string>(LOCALES.map((locale) => locale.code));

function detectInitialLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    if (isLocale(stored)) return stored;
  } catch {
    /* storage unavailable */
  }
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag.split('-')[0];
    if (LOCALE_CODES.has(base)) return base;
  }
  return DEFAULT_LOCALE;
}

function interpolate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>(() => detectInitialLocale());

  const applyLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch {
      /* storage unavailable */
    }
  }, []);

  useEffect(() => {
    const meta = LOCALES.find((item) => item.code === locale);
    const dir = meta?.dir ?? 'ltr';
    document.documentElement.lang = locale;
    document.documentElement.dir = dir;
  }, [locale]);

  const t = useCallback((key: string, params?: Record<string, string | number>): string => {
    const dictionary = DICTIONARIES[locale];
    const template = dictionary[key] ?? en[key] ?? key;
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
