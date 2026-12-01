import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, describe, expect, it } from 'vitest';

import TheNavigation from '@/components/common/TheNavigation.vue';
import i18n from '@/i18n';
import router from '@/router';

describe('TheNavigation', () => {
  afterEach(async () => {
    i18n.global.locale.value = 'es';
    await router.push('/es');
  });

  it('renders localized links and preserves the current section when switching locale', async () => {
    setActivePinia(createPinia());
    await router.push('/es/about');

    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [router, i18n]
      }
    });

    await flushPromises();

    expect(wrapper.get('nav').attributes('aria-label')).toBe('Navegación principal');
    expect(wrapper.get('nav').text()).toContain('Experiencia');
    expect(wrapper.get('a[aria-label="Cambiar idioma a inglés"]').attributes('href')).toBe(
      '/en/about'
    );

    wrapper.unmount();
  });

  it('preserves a hash fragment when switching locale', async () => {
    setActivePinia(createPinia());
    await router.push('/es/about#app-layout');

    const wrapper = mount(TheNavigation, {
      global: {
        plugins: [router, i18n]
      }
    });

    await flushPromises();

    expect(wrapper.get('a[aria-label="Cambiar idioma a inglés"]').attributes('href')).toBe(
      '/en/about#app-layout'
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

    wrapper.unmount();
  });
});
