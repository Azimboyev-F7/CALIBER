import { describe, expect, it } from 'vitest';
import {
  THEME_STORAGE_KEY,
  applyTheme,
  parseThemePreference,
  readThemePreference,
  resolveTheme,
  writeThemePreference,
} from '../src/utils/theme';

const memoryStorage = (initial: Record<string, string> = {}) => {
  const data = new Map(Object.entries(initial));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
    data,
  };
};

const fakeRoot = () => {
  const classes = new Set<string>();
  return {
    classList: {
      toggle: (name: string, force?: boolean) => {
        const on = force ?? !classes.has(name);
        if (on) classes.add(name);
        else classes.delete(name);
        return on;
      },
    },
    classes,
  };
};

describe('theme preference', () => {
  it('accepts only known values and defaults to dark', () => {
    expect(parseThemePreference('dark')).toBe('dark');
    expect(parseThemePreference('system')).toBe('system');
    expect(parseThemePreference('light')).toBe('light');
    expect(parseThemePreference(null)).toBe('dark');
    expect(parseThemePreference('purple')).toBe('dark');
  });

  it('resolves system to the operating system setting', () => {
    expect(resolveTheme('system', true)).toBe('dark');
    expect(resolveTheme('system', false)).toBe('light');
    expect(resolveTheme('dark', false)).toBe('dark');
    expect(resolveTheme('light', true)).toBe('light');
  });

  it('round-trips through storage', () => {
    const storage = memoryStorage();
    expect(readThemePreference(storage)).toBe('dark');
    writeThemePreference(storage, 'light');
    expect(storage.data.get(THEME_STORAGE_KEY)).toBe('light');
    expect(readThemePreference(storage)).toBe('light');
  });

  it('survives storage that throws (private mode)', () => {
    const broken = {
      getItem: () => {
        throw new Error('blocked');
      },
      setItem: () => {
        throw new Error('blocked');
      },
    };
    expect(readThemePreference(broken)).toBe('dark');
    expect(() => writeThemePreference(broken, 'dark')).not.toThrow();
  });

  it('adds and removes the dark class on the root element', () => {
    const root = fakeRoot();
    applyTheme(root, 'dark');
    expect(root.classes.has('theme-dark')).toBe(true);
    applyTheme(root, 'light');
    expect(root.classes.has('theme-dark')).toBe(false);
  });
});
