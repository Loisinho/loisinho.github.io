<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute } from 'vue-router';

import { useAsyncContent } from '@/composables/useAsyncContent';
import type { SupportedLocale } from '@/i18n';
import { contentService } from '@/services';

const route = useRoute();
const { t } = useI18n();
const locale = computed<SupportedLocale>(() => (route.params.locale === 'en' ? 'en' : 'es'));

const {
  data: profile,
  isLoading: isProfileLoading,
  hasError: profileHasError,
  load: loadProfile
} = useAsyncContent(() => contentService.getProfile());
const {
  data: featuredProjects,
  isLoading: areProjectsLoading,
  hasError: projectsHaveError,
  load: loadFeaturedProjects
} = useAsyncContent(async () =>
  (await contentService.getProjects()).filter((project) => project.featured)
);

const isLoading = computed(() => isProfileLoading.value || areProjectsLoading.value);
const hasError = computed(() => profileHasError.value || projectsHaveError.value);

void Promise.all([loadProfile(), loadFeaturedProjects()]);
</script>

<template>
  <section class="mx-auto w-full max-w-4xl">
    <p v-if="isLoading" class="text-(--color-text-secondary)" role="status">
      {{ t('content.loading') }}
    </p>
    <p v-else-if="hasError" class="text-(--color-text-secondary)" role="alert">
      {{ t('content.loadError') }}
    </p>
    <p v-else-if="!profile || !featuredProjects?.length" class="text-(--color-text-secondary)">
      {{ t('content.empty') }}
    </p>
    <template v-else>
      <header>
        <h1 class="text-3xl text-left font-semibold tracking-tight sm:text-4xl">
          {{ profile.name }}
        </h1>
        <p class="mt-4 text-xl text-(--color-text-secondary)">{{ profile.headline[locale] }}</p>
        <p class="mt-4 leading-7 text-(--color-text-secondary)">{{ profile.summary[locale] }}</p>
      </header>

      <section :aria-label="t('home.featuredProjects')" class="mt-12">
        <h2 class="text-2xl font-semibold tracking-tight">
          {{ t('home.featuredProjects') }}
        </h2>
        <ul class="mt-6 grid gap-5 md:grid-cols-2">
          <li v-for="project in featuredProjects" :key="project.id">
            <RouterLink
              class="group block h-full rounded-2xl border border-(--color-border) p-5 transition-colors hover:border-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
              :to="{
                name: 'project-detail',
                params: { locale, slug: project.slug }
              }"
            >
              <h3 class="text-lg font-medium transition-colors group-hover:text-(--color-accent)">
                {{ project.name[locale] }}
              </h3>
              <p class="mt-2 leading-7 text-(--color-text-secondary)">
                {{ project.summary[locale] }}
              </p>
            </RouterLink>
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>
