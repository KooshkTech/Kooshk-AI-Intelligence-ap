import { createContext, useContext } from 'react';
import type { AppearanceMode, ThemeId } from '@/theme';

export type Locale = 'en' | 'fi' | 'ar' | 'de' | 'fr' | 'es' | 'zh';

export const LOCALES: { code: Locale; nativeName: string; dir: 'ltr' | 'rtl' }[] = [
  { code: 'en', nativeName: 'English', dir: 'ltr' },
  { code: 'fi', nativeName: 'Suomi', dir: 'ltr' },
  { code: 'ar', nativeName: 'العربية', dir: 'rtl' },
  { code: 'de', nativeName: 'Deutsch', dir: 'ltr' },
  { code: 'fr', nativeName: 'Français', dir: 'ltr' },
  { code: 'es', nativeName: 'Español', dir: 'ltr' },
  { code: 'zh', nativeName: '中文', dir: 'ltr' },
];

export const DEFAULT_LOCALE: Locale = 'en';
export const LOCALE_STORAGE_KEY = 'kooshk.locale';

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
