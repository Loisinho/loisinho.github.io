<script setup lang="ts">
import { Mail } from '@lucide/vue';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRoute } from 'vue-router';

import GithubIcon from '@/components/common/icons/GithubIcon.vue';
import { useAsyncContent } from '@/composables/useAsyncContent';
import type { SupportedLocale } from '@/i18n';
import { contentService } from '@/services';

const route = useRoute();
const { t } = useI18n();
const locale = computed<SupportedLocale>(() => (route.params.locale === 'en' ? 'en' : 'es'));
const {
  data: profile,
  isLoading,
  hasError,
  load
} = useAsyncContent(() => contentService.getProfile());

void load();
</script>

<template>
  <section class="mx-auto w-full max-w-4xl">
    <p v-if="isLoading" class="text-(--color-text-secondary)" role="status">
      {{ t('content.loading') }}
    </p>
    <p v-else-if="hasError" class="text-(--color-text-secondary)" role="alert">
      {{ t('content.loadError') }}
    </p>
    <p v-else-if="!profile" class="text-(--color-text-secondary)">
      {{ t('content.empty') }}
    </p>
    <template v-else>
      <header class="max-w-3xl">
        <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">{{ profile.name }}</h1>
        <p class="mt-4 text-xl text-(--color-text-secondary)">
          {{ profile.headline[locale] }}
        </p>
        <p class="mt-4 max-w-2xl leading-7 text-(--color-text-secondary)">
          {{ profile.summary[locale] }}
        </p>
        <p v-if="profile.location" class="mt-4 text-(--color-text-secondary)">
          {{ profile.location }}
        </p>
      </header>

      <section :aria-label="t('about.moreInfo')" class="mt-12">
        <ul class="mt-6 flex flex-wrap gap-5">
          <li v-if="profile.email">
            <a
              class="inline-flex items-center gap-1.5 text-(--color-accent) underline-offset-4 hover:underline"
              :href="`mailto:${profile.email}`"
            >
              <Mail aria-hidden="true" class="size-4" />
              {{ t('content.email') }}
            </a>
          </li>
          <li v-for="link in profile.socialLinks" :key="link.url">
            <a
              class="inline-flex items-center gap-1.5 text-(--color-accent) underline-offset-4 hover:underline"
              :href="link.url"
              rel="noopener noreferrer"
              target="_blank"
            >
              <GithubIcon
                v-if="link.url.includes('github.com')"
                aria-hidden="true"
                class="size-4"
              />
              {{ link.label }}
            </a>
          </li>
        </ul>
      </section>
    </template>
  </section>
</template>
