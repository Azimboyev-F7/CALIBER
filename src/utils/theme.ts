import { useCallback, useEffect, useState } from 'react';

/** Student app colour theme. The admin console (/rais) is not themed. */
export type ThemePreference = 'light' | 'dark' | 'system';
export type ResolvedTheme = 'light' | 'dark';

export const THEME_STORAGE_KEY = 'caliber-theme';
const DARK_CLASS = 'theme-dark';
const CHANGE_EVENT = 'caliber-theme-change';
// Keep in sync with the inline script in index.html, which applies the theme before first paint.

interface ThemeStorage {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
}

interface ThemeRoot {
  classList: { toggle(name: string, force?: boolean): boolean };
}

export const DEFAULT_THEME: ThemePreference = 'dark';

export function parseThemePreference(value: string | null): ThemePreference {
  return value === 'dark' || value === 'system' || value === 'light' ? value : DEFAULT_THEME;
}

export function resolveTheme(preference: ThemePreference, systemPrefersDark: boolean): ResolvedTheme {
  if (preference === 'system') return systemPrefersDark ? 'dark' : 'light';
  return preference;
}

export function readThemePreference(storage: ThemeStorage): ThemePreference {
  try {
    return parseThemePreference(storage.getItem(THEME_STORAGE_KEY));
  } catch {
    return DEFAULT_THEME;
  }
}

export function writeThemePreference(storage: ThemeStorage, preference: ThemePreference): void {
  try {
    storage.setItem(THEME_STORAGE_KEY, preference);
  } catch {
    // Storage can be unavailable (private mode); the choice then lasts for this page only.
  }
}

export function applyTheme(root: ThemeRoot, theme: ResolvedTheme): void {
  root.classList.toggle(DARK_CLASS, theme === 'dark');
}

const systemPrefersDark = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-color-scheme: dark)').matches;

/** Current preference plus a setter; every component using it stays in sync. */
export function useThemePreference() {
  const [preference, setPreferenceState] = useState<ThemePreference>(() => readThemePreference(window.localStorage));
  const [systemDark, setSystemDark] = useState(systemPrefersDark);

  useEffect(() => {
    const onChange = () => setPreferenceState(readThemePreference(window.localStorage));
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    const onMedia = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener('storage', onChange);
    media?.addEventListener('change', onMedia);
    return () => {
      window.removeEventListener(CHANGE_EVENT, onChange);
      window.removeEventListener('storage', onChange);
      media?.removeEventListener('change', onMedia);
    };
  }, []);

  const resolved = resolveTheme(preference, systemDark);

  useEffect(() => {
    applyTheme(document.documentElement, resolved);
  }, [resolved]);

  const setPreference = useCallback((next: ThemePreference) => {
    writeThemePreference(window.localStorage, next);
    setPreferenceState(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
  }, []);

  return { preference, resolved, setPreference };
}
