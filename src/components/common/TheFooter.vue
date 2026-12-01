<script setup lang="ts">
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
const year = new Date().getFullYear();
</script>

<template>
  <footer class="border-t border-(--color-border)">
    <div
      class="mx-auto flex w-full flex-col gap-5 px-5 py-6 text-sm text-(--color-text-muted) sm:flex-row sm:items-center sm:justify-between sm:px-8 lg:px-12 xl:px-16 2xl:px-24"
    >
      <p>{{ t('footer.copyright', { year }) }}</p>
      <a
        class="w-fit rounded-full border border-(--color-border) px-3 py-2 text-xs font-semibold tracking-wide transition-colors hover:border-(--color-accent) hover:text-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
        href="#app-layout"
      >
        {{ t('footer.backToTop') }}
      </a>
    </div>
  </footer>
</template>
