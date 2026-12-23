<script setup lang="ts">
import { useI18n } from 'vue-i18n';

import PlaygroundScene from '@/features/playground/PlaygroundScene.vue';

const { t } = useI18n();
</script>

<template>
  <section class="mx-auto w-full max-w-4xl">
    <h1 class="text-3xl text-left font-semibold tracking-tight sm:text-4xl">
      {{ t('playground.title') }}
    </h1>
    <p class="mt-4 leading-7 text-(--color-text-secondary)">
      {{ t('playground.description') }}
    </p>
    <div class="mt-8">
      <PlaygroundScene />
    </div>
  </section>
</template>
