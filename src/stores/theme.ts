import { defineStore } from 'pinia';
import { ref } from 'vue';

export type ThemePreference = 'light' | 'dark';

const storageKey = 'portfolio-theme';

function getInitialPreference(): ThemePreference {
  if (typeof window === 'undefined') {
    return 'light';
  }

  const storedPreference = window.localStorage.getItem(storageKey);

  return storedPreference === 'dark' || storedPreference === 'light' ? storedPreference : 'light';
}

function applyPreference(preference: ThemePreference): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = preference;
  }
}

export const useThemeStore = defineStore('theme', () => {
  const preference = ref<ThemePreference>(getInitialPreference());

  applyPreference(preference.value);

  function setTheme(nextPreference: ThemePreference): void {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(storageKey, nextPreference);
    }

    preference.value = nextPreference;
    applyPreference(nextPreference);
  }

  function toggleTheme(): void {
    setTheme(preference.value === 'light' ? 'dark' : 'light');
  }

  return { preference, setTheme, toggleTheme };
});
