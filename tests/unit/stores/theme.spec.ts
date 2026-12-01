import { afterEach, describe, expect, it } from 'vitest';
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
});
