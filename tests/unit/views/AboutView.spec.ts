import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import AboutView from '@/views/AboutView.vue';
import i18n from '@/i18n';
import { profile } from '@/data/profile';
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

describe('AboutView', () => {
  beforeEach(() => {
    vi.mocked(contentService.getProfile).mockResolvedValue(profile);
  });

  afterEach(async () => {
    vi.mocked(contentService.getProfile).mockReset();
    i18n.global.locale.value = 'es';
    await router.push('/es');
  });

  async function mountAbout(path = '/en/about') {
    await router.push(path);
    const wrapper = mount(AboutView, {
      global: { plugins: [router, i18n] }
    });
    await flushPromises();
    return wrapper;
  }

  it('shows a loading status while the profile is pending', async () => {
    let resolveProfile!: (value: typeof profile) => void;
    vi.mocked(contentService.getProfile).mockReturnValue(
      new Promise((resolve) => {
        resolveProfile = resolve;
      })
    );
    await router.push('/en/about');
    const wrapper = mount(AboutView, {
      global: { plugins: [router, i18n] }
    });

    expect(wrapper.get('[role="status"]').text()).toBe('Loading content...');
    resolveProfile(profile);
    await flushPromises();
    wrapper.unmount();
  });

  it('renders localized profile details and available contact and social links', async () => {
    const wrapper = await mountAbout();

    expect(wrapper.get('h1').text()).toBe(profile.name);
    expect(wrapper.text()).toContain(profile.headline.en);
    expect(wrapper.text()).toContain(profile.summary.en);
    const emailLink = wrapper.get('a[href="mailto:diegolois96@gmail.com"]');
    expect(emailLink.text()).toBe('Send an email');
    expect(emailLink.get('svg').attributes('aria-hidden')).toBe('true');
    const githubLink = wrapper.get('a[href="https://github.com/Loisinho"]');
    expect(githubLink.text()).toContain('GitHub');
    const githubIcon = githubLink.get('svg');
    expect(githubIcon.attributes('aria-hidden')).toBe('true');
    expect(githubIcon.attributes('role')).toBe('img');
    expect(githubIcon.get('title').text()).toBe('GitHub');
    expect(githubLink.attributes('target')).toBe('_blank');
    expect(githubLink.attributes('rel')).toBe('noopener noreferrer');
    wrapper.unmount();
  });

  it('renders the Spanish profile copy on the Spanish route', async () => {
    const wrapper = await mountAbout('/es/about');

    expect(wrapper.text()).toContain(profile.headline.es);
    expect(wrapper.text()).toContain(profile.summary.es);
    wrapper.unmount();
  });

  it('omits optional contact fields when they are unavailable', async () => {
    vi.mocked(contentService.getProfile).mockResolvedValue({
      ...profile,
      location: undefined,
      email: undefined,
      socialLinks: []
    });

    const wrapper = await mountAbout();

    expect(wrapper.text()).not.toContain('Santiago de Compostela');
    expect(wrapper.find('a').exists()).toBe(false);
    wrapper.unmount();
  });

  it('renders empty and error states', async () => {
    vi.mocked(contentService.getProfile).mockResolvedValue(null as never);
    const empty = await mountAbout();
    expect(empty.text()).toContain('No content is available yet.');
    empty.unmount();

    vi.mocked(contentService.getProfile).mockRejectedValue(new Error('profile unavailable'));
    const failed = await mountAbout();
    expect(failed.get('[role="alert"]').text()).toBe(
      'Content could not be loaded. Please try again later.'
    );
    failed.unmount();
  });
});
