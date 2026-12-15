import { mount } from '@vue/test-utils';
import { afterEach, describe, expect, it } from 'vitest';

import NotFoundView from '@/views/NotFoundView.vue';
import i18n from '@/i18n';
import router from '@/router';

describe('NotFoundView', () => {
  afterEach(async () => {
    i18n.global.locale.value = 'es';
    await router.push('/es');
  });

  it.each([
    ['/es/unknown-page', 'Página no encontrada', '/es'],
    ['/en/unknown-page', 'Page not found', '/en']
  ])('renders localized not-found content for %s', async (path, title, homePath) => {
    await router.push(path);
    const wrapper = mount(NotFoundView, {
      global: { plugins: [router, i18n] }
    });

    expect(wrapper.get('h1').text()).toBe(title);
    expect(wrapper.get(`a[href="${homePath}"]`).text()).toBe(
      homePath === '/en' ? 'Return home' : 'Volver al inicio'
    );
    wrapper.unmount();
  });
});
