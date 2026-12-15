import { afterEach, describe, expect, it, vi } from 'vitest';
import { createPinia, setActivePinia } from 'pinia';

import { useThemeStore } from '@/stores/theme';

describe('theme store', () => {
  afterEach(() => {
    window.localStorage.clear();
    delete document.documentElement.dataset.theme;
  });

  it('restores a valid saved preference and applies it to the document', () => {
    window.localStorage.setItem('portfolio-theme', 'dark');
    setActivePinia(createPinia());

    const themeStore = useThemeStore();

    expect(themeStore.preference).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');
  });

  it('falls back to light for an invalid saved preference and applies the fallback', () => {
    window.localStorage.setItem('portfolio-theme', 'system');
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
    expect(window.localStorage.getItem('portfolio-theme')).toBe('dark');
    expect(document.documentElement.dataset.theme).toBe('dark');

    themeStore.setTheme('light');

    expect(themeStore.preference).toBe('light');
    expect(window.localStorage.getItem('portfolio-theme')).toBe('light');
    expect(document.documentElement.dataset.theme).toBe('light');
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
