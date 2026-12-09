import { useCallback, useLayoutEffect, useMemo, useState, type ReactNode } from 'react';
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_THEME,
  THEME_STORAGE_KEY,
  applyThemeToDocument,
  getThemeDef,
  isThemeId,
  readStoredTheme,
  resolveThemeId,
  type AppearanceMode,
  type ThemeId,
} from '@/theme';
import { ThemeContext, type ThemeContextValue } from '@/i18n/config';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => readStoredTheme());
  const activeTheme = getThemeDef(themeId);

  useLayoutEffect(() => {
    applyThemeToDocument(activeTheme.id);
  }, [activeTheme.id]);

  const setThemeId = useCallback((next: ThemeId) => {
    const valid = isThemeId(next) ? next : DEFAULT_THEME;
    const resolved = getThemeDef(valid);
    setThemeIdState(resolved.id);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, resolved.id);
      window.localStorage.setItem(APPEARANCE_STORAGE_KEY, resolved.appearance);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const setAppearance = useCallback((mode: AppearanceMode) => {
    setThemeIdState((current) => {
      const nextId = resolveThemeId(mode, current);
      try {
        window.localStorage.setItem(THEME_STORAGE_KEY, nextId);
        window.localStorage.setItem(APPEARANCE_STORAGE_KEY, getThemeDef(nextId).appearance);
      } catch {
        /* storage unavailable */
      }
      return nextId;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({
    themeId: activeTheme.id,
    appearance: activeTheme.appearance,
    resolvedAppearance: activeTheme.appearance,
    setThemeId,
    setAppearance,
  }), [activeTheme.id, activeTheme.appearance, setThemeId, setAppearance]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
