export type AppearanceMode = 'light' | 'dark' | 'system';

export type ThemeAppearance = 'light' | 'dark';

export type ThemeId = 'midnight' | 'graphite' | 'deep-ocean' | 'pure-light' | 'warm-sand' | 'soft-lavender' | 'forest';

export type ThemeDef = {
  id: ThemeId;
  appearance: ThemeAppearance;
  swatch: [string, string, string];
};

export const THEMES: ThemeDef[] = [
  { id: 'midnight', appearance: 'dark', swatch: ['#0d1830', '#1769ee', '#e9eef8'] },
  { id: 'graphite', appearance: 'dark', swatch: ['#1c1f26', '#8a97ad', '#e8eaf0'] },
  { id: 'deep-ocean', appearance: 'dark', swatch: ['#0a1a26', '#25b3c8', '#dcedf3'] },
  { id: 'pure-light', appearance: 'light', swatch: ['#f8fafc', '#1769ee', '#101c35'] },
  { id: 'warm-sand', appearance: 'light', swatch: ['#faf5ec', '#c07b23', '#3d3227'] },
  { id: 'soft-lavender', appearance: 'light', swatch: ['#f5f3fa', '#7a5fd0', '#2c2540'] },
  { id: 'forest', appearance: 'light', swatch: ['#f2f7f2', '#2f7d4f', '#1d2b20'] },
];

export const DEFAULT_THEME: ThemeId = 'midnight';

const THEME_IDS = new Set<string>(THEMES.map((theme) => theme.id));
const MODES = new Set<AppearanceMode>(['light', 'dark', 'system']);

export const THEME_STORAGE_KEY = 'kooshk.theme';
export const APPEARANCE_STORAGE_KEY = 'kooshk.appearance';

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.has(value);
}

export function isAppearanceMode(value: unknown): value is AppearanceMode {
  return typeof value === 'string' && MODES.has(value);
}

export function readStoredTheme(): ThemeId {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function readStoredAppearance(): AppearanceMode {
  try {
    const stored = window.localStorage.getItem(APPEARANCE_STORAGE_KEY);
    return isAppearanceMode(stored) ? stored : 'system';
  } catch {
    return 'system';
  }
}

export function systemPrefersDark(): boolean {
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function resolveThemeId(mode: AppearanceMode, storedTheme: ThemeId): ThemeId {
  if (mode === 'system') {
    const systemDark = systemPrefersDark();
    const current = THEMES.find((theme) => theme.id === storedTheme);
    const currentMatches = current ? (systemDark ? current.appearance === 'dark' : current.appearance === 'light') : false;
    if (currentMatches) return storedTheme;
    if (!current) return systemDark ? 'midnight' : 'pure-light';
    return systemDark
      ? THEMES.find((theme) => theme.appearance === 'dark')!.id
      : THEMES.find((theme) => theme.appearance === 'light')!.id;
  }
  const current = THEMES.find((theme) => theme.id === storedTheme);
  if (current && current.appearance === mode) return storedTheme;
  return mode === 'dark'
    ? THEMES.find((theme) => theme.appearance === 'dark')!.id
    : THEMES.find((theme) => theme.appearance === 'light')!.id;
}
