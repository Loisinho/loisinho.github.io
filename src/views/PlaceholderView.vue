<script setup lang="ts">
import { computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { useRouter } from 'vue-router';

import type { PlaceholderPage } from '@/i18n';

const props = defineProps<{
  page: PlaceholderPage;
  slug?: string;
}>();

const { t } = useI18n();
const router = useRouter();

const pageMessages = computed(() => {
  switch (props.page) {
    case 'experience':
      return {
        title: t('placeholder.experience.title'),
        description: t('placeholder.experience.description')
      };
    case 'skills':
      return {
        title: t('placeholder.skills.title'),
        description: t('placeholder.skills.description')
      };
    case 'projects':
      return {
        title: t('placeholder.projects.title'),
        description: t('placeholder.projects.description')
      };
    case 'projectDetail':
      return {
        title: t('placeholder.projectDetail.title'),
        description: t('placeholder.projectDetail.description')
      };
    case 'contact':
      return {
        title: t('placeholder.contact.title'),
        description: t('placeholder.contact.description')
      };
    default:
      return null;
  }
});

watch(
  pageMessages,
  async (messages) => {
    if (!messages) {
      await router.replace({ name: 'not-found' });
    }
  },
  { immediate: true }
);
</script>

<template>
  <section v-if="pageMessages" class="mx-auto w-full max-w-3xl">
    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">{{ pageMessages.title }}</h1>
    <p class="mt-4 leading-7 text-(--color-text-secondary)">
      {{ pageMessages.description }}
    </p>
    <p v-if="slug" class="mt-6 text-sm text-(--color-text-secondary)">{{ slug }}</p>
  </section>
</template>
