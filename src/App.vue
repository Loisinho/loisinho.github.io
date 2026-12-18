<script setup lang="ts">
import { RouterView } from 'vue-router';

import TheFooter from './components/common/TheFooter.vue';
import TheNavigation from './components/common/TheNavigation.vue';
</script>

<template>
  <div
    id="app-layout"
    class="flex min-h-screen flex-col bg-(--color-background) text-(--color-text)"
  >
    <TheNavigation />
    <main
      id="main-content"
      class="flex w-full flex-1 flex-col text-justify px-5 py-12 sm:px-8 sm:py-16 md:px-12 md:py-20 lg:px-16 xl:px-24"
      tabindex="-1"
    >
      <RouterView />
    </main>
    <TheFooter />
  </div>
</template>
