export type AppearanceMode = 'light' | 'dark';

export type ThemeAppearance = 'light' | 'dark';

export type ThemeId = 'professional-dark' | 'balanced' | 'bright-warm';

export type ThemeDef = {
  id: ThemeId;
  appearance: ThemeAppearance;
  swatch: [string, string, string];
};

export const THEMES: ThemeDef[] = [
  { id: 'professional-dark', appearance: 'dark', swatch: ['#0b1424', '#132038', '#3b82f6'] },
  { id: 'balanced', appearance: 'light', swatch: ['#f4f6fa', '#0f1c34', '#1769ee'] },
  { id: 'bright-warm', appearance: 'light', swatch: ['#faf7f2', '#212530', '#a35a0c'] },
];

export const DEFAULT_THEME: ThemeId = 'balanced';

const LEGACY_THEME_CLASSES = [
  'theme-midnight',
  'theme-graphite',
  'theme-deep-ocean',
  'theme-pure-light',
  'theme-warm-sand',
  'theme-soft-lavender',
  'theme-forest',
];

const THEME_IDS = new Set<string>(THEMES.map((theme) => theme.id));
const MODES = new Set<string>(['light', 'dark'] satisfies AppearanceMode[]);

export const THEME_STORAGE_KEY = 'kooshk.theme';
export const APPEARANCE_STORAGE_KEY = 'kooshk.appearance';

export function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && THEME_IDS.has(value);
}

export function isAppearanceMode(value: unknown): value is AppearanceMode {
  return typeof value === 'string' && MODES.has(value);
}

export function getThemeDef(themeId: ThemeId): ThemeDef {
  return THEMES.find((item) => item.id === themeId) ?? THEMES.find((item) => item.id === DEFAULT_THEME)!;
}

export function readStoredTheme(): ThemeId {
  try {
    const stored = window.localStorage.getItem(THEME_STORAGE_KEY);
    return isThemeId(stored) ? stored : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function resolveThemeId(mode: AppearanceMode, currentTheme: ThemeId): ThemeId {
  const current = getThemeDef(currentTheme);
  if (current.appearance === mode) return current.id;
  return mode === 'dark' ? 'professional-dark' : 'balanced';
}

export function applyThemeToDocument(themeId: ThemeId, root: HTMLElement = document.documentElement): ThemeDef {
  const theme = getThemeDef(themeId);
  for (const legacyClass of LEGACY_THEME_CLASSES) root.classList.remove(legacyClass);
  for (const other of THEMES) root.classList.remove(`theme-${other.id}`);
  root.classList.add(`theme-${theme.id}`);
  root.classList.toggle('theme-dark', theme.appearance === 'dark');
  root.dataset.theme = theme.id;
  root.dataset.appearance = theme.appearance;
  root.style.colorScheme = theme.appearance;
  return theme;
}
