import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { defineComponent } from 'vue';
import { RouterView } from 'vue-router';

import i18n from '@/i18n';
import { experiences } from '@/data/experience';
import { profile } from '@/data/profile';
import { projects } from '@/data/projects';
import { skills } from '@/data/skills';
import { contentService } from '@/services';
import type { ContentService } from '@/services';
import router from '@/router';

vi.mock('@/services', () => ({
  contentService: {
    getProfile: vi.fn<ContentService['getProfile']>(),
    getProjects: vi.fn<ContentService['getProjects']>(),
    getExperiences: vi.fn<ContentService['getExperiences']>(),
    getSkills: vi.fn<ContentService['getSkills']>(),
    getProjectBySlug: vi.fn<ContentService['getProjectBySlug']>()
  }
}));

const RoutedView = defineComponent({
  components: { RouterView },
  template: '<RouterView />'
});

const pageCases = [
  {
    path: '/en/experience',
    method: 'getExperiences',
    result: experiences,
    title: 'Experience',
    content: experiences[0]!.role.en
  },
  {
    path: '/en/skills',
    method: 'getSkills',
    result: skills,
    title: 'Skills',
    content: 'TypeScript'
  },
  {
    path: '/en/projects',
    method: 'getProjects',
    result: projects,
    title: 'Projects',
    content: projects[0]!.name.en
  },
  {
    path: '/en/projects/plexus-nextbpm',
    method: 'getProjectBySlug',
    result: projects[0]!,
    title: 'Project details',
    content: projects[0]!.description.en
  },
  {
    path: '/en/contact',
    method: 'getProfile',
    result: profile,
    title: 'Contact',
    content: 'Send an email'
  }
] as const;

describe('PlaceholderView', () => {
  beforeEach(() => {
    vi.mocked(contentService.getExperiences).mockResolvedValue(experiences);
    vi.mocked(contentService.getSkills).mockResolvedValue(skills);
    vi.mocked(contentService.getProjects).mockResolvedValue(projects);
    vi.mocked(contentService.getProjectBySlug).mockResolvedValue(projects[0]);
    vi.mocked(contentService.getProfile).mockResolvedValue(profile);
    setActivePinia(createPinia());
  });

  afterEach(async () => {
    vi.mocked(contentService.getExperiences).mockReset();
    vi.mocked(contentService.getSkills).mockReset();
    vi.mocked(contentService.getProjects).mockReset();
    vi.mocked(contentService.getProjectBySlug).mockReset();
    vi.mocked(contentService.getProfile).mockReset();
    i18n.global.locale.value = 'es';
    await router.push('/es');
  });

  async function mountPage(path: string) {
    await router.push(path);
    const wrapper = mount(RoutedView, {
      global: { plugins: [router, i18n] }
    });
    await flushPromises();
    return wrapper;
  }

  it.each(pageCases)('renders the localized $title page', async ({ path, title, content }) => {
    const wrapper = await mountPage(path);

    expect(wrapper.get('h1').text()).toBe(title);
    expect(wrapper.text()).toContain(content);
    wrapper.unmount();
  });

  it('renders decorative contact icons and safe external-link attributes', async () => {
    const wrapper = await mountPage('/en/contact');
    const emailLink = wrapper.get('a[href="mailto:diegolois96@gmail.com"]');
    const githubLink = wrapper.get('a[href="https://github.com/Loisinho"]');

    expect(emailLink.get('svg').attributes('aria-hidden')).toBe('true');
    const githubIcon = githubLink.get('svg');
    expect(githubIcon.attributes('aria-hidden')).toBe('true');
    expect(githubIcon.attributes('role')).toBe('img');
    expect(githubIcon.get('title').text()).toBe('GitHub');
    expect(githubLink.attributes('target')).toBe('_blank');
    expect(githubLink.attributes('rel')).toBe('noopener noreferrer');
    wrapper.unmount();
  });

  it.each(pageCases)(
    'shows a loading status while $title content is pending',
    async ({ path, method }) => {
      let resolveRequest!: (value: unknown) => void;
      vi.mocked(contentService[method]).mockReturnValue(
        new Promise((resolve) => {
          resolveRequest = resolve;
        }) as never
      );
      await router.push(path);
      const wrapper = mount(RoutedView, {
        global: { plugins: [router, i18n] }
      });

      expect(wrapper.get('[role="status"]').text()).toBe('Loading content...');
      resolveRequest(pageCases.find((page) => page.path === path)?.result);
      await flushPromises();
      wrapper.unmount();
    }
  );

  it.each(pageCases)('shows an error when $title content fails', async ({ path, method }) => {
    vi.mocked(contentService[method]).mockRejectedValue(new Error('content unavailable'));

    const wrapper = await mountPage(path);

    expect(wrapper.get('[role="alert"]').text()).toBe(
      'Content could not be loaded. Please try again later.'
    );
    wrapper.unmount();
  });

  it.each([
    ['/en/experience', 'getExperiences'],
    ['/en/skills', 'getSkills'],
    ['/en/projects', 'getProjects'],
    ['/en/contact', 'getProfile']
  ] as const)('shows the empty state for %s', async (path, method) => {
    vi.mocked(contentService[method]).mockResolvedValue(
      (method === 'getProfile' ? null : []) as never
    );

    const wrapper = await mountPage(path);

    expect(wrapper.text()).toContain('No content is available yet.');
    wrapper.unmount();
  });

  it('uses the active locale for date and content labels', async () => {
    const wrapper = await mountPage('/es/experience');

    expect(wrapper.text()).toContain(experiences[0]!.role.es);
    expect(wrapper.text()).toContain('enero de 2022');
    expect(wrapper.text()).toContain('Actualidad');
    wrapper.unmount();
  });

  it('renders labels for every available skill category', async () => {
    vi.mocked(contentService.getSkills).mockResolvedValue([
      ...skills,
      { id: 'soft-skills', name: 'Communication', category: 'soft-skills' },
      { id: 'other-skill', name: 'Accessibility', category: 'other' }
    ]);

    const wrapper = await mountPage('/en/skills');

    expect(wrapper.text()).toContain('Soft skills');
    expect(wrapper.text()).toContain('Other');
    wrapper.unmount();
  });

  it('redirects an unknown project to the localized not-found route', async () => {
    vi.mocked(contentService.getProjectBySlug).mockResolvedValue(undefined);

    const wrapper = mount(RoutedView, {
      global: { plugins: [router, i18n] }
    });
    await router.push('/en/projects/missing-project');
    await flushPromises();

    expect(router.currentRoute.value.name).toBe('localized-not-found');
    wrapper.unmount();
  });

  it('does not redirect for a stale missing project after the slug changes', async () => {
    let resolveMissing!: (value: undefined) => void;
    let resolveCurrent!: (value: (typeof projects)[number]) => void;
    vi.mocked(contentService.getProjectBySlug)
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveMissing = resolve;
        })
      )
      .mockReturnValueOnce(
        new Promise((resolve) => {
          resolveCurrent = resolve;
        })
      );

    await router.push('/en/projects/missing-project');
    const wrapper = mount(RoutedView, {
      global: { plugins: [router, i18n] }
    });
    await router.push('/en/projects/plexus-nextbpm');
    resolveCurrent(projects[0]!);
    await flushPromises();
    resolveMissing(undefined);
    await flushPromises();

    expect(router.currentRoute.value.name).toBe('project-detail');
    expect(wrapper.get('h2').text()).toBe(projects[0]!.name.en);
    wrapper.unmount();
  });

  it('does not redirect when a pending missing project becomes another page', async () => {
    let resolveMissing!: (value: undefined) => void;
    vi.mocked(contentService.getProjectBySlug).mockReturnValue(
      new Promise((resolve) => {
        resolveMissing = resolve;
      })
    );

    await router.push('/en/projects/missing-project');
    const wrapper = mount(RoutedView, {
      global: { plugins: [router, i18n] }
    });
    await router.push('/en/experience');
    await flushPromises();

    resolveMissing(undefined);
    await flushPromises();

    expect(router.currentRoute.value.name).toBe('experience');
    expect(wrapper.get('h1').text()).toBe('Experience');
    wrapper.unmount();
  });
});
