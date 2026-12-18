import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, describe, expect, it } from 'vitest';
import { defineComponent, h } from 'vue';
import { routeLocationKey } from 'vue-router';

import TheNavigation from '@/components/common/TheNavigation.vue';
import i18n from '@/i18n';
import router from '@/router';

const RouterLinkStub = defineComponent({
  props: {
    to: {
      type: [String, Object],
      required: true
    }
  },
  setup(props, { slots }) {
    return () =>
      h('a', { href: typeof props.to === 'string' ? props.to : undefined }, slots.default?.());
  }
});

describe('TheNavigation', () => {
  afterEach(async () => {
    i18n.global.locale.value = 'es';
    await router.push('/es');
  });

  it('renders localized links and preserves the current section when switching locale', async () => {
    setActivePinia(createPinia());
    await router.push('/es/skills');

    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [router, i18n]
      }
    });

    await flushPromises();

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Navegación principal');
    expect(wrapper.get('nav').text()).toContain('Experiencia');
    expect(wrapper.get('a[href="/es"]').get('svg').attributes('aria-hidden')).toBe('true');
    expect(wrapper.get('a[href="/es"]').text()).toBe('Inicio');
    expect(
      wrapper.get('a[aria-label="Cambiar idioma a inglés"]').get('svg').attributes('aria-hidden')
    ).toBe('true');
    expect(wrapper.get('a[aria-label="Cambiar idioma a inglés"]').attributes('href')).toBe(
      '/en/skills'
    );

    wrapper.unmount();
  });

  it('switches the root path to English', () => {
    setActivePinia(createPinia());

    const rootRoute = {
      ...router.currentRoute.value,
      fullPath: '/',
      params: {}
    };
    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [i18n],
        provide: {
          [routeLocationKey]: rootRoute
        },
        stubs: {
          RouterLink: RouterLinkStub
        }
      }
    });

    expect(wrapper.get('a[aria-label="Cambiar idioma a inglés"]').attributes('href')).toBe('/en');

    wrapper.unmount();
  });

  it('renders English navigation and switches an unlocalized path to English', async () => {
    setActivePinia(createPinia());
    await router.push('/unlocalized-path');
    i18n.global.locale.value = 'en';

    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [router, i18n]
      }
    });

    await flushPromises();

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Main navigation');
    expect(wrapper.get('nav').text()).toContain('Experience');
    expect(wrapper.get('a[aria-label="Switch language to English"]').attributes('href')).toBe(
      '/en/unlocalized-path'
    );

    wrapper.unmount();
  });

  it('only accents the home link on the home route', async () => {
    setActivePinia(createPinia());
    await router.push('/es/skills');

    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [router, i18n]
      }
    });

    await flushPromises();

    const homeLink = wrapper.get('a[href="/es"]');
    const skillsLink = wrapper.get('a[href="/es/skills"]');

    expect(homeLink.classes()).not.toContain('text-(--color-accent)');
    expect(skillsLink.classes()).toContain('text-(--color-accent)');

    await router.push('/es');
    await flushPromises();

    expect(homeLink.classes()).toContain('text-(--color-accent)');

    wrapper.unmount();
  });

  it('preserves a hash fragment when switching locale', async () => {
    setActivePinia(createPinia());
    await router.push('/es/skills#app-layout');

    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [router, i18n]
      }
    });

    await flushPromises();

    expect(wrapper.get('a[aria-label="Cambiar idioma a inglés"]').attributes('href')).toBe(
      '/en/skills#app-layout'
    );

    wrapper.unmount();
  });

  it('exposes an accessible theme control and toggles the saved preference', async () => {
    setActivePinia(createPinia());

    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [router, i18n]
      }
    });

    const themeButton = wrapper.get('button[aria-label="Cambiar al tema oscuro"]');
    expect(themeButton.classes()).toContain('cursor-pointer');
    await themeButton.trigger('click');

    expect(themeButton.attributes('aria-pressed')).toBe('true');
    expect(window.localStorage.getItem('portfolio-theme')).toBe('dark');
    expect(themeButton.get('svg').attributes('aria-hidden')).toBe('true');
    expect(themeButton.findAll('svg')).toHaveLength(2);
    expect(themeButton.find('span[aria-hidden="true"]').exists()).toBe(true);
    expect(themeButton.find('span.motion-reduce\\:transition-none').exists()).toBe(true);

    await themeButton.trigger('click');
    const lightThemeButton = wrapper.get('button[aria-label="Cambiar al tema oscuro"]');

    expect(lightThemeButton.attributes('aria-pressed')).toBe('false');
    expect(lightThemeButton.findAll('svg')).toHaveLength(2);
    expect(window.localStorage.getItem('portfolio-theme')).toBe('light');

    wrapper.unmount();
  });
});
