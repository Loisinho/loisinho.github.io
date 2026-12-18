import { flushPromises, mount } from '@vue/test-utils';
import { createPinia, setActivePinia } from 'pinia';
import { afterEach, describe, expect, it } from 'vitest';

import App from '@/App.vue';
import i18n from '@/i18n';
import router from '@/router';

describe('App', () => {
  afterEach(async () => {
    i18n.global.locale.value = 'es';
    await router.push('/es');
  });

  it('renders the navigation, main routed-content landmark, and footer shell', async () => {
    setActivePinia(createPinia());
    await router.push('/en');

    const wrapper = mount(App, {
      global: {
        plugins: [router, i18n]
      }
    });

    await flushPromises();

    expect(wrapper.get('#app-layout').element.tagName).toBe('DIV');
    expect(wrapper.get('header nav').attributes('aria-label')).toBe('Main navigation');
    expect(wrapper.get('main#main-content').attributes('tabindex')).toBe('-1');
    expect(wrapper.get('main h1').text()).toBe('Diego Lois Espasandín');
    const backToTopLink = wrapper.get('footer a[href="#app-layout"]');
    expect(backToTopLink.element.tagName).toBe('A');
    expect(backToTopLink.attributes('aria-label')).toBe('Back to top');

    wrapper.unmount();
  });
});
