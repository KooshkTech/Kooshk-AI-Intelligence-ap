import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_THEME,
  THEMES,
  THEME_STORAGE_KEY,
  readStoredAppearance,
  readStoredTheme,
  systemPrefersDark,
  type AppearanceMode,
  type ThemeId,
} from '@/theme';
import { ThemeContext, type ThemeContextValue } from '@/i18n/config';

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [themeId, setThemeIdState] = useState<ThemeId>(() => readStoredTheme());
  const [appearance, setAppearanceState] = useState<AppearanceMode>(() => readStoredAppearance());
  const [systemDark, setSystemDark] = useState(() => systemPrefersDark());

  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const resolvedAppearance = appearance === 'system' ? (systemDark ? 'dark' : 'light') : appearance;

  const applyTheme = useCallback((nextId: ThemeId, nextMode: AppearanceMode) => {
    const theme = THEMES.find((item) => item.id === nextId) ?? THEMES.find((item) => item.id === DEFAULT_THEME)!;
    const root = document.documentElement;
    for (const other of THEMES) root.classList.remove(`theme-${other.id}`);
    root.classList.add(`theme-${theme.id}`);
    root.classList.toggle('theme-dark', theme.appearance === 'dark');
    root.dataset.theme = theme.id;
    root.dataset.appearance = nextMode;
  }, []);

  useEffect(() => {
    applyTheme(themeId, appearance);
  }, [themeId, appearance, applyTheme]);

  useEffect(() => {
    if (appearance !== 'system') return;
    applyTheme(themeId, 'system');
  }, [systemDark, appearance, themeId, applyTheme]);

  const setThemeId = useCallback((next: ThemeId) => {
    setThemeIdState(next);
    try { window.localStorage.setItem(THEME_STORAGE_KEY, next); } catch { /* storage unavailable */ }
  }, []);

  const setAppearance = useCallback((next: AppearanceMode) => {
    setAppearanceState(next);
    try { window.localStorage.setItem(APPEARANCE_STORAGE_KEY, next); } catch { /* storage unavailable */ }
  }, []);

  const value = useMemo<ThemeContextValue>(() => ({
    themeId,
    appearance,
    resolvedAppearance,
    setThemeId,
    setAppearance,
  }), [themeId, appearance, resolvedAppearance, setThemeId, setAppearance]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}
