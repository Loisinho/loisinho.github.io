import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import i18n from '@/i18n';
import router from '@/router';
import type { ContentService } from '@/services';
import { contentService } from '@/services';
import HomeView from '@/views/HomeView.vue';

vi.mock('@/services', () => ({
  contentService: {
    getProfile: vi.fn<ContentService['getProfile']>(),
    getProjects: vi.fn<ContentService['getProjects']>(),
    getExperiences: vi.fn<ContentService['getExperiences']>(),
    getSkills: vi.fn<ContentService['getSkills']>(),
    getProjectBySlug: vi.fn<ContentService['getProjectBySlug']>()
  }
}));

describe('HomeView', () => {
  beforeEach(() => {
    vi.mocked(contentService.getProfile).mockResolvedValue(profile);
    vi.mocked(contentService.getProjects).mockResolvedValue(projects);
    setActivePinia(createPinia());
  });

  afterEach(async () => {
    vi.mocked(contentService.getProfile).mockReset();
    vi.mocked(contentService.getProjects).mockReset();
    i18n.global.locale.value = 'es';
    await router.push('/es');
  });

  async function mountHome(path = '/es') {
    await router.push(path);
    const wrapper = mount(HomeView, {
      global: {
        plugins: [router, i18n]
      }
    });
    await flushPromises();
    return wrapper;
  }

  it('shows a loading status while profile and featured projects are pending', async () => {
    let resolveProfile!: (value: typeof profile) => void;
    let resolveProjects!: (value: typeof projects) => void;
    vi.mocked(contentService.getProfile).mockReturnValue(
      new Promise((resolve) => {
        resolveProfile = resolve;
      })
    );
    vi.mocked(contentService.getProjects).mockReturnValue(
      new Promise((resolve) => {
        resolveProjects = resolve;
      })
    );
    await router.push('/es');
    const wrapper = mount(HomeView, {
      global: { plugins: [router, i18n] }
    });

    expect(wrapper.get('[role="status"]').text()).toBe('Cargando contenido...');
    resolveProfile(profile);
    resolveProjects(projects);
    await flushPromises();
    wrapper.unmount();
  });

  it('renders profile and featured projects in Spanish and English', async () => {
    const spanish = await mountHome('/es');
    expect(spanish.get('h1').text()).toBe(profile.name);
    expect(spanish.text()).toContain(profile.headline.es);
    expect(spanish.text()).toContain(projects[0]!.name.es);
    expect(spanish.findAll('ul a')).toHaveLength(
      projects.filter((project) => project.featured).length
    );
    spanish.unmount();

    const english = await mountHome('/en');
    expect(english.text()).toContain(profile.headline.en);
    expect(english.text()).toContain(projects[0]!.summary.en);
    const enLink = english.get('a[href="/en/projects/plexus-nextbpm"]');
    expect(enLink.find('h3').text()).toBe(projects[0]!.name.en);
    expect(enLink.find('p').text()).toBe(projects[0]!.summary.en);
    english.unmount();
  });

  it('shows the empty state when no projects are featured', async () => {
    vi.mocked(contentService.getProjects).mockResolvedValue([]);

    const wrapper = await mountHome();

    expect(wrapper.text()).toContain('Todavía no hay contenido disponible.');
    expect(wrapper.find('h1').exists()).toBe(false);
    wrapper.unmount();
  });

  it('shows the error state when a content request fails', async () => {
    vi.mocked(contentService.getProfile).mockRejectedValue(new Error('profile unavailable'));

    const wrapper = await mountHome();

    expect(wrapper.get('[role="alert"]').text()).toBe(
      'No se pudo cargar el contenido. Inténtalo de nuevo más tarde.'
    );
    wrapper.unmount();
  });
});
