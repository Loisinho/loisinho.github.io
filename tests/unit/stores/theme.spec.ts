import { createPinia, setActivePinia } from 'pinia';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { useThemeStore } from '@/stores/theme';

describe('theme store', () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
    vi.restoreAllMocks();
    vi.unstubAllGlobals();

    if (originalMatchMedia) {
      Object.defineProperty(window, 'matchMedia', originalMatchMedia);
    } else {
      Reflect.deleteProperty(window, 'matchMedia');
    }
  });

  function mockColorScheme(matches: boolean) {
    let systemIsDark = matches;
    const listeners = new Set<(event: MediaQueryListEvent) => void>();
    const mediaQuery = {
      media: '(prefers-color-scheme: dark)',
      get matches() {
        return systemIsDark;
      },
      onchange: null,
      addEventListener: (_type: string, listener: EventListenerOrEventListenerObject) => {
        listeners.add(listener as (event: MediaQueryListEvent) => void);
      },
      removeEventListener: () => undefined,
      dispatchEvent: (_event: Event) => true
    } as unknown as MediaQueryList;

    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: () => mediaQuery
    });

    return {
      mediaQuery,
      setSystemTheme(isDark: boolean) {
        systemIsDark = isDark;
        const event = { matches: isDark, media: mediaQuery.media } as MediaQueryListEvent;
        listeners.forEach((listener) => listener(event));
      }
    };
  }

  it('restores a valid saved preference and applies it to the document', () => {
    window.localStorage.setItem('app-theme', 'dark');
    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    expect(themeStore.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('falls back to light for an invalid saved preference and applies the fallback', () => {
    window.localStorage.setItem('app-theme', 'system');
    mockColorScheme(false);
    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    expect(themeStore.preference).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('uses the system dark preference when no saved preference exists', () => {
    mockColorScheme(true);
    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    expect(themeStore.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('falls back to the system theme when reading local storage is blocked', () => {
    const colorScheme = mockColorScheme(true);
    const storageError = new Error('Storage access denied');
    vi.spyOn(window.localStorage, 'getItem').mockImplementation(() => {
      throw storageError;
    });
    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    expect(themeStore.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
    expect(colorScheme.mediaQuery).toBeDefined();
  });

  it('follows system theme changes until an explicit app choice is made', () => {
    const colorScheme = mockColorScheme(false);
    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    expect(themeStore.preference).toBe('light');

    colorScheme.setSystemTheme(true);
    expect(themeStore.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    colorScheme.setSystemTheme(false);
    expect(themeStore.preference).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');

    themeStore.setTheme('light');
    colorScheme.setSystemTheme(true);
    expect(themeStore.preference).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('does not follow system theme changes when a saved preference exists', () => {
    window.localStorage.setItem('app-theme', 'light');
    const colorScheme = mockColorScheme(true);
    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    colorScheme.setSystemTheme(false);

    expect(themeStore.preference).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('falls back to light when matchMedia is unavailable', () => {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: undefined
    });

    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    expect(themeStore.preference).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
  });

  it('persists and applies theme changes', () => {
    setActivePinia(createPinia());

    const themeStore = useThemeStore();
    themeStore.toggleTheme();

    expect(themeStore.preference).toBe('dark');
    expect(window.localStorage.getItem('app-theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    themeStore.toggleTheme();

    expect(themeStore.preference).toBe('light');
    expect(window.localStorage.getItem('app-theme')).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');

    themeStore.setTheme('dark');

    expect(themeStore.preference).toBe('dark');
    expect(window.localStorage.getItem('app-theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('keeps the in-memory theme update when writing local storage is blocked', () => {
    const storageError = new Error('Storage access denied');
    vi.spyOn(window.localStorage, 'setItem').mockImplementation(() => {
      throw storageError;
    });
    setActivePinia(createPinia());

    const themeStore = useThemeStore();
    themeStore.setTheme('dark');

    expect(themeStore.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('restores the persisted preference when the store is recreated', () => {
    setActivePinia(createPinia());

    const firstStore = useThemeStore();
    firstStore.setTheme('dark');

    setActivePinia(createPinia());
    const restoredStore = useThemeStore();

    expect(restoredStore.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('uses light without browser globals and still updates its state', () => {
    vi.stubGlobal('window', undefined);
    vi.stubGlobal('document', undefined);

    try {
      setActivePinia(createPinia());
      const themeStore = useThemeStore();

      expect(themeStore.preference).toBe('light');
      themeStore.setTheme('dark');
      expect(themeStore.preference).toBe('dark');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
