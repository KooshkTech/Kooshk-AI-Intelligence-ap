import { createContext, useContext } from 'react';
import type { AppearanceMode, ThemeId } from '@/theme';

export type Locale = 'en' | 'fi';

export const LOCALES: { code: Locale; nativeName: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', nativeName: 'English', dir: 'ltr' },
  { code: 'fi', nativeName: 'Suomi', dir: 'ltr' },
];

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'kooshk.locale';

const LOCALE_CODES = new Set<string>(LOCALES.map((locale) => locale.code));

export function isLocale(value: unknown): value is Locale {
  return typeof value === 'string' && LOCALE_CODES.has(value);
}

export function readStoredLocale(): Locale {
  try {
    const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
    return isLocale(stored) ? stored : DEFAULT_LOCALE;
  } catch {
    return DEFAULT_LOCALE;
  }
}

export function interpolate(template: string, params: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (match, key: string) => {
    const value = params[key];
    return value === undefined ? match : String(value);
  });
}

export type Translations = Record<string, string>;

export type I18nContextValue = {
  locale: Locale;
  dir: 'ltr' | 'rtl';
  setLocale: (locale: Locale) => void;
  t: (key: string, params?: Record<string, string | number>) => string;
  formatNumber: (value: number, options?: Intl.NumberFormatOptions) => string;
  formatDate: (value: string | number | Date, options?: Intl.DateTimeFormatOptions) => string;
};

export const I18nContext = createContext<I18nContextValue | null>(null);

export function useI18n(): I18nContextValue {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within the I18nProvider');
  return context;
}

export type ThemeContextValue = {
  themeId: ThemeId;
  appearance: AppearanceMode;
  resolvedAppearance: 'light' | 'dark';
  setThemeId: (theme: ThemeId) => void;
  setAppearance: (mode: AppearanceMode) => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within the ThemeProvider');
  return context;
}
