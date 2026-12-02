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
      class="flex w-full flex-1 flex-col px-5 py-12 sm:px-8 sm:py-16 lg:px-12 lg:py-20 xl:px-16 2xl:px-24"
      tabindex="-1"
    >
      <RouterView />
    </main>
    <TheFooter />
  </div>
</template>
