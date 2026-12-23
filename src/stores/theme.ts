import { defineStore } from 'pinia';
import { ref } from 'vue';

export type ThemePreference = 'light' | 'dark';

const storageKey = 'app-theme';

interface InitialPreference {
  preference: ThemePreference;
  hasSavedPreference: boolean;
  mediaQuery: MediaQueryList | null;
}

function getInitialPreference(): InitialPreference {
  if (typeof window === 'undefined') {
    return { preference: 'light', hasSavedPreference: false, mediaQuery: null };
  }

  let storedPreference: string | null = null;

  try {
    storedPreference = window.localStorage.getItem(storageKey);
  } catch {
    // Unable to read the saved theme from local storage.
  }

  if (storedPreference === 'dark' || storedPreference === 'light') {
    return { preference: storedPreference, hasSavedPreference: true, mediaQuery: null };
  }

  const mediaQuery =
    typeof window.matchMedia === 'function'
      ? window.matchMedia('(prefers-color-scheme: dark)')
      : null;

  return {
    preference: mediaQuery?.matches ? 'dark' : 'light',
    hasSavedPreference: false,
    mediaQuery
  };
}

function applyPreference(preference: ThemePreference): void {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = preference;
  }
}

export const useThemeStore = defineStore('theme', () => {
  const initialPreference = getInitialPreference();
  const preference = ref<ThemePreference>(initialPreference.preference);
  let hasSavedPreference = initialPreference.hasSavedPreference;

  applyPreference(preference.value);

  initialPreference.mediaQuery?.addEventListener('change', (event) => {
    if (!hasSavedPreference) {
      preference.value = event.matches ? 'dark' : 'light';
      applyPreference(preference.value);
    }
  });

  function setTheme(nextPreference: ThemePreference): void {
    hasSavedPreference = true;
    preference.value = nextPreference;
    applyPreference(nextPreference);

    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(storageKey, nextPreference);
      } catch {
        // Unable to save the theme to local storage.
      }
    }
  }

  function toggleTheme(): void {
    setTheme(preference.value === 'light' ? 'dark' : 'light');
  }

  return { preference, setTheme, toggleTheme };
});
