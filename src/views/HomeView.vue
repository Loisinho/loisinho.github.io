<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink, useRoute } from 'vue-router';

import type { SupportedLocale } from '@/i18n';

import HelloWorld from '../components/HelloWorld.vue';
import TheWelcome from '../components/TheWelcome.vue';

const route = useRoute();

const locale = computed<SupportedLocale>(() => (route.params.locale === 'en' ? 'en' : 'es'));
</script>

<template>
  <div class="home w-full flex flex-col gap-8 sm:gap-12">
    <div class="home__header flex flex-col items-center">
      <img alt="Vue logo" class="home__logo" height="125" src="@/assets/logo.svg" width="125" />

      <div class="home__content">
        <HelloWorld msg="You did it!" />

        <div class="home__nav">
          <RouterLink
            active-class="home__nav-link--active"
            class="home__nav-link"
            :to="{ name: 'home', params: { locale: locale } }"
          >
            Home
          </RouterLink>
          <RouterLink
            active-class="home__nav-link--active"
            class="home__nav-link"
            :to="{ name: 'about', params: { locale: locale } }"
          >
            About
          </RouterLink>
        </div>
      </div>
    </div>

    <TheWelcome />
  </div>
</template>

<style scoped>
.home__header {
  line-height: 1.5;
  height: 100%;
}

.home__logo {
  display: block;
  margin: 0 auto 2rem;
}

.home__nav {
  width: 100%;
  font-size: 12px;
  text-align: center;
  margin-top: 2rem;
}

.home__nav-link--active {
  color: var(--color-text);
}

.home__nav-link--active:hover {
  background-color: transparent;
}

.home__nav-link {
  display: inline-block;
  padding: 0 1rem;
  border-left: 1px solid var(--color-border);
}

.home__nav-link:first-of-type {
  border: 0;
}
</style>
