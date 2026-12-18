<script setup lang="ts">
import { Mail } from '@lucide/vue';
import { computed, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import { RouterLink, useRoute, useRouter } from 'vue-router';

import GithubIcon from '@/components/common/icons/GithubIcon.vue';
import { useAsyncContent } from '@/composables/useAsyncContent';
import type { SupportedLocale } from '@/i18n';
import { contentService } from '@/services';
import type { SkillCategory } from '@/types/portfolio';

const props = defineProps<{
  page: 'experience' | 'skills' | 'projects' | 'projectDetail' | 'contact';
  slug?: string;
}>();

const route = useRoute();
const router = useRouter();
const { t } = useI18n();
const locale = computed<SupportedLocale>(() => (route.params.locale === 'en' ? 'en' : 'es'));

function assertNever(value: never): never {
  throw new Error(`Unsupported content page: ${value}`);
}

const {
  data: experiences,
  isLoading: isLoadingExperiences,
  hasError: experiencesHaveError,
  load: loadExperiences
} = useAsyncContent(() => contentService.getExperiences());
const {
  data: skills,
  isLoading: isLoadingSkills,
  hasError: skillsHaveError,
  load: loadSkills
} = useAsyncContent(() => contentService.getSkills());
const {
  data: projects,
  isLoading: isLoadingProjects,
  hasError: projectsHaveError,
  load: loadProjects
} = useAsyncContent(() => contentService.getProjects());
const {
  data: project,
  isLoading: isLoadingProject,
  hasError: projectHasError,
  load: loadProject
} = useAsyncContent(() => contentService.getProjectBySlug(props.slug ?? ''));
const {
  data: profile,
  isLoading: isLoadingProfile,
  hasError: profileHasError,
  load: loadProfile
} = useAsyncContent(() => contentService.getProfile());

const pageTitle = computed(() => {
  switch (props.page) {
    case 'experience':
      return t('placeholder.experience.title');
    case 'skills':
      return t('placeholder.skills.title');
    case 'projects':
      return t('placeholder.projects.title');
    case 'projectDetail':
      return t('placeholder.projectDetail.title');
    case 'contact':
      return t('placeholder.contact.title');
    default:
      return assertNever(props.page);
  }
});

const isLoading = computed(() => {
  switch (props.page) {
    case 'experience':
      return isLoadingExperiences.value;
    case 'skills':
      return isLoadingSkills.value;
    case 'projects':
      return isLoadingProjects.value;
    case 'projectDetail':
      return isLoadingProject.value;
    case 'contact':
      return isLoadingProfile.value;
    default:
      return assertNever(props.page);
  }
});

const hasError = computed(() => {
  switch (props.page) {
    case 'experience':
      return experiencesHaveError.value;
    case 'skills':
      return skillsHaveError.value;
    case 'projects':
      return projectsHaveError.value;
    case 'projectDetail':
      return projectHasError.value;
    case 'contact':
      return profileHasError.value;
    default:
      return assertNever(props.page);
  }
});

const isEmpty = computed(() => {
  switch (props.page) {
    case 'experience':
      return experiences.value !== null && experiences.value.length === 0;
    case 'skills':
      return skills.value !== null && skills.value.length === 0;
    case 'projects':
      return projects.value !== null && projects.value.length === 0;
    case 'projectDetail':
      return project.value === undefined;
    case 'contact':
      return profile.value === null;
    default:
      return assertNever(props.page);
  }
});

const skillGroups = computed(() => {
  const groupedSkills = new Map<SkillCategory, NonNullable<typeof skills.value>[number][]>();
  for (const skill of skills.value ?? []) {
    const categorySkills = groupedSkills.get(skill.category) ?? [];
    categorySkills.push(skill);
    groupedSkills.set(skill.category, categorySkills);
  }

  return [...groupedSkills.entries()].map(([category, categorySkills]) => ({
    category,
    skills: categorySkills
  }));
});

function skillCategoryLabel(category: SkillCategory): string {
  switch (category) {
    case 'languages':
      return t('skillCategories.languages');
    case 'frontend':
      return t('skillCategories.frontend');
    case 'backend':
      return t('skillCategories.backend');
    case 'tools':
      return t('skillCategories.tools');
    case 'soft-skills':
      return t('skillCategories.soft-skills');
    case 'other':
      return t('skillCategories.other');
  }
}

function formatDate(value: string): string {
  return new Intl.DateTimeFormat(locale.value, {
    month: 'long',
    timeZone: 'UTC',
    year: 'numeric'
  }).format(new Date(`${value}-01T00:00:00Z`));
}

watch(
  () => ({ page: props.page, slug: props.slug }),
  async ({ page, slug }) => {
    switch (page) {
      case 'experience':
        await loadExperiences();
        break;
      case 'skills':
        await loadSkills();
        break;
      case 'projects':
        await loadProjects();
        break;
      case 'projectDetail':
        await loadProject();
        if (
          props.page === page &&
          props.slug === slug &&
          !projectHasError.value &&
          project.value === undefined
        ) {
          await router.replace({
            name: 'localized-not-found',
            params: { locale: route.params.locale }
          });
        }
        break;
      case 'contact':
        await loadProfile();
        break;
    }
  },
  { immediate: true }
);
</script>

<template>
  <section class="mx-auto w-full max-w-4xl">
    <h1 class="text-3xl font-semibold tracking-tight sm:text-4xl">{{ pageTitle }}</h1>

    <p v-if="isLoading" class="mt-4 text-(--color-text-secondary)" role="status">
      {{ t('content.loading') }}
    </p>
    <p v-else-if="hasError" class="mt-4 text-(--color-text-secondary)" role="alert">
      {{ t('content.loadError') }}
    </p>
    <p v-else-if="isEmpty" class="mt-4 text-(--color-text-secondary)">
      {{ t('content.empty') }}
    </p>

    <ul v-else-if="props.page === 'experience' && experiences" class="mt-8 space-y-8">
      <li
        v-for="experience in experiences"
        :key="experience.id"
        class="border-l border-(--color-border) pl-5"
      >
        <h2 class="text-xl font-medium">
          {{ experience.role[locale] }} · {{ experience.company }}
        </h2>
        <p class="mt-1 text-sm text-(--color-text-muted)">
          {{ formatDate(experience.startDate) }} –
          {{ experience.endDate ? formatDate(experience.endDate) : t('content.current') }}
        </p>
        <p class="mt-3 leading-7 text-(--color-text-secondary)">
          {{ experience.summary[locale] }}
        </p>
        <ul class="mt-3 list-disc space-y-2 pl-5 text-(--color-text-secondary)">
          <li v-for="achievement in experience.achievements" :key="achievement[locale]">
            {{ achievement[locale] }}
          </li>
        </ul>
        <p class="mt-3 text-sm text-(--color-text-muted)">
          {{ experience.technologies.join(' · ') }}
        </p>
      </li>
    </ul>

    <div v-else-if="props.page === 'skills' && skills" class="mt-8 grid gap-6 sm:grid-cols-2">
      <section
        v-for="group in skillGroups"
        :key="group.category"
        class="rounded-2xl border border-(--color-border) p-5"
      >
        <h2 class="text-lg font-medium">{{ skillCategoryLabel(group.category) }}</h2>
        <ul class="mt-3 flex flex-wrap gap-2">
          <li
            v-for="skill in group.skills"
            :key="skill.id"
            class="rounded-full border border-(--color-border) px-3 py-1 text-sm"
          >
            {{ skill.name }}
          </li>
        </ul>
      </section>
    </div>

    <ul v-else-if="props.page === 'projects' && projects" class="mt-8 grid gap-5 md:grid-cols-2">
      <li v-for="projectItem in projects" :key="projectItem.id">
        <RouterLink
          class="group block h-full rounded-2xl border border-(--color-border) p-5 transition-colors hover:border-(--color-accent) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
          :to="{
            name: 'project-detail',
            params: { locale, slug: projectItem.slug }
          }"
        >
          <h2 class="text-xl font-medium transition-colors group-hover:text-(--color-accent)">
            {{ projectItem.name[locale] }}
          </h2>
          <p class="mt-2 leading-7 text-(--color-text-secondary)">
            {{ projectItem.summary[locale] }}
          </p>
          <p class="mt-3 text-sm text-(--color-text-muted)">
            {{ projectItem.technologies.join(' · ') }}
          </p>
        </RouterLink>
      </li>
    </ul>

    <article v-else-if="props.page === 'projectDetail' && project" class="mt-8">
      <h2 class="text-2xl font-medium">{{ project.name[locale] }}</h2>
      <p class="mt-3 leading-7 text-(--color-text-secondary)">
        {{ project.description[locale] }}
      </p>
      <p class="mt-4 text-sm text-(--color-text-muted)">
        {{ project.technologies.join(' · ') }}
      </p>
      <ul class="mt-6 flex flex-wrap gap-4">
        <li v-if="project.liveUrl">
          <a
            class="text-(--color-accent) underline-offset-4 hover:underline"
            :href="project.liveUrl"
            rel="noopener noreferrer"
            target="_blank"
          >
            {{ t('content.liveProject') }}
          </a>
        </li>
        <li v-if="project.repositoryUrl">
          <a
            class="text-(--color-accent) underline-offset-4 hover:underline"
            :href="project.repositoryUrl"
            rel="noopener noreferrer"
            target="_blank"
          >
            {{ t('content.repository') }}
          </a>
        </li>
      </ul>
    </article>

    <div v-else-if="props.page === 'contact' && profile" class="mt-8">
      <p class="text-xl text-(--color-text-secondary)">
        {{ profile.name }}
      </p>
      <p v-if="profile.location" class="mt-4 text-(--color-text-secondary)">
        {{ profile.location[locale] }}
      </p>
      <ul class="mt-8 flex flex-col flex-wrap gap-4">
        <li v-if="profile.email">
          <a
            class="rounded-sm inline-flex items-center gap-1.5 text-(--color-accent) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
            :href="`mailto:${profile.email}`"
          >
            <Mail aria-hidden="true" class="size-4" />
            {{ t('content.email') }}
          </a>
        </li>
        <li v-for="link in profile.socialLinks" :key="link.url">
          <a
            class="rounded-sm inline-flex items-center gap-1.5 text-(--color-accent) underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent)"
            :href="link.url"
            rel="noopener noreferrer"
            target="_blank"
          >
            <GithubIcon v-if="link.url.includes('github.com')" aria-hidden="true" class="size-4" />
            {{ link.label }}
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>
