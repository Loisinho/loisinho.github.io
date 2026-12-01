<script setup lang="ts">
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute } from 'vue-router';

const route = useRoute();
const { t } = useI18n();
const locale = computed(() => (route.params.locale === 'en' ? 'en' : 'es'));
</script>

<template>
  <section class="mx-auto w-full max-w-3xl">
    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">{{ t('notFound.title') }}</h1>
    <p class="mt-4 leading-7 text-(--color-text-secondary)">
      {{ t('notFound.description') }}
    </p>
    <RouterLink
      class="mt-6 inline-flex rounded-full border border-(--color-border) px-3 py-2 text-xs font-medium tracking-wide transition-colors hover:border-(--color-accent) hover:text-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
      :to="{ name: 'home', params: { locale } }"
    >
      {{ t('notFound.home') }}
    </RouterLink>
  </section>
</template>
