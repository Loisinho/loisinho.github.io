<script setup lang="ts">
import { House, Languages, Moon, Sun } from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute } from 'vue-router';

import type { SupportedLocale } from '@/i18n';
import { useThemeStore } from '@/stores/theme';

const route = useRoute();
const { t } = useI18n();
const themeStore = useThemeStore();

const locale = computed<SupportedLocale>(() => (route.params.locale === 'en' ? 'en' : 'es'));
const nextLocale = computed<SupportedLocale>(() => (locale.value === 'en' ? 'es' : 'en'));
const isDark = computed(() => themeStore.preference === 'dark');

const navigationItems = computed(() => [
  { route: 'home', label: t('navigation.home') },
  { route: 'about', label: t('navigation.about') },
  { route: 'experience', label: t('navigation.experience') },
  { route: 'skills', label: t('navigation.skills') },
  { route: 'projects', label: t('navigation.projects') },
  { route: 'contact', label: t('navigation.contact') }
]);

const localeTarget = computed(() => {
  const localizedPrefix = /^\/(es|en)(?=\/|[?#]|$)/;

  if (localizedPrefix.test(route.fullPath)) {
    return route.fullPath.replace(localizedPrefix, `/${nextLocale.value}`);
  }

  return `/${nextLocale.value}${route.fullPath === '/' ? '' : route.fullPath}`;
});
</script>

<template>
  <header class="border-b border-(--color-border)">
    <a
      class="absolute left-4 top-3 z-10 -translate-y-20 rounded-md bg-(--color-background-soft) px-4 py-2 text-sm font-medium text-(--color-text) shadow focus:translate-y-0"
      href="#main-content"
    >
      {{ t('navigation.skipToContent') }}
    </a>

    <div
      class="mx-auto flex w-full flex-col gap-5 px-5 py-5 sm:px-8 sm:py-6 lg:flex-row lg:items-center lg:justify-between lg:px-12 lg:py-5 xl:px-16 2xl:px-24"
    >
      <nav
        :aria-label="t('navigation.label')"
        class="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-medium text-(--color-text-muted)"
      >
        <RouterLink
          v-for="item in navigationItems"
          :key="item.route"
          :active-class="
            item.route === 'home' && route.name !== 'home' ? '' : 'text-(--color-accent)'
          "
          class="rounded-sm py-1 transition-colors hover:text-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent)"
          :to="{ name: item.route, params: { locale } }"
        >
          <House v-if="item.route === 'home'" aria-hidden="true" class="size-4" />
          <span v-if="item.route === 'home'" class="sr-only">{{ item.label }}</span>
          <template v-else>{{ item.label }}</template>
        </RouterLink>
      </nav>

      <div class="flex items-center gap-2">
        <RouterLink
          :aria-label="
            t(nextLocale === 'en' ? 'navigation.switchToEnglish' : 'navigation.switchToSpanish')
          "
          class="inline-flex items-center gap-1.5 rounded-full border border-(--color-border) px-3 py-2 text-xs font-medium tracking-wide transition-colors hover:border-(--color-accent) hover:text-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
          :to="localeTarget"
        >
          <Languages aria-hidden="true" class="size-4" />
          {{ nextLocale.toUpperCase() }}
        </RouterLink>

        <button
          :aria-label="t(isDark ? 'navigation.switchToLight' : 'navigation.switchToDark')"
          :aria-pressed="isDark"
          class="group inline-flex cursor-pointer items-center rounded-full border border-(--color-border) p-2 transition-colors hover:border-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
          type="button"
          @click="themeStore.toggleTheme()"
        >
          <span
            aria-hidden="true"
            class="relative inline-flex w-10 items-center justify-between rounded-full"
          >
            <Sun aria-hidden="true" class="z-10 size-4" />
            <Moon aria-hidden="true" class="z-10 size-4" />
            <span
              :class="[
                'absolute -left-2 size-8 rounded-full bg-(--color-border) transition-[background-color,transform] group-hover:bg-(--color-accent) motion-reduce:transition-none',
                isDark ? 'translate-x-6' : 'translate-x-0'
              ]"
            />
          </span>
        </button>
      </div>
    </div>
  </header>
</template>
