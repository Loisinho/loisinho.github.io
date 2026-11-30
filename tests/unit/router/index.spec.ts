import { afterEach, describe, expect, it } from 'vitest';

import i18n from '@/i18n';
import router from '@/router';

describe('router', () => {
  afterEach(() => {
    i18n.global.locale.value = 'es';
  });

  it('redirects the root path to the Spanish home page', async () => {
    await router.push('/');

    expect(router.currentRoute.value.path).toBe('/es');
    expect(router.currentRoute.value.name).toBe('home');
  });

  it('resolves the portfolio sections for both locales', () => {
    const localizedRoutes = [
      ['/es', 'home'],
      ['/en', 'home'],
      ['/es/about', 'about'],
      ['/en/about', 'about'],
      ['/es/experience', 'experience'],
      ['/en/experience', 'experience'],
      ['/es/skills', 'skills'],
      ['/en/skills', 'skills'],
      ['/es/projects', 'projects'],
      ['/en/projects', 'projects'],
      ['/es/contact', 'contact'],
      ['/en/contact', 'contact']
    ] as const;

    for (const [path, name] of localizedRoutes) {
      expect(router.resolve(path).name).toBe(name);
    }
  });

  it('resolves project details beneath the projects route', () => {
    const route = router.resolve('/en/projects/example-project');

    expect(route.name).toBe('project-detail');
    expect(route.params.slug).toBe('example-project');
  });

  it('resolves unknown paths to the localized or default not-found route', () => {
    expect(router.resolve('/en/unknown-page').name).toBe('localized-not-found');
    expect(router.resolve('/unknown-page').name).toBe('not-found');
  });

  it('updates the active locale when navigating between localized routes', async () => {
    await router.push('/en');
    expect(i18n.global.locale.value).toBe('en');

    await router.push('/es/experience');
    expect(i18n.global.locale.value).toBe('es');

    await router.push('/en/unknown-page');
    expect(i18n.global.locale.value).toBe('en');
  });
});
