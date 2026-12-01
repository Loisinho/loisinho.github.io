<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';

const route = useRoute();
const { t } = useI18n();
const locale = computed(() => (route.params.locale === 'en' ? 'en' : 'es'));
</script>

<template>
  <section class="mx-auto w-full max-w-3xl">
    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">{{ t('notFound.title') }}</h1>
    <p class="mt-4 text-base leading-7 text-gray-600">{{ t('notFound.description') }}</p>
    <RouterLink
      class="mt-6 inline-flex font-medium text-blue-700 underline underline-offset-4"
      :to="{ name: 'home', params: { locale } }"
    >
      {{ t('notFound.home') }}
    </RouterLink>
  </section>
</template>
