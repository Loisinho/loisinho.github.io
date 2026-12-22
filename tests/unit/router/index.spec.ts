import { flushPromises, mount } from '@vue/test-utils';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RouterView } from 'vue-router';

import i18n from '@/i18n';
import router from '@/router';

describe('router', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('redirects the root path to Spanish when the first preferred language is Spanish', async () => {
    vi.stubGlobal('navigator', { languages: ['es-MX', 'en'], language: 'es-MX' });

    await router.push('/');

    expect(router.currentRoute.value.path).toBe('/es');
    expect(router.currentRoute.value.name).toBe('home');
    expect(document.documentElement.lang).toBe('es');
  });

  it('redirects the root path to English when navigator is unavailable', async () => {
    vi.stubGlobal('navigator', undefined);

    await router.push('/');

    expect(router.currentRoute.value.path).toBe('/en');
    expect(router.currentRoute.value.name).toBe('home');
    expect(document.documentElement.lang).toBe('en');
  });

  it('updates the active locale when document is unavailable', async () => {
    vi.stubGlobal('document', undefined);

    await router.push('/es');

    expect(router.currentRoute.value.path).toBe('/es');
    expect(i18n.global.locale.value).toBe('es');
  });

  it.each([
    ['English', ['en-US', 'es'], 'en'],
    ['another language', ['fr-FR', 'es'], 'en'],
    ['an unavailable preference', [], 'en']
  ])('redirects the root path to English for %s', async (_description, languages, locale) => {
    vi.stubGlobal('navigator', { languages, language: languages[0] });

    await router.push('/');

    expect(router.currentRoute.value.path).toBe(`/${locale}`);
    expect(document.documentElement.lang).toBe(locale);
  });

  it.each([
    ['/es', 'es'],
    ['/en', 'en']
  ])('keeps the explicit locale in %s and synchronizes document language', async (path, locale) => {
    vi.stubGlobal('navigator', { languages: ['fr-FR'], language: 'fr-FR' });

    await router.push(path);

    expect(router.currentRoute.value.path).toBe(path);
    expect(i18n.global.locale.value).toBe(locale);
    expect(document.documentElement.lang).toBe(locale);
  });

  it('resolves the portfolio sections for both locales', () => {
    const localizedRoutes = [
      ['/es', 'home'],
      ['/en', 'home'],
      ['/es/experience', 'experience'],
      ['/en/experience', 'experience'],
      ['/es/skills', 'skills'],
      ['/en/skills', 'skills'],
      ['/es/projects', 'projects'],
      ['/en/projects', 'projects'],
      ['/es/contact', 'contact'],
      ['/en/contact', 'contact'],
      ['/es/playground', 'playground'],
      ['/en/playground', 'playground']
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

  it('maps a navigated project detail route to its page and slug props', async () => {
    await router.push('/en/projects/example-project');

    const route = router.currentRoute.value;
    const matchedRoute = route.matched[route.matched.length - 1];
    const props = matchedRoute?.props.default;

    expect(typeof props).toBe('function');
    if (typeof props !== 'function') {
      throw new Error('Project detail route does not provide a props mapping function');
    }

    expect(props(route)).toEqual({
      page: 'projectDetail',
      slug: 'example-project'
    });
  });

  it('maps a project detail route with an array slug to an undefined slug prop', async () => {
    await router.push('/en/projects/example-project');

    const route = router.currentRoute.value;
    const matchedRoute = route.matched[route.matched.length - 1];
    const props = matchedRoute?.props.default;

    expect(typeof props).toBe('function');
    if (typeof props !== 'function') {
      throw new Error('Project detail route does not provide a props mapping function');
    }

    const arraySlugRoute = {
      ...route,
      params: {
        ...route.params,
        slug: ['example-project', 'another-project']
      }
    };

    expect(props(arraySlugRoute)).toEqual({
      page: 'projectDetail',
      slug: undefined
    });
  });

  it('resolves unknown paths to the localized or default not-found route', () => {
    expect(router.resolve('/en/unknown-page').name).toBe('localized-not-found');
    expect(router.resolve('/unknown-page').name).toBe('not-found');
  });

  it('loads the lazy playground view through a mounted RouterView navigation', async () => {
    const wrapper = mount(RouterView, {
      global: {
        plugins: [router, i18n],
        stubs: { PlaygroundScene: true }
      }
    });
    await flushPromises();

    await router.push('/en/playground');
    await flushPromises();

    expect(router.currentRoute.value.name).toBe('playground');
    expect(wrapper.get('h1').text()).toBe('Playground');

    wrapper.unmount();
  });

  it('updates the active locale when navigating between localized routes', async () => {
    await router.push('/en');
    expect(i18n.global.locale.value).toBe('en');

    await router.push('/es/experience');
    expect(i18n.global.locale.value).toBe('es');

    await router.push('/en/unknown-page');
    expect(i18n.global.locale.value).toBe('en');
  });

  it('leaves the active locale unchanged when navigating to an unlocalized route', async () => {
    await router.push('/en');
    await router.push('/unknown-page');

    expect(i18n.global.locale.value).toBe('en');
    expect(router.currentRoute.value.name).toBe('not-found');
  });
});
